/**
 * Stringify Tests
 *
 * AST를 HWPEQ 문자열로 변환하는 stringify 함수 테스트
 */

import { describe, it, expect } from 'vitest';
import { parse, stringify } from '../src/index.js';
import { unified } from 'unified';
import { hwpeqParse, hwpeqStringify } from '../src/index.js';
import type {
  Root,
  Group,
  Fraction,
  Sqrt,
  Superscript,
  Subscript,
  Integral,
  Sum,
  Product,
  Limit,
  Matrix,
  Cases,
  Pile,
  EqAlign,
  Accent,
  Font,
  Scale,
  Color,
  Delimiter,
  Choose,
  LeftSuperscript,
  LeftSubscript,
  Space,
  Text,
  Symbol,
} from '../src/ast/types.js';
import {
  createRoot,
  createText,
  createNumber,
  createSymbol,
  createGroup,
  createFraction,
  createSqrt,
  createSuperscript,
  createSubscript,
  createSpace,
  createNewline,
  createAlignment,
} from '../src/ast/types.js';

describe('Stringify', () => {
  describe('Basic Elements', () => {
    it('should stringify root', () => {
      const ast = createRoot([createText('a')]);
      const result = stringify(ast);
      expect(result).toBe('a');
    });

    it('should stringify text', () => {
      const ast = parse('abc');
      const result = stringify(ast);
      expect(result).toBe('abc');
    });

    it('should stringify quoted text', () => {
      const text: Text = {
        type: 'text',
        value: 'LongVariableName',
        quoted: true,
      };
      const ast = createRoot([text]);
      const result = stringify(ast);
      expect(result).toBe('"LongVariableName"');
    });

    it('should auto-quote long text', () => {
      const text: Text = {
        type: 'text',
        value: 'VeryLongNameThatExceedsLimit',
        quoted: false,
      };
      const ast = createRoot([text]);
      const result = stringify(ast);
      expect(result).toBe('"VeryLongNameThatExceedsLimit"');
    });

    it('should stringify number', () => {
      const ast = parse('123');
      const result = stringify(ast);
      expect(result).toBe('123');
    });

    it('should stringify symbol', () => {
      const ast = parse('alpha');
      const result = stringify(ast);
      expect(result).toContain('alpha');
    });

    it('should stringify group', () => {
      const ast = parse('{a + b}');
      const result = stringify(ast);
      expect(result).toContain('{');
      expect(result).toContain('}');
    });
  });

  describe('Fractions', () => {
    it('should stringify simple fraction', () => {
      const ast = parse('a over b');
      const result = stringify(ast);
      expect(result).toContain('over');
    });

    it('should stringify atop', () => {
      const ast = parse('a atop b');
      const result = stringify(ast);
      expect(result).toContain('atop');
    });

    it('should stringify nested fractions', () => {
      const ast = parse('{a over b} over {c over d}');
      const result = stringify(ast);
      expect(result.match(/over/g)?.length).toBe(3);
    });
  });

  describe('Square Roots', () => {
    it('should stringify sqrt', () => {
      const ast = parse('sqrt x');
      const result = stringify(ast);
      expect(result).toContain('sqrt');
    });

    it('should stringify sqrt with group', () => {
      const ast = parse('sqrt{x+1}');
      const result = stringify(ast);
      expect(result).toContain('sqrt');
    });

    it('should stringify nth root', () => {
      const sqrt: Sqrt = {
        type: 'sqrt',
        radicand: createText('x'),
        index: createNumber('3'),
        children: [createNumber('3'), createText('x')],
      };
      const ast = createRoot([sqrt]);
      const result = stringify(ast);
      expect(result).toContain('^3');
      expect(result).toContain('sqrt');
    });
  });

  describe('Scripts', () => {
    it('should stringify superscript', () => {
      const ast = parse('x^2');
      const result = stringify(ast);
      expect(result).toContain('^');
    });

    it('should stringify subscript', () => {
      const ast = parse('x_i');
      const result = stringify(ast);
      expect(result).toContain('_');
    });

    it('should stringify left superscript', () => {
      const lsup: LeftSuperscript = {
        type: 'leftSuperscript',
        base: createText('A'),
        superscript: createText('n'),
        children: [createText('n'), createText('A')],
      };
      const ast = createRoot([lsup]);
      const result = stringify(ast);
      expect(result).toContain('LSUP');
    });

    it('should stringify left subscript', () => {
      const lsub: LeftSubscript = {
        type: 'leftSubscript',
        base: createText('A'),
        subscript: createText('m'),
        children: [createText('m'), createText('A')],
      };
      const ast = createRoot([lsub]);
      const result = stringify(ast);
      expect(result).toContain('LSUB');
    });
  });

  describe('Big Operators', () => {
    it('should stringify integral', () => {
      const ast = parse('int_0^1');
      const result = stringify(ast);
      expect(result).toContain('int');
    });

    it('should stringify integral variants', () => {
      const variants = ['int', 'oint', 'dint', 'tint'];
      for (const variant of variants) {
        const ast = parse(variant);
        const result = stringify(ast);
        expect(result).toContain(variant);
      }
    });

    it('should stringify sum', () => {
      const ast = parse('sum_{i=1}^n');
      const result = stringify(ast);
      expect(result).toContain('sum');
    });

    it('should stringify product', () => {
      const ast = parse('prod_{i=1}^n');
      const result = stringify(ast);
      expect(result).toContain('prod');
    });

    it('should stringify limit', () => {
      const ast = parse('lim_{x->0}');
      const result = stringify(ast);
      expect(result).toContain('lim');
    });

    it('should stringify uppercase Lim', () => {
      const limit: Limit = {
        type: 'limit',
        uppercase: true,
        condition: createGroup([createText('x'), createSymbol('->', 'arrow'), createNumber('0')]),
        children: [],
      };
      const ast = createRoot([limit]);
      const result = stringify(ast);
      expect(result).toContain('Lim');
    });
  });

  describe('Matrix', () => {
    it('should stringify matrix', () => {
      const ast = parse('matrix{a & b # c & d}');
      const result = stringify(ast);
      expect(result).toContain('matrix');
      expect(result).toContain('&');
      expect(result).toContain('#');
    });

    it('should stringify pmatrix', () => {
      const ast = parse('pmatrix{1 & 2}');
      const result = stringify(ast);
      expect(result).toContain('pmatrix');
    });

    it('should stringify bmatrix', () => {
      const ast = parse('bmatrix{1 & 2}');
      const result = stringify(ast);
      expect(result).toContain('bmatrix');
    });

    it('should stringify dmatrix', () => {
      const ast = parse('dmatrix{1 & 2}');
      const result = stringify(ast);
      expect(result).toContain('dmatrix');
    });
  });

  describe('Cases, Pile, EqAlign', () => {
    it('should stringify cases', () => {
      const ast = parse('cases{a # b}');
      const result = stringify(ast);
      expect(result).toContain('cases');
    });

    it('should stringify pile', () => {
      const ast = parse('pile{a # b}');
      const result = stringify(ast);
      expect(result).toContain('pile');
    });

    it('should stringify lpile', () => {
      const pile: Pile = {
        type: 'pile',
        alignment: 'left',
        rows: [createText('a'), createText('b')],
        children: [createText('a'), createText('b')],
      };
      const ast = createRoot([pile]);
      const result = stringify(ast);
      expect(result).toContain('lpile');
    });

    it('should stringify rpile', () => {
      const pile: Pile = {
        type: 'pile',
        alignment: 'right',
        rows: [createText('a'), createText('b')],
        children: [createText('a'), createText('b')],
      };
      const ast = createRoot([pile]);
      const result = stringify(ast);
      expect(result).toContain('rpile');
    });

    it('should stringify eqalign', () => {
      const ast = parse('eqalign{a # b}');
      const result = stringify(ast);
      expect(result).toContain('eqalign');
    });
  });

  describe('Accents', () => {
    const accents = ['hat', 'bar', 'vec', 'tilde', 'dot', 'ddot', 'check', 'acute', 'grave', 'dyad', 'under', 'arch'];

    for (const accent of accents) {
      it(`should stringify ${accent}`, () => {
        const ast = parse(`${accent} x`);
        const result = stringify(ast);
        expect(result).toContain(accent);
      });
    }
  });

  describe('Special Characters', () => {
    it('should stringify normal space', () => {
      const ast = createRoot([createSpace('normal')]);
      const result = stringify(ast);
      expect(result).toBe('~');
    });

    it('should stringify thin space', () => {
      const ast = createRoot([createSpace('thin')]);
      const result = stringify(ast);
      expect(result).toBe('`');
    });

    it('should stringify newline', () => {
      const ast = createRoot([createNewline()]);
      const result = stringify(ast);
      expect(result).toBe('#');
    });

    it('should stringify alignment', () => {
      const ast = createRoot([createAlignment()]);
      const result = stringify(ast);
      expect(result).toBe('&');
    });
  });

  describe('Font', () => {
    it('should stringify rm', () => {
      const font: Font = {
        type: 'font',
        fontType: 'rm',
        children: [createText('x')],
      };
      const ast = createRoot([font]);
      const result = stringify(ast);
      expect(result).toContain('rm');
    });

    it('should stringify it', () => {
      const font: Font = {
        type: 'font',
        fontType: 'it',
        children: [createText('x')],
      };
      const ast = createRoot([font]);
      const result = stringify(ast);
      expect(result).toContain('it');
    });

    it('should stringify bold', () => {
      const font: Font = {
        type: 'font',
        fontType: 'bold',
        children: [createText('x')],
      };
      const ast = createRoot([font]);
      const result = stringify(ast);
      expect(result).toContain('bold');
    });
  });

  describe('Scale', () => {
    it('should stringify scale', () => {
      const ast = parse('scale 50 x');
      const result = stringify(ast);
      expect(result).toContain('scale');
      expect(result).toContain('50');
    });
  });

  describe('Color', () => {
    it('should stringify color', () => {
      const ast = parse('COLOR {255,0,0} x');
      const result = stringify(ast);
      expect(result).toContain('COLOR');
      expect(result).toContain('255');
      expect(result).toContain('0');
    });
  });

  describe('Delimiter', () => {
    it('should stringify delimiter', () => {
      const delim: Delimiter = {
        type: 'delimiter',
        left: '(',
        right: ')',
        children: [createText('a')],
      };
      const ast = createRoot([delim]);
      const result = stringify(ast);
      expect(result).toContain('LEFT(');
      expect(result).toContain('RIGHT)');
    });
  });

  describe('Choose', () => {
    it('should stringify choose', () => {
      const choose: Choose = {
        type: 'choose',
        n: createText('n'),
        r: createText('r'),
        children: [createText('n'), createText('r')],
      };
      const ast = createRoot([choose]);
      const result = stringify(ast);
      expect(result).toContain('CHOOSE');
    });
  });

  describe('Unknown Type', () => {
    it('should return empty string for unknown type', () => {
      const unknown = { type: 'unknown' } as any;
      const ast = createRoot([unknown]);
      const result = stringify(ast);
      expect(result).toBe('');
    });
  });

  describe('Unified Plugin', () => {
    it('should work as unified plugin', async () => {
      const processor = unified()
        .use(hwpeqParse)
        .use(hwpeqStringify);

      const result = processor.processSync('a over b');
      expect(String(result)).toContain('over');
    });

    it('should work with options', async () => {
      const processor = unified()
        .use(hwpeqParse)
        .use(hwpeqStringify, { pretty: true });

      const result = processor.processSync('a over b');
      expect(String(result)).toContain('over');
    });
  });

  describe('Roundtrip', () => {
    const expressions = [
      'a over b',
      'sqrt x',
      'x^2',
      'x_i',
      'sum_{i=1}^n',
      'int_0^1',
      'matrix{a & b # c & d}',
      'hat x',
      'a~b',
    ];

    for (const expr of expressions) {
      it(`should roundtrip: ${expr}`, () => {
        const ast = parse(expr);
        const result = stringify(ast);
        const ast2 = parse(result);
        const result2 = stringify(ast2);
        // 두 번째 stringify 결과가 첫 번째와 동일해야 함
        expect(result2).toBe(result);
      });
    }
  });
});
