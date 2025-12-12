import { MathDisplay } from "@/components/MathDisplay";

export default function OperatorsPage() {
  return (
    <div className="max-w-4xl mx-auto px-8 py-12">
      <h1 className="text-4xl font-bold mb-6 text-gray-900 dark:text-white">
        Big Operators
      </h1>

      <h2 className="text-2xl font-semibold mb-4 mt-8 text-gray-800 dark:text-gray-100 border-b pb-2">
        총합 (Summation)
      </h2>
      <p className="mb-4 text-gray-600 dark:text-gray-300">
        <code>sum</code> 명령어와 <code>from</code>, <code>to</code>를 사용합니다:
      </p>
      <MathDisplay hwpeq="sum a_i" showSource />
      <MathDisplay hwpeq="sum from{i=1} to{n} a_i" showSource />
      <MathDisplay hwpeq="sum from{i=1} to{n} i^2 = {n(n+1)(2n+1)} over 6" showSource />

      <h2 className="text-2xl font-semibold mb-4 mt-8 text-gray-800 dark:text-gray-100 border-b pb-2">
        곱 (Product)
      </h2>
      <p className="mb-4 text-gray-600 dark:text-gray-300">
        <code>prod</code> 명령어를 사용합니다:
      </p>
      <MathDisplay hwpeq="prod from{i=1} to{n} a_i" showSource />
      <MathDisplay hwpeq="n! = prod from{k=1} to{n} k" showSource />

      <h2 className="text-2xl font-semibold mb-4 mt-8 text-gray-800 dark:text-gray-100 border-b pb-2">
        적분 (Integral)
      </h2>
      <p className="mb-4 text-gray-600 dark:text-gray-300">
        다양한 적분 기호를 지원합니다:
      </p>
      <MathDisplay hwpeq="int f(x) dx" showSource />
      <MathDisplay hwpeq="int from{a} to{b} f(x) dx" showSource />
      <MathDisplay hwpeq="int from{0} to{inf} e^{-x} dx = 1" showSource />

      <h3 className="text-xl font-medium mb-3 mt-6 text-gray-700 dark:text-gray-200">
        적분 기호 종류
      </h3>
      <div className="overflow-x-auto mb-4">
        <table className="min-w-full border-collapse border border-gray-300 dark:border-gray-600">
          <thead>
            <tr>
              <th className="border border-gray-300 dark:border-gray-600 px-4 py-2 bg-gray-100 dark:bg-gray-800">명령어</th>
              <th className="border border-gray-300 dark:border-gray-600 px-4 py-2 bg-gray-100 dark:bg-gray-800">결과</th>
              <th className="border border-gray-300 dark:border-gray-600 px-4 py-2 bg-gray-100 dark:bg-gray-800">설명</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">int</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="int" /></td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2">단일 적분</td>
            </tr>
            <tr>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">dint</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="dint" /></td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2">이중 적분</td>
            </tr>
            <tr>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">tint</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="tint" /></td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2">삼중 적분</td>
            </tr>
            <tr>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">oint</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="oint" /></td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2">선적분 (순환)</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2 className="text-2xl font-semibold mb-4 mt-8 text-gray-800 dark:text-gray-100 border-b pb-2">
        극한 (Limit)
      </h2>
      <p className="mb-4 text-gray-600 dark:text-gray-300">
        <code>lim</code> 명령어를 사용합니다:
      </p>
      <MathDisplay hwpeq="lim from{x -> 0} {sin x} over x" showSource />
      <MathDisplay hwpeq="lim from{n -> inf} {1 + 1 over n}^n = e" showSource />

      <h2 className="text-2xl font-semibold mb-4 mt-8 text-gray-800 dark:text-gray-100 border-b pb-2">
        집합 연산
      </h2>
      <p className="mb-4 text-gray-600 dark:text-gray-300">
        합집합과 교집합 기호:
      </p>
      <MathDisplay hwpeq="UNION from{i=1} to{n} A_i" showSource />
      <MathDisplay hwpeq="INTER from{i=1} to{n} A_i" showSource />

      <h2 className="text-2xl font-semibold mb-4 mt-8 text-gray-800 dark:text-gray-100 border-b pb-2">
        복합 예제
      </h2>
      <MathDisplay hwpeq="lim from{n -> inf} sum from{k=1} to{n} {1 over k^2} = {pi^2} over 6" showSource />
      <MathDisplay hwpeq="dint from{D} f(x,y) dA = int from{a} to{b} int from{c} to{d} f(x,y) dy dx" showSource />
    </div>
  );
}
