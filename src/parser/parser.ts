/**
 * HWPEQ Parser
 * 
 * 토큰 스트림을 AST로 변환합니다.
 * 
 * 문법 우선순위 (높은 것부터):
 * 1. 그룹 {}, 따옴표 ""
 * 2. 첨자 ^, _
 * 3. 분수 over, atop
 * 4. 명령어 (sqrt, sum, int, matrix 등)
 */

import type {
  Root,
  HwpEqContent,
  Group,
  Sqrt,
  LeftSuperscript,
  LeftSubscript,
  Integral,
  IntegralVariant,
  Sum,
  Product,
  Limit,
  Matrix,
  MatrixVariant,
  MatrixRow,
  Cases,
  Pile,
  EqAlign,
  Accent,
  AccentType,
  Font,
  FontType,
  Scale,
  Color,
  Symbol,
  Delimiter,
  Choose,
} from '../ast/types.js';
import {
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
} from '../ast/types.js';
import type { Token, TokenType } from './lexer.js';
import { Lexer, SYMBOLS, isFunction, isReservedWord } from './lexer.js';

// ============================================================================
// Parser Error
// ============================================================================

export class ParseError extends Error {
  constructor(
    message: string,
    public token: Token,
    public position: { line: number; column: number }
  ) {
    super(`Parse error at line ${position.line}, column ${position.column}: ${message}`);
    this.name = 'ParseError';
  }
}

// ============================================================================
// Parser Options
// ============================================================================

export interface ParserOptions {
  /** 엄격 모드 (알 수 없는 명령어에서 에러 발생) */
  strict?: boolean;
  /** 위치 정보 포함 */
  includePositions?: boolean;
}

// ============================================================================
// Parser Class
// ============================================================================

export class Parser {
  private tokens: Token[] = [];
  private pos: number = 0;
  private options: ParserOptions;

  constructor(options: ParserOptions = {}) {
    this.options = {
      strict: false,
      includePositions: true,
      ...options,
    };
  }

  parse(input: string): Root {
    const lexer = new Lexer(input);
    this.tokens = lexer.tokenize();
    this.pos = 0;

    const children = this.parseExpressionList();
    return createRoot(children);
  }

  // ==========================================================================
  // Expression Parsing
  // ==========================================================================

  private parseExpressionList(): HwpEqContent[] {
    const nodes: HwpEqContent[] = [];

    while (!this.isAtEnd()) {
      // 공백은 항 구분용이므로 스킵
      if (this.check('WHITESPACE')) {
        this.advance();
        continue;
      }

      const node = this.parseExpression();
      if (node) {
        nodes.push(node);
      }
    }

    return nodes;
  }

  private parseExpression(): HwpEqContent | null {
    return this.parseFraction();
  }

  // ==========================================================================
  // Fraction (over, atop) - 가장 낮은 우선순위
  // ==========================================================================

  private parseFraction(): HwpEqContent | null {
    let left = this.parseScript();
    if (!left) return null;

    this.skipWhitespace();  // 중요: over/atop 명령어 확인 전 공백 건너뛰기
    
    while (this.checkCommand('over', 'OVER', 'atop', 'ATOP')) {
      const cmd = this.advance();
      const noLine = cmd.value.toLowerCase() === 'atop';
      
      this.skipWhitespace();
      const right = this.parseScript();
      
      if (!right) {
        throw this.error('Expected expression after ' + cmd.value);
      }

      left = createFraction(left, right, noLine);
      this.skipWhitespace();  // 다음 over/atop 확인을 위해
    }

    return left;
  }

  // ==========================================================================
  // Script (첨자) - ^, _, LSUP, LSUB
  // ==========================================================================

  private parseScript(): HwpEqContent | null {
    let base = this.parseUnary();
    if (!base) return null;

    // 오른쪽 첨자 - SUP/sub 명령어 확인을 위해 공백 먼저 건너뛰기
    this.skipWhitespace();
    while (this.check('CARET', 'UNDERSCORE') || this.checkCommand('sup', 'SUP', 'sub', 'SUB')) {
      const token = this.advance();
      this.skipWhitespace();
      
      const script = this.parseUnary();
      if (!script) {
        throw this.error('Expected expression after ' + token.value);
      }

      if (token.type === 'CARET' || token.value.toLowerCase() === 'sup') {
        base = createSuperscript(base, script);
      } else {
        base = createSubscript(base, script);
      }

      // 다음 첨자 확인을 위해 공백 건너뛰기
      this.skipWhitespace();
    }

    return base;
  }

  // ==========================================================================
  // Unary (단항 연산자, 명령어)
  // ==========================================================================

  private parseUnary(): HwpEqContent | null {
    this.skipWhitespace();

    // LEFT ... RIGHT 괄호
    if (this.checkCommand('left', 'LEFT')) {
      return this.parseDelimiter();
    }

    // 왼쪽 첨자
    if (this.checkCommand('lsup', 'LSUP', 'lsub', 'LSUB')) {
      return this.parseLeftScript();
    }

    // 제곱근
    if (this.checkCommand('sqrt', 'SQRT')) {
      return this.parseSqrt();
    }

    // 적분
    if (this.checkCommand('int', 'INT', 'oint', 'OINT', 'dint', 'DINT', 
                          'tint', 'TINT', 'odint', 'ODINT', 'otint', 'OTINT')) {
      return this.parseIntegral();
    }

    // 총합/곱
    if (this.checkCommand('sum', 'SUM')) {
      return this.parseSum();
    }
    if (this.checkCommand('prod', 'PROD')) {
      return this.parseProduct();
    }

    // 극한
    if (this.checkCommand('lim', 'Lim', 'LIM')) {
      return this.parseLimit();
    }

    // 행렬
    if (this.checkCommand('matrix', 'MATRIX', 'pmatrix', 'PMATRIX',
                          'bmatrix', 'BMATRIX', 'dmatrix', 'DMATRIX')) {
      return this.parseMatrix();
    }

    // 경우 나누기
    if (this.checkCommand('cases', 'CASES')) {
      return this.parseCases();
    }

    // 세로 쌓기
    if (this.checkCommand('pile', 'PILE', 'lpile', 'LPILE', 'rpile', 'RPILE')) {
      return this.parsePile();
    }

    // 칸 맞춤
    if (this.checkCommand('eqalign', 'EQALIGN')) {
      return this.parseEqAlign();
    }

    // 조합
    if (this.checkCommand('choose', 'CHOOSE', 'binom', 'BINOM')) {
      return this.parseChoose();
    }

    // 글자 장식
    if (this.checkAccent()) {
      return this.parseAccent();
    }

    // 글꼴
    if (this.checkCommand('rm', 'RM', 'it', 'IT', 'bold', 'BOLD')) {
      return this.parseFont();
    }

    // 크기 조절
    if (this.checkCommand('scale', 'SCALE')) {
      return this.parseScale();
    }

    // 색상
    if (this.checkCommand('color', 'COLOR')) {
      return this.parseColor();
    }

    // NOT (부정)
    if (this.checkCommand('not', 'NOT')) {
      return this.parseNot();
    }

    // TIMES
    if (this.checkCommand('times', 'TIMES')) {
      this.advance();
      return createSymbol('×', 'operator');
    }

    // BIGG
    if (this.checkCommand('bigg', 'BIGG', 'biggl', 'BIGGL', 'biggr', 'BIGGR')) {
      return this.parseBigg();
    }

    return this.parsePrimary();
  }

  // ==========================================================================
  // Primary (기본 요소)
  // ==========================================================================

  private parsePrimary(): HwpEqContent | null {
    this.skipWhitespace();

    // 끝이거나 닫는 괄호면 null
    if (this.isAtEnd() || this.check('RBRACE', 'EOF')) {
      return null;
    }

    const token = this.current();

    // 그룹 {}
    if (token.type === 'LBRACE') {
      return this.parseGroup();
    }

    // 특수 문자
    if (token.type === 'TILDE') {
      this.advance();
      return createSpace('normal');
    }

    if (token.type === 'BACKTICK') {
      this.advance();
      return createSpace('thin');
    }

    if (token.type === 'HASH') {
      this.advance();
      return createNewline();
    }

    if (token.type === 'AMPERSAND') {
      this.advance();
      return createAlignment();
    }

    // 따옴표로 묶인 문자열
    if (token.type === 'QUOTED') {
      this.advance();
      return createText(token.value, true);
    }

    // 숫자
    if (token.type === 'NUMBER') {
      this.advance();
      return createNumber(token.value);
    }

    // 기호
    if (token.type === 'SYMBOL') {
      this.advance();
      const char = SYMBOLS[token.value] || token.value;
      return createSymbol(char, this.getSymbolCategory(token.value));
    }

    // 텍스트
    if (token.type === 'TEXT') {
      this.advance();
      // 함수나 예약어는 로만체로 표시
      const isFunc = isFunction(token.value);
      const isReserved = isReservedWord(token.value);
      const text = createText(token.value);
      if (isFunc || isReserved) {
        text.data = { ...text.data, roman: true };
      }
      return text;
    }

    // 연산자/기호 문자들
    if (token.type === 'PLUS' || token.type === 'MINUS' || 
        token.type === 'EQUALS' || token.type === 'LT' || 
        token.type === 'GT' || token.type === 'STAR' ||
        token.type === 'SLASH' || token.type === 'PIPE' ||
        token.type === 'COMMA' || token.type === 'SEMICOLON' ||
        token.type === 'COLON' || token.type === 'DOT' ||
        token.type === 'EXCLAIM' || token.type === 'QUESTION') {
      this.advance();
      return createSymbol(token.value, 'operator');
    }

    // 괄호
    if (token.type === 'LPAREN' || token.type === 'RPAREN' ||
        token.type === 'LBRACKET' || token.type === 'RBRACKET') {
      this.advance();
      return createSymbol(token.value, 'punctuation');
    }

    // 알 수 없는 명령어
    if (token.type === 'COMMAND') {
      if (this.options.strict) {
        throw this.error(`Unknown command: ${token.value}`);
      }
      this.advance();
      return createText(token.value);
    }

    // 기타
    this.advance();
    return createText(token.value);
  }

  // ==========================================================================
  // Group {}
  // ==========================================================================

  private parseGroup(): Group {
    this.expect('LBRACE');
    const children: HwpEqContent[] = [];

    while (!this.check('RBRACE') && !this.isAtEnd()) {
      if (this.check('WHITESPACE')) {
        this.advance();
        continue;
      }
      const node = this.parseExpression();
      if (node) {
        children.push(node);
      }
    }

    this.expect('RBRACE');
    return createGroup(children);
  }

  // ==========================================================================
  // LEFT ... RIGHT Delimiter
  // ==========================================================================

  private parseDelimiter(): Delimiter {
    this.advance(); // LEFT
    this.skipWhitespace();
    
    const leftToken = this.advance();
    const left = leftToken.value;
    
    const children: HwpEqContent[] = [];

    while (!this.checkCommand('right', 'RIGHT') && !this.isAtEnd()) {
      if (this.check('WHITESPACE')) {
        this.advance();
        continue;
      }
      const node = this.parseExpression();
      if (node) {
        children.push(node);
      }
    }

    this.expectCommand('right', 'RIGHT');
    this.skipWhitespace();
    const rightToken = this.advance();
    const right = rightToken.value;

    return {
      type: 'delimiter',
      left,
      right,
      children,
    };
  }

  // ==========================================================================
  // Left Script (LSUP, LSUB)
  // ==========================================================================

  private parseLeftScript(): LeftSuperscript | LeftSubscript {
    const cmd = this.advance();
    const isSup = cmd.value.toLowerCase() === 'lsup';
    
    this.skipWhitespace();
    const script = this.parseUnary();
    if (!script) {
      throw this.error('Expected script after ' + cmd.value);
    }

    this.skipWhitespace();
    const base = this.parseUnary();
    if (!base) {
      throw this.error('Expected base after script');
    }

    if (isSup) {
      return {
        type: 'leftSuperscript',
        base,
        superscript: script,
        children: [script, base],
      };
    } else {
      return {
        type: 'leftSubscript',
        base,
        subscript: script,
        children: [script, base],
      };
    }
  }

  // ==========================================================================
  // Sqrt
  // ==========================================================================

  private parseSqrt(): Sqrt {
    this.advance(); // sqrt
    this.skipWhitespace();

    const radicand = this.parseUnary();
    if (!radicand) {
      throw this.error('Expected expression after sqrt');
    }

    return createSqrt(radicand);
  }

  // ==========================================================================
  // Integral
  // ==========================================================================

  private parseIntegral(): Integral {
    const cmd = this.advance();
    const variant = cmd.value.toLowerCase() as IntegralVariant;

    let lower: HwpEqContent | undefined;
    let upper: HwpEqContent | undefined;

    this.skipWhitespace();

    // from ... to 또는 _ ... ^
    if (this.checkCommand('from', 'FROM') || this.check('UNDERSCORE')) {
      if (this.checkCommand('from', 'FROM')) {
        this.advance();
      } else {
        this.advance(); // _
      }
      this.skipWhitespace();
      lower = this.parseUnary() || undefined;
    }

    this.skipWhitespace();

    if (this.checkCommand('to', 'TO') || this.check('CARET')) {
      if (this.checkCommand('to', 'TO')) {
        this.advance();
      } else {
        this.advance(); // ^
      }
      this.skipWhitespace();
      upper = this.parseUnary() || undefined;
    }

    return {
      type: 'integral',
      variant,
      lower,
      upper,
      children: [lower, upper].filter((x): x is HwpEqContent => x !== undefined),
    };
  }

  // ==========================================================================
  // Sum
  // ==========================================================================

  private parseSum(): Sum {
    this.advance(); // sum
    
    let lower: HwpEqContent | undefined;
    let upper: HwpEqContent | undefined;

    this.skipWhitespace();

    if (this.check('UNDERSCORE') || this.checkCommand('from', 'FROM')) {
      this.advance();
      this.skipWhitespace();
      lower = this.parseUnary() || undefined;
    }

    this.skipWhitespace();

    if (this.check('CARET') || this.checkCommand('to', 'TO')) {
      this.advance();
      this.skipWhitespace();
      upper = this.parseUnary() || undefined;
    }

    return {
      type: 'sum',
      lower,
      upper,
      children: [lower, upper].filter((x): x is HwpEqContent => x !== undefined),
    };
  }

  // ==========================================================================
  // Product
  // ==========================================================================

  private parseProduct(): Product {
    this.advance(); // prod
    
    let lower: HwpEqContent | undefined;
    let upper: HwpEqContent | undefined;

    this.skipWhitespace();

    if (this.check('UNDERSCORE') || this.checkCommand('from', 'FROM')) {
      this.advance();
      this.skipWhitespace();
      lower = this.parseUnary() || undefined;
    }

    this.skipWhitespace();

    if (this.check('CARET') || this.checkCommand('to', 'TO')) {
      this.advance();
      this.skipWhitespace();
      upper = this.parseUnary() || undefined;
    }

    return {
      type: 'product',
      lower,
      upper,
      children: [lower, upper].filter((x): x is HwpEqContent => x !== undefined),
    };
  }

  // ==========================================================================
  // Limit
  // ==========================================================================

  private parseLimit(): Limit {
    const cmd = this.advance();
    const uppercase = cmd.value === 'Lim' || cmd.value === 'LIM';

    let condition: HwpEqContent | undefined;

    this.skipWhitespace();

    if (this.check('UNDERSCORE')) {
      this.advance();
      this.skipWhitespace();
      condition = this.parseUnary() || undefined;
    }

    return {
      type: 'limit',
      uppercase,
      condition,
      children: condition ? [condition] : [],
    };
  }

  // ==========================================================================
  // Matrix
  // ==========================================================================

  private parseMatrix(): Matrix {
    const cmd = this.advance();
    const variant = cmd.value.toLowerCase() as MatrixVariant;

    this.skipWhitespace();
    this.expect('LBRACE');

    const rows: MatrixRow[] = [];
    let currentRow: HwpEqContent[] = [];

    while (!this.check('RBRACE') && !this.isAtEnd()) {
      if (this.check('WHITESPACE')) {
        this.advance();
        continue;
      }

      // # 은 행 구분
      if (this.check('HASH')) {
        this.advance();
        rows.push({ cells: currentRow });
        currentRow = [];
        continue;
      }

      // & 는 열 구분
      if (this.check('AMPERSAND')) {
        this.advance();
        continue;
      }

      const node = this.parseExpression();
      if (node) {
        currentRow.push(node);
      }
    }

    if (currentRow.length > 0) {
      rows.push({ cells: currentRow });
    }

    this.expect('RBRACE');

    return {
      type: 'matrix',
      variant,
      rows,
      children: rows.flatMap(r => r.cells),
    };
  }

  // ==========================================================================
  // Cases
  // ==========================================================================

  private parseCases(): Cases {
    this.advance(); // cases
    this.skipWhitespace();
    this.expect('LBRACE');

    const rows: HwpEqContent[] = [];
    let currentRow: HwpEqContent[] = [];

    while (!this.check('RBRACE') && !this.isAtEnd()) {
      if (this.check('WHITESPACE')) {
        this.advance();
        continue;
      }

      if (this.check('HASH')) {
        this.advance();
        if (currentRow.length > 0) {
          rows.push(currentRow.length === 1 ? currentRow[0] : createGroup(currentRow));
        }
        currentRow = [];
        continue;
      }

      const node = this.parseExpression();
      if (node) {
        currentRow.push(node);
      }
    }

    if (currentRow.length > 0) {
      rows.push(currentRow.length === 1 ? currentRow[0] : createGroup(currentRow));
    }

    this.expect('RBRACE');

    return {
      type: 'cases',
      rows,
      children: rows,
    };
  }

  // ==========================================================================
  // Pile
  // ==========================================================================

  private parsePile(): Pile {
    const cmd = this.advance();
    const cmdLower = cmd.value.toLowerCase();
    const alignment = cmdLower === 'lpile' ? 'left' 
                    : cmdLower === 'rpile' ? 'right' 
                    : 'center';

    this.skipWhitespace();
    this.expect('LBRACE');

    const rows: HwpEqContent[] = [];
    let currentRow: HwpEqContent[] = [];

    while (!this.check('RBRACE') && !this.isAtEnd()) {
      if (this.check('WHITESPACE')) {
        this.advance();
        continue;
      }

      if (this.check('HASH')) {
        this.advance();
        if (currentRow.length > 0) {
          rows.push(currentRow.length === 1 ? currentRow[0] : createGroup(currentRow));
        }
        currentRow = [];
        continue;
      }

      const node = this.parseExpression();
      if (node) {
        currentRow.push(node);
      }
    }

    if (currentRow.length > 0) {
      rows.push(currentRow.length === 1 ? currentRow[0] : createGroup(currentRow));
    }

    this.expect('RBRACE');

    return {
      type: 'pile',
      alignment,
      rows,
      children: rows,
    };
  }

  // ==========================================================================
  // EqAlign
  // ==========================================================================

  private parseEqAlign(): EqAlign {
    this.advance(); // eqalign
    this.skipWhitespace();
    this.expect('LBRACE');

    const rows: HwpEqContent[] = [];
    let currentRow: HwpEqContent[] = [];

    while (!this.check('RBRACE') && !this.isAtEnd()) {
      if (this.check('WHITESPACE')) {
        this.advance();
        continue;
      }

      if (this.check('HASH')) {
        this.advance();
        if (currentRow.length > 0) {
          rows.push(currentRow.length === 1 ? currentRow[0] : createGroup(currentRow));
        }
        currentRow = [];
        continue;
      }

      const node = this.parseExpression();
      if (node) {
        currentRow.push(node);
      }
    }

    if (currentRow.length > 0) {
      rows.push(currentRow.length === 1 ? currentRow[0] : createGroup(currentRow));
    }

    this.expect('RBRACE');

    return {
      type: 'eqalign',
      rows,
      children: rows,
    };
  }

  // ==========================================================================
  // Choose / Binom
  // ==========================================================================

  private parseChoose(): Choose {
    const cmd = this.advance();
    const isBinom = cmd.value.toLowerCase() === 'binom';

    this.skipWhitespace();

    let n: HwpEqContent;
    let r: HwpEqContent;

    if (isBinom) {
      // BINOM n r
      n = this.parseUnary()!;
      this.skipWhitespace();
      r = this.parseUnary()!;
    } else {
      // n CHOOSE r - 이미 n은 읽혔으므로 이전 노드를 사용해야 함
      // 여기서는 간단히 다음 두 항을 읽음
      n = this.parseUnary()!;
      this.skipWhitespace();
      r = this.parseUnary()!;
    }

    return {
      type: 'choose',
      n,
      r,
      children: [n, r],
    };
  }

  // ==========================================================================
  // Accent
  // ==========================================================================

  private checkAccent(): boolean {
    return this.checkCommand(
      'hat', 'HAT', 'check', 'CHECK', 'tilde', 'TILDE',
      'acute', 'ACUTE', 'grave', 'GRAVE',
      'dot', 'DOT', 'ddot', 'DDOT',
      'bar', 'BAR', 'vec', 'VEC', 'dyad', 'DYAD',
      'under', 'UNDER', 'arch', 'ARCH'
    );
  }

  private parseAccent(): Accent {
    const cmd = this.advance();
    const accentType = cmd.value.toLowerCase() as AccentType;

    this.skipWhitespace();
    const base = this.parseUnary();
    if (!base) {
      throw this.error('Expected expression after ' + cmd.value);
    }

    return {
      type: 'accent',
      accentType,
      base,
      children: [base],
    };
  }

  // ==========================================================================
  // Font
  // ==========================================================================

  private parseFont(): Font {
    const cmd = this.advance();
    const fontType = cmd.value.toLowerCase() as FontType;

    this.skipWhitespace();
    const children: HwpEqContent[] = [];
    
    // 다음 항 하나만 영향
    const node = this.parseUnary();
    if (node) {
      children.push(node);
    }

    return {
      type: 'font',
      fontType,
      children,
    };
  }

  // ==========================================================================
  // Scale
  // ==========================================================================

  private parseScale(): Scale {
    this.advance(); // scale
    this.skipWhitespace();

    // 퍼센트 값
    const percentToken = this.expect('NUMBER');
    const percentage = parseInt(percentToken.value, 10);

    this.skipWhitespace();
    const content = this.parseUnary();
    const children = content ? [content] : [];

    return {
      type: 'scale',
      percentage,
      children,
    };
  }

  // ==========================================================================
  // Color
  // ==========================================================================

  private parseColor(): Color {
    this.advance(); // color
    this.skipWhitespace();

    // {R,G,B}
    this.expect('LBRACE');
    const rToken = this.expect('NUMBER');
    this.expect('COMMA');
    const gToken = this.expect('NUMBER');
    this.expect('COMMA');
    const bToken = this.expect('NUMBER');
    this.expect('RBRACE');

    this.skipWhitespace();

    // 내용
    const content = this.parseUnary();
    const children = content ? [content] : [];

    return {
      type: 'color',
      r: parseInt(rToken.value, 10),
      g: parseInt(gToken.value, 10),
      b: parseInt(bToken.value, 10),
      children,
    };
  }

  // ==========================================================================
  // NOT (부정)
  // ==========================================================================

  private parseNot(): HwpEqContent {
    this.advance(); // not
    this.skipWhitespace();

    const base = this.parseUnary();
    if (!base) {
      throw this.error('Expected expression after not');
    }

    // NOT은 base에 사선을 그어 부정을 표시
    return {
      type: 'accent',
      accentType: 'bar' as AccentType, // 임시로 bar 사용, 실제로는 별도 처리 필요
      base,
      children: [base],
      data: { not: true },
    } as Accent;
  }

  // ==========================================================================
  // BIGG
  // ==========================================================================

  private parseBigg(): HwpEqContent {
    this.advance(); // bigg
    this.skipWhitespace();

    const next = this.parseUnary();
    if (!next) {
      throw this.error('Expected expression after bigg');
    }

    // BIGG는 뒤따르는 기호의 크기를 확대
    if (next.type === 'symbol') {
      next.data = { ...next.data, big: true };
    }

    return next;
  }

  // ==========================================================================
  // Helper Methods
  // ==========================================================================

  private current(): Token {
    return this.tokens[this.pos];
  }

  private isAtEnd(): boolean {
    return this.current().type === 'EOF';
  }

  private check(...types: TokenType[]): boolean {
    if (this.isAtEnd()) return false;
    return types.includes(this.current().type);
  }

  private checkCommand(...commands: string[]): boolean {
    if (this.isAtEnd()) return false;
    const token = this.current();
    return token.type === 'COMMAND' && commands.includes(token.value);
  }

  private advance(): Token {
    if (!this.isAtEnd()) {
      this.pos++;
    }
    return this.tokens[this.pos - 1];
  }

  private expect(type: TokenType): Token {
    if (this.check(type)) {
      return this.advance();
    }
    throw this.error(`Expected ${type}, got ${this.current().type}`);
  }

  private expectCommand(...commands: string[]): Token {
    if (this.checkCommand(...commands)) {
      return this.advance();
    }
    throw this.error(`Expected one of [${commands.join(', ')}], got ${this.current().value}`);
  }

  private skipWhitespace(): void {
    while (this.check('WHITESPACE')) {
      this.advance();
    }
  }

  private error(message: string): ParseError {
    const token = this.current();
    return new ParseError(message, token, {
      line: token.position.line,
      column: token.position.column,
    });
  }

  private getSymbolCategory(name: string): Symbol['category'] {
    // 간단한 카테고리 분류
    if (/^[A-Z][a-z]+$/.test(name) && name.length <= 7) {
      return 'greek-upper';
    }
    if (/^[a-z]+$/.test(name) && name.length <= 7) {
      return 'greek-lower';
    }
    if (name.includes('arrow') || name.includes('ARROW')) {
      return 'arrow';
    }
    if (['UNION', 'INTER', 'SUBSET', 'SUPSET', 'IN', 'OWNS'].some(s => name.includes(s))) {
      return 'set';
    }
    return 'misc';
  }
}

// ============================================================================
// Convenience Function
// ============================================================================

export function parse(input: string, options?: ParserOptions): Root {
  const parser = new Parser(options);
  return parser.parse(input);
}
