import type { editor, IRange } from "monaco-editor";

export type MonacoEditor = editor.IStandaloneCodeEditor;

export type InsertResult = Readonly<{
  ok: true;
  range: IRange;
}> | Readonly<{ ok: false }>;

export function insertTextAtSelection(ed: MonacoEditor, text: string): InsertResult {
  const model = ed.getModel();
  const selection = ed.getSelection();
  if (!model || !selection) return { ok: false };

  const range = selection;
  const id = { major: 1, minor: 1 };
  const op = { identifier: id, range, text, forceMoveMarkers: true };

  ed.pushUndoStop();
  ed.executeEdits("hwpeq-toolbar", [op]);
  ed.pushUndoStop();

  return { ok: true, range: op.range };
}

export function setCursor(ed: MonacoEditor, lineNumber: number, column: number): void {
  ed.setPosition({ lineNumber, column });
  ed.focus();
}


