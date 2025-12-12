import type { Monaco } from "./registerHwpeqLanguage";

export type ParseErrorLike = Readonly<{
  name?: string;
  message: string;
  token: {
    position: {
      start: number;
      end: number;
      line: number;
      column: number;
    };
  };
  position: {
    line: number;
    column: number;
  };
}>;

export type MonacoErrorRange = Readonly<{
  startLineNumber: number;
  startColumn: number;
  endLineNumber: number;
  endColumn: number;
}>;

export function isParseErrorLike(err: unknown): err is ParseErrorLike {
  if (!err || typeof err !== "object") return false;
  const e = err as any;
  return (
    typeof e.message === "string" &&
    typeof e.token?.position?.start === "number" &&
    typeof e.token?.position?.end === "number" &&
    typeof e.position?.line === "number" &&
    typeof e.position?.column === "number"
  );
}

function clampTokenEnd(start: number, end: number): number {
  return end <= start ? start + 1 : end;
}

export function getMonacoRangeFromOffsets(model: { getPositionAt(offset: number): { lineNumber: number; column: number } }, start: number, end: number): MonacoErrorRange {
  const safeEnd = clampTokenEnd(start, end);
  const a = model.getPositionAt(start);
  const b = model.getPositionAt(safeEnd);
  return {
    startLineNumber: a.lineNumber,
    startColumn: a.column,
    endLineNumber: b.lineNumber,
    endColumn: b.column,
  };
}

export function clearErrorMarkers(monaco: Monaco, model: import("monaco-editor").editor.ITextModel, owner: string): void {
  monaco.editor.setModelMarkers(model, owner, []);
}

export function setParseErrorMarker(
  monaco: Monaco,
  model: import("monaco-editor").editor.ITextModel,
  owner: string,
  err: ParseErrorLike,
  markerMessage?: string
): MonacoErrorRange {
  const start = err.token.position.start;
  const end = err.token.position.end;
  const range = getMonacoRangeFromOffsets(model, start, end);

  monaco.editor.setModelMarkers(model, owner, [
    {
      message: markerMessage ?? err.message,
      severity: monaco.MarkerSeverity.Error,
      startLineNumber: range.startLineNumber,
      startColumn: range.startColumn,
      endLineNumber: range.endLineNumber,
      endColumn: range.endColumn,
    },
  ]);

  return range;
}


