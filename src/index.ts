/**
 * unified-hwpeq
 * 
 * unified plugin to parse and transform HWPEQ (아래아한글 수식) markup
 * 
 * @example
 * ```ts
 * import { unified } from 'unified';
 * import { hwpeqParse, hwpeqStringify, hwpeqToLatex } from 'unified-hwpeq';
 * 
 * // HWPEQ → AST
 * const ast = unified()
 *   .use(hwpeqParse)
 *   .parse('1 over 2 + sqrt{x^2 + 1}');
 * 
 * // AST → HWPEQ
 * const hwpeq = unified()
 *   .use(hwpeqParse)
 *   .use(hwpeqStringify)
 *   .processSync('1 over 2')
 *   .toString();
 * 
 * // HWPEQ → LaTeX
 * const latex = unified()
 *   .use(hwpeqParse)
 *   .use(hwpeqToLatex)
 *   .processSync('1 over 2')
 *   .toString();
 * // '\\frac{1}{2}'
 * ```
 */

// AST Types
export * from './ast/index.js';

// Parser
export { 
  Lexer, 
  tokenize,
  Parser, 
  parse, 
  ParseError,
  type Token,
  type TokenType,
  type ParserOptions,
} from './parser/index.js';

// Plugins
export {
  hwpeqParse,
  hwpeqStringify,
  hwpeqToLatex,
  stringify,
  toLatex,
  fromLatex,
  type HwpEqParseOptions,
  type HwpEqStringifyOptions,
  type HwpEqToLatexOptions,
  type FromLatexOptions,
} from './plugins/index.js';

// Utilities
export {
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
  type Visitor,
  type Test,
  type TestFn,
} from './utils/index.js';

// Re-export default plugin
export { hwpeqParse as default } from './plugins/index.js';
