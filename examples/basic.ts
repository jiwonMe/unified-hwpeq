/**
 * unified-hwpeq 기본 사용 예제
 */

import { unified } from 'unified';
import { 
  hwpeqParse, 
  hwpeqStringify, 
  hwpeqToLatex,
  parse,
  toLatex,
  stringify,
  inspect,
  visit,
  findAll,
} from '../src/index.js';

// ============================================================================
// 1. unified 플러그인 방식
// ============================================================================

console.log('=== unified 플러그인 방식 ===\n');

// HWPEQ → AST
const processor = unified().use(hwpeqParse);
const ast = processor.parse('1 over 2 + sqrt{x^2 + 1}');
console.log('AST:', JSON.stringify(ast, null, 2).slice(0, 500) + '...\n');

// HWPEQ → LaTeX
const latexProcessor = unified()
  .use(hwpeqParse)
  .use(hwpeqToLatex);

const latex = latexProcessor.processSync('1 over 2 + sqrt{x^2 + 1}').toString();
console.log('LaTeX:', latex, '\n');

// HWPEQ → HWPEQ (roundtrip)
const hwpeqProcessor = unified()
  .use(hwpeqParse)
  .use(hwpeqStringify);

const roundtrip = hwpeqProcessor.processSync('a over b').toString();
console.log('Roundtrip:', roundtrip, '\n');

// ============================================================================
// 2. 직접 함수 호출 방식
// ============================================================================

console.log('=== 직접 함수 호출 ===\n');

// 다양한 수식 파싱
const examples = [
  '1 over 2',                           // 분수
  'sqrt{x^2 + y^2}',                    // 제곱근
  'sum_{i=1}^n a_i',                    // 시그마
  'int_0^inf e^{-x^2} dx',              // 적분
  'lim_{x->0} {sin x} over x',          // 극한
  'bmatrix{1 & 2 # 3 & 4}',             // 행렬
  'hat x + bar y + vec z',              // 악센트
  '{-b plusminus sqrt{b^2 - 4ac}} over {2a}', // 근의 공식
];

for (const hwpeq of examples) {
  const ast = parse(hwpeq);
  const latexStr = toLatex(ast);
  console.log(`HWPEQ: ${hwpeq}`);
  console.log(`LaTeX: ${latexStr}`);
  console.log('');
}

// ============================================================================
// 3. AST 탐색
// ============================================================================

console.log('=== AST 탐색 ===\n');

const complexAst = parse('{a over b} + {c over d} + sqrt{e over f}');

// 모든 분수 찾기
const fractions = findAll(complexAst, 'fraction');
console.log(`분수 개수: ${fractions.length}`);

// AST 순회
console.log('\n노드 타입 목록:');
visit(complexAst, (node) => {
  console.log(`  - ${node.type}`);
});

// ============================================================================
// 4. AST 시각화
// ============================================================================

console.log('\n=== AST 시각화 ===\n');

const simpleAst = parse('a over b');
console.log(inspect(simpleAst));

// ============================================================================
// 5. 한글 수식
// ============================================================================

console.log('=== 한글 수식 ===\n');

const koreanExamples = [
  '삼각형~넓이 = {1 over 2} times 밑변 times 높이',
  '평균 = {sum_{i=1}^n x_i} over n',
  '피타고라스~정리: a^2 + b^2 = c^2',
];

for (const hwpeq of koreanExamples) {
  console.log(`HWPEQ: ${hwpeq}`);
  console.log(`LaTeX: ${toLatex(parse(hwpeq))}`);
  console.log('');
}

console.log('✅ 모든 예제 완료!');
