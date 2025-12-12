import { MathDisplay } from "@/components/MathDisplay";

export default function AccentsPage() {
  return (
    <div className="max-w-4xl mx-auto px-8 py-12">
      <h1 className="text-4xl font-bold mb-6 text-gray-900 dark:text-white">
        Accents & Decorations
      </h1>

      <h2 className="text-2xl font-semibold mb-4 mt-8 text-gray-800 dark:text-gray-100 border-b pb-2">
        위쪽 장식 (Top Accents)
      </h2>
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
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">hat a</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="hat a" /></td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2">모자 (circumflex)</td>
            </tr>
            <tr>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">bar x</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="bar x" /></td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2">막대 (평균)</td>
            </tr>
            <tr>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">vec v</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="vec v" /></td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2">벡터</td>
            </tr>
            <tr>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">dot x</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="dot x" /></td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2">점 (시간 미분)</td>
            </tr>
            <tr>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">ddot x</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="ddot x" /></td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2">이중점 (가속도)</td>
            </tr>
            <tr>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">tilde n</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="tilde n" /></td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2">물결</td>
            </tr>
            <tr>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">check a</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="check a" /></td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2">체크</td>
            </tr>
            <tr>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">acute e</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="acute e" /></td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2">악센트</td>
            </tr>
            <tr>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">grave e</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="grave e" /></td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2">그레이브</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2 className="text-2xl font-semibold mb-4 mt-8 text-gray-800 dark:text-gray-100 border-b pb-2">
        아래쪽 장식 (Bottom Accents)
      </h2>
      <MathDisplay hwpeq="under x" showSource />

      <h2 className="text-2xl font-semibold mb-4 mt-8 text-gray-800 dark:text-gray-100 border-b pb-2">
        그룹 장식
      </h2>
      <p className="mb-4 text-gray-600 dark:text-gray-300">
        중괄호로 여러 문자를 묶어서 장식할 수 있습니다:
      </p>
      <MathDisplay hwpeq="hat{ABC}" showSource />
      <MathDisplay hwpeq="bar{x+y}" showSource />
      <MathDisplay hwpeq="vec{AB}" showSource />

      <h2 className="text-2xl font-semibold mb-4 mt-8 text-gray-800 dark:text-gray-100 border-b pb-2">
        글꼴 변경
      </h2>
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
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">rm{"{text}"}</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq='rm{text}' /></td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2">로만체 (정체)</td>
            </tr>
            <tr>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">it{"{text}"}</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq='it{text}' /></td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2">이탤릭체</td>
            </tr>
            <tr>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">bold{"{text}"}</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq='bold{text}' /></td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2">굵은체</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2 className="text-2xl font-semibold mb-4 mt-8 text-gray-800 dark:text-gray-100 border-b pb-2">
        크기 조절
      </h2>
      <p className="mb-4 text-gray-600 dark:text-gray-300">
        <code>scale</code> 명령어로 크기를 조절합니다:
      </p>
      <MathDisplay hwpeq="scale{200%}{big}" showSource />

      <h2 className="text-2xl font-semibold mb-4 mt-8 text-gray-800 dark:text-gray-100 border-b pb-2">
        사용 예제
      </h2>
      <MathDisplay hwpeq="bar x = {1 over n} sum from{i=1} to{n} x_i" showSource />
      <MathDisplay hwpeq="vec F = m vec a" showSource />
      <MathDisplay hwpeq="dot x = v, ddot x = a" showSource />
      <MathDisplay hwpeq="hat x cdot hat y = 0" showSource />
    </div>
  );
}
