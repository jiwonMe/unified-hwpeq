/**
 * unified-hwpeq Stringify Plugin
 * 
 * AST를 HWPEQ 문자열로 변환하는 unified 플러그인입니다.
 * 
 * @example
 * ```ts
 * import { unified } from 'unified';
 * import { hwpeqParse, hwpeqStringify } from 'unified-hwpeq';
 * 
 * const processor = unified()
 *   .use(hwpeqParse)
 *   .use(hwpeqStringify);
 * 
 * const result = processor.processSync('1 over 2');
 * console.log(String(result)); // '1 over 2'
 * ```
 */

import type { Plugin, Processor } from 'unified';
import type {
  Root,
  HwpEqContent,
  Text,
  Group,
  Fraction,
  Sqrt,
  Superscript,
  Subscript,
  LeftSuperscript,
  LeftSubscript,
  Integral,
  Sum,
  Product,
  Limit,
  Matrix,
  Cases,
  Pile,
  EqAlign,
  Accent,
  Font,
  Scale,
  Color,
  Space,
  Symbol,
  Delimiter,
  Choose,
  Number as NumberNode,
} from '../ast/types.js';
import { SYMBOLS } from '../parser/lexer.js';

// 기호 → 명령어 역매핑
const SYMBOL_TO_NAME: Record<string, string> = {};
for (const [name, char] of Object.entries(SYMBOLS)) {
  if (!SYMBOL_TO_NAME[char]) {
    SYMBOL_TO_NAME[char] = name;
  }
}

export interface HwpEqStringifyOptions {
  /** 출력 들여쓰기 */
  indent?: string;
  /** 가독성을 위한 공백 추가 */
  pretty?: boolean;
}

/**
 * AST를 HWPEQ 문자열로 변환
 */
export function stringify(node: Root | HwpEqContent, _options: HwpEqStringifyOptions = {}): string {
  const ctx = new StringifyContext();
  return ctx.stringify(node);
}

class StringifyContext {
  stringify(node: Root | HwpEqContent): string {
    switch (node.type) {
      case 'root':
        return this.stringifyRoot(node);
      case 'text':
        return this.stringifyText(node as Text);
      case 'number':
        return (node as NumberNode).value;
      case 'symbol':
        return this.stringifySymbol(node as Symbol);
      case 'group':
        return this.stringifyGroup(node as Group);
      case 'fraction':
        return this.stringifyFraction(node as Fraction);
      case 'sqrt':
        return this.stringifySqrt(node as Sqrt);
      case 'superscript':
        return this.stringifySuperscript(node as Superscript);
      case 'subscript':
        return this.stringifySubscript(node as Subscript);
      case 'leftSuperscript':
        return this.stringifyLeftSuperscript(node as LeftSuperscript);
      case 'leftSubscript':
        return this.stringifyLeftSubscript(node as LeftSubscript);
      case 'integral':
        return this.stringifyIntegral(node as Integral);
      case 'sum':
        return this.stringifySum(node as Sum);
      case 'product':
        return this.stringifyProduct(node as Product);
      case 'limit':
        return this.stringifyLimit(node as Limit);
      case 'matrix':
        return this.stringifyMatrix(node as Matrix);
      case 'cases':
        return this.stringifyCases(node as Cases);
      case 'pile':
        return this.stringifyPile(node as Pile);
      case 'eqalign':
        return this.stringifyEqAlign(node as EqAlign);
      case 'accent':
        return this.stringifyAccent(node as Accent);
      case 'font':
        return this.stringifyFont(node as Font);
      case 'scale':
        return this.stringifyScale(node as Scale);
      case 'color':
        return this.stringifyColor(node as Color);
      case 'space':
        return (node as Space).variant === 'normal' ? '~' : '`';
      case 'newline':
        return '#';
      case 'alignment':
        return '&';
      case 'delimiter':
        return this.stringifyDelimiter(node as Delimiter);
      case 'choose':
        return this.stringifyChoose(node as Choose);
      default:
        return '';
    }
  }

  private stringifyRoot(node: Root): string {
    return node.children.map(c => this.stringify(c)).join(' ');
  }

  private stringifyText(node: Text): string {
    if (node.quoted || node.value.length > 9) {
      return `"${node.value}"`;
    }
    return node.value;
  }

  private stringifySymbol(node: Symbol): string {
    // 유니코드를 명령어로 변환
    const name = SYMBOL_TO_NAME[node.value];
    if (name) {
      return name;
    }
    return node.value;
  }

  private stringifyGroup(node: Group): string {
    const inner = node.children.map(c => this.stringify(c)).join(' ');
    return `{${inner}}`;
  }

  private stringifyFraction(node: Fraction): string {
    const num = this.wrapIfNeeded(node.numerator);
    const den = this.wrapIfNeeded(node.denominator);
    const cmd = node.noLine ? 'atop' : 'over';
    return `${num} ${cmd} ${den}`;
  }

  private stringifySqrt(node: Sqrt): string {
    const radicand = this.wrapIfNeeded(node.radicand);
    if (node.index) {
      const idx = this.stringify(node.index);
      return `^${idx}sqrt ${radicand}`;
    }
    return `sqrt ${radicand}`;
  }

  private stringifySuperscript(node: Superscript): string {
    const base = this.stringify(node.base);
    const sup = this.wrapIfNeeded(node.superscript);
    return `${base}^${sup}`;
  }

  private stringifySubscript(node: Subscript): string {
    const base = this.stringify(node.base);
    const sub = this.wrapIfNeeded(node.subscript);
    return `${base}_${sub}`;
  }

  private stringifyLeftSuperscript(node: LeftSuperscript): string {
    const sup = this.wrapIfNeeded(node.superscript);
    const base = this.stringify(node.base);
    return `LSUP ${sup} ${base}`;
  }

  private stringifyLeftSubscript(node: LeftSubscript): string {
    const sub = this.wrapIfNeeded(node.subscript);
    const base = this.stringify(node.base);
    return `LSUB ${sub} ${base}`;
  }

  private stringifyIntegral(node: Integral): string {
    let result = node.variant;
    if (node.lower) {
      result += ` _${this.wrapIfNeeded(node.lower)}`;
    }
    if (node.upper) {
      result += ` ^${this.wrapIfNeeded(node.upper)}`;
    }
    return result;
  }

  private stringifySum(node: Sum): string {
    let result = 'sum';
    if (node.lower) {
      result += `_${this.wrapIfNeeded(node.lower)}`;
    }
    if (node.upper) {
      result += `^${this.wrapIfNeeded(node.upper)}`;
    }
    return result;
  }

  private stringifyProduct(node: Product): string {
    let result = 'prod';
    if (node.lower) {
      result += `_${this.wrapIfNeeded(node.lower)}`;
    }
    if (node.upper) {
      result += `^${this.wrapIfNeeded(node.upper)}`;
    }
    return result;
  }

  private stringifyLimit(node: Limit): string {
    let result = node.uppercase ? 'Lim' : 'lim';
    if (node.condition) {
      result += `_${this.wrapIfNeeded(node.condition)}`;
    }
    return result;
  }

  private stringifyMatrix(node: Matrix): string {
    const rows = node.rows.map(row => 
      row.cells.map(cell => this.stringify(cell)).join('&')
    ).join('#');
    return `${node.variant}{${rows}}`;
  }

  private stringifyCases(node: Cases): string {
    const rows = node.rows.map(r => this.stringify(r)).join(' # ');
    return `cases{${rows}}`;
  }

  private stringifyPile(node: Pile): string {
    const cmd = node.alignment === 'left' ? 'lpile' 
              : node.alignment === 'right' ? 'rpile' 
              : 'pile';
    const rows = node.rows.map(r => this.stringify(r)).join(' # ');
    return `${cmd}{${rows}}`;
  }

  private stringifyEqAlign(node: EqAlign): string {
    const rows = node.rows.map(r => this.stringify(r)).join(' # ');
    return `eqalign{${rows}}`;
  }

  private stringifyAccent(node: Accent): string {
    const base = this.stringify(node.base);
    return `${node.accentType} ${base}`;
  }

  private stringifyFont(node: Font): string {
    const content = node.children.map(c => this.stringify(c)).join(' ');
    return `${node.fontType} ${content}`;
  }

  private stringifyScale(node: Scale): string {
    const content = node.children.map(c => this.stringify(c)).join(' ');
    return `scale ${node.percentage} ${content}`;
  }

  private stringifyColor(node: Color): string {
    const content = node.children.map(c => this.stringify(c)).join(' ');
    return `COLOR {${node.r},${node.g},${node.b}} {${content}}`;
  }

  private stringifyDelimiter(node: Delimiter): string {
    const content = node.children.map(c => this.stringify(c)).join(' ');
    return `LEFT${node.left} ${content} RIGHT${node.right}`;
  }

  private stringifyChoose(node: Choose): string {
    const n = this.wrapIfNeeded(node.n);
    const r = this.wrapIfNeeded(node.r);
    return `${n} CHOOSE ${r}`;
  }

  private wrapIfNeeded(node: HwpEqContent): string {
    const str = this.stringify(node);
    // 복합 표현식이면 {} 로 감싸기
    if (node.type === 'group' || 
        node.type === 'fraction' || 
        node.type === 'superscript' || 
        node.type === 'subscript') {
      if (!str.startsWith('{')) {
        return `{${str}}`;
      }
    }
    return str;
  }
}

/**
 * HWPEQ Stringify 플러그인
 */
export const hwpeqStringify: Plugin<[HwpEqStringifyOptions?], Root, string> = function (
  this: Processor,
  options?: HwpEqStringifyOptions
) {
  Object.assign(this, {
    Compiler: (tree: Root) => {
      return stringify(tree, options);
    },
  });
};

export default hwpeqStringify;
