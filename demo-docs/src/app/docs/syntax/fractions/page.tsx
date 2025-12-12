import { MathDisplay } from "@/components/MathDisplay";

export default function FractionsPage() {
  return (
    <div className="max-w-4xl mx-auto px-8 py-12">
      <h1 className="text-4xl font-bold mb-6 text-gray-900 dark:text-white">
        Fractions & Roots
      </h1>

      <h2 className="text-2xl font-semibold mb-4 mt-8 text-gray-800 dark:text-gray-100 border-b pb-2">
        분수 (Fraction)
      </h2>
      <p className="mb-4 text-gray-600 dark:text-gray-300">
        <code>over</code> 키워드를 사용하여 분수를 표현합니다:
      </p>
      <MathDisplay hwpeq="a over b" showSource />
      <MathDisplay hwpeq="{x+1} over {x-1}" showSource />
      <MathDisplay hwpeq="{a over b} over {c over d}" showSource />

      <h3 className="text-xl font-medium mb-3 mt-6 text-gray-700 dark:text-gray-200">
        선 없는 분수 (atop)
      </h3>
      <p className="mb-4 text-gray-600 dark:text-gray-300">
        <code>atop</code>을 사용하면 분수선 없이 위아래로 배치합니다:
      </p>
      <MathDisplay hwpeq="n atop k" showSource />

      <h2 className="text-2xl font-semibold mb-4 mt-8 text-gray-800 dark:text-gray-100 border-b pb-2">
        제곱근 (Square Root)
      </h2>
      <p className="mb-4 text-gray-600 dark:text-gray-300">
        <code>sqrt</code> 명령어를 사용합니다:
      </p>
      <MathDisplay hwpeq="sqrt{2}" showSource />
      <MathDisplay hwpeq="sqrt{x^2 + y^2}" showSource />
      <MathDisplay hwpeq="sqrt{a + sqrt{b}}" showSource />

      <h3 className="text-xl font-medium mb-3 mt-6 text-gray-700 dark:text-gray-200">
        n제곱근
      </h3>
      <p className="mb-4 text-gray-600 dark:text-gray-300">
        n제곱근은 왼쪽 위첨자를 사용합니다:
      </p>
      <MathDisplay hwpeq="^3 sqrt{8}" showSource />
      <MathDisplay hwpeq="^n sqrt{a}" showSource />

      <h2 className="text-2xl font-semibold mb-4 mt-8 text-gray-800 dark:text-gray-100 border-b pb-2">
        조합 (Choose / Binomial)
      </h2>
      <p className="mb-4 text-gray-600 dark:text-gray-300">
        <code>choose</code> 명령어를 사용합니다:
      </p>
      <MathDisplay hwpeq="n choose k" showSource />
      <MathDisplay hwpeq="{n+1} choose {k+1}" showSource />

      <h2 className="text-2xl font-semibold mb-4 mt-8 text-gray-800 dark:text-gray-100 border-b pb-2">
        복합 예제
      </h2>
      <MathDisplay hwpeq="x = {-b plusminus sqrt{b^2 - 4ac}} over {2a}" showSource />
      <MathDisplay hwpeq="{d over dx} sqrt{x} = 1 over {2 sqrt{x}}" showSource />
    </div>
  );
}
