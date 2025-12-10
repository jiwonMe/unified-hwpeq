/**
 * AST Types Tests
 *
 * AST 타입 가드 및 팩토리 함수 테스트
 */

import { describe, it, expect } from 'vitest';
import {
  // Type Guards
  isParent,
  isLiteral,
  isRoot,
  isText,
  isGroup,
  isFraction,
  isMatrix,
  // Factory Functions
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
import type {
  Root,
  Text,
  Group,
  Fraction,
  Sqrt,
  Superscript,
  Subscript,
  Space,
  Newline,
  Alignment,
  Symbol,
  Number as NumberNode,
  Matrix,
  HwpEqNode,
  HwpEqParent,
  HwpEqLiteral,
  SymbolCategory,
} from '../src/ast/types.js';

describe('Type Guards', () => {
  describe('isParent', () => {
    it('should return true for nodes with children', () => {
      const root = createRoot([]);
      expect(isParent(root)).toBe(true);
    });

    it('should return true for group', () => {
      const group = createGroup([]);
      expect(isParent(group)).toBe(true);
    });

    it('should return false for literal nodes', () => {
      const text = createText('a');
      expect(isParent(text as HwpEqNode)).toBe(false);
    });

    it('should return false for nodes without children', () => {
      const space = createSpace();
      expect(isParent(space as HwpEqNode)).toBe(false);
    });
  });

  describe('isLiteral', () => {
    it('should return true for text', () => {
      const text = createText('a');
      expect(isLiteral(text as HwpEqNode)).toBe(true);
    });

    it('should return true for number', () => {
      const num = createNumber('123');
      expect(isLiteral(num as HwpEqNode)).toBe(true);
    });

    it('should return true for symbol', () => {
      const sym = createSymbol('α');
      expect(isLiteral(sym as HwpEqNode)).toBe(true);
    });

    it('should return false for non-literal nodes', () => {
      const root = createRoot([]);
      expect(isLiteral(root as HwpEqNode)).toBe(false);
    });
  });

  describe('isRoot', () => {
    it('should return true for root', () => {
      const root = createRoot([]);
      expect(isRoot(root)).toBe(true);
    });

    it('should return false for non-root', () => {
      const text = createText('a');
      expect(isRoot(text as HwpEqNode)).toBe(false);
    });
  });

  describe('isText', () => {
    it('should return true for text', () => {
      const text = createText('hello');
      expect(isText(text as HwpEqNode)).toBe(true);
    });

    it('should return false for non-text', () => {
      const num = createNumber('123');
      expect(isText(num as HwpEqNode)).toBe(false);
    });
  });

  describe('isGroup', () => {
    it('should return true for group', () => {
      const group = createGroup([]);
      expect(isGroup(group as HwpEqNode)).toBe(true);
    });

    it('should return false for non-group', () => {
      const root = createRoot([]);
      expect(isGroup(root as HwpEqNode)).toBe(false);
    });
  });

  describe('isFraction', () => {
    it('should return true for fraction', () => {
      const fraction = createFraction(createText('a'), createText('b'));
      expect(isFraction(fraction as HwpEqNode)).toBe(true);
    });

    it('should return false for non-fraction', () => {
      const text = createText('a');
      expect(isFraction(text as HwpEqNode)).toBe(false);
    });
  });

  describe('isMatrix', () => {
    it('should return true for matrix', () => {
      const matrix: Matrix = {
        type: 'matrix',
        variant: 'matrix',
        rows: [],
        children: [],
      };
      expect(isMatrix(matrix as HwpEqNode)).toBe(true);
    });

    it('should return false for non-matrix', () => {
      const group = createGroup([]);
      expect(isMatrix(group as HwpEqNode)).toBe(false);
    });
  });
});

describe('Factory Functions', () => {
  describe('createRoot', () => {
    it('should create root with empty children by default', () => {
      const root = createRoot();
      expect(root.type).toBe('root');
      expect(root.children).toEqual([]);
    });

    it('should create root with provided children', () => {
      const text = createText('a');
      const root = createRoot([text]);
      expect(root.children).toHaveLength(1);
      expect(root.children[0]).toBe(text);
    });
  });

  describe('createText', () => {
    it('should create text with value', () => {
      const text = createText('hello');
      expect(text.type).toBe('text');
      expect(text.value).toBe('hello');
      expect(text.quoted).toBe(false);
    });

    it('should create quoted text', () => {
      const text = createText('hello', true);
      expect(text.quoted).toBe(true);
    });
  });

  describe('createNumber', () => {
    it('should create number with value', () => {
      const num = createNumber('123');
      expect(num.type).toBe('number');
      expect(num.value).toBe('123');
    });

    it('should create decimal number', () => {
      const num = createNumber('3.14');
      expect(num.value).toBe('3.14');
    });
  });

  describe('createSymbol', () => {
    it('should create symbol with value', () => {
      const sym = createSymbol('α');
      expect(sym.type).toBe('symbol');
      expect(sym.value).toBe('α');
    });

    it('should create symbol with category', () => {
      const sym = createSymbol('α', 'greek-lower');
      expect(sym.category).toBe('greek-lower');
    });

    it('should create symbol without category', () => {
      const sym = createSymbol('+');
      expect(sym.category).toBeUndefined();
    });

    it('should accept all symbol categories', () => {
      const categories: SymbolCategory[] = [
        'greek-upper', 'greek-lower', 'greek-variant',
        'operator', 'relation', 'set', 'logic',
        'arrow', 'misc', 'punctuation'
      ];
      for (const cat of categories) {
        const sym = createSymbol('x', cat);
        expect(sym.category).toBe(cat);
      }
    });
  });

  describe('createGroup', () => {
    it('should create empty group by default', () => {
      const group = createGroup();
      expect(group.type).toBe('group');
      expect(group.children).toEqual([]);
    });

    it('should create group with children', () => {
      const text = createText('a');
      const group = createGroup([text]);
      expect(group.children).toHaveLength(1);
    });
  });

  describe('createFraction', () => {
    it('should create fraction with numerator and denominator', () => {
      const num = createText('a');
      const den = createText('b');
      const fraction = createFraction(num, den);

      expect(fraction.type).toBe('fraction');
      expect(fraction.numerator).toBe(num);
      expect(fraction.denominator).toBe(den);
      expect(fraction.noLine).toBe(false);
    });

    it('should create fraction without line (atop)', () => {
      const num = createText('a');
      const den = createText('b');
      const fraction = createFraction(num, den, true);

      expect(fraction.noLine).toBe(true);
    });

    it('should include numerator and denominator in children', () => {
      const num = createText('a');
      const den = createText('b');
      const fraction = createFraction(num, den);

      expect(fraction.children).toHaveLength(2);
      expect(fraction.children[0]).toBe(num);
      expect(fraction.children[1]).toBe(den);
    });
  });

  describe('createSqrt', () => {
    it('should create sqrt with radicand', () => {
      const radicand = createText('x');
      const sqrt = createSqrt(radicand);

      expect(sqrt.type).toBe('sqrt');
      expect(sqrt.radicand).toBe(radicand);
      expect(sqrt.index).toBeUndefined();
    });

    it('should create nth root with index', () => {
      const radicand = createText('x');
      const index = createNumber('3');
      const sqrt = createSqrt(radicand, index);

      expect(sqrt.index).toBe(index);
    });

    it('should include radicand in children', () => {
      const radicand = createText('x');
      const sqrt = createSqrt(radicand);

      expect(sqrt.children).toHaveLength(1);
      expect(sqrt.children[0]).toBe(radicand);
    });

    it('should include index and radicand in children for nth root', () => {
      const radicand = createText('x');
      const index = createNumber('3');
      const sqrt = createSqrt(radicand, index);

      expect(sqrt.children).toHaveLength(2);
      expect(sqrt.children[0]).toBe(index);
      expect(sqrt.children[1]).toBe(radicand);
    });
  });

  describe('createSuperscript', () => {
    it('should create superscript', () => {
      const base = createText('x');
      const sup = createNumber('2');
      const superscript = createSuperscript(base, sup);

      expect(superscript.type).toBe('superscript');
      expect(superscript.base).toBe(base);
      expect(superscript.superscript).toBe(sup);
    });

    it('should include base and superscript in children', () => {
      const base = createText('x');
      const sup = createNumber('2');
      const superscript = createSuperscript(base, sup);

      expect(superscript.children).toHaveLength(2);
      expect(superscript.children[0]).toBe(base);
      expect(superscript.children[1]).toBe(sup);
    });
  });

  describe('createSubscript', () => {
    it('should create subscript', () => {
      const base = createText('x');
      const sub = createText('i');
      const subscript = createSubscript(base, sub);

      expect(subscript.type).toBe('subscript');
      expect(subscript.base).toBe(base);
      expect(subscript.subscript).toBe(sub);
    });

    it('should include base and subscript in children', () => {
      const base = createText('x');
      const sub = createText('i');
      const subscript = createSubscript(base, sub);

      expect(subscript.children).toHaveLength(2);
      expect(subscript.children[0]).toBe(base);
      expect(subscript.children[1]).toBe(sub);
    });
  });

  describe('createSpace', () => {
    it('should create normal space by default', () => {
      const space = createSpace();

      expect(space.type).toBe('space');
      expect(space.variant).toBe('normal');
    });

    it('should create thin space', () => {
      const space = createSpace('thin');

      expect(space.variant).toBe('thin');
    });

    it('should create normal space explicitly', () => {
      const space = createSpace('normal');

      expect(space.variant).toBe('normal');
    });
  });

  describe('createNewline', () => {
    it('should create newline', () => {
      const newline = createNewline();

      expect(newline.type).toBe('newline');
    });
  });

  describe('createAlignment', () => {
    it('should create alignment', () => {
      const alignment = createAlignment();

      expect(alignment.type).toBe('alignment');
    });
  });
});

describe('Type Structure', () => {
  it('should have correct Root structure', () => {
    const root = createRoot([createText('a')]);

    // Type check
    const _type: 'root' = root.type;
    const _children: import('../src/ast/types.js').HwpEqContent[] = root.children;

    expect(root.type).toBe('root');
    expect(Array.isArray(root.children)).toBe(true);
  });

  it('should have correct Fraction structure', () => {
    const fraction = createFraction(createText('a'), createText('b'));

    // Type check
    const _type: 'fraction' = fraction.type;
    const _numerator: import('../src/ast/types.js').HwpEqContent = fraction.numerator;
    const _denominator: import('../src/ast/types.js').HwpEqContent = fraction.denominator;

    expect(fraction.type).toBe('fraction');
  });

  it('should have correct Sqrt structure', () => {
    const sqrt = createSqrt(createText('x'), createNumber('3'));

    // Type check
    const _type: 'sqrt' = sqrt.type;
    const _radicand: import('../src/ast/types.js').HwpEqContent = sqrt.radicand;
    const _index: import('../src/ast/types.js').HwpEqContent | undefined = sqrt.index;

    expect(sqrt.type).toBe('sqrt');
  });

  it('should have correct Superscript structure', () => {
    const sup = createSuperscript(createText('x'), createNumber('2'));

    // Type check
    const _type: 'superscript' = sup.type;
    const _base: import('../src/ast/types.js').HwpEqContent = sup.base;
    const _superscript: import('../src/ast/types.js').HwpEqContent = sup.superscript;

    expect(sup.type).toBe('superscript');
  });

  it('should have correct Subscript structure', () => {
    const sub = createSubscript(createText('x'), createText('i'));

    // Type check
    const _type: 'subscript' = sub.type;
    const _base: import('../src/ast/types.js').HwpEqContent = sub.base;
    const _subscript: import('../src/ast/types.js').HwpEqContent = sub.subscript;

    expect(sub.type).toBe('subscript');
  });

  it('should have correct Space structure', () => {
    const space = createSpace('thin');

    // Type check
    const _type: 'space' = space.type;
    const _variant: 'normal' | 'thin' = space.variant;

    expect(space.type).toBe('space');
  });
});

describe('HwpEqData', () => {
  it('should allow arbitrary data', () => {
    const text = createText('a');
    text.data = {
      custom: 'value',
      nested: { key: 123 },
      array: [1, 2, 3],
    };

    expect(text.data.custom).toBe('value');
    expect(text.data.nested).toEqual({ key: 123 });
  });
});

describe('Position', () => {
  it('should allow position on nodes', () => {
    const text = createText('a');
    text.position = {
      start: { line: 1, column: 1, offset: 0 },
      end: { line: 1, column: 2, offset: 1 },
    };

    expect(text.position.start.line).toBe(1);
    expect(text.position.end.offset).toBe(1);
  });
});

describe('Complex AST Construction', () => {
  it('should build quadratic formula AST', () => {
    // (-b ± √(b² - 4ac)) / 2a
    const b = createText('b');
    const bSquared = createSuperscript(createText('b'), createNumber('2'));
    const fourAC = createGroup([
      createNumber('4'),
      createText('a'),
      createText('c'),
    ]);
    const discriminant = createSqrt(createGroup([
      bSquared,
      createSymbol('-', 'operator'),
      fourAC,
    ]));
    const numerator = createGroup([
      createSymbol('-', 'operator'),
      b,
      createSymbol('±', 'operator'),
      discriminant,
    ]);
    const denominator = createGroup([
      createNumber('2'),
      createText('a'),
    ]);
    const formula = createFraction(numerator, denominator);
    const ast = createRoot([formula]);

    expect(ast.type).toBe('root');
    expect(ast.children[0].type).toBe('fraction');
    expect(isFraction(ast.children[0] as HwpEqNode)).toBe(true);
  });

  it('should build nested fraction AST', () => {
    // a / (b / c)
    const inner = createFraction(createText('b'), createText('c'));
    const outer = createFraction(createText('a'), inner);
    const ast = createRoot([outer]);

    expect(ast.type).toBe('root');
    expect(isFraction(ast.children[0] as HwpEqNode)).toBe(true);
    expect(isFraction((ast.children[0] as Fraction).denominator as HwpEqNode)).toBe(true);
  });
});
