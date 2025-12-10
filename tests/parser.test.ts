/**
 * unified-hwpeq Parser Tests
 */

import { describe, it, expect } from 'vitest';
import { parse, Parser, ParseError } from '../src/index.js';
import type {
  Root,
  Fraction,
  Sqrt,
  Superscript,
  Subscript,
  Matrix,
  Accent,
  Integral,
  Sum,
  Product,
  Limit,
  Cases,
  Pile,
  EqAlign,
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
  Group,
  Number as NumberNode,
} from '../src/ast/types.js';

describe('Parser', () => {
  describe('Basic Parsing', () => {
    it('should parse empty string', () => {
      const ast = parse('');
      expect(ast.type).toBe('root');
      expect(ast.children).toHaveLength(0);
    });

    it('should parse simple text', () => {
      const ast = parse('abc');
      expect(ast.type).toBe('root');
      expect(ast.children.length).toBeGreaterThan(0);
    });

    it('should parse numbers', () => {
      const ast = parse('123');
      expect(ast.children[0].type).toBe('number');
      expect((ast.children[0] as NumberNode).value).toBe('123');
    });

    it('should parse groups', () => {
      const ast = parse('{a + b}');
      expect(ast.children[0].type).toBe('group');
    });

    it('should parse function names with roman style', () => {
      const ast = parse('sin');
      const text = ast.children[0] as Text;
      expect(text.type).toBe('text');
      expect(text.data?.roman).toBe(true);
    });

    it('should parse reserved words with roman style', () => {
      const ast = parse('if');
      const text = ast.children[0] as Text;
      expect(text.data?.roman).toBe(true);
    });

    it('should parse quoted text', () => {
      const ast = parse('"LongVariableName"');
      const text = ast.children[0] as Text;
      expect(text.type).toBe('text');
      expect(text.value).toBe('LongVariableName');
      expect(text.quoted).toBe(true);
    });

    it('should parse symbols', () => {
      const ast = parse('alpha');
      expect(ast.children[0].type).toBe('symbol');
    });

    it('should parse operators as symbols', () => {
      const ast = parse('+ - = < > * /');
      expect(ast.children.filter(n => n.type === 'symbol').length).toBeGreaterThan(0);
    });

    it('should parse parentheses and brackets as symbols', () => {
      const ast = parse('( ) [ ]');
      expect(ast.children.filter(n => n.type === 'symbol').length).toBe(4);
    });
  });

  describe('Fractions', () => {
    it('should parse simple fraction', () => {
      const ast = parse('a over b');
      const fraction = ast.children[0] as Fraction;
      expect(fraction.type).toBe('fraction');
      expect(fraction.noLine).toBeFalsy();
    });

    it('should parse atop (no line)', () => {
      const ast = parse('a atop b');
      const fraction = ast.children[0] as Fraction;
      expect(fraction.type).toBe('fraction');
      expect(fraction.noLine).toBe(true);
    });

    it('should parse nested fractions', () => {
      const ast = parse('{a over b} over {c over d}');
      const fraction = ast.children[0] as Fraction;
      expect(fraction.type).toBe('fraction');
      expect((fraction.numerator as Group).children[0].type).toBe('fraction');
    });

    it('should parse OVER (uppercase)', () => {
      const ast = parse('a OVER b');
      expect(ast.children[0].type).toBe('fraction');
    });

    it('should parse ATOP (uppercase)', () => {
      const ast = parse('a ATOP b');
      const fraction = ast.children[0] as Fraction;
      expect(fraction.noLine).toBe(true);
    });

    it('should parse chained fractions', () => {
      const ast = parse('a over b over c');
      expect(ast.children[0].type).toBe('fraction');
    });
  });

  describe('Square Roots', () => {
    it('should parse simple sqrt', () => {
      const ast = parse('sqrt x');
      const sqrt = ast.children[0] as Sqrt;
      expect(sqrt.type).toBe('sqrt');
      expect(sqrt.index).toBeUndefined();
    });

    it('should parse sqrt with group', () => {
      const ast = parse('sqrt{x^2 + 1}');
      const sqrt = ast.children[0] as Sqrt;
      expect(sqrt.type).toBe('sqrt');
      expect(sqrt.radicand.type).toBe('group');
    });

    it('should parse SQRT (uppercase)', () => {
      const ast = parse('SQRT x');
      expect(ast.children[0].type).toBe('sqrt');
    });
  });

  describe('Scripts (Superscript/Subscript)', () => {
    it('should parse superscript', () => {
      const ast = parse('x^2');
      const script = ast.children[0] as Superscript;
      expect(script.type).toBe('superscript');
    });

    it('should parse subscript', () => {
      const ast = parse('x_i');
      const script = ast.children[0] as Subscript;
      expect(script.type).toBe('subscript');
    });

    it('should parse combined scripts', () => {
      const ast = parse('x_i^2');
      expect(ast.children.length).toBeGreaterThan(0);
    });

    it('should parse SUP command', () => {
      const ast = parse('x SUP 2');
      expect(ast.children[0].type).toBe('superscript');
    });

    it('should parse sub command', () => {
      const ast = parse('x sub i');
      expect(ast.children[0].type).toBe('subscript');
    });

    it('should parse superscript with group', () => {
      const ast = parse('x^{a+b}');
      const script = ast.children[0] as Superscript;
      expect(script.superscript.type).toBe('group');
    });
  });

  describe('Left Scripts', () => {
    it('should parse left superscript', () => {
      const ast = parse('LSUP n A');
      const lsup = ast.children[0] as LeftSuperscript;
      expect(lsup.type).toBe('leftSuperscript');
    });

    it('should parse left subscript', () => {
      const ast = parse('LSUB m A');
      const lsub = ast.children[0] as LeftSubscript;
      expect(lsub.type).toBe('leftSubscript');
    });

    it('should parse lsup (lowercase)', () => {
      const ast = parse('lsup n A');
      expect(ast.children[0].type).toBe('leftSuperscript');
    });

    it('should parse lsub (lowercase)', () => {
      const ast = parse('lsub m A');
      expect(ast.children[0].type).toBe('leftSubscript');
    });
  });

  describe('Big Operators', () => {
    describe('Integral', () => {
      it('should parse simple integral', () => {
        const ast = parse('int');
        expect(ast.children[0].type).toBe('integral');
      });

      it('should parse integral with limits', () => {
        const ast = parse('int_0^1');
        const integral = ast.children[0] as Integral;
        expect(integral.type).toBe('integral');
        expect(integral.lower).toBeDefined();
        expect(integral.upper).toBeDefined();
      });

      it('should parse integral with from/to', () => {
        const ast = parse('int from 0 to 1');
        const integral = ast.children[0] as Integral;
        expect(integral.lower).toBeDefined();
        expect(integral.upper).toBeDefined();
      });

      it('should parse oint (contour integral)', () => {
        const ast = parse('oint');
        const integral = ast.children[0] as Integral;
        expect(integral.variant).toBe('oint');
      });

      it('should parse dint (double integral)', () => {
        const ast = parse('dint');
        const integral = ast.children[0] as Integral;
        expect(integral.variant).toBe('dint');
      });

      it('should parse tint (triple integral)', () => {
        const ast = parse('tint');
        const integral = ast.children[0] as Integral;
        expect(integral.variant).toBe('tint');
      });

      it('should parse INT (uppercase)', () => {
        const ast = parse('INT');
        expect(ast.children[0].type).toBe('integral');
      });
    });

    describe('Sum', () => {
      it('should parse simple sum', () => {
        const ast = parse('sum');
        expect(ast.children[0].type).toBe('sum');
      });

      it('should parse sum with limits', () => {
        const ast = parse('sum_{i=1}^n');
        const sum = ast.children[0] as Sum;
        expect(sum.lower).toBeDefined();
        expect(sum.upper).toBeDefined();
      });

      it('should parse sum with from/to', () => {
        const ast = parse('sum from {i=1} to n');
        const sum = ast.children[0] as Sum;
        expect(sum.lower).toBeDefined();
      });

      it('should parse SUM (uppercase)', () => {
        const ast = parse('SUM');
        expect(ast.children[0].type).toBe('sum');
      });
    });

    describe('Product', () => {
      it('should parse simple product', () => {
        const ast = parse('prod');
        expect(ast.children[0].type).toBe('product');
      });

      it('should parse product with limits', () => {
        const ast = parse('prod_{i=1}^n');
        const prod = ast.children[0] as Product;
        expect(prod.lower).toBeDefined();
        expect(prod.upper).toBeDefined();
      });

      it('should parse PROD (uppercase)', () => {
        const ast = parse('PROD');
        expect(ast.children[0].type).toBe('product');
      });
    });

    describe('Limit', () => {
      it('should parse simple limit', () => {
        const ast = parse('lim');
        const limit = ast.children[0] as Limit;
        expect(limit.type).toBe('limit');
        expect(limit.uppercase).toBe(false);
      });

      it('should parse limit with condition', () => {
        const ast = parse('lim_{x->0}');
        const limit = ast.children[0] as Limit;
        expect(limit.condition).toBeDefined();
      });

      it('should parse Lim (uppercase)', () => {
        const ast = parse('Lim');
        const limit = ast.children[0] as Limit;
        expect(limit.uppercase).toBe(true);
      });

      it('should parse LIM (all uppercase)', () => {
        const ast = parse('LIM');
        const limit = ast.children[0] as Limit;
        expect(limit.uppercase).toBe(true);
      });
    });
  });

  describe('Matrix', () => {
    it('should parse simple matrix', () => {
      const ast = parse('matrix{a & b # c & d}');
      const matrix = ast.children[0] as Matrix;
      expect(matrix.type).toBe('matrix');
      expect(matrix.rows.length).toBe(2);
    });

    it('should parse pmatrix', () => {
      const ast = parse('pmatrix{1 & 2 # 3 & 4}');
      const matrix = ast.children[0] as Matrix;
      expect(matrix.variant).toBe('pmatrix');
    });

    it('should parse bmatrix', () => {
      const ast = parse('bmatrix{1 & 2 # 3 & 4}');
      const matrix = ast.children[0] as Matrix;
      expect(matrix.variant).toBe('bmatrix');
    });

    it('should parse dmatrix', () => {
      const ast = parse('dmatrix{1 & 2 # 3 & 4}');
      const matrix = ast.children[0] as Matrix;
      expect(matrix.variant).toBe('dmatrix');
    });

    it('should parse MATRIX (uppercase)', () => {
      const ast = parse('MATRIX{1 & 2}');
      expect(ast.children[0].type).toBe('matrix');
    });

    it('should parse single row matrix', () => {
      const ast = parse('matrix{1 & 2 & 3}');
      const matrix = ast.children[0] as Matrix;
      expect(matrix.rows.length).toBe(1);
    });

    it('should parse empty cells', () => {
      const ast = parse('matrix{1 # 2}');
      const matrix = ast.children[0] as Matrix;
      expect(matrix.rows.length).toBe(2);
    });
  });

  describe('Cases', () => {
    it('should parse simple cases', () => {
      const ast = parse('cases{a # b}');
      const cases = ast.children[0] as Cases;
      expect(cases.type).toBe('cases');
      expect(cases.rows.length).toBe(2);
    });

    it('should parse CASES (uppercase)', () => {
      const ast = parse('CASES{x # y}');
      expect(ast.children[0].type).toBe('cases');
    });
  });

  describe('Pile', () => {
    it('should parse pile (center)', () => {
      const ast = parse('pile{a # b}');
      const pile = ast.children[0] as Pile;
      expect(pile.type).toBe('pile');
      expect(pile.alignment).toBe('center');
    });

    it('should parse lpile (left)', () => {
      const ast = parse('lpile{a # b}');
      const pile = ast.children[0] as Pile;
      expect(pile.alignment).toBe('left');
    });

    it('should parse rpile (right)', () => {
      const ast = parse('rpile{a # b}');
      const pile = ast.children[0] as Pile;
      expect(pile.alignment).toBe('right');
    });

    it('should parse PILE (uppercase)', () => {
      const ast = parse('PILE{a # b}');
      expect(ast.children[0].type).toBe('pile');
    });
  });

  describe('EqAlign', () => {
    it('should parse eqalign', () => {
      const ast = parse('eqalign{a & = b # c & = d}');
      const eqalign = ast.children[0] as EqAlign;
      expect(eqalign.type).toBe('eqalign');
    });

    it('should parse EQALIGN (uppercase)', () => {
      const ast = parse('EQALIGN{a # b}');
      expect(ast.children[0].type).toBe('eqalign');
    });
  });

  describe('Choose', () => {
    it('should parse choose', () => {
      const ast = parse('choose n r');
      const choose = ast.children[0] as Choose;
      expect(choose.type).toBe('choose');
    });

    it('should parse binom', () => {
      const ast = parse('binom n k');
      expect(ast.children[0].type).toBe('choose');
    });

    it('should parse CHOOSE (uppercase)', () => {
      const ast = parse('CHOOSE n r');
      expect(ast.children[0].type).toBe('choose');
    });

    it('should parse BINOM (uppercase)', () => {
      const ast = parse('BINOM n k');
      expect(ast.children[0].type).toBe('choose');
    });
  });

  describe('Special Characters', () => {
    it('should parse space (~)', () => {
      const ast = parse('a~b');
      const space = ast.children.find(n => n.type === 'space') as Space;
      expect(space).toBeDefined();
      expect(space.variant).toBe('normal');
    });

    it('should parse thin space (`)', () => {
      const ast = parse('a`b');
      const space = ast.children.find(n => n.type === 'space') as Space;
      expect(space).toBeDefined();
      expect(space.variant).toBe('thin');
    });

    it('should parse newline (#)', () => {
      const ast = parse('a # b');
      const newline = ast.children.find(n => n.type === 'newline');
      expect(newline).toBeDefined();
    });

    it('should parse alignment (&)', () => {
      const ast = parse('a & b');
      const align = ast.children.find(n => n.type === 'alignment');
      expect(align).toBeDefined();
    });
  });

  describe('Accents', () => {
    const accentTypes = ['hat', 'check', 'tilde', 'acute', 'grave', 'dot', 'ddot', 'bar', 'vec', 'dyad', 'under', 'arch'];

    for (const accentType of accentTypes) {
      it(`should parse ${accentType}`, () => {
        const ast = parse(`${accentType} x`);
        const accent = ast.children[0] as Accent;
        expect(accent.type).toBe('accent');
        expect(accent.accentType).toBe(accentType);
      });
    }

    it('should parse HAT (uppercase)', () => {
      const ast = parse('HAT x');
      expect(ast.children[0].type).toBe('accent');
    });

    it('should parse accent with group', () => {
      const ast = parse('hat{ab}');
      const accent = ast.children[0] as Accent;
      expect(accent.base.type).toBe('group');
    });
  });

  describe('Delimiter', () => {
    it('should parse LEFT...RIGHT delimiter', () => {
      const ast = parse('LEFT( a + b RIGHT)');
      const delim = ast.children[0] as Delimiter;
      expect(delim.type).toBe('delimiter');
      expect(delim.left).toBe('(');
      expect(delim.right).toBe(')');
    });

    it('should parse left...right (lowercase)', () => {
      const ast = parse('left[ a right]');
      expect(ast.children[0].type).toBe('delimiter');
    });
  });

  describe('Font', () => {
    it('should parse rm (roman)', () => {
      const ast = parse('rm x');
      const font = ast.children[0] as Font;
      expect(font.type).toBe('font');
      expect(font.fontType).toBe('rm');
    });

    it('should parse it (italic)', () => {
      const ast = parse('it x');
      const font = ast.children[0] as Font;
      expect(font.fontType).toBe('it');
    });

    it('should parse bold', () => {
      const ast = parse('bold x');
      const font = ast.children[0] as Font;
      expect(font.fontType).toBe('bold');
    });

    it('should parse RM (uppercase)', () => {
      const ast = parse('RM x');
      expect(ast.children[0].type).toBe('font');
    });
  });

  describe('Scale', () => {
    it('should parse scale', () => {
      const ast = parse('scale 50 x');
      const scale = ast.children[0] as Scale;
      expect(scale.type).toBe('scale');
      expect(scale.percentage).toBe(50);
    });

    it('should parse SCALE (uppercase)', () => {
      const ast = parse('SCALE 100 x');
      expect(ast.children[0].type).toBe('scale');
    });
  });

  describe('Color', () => {
    it('should parse color', () => {
      const ast = parse('COLOR {255,0,0} x');
      const color = ast.children[0] as Color;
      expect(color.type).toBe('color');
      expect(color.r).toBe(255);
      expect(color.g).toBe(0);
      expect(color.b).toBe(0);
    });

    it('should parse color (lowercase)', () => {
      const ast = parse('color {0,255,0} x');
      expect(ast.children[0].type).toBe('color');
    });
  });

  describe('NOT', () => {
    it('should parse not', () => {
      const ast = parse('not =');
      const accent = ast.children[0] as Accent;
      expect(accent.type).toBe('accent');
      expect(accent.data?.not).toBe(true);
    });

    it('should parse NOT (uppercase)', () => {
      const ast = parse('NOT =');
      expect(ast.children[0].type).toBe('accent');
    });
  });

  describe('TIMES', () => {
    it('should parse times', () => {
      const ast = parse('times');
      const symbol = ast.children[0] as Symbol;
      expect(symbol.type).toBe('symbol');
      expect(symbol.value).toBe('×');
    });

    it('should parse TIMES (uppercase)', () => {
      const ast = parse('TIMES');
      expect(ast.children[0].type).toBe('symbol');
    });
  });

  describe('BIGG', () => {
    it('should parse bigg', () => {
      const ast = parse('bigg (');
      const symbol = ast.children[0] as Symbol;
      expect(symbol.type).toBe('symbol');
      expect(symbol.data?.big).toBe(true);
    });

    it('should parse BIGG (uppercase)', () => {
      const ast = parse('BIGG (');
      expect(ast.children[0].type).toBe('symbol');
    });

    it('should parse biggl', () => {
      const ast = parse('biggl (');
      expect(ast.children[0].type).toBe('symbol');
    });

    it('should parse biggr', () => {
      const ast = parse('biggr )');
      expect(ast.children[0].type).toBe('symbol');
    });
  });

  describe('Parser Options', () => {
    it('should use strict mode', () => {
      const parser = new Parser({ strict: true });
      expect(() => parser.parse('unknowncommand')).not.toThrow();
    });

    it('should handle unknown commands in non-strict mode', () => {
      const ast = parse('unknowntext');
      expect(ast.children[0].type).toBe('text');
    });
  });

  describe('Error Handling', () => {
    it('ParseError should have correct properties', () => {
      try {
        parse('hat'); // hat without argument
      } catch (e) {
        if (e instanceof ParseError) {
          expect(e.token).toBeDefined();
          expect(e.position).toBeDefined();
          expect(e.name).toBe('ParseError');
        }
      }
    });
  });
});

describe('Complex Expressions', () => {
  it('should parse quadratic formula', () => {
    const ast = parse('{-b plusminus sqrt{b^2 - 4ac}} over {2a}');
    expect(ast.type).toBe('root');
    expect(ast.children[0].type).toBe('fraction');
  });

  it('should parse integral expression', () => {
    const ast = parse('int_0^inf e^{-x^2} dx');
    expect(ast.children[0].type).toBe('integral');
  });

  it('should parse De Morgan law', () => {
    const ast = parse('(A UNION B)^C = A^C INTER B^C');
    expect(ast.type).toBe('root');
  });

  it('should parse limit with sum', () => {
    const ast = parse('lim_{N->inf} {1 over N} sum_{n=1}^N');
    expect(ast.type).toBe('root');
  });

  it('should parse nested groups', () => {
    const ast = parse('{{a}}');
    const outer = ast.children[0] as Group;
    expect(outer.type).toBe('group');
    expect(outer.children[0].type).toBe('group');
  });

  it('should parse complex matrix', () => {
    const ast = parse('pmatrix{a^2 & b over c # sqrt{d} & e_f}');
    const matrix = ast.children[0] as Matrix;
    expect(matrix.type).toBe('matrix');
  });

  it('should parse multiple fractions', () => {
    const ast = parse('{a over b} + {c over d}');
    // {a over b}는 group 안에 fraction이 있음
    const groups = ast.children.filter(n => n.type === 'group') as Group[];
    expect(groups.length).toBe(2);
    // 각 group 안에 fraction이 있어야 함
    for (const group of groups) {
      const fraction = group.children.find(n => n.type === 'fraction');
      expect(fraction).toBeDefined();
    }
  });

  it('should parse expressions with Greek letters', () => {
    const ast = parse('alpha + beta = gamma');
    const symbols = ast.children.filter(n => n.type === 'symbol');
    expect(symbols.length).toBeGreaterThan(0);
  });

  it('should parse arrows in limit', () => {
    const ast = parse('lim_{x -> 0}');
    expect(ast.children[0].type).toBe('limit');
  });

  it('should parse long expression', () => {
    const ast = parse('sum_{i=1}^n i^2 = {n(n+1)(2n+1)} over 6');
    expect(ast.type).toBe('root');
  });
});
