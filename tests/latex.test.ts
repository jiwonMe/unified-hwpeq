/**
 * LaTeX Conversion Tests (fromLatex)
 */

import { describe, it, expect } from 'vitest';
import { parse, toLatex, fromLatex } from '../src/index.js';

describe('fromLatex', () => {
  describe('Math Environment Wrappers', () => {
    it('should remove single dollar signs', () => {
      const result = fromLatex('$x$');
      expect(result).toBe('x');
    });

    it('should remove double dollar signs', () => {
      const result = fromLatex('$$x$$');
      expect(result).toBe('x');
    });

    it('should remove \\[ \\]', () => {
      const result = fromLatex('\\[x\\]');
      expect(result).toBe('x');
    });

    it('should remove \\( \\)', () => {
      const result = fromLatex('\\(x\\)');
      expect(result).toBe('x');
    });

    it('should handle whitespace', () => {
      const result = fromLatex('  x  ');
      expect(result).toBe('x');
    });
  });

  describe('Fractions', () => {
    it('should convert simple fraction', () => {
      const result = fromLatex('\\frac{1}{2}');
      expect(result).toContain('over');
    });

    it('should convert nested fractions', () => {
      const result = fromLatex('\\frac{\\frac{a}{b}}{c}');
      expect(result.match(/over/g)?.length).toBe(2);
    });

    it('should convert fraction with complex numerator', () => {
      const result = fromLatex('\\frac{a+b}{c}');
      expect(result).toContain('over');
    });
  });

  describe('Square Roots', () => {
    it('should convert sqrt', () => {
      const result = fromLatex('\\sqrt{x}');
      expect(result).toContain('sqrt');
    });

    it('should convert nth root', () => {
      const result = fromLatex('\\sqrt[3]{x}');
      expect(result).toContain('^');
      expect(result).toContain('sqrt');
    });

    it('should convert nested sqrt', () => {
      const result = fromLatex('\\sqrt{\\sqrt{x}}');
      expect(result.match(/sqrt/g)?.length).toBe(2);
    });
  });

  describe('Scripts', () => {
    it('should convert superscript', () => {
      const result = fromLatex('x^{2}');
      expect(result).toContain('^');
    });

    it('should convert subscript', () => {
      const result = fromLatex('x_{i}');
      expect(result).toContain('_');
    });

    it('should convert combined scripts', () => {
      const result = fromLatex('x_{i}^{2}');
      expect(result).toContain('^');
      expect(result).toContain('_');
    });
  });

  describe('Big Operators', () => {
    it('should convert sum', () => {
      const result = fromLatex('\\sum_{i=1}^{n}');
      expect(result).toContain('sum');
    });

    it('should convert simple sum', () => {
      const result = fromLatex('\\sum');
      expect(result).toContain('sum');
    });

    it('should convert prod', () => {
      const result = fromLatex('\\prod_{i=1}^{n}');
      expect(result).toContain('prod');
    });

    it('should convert integral', () => {
      const result = fromLatex('\\int_{0}^{1}');
      expect(result).toContain('int');
    });

    it('should convert double integral', () => {
      const result = fromLatex('\\iint');
      expect(result).toContain('dint');
    });

    it('should convert triple integral', () => {
      const result = fromLatex('\\iiint');
      expect(result).toContain('tint');
    });

    it('should convert contour integral', () => {
      const result = fromLatex('\\oint');
      expect(result).toContain('oint');
    });

    it('should convert limit', () => {
      const result = fromLatex('\\lim_{x \\to 0}');
      expect(result).toContain('lim');
    });
  });

  describe('Matrix', () => {
    it('should convert matrix', () => {
      const result = fromLatex('\\begin{matrix}1 & 2 \\\\ 3 & 4\\end{matrix}');
      expect(result).toContain('matrix');
      expect(result).toContain('#');
    });

    it('should convert pmatrix', () => {
      const result = fromLatex('\\begin{pmatrix}1 & 2\\end{pmatrix}');
      expect(result).toContain('pmatrix');
    });

    it('should convert bmatrix', () => {
      const result = fromLatex('\\begin{bmatrix}a & b\\end{bmatrix}');
      expect(result).toContain('bmatrix');
    });

    it('should convert vmatrix (determinant)', () => {
      const result = fromLatex('\\begin{vmatrix}a & b\\end{vmatrix}');
      expect(result).toContain('dmatrix');
    });

    it('should convert Vmatrix', () => {
      const result = fromLatex('\\begin{Vmatrix}a & b\\end{Vmatrix}');
      expect(result).toContain('dmatrix');
    });
  });

  describe('Cases and Aligned', () => {
    it('should convert cases', () => {
      const result = fromLatex('\\begin{cases}a \\\\ b\\end{cases}');
      expect(result).toContain('cases');
    });

    it('should convert aligned', () => {
      const result = fromLatex('\\begin{aligned}a \\\\ b\\end{aligned}');
      expect(result).toContain('eqalign');
    });
  });

  describe('Greek Letters', () => {
    const lowerGreek = ['alpha', 'beta', 'gamma', 'delta', 'epsilon', 'zeta', 'eta', 'theta',
      'iota', 'kappa', 'lambda', 'mu', 'nu', 'xi', 'pi', 'rho', 'sigma', 'tau', 'upsilon',
      'phi', 'chi', 'psi', 'omega'];

    for (const letter of lowerGreek) {
      it(`should convert \\${letter}`, () => {
        const result = fromLatex(`\\${letter}`);
        expect(result.toLowerCase()).toContain(letter);
      });
    }

    const upperGreek = ['Gamma', 'Delta', 'Theta', 'Lambda', 'Xi', 'Pi', 'Sigma', 'Upsilon',
      'Phi', 'Psi', 'Omega'];

    for (const letter of upperGreek) {
      it(`should convert \\${letter}`, () => {
        const result = fromLatex(`\\${letter}`);
        expect(result).toContain(letter);
      });
    }
  });

  describe('Accents', () => {
    const accents: Record<string, string> = {
      'hat': 'hat',
      'check': 'check',
      'tilde': 'tilde',
      'acute': 'acute',
      'grave': 'grave',
      'dot': 'dot',
      'ddot': 'ddot',
      'bar': 'bar',
      'vec': 'vec',
      'overline': 'bar',
      'underline': 'under',
      'widehat': 'hat',
      'widetilde': 'tilde',
    };

    for (const [latex, hwpeq] of Object.entries(accents)) {
      it(`should convert \\${latex}`, () => {
        const result = fromLatex(`\\${latex}{x}`);
        expect(result).toContain(hwpeq);
      });
    }

    it('should convert single character accent', () => {
      const result = fromLatex('\\hat x');
      expect(result).toContain('hat');
    });
  });

  describe('Operators', () => {
    it('should convert plusminus', () => {
      const result = fromLatex('\\pm');
      expect(result).toContain('plusminus');
    });

    it('should convert minusplus', () => {
      const result = fromLatex('\\mp');
      expect(result).toContain('minusplus');
    });

    it('should convert times', () => {
      const result = fromLatex('\\times');
      expect(result).toContain('times');
    });

    it('should convert div', () => {
      const result = fromLatex('\\div');
      expect(result).toContain('div');
    });

    it('should convert cdot', () => {
      const result = fromLatex('\\cdot');
      expect(result).toContain('cdot');
    });
  });

  describe('Relations', () => {
    it('should convert leq', () => {
      const result = fromLatex('\\leq');
      expect(result).toContain('leq');
    });

    it('should convert geq', () => {
      const result = fromLatex('\\geq');
      expect(result).toContain('geq');
    });

    it('should convert neq', () => {
      const result = fromLatex('\\neq');
      expect(result).toContain('neq');
    });

    it('should convert equiv', () => {
      const result = fromLatex('\\equiv');
      expect(result).toContain('equiv');
    });

    it('should convert approx', () => {
      const result = fromLatex('\\approx');
      expect(result).toContain('approx');
    });
  });

  describe('Set Operations', () => {
    it('should convert cup (union)', () => {
      const result = fromLatex('\\cup');
      expect(result).toContain('union');
    });

    it('should convert cap (intersection)', () => {
      const result = fromLatex('\\cap');
      expect(result).toContain('inter');
    });

    it('should convert subset', () => {
      const result = fromLatex('\\subset');
      expect(result).toContain('subset');
    });

    it('should convert supset', () => {
      const result = fromLatex('\\supset');
      expect(result).toContain('supset');
    });

    it('should convert in', () => {
      const result = fromLatex('\\in');
      expect(result.toLowerCase()).toContain('in');
    });

    it('should convert emptyset', () => {
      const result = fromLatex('\\emptyset');
      expect(result).toContain('emptyset');
    });
  });

  describe('Arrows', () => {
    it('should convert rightarrow', () => {
      const result = fromLatex('\\rightarrow');
      expect(result).toContain('rarrow');
    });

    it('should convert leftarrow', () => {
      const result = fromLatex('\\leftarrow');
      expect(result).toContain('larrow');
    });

    it('should convert Rightarrow', () => {
      const result = fromLatex('\\Rightarrow');
      expect(result).toContain('RARROW');
    });

    it('should convert Leftarrow', () => {
      const result = fromLatex('\\Leftarrow');
      expect(result).toContain('LARROW');
    });

    it('should convert leftrightarrow', () => {
      const result = fromLatex('\\leftrightarrow');
      expect(result).toContain('lrarrow');
    });

    it('should convert to', () => {
      const result = fromLatex('\\to');
      expect(result).toContain('rarrow');
    });

    it('should convert mapsto', () => {
      const result = fromLatex('\\mapsto');
      expect(result).toContain('mapsto');
    });
  });

  describe('Misc Symbols', () => {
    it('should convert infty', () => {
      const result = fromLatex('\\infty');
      expect(result).toContain('inf');
    });

    it('should convert partial', () => {
      const result = fromLatex('\\partial');
      expect(result).toContain('partial');
    });

    it('should convert forall', () => {
      const result = fromLatex('\\forall');
      expect(result).toContain('forall');
    });

    it('should convert exists', () => {
      const result = fromLatex('\\exists');
      expect(result).toContain('exists');
    });

    it('should convert cdots', () => {
      const result = fromLatex('\\cdots');
      expect(result).toContain('cdots');
    });

    it('should convert ldots', () => {
      const result = fromLatex('\\ldots');
      expect(result).toContain('ldots');
    });

    it('should convert prime', () => {
      const result = fromLatex('\\prime');
      expect(result).toContain('prime');
    });

    it('should convert apostrophe as prime', () => {
      const result = fromLatex("'");
      expect(result).toContain('prime');
    });
  });

  describe('Trigonometric Functions', () => {
    const funcs = ['sin', 'cos', 'tan', 'cot', 'sec', 'csc', 'arcsin', 'arccos', 'arctan',
      'sinh', 'cosh', 'tanh', 'log', 'ln', 'exp', 'max', 'min', 'det', 'gcd', 'lcm', 'mod'];

    for (const func of funcs) {
      it(`should convert \\${func}`, () => {
        const result = fromLatex(`\\${func}`);
        expect(result.toLowerCase()).toContain(func);
      });
    }
  });

  describe('Spacing', () => {
    it('should convert \\ (space)', () => {
      const result = fromLatex('\\ ');
      expect(result).toContain('~');
    });

    it('should convert \\, (thin space)', () => {
      const result = fromLatex('\\,');
      expect(result).toContain('`');
    });

    it('should convert \\; (medium space)', () => {
      const result = fromLatex('\\;');
      expect(result).toContain('~');
    });

    it('should convert \\quad', () => {
      const result = fromLatex('\\quad');
      expect(result).toContain('~~');
    });

    it('should convert \\qquad', () => {
      const result = fromLatex('\\qquad');
      expect(result).toContain('~~~~');
    });
  });

  describe('Font Commands', () => {
    it('should convert mathrm', () => {
      const result = fromLatex('\\mathrm{x}');
      expect(result).toContain('rm');
    });

    it('should convert mathit', () => {
      const result = fromLatex('\\mathit{x}');
      expect(result).toContain('it');
    });

    it('should convert mathbf', () => {
      const result = fromLatex('\\mathbf{x}');
      expect(result).toContain('bold');
    });

    it('should convert text', () => {
      const result = fromLatex('\\text{hello}');
      expect(result).toContain('"hello"');
    });
  });

  describe('Delimiters', () => {
    it('should convert left/right parentheses', () => {
      const result = fromLatex('\\left( x \\right)');
      expect(result).toContain('LEFT(');
      expect(result).toContain('RIGHT)');
    });

    it('should convert left/right brackets', () => {
      const result = fromLatex('\\left[ x \\right]');
      expect(result).toContain('LEFT[');
      expect(result).toContain('RIGHT]');
    });
  });

  describe('Special', () => {
    it('should convert binom', () => {
      const result = fromLatex('\\binom{n}{k}');
      expect(result).toContain('choose');
    });

    it('should remove escaped braces', () => {
      const result = fromLatex('\\{x\\}');
      expect(result).toContain('{');
      expect(result).toContain('}');
    });

    it('should convert newlines', () => {
      const result = fromLatex('a \\\\ b');
      expect(result).toContain('#');
    });
  });

  describe('Options', () => {
    it('should work with debug option', () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
      fromLatex('x', { debug: true });
      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });
  });

  describe('Complex Expressions', () => {
    it('should convert quadratic formula', () => {
      const result = fromLatex('\\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}');
      expect(result).toContain('over');
      expect(result).toContain('sqrt');
      expect(result).toContain('plusminus');
    });

    it('should convert integral with limits', () => {
      const result = fromLatex('\\int_0^\\infty e^{-x^2} dx');
      expect(result).toContain('int');
      expect(result).toContain('inf');
    });

    it('should convert sum formula', () => {
      const result = fromLatex('\\sum_{i=1}^n i^2 = \\frac{n(n+1)(2n+1)}{6}');
      expect(result).toContain('sum');
      expect(result).toContain('over');
    });
  });
});

describe('Roundtrip Tests', () => {
  describe('LaTeX → HWPEQ → LaTeX', () => {
    const testCases = [
      '\\frac{1}{2}',
      '\\sqrt{x}',
      'x^{2}',
      'x_{i}',
      '\\alpha + \\beta',
      '\\sum_{i=1}^{n}',
      '\\int_{0}^{1}',
    ];

    for (const latex of testCases) {
      it(`should roundtrip: ${latex}`, () => {
        const hwpeq = fromLatex(latex);
        const ast = parse(hwpeq);
        const backToLatex = toLatex(ast);
        expect(backToLatex).toBeTruthy();
      });
    }
  });

  describe('HWPEQ → LaTeX → HWPEQ', () => {
    const testCases = [
      'a over b',
      'sqrt x',
      'x^2',
      'x_i',
      'alpha + beta',
      'sum_{i=1}^n',
      'int_0^1',
    ];

    for (const hwpeq of testCases) {
      it(`should roundtrip: ${hwpeq}`, () => {
        const ast = parse(hwpeq);
        const latex = toLatex(ast);
        const backToHwpeq = fromLatex(latex);
        expect(backToHwpeq).toBeTruthy();
      });
    }
  });
});

// vitest mock for console.log
import { vi } from 'vitest';
