"use client";

import { MathJax } from "better-react-mathjax";
import { useEffect, useState } from "react";

interface MathDisplayProps {
  hwpeq: string;
  displayMode?: boolean;
  showSource?: boolean;
}

export function MathDisplay({ hwpeq, displayMode = true, showSource = false }: MathDisplayProps) {
  const [latex, setLatex] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    import("unified-hwpeq").then((mod) => {
      try {
        const ast = mod.parse(hwpeq);
        const result = mod.toLatex(ast, { displayMode });
        setLatex(result);
        setError(null);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Parse error");
      }
    });
  }, [hwpeq, displayMode]);

  if (error) {
    return (
      <div className="p-2 bg-destructive/10 border border-destructive/30 rounded text-destructive text-sm">
        {error}
      </div>
    );
  }

  return (
    <div className="my-4 space-y-2">
      {showSource && (
        <div className="p-2.5 bg-muted/50 rounded-md text-sm font-mono">
          <span className="text-muted-foreground">HWPEQ:</span>{" "}
          <span className="text-foreground">{hwpeq}</span>
        </div>
      )}
      <div className="p-4 bg-muted/30 rounded-lg text-center border border-border/50">
        <MathJax dynamic>
          {displayMode ? `$$${latex}$$` : `$${latex}$`}
        </MathJax>
      </div>
      {showSource && latex && (
        <div className="p-2.5 bg-muted/50 rounded-md text-sm font-mono">
          <span className="text-muted-foreground">LaTeX:</span>{" "}
          <span className="text-foreground">{latex}</span>
        </div>
      )}
    </div>
  );
}
