/**
 * Unified Plugins Tests
 *
 * unified 플러그인 통합 테스트
 */

import { describe, it, expect } from 'vitest';
import { unified } from 'unified';
import {
  hwpeqParse,
  hwpeqStringify,
  hwpeqToLatex,
} from '../src/index.js';
import type { Root } from '../src/ast/types.js';

describe('hwpeqParse Plugin', () => {
  it('should parse HWPEQ string to AST', () => {
    const processor = unified().use(hwpeqParse);
    const ast = processor.parse('a over b') as Root;

    expect(ast.type).toBe('root');
    expect(ast.children.length).toBeGreaterThan(0);
  });

  it('should work with options', () => {
    const processor = unified().use(hwpeqParse, { strict: false });
    const ast = processor.parse('x^2') as Root;

    expect(ast.type).toBe('root');
  });

  it('should handle empty input', () => {
    const processor = unified().use(hwpeqParse);
    const ast = processor.parse('') as Root;

    expect(ast.type).toBe('root');
    expect(ast.children).toHaveLength(0);
  });

  it('should handle complex expressions', () => {
    const processor = unified().use(hwpeqParse);
    const ast = processor.parse('sum_{i=1}^n {a over b} + sqrt{x^2}') as Root;

    expect(ast.type).toBe('root');
    expect(ast.children.length).toBeGreaterThan(0);
  });
});

describe('hwpeqStringify Plugin', () => {
  it('should stringify AST to HWPEQ string', async () => {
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

  it('should preserve structure in roundtrip', async () => {
    const processor = unified()
      .use(hwpeqParse)
      .use(hwpeqStringify);

    const input = 'sqrt{x^2 + 1}';
    const result = String(processor.processSync(input));

    expect(result).toContain('sqrt');
    expect(result).toContain('^');
  });
});

describe('hwpeqToLatex Plugin', () => {
  it('should convert AST to LaTeX', async () => {
    const processor = unified()
      .use(hwpeqParse)
      .use(hwpeqToLatex);

    const result = processor.processSync('a over b');
    expect(String(result)).toBe('\\frac{a}{b}');
  });

  it('should work with wrap option', async () => {
    const processor = unified()
      .use(hwpeqParse)
      .use(hwpeqToLatex, { wrap: 'dollar' });

    const result = processor.processSync('a');
    expect(String(result)).toBe('$a$');
  });

  it('should work with displayMode option', async () => {
    const processor = unified()
      .use(hwpeqParse)
      .use(hwpeqToLatex, { wrap: 'dollar', displayMode: true });

    const result = processor.processSync('a');
    expect(String(result)).toBe('$$a$$');
  });

  it('should convert complex expressions', async () => {
    const processor = unified()
      .use(hwpeqParse)
      .use(hwpeqToLatex);

    const result = processor.processSync('sum_{i=1}^n i^2');
    expect(String(result)).toContain('\\sum');
    expect(String(result)).toContain('_{');
    expect(String(result)).toContain('^{');
  });
});

describe('Plugin Pipeline', () => {
  it('should chain multiple plugins', async () => {
    const parseProcessor = unified().use(hwpeqParse);
    const ast = parseProcessor.parse('a over b');

    const stringifyProcessor = unified()
      .use(hwpeqParse)
      .use(hwpeqStringify);
    const hwpeqResult = stringifyProcessor.stringify(ast as Root);

    const latexProcessor = unified()
      .use(hwpeqParse)
      .use(hwpeqToLatex);
    const latexResult = latexProcessor.stringify(ast as Root);

    expect(hwpeqResult).toContain('over');
    expect(latexResult).toContain('\\frac');
  });

  it('should process sync', () => {
    const processor = unified()
      .use(hwpeqParse)
      .use(hwpeqToLatex);

    const result = processor.processSync('x^2');
    expect(String(result)).toBe('x^{2}');
  });

  it('should process async', async () => {
    const processor = unified()
      .use(hwpeqParse)
      .use(hwpeqToLatex);

    const result = await processor.process('x^2');
    expect(String(result)).toBe('x^{2}');
  });
});

describe('Edge Cases', () => {
  it('should handle unicode characters', async () => {
    const processor = unified()
      .use(hwpeqParse)
      .use(hwpeqStringify);

    const result = processor.processSync('한글');
    expect(String(result)).toContain('한글');
  });

  it('should handle special characters', async () => {
    const processor = unified()
      .use(hwpeqParse)
      .use(hwpeqStringify);

    const result = processor.processSync('a~b');
    expect(String(result)).toContain('~');
  });

  it('should handle nested structures', async () => {
    const processor = unified()
      .use(hwpeqParse)
      .use(hwpeqToLatex);

    const result = processor.processSync('{{{a}}}');
    expect(String(result)).toContain('a');
  });
});

describe('Error Handling', () => {
  it('should throw on malformed input', () => {
    const processor = unified().use(hwpeqParse);

    // 불완전한 입력은 ParseError를 던짐
    expect(() => processor.parse('{a')).toThrow();
  });

  it('should handle unknown commands', () => {
    const processor = unified()
      .use(hwpeqParse)
      .use(hwpeqStringify);

    // 알 수 없는 명령어도 텍스트로 처리
    const result = processor.processSync('unknowncommand');
    expect(String(result)).toBeTruthy();
  });
});

describe('Comprehensive Examples', () => {
  const examples = [
    { hwpeq: 'a over b', description: 'fraction' },
    { hwpeq: 'sqrt x', description: 'square root' },
    { hwpeq: 'x^2', description: 'superscript' },
    { hwpeq: 'x_i', description: 'subscript' },
    { hwpeq: 'sum_{i=1}^n', description: 'sum' },
    { hwpeq: 'int_0^1', description: 'integral' },
    { hwpeq: 'lim_{x->0}', description: 'limit' },
    { hwpeq: 'matrix{a & b # c & d}', description: 'matrix' },
    { hwpeq: 'hat x', description: 'accent' },
    { hwpeq: 'alpha + beta', description: 'greek letters' },
  ];

  for (const { hwpeq, description } of examples) {
    it(`should handle ${description}`, () => {
      const parseProcessor = unified().use(hwpeqParse);
      const ast = parseProcessor.parse(hwpeq);
      expect(ast).toBeDefined();

      const stringifyProcessor = unified()
        .use(hwpeqParse)
        .use(hwpeqStringify);
      const stringified = stringifyProcessor.processSync(hwpeq);
      expect(String(stringified)).toBeTruthy();

      const latexProcessor = unified()
        .use(hwpeqParse)
        .use(hwpeqToLatex);
      const latex = latexProcessor.processSync(hwpeq);
      expect(String(latex)).toBeTruthy();
    });
  }
});
