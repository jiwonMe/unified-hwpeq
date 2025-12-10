/**
 * HWPEQ Lexer (Tokenizer)
 * 
 * HWPEQ 문자열을 토큰 스트림으로 변환합니다.
 */

// ============================================================================
// Token Types
// ============================================================================

export type TokenType =
  | 'TEXT'           // 일반 텍스트 (영문, 한글)
  | 'NUMBER'         // 숫자
  | 'COMMAND'        // 명령어 (over, sqrt, sum 등)
  | 'SYMBOL'         // 기호 명령어 (Alpha, rarrow 등)
  | 'LBRACE'         // {
  | 'RBRACE'         // }
  | 'CARET'          // ^
  | 'UNDERSCORE'     // _
  | 'TILDE'          // ~
  | 'BACKTICK'       // `
  | 'HASH'           // #
  | 'AMPERSAND'      // &
  | 'LPAREN'         // (
  | 'RPAREN'         // )
  | 'LBRACKET'       // [
  | 'RBRACKET'       // ]
  | 'EQUALS'         // =
  | 'PLUS'           // +
  | 'MINUS'          // -
  | 'STAR'           // *
  | 'SLASH'          // /
  | 'LT'             // <
  | 'GT'             // >
  | 'PIPE'           // |
  | 'COMMA'          // ,
  | 'SEMICOLON'      // ;
  | 'COLON'          // :
  | 'DOT'            // .
  | 'EXCLAIM'        // !
  | 'QUESTION'       // ?
  | 'QUOTED'         // "..." 로 묶인 문자열
  | 'WHITESPACE'     // 공백 (항 구분용, 출력에 영향 없음)
  | 'NEWLINE'        // 실제 줄바꿈 (항 구분용)
  | 'EOF';           // 끝

export interface Token {
  type: TokenType;
  value: string;
  position: TokenPosition;
}

export interface TokenPosition {
  start: number;
  end: number;
  line: number;
  column: number;
}

// ============================================================================
// Known Commands & Symbols
// ============================================================================

/** 명령어 목록 (대소문자 구분) */
export const COMMANDS = new Set([
  // 분수/적분/합
  'over', 'OVER', 'atop', 'ATOP',
  'sqrt', 'SQRT',
  'int', 'INT', 'oint', 'OINT', 'dint', 'DINT', 'tint', 'TINT',
  'odint', 'ODINT', 'otint', 'OTINT',
  'sum', 'SUM', 'prod', 'PROD',
  'lim', 'Lim', 'LIM',
  'from', 'FROM', 'to', 'TO',
  
  // 행렬
  'matrix', 'MATRIX', 'pmatrix', 'PMATRIX',
  'bmatrix', 'BMATRIX', 'dmatrix', 'DMATRIX',
  'col', 'COL', 'lcol', 'LCOL', 'rcol', 'RCOL',
  
  // 경우/정렬
  'cases', 'CASES',
  'pile', 'PILE', 'lpile', 'LPILE', 'rpile', 'RPILE',
  'eqalign', 'EQALIGN',
  
  // 조합
  'choose', 'CHOOSE', 'binom', 'BINOM',
  
  // 첨자
  'sup', 'SUP', 'sub', 'SUB',
  'lsup', 'LSUP', 'lsub', 'LSUB',
  
  // 글자 장식
  'hat', 'HAT', 'check', 'CHECK', 'tilde', 'TILDE',
  'acute', 'ACUTE', 'grave', 'GRAVE',
  'dot', 'DOT', 'ddot', 'DDOT',
  'bar', 'BAR', 'vec', 'VEC', 'dyad', 'DYAD',
  'under', 'UNDER', 'arch', 'ARCH',
  
  // 글꼴
  'rm', 'RM', 'it', 'IT', 'bold', 'BOLD',
  'scale', 'SCALE',
  'color', 'COLOR',
  
  // 기타
  'times', 'TIMES',
  'bigg', 'BIGG', 'biggr', 'BIGGR', 'biggl', 'BIGGL',
  'left', 'LEFT', 'right', 'RIGHT',
  'not', 'NOT',
  'rel', 'REL', 'buildrel', 'BUILDREL',
  'small', 'SMALL',
  
  // 집합
  'union', 'UNION', 'inter', 'INTER',
  'smallunion', 'SMALLUNION', 'smallinter', 'SMALLINTER',
  
  // 나눗셈/배수
  'longdiv', 'LONGDIV', 'ladder', 'LADDER', 'sladder', 'SLADDER',
]);

/** 함수 (자동으로 로만체) */
export const FUNCTIONS = new Set([
  'sin', 'cos', 'tan', 'cot', 'sec', 'cosec', 'csc',
  'sinh', 'cosh', 'tanh', 'coth',
  'arcsin', 'arccos', 'arctan', 'arc',
  'asin', 'acos', 'atan',
  'log', 'ln', 'lg', 'exp', 'Exp',
  'max', 'min', 'det', 'gcd', 'lcm', 'mod',
  'hom', 'ker', 'deg', 'arg', 'dim', 'Pr',
  'lim', 'Lim',  // 함수로도 사용
]);

/** 예약어 (자동 로만체) */
export const RESERVED_WORDS = new Set([
  'if', 'for', 'and',
]);

/** 기호 명령어 */
export const SYMBOLS: Record<string, string> = {
  // 연산자 (흔히 쓰이는 것)
  'plusminus': '±', 'minusplus': '∓',
  
  // 그리스 대문자
  'Alpha': 'Α', 'Beta': 'Β', 'Gamma': 'Γ', 'Delta': 'Δ',
  'Epsilon': 'Ε', 'Zeta': 'Ζ', 'Eta': 'Η', 'Theta': 'Θ',
  'Iota': 'Ι', 'Kappa': 'Κ', 'Lambda': 'Λ', 'Mu': 'Μ',
  'Nu': 'Ν', 'Xi': 'Ξ', 'Omicron': 'Ο', 'Pi': 'Π',
  'Rho': 'Ρ', 'Sigma': 'Σ', 'Tau': 'Τ', 'Upsilon': 'Υ',
  'Phi': 'Φ', 'Chi': 'Χ', 'Psi': 'Ψ', 'Omega': 'Ω',
  
  // 그리스 소문자 (일부)
  'alpha': 'α', 'beta': 'β', 'gamma': 'γ', 'delta': 'δ',
  'epsilon': 'ε', 'zeta': 'ζ', 'eta': 'η', 'theta': 'θ',
  'iota': 'ι', 'kappa': 'κ', 'lambda': 'λ', 'mu': 'μ',
  'nu': 'ν', 'xi': 'ξ', 'omicron': 'ο', 'pi': 'π',
  'rho': 'ρ', 'sigma': 'σ', 'tau': 'τ', 'upsilon': 'υ',
  'phi': 'φ', 'chi': 'χ', 'psi': 'ψ', 'omega': 'ω',
  
  // 변형 그리스
  'vartheta': 'ϑ', 'varpi': 'ϖ', 'varsigma': 'ς',
  'varupsilon': 'ϒ', 'varphi': 'φ', 'varepsilon': 'ε',
  
  // 특수 문자
  'ALEPH': 'ℵ', 'HBAR': 'ℏ', 'IMATH': 'ı', 'JMATH': 'ȷ',
  'OHM': 'Ω', 'ELL': 'ℓ', 'LITER': 'ℓ',
  'WP': '℘', 'IMAG': 'ℑ', 'ANGSTROM': 'Å',
  
  // 연산자
  'PLUSMINUS': '±', 'MINUSPLUS': '∓', 'times': '×',
  'DIV': '÷', 'DIVIDE': '÷', 'CIRC': '∘', 'BULLET': '•',
  'DEG': '°', 'AST': '∗', 'STAR': '★',
  'BIGCIRC': '○', 'EMPTYSET': '∅',
  'THEREFORE': '∴', 'BECAUSE': '∵',
  'IDENTICAL': '≡', 'EXIST': '∃', 'FORALL': '∀',
  'neq': '≠', '!=': '≠', 'DOTEQ': '≐',
  'SIM': '∼', 'APPROX': '≈', 'SIMEQ': '≃', 'CONG': '≅',
  '==': '≡', 'EQUIV': '≡', 'ASYMP': '≍',
  'ISO': '⇔', 'DIAMOND': '◇', 'DSUM': '⊕',
  'prime': '′', 'PARTIAL': '∂', 'inf': '∞', 'LNOT': '¬',
  'PROPTO': '∝', 'XOR': '⊻',
  'DAGGER': '†', 'DDAGGER': '‡',
  
  // 집합 기호
  'INTER': '∩', 'CAP': '∩', 'UNION': '∪', 'CUP': '∪',
  'SQCAP': '⊓', 'SQCUP': '⊔',
  'OPLUS': '⊕', 'OMINUS': '⊖', 'OTIMES': '⊗',
  'ODOT': '⊙', 'OSLASH': '⊘',
  'VEE': '∨', 'WEDGE': '∧',
  'SUBSET': '⊂', 'SUPSET': '⊃',
  'SUBSETEQ': '⊆', 'SUPSETEQ': '⊇',
  'IN': '∈', 'OWNS': '∋', 'notin': '∉',
  'LEQ': '≤', 'GEQ': '≥',
  'SQSUBSET': '⊏', 'SQSUPSET': '⊐',
  'SQSUBSETEQ': '⊑', 'SQSUPSETEQ': '⊒',
  '<<': '≪', '>>': '≫', 'LLL': '⋘', '>>>': '⋙',
  'PREC': '≺', 'SUCC': '≻', 'UPLUS': '⊎',
  'PROD': '∏', 'COPROD': '∐',
  
  // 화살표
  'larrow': '←', 'rarrow': '→', 'uparrow': '↑', 'downarrow': '↓',
  'LARROW': '⇐', 'RARROW': '⇒', 'UPARROW': '⇑', 'DOWNARROW': '⇓',
  'lrarrow': '↔', 'udarrow': '↕',
  'LRARROW': '⇔', 'UDARROW': '⇕',
  'nwarrow': '↖', 'nearrow': '↗', 'searrow': '↘', 'swarrow': '↙',
  'hookleft': '↩', 'hookright': '↪', 'mapsto': '↦',
  '->': '→', '<-': '←', '<->': '↔',
  '=>': '⇒', '<=': '⇐', '<=>': '⇔',
  'vert': '|', 'VERT': '‖',
  
  // 기타
  'cdots': '⋯', 'LDOTS': '…', 'VDOTS': '⋮', 'DDOTS': '⋱',
  'TRIANGLE': '△', 'TRIANGLED': '▽',
  'ANGLE': '∠', 'MSANGLE': '∢', 'SANGLE': '∢', 'RTANGLE': '⊾',
  'VDASH': '⊢', 'HLEFT': '⊣', 'BOT': '⊥', 'TOP': '⊤',
  'MODELS': '⊧', 'LAPLACE': 'ℒ',
  'CENTIGRADE': '℃', 'FAHRENHEIT': '℉',
  'LSLANT': '/', 'RSLANT': '\\',
  'att': '※', 'hund': '‰', 'thou': '‱',
  'well': '井', 'base': '⌂', 'benzene': '⌬',
};

// ============================================================================
// Lexer Class
// ============================================================================

export class Lexer {
  private input: string;
  private pos: number = 0;
  private line: number = 1;
  private column: number = 1;
  private tokens: Token[] = [];

  constructor(input: string) {
    this.input = input;
  }

  tokenize(): Token[] {
    this.tokens = [];
    this.pos = 0;
    this.line = 1;
    this.column = 1;

    while (this.pos < this.input.length) {
      const token = this.nextToken();
      if (token) {
        this.tokens.push(token);
      }
    }

    this.tokens.push(this.createToken('EOF', '', this.pos, this.pos));
    return this.tokens;
  }

  private nextToken(): Token | null {
    const start = this.pos;
    const char = this.input[this.pos];

    // 공백 처리
    if (this.isWhitespace(char)) {
      return this.readWhitespace();
    }

    // 따옴표로 묶인 문자열
    if (char === '"') {
      return this.readQuotedString();
    }

    // 화살표 조합 (-> <- <-> => <= <=> >= != << >> 등)을 먼저 처리
    const arrowToken = this.readArrow();
    if (arrowToken) {
      return arrowToken;
    }

    // 단일 문자 토큰
    const singleCharToken = this.readSingleChar();
    if (singleCharToken) {
      return singleCharToken;
    }

    // 숫자
    if (this.isDigit(char)) {
      return this.readNumber();
    }

    // 단어 (명령어, 기호, 텍스트)
    if (this.isWordChar(char)) {
      return this.readWord();
    }

    // 알 수 없는 문자 -> 텍스트로 처리
    this.advance();
    return this.createToken('TEXT', char, start, this.pos);
  }

  private readWhitespace(): Token {
    const start = this.pos;
    while (this.pos < this.input.length && this.isWhitespace(this.input[this.pos])) {
      if (this.input[this.pos] === '\n') {
        this.line++;
        this.column = 1;
      }
      this.advance();
    }
    return this.createToken('WHITESPACE', this.input.slice(start, this.pos), start, this.pos);
  }

  private readQuotedString(): Token {
    const start = this.pos;
    this.advance(); // skip opening "
    
    let value = '';
    while (this.pos < this.input.length && this.input[this.pos] !== '"') {
      value += this.input[this.pos];
      this.advance();
    }
    
    if (this.pos < this.input.length) {
      this.advance(); // skip closing "
    }
    
    return this.createToken('QUOTED', value, start, this.pos);
  }

  private readSingleChar(): Token | null {
    const start = this.pos;
    const char = this.input[this.pos];

    const charMap: Record<string, TokenType> = {
      '{': 'LBRACE',
      '}': 'RBRACE',
      '^': 'CARET',
      '_': 'UNDERSCORE',
      '~': 'TILDE',
      '`': 'BACKTICK',
      '#': 'HASH',
      '&': 'AMPERSAND',
      '(': 'LPAREN',
      ')': 'RPAREN',
      '[': 'LBRACKET',
      ']': 'RBRACKET',
      '=': 'EQUALS',
      '+': 'PLUS',
      '-': 'MINUS',
      '*': 'STAR',
      '/': 'SLASH',
      '|': 'PIPE',
      ',': 'COMMA',
      ';': 'SEMICOLON',
      ':': 'COLON',
      '.': 'DOT',
      '!': 'EXCLAIM',
      '?': 'QUESTION',
    };

    if (char in charMap) {
      this.advance();
      return this.createToken(charMap[char], char, start, this.pos);
    }

    // < 와 > 는 화살표 조합 가능성이 있어 별도 처리
    if (char === '<' || char === '>') {
      return null; // readArrow에서 처리
    }

    return null;
  }

  private readArrow(): Token | null {
    const start = this.pos;
    const char = this.input[this.pos];
    const next = this.input[this.pos + 1];
    const nextNext = this.input[this.pos + 2];

    // <-> (양방향 화살표)
    if (char === '<' && next === '-' && nextNext === '>') {
      this.advance(); this.advance(); this.advance();
      return this.createToken('SYMBOL', '<->', start, this.pos);
    }

    // <=> (양방향 이중 화살표)
    if (char === '<' && next === '=' && nextNext === '>') {
      this.advance(); this.advance(); this.advance();
      return this.createToken('SYMBOL', '<=>', start, this.pos);
    }

    // -> (오른쪽 화살표)
    if (char === '-' && next === '>') {
      this.advance(); this.advance();
      return this.createToken('SYMBOL', '->', start, this.pos);
    }

    // <- (왼쪽 화살표)
    if (char === '<' && next === '-') {
      this.advance(); this.advance();
      return this.createToken('SYMBOL', '<-', start, this.pos);
    }

    // => (오른쪽 이중 화살표)
    if (char === '=' && next === '>') {
      this.advance(); this.advance();
      return this.createToken('SYMBOL', '=>', start, this.pos);
    }

    // <= (작거나 같음 또는 왼쪽 이중 화살표)
    if (char === '<' && next === '=') {
      this.advance(); this.advance();
      return this.createToken('SYMBOL', '<=', start, this.pos);
    }

    // >= (크거나 같음)
    if (char === '>' && next === '=') {
      this.advance(); this.advance();
      return this.createToken('SYMBOL', '>=', start, this.pos);
    }

    // != (같지 않음)
    if (char === '!' && next === '=') {
      this.advance(); this.advance();
      return this.createToken('SYMBOL', '!=', start, this.pos);
    }

    // << 또는 >> 또는 >>>
    if (char === '<' && next === '<') {
      this.advance(); this.advance();
      return this.createToken('SYMBOL', '<<', start, this.pos);
    }

    if (char === '>' && next === '>' && nextNext === '>') {
      this.advance(); this.advance(); this.advance();
      return this.createToken('SYMBOL', '>>>', start, this.pos);
    }

    if (char === '>' && next === '>') {
      this.advance(); this.advance();
      return this.createToken('SYMBOL', '>>', start, this.pos);
    }

    // 단일 < 또는 >
    if (char === '<') {
      this.advance();
      return this.createToken('LT', char, start, this.pos);
    }

    if (char === '>') {
      this.advance();
      return this.createToken('GT', char, start, this.pos);
    }

    return null;
  }

  private readNumber(): Token {
    const start = this.pos;
    let value = '';

    while (this.pos < this.input.length && this.isDigit(this.input[this.pos])) {
      value += this.input[this.pos];
      this.advance();
    }

    // 소수점
    if (this.input[this.pos] === '.' && this.isDigit(this.input[this.pos + 1])) {
      value += '.';
      this.advance();
      while (this.pos < this.input.length && this.isDigit(this.input[this.pos])) {
        value += this.input[this.pos];
        this.advance();
      }
    }

    return this.createToken('NUMBER', value, start, this.pos);
  }

  private readWord(): Token {
    const start = this.pos;
    let value = '';

    while (this.pos < this.input.length && this.isWordChar(this.input[this.pos])) {
      value += this.input[this.pos];
      this.advance();
    }

    // 명령어인지 확인
    if (COMMANDS.has(value)) {
      return this.createToken('COMMAND', value, start, this.pos);
    }

    // 기호인지 확인
    if (value in SYMBOLS) {
      return this.createToken('SYMBOL', value, start, this.pos);
    }

    // 일반 텍스트
    return this.createToken('TEXT', value, start, this.pos);
  }

  private advance(): void {
    if (this.input[this.pos] === '\n') {
      this.line++;
      this.column = 1;
    } else {
      this.column++;
    }
    this.pos++;
  }

  private isWhitespace(char: string): boolean {
    return char === ' ' || char === '\t' || char === '\n' || char === '\r';
  }

  private isDigit(char: string): boolean {
    return char >= '0' && char <= '9';
  }

  private isWordChar(char: string): boolean {
    // 영문, 한글, 숫자만 (특수문자 ^, _, ~, `, #, & 등은 제외)
    // \w는 _를 포함하므로 직접 범위 지정
    return /[a-zA-Z0-9\u3131-\uD79D]/.test(char);
  }

  private createToken(type: TokenType, value: string, start: number, end: number): Token {
    return {
      type,
      value,
      position: {
        start,
        end,
        line: this.line,
        column: this.column - (end - start),
      },
    };
  }
}

// ============================================================================
// Utility Functions
// ============================================================================

export function tokenize(input: string): Token[] {
  const lexer = new Lexer(input);
  return lexer.tokenize();
}

export function isCommand(value: string): boolean {
  return COMMANDS.has(value);
}

export function isFunction(value: string): boolean {
  return FUNCTIONS.has(value);
}

export function isReservedWord(value: string): boolean {
  return RESERVED_WORDS.has(value);
}

export function getSymbolChar(name: string): string | undefined {
  return SYMBOLS[name];
}
