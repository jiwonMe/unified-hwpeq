/**
 * unified-hwpeq Parser Tests
 */

import { describe, it, expect } from 'vitest';
import { parse, toLatex, stringify, inspect } from '../src/index.js';
import type { Root, Fraction, Sqrt, Superscript, Subscript, Matrix } from '../src/ast/types.js';

describe('Parser', () => {
  describe('Basic Parsing', () => {
    it('should parse simple text', () => {
      const ast = parse('abc');
      expect(ast.type).toBe('root');
      expect(ast.children.length).toBeGreaterThan(0);
    });

    it('should parse numbers', () => {
      const ast = parse('123');
      expect(ast.children[0].type).toBe('number');
    });

    it('should parse groups', () => {
      const ast = parse('{a + b}');
      expect(ast.children[0].type).toBe('group');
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
  });

  describe('Big Operators', () => {
    it('should parse sum', () => {
      const ast = parse('sum_{i=1}^n');
      expect(ast.children[0].type).toBe('sum');
    });

    it('should parse integral', () => {
      const ast = parse('int_0^1');
      expect(ast.children[0].type).toBe('integral');
    });

    it('should parse limit', () => {
      const ast = parse('lim_{x->0}');
      expect(ast.children[0].type).toBe('limit');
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
  });

  describe('Special Characters', () => {
    it('should parse space (~)', () => {
      const ast = parse('a~b');
      const space = ast.children.find(n => n.type === 'space');
      expect(space).toBeDefined();
    });

    it('should parse thin space (`)', () => {
      const ast = parse('a`b');
      const space = ast.children.find(n => n.type === 'space');
      expect(space).toBeDefined();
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

  describe('Quoted Strings', () => {
    it('should parse quoted string', () => {
      const ast = parse('"LongVariableName"');
      expect(ast.children[0].type).toBe('text');
    });
  });

  describe('Accents', () => {
    it('should parse hat', () => {
      const ast = parse('hat x');
      expect(ast.children[0].type).toBe('accent');
    });

    it('should parse bar', () => {
      const ast = parse('bar x');
      expect(ast.children[0].type).toBe('accent');
    });

    it('should parse vec', () => {
      const ast = parse('vec x');
      expect(ast.children[0].type).toBe('accent');
    });
  });
});

describe('LaTeX Conversion', () => {
  it('should convert fraction', () => {
    const ast = parse('a over b');
    const latex = toLatex(ast);
    expect(latex).toContain('\\frac');
  });

  it('should convert sqrt', () => {
    const ast = parse('sqrt x');
    const latex = toLatex(ast);
    expect(latex).toContain('\\sqrt');
  });

  it('should convert superscript', () => {
    const ast = parse('x^2');
    const latex = toLatex(ast);
    expect(latex).toContain('^{');
  });

  it('should convert subscript', () => {
    const ast = parse('x_i');
    const latex = toLatex(ast);
    expect(latex).toContain('_{');
  });

  it('should convert sum', () => {
    const ast = parse('sum_{i=1}^n');
    const latex = toLatex(ast);
    expect(latex).toContain('\\sum');
  });

  it('should convert integral', () => {
    const ast = parse('int_0^1');
    const latex = toLatex(ast);
    expect(latex).toContain('\\int');
  });

  it('should convert matrix', () => {
    const ast = parse('bmatrix{1 & 2 # 3 & 4}');
    const latex = toLatex(ast);
    expect(latex).toContain('\\begin{bmatrix}');
    expect(latex).toContain('\\end{bmatrix}');
  });

  it('should convert limit', () => {
    const ast = parse('lim_{x->0}');
    const latex = toLatex(ast);
    expect(latex).toContain('\\lim');
  });
});

describe('Stringify', () => {
  it('should roundtrip simple expression', () => {
    const original = 'a over b';
    const ast = parse(original);
    const result = stringify(ast);
    expect(result).toContain('over');
  });

  it('should roundtrip sqrt', () => {
    const original = 'sqrt x';
    const ast = parse(original);
    const result = stringify(ast);
    expect(result).toContain('sqrt');
  });

  it('should roundtrip matrix', () => {
    const ast = parse('matrix{a & b # c & d}');
    const result = stringify(ast);
    expect(result).toContain('matrix');
  });
});

describe('Inspect', () => {
  it('should output readable tree', () => {
    const ast = parse('a over b');
    const output = inspect(ast);
    expect(output).toContain('root');
    expect(output).toContain('fraction');
  });
});

describe('Complex Expressions', () => {
  it('should parse quadratic formula', () => {
    const ast = parse('{-b plusminus sqrt{b^2 - 4ac}} over {2a}');
    expect(ast.type).toBe('root');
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
});
