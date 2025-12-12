"use client";

import { HwpeqEditor } from "@/components/HwpeqEditor";
import { Badge } from "@/components/ui/badge";

export default function PlaygroundPage() {
  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <h1 className="text-3xl font-bold">
            Playground
          </h1>
          <Badge variant="outline">Interactive</Badge>
        </div>
        <p className="text-muted-foreground">
          HWPEQ 수식을 입력하고 실시간으로 LaTeX 및 수식 미리보기를 확인하세요.
        </p>
      </div>
      <HwpeqEditor />
    </div>
  );
}
