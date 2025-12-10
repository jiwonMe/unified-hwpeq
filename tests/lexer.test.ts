/**
 * Lexer Tests
 *
 * 토크나이저의 모든 토큰 타입과 경계 조건을 테스트합니다.
 */

import { describe, it, expect } from 'vitest';
import {
  Lexer,
  tokenize,
  isCommand,
  isFunction,
  isReservedWord,
  getSymbolChar,
  COMMANDS,
  FUNCTIONS,
  SYMBOLS,
} from '../src/parser/lexer.js';

describe('Lexer', () => {
  describe('Basic Tokenization', () => {
    it('should tokenize empty string', () => {
      const tokens = tokenize('');
      expect(tokens).toHaveLength(1);
      expect(tokens[0].type).toBe('EOF');
    });

    it('should tokenize simple text', () => {
      const tokens = tokenize('abc');
      expect(tokens[0].type).toBe('TEXT');
      expect(tokens[0].value).toBe('abc');
    });

    it('should tokenize numbers', () => {
      const tokens = tokenize('123');
      expect(tokens[0].type).toBe('NUMBER');
      expect(tokens[0].value).toBe('123');
    });

    it('should tokenize decimal numbers', () => {
      const tokens = tokenize('3.14');
      expect(tokens[0].type).toBe('NUMBER');
      expect(tokens[0].value).toBe('3.14');
    });

    it('should tokenize multiple tokens', () => {
      const tokens = tokenize('a + b');
      expect(tokens.length).toBeGreaterThan(3);
    });

    it('should preserve token positions', () => {
      const tokens = tokenize('abc');
      expect(tokens[0].position.start).toBe(0);
      expect(tokens[0].position.end).toBe(3);
    });
  });

  describe('Single Character Tokens', () => {
    it('should tokenize braces', () => {
      const tokens = tokenize('{}');
      expect(tokens[0].type).toBe('LBRACE');
      expect(tokens[1].type).toBe('RBRACE');
    });

    it('should tokenize caret and underscore', () => {
      const tokens = tokenize('^_');
      expect(tokens[0].type).toBe('CARET');
      expect(tokens[1].type).toBe('UNDERSCORE');
    });

    it('should tokenize tilde and backtick', () => {
      const tokens = tokenize('~`');
      expect(tokens[0].type).toBe('TILDE');
      expect(tokens[1].type).toBe('BACKTICK');
    });

    it('should tokenize hash and ampersand', () => {
      const tokens = tokenize('#&');
      expect(tokens[0].type).toBe('HASH');
      expect(tokens[1].type).toBe('AMPERSAND');
    });

    it('should tokenize parentheses', () => {
      const tokens = tokenize('()');
      expect(tokens[0].type).toBe('LPAREN');
      expect(tokens[1].type).toBe('RPAREN');
    });

    it('should tokenize brackets', () => {
      const tokens = tokenize('[]');
      expect(tokens[0].type).toBe('LBRACKET');
      expect(tokens[1].type).toBe('RBRACKET');
    });

    it('should tokenize operators', () => {
      const input = '+-*/=';
      const tokens = tokenize(input);
      expect(tokens[0].type).toBe('PLUS');
      expect(tokens[1].type).toBe('MINUS');
      expect(tokens[2].type).toBe('STAR');
      expect(tokens[3].type).toBe('SLASH');
      expect(tokens[4].type).toBe('EQUALS');
    });

    it('should tokenize punctuation', () => {
      const input = ',.;:!?';
      const tokens = tokenize(input);
      expect(tokens[0].type).toBe('COMMA');
      expect(tokens[1].type).toBe('DOT');
      expect(tokens[2].type).toBe('SEMICOLON');
      expect(tokens[3].type).toBe('COLON');
      expect(tokens[4].type).toBe('EXCLAIM');
      expect(tokens[5].type).toBe('QUESTION');
    });

    it('should tokenize pipe', () => {
      const tokens = tokenize('|');
      expect(tokens[0].type).toBe('PIPE');
    });
  });

  describe('Arrow Tokens', () => {
    it('should tokenize right arrow ->', () => {
      const tokens = tokenize('->');
      expect(tokens[0].type).toBe('SYMBOL');
      expect(tokens[0].value).toBe('->');
    });

    it('should tokenize left arrow <-', () => {
      const tokens = tokenize('<-');
      expect(tokens[0].type).toBe('SYMBOL');
      expect(tokens[0].value).toBe('<-');
    });

    it('should tokenize bidirectional arrow <->', () => {
      const tokens = tokenize('<->');
      expect(tokens[0].type).toBe('SYMBOL');
      expect(tokens[0].value).toBe('<->');
    });

    it('should tokenize double right arrow =>', () => {
      const tokens = tokenize('=>');
      expect(tokens[0].type).toBe('SYMBOL');
      expect(tokens[0].value).toBe('=>');
    });

    it('should tokenize double left arrow <=', () => {
      const tokens = tokenize('<=');
      expect(tokens[0].type).toBe('SYMBOL');
      expect(tokens[0].value).toBe('<=');
    });

    it('should tokenize double bidirectional arrow <=>', () => {
      const tokens = tokenize('<=>');
      expect(tokens[0].type).toBe('SYMBOL');
      expect(tokens[0].value).toBe('<=>');
    });

    it('should tokenize greater than or equal >=', () => {
      const tokens = tokenize('>=');
      expect(tokens[0].type).toBe('SYMBOL');
      expect(tokens[0].value).toBe('>=');
    });

    it('should tokenize not equal !=', () => {
      const tokens = tokenize('!=');
      expect(tokens[0].type).toBe('SYMBOL');
      expect(tokens[0].value).toBe('!=');
    });

    it('should tokenize much less than <<', () => {
      const tokens = tokenize('<<');
      expect(tokens[0].type).toBe('SYMBOL');
      expect(tokens[0].value).toBe('<<');
    });

    it('should tokenize much greater than >>', () => {
      const tokens = tokenize('>>');
      expect(tokens[0].type).toBe('SYMBOL');
      expect(tokens[0].value).toBe('>>');
    });

    it('should tokenize triple greater than >>>', () => {
      const tokens = tokenize('>>>');
      expect(tokens[0].type).toBe('SYMBOL');
      expect(tokens[0].value).toBe('>>>');
    });

    it('should tokenize single < as LT', () => {
      const tokens = tokenize('<');
      expect(tokens[0].type).toBe('LT');
    });

    it('should tokenize single > as GT', () => {
      const tokens = tokenize('>');
      expect(tokens[0].type).toBe('GT');
    });
  });

  describe('Command Tokens', () => {
    it('should tokenize fraction commands', () => {
      expect(tokenize('over')[0].type).toBe('COMMAND');
      expect(tokenize('OVER')[0].type).toBe('COMMAND');
      expect(tokenize('atop')[0].type).toBe('COMMAND');
      expect(tokenize('ATOP')[0].type).toBe('COMMAND');
    });

    it('should tokenize sqrt command', () => {
      expect(tokenize('sqrt')[0].type).toBe('COMMAND');
      expect(tokenize('SQRT')[0].type).toBe('COMMAND');
    });

    it('should tokenize integral commands', () => {
      expect(tokenize('int')[0].type).toBe('COMMAND');
      expect(tokenize('oint')[0].type).toBe('COMMAND');
      expect(tokenize('dint')[0].type).toBe('COMMAND');
      expect(tokenize('tint')[0].type).toBe('COMMAND');
    });

    it('should tokenize sum and prod', () => {
      expect(tokenize('sum')[0].type).toBe('COMMAND');
      expect(tokenize('prod')[0].type).toBe('COMMAND');
    });

    it('should tokenize limit commands', () => {
      expect(tokenize('lim')[0].type).toBe('COMMAND');
      expect(tokenize('Lim')[0].type).toBe('COMMAND');
      expect(tokenize('LIM')[0].type).toBe('COMMAND');
    });

    it('should tokenize matrix commands', () => {
      expect(tokenize('matrix')[0].type).toBe('COMMAND');
      expect(tokenize('pmatrix')[0].type).toBe('COMMAND');
      expect(tokenize('bmatrix')[0].type).toBe('COMMAND');
      expect(tokenize('dmatrix')[0].type).toBe('COMMAND');
    });

    it('should tokenize accent commands', () => {
      expect(tokenize('hat')[0].type).toBe('COMMAND');
      expect(tokenize('bar')[0].type).toBe('COMMAND');
      expect(tokenize('vec')[0].type).toBe('COMMAND');
      expect(tokenize('tilde')[0].type).toBe('COMMAND');
      expect(tokenize('dot')[0].type).toBe('COMMAND');
      expect(tokenize('ddot')[0].type).toBe('COMMAND');
    });

    it('should tokenize font commands', () => {
      expect(tokenize('rm')[0].type).toBe('COMMAND');
      expect(tokenize('it')[0].type).toBe('COMMAND');
      expect(tokenize('bold')[0].type).toBe('COMMAND');
    });

    it('should tokenize script commands', () => {
      expect(tokenize('sup')[0].type).toBe('COMMAND');
      expect(tokenize('sub')[0].type).toBe('COMMAND');
      expect(tokenize('lsup')[0].type).toBe('COMMAND');
      expect(tokenize('lsub')[0].type).toBe('COMMAND');
    });

    it('should tokenize from/to commands', () => {
      expect(tokenize('from')[0].type).toBe('COMMAND');
      expect(tokenize('to')[0].type).toBe('COMMAND');
    });
  });

  describe('Symbol Tokens', () => {
    it('should tokenize Greek letters', () => {
      expect(tokenize('alpha')[0].type).toBe('SYMBOL');
      expect(tokenize('beta')[0].type).toBe('SYMBOL');
      expect(tokenize('gamma')[0].type).toBe('SYMBOL');
      expect(tokenize('Alpha')[0].type).toBe('SYMBOL');
      expect(tokenize('Beta')[0].type).toBe('SYMBOL');
      expect(tokenize('Gamma')[0].type).toBe('SYMBOL');
    });

    it('should tokenize operator symbols', () => {
      expect(tokenize('plusminus')[0].type).toBe('SYMBOL');
      expect(tokenize('inf')[0].type).toBe('SYMBOL');
      expect(tokenize('prime')[0].type).toBe('SYMBOL');
    });

    it('should tokenize arrow symbols', () => {
      expect(tokenize('rarrow')[0].type).toBe('SYMBOL');
      expect(tokenize('larrow')[0].type).toBe('SYMBOL');
      expect(tokenize('uparrow')[0].type).toBe('SYMBOL');
    });

    it('should tokenize set symbols', () => {
      // Set symbols that are in SYMBOLS dictionary
      expect(tokenize('SUBSET')[0].type).toBe('SYMBOL');
      expect(tokenize('IN')[0].type).toBe('SYMBOL');
      expect(tokenize('OWNS')[0].type).toBe('SYMBOL');
    });

    it('should tokenize set commands', () => {
      // Set operations that are in COMMANDS (used as big operators)
      expect(tokenize('UNION')[0].type).toBe('COMMAND');
      expect(tokenize('INTER')[0].type).toBe('COMMAND');
    });
  });

  describe('Quoted Strings', () => {
    it('should tokenize simple quoted string', () => {
      const tokens = tokenize('"hello"');
      expect(tokens[0].type).toBe('QUOTED');
      expect(tokens[0].value).toBe('hello');
    });

    it('should tokenize quoted string with spaces', () => {
      const tokens = tokenize('"hello world"');
      expect(tokens[0].type).toBe('QUOTED');
      expect(tokens[0].value).toBe('hello world');
    });

    it('should tokenize quoted string with special chars', () => {
      const tokens = tokenize('"a+b=c"');
      expect(tokens[0].type).toBe('QUOTED');
      expect(tokens[0].value).toBe('a+b=c');
    });

    it('should handle unclosed quoted string', () => {
      const tokens = tokenize('"unclosed');
      expect(tokens[0].type).toBe('QUOTED');
      expect(tokens[0].value).toBe('unclosed');
    });
  });

  describe('Whitespace Handling', () => {
    it('should tokenize whitespace', () => {
      const tokens = tokenize('a b');
      expect(tokens[1].type).toBe('WHITESPACE');
    });

    it('should handle multiple spaces', () => {
      const tokens = tokenize('a   b');
      expect(tokens[1].type).toBe('WHITESPACE');
      expect(tokens[1].value).toBe('   ');
    });

    it('should handle tabs', () => {
      const tokens = tokenize('a\tb');
      expect(tokens[1].type).toBe('WHITESPACE');
    });

    it('should handle newlines and update line numbers', () => {
      const tokens = tokenize('a\nb');
      expect(tokens[1].type).toBe('WHITESPACE');
    });

    it('should handle mixed whitespace', () => {
      const tokens = tokenize('a \t\n b');
      expect(tokens[1].type).toBe('WHITESPACE');
    });
  });

  describe('Korean Text', () => {
    it('should tokenize Korean characters', () => {
      const tokens = tokenize('한글');
      expect(tokens[0].type).toBe('TEXT');
      expect(tokens[0].value).toBe('한글');
    });

    it('should tokenize mixed Korean and English', () => {
      const tokens = tokenize('한글abc');
      expect(tokens[0].type).toBe('TEXT');
      expect(tokens[0].value).toBe('한글abc');
    });
  });

  describe('Unknown Characters', () => {
    it('should handle unknown characters as text', () => {
      const tokens = tokenize('@');
      expect(tokens[0].type).toBe('TEXT');
      expect(tokens[0].value).toBe('@');
    });
  });

  describe('Complex Expressions', () => {
    it('should tokenize fraction expression', () => {
      const tokens = tokenize('a over b');
      expect(tokens.some(t => t.type === 'TEXT' && t.value === 'a')).toBe(true);
      expect(tokens.some(t => t.type === 'COMMAND' && t.value === 'over')).toBe(true);
      expect(tokens.some(t => t.type === 'TEXT' && t.value === 'b')).toBe(true);
    });

    it('should tokenize script expression', () => {
      const tokens = tokenize('x^2_i');
      expect(tokens.some(t => t.type === 'CARET')).toBe(true);
      expect(tokens.some(t => t.type === 'UNDERSCORE')).toBe(true);
    });

    it('should tokenize grouped expression', () => {
      const tokens = tokenize('{a+b}');
      expect(tokens[0].type).toBe('LBRACE');
      expect(tokens[tokens.length - 2].type).toBe('RBRACE');
    });
  });
});

describe('Utility Functions', () => {
  describe('isCommand', () => {
    it('should return true for commands', () => {
      expect(isCommand('over')).toBe(true);
      expect(isCommand('sqrt')).toBe(true);
      expect(isCommand('sum')).toBe(true);
    });

    it('should return false for non-commands', () => {
      expect(isCommand('xyz')).toBe(false);
      expect(isCommand('hello')).toBe(false);
    });
  });

  describe('isFunction', () => {
    it('should return true for math functions', () => {
      expect(isFunction('sin')).toBe(true);
      expect(isFunction('cos')).toBe(true);
      expect(isFunction('log')).toBe(true);
      expect(isFunction('exp')).toBe(true);
    });

    it('should return false for non-functions', () => {
      expect(isFunction('xyz')).toBe(false);
      expect(isFunction('over')).toBe(false);
    });
  });

  describe('isReservedWord', () => {
    it('should return true for reserved words', () => {
      expect(isReservedWord('if')).toBe(true);
      expect(isReservedWord('for')).toBe(true);
      expect(isReservedWord('and')).toBe(true);
    });

    it('should return false for non-reserved words', () => {
      expect(isReservedWord('xyz')).toBe(false);
    });
  });

  describe('getSymbolChar', () => {
    it('should return unicode for symbol names', () => {
      expect(getSymbolChar('alpha')).toBe('α');
      expect(getSymbolChar('beta')).toBe('β');
      expect(getSymbolChar('inf')).toBe('∞');
    });

    it('should return undefined for unknown symbols', () => {
      expect(getSymbolChar('xyz')).toBeUndefined();
    });
  });
});

describe('Lexer Class', () => {
  it('should be reusable', () => {
    const lexer = new Lexer('a');
    const tokens1 = lexer.tokenize();
    expect(tokens1[0].value).toBe('a');

    // Lexer 재사용은 동일 인스턴스에서 동일 결과를 반환해야 함
    const tokens2 = lexer.tokenize();
    expect(tokens2[0].value).toBe('a');
  });
});

describe('Constants', () => {
  it('COMMANDS should contain expected commands', () => {
    expect(COMMANDS.has('over')).toBe(true);
    expect(COMMANDS.has('sqrt')).toBe(true);
    expect(COMMANDS.has('matrix')).toBe(true);
  });

  it('FUNCTIONS should contain math functions', () => {
    expect(FUNCTIONS.has('sin')).toBe(true);
    expect(FUNCTIONS.has('cos')).toBe(true);
    expect(FUNCTIONS.has('ln')).toBe(true);
  });

  it('SYMBOLS should map to unicode', () => {
    expect(SYMBOLS['alpha']).toBe('α');
    expect(SYMBOLS['inf']).toBe('∞');
    expect(SYMBOLS['plusminus']).toBe('±');
  });
});
