# CLAUDE.md

## 프로젝트 개요

**unified-hwpeq**는 아래아한글(HWP)의 수식 표현 문법인 HWPEQ를 파싱하고 변환하는 unified.js 플러그인입니다.

### 핵심 기능
- HWPEQ 문자열 → AST 파싱
- AST → HWPEQ 문자열 변환 (stringify)
- AST → LaTeX 변환 (toLatex)
- LaTeX → AST 변환 (fromLatex)

## 프로젝트 구조

```
src/
├── index.ts          # 메인 진입점, 모든 export
├── ast/
│   ├── index.ts      # AST 타입 re-export
│   └── types.ts      # AST 노드 타입 정의 (Root, Text, Fraction, etc.)
├── parser/
│   ├── index.ts      # 파서 모듈 export
│   ├── lexer.ts      # 토크나이저 (HWPEQ → Token[])
│   └── parser.ts     # 파서 (Token[] → AST)
├── plugins/
│   ├── index.ts      # unified 플러그인 export
│   ├── parse.ts      # hwpeqParse 플러그인
│   ├── stringify.ts  # hwpeqStringify 플러그인
│   ├── toLatex.ts    # hwpeqToLatex 플러그인
│   └── fromLatex.ts  # fromLatex 변환 함수
└── utils/
    ├── index.ts      # 유틸리티 함수 export
    └── visit.ts      # AST 순회 유틸리티 (visit, find, map, etc.)
```

## 개발 명령어

```bash
npm run build      # TypeScript 빌드 (tsc)
npm run dev        # watch 모드로 빌드
npm test           # vitest 실행
npm run test:run   # vitest 단일 실행
npm run lint       # ESLint 실행
```

## 주요 AST 노드 타입

- `Root`: 루트 노드
- `Text`, `Number`, `Symbol`: 리터럴 노드
- `Group`: 중괄호 그룹 `{}`
- `Fraction`: 분수 (`over`, `atop`)
- `Sqrt`: 제곱근
- `Superscript`, `Subscript`: 첨자
- `Integral`, `Sum`, `Product`, `Limit`: 큰 연산자
- `Matrix`, `Cases`, `Pile`: 행렬/케이스
- `Accent`: 글자 장식 (hat, bar, vec 등)
- `Delimiter`: 큰 괄호 (LEFT...RIGHT)

## HWPEQ 문법 핵심

| 문법 | 설명 | 예시 |
|------|------|------|
| `over` | 분수 | `a over b` → a/b |
| `sqrt` | 제곱근 | `sqrt{x}` → √x |
| `^`, `_` | 첨자 | `x^2`, `x_i` |
| `{}` | 그룹화 | `{a+b}^2` |
| `~`, `` ` `` | 공백 | 일반/작은 공백 |
| `#` | 줄바꿈 | 행렬 행 구분 |
| `&` | 정렬점 | 행렬 열 구분 |

## 코드 컨벤션

- ESM 모듈 시스템 사용 (`"type": "module"`)
- 내부 import 시 `.js` 확장자 명시
- unist 스펙 기반 AST 구조
- TypeScript strict 모드
