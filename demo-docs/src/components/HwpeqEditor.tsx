"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Editor, { OnMount } from "@monaco-editor/react";
import type { editor } from "monaco-editor";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { DEFAULT_PRESET_ID, PLAYGROUND_PRESETS, findPresetById } from "@/components/playground/presets";
import { buildShareUrl, getHwpeqFromCurrentUrl, syncHwpeqToUrl } from "@/components/playground/share";
import { copyToClipboard } from "@/components/playground/clipboard";
import { useDebouncedEffect } from "@/components/playground/useDebouncedEffect";
import { PlaygroundToolbar, type ToolbarFeedback } from "@/components/playground/PlaygroundToolbar";
import { type PlaygroundError } from "@/components/playground/PlaygroundOutput";
import { PlaygroundPreview } from "@/components/playground/PlaygroundPreview";
import { PlaygroundEquationToolbar, type ToolbarInsert } from "@/components/playground/PlaygroundEquationToolbar";
import { registerHwpeqLanguage, type Monaco } from "@/components/playground/monaco/registerHwpeqLanguage";
import { clearErrorMarkers, isParseErrorLike, setParseErrorMarker, type MonacoErrorRange } from "@/components/playground/monaco/markers";
import { stripParseErrorPrefix } from "@/components/playground/errorMessage";
import { normalizeHwpeqSingleLine } from "@/components/playground/normalize";
import { insertTextAtSelection, setCursor } from "@/components/playground/monaco/insert";

const MONACO_MARKER_OWNER = "hwpeq";
const LOCAL_STORAGE_KEY = "unified-hwpeq:playground:hwpeq";
const LOCAL_STORAGE_AUTO_URL_KEY = "unified-hwpeq:playground:autoUrl";

export function HwpeqEditor() {
  const hwpeqApiRef = useRef<typeof import("unified-hwpeq") | null>(null);

  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);
  const monacoRef = useRef<Monaco | null>(null);
  const errorRangeRef = useRef<MonacoErrorRange | null>(null);

  const [selectedPresetId, setSelectedPresetId] = useState<string>(DEFAULT_PRESET_ID);
  const [hwpeq, setHwpeq] = useState("");
  const [autoShareUrl, setAutoShareUrl] = useState(false);

  const [latex, setLatex] = useState("");
  const [ast, setAst] = useState("");
  const [error, setError] = useState<PlaygroundError | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDark, setIsDark] = useState(true);
  const [feedback, setFeedback] = useState<ToolbarFeedback>({ kind: "idle" });
  const feedbackTimerRef = useRef<number | null>(null);

  useEffect(() => {
    import("unified-hwpeq").then((mod) => {
      hwpeqApiRef.current = mod;
      setIsLoading(false);
    });
  }, []);

  useEffect(() => {
    const preset = findPresetById(DEFAULT_PRESET_ID);
    const fallback = preset?.hwpeq ?? "";

    const fromUrl = getHwpeqFromCurrentUrl();
    if (fromUrl.ok) {
      setSelectedPresetId("custom");
      setHwpeq(normalizeHwpeqSingleLine(fromUrl.hwpeq));
      return;
    }
    if (!fromUrl.ok && fromUrl.reason === "too_long") {
      setFeedback({ kind: "error", message: "URL이 너무 길어서 복원할 수 없어요 (로컬 저장본을 사용합니다)" });
      window.setTimeout(() => setFeedback({ kind: "idle" }), 2500);
    }

    try {
      const fromStorage = window.localStorage.getItem(LOCAL_STORAGE_KEY);
      if (fromStorage && fromStorage.trim().length > 0) {
        setSelectedPresetId("custom");
        setHwpeq(normalizeHwpeqSingleLine(fromStorage));
        return;
      }
    } catch {
      // ignore
    }

    setSelectedPresetId(DEFAULT_PRESET_ID);
    setHwpeq(normalizeHwpeqSingleLine(fallback));
  }, []);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(LOCAL_STORAGE_AUTO_URL_KEY);
      setAutoShareUrl(raw === "1");
    } catch {
      setAutoShareUrl(false);
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(LOCAL_STORAGE_AUTO_URL_KEY, autoShareUrl ? "1" : "0");
    } catch {
      // ignore
    }
  }, [autoShareUrl]);

  // Watch for dark mode changes
  useEffect(() => {
    const checkDarkMode = () => {
      const dark = document.documentElement.classList.contains("dark");
      setIsDark(dark);
    };

    checkDarkMode();

    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  const setFeedbackFor = useCallback((next: ToolbarFeedback, ms: number) => {
    if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    setFeedback(next);
    feedbackTimerRef.current = window.setTimeout(() => setFeedback({ kind: "idle" }), ms);
  }, []);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    };
  }, []);

  const clearMarkersIfPossible = useCallback(() => {
    const monaco = monacoRef.current;
    const model = editorRef.current?.getModel();
    if (!monaco || !model) return;
    clearErrorMarkers(monaco, model, MONACO_MARKER_OWNER);
  }, []);

  const convertNow = useCallback(
    (input: string) => {
      const api = hwpeqApiRef.current;
      if (!api) return;

      const monaco = monacoRef.current;
      const model = editorRef.current?.getModel();

      try {
        if (monaco && model) clearErrorMarkers(monaco, model, MONACO_MARKER_OWNER);
        errorRangeRef.current = null;

        const astResult = api.parse(input);
        const latexResult = api.toLatex(astResult, { displayMode: true });

        setLatex(latexResult);
        setAst(JSON.stringify(astResult, null, 2));
        setError(null);
      } catch (e) {
        setLatex("");
        setAst("");

        if (isParseErrorLike(e)) {
          const err = e;
          const message = stripParseErrorPrefix(err.message);
          if (monaco && model) {
            const range = setParseErrorMarker(monaco, model, MONACO_MARKER_OWNER, err, message);
            errorRangeRef.current = range;
          } else {
            errorRangeRef.current = null;
          }

          setError({
            message,
            line: err.position.line,
            column: err.position.column,
          });
          return;
        }

        const message = e instanceof Error ? e.message : "Unknown error";
        setError({ message });
        clearMarkersIfPossible();
      }
    },
    [clearMarkersIfPossible]
  );

  useDebouncedEffect(
    () => {
      if (isLoading) return;
      convertNow(hwpeq);

      try {
        window.localStorage.setItem(LOCAL_STORAGE_KEY, hwpeq);
      } catch {
        // ignore
      }

      if (autoShareUrl) {
        const result = syncHwpeqToUrl(hwpeq);
        if (!result.ok) {
          setFeedbackFor({ kind: "error", message: "길이가 길어서 URL 동기화를 껐어요" }, 2200);
          setAutoShareUrl(false);
        }
      }
    },
    200,
    [hwpeq, isLoading, autoShareUrl]
  );

  const handleEditorChange = (value: string | undefined) => {
    setHwpeq(normalizeHwpeqSingleLine(value || ""));
    if (selectedPresetId !== "custom") setSelectedPresetId("custom");
  };

  const handleEditorMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco as unknown as Monaco;
    registerHwpeqLanguage(monaco as unknown as Monaco);

    const model = editor.getModel();
    if (model) {
      monaco.editor.setModelLanguage(model, "hwpeq");
    }

    monaco.editor.setTheme(isDark ? "hwpeq-dark" : "hwpeq-light");

    // 1줄 입력만 허용: 엔터/줄바꿈 차단
    editor.onKeyDown((e) => {
      if (e.keyCode === (monaco as any).KeyCode.Enter) {
        e.preventDefault();
        e.stopPropagation();
      }
    });
  };

  const onToolbarAction = (action: ToolbarInsert) => {
    const ed = editorRef.current;
    if (!ed) return;

    if (action.kind === "insert") {
      insertTextAtSelection(ed, action.text);
      return;
    }

    const selection = ed.getSelection();
    if (!selection) return;
    const selectedText = ed.getModel()?.getValueInRange(selection) ?? "";
    const next = `${action.left}${selectedText || "x"}${action.right}`;
    const result = insertTextAtSelection(ed, next);
    if (!result.ok) return;

    // 커서를 괄호 안쪽으로 보내기 (간단 구현)
    const line = selection.startLineNumber;
    const col = selection.startColumn + action.left.length;
    setCursor(ed, line, col);
  };

  // Update editor theme when dark mode changes
  useEffect(() => {
    const monaco = monacoRef.current;
    if (!monaco) return;
    monaco.editor.setTheme(isDark ? "hwpeq-dark" : "hwpeq-light");
  }, [isDark]);

  if (isLoading) {
    return (
      <div className={cn(/* layout */ "flex", /* layout */ "items-center", /* layout */ "justify-center", /* layout */ "h-96")}>
        <div className={cn(/* color */ "text-muted-foreground")}>Loading editor...</div>
      </div>
    );
  }

  const presets = PLAYGROUND_PRESETS;

  const onSelectPreset = (presetId: string) => {
    setSelectedPresetId(presetId);
    if (presetId === "custom") return;
    const preset = findPresetById(presetId);
    if (!preset) return;
    setHwpeq(normalizeHwpeqSingleLine(preset.hwpeq));
  };

  const onReset = () => {
    const preset = findPresetById(DEFAULT_PRESET_ID);
    if (!preset) return;
    setSelectedPresetId(DEFAULT_PRESET_ID);
    setHwpeq(normalizeHwpeqSingleLine(preset.hwpeq));
    setFeedbackFor({ kind: "success", message: "Reset" }, 1200);
  };

  const onCopyHwpeq = async () => {
    const ok = await copyToClipboard(hwpeq);
    setFeedbackFor(ok ? { kind: "success", message: "HWPEQ copied" } : { kind: "error", message: "Copy failed" }, 1400);
  };

  const onCopyLatex = async () => {
    const ok = await copyToClipboard(latex);
    setFeedbackFor(ok ? { kind: "success", message: "LaTeX copied" } : { kind: "error", message: "Copy failed" }, 1400);
  };

  const onCopyAst = async () => {
    const ok = await copyToClipboard(ast);
    setFeedbackFor(ok ? { kind: "success", message: "AST copied" } : { kind: "error", message: "Copy failed" }, 1400);
  };

  const onShare = async () => {
    const result = buildShareUrl(hwpeq);
    if (!result.ok) {
      setFeedbackFor({ kind: "error", message: "너무 길어서 링크로 공유할 수 없어요" }, 2000);
      return;
    }

    const ok = await copyToClipboard(result.url);
    setFeedbackFor(ok ? { kind: "success", message: "Share link copied" } : { kind: "error", message: "Copy failed" }, 1600);
  };

  const onJumpToError = () => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    const range = errorRangeRef.current;
    if (!editor || !monaco || !range) return;

    const selection = new monaco.Range(
      range.startLineNumber,
      range.startColumn,
      range.endLineNumber,
      range.endColumn
    );

    editor.setSelection(selection);
    editor.revealLineInCenter(range.startLineNumber);
    editor.focus();
  };

  return (
    <div className={cn(/* layout */ "space-y-4")}>
      <PlaygroundToolbar
        presets={presets}
        selectedPresetId={selectedPresetId}
        onSelectPreset={onSelectPreset}
        autoShareUrl={autoShareUrl}
        onToggleAutoShareUrl={setAutoShareUrl}
        onReset={onReset}
        onCopyHwpeq={onCopyHwpeq}
        onCopyLatex={onCopyLatex}
        onCopyAst={onCopyAst}
        onShare={onShare}
        feedback={feedback}
      />

      <Card
        className={cn(
          /* layout */ "flex",
          /* layout */ "flex-col",
          /* spacing */ "py-0"
        )}
      >
        <CardHeader
          className={cn(
            /* spacing */ "py-2",
            /* spacing */ "px-4",
            /* override(shadcn) */ "[.border-b]:pb-3",
            /* override(shadcn) */ "gap-0",
            /* border */ "border-b",
            /* bg */ "bg-muted/30"
          )}
        >
          <div className={cn(/* layout */ "flex", /* layout */ "flex-col", /* spacing */ "gap-2")}>
            <CardTitle className={cn(/* typography */ "text-sm", /* typography */ "font-medium")}>수식 편집기</CardTitle>
            <PlaygroundEquationToolbar onAction={onToolbarAction} />
          </div>
        </CardHeader>
        <CardContent className={cn(/* spacing */ "px-4", /* spacing */ "pb-4", /* spacing */ "pt-4", /* layout */ "space-y-3")}>
          <PlaygroundPreview latex={latex} />

          <Tabs defaultValue="latex" asChild>
            <div className={cn(/* layout */ "space-y-2")}>
              <p className={cn(/* typography */ "text-sm", /* typography */ "font-medium", /* color */ "text-foreground")}>
                HWPEQ Input (1줄)
              </p>

              <TabsList
                className={cn(
                  /* color */ "text-muted-foreground",
                  /* layout */ "inline-flex",
                  /* layout */ "items-center",
                  /* sizing */ "h-9",
                  /* sizing */ "w-fit",
                  /* bg */ "bg-muted/50",
                  /* border */ "border",
                  /* border */ "border-border/60",
                  /* shape */ "rounded-lg",
                  /* spacing */ "p-1",
                  /* layout */ "justify-start",
                  /* spacing */ "gap-1"
                )}
              >
                <TabsTrigger
                  value="latex"
                  className={cn(
                    /* sizing */ "h-7",
                    /* spacing */ "px-3",
                    /* border */ "rounded-md",
                    /* typography */ "text-xs",
                    /* typography */ "font-medium",
                    /* state */ "data-[state=active]:bg-background",
                    /* state */ "data-[state=active]:text-foreground",
                    /* state */ "data-[state=active]:shadow-sm",
                    /* state */ "data-[state=inactive]:text-muted-foreground"
                  )}
                >
                  LaTeX
                </TabsTrigger>
                <TabsTrigger
                  value="ast"
                  className={cn(
                    /* sizing */ "h-7",
                    /* spacing */ "px-3",
                    /* border */ "rounded-md",
                    /* typography */ "text-xs",
                    /* typography */ "font-medium",
                    /* state */ "data-[state=active]:bg-background",
                    /* state */ "data-[state=active]:text-foreground",
                    /* state */ "data-[state=active]:shadow-sm",
                    /* state */ "data-[state=inactive]:text-muted-foreground"
                  )}
                >
                  AST
                </TabsTrigger>
              </TabsList>

              {error ? (
                <div
                  className={cn(
                    /* spacing */ "p-4",
                    /* bg */ "bg-destructive/10",
                    /* border */ "border",
                    /* border */ "border-destructive/30",
                    /* shape */ "rounded-lg",
                    /* layout */ "space-y-2"
                  )}
                >
                  <p className={cn(/* typography */ "text-sm", /* typography */ "font-mono", /* color */ "text-destructive")}>
                    {error.message}
                  </p>
                  {(typeof error.line === "number" || typeof error.column === "number") && (
                    <p className={cn(/* typography */ "text-xs", /* color */ "text-muted-foreground")}>
                      {typeof error.line === "number" ? `line ${error.line}` : ""}{" "}
                      {typeof error.column === "number" ? `col ${error.column}` : ""}
                    </p>
                  )}
                  {errorRangeRef.current && (
                    <Button variant="outline" size="sm" onClick={onJumpToError}>
                      에러로 이동
                    </Button>
                  )}
                </div>
              ) : (
                <>
                  <TabsContent asChild value="latex">
                    <pre
                      className={cn(
                        /* typography */ "text-sm",
                        /* typography */ "font-mono",
                        /* color */ "text-foreground",
                        /* whitespace */ "whitespace-pre-wrap",
                        /* spacing */ "p-4",
                        /* bg */ "bg-muted/50",
                        /* shape */ "rounded-lg"
                      )}
                    >
                      {latex}
                    </pre>
                  </TabsContent>

                  <TabsContent asChild value="ast">
                    <pre
                      className={cn(
                        /* typography */ "text-sm",
                        /* typography */ "font-mono",
                        /* color */ "text-foreground",
                        /* whitespace */ "whitespace-pre-wrap",
                        /* spacing */ "p-4",
                        /* bg */ "bg-muted/50",
                        /* shape */ "rounded-lg",
                        /* layout */ "overflow-auto",
                        /* sizing */ "max-h-[520px]"
                      )}
                    >
                      {ast}
                    </pre>
                  </TabsContent>
                </>
              )}

              <div
                className={cn(
                  /* border */ "rounded-lg",
                  /* border */ "border",
                  /* border */ "border-border/60",
                  /* layout */ "overflow-hidden"
                )}
              >
                <Editor
                  height={56}
                  defaultLanguage="hwpeq"
                  value={hwpeq}
                  onChange={handleEditorChange}
                  onMount={handleEditorMount}
                  theme={isDark ? "hwpeq-dark" : "hwpeq-light"}
                  options={{
                    minimap: { enabled: false },
                    fontSize: 14,
                    lineNumbers: "off",
                    glyphMargin: false,
                    folding: false,
                    wordWrap: "off",
                    scrollBeyondLastLine: false,
                    overviewRulerLanes: 0,
                    hideCursorInOverviewRuler: true,
                    renderLineHighlight: "none",
                    automaticLayout: true,
                    padding: { top: 14, bottom: 14 },
                    scrollbar: {
                      vertical: "hidden",
                      horizontal: "auto",
                      verticalScrollbarSize: 0,
                      horizontalScrollbarSize: 8,
                    },
                  }}
                />
              </div>
            </div>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
