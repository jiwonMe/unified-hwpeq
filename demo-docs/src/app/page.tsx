import { MathDisplay } from "@/components/MathDisplay";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function Home() {
  return (
    <div className="max-w-5xl mx-auto px-6 py-12 lg:py-16">
      {/* Hero Section */}
      <div className="mb-16 text-center lg:text-left">
        <Badge variant="secondary" className="mb-4">
          v1.0.0
        </Badge>
        <h1 className="text-4xl lg:text-5xl font-bold tracking-tight mb-4">
          unified-hwpeq
        </h1>
        <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto lg:mx-0">
          아래아한글(HWP)의 수식 표현 문법인 HWPEQ를 파싱하고 변환하는{" "}
          <a
            href="https://unifiedjs.com/"
            className="text-primary hover:underline font-medium"
            target="_blank"
            rel="noopener noreferrer"
          >
            unified.js
          </a>{" "}
          플러그인입니다.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
          <Button asChild size="lg">
            <Link href="/playground">
              Try Playground
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/docs/installation">
              Documentation
            </Link>
          </Button>
        </div>
      </div>

      {/* Features */}
      <div className="grid sm:grid-cols-2 gap-4 mb-16">
        <Card className="bg-card/50 hover:bg-card/80 transition-colors">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <svg className="h-5 w-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              HWPEQ Parser
            </CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              HWPEQ 문자열을 unist 스펙 기반 AST로 파싱합니다.
            </CardDescription>
          </CardContent>
        </Card>

        <Card className="bg-card/50 hover:bg-card/80 transition-colors">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <svg className="h-5 w-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
              </svg>
              LaTeX Conversion
            </CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              HWPEQ를 LaTeX로 변환하거나 LaTeX를 HWPEQ로 변환합니다.
            </CardDescription>
          </CardContent>
        </Card>

        <Card className="bg-card/50 hover:bg-card/80 transition-colors">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <svg className="h-5 w-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
              </svg>
              Unified Ecosystem
            </CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              unified.js 생태계와 완벽하게 통합됩니다.
            </CardDescription>
          </CardContent>
        </Card>

        <Card className="bg-card/50 hover:bg-card/80 transition-colors">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <svg className="h-5 w-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
              </svg>
              TypeScript Support
            </CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              완전한 TypeScript 타입 정의를 제공합니다.
            </CardDescription>
          </CardContent>
        </Card>
      </div>

      {/* Examples */}
      <div className="mb-16">
        <h2 className="text-2xl font-bold mb-6">
          Examples
        </h2>

        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">분수 (Fraction)</CardTitle>
            </CardHeader>
            <CardContent>
              <MathDisplay hwpeq="{a+b} over {c+d}" showSource />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">제곱근 (Square Root)</CardTitle>
            </CardHeader>
            <CardContent>
              <MathDisplay hwpeq="sqrt{x^2 + y^2}" showSource />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">적분 (Integral)</CardTitle>
            </CardHeader>
            <CardContent>
              <MathDisplay hwpeq="int from{0} to{inf} e^{-x^2} dx" showSource />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">총합 (Summation)</CardTitle>
            </CardHeader>
            <CardContent>
              <MathDisplay hwpeq="sum from{i=1} to{n} i^2 = {n(n+1)(2n+1)} over 6" showSource />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">행렬 (Matrix)</CardTitle>
            </CardHeader>
            <CardContent>
              <MathDisplay hwpeq="pmatrix{a & b # c & d}" showSource />
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Installation */}
      <div className="mb-16">
        <h2 className="text-2xl font-bold mb-4">
          Installation
        </h2>
        <Card className="bg-zinc-950 border-zinc-800">
          <CardContent className="p-4">
            <code className="text-zinc-100 font-mono text-sm">npm install unified-hwpeq</code>
          </CardContent>
        </Card>
      </div>

      {/* Quick Usage */}
      <div>
        <h2 className="text-2xl font-bold mb-4">
          Quick Usage
        </h2>
        <Card className="bg-zinc-950 border-zinc-800">
          <CardContent className="p-4 overflow-x-auto">
            <pre className="text-zinc-100 font-mono text-sm">
              <code>{`import { parse, toLatex, stringify } from 'unified-hwpeq';

// HWPEQ → AST
const ast = parse('a over b');

// AST → LaTeX
const latex = toLatex(ast);
// → "\\frac{a}{b}"

// AST → HWPEQ
const hwpeq = stringify(ast);
// → "a over b"`}</code>
            </pre>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
