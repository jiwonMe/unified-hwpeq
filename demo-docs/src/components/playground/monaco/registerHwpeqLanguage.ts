import {
  HWPEQ_FUNCTIONS,
  HWPEQ_GREEK_LETTERS,
  HWPEQ_KEYWORDS,
  HWPEQ_OPERATORS,
  HWPEQ_SYMBOLS,
} from "./hwpeqLanguageData";

export type Monaco = typeof import("monaco-editor");

let isRegistered = false;

export function registerHwpeqLanguage(monaco: Monaco): void {
  if (isRegistered) return;
  isRegistered = true;

  monaco.languages.register({ id: "hwpeq" });

  monaco.languages.setMonarchTokensProvider("hwpeq", {
    keywords: [...HWPEQ_KEYWORDS],
    greekLetters: [...HWPEQ_GREEK_LETTERS],
    operators: [...HWPEQ_OPERATORS],
    functions: [...HWPEQ_FUNCTIONS],
    symbols: [...HWPEQ_SYMBOLS],

    tokenizer: {
      root: [
        [/"[^"]*"/, "string"],
        [/\d+(\.\d+)?/, "number"],

        [/[+\-*/=<>]/, "operator"],
        [/[\^_]/, "operator.special"],
        [/[&]/, "delimiter.column"],
        [/[#]/, "delimiter.row"],
        [/[~`]/, "delimiter.space"],

        [/->|<-|<->|=>|<=/, "operator.arrow"],

        [/[{}()]/, "@brackets"],
        [/\[|\]/, "@brackets"],

        [
          /[a-zA-Z][a-zA-Z0-9]*/,
          {
            cases: {
              "@keywords": "keyword",
              "@greekLetters": "variable.greek",
              "@operators": "operator.named",
              "@functions": "function",
              "@symbols": "constant",
              "@default": "identifier",
            },
          },
        ],
      ],
    },
  });

  monaco.editor.defineTheme("hwpeq-dark", {
    base: "vs-dark",
    inherit: true,
    rules: [
      { token: "keyword", foreground: "c586c0", fontStyle: "bold" },
      { token: "variable.greek", foreground: "4ec9b0" },
      { token: "operator", foreground: "d4d4d4" },
      { token: "operator.special", foreground: "dcdcaa", fontStyle: "bold" },
      { token: "operator.named", foreground: "9cdcfe" },
      { token: "operator.arrow", foreground: "ce9178" },
      { token: "function", foreground: "dcdcaa" },
      { token: "constant", foreground: "b5cea8" },
      { token: "number", foreground: "b5cea8" },
      { token: "string", foreground: "ce9178" },
      { token: "delimiter.column", foreground: "ffd700", fontStyle: "bold" },
      { token: "delimiter.row", foreground: "ff6b6b", fontStyle: "bold" },
      { token: "delimiter.space", foreground: "666666" },
      { token: "identifier", foreground: "9cdcfe" },
    ],
    colors: {
      "editor.background": "#1e1e1e",
    },
  });

  monaco.editor.defineTheme("hwpeq-light", {
    base: "vs",
    inherit: true,
    rules: [
      { token: "keyword", foreground: "af00db", fontStyle: "bold" },
      { token: "variable.greek", foreground: "267f99" },
      { token: "operator", foreground: "000000" },
      { token: "operator.special", foreground: "795e26", fontStyle: "bold" },
      { token: "operator.named", foreground: "0070c1" },
      { token: "operator.arrow", foreground: "a31515" },
      { token: "function", foreground: "795e26" },
      { token: "constant", foreground: "098658" },
      { token: "number", foreground: "098658" },
      { token: "string", foreground: "a31515" },
      { token: "delimiter.column", foreground: "b8860b", fontStyle: "bold" },
      { token: "delimiter.row", foreground: "c41e3a", fontStyle: "bold" },
      { token: "delimiter.space", foreground: "999999" },
      { token: "identifier", foreground: "001080" },
    ],
    colors: {
      "editor.background": "#ffffff",
    },
  });
}


