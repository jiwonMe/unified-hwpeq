/**
 * HWPEQ AST Utilities
 * 
 * AST 순회, 검색, 변환을 위한 유틸리티 함수들입니다.
 */

import type {
  Root,
  HwpEqContent,
  HwpEqNode,
  HwpEqParent,
} from '../ast/types.js';

// ============================================================================
// Types
// ============================================================================

export type Visitor<T extends HwpEqNode = HwpEqNode> = (
  node: T,
  index: number | undefined,
  parent: HwpEqParent | undefined
) => void | boolean | 'skip';

export type TestFn<T extends HwpEqNode = HwpEqNode> = (
  node: HwpEqNode,
  index?: number,
  parent?: HwpEqParent
) => node is T;

export type Test<T extends HwpEqNode = HwpEqNode> = 
  | string 
  | string[] 
  | TestFn<T>;

// ============================================================================
// Visit
// ============================================================================

/**
 * AST를 순회하면서 visitor 함수를 호출합니다.
 * 
 * @example
 * ```ts
 * visit(ast, (node) => {
 *   console.log(node.type);
 * });
 * 
 * // 특정 타입만 방문
 * visit(ast, 'fraction', (node) => {
 *   console.log('Found fraction:', node);
 * });
 * ```
 */
export function visit<T extends HwpEqNode = HwpEqNode>(
  tree: Root | HwpEqContent,
  testOrVisitor: Test<T> | Visitor<T>,
  visitor?: Visitor<T>
): void {
  let test: Test<T> | undefined;
  let visitorFn: Visitor<T>;

  if (typeof testOrVisitor === 'function' && visitor === undefined) {
    visitorFn = testOrVisitor as Visitor<T>;
  } else {
    test = testOrVisitor as Test<T>;
    visitorFn = visitor!;
  }

  visitNode(tree as HwpEqNode, undefined, undefined);

  function visitNode(
    node: HwpEqNode,
    index: number | undefined,
    parent: HwpEqParent | undefined
  ): boolean {
    let shouldContinue = true;

    if (matches(node, test)) {
      const result = visitorFn(node as T, index, parent);
      if (result === false) {
        return false;
      }
      if (result === 'skip') {
        return true;
      }
    }

    if (isParentNode(node)) {
      for (let i = 0; i < node.children.length; i++) {
        const child = node.children[i];
        if (!visitNode(child as HwpEqNode, i, node as HwpEqParent)) {
          shouldContinue = false;
          break;
        }
      }
    }

    return shouldContinue;
  }
}

/**
 * AST를 역순으로 순회합니다. (자식 → 부모)
 */
export function visitParents<T extends HwpEqNode = HwpEqNode>(
  tree: Root | HwpEqContent,
  test: Test<T>,
  visitor: (node: T, ancestors: HwpEqParent[]) => void | boolean
): void {
  const ancestors: HwpEqParent[] = [];

  visitNode(tree as HwpEqNode);

  function visitNode(node: HwpEqNode): boolean {
    if (matches(node, test)) {
      const result = visitor(node as T, [...ancestors]);
      if (result === false) {
        return false;
      }
    }

    if (isParentNode(node)) {
      ancestors.push(node as HwpEqParent);
      for (const child of node.children) {
        if (!visitNode(child as HwpEqNode)) {
          ancestors.pop();
          return false;
        }
      }
      ancestors.pop();
    }

    return true;
  }
}

// ============================================================================
// Find
// ============================================================================

/**
 * 조건에 맞는 첫 번째 노드를 찾습니다.
 */
export function find<T extends HwpEqNode = HwpEqNode>(
  tree: Root | HwpEqContent,
  test: Test<T>
): T | undefined {
  let result: T | undefined;

  visit<T>(tree, test, (node) => {
    result = node;
    return false; // 첫 번째 찾으면 중단
  });

  return result;
}

/**
 * 조건에 맞는 모든 노드를 찾습니다.
 */
export function findAll<T extends HwpEqNode = HwpEqNode>(
  tree: Root | HwpEqContent,
  test: Test<T>
): T[] {
  const results: T[] = [];

  visit<T>(tree, test, (node) => {
    results.push(node);
  });

  return results;
}

// ============================================================================
// Map & Transform
// ============================================================================

/**
 * AST의 모든 노드를 변환합니다.
 */
export function map(
  tree: Root | HwpEqContent,
  fn: (node: HwpEqNode) => HwpEqNode
): Root | HwpEqContent {
  return mapNode(tree as HwpEqNode) as Root | HwpEqContent;

  function mapNode(node: HwpEqNode): HwpEqNode {
    const newNode = fn({ ...node });

    if (isParentNode(newNode)) {
      (newNode as HwpEqParent).children = newNode.children.map(
        child => mapNode(child as HwpEqNode) as HwpEqContent
      );
    }

    return newNode;
  }
}

/**
 * 조건에 맞는 노드만 변환합니다.
 */
export function mapWhere<T extends HwpEqNode = HwpEqNode>(
  tree: Root | HwpEqContent,
  test: Test<T>,
  fn: (node: T) => HwpEqNode
): Root | HwpEqContent {
  return map(tree, (node) => {
    if (matches(node, test)) {
      return fn(node as T);
    }
    return node;
  });
}

// ============================================================================
// Filter & Remove
// ============================================================================

/**
 * 조건에 맞지 않는 노드를 제거합니다.
 */
export function filter<T extends HwpEqNode = HwpEqNode>(
  tree: Root | HwpEqContent,
  test: Test<T>
): Root | HwpEqContent | undefined {
  return filterNode(tree as HwpEqNode) as Root | HwpEqContent | undefined;

  function filterNode(node: HwpEqNode): HwpEqNode | undefined {
    if (!matches(node, test)) {
      return undefined;
    }

    if (isParentNode(node)) {
      const newChildren = node.children
        .map(child => filterNode(child as HwpEqNode))
        .filter((child): child is HwpEqContent => child !== undefined);
      
      return {
        ...node,
        children: newChildren,
      } as HwpEqNode;
    }

    return node;
  }
}

/**
 * 조건에 맞는 노드를 제거합니다.
 */
export function remove<T extends HwpEqNode = HwpEqNode>(
  tree: Root | HwpEqContent,
  test: Test<T>
): Root | HwpEqContent {
  return removeNode(tree as HwpEqNode) as Root | HwpEqContent;

  function removeNode(node: HwpEqNode): HwpEqNode {
    if (isParentNode(node)) {
      const newChildren = node.children
        .filter(child => !matches(child as HwpEqNode, test))
        .map(child => removeNode(child as HwpEqNode) as HwpEqContent);
      
      return {
        ...node,
        children: newChildren,
      } as HwpEqNode;
    }

    return node;
  }
}

// ============================================================================
// Replace
// ============================================================================

/**
 * 조건에 맞는 노드를 교체합니다.
 */
export function replace<T extends HwpEqNode = HwpEqNode>(
  tree: Root | HwpEqContent,
  test: Test<T>,
  replacement: HwpEqNode | ((node: T) => HwpEqNode | HwpEqNode[] | undefined)
): Root | HwpEqContent {
  return replaceNode(tree as HwpEqNode) as Root | HwpEqContent;

  function replaceNode(node: HwpEqNode): HwpEqNode {
    if (matches(node, test)) {
      if (typeof replacement === 'function') {
        const result = replacement(node as T);
        if (result === undefined) {
          return node;
        }
        if (Array.isArray(result)) {
          // 배열 반환은 현재 지원하지 않음
          return result[0];
        }
        return result;
      }
      return replacement;
    }

    if (isParentNode(node)) {
      const newChildren: HwpEqContent[] = [];
      
      for (const child of node.children) {
        if (matches(child as HwpEqNode, test) && typeof replacement === 'function') {
          const result = replacement(child as T);
          if (result === undefined) {
            continue;
          }
          if (Array.isArray(result)) {
            newChildren.push(...(result as HwpEqContent[]));
          } else {
            newChildren.push(result as HwpEqContent);
          }
        } else {
          newChildren.push(replaceNode(child as HwpEqNode) as HwpEqContent);
        }
      }
      
      return {
        ...node,
        children: newChildren,
      } as HwpEqNode;
    }

    return node;
  }
}

// ============================================================================
// Helpers
// ============================================================================

function isParentNode(node: HwpEqNode): node is HwpEqParent {
  return 'children' in node && Array.isArray((node as HwpEqParent).children);
}

function matches<T extends HwpEqNode>(
  node: HwpEqNode,
  test: Test<T> | undefined
): node is T {
  if (test === undefined) {
    return true;
  }

  if (typeof test === 'string') {
    return node.type === test;
  }

  if (Array.isArray(test)) {
    return test.includes(node.type);
  }

  if (typeof test === 'function') {
    return test(node);
  }

  return false;
}

// ============================================================================
// Statistics
// ============================================================================

/**
 * AST 통계 정보를 반환합니다.
 */
export function getStats(tree: Root | HwpEqContent): {
  totalNodes: number;
  nodeTypes: Record<string, number>;
  depth: number;
} {
  const stats = {
    totalNodes: 0,
    nodeTypes: {} as Record<string, number>,
    depth: 0,
  };

  let currentDepth = 0;

  visit(tree, (node: HwpEqNode) => {
    stats.totalNodes++;
    stats.nodeTypes[node.type] = (stats.nodeTypes[node.type] || 0) + 1;
    
    if (isParentNode(node)) {
      currentDepth++;
      stats.depth = Math.max(stats.depth, currentDepth);
    }
  });

  return stats;
}

/**
 * AST를 문자열로 출력합니다. (디버깅용)
 */
export function inspect(tree: Root | HwpEqContent, depth = 0): string {
  const indent = '  '.repeat(depth);
  const node = tree as HwpEqNode;
  let result = `${indent}${node.type}`;

  if ('value' in node) {
    result += `: "${(node as { value: string }).value}"`;
  }

  result += '\n';

  if (isParentNode(node)) {
    for (const child of node.children) {
      result += inspect(child, depth + 1);
    }
  }

  return result;
}
