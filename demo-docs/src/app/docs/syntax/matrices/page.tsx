import { MathDisplay } from "@/components/MathDisplay";

export default function MatricesPage() {
  return (
    <div className="max-w-4xl mx-auto px-8 py-12">
      <h1 className="text-4xl font-bold mb-6 text-gray-900 dark:text-white">
        Matrices
      </h1>

      <p className="mb-8 text-gray-600 dark:text-gray-300">
        행렬은 <code>#</code>로 행을 구분하고 <code>&</code>로 열을 구분합니다.
      </p>

      <h2 className="text-2xl font-semibold mb-4 mt-8 text-gray-800 dark:text-gray-100 border-b pb-2">
        기본 행렬 (matrix)
      </h2>
      <p className="mb-4 text-gray-600 dark:text-gray-300">
        괄호 없는 기본 행렬:
      </p>
      <MathDisplay hwpeq="matrix{1 & 2 # 3 & 4}" showSource />
      <MathDisplay hwpeq="matrix{a & b & c # d & e & f # g & h & i}" showSource />

      <h2 className="text-2xl font-semibold mb-4 mt-8 text-gray-800 dark:text-gray-100 border-b pb-2">
        괄호 행렬
      </h2>

      <h3 className="text-xl font-medium mb-3 mt-6 text-gray-700 dark:text-gray-200">
        소괄호 행렬 (pmatrix)
      </h3>
      <MathDisplay hwpeq="pmatrix{1 & 2 # 3 & 4}" showSource />

      <h3 className="text-xl font-medium mb-3 mt-6 text-gray-700 dark:text-gray-200">
        대괄호 행렬 (bmatrix)
      </h3>
      <MathDisplay hwpeq="bmatrix{1 & 2 # 3 & 4}" showSource />

      <h3 className="text-xl font-medium mb-3 mt-6 text-gray-700 dark:text-gray-200">
        행렬식 (dmatrix)
      </h3>
      <MathDisplay hwpeq="dmatrix{a & b # c & d}" showSource />

      <h2 className="text-2xl font-semibold mb-4 mt-8 text-gray-800 dark:text-gray-100 border-b pb-2">
        케이스 (Cases)
      </h2>
      <p className="mb-4 text-gray-600 dark:text-gray-300">
        조건부 함수 정의에 사용:
      </p>
      <MathDisplay hwpeq={'f(x) = cases{1 & "if" x > 0 # 0 & "if" x = 0 # -1 & "if" x < 0}'} showSource />

      <h2 className="text-2xl font-semibold mb-4 mt-8 text-gray-800 dark:text-gray-100 border-b pb-2">
        파일 (Pile)
      </h2>
      <p className="mb-4 text-gray-600 dark:text-gray-300">
        수직으로 쌓기:
      </p>
      <MathDisplay hwpeq="pile{a # b # c}" showSource />
      <MathDisplay hwpeq="lpile{a # b # c}" showSource />
      <MathDisplay hwpeq="rpile{a # b # c}" showSource />

      <h2 className="text-2xl font-semibold mb-4 mt-8 text-gray-800 dark:text-gray-100 border-b pb-2">
        정렬 (eqalign)
      </h2>
      <p className="mb-4 text-gray-600 dark:text-gray-300">
        등호 기준 정렬:
      </p>
      <MathDisplay hwpeq="eqalign{x + y &= 5 # 2x - y &= 1}" showSource />

      <h2 className="text-2xl font-semibold mb-4 mt-8 text-gray-800 dark:text-gray-100 border-b pb-2">
        복합 예제
      </h2>
      <MathDisplay hwpeq="A = pmatrix{1 & 2 # 3 & 4}, B = pmatrix{5 & 6 # 7 & 8}" showSource />
      <MathDisplay hwpeq="det(A) = dmatrix{a & b # c & d} = ad - bc" showSource />
      <MathDisplay hwpeq={'|x| = cases{x & "if" x >= 0 # -x & "if" x < 0}'} showSource />
    </div>
  );
}
