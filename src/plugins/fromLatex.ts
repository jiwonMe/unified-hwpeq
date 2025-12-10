/**
 * LaTeX to HWPEQ Converter
 * 
 * LaTeX 문자열을 HWPEQ로 변환합니다.
 * 
 * 주의: 이것은 완전한 LaTeX 파서가 아닌 간단한 패턴 매칭 기반 변환기입니다.
 * 복잡한 LaTeX 수식의 경우 정확하지 않을 수 있습니다.
 * 
 * @example
 * ```ts
 * import { fromLatex } from 'unified-hwpeq';
 * 
 * const hwpeq = fromLatex('\\frac{1}{2}');
 * console.log(hwpeq); // '1 over 2'
 * ```
 */

// LaTeX 명령어 → HWPEQ 매핑
const LATEX_TO_HWPEQ: Record<string, string> = {
  // 그리스 문자
  '\\alpha': 'alpha', '\\beta': 'beta', '\\gamma': 'gamma', '\\delta': 'delta',
  '\\epsilon': 'epsilon', '\\zeta': 'zeta', '\\eta': 'eta', '\\theta': 'theta',
  '\\iota': 'iota', '\\kappa': 'kappa', '\\lambda': 'lambda', '\\mu': 'mu',
  '\\nu': 'nu', '\\xi': 'xi', '\\pi': 'pi', '\\rho': 'rho',
  '\\sigma': 'sigma', '\\tau': 'tau', '\\upsilon': 'upsilon', '\\phi': 'phi',
  '\\chi': 'chi', '\\psi': 'psi', '\\omega': 'omega',
  
  '\\Alpha': 'Alpha', '\\Beta': 'Beta', '\\Gamma': 'Gamma', '\\Delta': 'Delta',
  '\\Epsilon': 'Epsilon', '\\Zeta': 'Zeta', '\\Eta': 'Eta', '\\Theta': 'Theta',
  '\\Iota': 'Iota', '\\Kappa': 'Kappa', '\\Lambda': 'Lambda', '\\Mu': 'Mu',
  '\\Nu': 'Nu', '\\Xi': 'Xi', '\\Pi': 'Pi', '\\Rho': 'Rho',
  '\\Sigma': 'Sigma', '\\Tau': 'Tau', '\\Upsilon': 'Upsilon', '\\Phi': 'Phi',
  '\\Chi': 'Chi', '\\Psi': 'Psi', '\\Omega': 'Omega',
  
  // 연산자
  '\\pm': 'plusminus', '\\mp': 'minusplus', '\\times': 'times', '\\div': 'div',
  '\\cdot': 'cdot', '\\ast': 'ast', '\\star': 'star',
  '\\circ': 'circ', '\\bullet': 'bullet',
  '\\oplus': 'oplus', '\\ominus': 'ominus', '\\otimes': 'otimes',
  '\\odot': 'odot', '\\oslash': 'oslash',
  
  // 관계
  '\\leq': 'leq', '\\geq': 'geq', '\\neq': 'neq',
  '\\ll': '<<', '\\gg': '>>',
  '\\sim': 'sim', '\\approx': 'approx', '\\equiv': 'equiv',
  '\\cong': 'cong', '\\simeq': 'simeq',
  '\\subset': 'subset', '\\supset': 'supset',
  '\\subseteq': 'subseteq', '\\supseteq': 'supseteq',
  '\\in': 'in', '\\ni': 'owns', '\\notin': 'notin',
  
  // 집합
  '\\cup': 'union', '\\cap': 'inter',
  '\\vee': 'vee', '\\wedge': 'wedge',
  '\\emptyset': 'emptyset',
  
  // 화살표
  '\\leftarrow': 'larrow', '\\rightarrow': 'rarrow',
  '\\uparrow': 'uparrow', '\\downarrow': 'downarrow',
  '\\Leftarrow': 'LARROW', '\\Rightarrow': 'RARROW',
  '\\Uparrow': 'UPARROW', '\\Downarrow': 'DOWNARROW',
  '\\leftrightarrow': 'lrarrow', '\\Leftrightarrow': 'LRARROW',
  '\\mapsto': 'mapsto', '\\to': 'rarrow',
  '\\nwarrow': 'nwarrow', '\\nearrow': 'nearrow',
  '\\searrow': 'searrow', '\\swarrow': 'swarrow',
  
  // 기타 기호
  '\\infty': 'inf', '\\partial': 'partial', '\\nabla': 'nabla',
  '\\forall': 'forall', '\\exists': 'exists', '\\neg': 'neg',
  '\\therefore': 'therefore', '\\because': 'because',
  '\\angle': 'angle', '\\perp': 'perp', '\\parallel': 'parallel',
  '\\cdots': 'cdots', '\\ldots': 'ldots', '\\vdots': 'vdots', '\\ddots': 'ddots',
  '\\aleph': 'aleph', '\\hbar': 'hbar', '\\ell': 'ell',
  '\\Re': 'Re', '\\Im': 'Im', '\\wp': 'wp',
  '\\prime': 'prime', "'": 'prime',
  
  // 삼각함수 (그대로)
  '\\sin': 'sin', '\\cos': 'cos', '\\tan': 'tan',
  '\\cot': 'cot', '\\sec': 'sec', '\\csc': 'csc',
  '\\arcsin': 'arcsin', '\\arccos': 'arccos', '\\arctan': 'arctan',
  '\\sinh': 'sinh', '\\cosh': 'cosh', '\\tanh': 'tanh',
  '\\log': 'log', '\\ln': 'ln', '\\exp': 'exp',
  '\\max': 'max', '\\min': 'min', '\\det': 'det',
  '\\gcd': 'gcd', '\\lcm': 'lcm', '\\mod': 'mod',
  
  // 공백은 fromLatex 함수에서 trim 전에 먼저 처리됨
};

export interface FromLatexOptions {
  /** 디버그 모드 */
  debug?: boolean;
}

/**
 * LaTeX 문자열을 HWPEQ로 변환합니다.
 */
export function fromLatex(latex: string, options: FromLatexOptions = {}): string {
  let result = latex;

  // 줄바꿈(\\)을 먼저 임시 마커로 변환하여 \\ 공백과 구분
  result = result.replace(/\\\\/g, '\x00NEWLINE\x00');

  // 공백 명령어 처리 (trim 전에 해야 함)
  result = result.replace(/\\ /g, '~');
  result = result.replace(/\\,/g, '`');
  result = result.replace(/\\;/g, '~');
  result = result.replace(/\\quad/g, '~~');
  result = result.replace(/\\qquad/g, '~~~~');

  // 줄바꿈 마커를 실제 HWPEQ 줄바꿈으로 변환
  result = result.replace(/\x00NEWLINE\x00/g, '#');

  result = result.trim();

  // 수식 환경 래퍼 제거
  result = result
    .replace(/^\$\$?(.*?)\$\$?$/s, '$1')
    .replace(/^\\\[(.*?)\\\]$/s, '$1')
    .replace(/^\\\((.*?)\\\)$/s, '$1');
  
  // \\frac{a}{b} → a over b
  result = result.replace(
    /\\frac\s*\{([^{}]*(?:\{[^{}]*\}[^{}]*)*)\}\s*\{([^{}]*(?:\{[^{}]*\}[^{}]*)*)\}/g,
    (_, num, den) => `{${fromLatex(num)}} over {${fromLatex(den)}}`
  );
  
  // \\sqrt[n]{x} → ^n sqrt{x}
  result = result.replace(
    /\\sqrt\s*\[([^\]]+)\]\s*\{([^{}]*(?:\{[^{}]*\}[^{}]*)*)\}/g,
    (_, n, content) => `^{${fromLatex(n)}} sqrt{${fromLatex(content)}}`
  );
  
  // \\sqrt{x} → sqrt{x}
  result = result.replace(
    /\\sqrt\s*\{([^{}]*(?:\{[^{}]*\}[^{}]*)*)\}/g,
    (_, content) => `sqrt{${fromLatex(content)}}`
  );
  
  // \\sum, \\prod, \\int 처리
  result = result.replace(/\\sum/g, 'sum');
  result = result.replace(/\\prod/g, 'prod');
  result = result.replace(/\\int/g, 'int');
  result = result.replace(/\\iint/g, 'dint');
  result = result.replace(/\\iiint/g, 'tint');
  result = result.replace(/\\oint/g, 'oint');
  result = result.replace(/\\lim/g, 'lim');
  
  // 행렬 환경 변환
  result = result.replace(
    /\\begin\{(p|b|v|V)?matrix\}([\s\S]*?)\\end\{\1?matrix\}/g,
    (_, type, content) => {
      const hwpType = type === 'p' ? 'pmatrix' 
                    : type === 'b' ? 'bmatrix' 
                    : type === 'v' || type === 'V' ? 'dmatrix'
                    : 'matrix';
      const hwpContent = content
        .replace(/\\\\/g, '#')
        .replace(/&/g, '&')
        .trim();
      return `${hwpType}{${hwpContent}}`;
    }
  );
  
  // cases 환경
  result = result.replace(
    /\\begin\{cases\}([\s\S]*?)\\end\{cases\}/g,
    (_, content) => {
      const hwpContent = content
        .replace(/\\\\/g, '#')
        .replace(/&/g, '&')
        .trim();
      return `cases{${hwpContent}}`;
    }
  );
  
  // aligned 환경
  result = result.replace(
    /\\begin\{aligned\}([\s\S]*?)\\end\{aligned\}/g,
    (_, content) => {
      const hwpContent = content
        .replace(/\\\\/g, '#')
        .replace(/&/g, '&')
        .trim();
      return `eqalign{${hwpContent}}`;
    }
  );
  
  // \\left( ... \\right) → LEFT( ... RIGHT)
  result = result.replace(/\\left\s*([(\[{|.])/g, (_, bracket) => {
    const map: Record<string, string> = { '(': '(', '[': '[', '\\{': '{', '|': '|', '.': '.' };
    return `LEFT${map[bracket] || bracket}`;
  });
  result = result.replace(/\\right\s*([)\]}|.])/g, (_, bracket) => {
    const map: Record<string, string> = { ')': ')', ']': ']', '\\}': '}', '|': '|', '.': '.' };
    return `RIGHT${map[bracket] || bracket}`;
  });
  
  // \\binom{n}{r} → n choose r
  result = result.replace(
    /\\binom\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g,
    (_, n, r) => `{${fromLatex(n)}} choose {${fromLatex(r)}}`
  );
  
  // 악센트 변환
  const accents: Record<string, string> = {
    '\\hat': 'hat', '\\check': 'check', '\\tilde': 'tilde',
    '\\acute': 'acute', '\\grave': 'grave',
    '\\dot': 'dot', '\\ddot': 'ddot',
    '\\bar': 'bar', '\\vec': 'vec',
    '\\overline': 'bar', '\\underline': 'under',
    '\\widehat': 'hat', '\\widetilde': 'tilde',
  };
  
  for (const [latex, hwpeq] of Object.entries(accents)) {
    const escaped = latex.replace(/\\/g, '\\\\');
    const regex = new RegExp(`${escaped}\\s*\\{([^{}]*)\\}`, 'g');
    result = result.replace(regex, (_, content) => `${hwpeq} {${fromLatex(content)}}`);
    // 단일 문자
    const regexSingle = new RegExp(`${escaped}\\s+([a-zA-Z])`, 'g');
    result = result.replace(regexSingle, (_, char) => `${hwpeq} ${char}`);
  }
  
  // 폰트 명령어
  result = result.replace(/\\mathrm\s*\{([^{}]*)\}/g, (_, content) => `rm {${content}}`);
  result = result.replace(/\\mathit\s*\{([^{}]*)\}/g, (_, content) => `it {${content}}`);
  result = result.replace(/\\mathbf\s*\{([^{}]*)\}/g, (_, content) => `bold {${content}}`);
  result = result.replace(/\\text\s*\{([^{}]*)\}/g, (_, content) => `"${content}"`);
  
  // 기호 치환
  for (const [latex, hwpeq] of Object.entries(LATEX_TO_HWPEQ)) {
    // 정규식 특수문자 이스케이프 (백슬래시 및 기타 특수문자)
    const escaped = latex.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&');
    result = result.replace(new RegExp(escaped + '(?![a-zA-Z])', 'g'), ` ${hwpeq} `);
  }
  
  // 중괄호 이스케이프 제거
  result = result.replace(/\\{/g, '{');
  result = result.replace(/\\}/g, '}');

  // 줄바꿈 변환은 함수 시작 부분에서 처리됨

  // 불필요한 공백 정리
  result = result.replace(/\s+/g, ' ').trim();
  
  // 중복 중괄호 정리
  result = result.replace(/\{\{([^{}]*)\}\}/g, '{$1}');
  
  if (options.debug) {
    console.log('LaTeX→HWPEQ:', latex, '→', result);
  }
  
  return result;
}

export default fromLatex;
