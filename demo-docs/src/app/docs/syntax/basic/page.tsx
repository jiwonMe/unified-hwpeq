import { MathDisplay } from "@/components/MathDisplay";

export default function BasicSyntaxPage() {
  return (
    <div className="max-w-4xl mx-auto px-8 py-12">
      <h1 className="text-4xl font-bold mb-6 text-gray-900 dark:text-white">
        Basic Syntax
      </h1>

      <p className="mb-8 text-gray-600 dark:text-gray-300">
        HWPEQ는 아래아한글(HWP)에서 사용하는 수식 표현 문법입니다.
        간단한 텍스트 기반 문법으로 복잡한 수식을 표현할 수 있습니다.
      </p>

      <h2 className="text-2xl font-semibold mb-4 mt-8 text-gray-800 dark:text-gray-100 border-b pb-2">
        텍스트와 숫자
      </h2>
      <p className="mb-4 text-gray-600 dark:text-gray-300">
        일반 텍스트와 숫자는 그대로 입력합니다:
      </p>
      <MathDisplay hwpeq="abc + 123" showSource />

      <h2 className="text-2xl font-semibold mb-4 mt-8 text-gray-800 dark:text-gray-100 border-b pb-2">
        그룹화 (Grouping)
      </h2>
      <p className="mb-4 text-gray-600 dark:text-gray-300">
        중괄호 <code>{"{}"}</code>를 사용하여 표현식을 그룹화합니다:
      </p>
      <MathDisplay hwpeq="{a+b}^2" showSource />
      <MathDisplay hwpeq="x_{i+1}" showSource />

      <h2 className="text-2xl font-semibold mb-4 mt-8 text-gray-800 dark:text-gray-100 border-b pb-2">
        공백
      </h2>
      <p className="mb-4 text-gray-600 dark:text-gray-300">
        <code>~</code>는 일반 공백, <code>`</code>는 작은 공백을 나타냅니다:
      </p>
      <MathDisplay hwpeq="a ~ b ~ c" showSource />
      <MathDisplay hwpeq="a`b`c" showSource />

      <h2 className="text-2xl font-semibold mb-4 mt-8 text-gray-800 dark:text-gray-100 border-b pb-2">
        연산자
      </h2>
      <p className="mb-4 text-gray-600 dark:text-gray-300">
        기본 연산자들은 그대로 사용할 수 있습니다:
      </p>
      <MathDisplay hwpeq="a + b - c * d / e" showSource />
      <MathDisplay hwpeq="a = b != c" showSource />
      <MathDisplay hwpeq="a < b <= c >= d > e" showSource />

      <h2 className="text-2xl font-semibold mb-4 mt-8 text-gray-800 dark:text-gray-100 border-b pb-2">
        특수 기호
      </h2>
      <p className="mb-4 text-gray-600 dark:text-gray-300">
        자주 사용되는 특수 기호들:
      </p>
      <div className="overflow-x-auto mb-4">
        <table className="min-w-full border-collapse border border-gray-300 dark:border-gray-600">
          <thead>
            <tr>
              <th className="border border-gray-300 dark:border-gray-600 px-4 py-2 bg-gray-100 dark:bg-gray-800">HWPEQ</th>
              <th className="border border-gray-300 dark:border-gray-600 px-4 py-2 bg-gray-100 dark:bg-gray-800">결과</th>
              <th className="border border-gray-300 dark:border-gray-600 px-4 py-2 bg-gray-100 dark:bg-gray-800">설명</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">times</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="a times b" /></td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2">곱셈</td>
            </tr>
            <tr>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">div</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="a div b" /></td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2">나눗셈</td>
            </tr>
            <tr>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">plusminus</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="a plusminus b" /></td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2">플러스마이너스</td>
            </tr>
            <tr>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">inf</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="inf" /></td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2">무한대</td>
            </tr>
            <tr>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">partial</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="partial" /></td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2">편미분</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2 className="text-2xl font-semibold mb-4 mt-8 text-gray-800 dark:text-gray-100 border-b pb-2">
        인용 문자열
      </h2>
      <p className="mb-4 text-gray-600 dark:text-gray-300">
        큰따옴표로 감싸면 문자열이 로만체로 표시됩니다:
      </p>
      <MathDisplay hwpeq={'"if" x > 0 "then" y = 1'} showSource />
    </div>
  );
}
