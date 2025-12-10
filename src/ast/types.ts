/**
 * HWPEQ AST Node Types
 * 
 * unist (Universal Syntax Tree) 스펙을 따르며,
 * 아래아한글 수식 편집기의 문법을 표현합니다.
 */

import type { Position } from 'unist';

// ============================================================================
// Base Types
// ============================================================================

export interface HwpEqData {
  [key: string]: unknown;
}

export interface HwpEqNode {
  type: string;
  data?: HwpEqData;
  position?: Position;
}

export interface HwpEqParent extends HwpEqNode {
  children: HwpEqContent[];
}

export interface HwpEqLiteral extends HwpEqNode {
  value: string;
}

// ============================================================================
// Content Types (Union)
// ============================================================================

export type HwpEqContent =
  | Root
  | Text
  | Number
  | Group
  | Command
  | Fraction
  | Sqrt
  | Superscript
  | Subscript
  | LeftSuperscript
  | LeftSubscript
  | Integral
  | Sum
  | Product
  | Limit
  | Matrix
  | Cases
  | Pile
  | EqAlign
  | Accent
  | Symbol
  | Space
  | Newline
  | Alignment
  | Font
  | Scale
  | Color
  | Relation
  | Delimiter
  | Choose;

// ============================================================================
// Root Node
// ============================================================================

export interface Root extends HwpEqParent {
  type: 'root';
  children: HwpEqContent[];
}

// ============================================================================
// Literal Nodes
// ============================================================================

/** 일반 텍스트 (영문, 한글) */
export interface Text extends HwpEqLiteral {
  type: 'text';
  value: string;
  /** 원본이 따옴표로 묶인 긴 단어인지 */
  quoted?: boolean;
}

/** 숫자 */
export interface Number extends HwpEqLiteral {
  type: 'number';
  value: string;
}

/** 기호 (그리스 문자, 연산자 등) */
export interface Symbol extends HwpEqLiteral {
  type: 'symbol';
  value: string;
  /** 기호 카테고리 */
  category?: SymbolCategory;
}

export type SymbolCategory =
  | 'greek-upper'      // Alpha, Beta, Gamma...
  | 'greek-lower'      // alpha, beta, gamma...
  | 'greek-variant'    // vartheta, varpi...
  | 'operator'         // +, -, times, div...
  | 'relation'         // =, <, >, leq, geq...
  | 'set'              // in, subset, union...
  | 'logic'            // and, or, not, forall...
  | 'arrow'            // rarrow, larrow...
  | 'misc'             // inf, partial, prime...
  | 'punctuation';     // cdots, ldots...

// ============================================================================
// Grouping
// ============================================================================

/** 중괄호 그룹 {} */
export interface Group extends HwpEqParent {
  type: 'group';
  children: HwpEqContent[];
}

/** 큰 괄호 LEFT ... RIGHT */
export interface Delimiter extends HwpEqParent {
  type: 'delimiter';
  left: string;   // '(', '[', '{', '|', etc.
  right: string;  // ')', ']', '}', '|', etc.
  children: HwpEqContent[];
}

// ============================================================================
// Script (첨자)
// ============================================================================

/** 위 첨자 ^ 또는 SUP */
export interface Superscript extends HwpEqParent {
  type: 'superscript';
  base: HwpEqContent;
  superscript: HwpEqContent;
}

/** 아래 첨자 _ 또는 SUB */
export interface Subscript extends HwpEqParent {
  type: 'subscript';
  base: HwpEqContent;
  subscript: HwpEqContent;
}

/** 왼쪽 위 첨자 LSUP */
export interface LeftSuperscript extends HwpEqParent {
  type: 'leftSuperscript';
  base: HwpEqContent;
  superscript: HwpEqContent;
}

/** 왼쪽 아래 첨자 LSUB */
export interface LeftSubscript extends HwpEqParent {
  type: 'leftSubscript';
  base: HwpEqContent;
  subscript: HwpEqContent;
}

// ============================================================================
// Fraction (분수)
// ============================================================================

/** 분수 OVER, ATOP */
export interface Fraction extends HwpEqParent {
  type: 'fraction';
  numerator: HwpEqContent;
  denominator: HwpEqContent;
  /** true면 가로선 없음 (ATOP) */
  noLine?: boolean;
}

// ============================================================================
// Radical (근호)
// ============================================================================

/** 제곱근/거듭제곱근 SQRT */
export interface Sqrt extends HwpEqParent {
  type: 'sqrt';
  /** 루트 안의 내용 */
  radicand: HwpEqContent;
  /** n제곱근의 n (없으면 제곱근) */
  index?: HwpEqContent;
}

// ============================================================================
// Big Operators (적분, 총합 등)
// ============================================================================

/** 적분 INT, OINT, DINT, TINT 등 */
export interface Integral extends HwpEqParent {
  type: 'integral';
  variant: IntegralVariant;
  /** 하한 (from 또는 _) */
  lower?: HwpEqContent;
  /** 상한 (to 또는 ^) */
  upper?: HwpEqContent;
  /** 피적분 함수 */
  body?: HwpEqContent;
}

export type IntegralVariant = 
  | 'int'    // 단일 적분
  | 'oint'   // 선적분
  | 'dint'   // 이중 적분
  | 'tint'   // 삼중 적분
  | 'odint'  // 이중 선적분
  | 'otint'; // 삼중 선적분

/** 총합 SUM */
export interface Sum extends HwpEqParent {
  type: 'sum';
  lower?: HwpEqContent;
  upper?: HwpEqContent;
  body?: HwpEqContent;
}

/** 곱 PROD */
export interface Product extends HwpEqParent {
  type: 'product';
  lower?: HwpEqContent;
  upper?: HwpEqContent;
  body?: HwpEqContent;
}

/** 극한 lim, Lim */
export interface Limit extends HwpEqParent {
  type: 'limit';
  /** 대문자 Lim 여부 */
  uppercase: boolean;
  /** 극한 조건 (x -> 0 등) */
  condition?: HwpEqContent;
  body?: HwpEqContent;
}

// ============================================================================
// Matrix (행렬)
// ============================================================================

/** 행렬 MATRIX, PMATRIX, BMATRIX, DMATRIX */
export interface Matrix extends HwpEqParent {
  type: 'matrix';
  variant: MatrixVariant;
  rows: MatrixRow[];
  /** 열 단위 입력 방식인 경우 */
  columnMode?: boolean;
}

export type MatrixVariant =
  | 'matrix'   // 괄호 없음
  | 'pmatrix'  // 소괄호 ()
  | 'bmatrix'  // 대괄호 []
  | 'dmatrix'; // 세로줄 ||

export interface MatrixRow {
  cells: HwpEqContent[];
}

// ============================================================================
// Cases & Pile
// ============================================================================

/** 경우 나누기 CASES */
export interface Cases extends HwpEqParent {
  type: 'cases';
  rows: HwpEqContent[];
}

/** 세로 쌓기 PILE, LPILE, RPILE */
export interface Pile extends HwpEqParent {
  type: 'pile';
  alignment: 'center' | 'left' | 'right';
  rows: HwpEqContent[];
}

/** 칸 맞춤 EQALIGN */
export interface EqAlign extends HwpEqParent {
  type: 'eqalign';
  rows: HwpEqContent[];
}

// ============================================================================
// Combinatorics (조합)
// ============================================================================

/** 조합 CHOOSE, BINOM */
export interface Choose extends HwpEqParent {
  type: 'choose';
  n: HwpEqContent;
  r: HwpEqContent;
}

// ============================================================================
// Accents (글자 장식)
// ============================================================================

/** 글자 장식 hat, bar, vec, tilde 등 */
export interface Accent extends HwpEqParent {
  type: 'accent';
  accentType: AccentType;
  base: HwpEqContent;
}

export type AccentType =
  | 'hat'
  | 'check'
  | 'tilde'
  | 'acute'
  | 'grave'
  | 'dot'
  | 'ddot'
  | 'bar'
  | 'vec'
  | 'dyad'
  | 'under'
  | 'arch';

// ============================================================================
// Font & Style
// ============================================================================

/** 글꼴 변경 rm, it, bold */
export interface Font extends HwpEqParent {
  type: 'font';
  fontType: FontType;
  children: HwpEqContent[];
}

export type FontType = 'rm' | 'it' | 'bold';

/** 크기 조절 SCALE */
export interface Scale extends HwpEqParent {
  type: 'scale';
  /** 크기 비율 (%) */
  percentage: number;
  children: HwpEqContent[];
}

/** 색상 COLOR */
export interface Color extends HwpEqParent {
  type: 'color';
  r: number;
  g: number;
  b: number;
  children: HwpEqContent[];
}

// ============================================================================
// Relations (REL, BUILDREL)
// ============================================================================

/** 관계 표현 REL, BUILDREL */
export interface Relation extends HwpEqParent {
  type: 'relation';
  left: HwpEqContent;
  right: HwpEqContent;
  arrow: string;
  above?: HwpEqContent;
  below?: HwpEqContent;
}

// ============================================================================
// Spacing & Layout
// ============================================================================

/** 빈칸 ~ 또는 ` */
export interface Space extends HwpEqNode {
  type: 'space';
  /** 'normal' = ~, 'thin' = ` */
  variant: 'normal' | 'thin';
}

/** 줄 바꿈 # */
export interface Newline extends HwpEqNode {
  type: 'newline';
}

/** 칸 맞춤 & */
export interface Alignment extends HwpEqNode {
  type: 'alignment';
}

// ============================================================================
// Command (일반 명령어)
// ============================================================================

/** 일반 명령어 (파싱 중간 단계 또는 알 수 없는 명령어) */
export interface Command extends HwpEqParent {
  type: 'command';
  name: string;
  args: HwpEqContent[];
}

// ============================================================================
// Type Guards
// ============================================================================

export function isParent(node: HwpEqNode): node is HwpEqParent {
  return 'children' in node;
}

export function isLiteral(node: HwpEqNode): node is HwpEqLiteral {
  return 'value' in node;
}

export function isRoot(node: HwpEqNode): node is Root {
  return node.type === 'root';
}

export function isText(node: HwpEqNode): node is Text {
  return node.type === 'text';
}

export function isGroup(node: HwpEqNode): node is Group {
  return node.type === 'group';
}

export function isFraction(node: HwpEqNode): node is Fraction {
  return node.type === 'fraction';
}

export function isMatrix(node: HwpEqNode): node is Matrix {
  return node.type === 'matrix';
}

// ============================================================================
// Factory Functions
// ============================================================================

export function createRoot(children: HwpEqContent[] = []): Root {
  return { type: 'root', children };
}

export function createText(value: string, quoted = false): Text {
  return { type: 'text', value, quoted };
}

export function createNumber(value: string): Number {
  return { type: 'number', value };
}

export function createSymbol(value: string, category?: SymbolCategory): Symbol {
  return { type: 'symbol', value, category };
}

export function createGroup(children: HwpEqContent[] = []): Group {
  return { type: 'group', children };
}

export function createFraction(
  numerator: HwpEqContent,
  denominator: HwpEqContent,
  noLine = false
): Fraction {
  return {
    type: 'fraction',
    numerator,
    denominator,
    noLine,
    children: [numerator, denominator],
  };
}

export function createSqrt(radicand: HwpEqContent, index?: HwpEqContent): Sqrt {
  return {
    type: 'sqrt',
    radicand,
    index,
    children: index ? [index, radicand] : [radicand],
  };
}

export function createSuperscript(base: HwpEqContent, sup: HwpEqContent): Superscript {
  return {
    type: 'superscript',
    base,
    superscript: sup,
    children: [base, sup],
  };
}

export function createSubscript(base: HwpEqContent, sub: HwpEqContent): Subscript {
  return {
    type: 'subscript',
    base,
    subscript: sub,
    children: [base, sub],
  };
}

export function createSpace(variant: 'normal' | 'thin' = 'normal'): Space {
  return { type: 'space', variant };
}

export function createNewline(): Newline {
  return { type: 'newline' };
}

export function createAlignment(): Alignment {
  return { type: 'alignment' };
}
