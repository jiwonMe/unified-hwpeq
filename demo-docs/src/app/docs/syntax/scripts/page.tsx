import { MathDisplay } from "@/components/MathDisplay";

export default function ScriptsPage() {
  return (
    <div className="max-w-4xl mx-auto px-8 py-12">
      <h1 className="text-4xl font-bold mb-6 text-gray-900 dark:text-white">
        Scripts (Sub/Superscript)
      </h1>

      <h2 className="text-2xl font-semibold mb-4 mt-8 text-gray-800 dark:text-gray-100 border-b pb-2">
        위첨자 (Superscript)
      </h2>
      <p className="mb-4 text-gray-600 dark:text-gray-300">
        <code>^</code> 또는 <code>SUP</code>를 사용합니다:
      </p>
      <MathDisplay hwpeq="x^2" showSource />
      <MathDisplay hwpeq="e^{i pi}" showSource />
      <MathDisplay hwpeq="x SUP 2" showSource />

      <h2 className="text-2xl font-semibold mb-4 mt-8 text-gray-800 dark:text-gray-100 border-b pb-2">
        아래첨자 (Subscript)
      </h2>
      <p className="mb-4 text-gray-600 dark:text-gray-300">
        <code>_</code> 또는 <code>sub</code>를 사용합니다:
      </p>
      <MathDisplay hwpeq="x_i" showSource />
      <MathDisplay hwpeq="a_{n+1}" showSource />
      <MathDisplay hwpeq="x sub i" showSource />

      <h2 className="text-2xl font-semibold mb-4 mt-8 text-gray-800 dark:text-gray-100 border-b pb-2">
        복합 첨자
      </h2>
      <p className="mb-4 text-gray-600 dark:text-gray-300">
        위첨자와 아래첨자를 동시에 사용할 수 있습니다:
      </p>
      <MathDisplay hwpeq="x_i^2" showSource />
      <MathDisplay hwpeq="x^2_i" showSource />
      <MathDisplay hwpeq="a_{ij}^{kl}" showSource />

      <h2 className="text-2xl font-semibold mb-4 mt-8 text-gray-800 dark:text-gray-100 border-b pb-2">
        왼쪽 첨자 (Left Scripts)
      </h2>
      <p className="mb-4 text-gray-600 dark:text-gray-300">
        <code>LSUP</code>와 <code>LSUB</code>를 사용하여 왼쪽에 첨자를 붙입니다:
      </p>
      <MathDisplay hwpeq="LSUP n A" showSource />
      <MathDisplay hwpeq="LSUB m X" showSource />
      <MathDisplay hwpeq="LSUB m LSUP n X_i^j" showSource />

      <h2 className="text-2xl font-semibold mb-4 mt-8 text-gray-800 dark:text-gray-100 border-b pb-2">
        프라임 (Prime)
      </h2>
      <p className="mb-4 text-gray-600 dark:text-gray-300">
        <code>prime</code> 기호를 사용합니다:
      </p>
      <MathDisplay hwpeq="f prime" showSource />
      <MathDisplay hwpeq="f prime prime" showSource />
      <MathDisplay hwpeq="x prime_i" showSource />

      <h2 className="text-2xl font-semibold mb-4 mt-8 text-gray-800 dark:text-gray-100 border-b pb-2">
        복합 예제
      </h2>
      <MathDisplay hwpeq="a_1^2 + a_2^2 + cdots + a_n^2" showSource />
      <MathDisplay hwpeq="{partial^2 f} over {partial x^2}" showSource />
      <MathDisplay hwpeq="LSUB 92 LSUP 238 U" showSource />
    </div>
  );
}
