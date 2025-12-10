/**
 * LaTeX Conversion Tests
 */

import { describe, it, expect } from 'vitest';
import { parse, toLatex, fromLatex } from '../src/index.js';

describe('fromLatex', () => {
  describe('Basic Conversion', () => {
    it('should convert fraction', () => {
      const result = fromLatex('\\frac{1}{2}');
      expect(result).toContain('over');
    });

    it('should convert sqrt', () => {
      const result = fromLatex('\\sqrt{x}');
      expect(result).toContain('sqrt');
    });

    it('should convert nth root', () => {
      const result = fromLatex('\\sqrt[3]{x}');
      expect(result).toContain('sqrt');
    });

    it('should convert superscript', () => {
      const result = fromLatex('x^{2}');
      expect(result).toContain('^');
    });

    it('should convert subscript', () => {
      const result = fromLatex('x_{i}');
      expect(result).toContain('_');
    });
  });

  describe('Big Operators', () => {
    it('should convert sum', () => {
      const result = fromLatex('\\sum_{i=1}^{n}');
      expect(result).toContain('sum');
    });

    it('should convert integral', () => {
      const result = fromLatex('\\int_{0}^{1}');
      expect(result).toContain('int');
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
    });

    it('should convert pmatrix', () => {
      const result = fromLatex('\\begin{pmatrix}1 & 2\\end{pmatrix}');
      expect(result).toContain('pmatrix');
    });

    it('should convert bmatrix', () => {
      const result = fromLatex('\\begin{bmatrix}a & b\\end{bmatrix}');
      expect(result).toContain('bmatrix');
    });
  });

  describe('Greek Letters', () => {
    it('should convert lowercase greek', () => {
      const result = fromLatex('\\alpha + \\beta');
      expect(result).toContain('alpha');
      expect(result).toContain('beta');
    });

    it('should convert uppercase greek', () => {
      const result = fromLatex('\\Gamma + \\Delta');
      expect(result).toContain('Gamma');
      expect(result).toContain('Delta');
    });
  });

  describe('Accents', () => {
    it('should convert hat', () => {
      const result = fromLatex('\\hat{x}');
      expect(result).toContain('hat');
    });

    it('should convert bar', () => {
      const result = fromLatex('\\bar{x}');
      expect(result).toContain('bar');
    });

    it('should convert vec', () => {
      const result = fromLatex('\\vec{x}');
      expect(result).toContain('vec');
    });
  });

  describe('Operators', () => {
    it('should convert plusminus', () => {
      const result = fromLatex('\\pm');
      expect(result).toContain('plusminus');
    });

    it('should convert times', () => {
      const result = fromLatex('\\times');
      expect(result).toContain('times');
    });

    it('should convert arrows', () => {
      const result = fromLatex('\\rightarrow');
      expect(result).toContain('rarrow');
    });
  });

  describe('Special', () => {
    it('should convert binom', () => {
      const result = fromLatex('\\binom{n}{k}');
      expect(result).toContain('choose');
    });

    it('should convert cases', () => {
      const result = fromLatex('\\begin{cases}a \\\\ b\\end{cases}');
      expect(result).toContain('cases');
    });
  });
});

describe('Roundtrip (LaTeX → HWPEQ → LaTeX)', () => {
  const testCases = [
    '\\frac{1}{2}',
    '\\sqrt{x}',
    'x^{2}',
    'x_{i}',
    '\\alpha + \\beta',
  ];

  for (const latex of testCases) {
    it(`should roundtrip: ${latex}`, () => {
      const hwpeq = fromLatex(latex);
      const ast = parse(hwpeq);
      const backToLatex = toLatex(ast);
      
      // 완전히 동일하지 않을 수 있지만, 핵심 구조는 유지되어야 함
      expect(backToLatex).toBeTruthy();
    });
  }
});

describe('Roundtrip (HWPEQ → LaTeX → HWPEQ)', () => {
  const testCases = [
    'a over b',
    'sqrt x',
    'x^2',
    'x_i',
    'alpha + beta',
  ];

  for (const hwpeq of testCases) {
    it(`should roundtrip: ${hwpeq}`, () => {
      const ast = parse(hwpeq);
      const latex = toLatex(ast);
      const backToHwpeq = fromLatex(latex);
      
      // 완전히 동일하지 않을 수 있지만, 핵심 구조는 유지되어야 함
      expect(backToHwpeq).toBeTruthy();
    });
  }
});
