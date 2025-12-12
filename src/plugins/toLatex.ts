/**
 * unified-hwpeq to LaTeX Plugin
 * 
 * HWPEQ AST를 LaTeX 문자열로 변환하는 플러그인입니다.
 * 
 * @example
 * ```ts
 * import { unified } from 'unified';
 * import { hwpeqParse, hwpeqToLatex } from 'unified-hwpeq';
 * 
 * const processor = unified()
 *   .use(hwpeqParse)
 *   .use(hwpeqToLatex);
 * 
 * const result = processor.processSync('1 over 2');
 * console.log(String(result)); // '\\frac{1}{2}'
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

// HWPEQ 기호 → LaTeX 매핑
const SYMBOL_TO_LATEX: Record<string, string> = {
  // 그리스 대문자
  'Α': '\\Alpha', 'Β': '\\Beta', 'Γ': '\\Gamma', 'Δ': '\\Delta',
  'Ε': '\\Epsilon', 'Ζ': '\\Zeta', 'Η': '\\Eta', 'Θ': '\\Theta',
  'Ι': '\\Iota', 'Κ': '\\Kappa', 'Λ': '\\Lambda', 'Μ': '\\Mu',
  'Ν': '\\Nu', 'Ξ': '\\Xi', 'Ο': '\\Omicron', 'Π': '\\Pi',
  'Ρ': '\\Rho', 'Σ': '\\Sigma', 'Τ': '\\Tau', 'Υ': '\\Upsilon',
  'Φ': '\\Phi', 'Χ': '\\Chi', 'Ψ': '\\Psi', 'Ω': '\\Omega',
  
  // 그리스 소문자
  'α': '\\alpha', 'β': '\\beta', 'γ': '\\gamma', 'δ': '\\delta',
  'ε': '\\epsilon', 'ζ': '\\zeta', 'η': '\\eta', 'θ': '\\theta',
  'ι': '\\iota', 'κ': '\\kappa', 'λ': '\\lambda', 'μ': '\\mu',
  'ν': '\\nu', 'ξ': '\\xi', 'ο': 'o', 'π': '\\pi',
  'ρ': '\\rho', 'σ': '\\sigma', 'τ': '\\tau', 'υ': '\\upsilon',
  'φ': '\\phi', 'χ': '\\chi', 'ψ': '\\psi', 'ω': '\\omega',
  
  // 변형 그리스
  'ϑ': '\\vartheta', 'ϖ': '\\varpi', 'ς': '\\varsigma',
  'ϒ': '\\Upsilon',
  
  // 연산자
  '±': '\\pm', '∓': '\\mp', '×': '\\times', '÷': '\\div',
  '∘': '\\circ', '•': '\\bullet', '°': '^\\circ',
  '∗': '\\ast', '★': '\\star', '○': '\\bigcirc',
  '∅': '\\emptyset', '∴': '\\therefore', '∵': '\\because',
  '≡': '\\equiv', '∃': '\\exists', '∀': '\\forall',
  '≠': '\\neq', '≐': '\\doteq',
  '∼': '\\sim', '≈': '\\approx', '≃': '\\simeq', '≅': '\\cong',
  '≍': '\\asymp', '◇': '\\diamond', '⊕': '\\oplus',
  '′': "'", '∂': '\\partial', '∞': '\\infty', '¬': '\\neg',
  '∝': '\\propto', '⊻': '\\veebar',
  '†': '\\dagger', '‡': '\\ddagger',
  
  // 집합
  '∩': '\\cap', '∪': '\\cup',
  '⊓': '\\sqcap', '⊔': '\\sqcup',
  '⊖': '\\ominus', '⊗': '\\otimes',
  '⊙': '\\odot', '⊘': '\\oslash',
  '∨': '\\vee', '∧': '\\wedge',
  '⊂': '\\subset', '⊃': '\\supset',
  '⊆': '\\subseteq', '⊇': '\\supseteq',
  '∈': '\\in', '∋': '\\ni', '∉': '\\notin',
  '≤': '\\leq', '≥': '\\geq',
  '⊏': '\\sqsubset', '⊐': '\\sqsupset',
  '⊑': '\\sqsubseteq', '⊒': '\\sqsupseteq',
  '≪': '\\ll', '≫': '\\gg',
  '≺': '\\prec', '≻': '\\succ', '⊎': '\\uplus',
  '∏': '\\prod', '∐': '\\coprod',
  
  // 화살표
  '←': '\\leftarrow', '→': '\\rightarrow',
  '↑': '\\uparrow', '↓': '\\downarrow',
  '⇐': '\\Leftarrow', '⇒': '\\Rightarrow',
  '⇑': '\\Uparrow', '⇓': '\\Downarrow',
  '↔': '\\leftrightarrow', '↕': '\\updownarrow',
  '⇔': '\\Leftrightarrow', '⇕': '\\Updownarrow',
  '↖': '\\nwarrow', '↗': '\\nearrow',
  '↘': '\\searrow', '↙': '\\swarrow',
  '↩': '\\hookleftarrow', '↪': '\\hookrightarrow',
  '↦': '\\mapsto',
  '|': '|', '‖': '\\|',
  
  // 기타
  '⋯': '\\cdots', '…': '\\ldots', '⋮': '\\vdots', '⋱': '\\ddots',
  '△': '\\triangle', '▽': '\\triangledown',
  '∠': '\\angle',
  '⊢': '\\vdash', '⊣': '\\dashv', '⊥': '\\bot', '⊤': '\\top',
  '⊧': '\\models',
  '℃': '^\\circ\\text{C}', '℉': '^\\circ\\text{F}',
  'ℵ': '\\aleph', 'ℏ': '\\hbar', 'ℓ': '\\ell',
  '℘': '\\wp', 'ℑ': '\\Im', 'ℒ': '\\mathcal{L}',
};

// Accent 타입 → LaTeX 명령어
const ACCENT_TO_LATEX: Record<string, string> = {
  'hat': '\\hat',
  'check': '\\check',
  'tilde': '\\tilde',
  'acute': '\\acute',
  'grave': '\\grave',
  'dot': '\\dot',
  'ddot': '\\ddot',
  'bar': '\\bar',
  'vec': '\\vec',
  'dyad': '\\overleftrightarrow',
  'under': '\\underline',
  'arch': '\\wideparen',
};

export interface HwpEqToLatexOptions {
  /** display 모드 (블록 수식) */
  displayMode?: boolean;
  /** $...$ 또는 \\(...\\) 래핑 */
  wrap?: 'dollar' | 'paren' | 'none';
}

/**
 * HWPEQ AST를 LaTeX 문자열로 변환
 */
export function toLatex(node: Root | HwpEqContent, options: HwpEqToLatexOptions = {}): string {
  const ctx = new LatexContext();
  let result = ctx.convert(node);

  if (options.wrap === 'dollar') {
    result = options.displayMode ? `$$${result}$$` : `$${result}$`;
  } else if (options.wrap === 'paren') {
    result = options.displayMode ? `\\[${result}\\]` : `\\(${result}\\)`;
  }

  return result;
}

class LatexContext {
  convert(node: Root | HwpEqContent): string {
    switch (node.type) {
      case 'root':
        return this.convertRoot(node);
      case 'text':
        return this.convertText(node as Text);
      case 'number':
        return (node as NumberNode).value;
      case 'symbol':
        return this.convertSymbol(node as Symbol);
      case 'group':
        return this.convertGroup(node as Group);
      case 'fraction':
        return this.convertFraction(node as Fraction);
      case 'sqrt':
        return this.convertSqrt(node as Sqrt);
      case 'superscript':
        return this.convertSuperscript(node as Superscript);
      case 'subscript':
        return this.convertSubscript(node as Subscript);
      case 'leftSuperscript':
        return this.convertLeftSuperscript(node as LeftSuperscript);
      case 'leftSubscript':
        return this.convertLeftSubscript(node as LeftSubscript);
      case 'integral':
        return this.convertIntegral(node as Integral);
      case 'sum':
        return this.convertSum(node as Sum);
      case 'product':
        return this.convertProduct(node as Product);
      case 'limit':
        return this.convertLimit(node as Limit);
      case 'matrix':
        return this.convertMatrix(node as Matrix);
      case 'cases':
        return this.convertCases(node as Cases);
      case 'pile':
        return this.convertPile(node as Pile);
      case 'eqalign':
        return this.convertEqAlign(node as EqAlign);
      case 'accent':
        return this.convertAccent(node as Accent);
      case 'font':
        return this.convertFont(node as Font);
      case 'scale':
        return this.convertScale(node as Scale);
      case 'color':
        return this.convertColor(node as Color);
      case 'space':
        return (node as Space).variant === 'normal' ? '\\ ' : '\\,';
      case 'newline':
        return '\\\\';
      case 'alignment':
        return '&';
      case 'delimiter':
        return this.convertDelimiter(node as Delimiter);
      case 'choose':
        return this.convertChoose(node as Choose);
      default:
        return '';
    }
  }

  private convertRoot(node: Root): string {
    return node.children.map(c => this.convert(c)).join('');
  }

  private convertText(node: Text): string {
    const value = node.value;
    // 미분(differential) 표기: dx, dt, du ... 는 \mathrm{d} x 형태로 분리
    // - 기존 로직(2글자 이상 → \mathrm{..}) 때문에 dx가 \mathrm{dx}로 붙어 나오는 문제를 방지
    // - 아주 보수적으로 "d" + (영문자 1글자) 패턴만 처리
    if (!node.data?.roman && /^d[A-Za-z]$/.test(value)) {
      return `\\mathrm{d} ${value.slice(1)}`;
    }
    // 여러 글자면 \text{} 또는 \mathrm{} 사용
    if (value.length > 1 || node.data?.roman) {
      return `\\mathrm{${value}}`;
    }
    return value;
  }

  private convertSymbol(node: Symbol): string {
    return SYMBOL_TO_LATEX[node.value] || node.value;
  }

  private convertGroup(node: Group): string {
    const inner = node.children.map(c => this.convert(c)).join('');
    return `{${inner}}`;
  }

  private convertFraction(node: Fraction): string {
    const num = this.convert(node.numerator);
    const den = this.convert(node.denominator);
    if (node.noLine) {
      return `{${num} \\atop ${den}}`;
    }
    return `\\frac{${num}}{${den}}`;
  }

  private convertSqrt(node: Sqrt): string {
    const radicand = this.convert(node.radicand);
    if (node.index) {
      const idx = this.convert(node.index);
      return `\\sqrt[${idx}]{${radicand}}`;
    }
    return `\\sqrt{${radicand}}`;
  }

  private convertSuperscript(node: Superscript): string {
    const base = this.convert(node.base);
    const sup = this.convert(node.superscript);
    return `${base}^{${sup}}`;
  }

  private convertSubscript(node: Subscript): string {
    const base = this.convert(node.base);
    const sub = this.convert(node.subscript);
    return `${base}_{${sub}}`;
  }

  private convertLeftSuperscript(node: LeftSuperscript): string {
    const sup = this.convert(node.superscript);
    const base = this.convert(node.base);
    return `{}^{${sup}}${base}`;
  }

  private convertLeftSubscript(node: LeftSubscript): string {
    const sub = this.convert(node.subscript);
    const base = this.convert(node.base);
    return `{}_{${sub}}${base}`;
  }

  private convertIntegral(node: Integral): string {
    const cmdMap: Record<string, string> = {
      'int': '\\int',
      'oint': '\\oint',
      'dint': '\\iint',
      'tint': '\\iiint',
      'odint': '\\oiint',
      'otint': '\\oiiint',
    };
    let result = cmdMap[node.variant] || '\\int';
    
    if (node.lower) {
      result += `_{${this.convert(node.lower)}}`;
    }
    if (node.upper) {
      result += `^{${this.convert(node.upper)}}`;
    }
    
    return result;
  }

  private convertSum(node: Sum): string {
    let result = '\\sum';
    if (node.lower) {
      result += `_{${this.convert(node.lower)}}`;
    }
    if (node.upper) {
      result += `^{${this.convert(node.upper)}}`;
    }
    return result;
  }

  private convertProduct(node: Product): string {
    let result = '\\prod';
    if (node.lower) {
      result += `_{${this.convert(node.lower)}}`;
    }
    if (node.upper) {
      result += `^{${this.convert(node.upper)}}`;
    }
    return result;
  }

  private convertLimit(node: Limit): string {
    let result = '\\lim';
    if (node.condition) {
      result += `_{${this.convert(node.condition)}}`;
    }
    return result;
  }

  private convertMatrix(node: Matrix): string {
    const envMap: Record<string, string> = {
      'matrix': 'matrix',
      'pmatrix': 'pmatrix',
      'bmatrix': 'bmatrix',
      'dmatrix': 'vmatrix',
    };
    const env = envMap[node.variant] || 'matrix';
    
    const rows = node.rows.map(row => 
      row.cells.map(cell => this.convert(cell)).join(' & ')
    ).join(' \\\\ ');
    
    return `\\begin{${env}}${rows}\\end{${env}}`;
  }

  private convertCases(node: Cases): string {
    const rows = node.rows.map(r => this.convert(r)).join(' \\\\ ');
    return `\\begin{cases}${rows}\\end{cases}`;
  }

  private convertPile(node: Pile): string {
    const alignMap: Record<string, string> = {
      'center': 'c',
      'left': 'l',
      'right': 'r',
    };
    const align = alignMap[node.alignment] || 'c';
    const rows = node.rows.map(r => this.convert(r)).join(' \\\\ ');
    return `\\begin{array}{${align}}${rows}\\end{array}`;
  }

  private convertEqAlign(node: EqAlign): string {
    const rows = node.rows.map(r => this.convert(r)).join(' \\\\ ');
    return `\\begin{aligned}${rows}\\end{aligned}`;
  }

  private convertAccent(node: Accent): string {
    const cmd = ACCENT_TO_LATEX[node.accentType] || `\\${node.accentType}`;
    const base = this.convert(node.base);
    return `${cmd}{${base}}`;
  }

  private convertFont(node: Font): string {
    const cmdMap: Record<string, string> = {
      'rm': '\\mathrm',
      'it': '\\mathit',
      'bold': '\\mathbf',
    };
    const cmd = cmdMap[node.fontType] || '\\mathrm';
    const content = node.children.map(c => this.convert(c)).join('');
    return `${cmd}{${content}}`;
  }

  private convertScale(node: Scale): string {
    // LaTeX에는 직접적인 scale이 없으므로 근사 처리
    const content = node.children.map(c => this.convert(c)).join('');
    if (node.percentage < 80) {
      return `{\\scriptstyle ${content}}`;
    } else if (node.percentage < 100) {
      return `{\\small ${content}}`;
    }
    return content;
  }

  private convertColor(node: Color): string {
    const content = node.children.map(c => this.convert(c)).join('');
    // xcolor 패키지 필요
    return `{\\color[RGB]{${node.r},${node.g},${node.b}}${content}}`;
  }

  private convertDelimiter(node: Delimiter): string {
    const leftMap: Record<string, string> = {
      '(': '(', ')': ')',
      '[': '[', ']': ']',
      '{': '\\{', '}': '\\}',
      '|': '|', '.': '.',
    };
    const content = node.children.map(c => this.convert(c)).join('');
    const left = leftMap[node.left] || node.left;
    const right = leftMap[node.right] || node.right;
    return `\\left${left}${content}\\right${right}`;
  }

  private convertChoose(node: Choose): string {
    const n = this.convert(node.n);
    const r = this.convert(node.r);
    return `\\binom{${n}}{${r}}`;
  }
}

/**
 * HWPEQ to LaTeX 플러그인
 */
export const hwpeqToLatex: Plugin<[HwpEqToLatexOptions?], Root, string> = function (
  this: Processor,
  options?: HwpEqToLatexOptions
) {
  Object.assign(this, {
    Compiler: (tree: Root) => {
      return toLatex(tree, options);
    },
  });
};

export default hwpeqToLatex;
