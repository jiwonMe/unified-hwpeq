"use client";

import { MathJax } from "better-react-mathjax";
import { cn } from "@/lib/utils";

export type PlaygroundPreviewProps = Readonly<{
  latex: string;
}>;

export function PlaygroundPreview({ latex }: PlaygroundPreviewProps) {
  return (
    <div
      className={cn(
        /* layout */ "w-full",
        /* border */ "rounded-lg",
        /* border */ "border",
        /* border */ "border-border/60",
        /* bg */ "bg-background",
        /* spacing */ "p-4",
        /* layout */ "min-h-20",
        /* layout */ "overflow-x-auto"
      )}
    >
      {latex ? (
        <MathJax dynamic>{`$$${latex}$$`}</MathJax>
      ) : (
        <p className={cn(/* typography */ "text-sm", /* color */ "text-muted-foreground")}>미리보기가 여기에 표시됩니다.</p>
      )}
    </div>
  );
}


