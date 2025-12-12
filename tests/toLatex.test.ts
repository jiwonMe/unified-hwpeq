/**
 * toLatex Tests
 *
 * AST를 LaTeX 문자열로 변환하는 toLatex 함수 테스트
 */

import { describe, it, expect } from 'vitest';
import { parse, toLatex } from '../src/index.js';
import { unified } from 'unified';
import { hwpeqParse, hwpeqToLatex } from '../src/index.js';
import type {
  Root,
  Fraction,
  Sqrt,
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

describe('toLatex', () => {
  describe('Basic Elements', () => {
    it('should convert root', () => {
      const ast = createRoot([createText('a')]);
      const result = toLatex(ast);
      expect(result).toBe('a');
    });

    it('should convert text', () => {
      const ast = parse('abc');
      const result = toLatex(ast);
      expect(result).toContain('mathrm');
    });

    it('should convert single letter without mathrm', () => {
      const ast = createRoot([createText('x')]);
      const result = toLatex(ast);
      expect(result).toBe('x');
    });

    it('should convert differential like dx to "\\mathrm{d} x"', () => {
      const ast = createRoot([createText('dx')]);
      const result = toLatex(ast);
      expect(result).toBe('\\mathrm{d} x');
    });

    it('should convert number', () => {
      const ast = parse('123');
      const result = toLatex(ast);
      expect(result).toBe('123');
    });

    it('should convert group', () => {
      const ast = parse('{a + b}');
      const result = toLatex(ast);
      expect(result).toContain('{');
      expect(result).toContain('}');
    });
  });

  describe('Symbols', () => {
    it('should convert Greek letters', () => {
      const ast = parse('alpha');
      const result = toLatex(ast);
      expect(result).toBe('\\alpha');
    });

    it('should convert operators', () => {
      const ast = parse('plusminus');
      const result = toLatex(ast);
      expect(result).toBe('\\pm');
    });

    it('should convert arrows', () => {
      const ast = parse('rarrow');
      const result = toLatex(ast);
      expect(result).toBe('\\rightarrow');
    });

    it('should convert infinity', () => {
      const ast = parse('inf');
      const result = toLatex(ast);
      expect(result).toBe('\\infty');
    });

    it('should convert set operations', () => {
      // UNION is tokenized as COMMAND, so it becomes \mathrm{UNION}
      // Use the symbol form CUP instead
      const ast = parse('CUP');
      const result = toLatex(ast);
      expect(result).toContain('cup');
    });

    it('should pass through unknown symbols', () => {
      const ast = createRoot([createSymbol('+', 'operator')]);
      const result = toLatex(ast);
      expect(result).toBe('+');
    });
  });

  describe('Fractions', () => {
    it('should convert simple fraction', () => {
      const ast = parse('a over b');
      const result = toLatex(ast);
      expect(result).toBe('\\frac{a}{b}');
    });

    it('should convert atop', () => {
      const ast = parse('a atop b');
      const result = toLatex(ast);
      expect(result).toContain('\\atop');
    });

    it('should convert nested fractions', () => {
      const ast = parse('{a over b} over c');
      const result = toLatex(ast);
      expect(result).toContain('\\frac');
    });
  });

  describe('Square Roots', () => {
    it('should convert sqrt', () => {
      const ast = parse('sqrt x');
      const result = toLatex(ast);
      expect(result).toBe('\\sqrt{x}');
    });

    it('should convert sqrt with group', () => {
      const ast = parse('sqrt{x+1}');
      const result = toLatex(ast);
      expect(result).toContain('\\sqrt{');
    });

    it('should convert nth root', () => {
      const sqrt: Sqrt = {
        type: 'sqrt',
        radicand: createText('x'),
        index: createNumber('3'),
        children: [createNumber('3'), createText('x')],
      };
      const ast = createRoot([sqrt]);
      const result = toLatex(ast);
      expect(result).toBe('\\sqrt[3]{x}');
    });
  });

  describe('Scripts', () => {
    it('should convert superscript', () => {
      const ast = parse('x^2');
      const result = toLatex(ast);
      expect(result).toBe('x^{2}');
    });

    it('should convert subscript', () => {
      const ast = parse('x_i');
      const result = toLatex(ast);
      expect(result).toBe('x_{i}');
    });

    it('should convert left superscript', () => {
      const lsup: LeftSuperscript = {
        type: 'leftSuperscript',
        base: createText('A'),
        superscript: createText('n'),
        children: [createText('n'), createText('A')],
      };
      const ast = createRoot([lsup]);
      const result = toLatex(ast);
      expect(result).toBe('{}^{n}A');
    });

    it('should convert left subscript', () => {
      const lsub: LeftSubscript = {
        type: 'leftSubscript',
        base: createText('A'),
        subscript: createText('m'),
        children: [createText('m'), createText('A')],
      };
      const ast = createRoot([lsub]);
      const result = toLatex(ast);
      expect(result).toBe('{}_{m}A');
    });
  });

  describe('Integrals', () => {
    it('should convert simple integral', () => {
      const ast = parse('int');
      const result = toLatex(ast);
      expect(result).toBe('\\int');
    });

    it('should convert integral with limits', () => {
      const ast = parse('int_0^1');
      const result = toLatex(ast);
      expect(result).toBe('\\int_{0}^{1}');
    });

    it('should convert oint', () => {
      const ast = parse('oint');
      const result = toLatex(ast);
      expect(result).toBe('\\oint');
    });

    it('should convert dint', () => {
      const ast = parse('dint');
      const result = toLatex(ast);
      expect(result).toBe('\\iint');
    });

    it('should convert tint', () => {
      const ast = parse('tint');
      const result = toLatex(ast);
      expect(result).toBe('\\iiint');
    });

    it('should convert odint', () => {
      const integral: Integral = {
        type: 'integral',
        variant: 'odint',
        children: [],
      };
      const ast = createRoot([integral]);
      const result = toLatex(ast);
      expect(result).toBe('\\oiint');
    });

    it('should convert otint', () => {
      const integral: Integral = {
        type: 'integral',
        variant: 'otint',
        children: [],
      };
      const ast = createRoot([integral]);
      const result = toLatex(ast);
      expect(result).toBe('\\oiiint');
    });
  });

  describe('Sum', () => {
    it('should convert simple sum', () => {
      const ast = parse('sum');
      const result = toLatex(ast);
      expect(result).toBe('\\sum');
    });

    it('should convert sum with limits', () => {
      const ast = parse('sum_{i=1}^n');
      const result = toLatex(ast);
      expect(result).toContain('\\sum_{');
      expect(result).toContain('}^{');
    });
  });

  describe('Product', () => {
    it('should convert simple product', () => {
      const ast = parse('prod');
      const result = toLatex(ast);
      expect(result).toBe('\\prod');
    });

    it('should convert product with limits', () => {
      const ast = parse('prod_{i=1}^n');
      const result = toLatex(ast);
      expect(result).toContain('\\prod_{');
    });
  });

  describe('Limit', () => {
    it('should convert simple limit', () => {
      const ast = parse('lim');
      const result = toLatex(ast);
      expect(result).toBe('\\lim');
    });

    it('should convert limit with condition', () => {
      const ast = parse('lim_{x->0}');
      const result = toLatex(ast);
      expect(result).toContain('\\lim_{');
    });
  });

  describe('Matrix', () => {
    it('should convert matrix', () => {
      const ast = parse('matrix{a & b # c & d}');
      const result = toLatex(ast);
      expect(result).toContain('\\begin{matrix}');
      expect(result).toContain('\\end{matrix}');
      expect(result).toContain('&');
      expect(result).toContain('\\\\');
    });

    it('should convert pmatrix', () => {
      const ast = parse('pmatrix{1 & 2}');
      const result = toLatex(ast);
      expect(result).toContain('\\begin{pmatrix}');
    });

    it('should convert bmatrix', () => {
      const ast = parse('bmatrix{1 & 2}');
      const result = toLatex(ast);
      expect(result).toContain('\\begin{bmatrix}');
    });

    it('should convert dmatrix', () => {
      const ast = parse('dmatrix{1 & 2}');
      const result = toLatex(ast);
      expect(result).toContain('\\begin{vmatrix}');
    });
  });

  describe('Cases', () => {
    it('should convert cases', () => {
      const ast = parse('cases{a # b}');
      const result = toLatex(ast);
      expect(result).toContain('\\begin{cases}');
      expect(result).toContain('\\end{cases}');
    });
  });

  describe('Pile', () => {
    it('should convert pile (center)', () => {
      const ast = parse('pile{a # b}');
      const result = toLatex(ast);
      expect(result).toContain('\\begin{array}{c}');
    });

    it('should convert lpile (left)', () => {
      const pile: Pile = {
        type: 'pile',
        alignment: 'left',
        rows: [createText('a'), createText('b')],
        children: [createText('a'), createText('b')],
      };
      const ast = createRoot([pile]);
      const result = toLatex(ast);
      expect(result).toContain('\\begin{array}{l}');
    });

    it('should convert rpile (right)', () => {
      const pile: Pile = {
        type: 'pile',
        alignment: 'right',
        rows: [createText('a'), createText('b')],
        children: [createText('a'), createText('b')],
      };
      const ast = createRoot([pile]);
      const result = toLatex(ast);
      expect(result).toContain('\\begin{array}{r}');
    });
  });

  describe('EqAlign', () => {
    it('should convert eqalign', () => {
      const ast = parse('eqalign{a # b}');
      const result = toLatex(ast);
      expect(result).toContain('\\begin{aligned}');
      expect(result).toContain('\\end{aligned}');
    });
  });

  describe('Accents', () => {
    const accentMap: Record<string, string> = {
      'hat': '\\hat',
      'check': '\\check',
      'tilde': '\\tilde',
      'acute': '\\acute',
      'grave': '\\grave',
      'dot': '\\dot',
      'ddot': '\\ddot',
      'bar': '\\bar',
      'vec': '\\vec',
      'dyad': '\\overleftrightarrow',
      'under': '\\underline',
      'arch': '\\wideparen',
    };

    for (const [accent, latex] of Object.entries(accentMap)) {
      it(`should convert ${accent}`, () => {
        const ast = parse(`${accent} x`);
        const result = toLatex(ast);
        expect(result).toContain(latex);
      });
    }
  });

  describe('Font', () => {
    it('should convert rm', () => {
      const font: Font = {
        type: 'font',
        fontType: 'rm',
        children: [createText('x')],
      };
      const ast = createRoot([font]);
      const result = toLatex(ast);
      expect(result).toContain('\\mathrm');
    });

    it('should convert it', () => {
      const font: Font = {
        type: 'font',
        fontType: 'it',
        children: [createText('x')],
      };
      const ast = createRoot([font]);
      const result = toLatex(ast);
      expect(result).toContain('\\mathit');
    });

    it('should convert bold', () => {
      const font: Font = {
        type: 'font',
        fontType: 'bold',
        children: [createText('x')],
      };
      const ast = createRoot([font]);
      const result = toLatex(ast);
      expect(result).toContain('\\mathbf');
    });
  });

  describe('Scale', () => {
    it('should convert small scale', () => {
      const scale: Scale = {
        type: 'scale',
        percentage: 50,
        children: [createText('x')],
      };
      const ast = createRoot([scale]);
      const result = toLatex(ast);
      expect(result).toContain('scriptstyle');
    });

    it('should convert medium scale', () => {
      const scale: Scale = {
        type: 'scale',
        percentage: 90,
        children: [createText('x')],
      };
      const ast = createRoot([scale]);
      const result = toLatex(ast);
      expect(result).toContain('small');
    });

    it('should not modify 100% scale', () => {
      const scale: Scale = {
        type: 'scale',
        percentage: 100,
        children: [createText('x')],
      };
      const ast = createRoot([scale]);
      const result = toLatex(ast);
      expect(result).toBe('x');
    });
  });

  describe('Color', () => {
    it('should convert color', () => {
      const color: Color = {
        type: 'color',
        r: 255,
        g: 0,
        b: 0,
        children: [createText('x')],
      };
      const ast = createRoot([color]);
      const result = toLatex(ast);
      expect(result).toContain('\\color[RGB]{255,0,0}');
    });
  });

  describe('Delimiter', () => {
    it('should convert parentheses delimiter', () => {
      const delim: Delimiter = {
        type: 'delimiter',
        left: '(',
        right: ')',
        children: [createText('a')],
      };
      const ast = createRoot([delim]);
      const result = toLatex(ast);
      expect(result).toBe('\\left(a\\right)');
    });

    it('should convert bracket delimiter', () => {
      const delim: Delimiter = {
        type: 'delimiter',
        left: '[',
        right: ']',
        children: [createText('a')],
      };
      const ast = createRoot([delim]);
      const result = toLatex(ast);
      expect(result).toBe('\\left[a\\right]');
    });

    it('should convert brace delimiter', () => {
      const delim: Delimiter = {
        type: 'delimiter',
        left: '{',
        right: '}',
        children: [createText('a')],
      };
      const ast = createRoot([delim]);
      const result = toLatex(ast);
      expect(result).toContain('\\left\\{');
      expect(result).toContain('\\right\\}');
    });

    it('should convert pipe delimiter', () => {
      const delim: Delimiter = {
        type: 'delimiter',
        left: '|',
        right: '|',
        children: [createText('a')],
      };
      const ast = createRoot([delim]);
      const result = toLatex(ast);
      expect(result).toBe('\\left|a\\right|');
    });
  });

  describe('Choose', () => {
    it('should convert choose', () => {
      const choose: Choose = {
        type: 'choose',
        n: createText('n'),
        r: createText('r'),
        children: [createText('n'), createText('r')],
      };
      const ast = createRoot([choose]);
      const result = toLatex(ast);
      expect(result).toBe('\\binom{n}{r}');
    });
  });

  describe('Special Characters', () => {
    it('should convert normal space', () => {
      const ast = createRoot([createSpace('normal')]);
      const result = toLatex(ast);
      expect(result).toBe('\\ ');
    });

    it('should convert thin space', () => {
      const ast = createRoot([createSpace('thin')]);
      const result = toLatex(ast);
      expect(result).toBe('\\,');
    });

    it('should convert newline', () => {
      const ast = createRoot([createNewline()]);
      const result = toLatex(ast);
      expect(result).toBe('\\\\');
    });

    it('should convert alignment', () => {
      const ast = createRoot([createAlignment()]);
      const result = toLatex(ast);
      expect(result).toBe('&');
    });
  });

  describe('Unknown Type', () => {
    it('should return empty string for unknown type', () => {
      const unknown = { type: 'unknown' } as any;
      const ast = createRoot([unknown]);
      const result = toLatex(ast);
      expect(result).toBe('');
    });
  });

  describe('Options', () => {
    it('should wrap with dollar sign', () => {
      const ast = parse('a');
      const result = toLatex(ast, { wrap: 'dollar' });
      expect(result).toBe('$a$');
    });

    it('should wrap with double dollar sign in display mode', () => {
      const ast = parse('a');
      const result = toLatex(ast, { wrap: 'dollar', displayMode: true });
      expect(result).toBe('$$a$$');
    });

    it('should wrap with parentheses', () => {
      const ast = parse('a');
      const result = toLatex(ast, { wrap: 'paren' });
      expect(result).toBe('\\(a\\)');
    });

    it('should wrap with brackets in display mode', () => {
      const ast = parse('a');
      const result = toLatex(ast, { wrap: 'paren', displayMode: true });
      expect(result).toBe('\\[a\\]');
    });

    it('should not wrap with none option', () => {
      const ast = parse('a');
      const result = toLatex(ast, { wrap: 'none' });
      expect(result).toBe('a');
    });
  });

  describe('Unified Plugin', () => {
    it('should work as unified plugin', async () => {
      const processor = unified()
        .use(hwpeqParse)
        .use(hwpeqToLatex);

      const result = processor.processSync('a over b');
      expect(String(result)).toBe('\\frac{a}{b}');
    });

    it('should work with options', async () => {
      const processor = unified()
        .use(hwpeqParse)
        .use(hwpeqToLatex, { wrap: 'dollar' });

      const result = processor.processSync('a');
      expect(String(result)).toBe('$a$');
    });
  });

  describe('Complex Expressions', () => {
    it('should convert quadratic formula', () => {
      const ast = parse('{-b plusminus sqrt{b^2 - 4ac}} over {2a}');
      const result = toLatex(ast);
      expect(result).toContain('\\frac');
      expect(result).toContain('\\pm');
      expect(result).toContain('\\sqrt');
    });

    it('should convert integral expression', () => {
      const ast = parse('int_0^inf e^{-x^2}');
      const result = toLatex(ast);
      expect(result).toContain('\\int_{0}^{\\infty}');
    });

    it('should convert matrix', () => {
      const ast = parse('bmatrix{1 & 2 # 3 & 4}');
      const result = toLatex(ast);
      expect(result).toContain('\\begin{bmatrix}');
      expect(result).toContain('1 & 2');
      expect(result).toContain('3 & 4');
    });
  });
});
