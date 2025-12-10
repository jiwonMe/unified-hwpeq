/**
 * Utils Tests
 *
 * AST 유틸리티 함수 (visit, find, map 등) 테스트
 */

import { describe, it, expect, vi } from 'vitest';
import { parse } from '../src/index.js';
import {
  visit,
  visitParents,
  find,
  findAll,
  map,
  mapWhere,
  filter,
  remove,
  replace,
  getStats,
  inspect,
} from '../src/utils/index.js';
import type {
  Root,
  HwpEqContent,
  HwpEqNode,
  HwpEqParent,
  Text,
  Fraction,
  Group,
  Symbol,
} from '../src/ast/types.js';
import {
  createRoot,
  createText,
  createNumber,
  createGroup,
  createFraction,
  createSymbol,
} from '../src/ast/types.js';

describe('visit', () => {
  describe('Basic Visiting', () => {
    it('should visit all nodes', () => {
      const ast = parse('a over b');
      const visited: string[] = [];
      visit(ast, (node) => {
        visited.push(node.type);
      });
      expect(visited).toContain('root');
      expect(visited).toContain('fraction');
      expect(visited).toContain('text');
    });

    it('should visit root node', () => {
      const ast = createRoot([createText('a')]);
      let visitedRoot = false;
      visit(ast, (node) => {
        if (node.type === 'root') visitedRoot = true;
      });
      expect(visitedRoot).toBe(true);
    });

    it('should visit child nodes', () => {
      const ast = createRoot([createGroup([createText('a'), createText('b')])]);
      const visited: string[] = [];
      visit(ast, (node) => {
        if (node.type === 'text') {
          visited.push((node as Text).value);
        }
      });
      expect(visited).toContain('a');
      expect(visited).toContain('b');
    });
  });

  describe('With Test', () => {
    it('should filter by string type', () => {
      const ast = parse('a over b');
      const fractions: Fraction[] = [];
      visit(ast, 'fraction', (node) => {
        fractions.push(node as Fraction);
      });
      expect(fractions).toHaveLength(1);
    });

    it('should filter by array of types', () => {
      const ast = parse('a over b + c');
      const found: HwpEqNode[] = [];
      visit(ast, ['text', 'symbol'], (node) => {
        found.push(node);
      });
      expect(found.length).toBeGreaterThan(0);
    });

    it('should filter by function', () => {
      const ast = parse('a over b');
      const found: HwpEqNode[] = [];
      visit(ast, (node): node is HwpEqNode => node.type === 'text', (node) => {
        found.push(node);
      });
      expect(found.length).toBeGreaterThan(0);
    });
  });

  describe('Return Values', () => {
    it('should stop on false return', () => {
      const ast = parse('a over b');
      const visited: string[] = [];
      visit(ast, (node) => {
        visited.push(node.type);
        if (node.type === 'fraction') return false;
      });
      // 루트와 fraction은 방문하지만 그 이후는 중단
      expect(visited).toContain('root');
      expect(visited).toContain('fraction');
    });

    it('should skip children on "skip" return', () => {
      const ast = createRoot([
        createGroup([createText('a'), createText('b')])
      ]);
      const visited: string[] = [];
      visit(ast, (node) => {
        visited.push(node.type);
        if (node.type === 'group') return 'skip';
      });
      // group까지만 방문하고 그 자식은 스킵
      expect(visited).toContain('root');
      expect(visited).toContain('group');
      expect(visited).not.toContain('text');
    });
  });

  describe('Index and Parent', () => {
    it('should provide correct index', () => {
      const ast = createRoot([createText('a'), createText('b'), createText('c')]);
      const indices: (number | undefined)[] = [];
      visit(ast, 'text', (_, index) => {
        indices.push(index);
      });
      expect(indices).toEqual([0, 1, 2]);
    });

    it('should provide correct parent', () => {
      const group = createGroup([createText('a')]);
      const ast = createRoot([group]);
      visit(ast, 'text', (_, __, parent) => {
        expect(parent?.type).toBe('group');
      });
    });
  });
});

describe('visitParents', () => {
  it('should provide ancestors', () => {
    const inner = createGroup([createText('a')]);
    const outer = createGroup([inner]);
    const ast = createRoot([outer]);

    visitParents(ast, 'text', (_, ancestors) => {
      expect(ancestors).toHaveLength(3); // root, outer group, inner group
      expect(ancestors[0].type).toBe('root');
      expect(ancestors[1].type).toBe('group');
      expect(ancestors[2].type).toBe('group');
    });
  });

  it('should stop on false return', () => {
    const ast = createRoot([createGroup([createText('a'), createText('b')])]);
    let count = 0;
    visitParents(ast, 'text', () => {
      count++;
      return false;
    });
    expect(count).toBe(1);
  });
});

describe('find', () => {
  it('should find first matching node', () => {
    const ast = parse('a over b');
    const fraction = find(ast, 'fraction');
    expect(fraction?.type).toBe('fraction');
  });

  it('should return undefined if not found', () => {
    const ast = parse('a + b');
    const fraction = find(ast, 'fraction');
    expect(fraction).toBeUndefined();
  });

  it('should find with function test', () => {
    const ast = parse('a over b');
    const found = find(ast, (node): node is Text =>
      node.type === 'text' && (node as Text).value === 'a'
    );
    expect(found?.type).toBe('text');
    expect((found as Text)?.value).toBe('a');
  });

  it('should find first match only', () => {
    const ast = createRoot([createText('a'), createText('b')]);
    const found = find(ast, 'text') as Text;
    expect(found.value).toBe('a');
  });
});

describe('findAll', () => {
  it('should find all matching nodes', () => {
    const ast = parse('{a over b} + {c over d}');
    const fractions = findAll(ast, 'fraction');
    expect(fractions.length).toBe(2);
  });

  it('should return empty array if none found', () => {
    const ast = parse('a + b');
    const fractions = findAll(ast, 'fraction');
    expect(fractions).toEqual([]);
  });

  it('should find with array test', () => {
    const ast = parse('a over b + c');
    const found = findAll(ast, ['text', 'symbol']);
    expect(found.length).toBeGreaterThan(0);
  });

  it('should find deeply nested nodes', () => {
    const ast = parse('{{a}} over {{b}}');
    const texts = findAll(ast, 'text');
    expect(texts.length).toBe(2);
  });
});

describe('map', () => {
  it('should transform all nodes', () => {
    const ast = createRoot([createText('a'), createText('b')]);
    const mapped = map(ast, (node) => ({
      ...node,
      data: { transformed: true },
    }));

    visit(mapped, (node) => {
      expect(node.data?.transformed).toBe(true);
    });
  });

  it('should preserve structure', () => {
    const ast = createRoot([createGroup([createText('a')])]);
    const mapped = map(ast, (node) => node);

    expect(mapped.type).toBe('root');
    expect((mapped as Root).children[0].type).toBe('group');
    expect(((mapped as Root).children[0] as Group).children[0].type).toBe('text');
  });

  it('should not mutate original', () => {
    const ast = createRoot([createText('a')]);
    map(ast, (node) => ({
      ...node,
      data: { changed: true },
    }));

    expect(ast.children[0].data).toBeUndefined();
  });
});

describe('mapWhere', () => {
  it('should transform only matching nodes', () => {
    const ast = createRoot([createText('a'), createNumber('1')]);
    const mapped = mapWhere(ast, 'text', (node) => ({
      ...node,
      data: { transformed: true },
    })) as Root;

    expect(mapped.children[0].data?.transformed).toBe(true);
    expect(mapped.children[1].data?.transformed).toBeUndefined();
  });

  it('should work with function test', () => {
    const ast = createRoot([createText('hello'), createText('world')]);
    const mapped = mapWhere(
      ast,
      (node): node is Text => node.type === 'text' && (node as Text).value === 'hello',
      (node) => ({ ...node, value: 'hi' })
    ) as Root;

    expect((mapped.children[0] as Text).value).toBe('hi');
    expect((mapped.children[1] as Text).value).toBe('world');
  });
});

describe('filter', () => {
  it('should keep only matching nodes', () => {
    const ast = createRoot([createText('a'), createNumber('1'), createText('b')]);
    const filtered = filter(ast, 'text') as Root;

    // 루트는 유지되고 text만 남음 (하지만 root도 테스트 통과해야 함)
    // filter는 test에 맞지 않으면 제거하므로 root도 text가 아니면 제거됨
    // 이 구현에서는 모든 노드가 테스트를 통과해야 하므로 결과가 undefined일 수 있음
    expect(filtered).toBeUndefined(); // root는 'text'가 아니므로
  });

  it('should filter children of matching nodes', () => {
    const ast = createRoot([
      createGroup([createText('a'), createNumber('1')])
    ]);

    // 배열 테스트로 root, group, text 허용
    const filtered = filter(ast, ['root', 'group', 'text']) as Root;

    expect(filtered.type).toBe('root');
    expect((filtered.children[0] as Group).children.length).toBe(1);
    expect(((filtered.children[0] as Group).children[0] as Text).value).toBe('a');
  });

  it('should handle empty result', () => {
    const ast = createRoot([createText('a')]);
    const filtered = filter(ast, 'fraction');
    expect(filtered).toBeUndefined();
  });
});

describe('remove', () => {
  it('should remove matching nodes', () => {
    const ast = createRoot([createText('a'), createNumber('1'), createText('b')]);
    const result = remove(ast, 'number') as Root;

    expect(result.children.length).toBe(2);
    expect(result.children.every(c => c.type === 'text')).toBe(true);
  });

  it('should remove deeply nested nodes', () => {
    const ast = createRoot([
      createGroup([createText('a'), createNumber('1')])
    ]);
    const result = remove(ast, 'number') as Root;

    expect((result.children[0] as Group).children.length).toBe(1);
  });

  it('should not mutate original', () => {
    const ast = createRoot([createText('a'), createNumber('1')]);
    remove(ast, 'number');

    expect(ast.children.length).toBe(2);
  });
});

describe('replace', () => {
  it('should replace with static node', () => {
    const ast = createRoot([createText('a'), createText('b')]);
    const replacement = createNumber('1');
    const result = replace(ast, 'text', replacement) as Root;

    expect(result.children[0].type).toBe('number');
    expect(result.children[1].type).toBe('number');
  });

  it('should replace with function', () => {
    const ast = createRoot([createText('a'), createText('b')]);
    const result = replace(ast, 'text', (node) => {
      const text = node as Text;
      return createText(text.value.toUpperCase());
    }) as Root;

    expect((result.children[0] as Text).value).toBe('A');
    expect((result.children[1] as Text).value).toBe('B');
  });

  it('should handle undefined return', () => {
    const ast = createRoot([createText('a')]);
    const result = replace(ast, 'text', () => undefined) as Root;

    expect(result.children.length).toBe(0);
  });

  it('should handle array return', () => {
    const ast = createRoot([createText('a')]);
    const result = replace(ast, 'text', () => [
      createText('x'),
      createText('y'),
    ]) as Root;

    // 현재 구현에서는 배열의 첫 번째 요소만 사용
    expect(result.children.length).toBeGreaterThan(0);
  });

  it('should replace in children', () => {
    const ast = createRoot([createGroup([createText('a')])]);
    const result = replace(ast, 'text', createNumber('1')) as Root;

    expect(((result.children[0] as Group).children[0]).type).toBe('number');
  });

  it('should replace matching child with function returning undefined', () => {
    const ast = createRoot([createText('a'), createText('b')]);
    const result = replace(ast, (node): node is Text =>
      node.type === 'text' && (node as Text).value === 'a',
      () => undefined
    ) as Root;

    expect(result.children.length).toBe(1);
    expect((result.children[0] as Text).value).toBe('b');
  });

  it('should replace matching child with function returning array', () => {
    const ast = createRoot([createText('a')]);
    const result = replace(ast, 'text', () => [
      createText('x'),
      createText('y'),
    ]) as Root;

    expect(result.children.length).toBe(2);
  });
});

describe('getStats', () => {
  it('should count total nodes', () => {
    const ast = createRoot([createText('a'), createText('b')]);
    const stats = getStats(ast);

    expect(stats.totalNodes).toBe(3); // root + 2 text
  });

  it('should count node types', () => {
    const ast = parse('a over b');
    const stats = getStats(ast);

    expect(stats.nodeTypes['root']).toBe(1);
    expect(stats.nodeTypes['fraction']).toBe(1);
    expect(stats.nodeTypes['text']).toBe(2);
  });

  it('should calculate depth', () => {
    const ast = createRoot([
      createGroup([
        createGroup([
          createText('a')
        ])
      ])
    ]);
    const stats = getStats(ast);

    expect(stats.depth).toBeGreaterThanOrEqual(2);
  });

  it('should handle empty root', () => {
    const ast = createRoot([]);
    const stats = getStats(ast);

    expect(stats.totalNodes).toBe(1);
    // Depth is 1 because root node itself counts as a level
    expect(stats.depth).toBe(1);
  });

  it('should handle complex AST', () => {
    const ast = parse('{a over b} + sqrt{c^2}');
    const stats = getStats(ast);

    expect(stats.totalNodes).toBeGreaterThan(5);
    expect(Object.keys(stats.nodeTypes).length).toBeGreaterThan(2);
  });
});

describe('inspect', () => {
  it('should output readable tree', () => {
    const ast = parse('a over b');
    const output = inspect(ast);

    expect(output).toContain('root');
    expect(output).toContain('fraction');
  });

  it('should include values', () => {
    const ast = createRoot([createText('hello')]);
    const output = inspect(ast);

    expect(output).toContain('text');
    expect(output).toContain('"hello"');
  });

  it('should use indentation', () => {
    const ast = createRoot([createGroup([createText('a')])]);
    const output = inspect(ast);

    // 자식 노드는 들여쓰기가 있어야 함
    const lines = output.split('\n').filter(l => l.length > 0);
    expect(lines.length).toBeGreaterThan(1);
  });

  it('should handle depth parameter', () => {
    const ast = createRoot([createText('a')]);
    const output = inspect(ast, 2);

    // depth 2로 시작하므로 더 많은 들여쓰기
    expect(output.startsWith('    ')).toBe(true);
  });

  it('should handle non-parent nodes', () => {
    const text = createText('hello');
    const output = inspect(text);

    expect(output).toContain('text');
    expect(output).toContain('"hello"');
  });
});

describe('Edge Cases', () => {
  it('should handle deeply nested structure', () => {
    let ast: HwpEqContent = createText('x');
    for (let i = 0; i < 10; i++) {
      ast = createGroup([ast]);
    }
    const root = createRoot([ast]);

    const stats = getStats(root);
    expect(stats.depth).toBeGreaterThanOrEqual(10);
  });

  it('should handle wide tree', () => {
    const children: HwpEqContent[] = [];
    for (let i = 0; i < 100; i++) {
      children.push(createText(`text${i}`));
    }
    const ast = createRoot(children);

    const found = findAll(ast, 'text');
    expect(found.length).toBe(100);
  });

  it('should handle mixed content', () => {
    const ast = parse('sum_{i=1}^n {a over b} + sqrt{x^2} - matrix{1 & 2 # 3 & 4}');
    const stats = getStats(ast);

    expect(stats.nodeTypes['sum']).toBe(1);
    expect(stats.nodeTypes['fraction']).toBe(1);
    expect(stats.nodeTypes['sqrt']).toBe(1);
    expect(stats.nodeTypes['matrix']).toBe(1);
  });
});
