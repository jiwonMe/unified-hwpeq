"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Brackets, Divide, Radical, Scroll, Sigma, Superscript, Table2 } from "lucide-react";

export type ToolbarInsert =
  | { kind: "insert"; text: string }
  | { kind: "wrap"; left: string; right: string };

export type PlaygroundEquationToolbarProps = Readonly<{
  onAction: (action: ToolbarInsert) => void;
}>;

export function PlaygroundEquationToolbar({ onAction }: PlaygroundEquationToolbarProps) {
  return (
    <div
      className={cn(
        /* layout */ "flex",
        /* layout */ "flex-wrap",
        /* layout */ "items-center",
        /* spacing */ "gap-1.5"
      )}
    >
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => onAction({ kind: "insert", text: "{a} over {b}" })}
        className={cn(
          /* sizing */ "h-8",
          /* spacing */ "px-2"
        )}
      >
        <Divide className={cn(/* sizing */ "h-4", /* sizing */ "w-4")} />
        <span className={cn(/* spacing */ "ml-1.5", /* typography */ "text-xs")}>분수</span>
      </Button>

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => onAction({ kind: "insert", text: "sqrt{x}" })}
        className={cn(
          /* sizing */ "h-8",
          /* spacing */ "px-2"
        )}
      >
        <Radical className={cn(/* sizing */ "h-4", /* sizing */ "w-4")} />
        <span className={cn(/* spacing */ "ml-1.5", /* typography */ "text-xs")}>루트</span>
      </Button>

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => onAction({ kind: "insert", text: "sum from{i=1} to{n} i" })}
        className={cn(
          /* sizing */ "h-8",
          /* spacing */ "px-2"
        )}
      >
        <Sigma className={cn(/* sizing */ "h-4", /* sizing */ "w-4")} />
        <span className={cn(/* spacing */ "ml-1.5", /* typography */ "text-xs")}>합</span>
      </Button>

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => onAction({ kind: "insert", text: "int from{0} to{1} f(x) dx" })}
        className={cn(
          /* sizing */ "h-8",
          /* spacing */ "px-2"
        )}
      >
        <Scroll className={cn(/* sizing */ "h-4", /* sizing */ "w-4")} />
        <span className={cn(/* spacing */ "ml-1.5", /* typography */ "text-xs")}>적분</span>
      </Button>

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => onAction({ kind: "insert", text: "matrix{1 & 2 # 3 & 4}" })}
        className={cn(
          /* sizing */ "h-8",
          /* spacing */ "px-2"
        )}
      >
        <Table2 className={cn(/* sizing */ "h-4", /* sizing */ "w-4")} />
        <span className={cn(/* spacing */ "ml-1.5", /* typography */ "text-xs")}>행렬</span>
      </Button>

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => onAction({ kind: "wrap", left: "left( ", right: " right)" })}
        className={cn(
          /* sizing */ "h-8",
          /* spacing */ "px-2"
        )}
      >
        <Brackets className={cn(/* sizing */ "h-4", /* sizing */ "w-4")} />
        <span className={cn(/* spacing */ "ml-1.5", /* typography */ "text-xs")}>괄호</span>
      </Button>

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => onAction({ kind: "insert", text: "x^2" })}
        className={cn(
          /* sizing */ "h-8",
          /* spacing */ "px-2"
        )}
      >
        <Superscript className={cn(/* sizing */ "h-4", /* sizing */ "w-4")} />
        <span className={cn(/* spacing */ "ml-1.5", /* typography */ "text-xs")}>지수</span>
      </Button>

      <div
        className={cn(
          /* layout */ "ml-2",
          /* layout */ "flex",
          /* layout */ "items-center",
          /* spacing */ "gap-2"
        )}
      >
        <span className={cn(/* typography */ "text-xs", /* color */ "text-muted-foreground")}>Greek</span>
        <select
          defaultValue=""
          onChange={(e) => {
            const v = e.target.value;
            if (!v) return;
            onAction({ kind: "insert", text: v });
            e.currentTarget.value = "";
          }}
          className={cn(
            /* sizing */ "h-8",
            /* border */ "rounded-md",
            /* border */ "border",
            /* border */ "border-border",
            /* bg */ "bg-background",
            /* spacing */ "px-2",
            /* typography */ "text-xs",
            /* focus */ "focus:outline-none",
            /* focus */ "focus:ring-2",
            /* focus */ "focus:ring-ring"
          )}
        >
          <option value="">선택…</option>
          <option value="alpha">alpha</option>
          <option value="beta">beta</option>
          <option value="gamma">gamma</option>
          <option value="theta">theta</option>
          <option value="pi">pi</option>
          <option value="sigma">sigma</option>
          <option value="omega">omega</option>
        </select>
      </div>
    </div>
  );
}


