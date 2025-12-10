/**
 * unified-hwpeq Parse Plugin
 * 
 * HWPEQ 문자열을 AST로 파싱하는 unified 플러그인입니다.
 * 
 * @example
 * ```ts
 * import { unified } from 'unified';
 * import { hwpeqParse } from 'unified-hwpeq';
 * 
 * const processor = unified().use(hwpeqParse);
 * const ast = processor.parse('1 over 2');
 * ```
 */

import type { Plugin, Processor } from 'unified';
import type { Root } from '../ast/types.js';
import { Parser, ParserOptions } from '../parser/parser.js';

export interface HwpEqParseOptions extends ParserOptions {
  // 추가 옵션이 필요하면 여기에
}

/**
 * HWPEQ 파싱 플러그인
 */
export const hwpeqParse: Plugin<[HwpEqParseOptions?], string, Root> = function (
  this: Processor,
  options?: HwpEqParseOptions
) {
  const parser = new Parser(options);

  // Parser 함수 설정
  Object.assign(this, {
    Parser: (doc: string) => {
      return parser.parse(doc);
    },
  });
};

export default hwpeqParse;
