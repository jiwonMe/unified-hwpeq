"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { HwpeqPreset } from "./presets";

export type ToolbarFeedback =
  | { kind: "idle" }
  | { kind: "success"; message: string }
  | { kind: "error"; message: string };

export type PlaygroundToolbarProps = Readonly<{
  presets: readonly HwpeqPreset[];
  selectedPresetId: string;
  onSelectPreset: (presetId: string) => void;

  autoShareUrl: boolean;
  onToggleAutoShareUrl: (next: boolean) => void;

  onReset: () => void;
  onCopyHwpeq: () => void;
  onCopyLatex: () => void;
  onCopyAst: () => void;
  onShare: () => void;

  feedback: ToolbarFeedback;
}>;

export function PlaygroundToolbar({
  presets,
  selectedPresetId,
  onSelectPreset,
  autoShareUrl,
  onToggleAutoShareUrl,
  onReset,
  onCopyHwpeq,
  onCopyLatex,
  onCopyAst,
  onShare,
  feedback,
}: PlaygroundToolbarProps) {
  return (
    <div
      className={cn(
        /* layout */ "flex",
        /* layout */ "flex-col",
        /* layout */ "gap-3",
        /* layout */ "sm:flex-row",
        /* layout */ "sm:items-center",
        /* layout */ "sm:justify-between"
      )}
    >
      <div
        className={cn(
          /* layout */ "flex",
          /* layout */ "flex-col",
          /* layout */ "gap-2",
          /* layout */ "sm:flex-row",
          /* layout */ "sm:items-center"
        )}
      >
        <label
          className={cn(
            /* typography */ "text-sm",
            /* typography */ "font-medium",
            /* color */ "text-foreground"
          )}
        >
          Preset
        </label>
        <select
          value={selectedPresetId}
          onChange={(e) => onSelectPreset(e.target.value)}
          className={cn(
            /* layout */ "h-9",
            /* layout */ "w-full",
            /* layout */ "sm:w-72",
            /* border */ "rounded-md",
            /* border */ "border",
            /* border */ "border-border",
            /* bg */ "bg-background",
            /* spacing */ "px-3",
            /* typography */ "text-sm",
            /* focus */ "focus:outline-none",
            /* focus */ "focus:ring-2",
            /* focus */ "focus:ring-ring"
          )}
        >
          {presets.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
          <option value="custom">Custom</option>
        </select>

        <label
          className={cn(
            /* layout */ "flex",
            /* layout */ "items-center",
            /* spacing */ "gap-2",
            /* typography */ "text-sm",
            /* color */ "text-muted-foreground",
            /* layout */ "select-none"
          )}
        >
          <input
            type="checkbox"
            checked={autoShareUrl}
            onChange={(e) => onToggleAutoShareUrl(e.target.checked)}
            className={cn(
              /* sizing */ "h-4",
              /* sizing */ "w-4",
              /* border */ "rounded",
              /* border */ "border-border",
              /* bg */ "bg-background",
              /* focus */ "focus:outline-none",
              /* focus */ "focus:ring-2",
              /* focus */ "focus:ring-ring"
            )}
          />
          Auto URL
        </label>
      </div>

      <div
        className={cn(
          /* layout */ "flex",
          /* layout */ "flex-wrap",
          /* spacing */ "gap-2",
          /* layout */ "items-center",
          /* layout */ "justify-start",
          /* layout */ "sm:justify-end"
        )}
      >
        <Button variant="outline" size="sm" onClick={onReset}>
          Reset
        </Button>
        <Button variant="outline" size="sm" onClick={onCopyHwpeq}>
          Copy HWPEQ
        </Button>
        <Button variant="outline" size="sm" onClick={onCopyLatex}>
          Copy LaTeX
        </Button>
        <Button variant="outline" size="sm" onClick={onCopyAst}>
          Copy AST
        </Button>
        <Button size="sm" onClick={onShare}>
          Share Link
        </Button>

        {feedback.kind !== "idle" && (
          <span
            className={cn(
              /* spacing */ "ml-1",
              /* typography */ "text-xs",
              /* color */ feedback.kind === "success" ? "text-emerald-600" : "text-destructive"
            )}
          >
            {feedback.message}
          </span>
        )}
      </div>
    </div>
  );
}


