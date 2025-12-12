import { MathDisplay } from "@/components/MathDisplay";

export default function GreekPage() {
  return (
    <div className="max-w-4xl mx-auto px-8 py-12">
      <h1 className="text-4xl font-bold mb-6 text-gray-900 dark:text-white">
        Greek Letters
      </h1>

      <p className="mb-8 text-gray-600 dark:text-gray-300">
        그리스 문자는 이름을 그대로 입력합니다. 소문자는 소문자로, 대문자는 첫 글자를 대문자로 입력합니다.
      </p>

      <h2 className="text-2xl font-semibold mb-4 mt-8 text-gray-800 dark:text-gray-100 border-b pb-2">
        소문자 (Lowercase)
      </h2>
      <div className="overflow-x-auto mb-4">
        <table className="min-w-full border-collapse border border-gray-300 dark:border-gray-600">
          <thead>
            <tr>
              <th className="border border-gray-300 dark:border-gray-600 px-4 py-2 bg-gray-100 dark:bg-gray-800">HWPEQ</th>
              <th className="border border-gray-300 dark:border-gray-600 px-4 py-2 bg-gray-100 dark:bg-gray-800">결과</th>
              <th className="border border-gray-300 dark:border-gray-600 px-4 py-2 bg-gray-100 dark:bg-gray-800">HWPEQ</th>
              <th className="border border-gray-300 dark:border-gray-600 px-4 py-2 bg-gray-100 dark:bg-gray-800">결과</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">alpha</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="alpha" /></td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">nu</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="nu" /></td>
            </tr>
            <tr>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">beta</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="beta" /></td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">xi</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="xi" /></td>
            </tr>
            <tr>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">gamma</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="gamma" /></td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">pi</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="pi" /></td>
            </tr>
            <tr>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">delta</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="delta" /></td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">rho</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="rho" /></td>
            </tr>
            <tr>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">epsilon</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="epsilon" /></td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">sigma</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="sigma" /></td>
            </tr>
            <tr>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">zeta</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="zeta" /></td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">tau</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="tau" /></td>
            </tr>
            <tr>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">eta</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="eta" /></td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">phi</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="phi" /></td>
            </tr>
            <tr>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">theta</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="theta" /></td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">chi</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="chi" /></td>
            </tr>
            <tr>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">kappa</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="kappa" /></td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">psi</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="psi" /></td>
            </tr>
            <tr>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">lambda</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="lambda" /></td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">omega</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="omega" /></td>
            </tr>
            <tr>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">mu</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="mu" /></td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono"></td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"></td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2 className="text-2xl font-semibold mb-4 mt-8 text-gray-800 dark:text-gray-100 border-b pb-2">
        대문자 (Uppercase)
      </h2>
      <div className="overflow-x-auto mb-4">
        <table className="min-w-full border-collapse border border-gray-300 dark:border-gray-600">
          <thead>
            <tr>
              <th className="border border-gray-300 dark:border-gray-600 px-4 py-2 bg-gray-100 dark:bg-gray-800">HWPEQ</th>
              <th className="border border-gray-300 dark:border-gray-600 px-4 py-2 bg-gray-100 dark:bg-gray-800">결과</th>
              <th className="border border-gray-300 dark:border-gray-600 px-4 py-2 bg-gray-100 dark:bg-gray-800">HWPEQ</th>
              <th className="border border-gray-300 dark:border-gray-600 px-4 py-2 bg-gray-100 dark:bg-gray-800">결과</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">Gamma</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="Gamma" /></td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">Sigma</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="Sigma" /></td>
            </tr>
            <tr>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">Delta</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="Delta" /></td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">Phi</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="Phi" /></td>
            </tr>
            <tr>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">Theta</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="Theta" /></td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">Psi</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="Psi" /></td>
            </tr>
            <tr>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">Lambda</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="Lambda" /></td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">Omega</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="Omega" /></td>
            </tr>
            <tr>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">Xi</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="Xi" /></td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono">Pi</td>
              <td className="border border-gray-300 dark:border-gray-600 px-4 py-2"><MathDisplay hwpeq="Pi" /></td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2 className="text-2xl font-semibold mb-4 mt-8 text-gray-800 dark:text-gray-100 border-b pb-2">
        사용 예제
      </h2>
      <MathDisplay hwpeq="alpha + beta = gamma" showSource />
      <MathDisplay hwpeq="e^{i theta} = cos theta + i sin theta" showSource />
      <MathDisplay hwpeq="Delta x = x_2 - x_1" showSource />
      <MathDisplay hwpeq="Gamma(n) = (n-1)!" showSource />
      <MathDisplay hwpeq="sum from{n=0} to{inf} {x^n} over {n!} = e^x" showSource />
    </div>
  );
}
