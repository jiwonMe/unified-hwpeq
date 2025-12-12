export function stripParseErrorPrefix(message: string): string {
  // unified-hwpeq ParseError는 다음 형식의 message를 생성합니다:
  // "Parse error at line X, column Y: <detail>"
  const cleaned = message.replace(/^Parse error at line \d+,\s*column \d+:\s*/i, "");
  return cleaned.trim().length > 0 ? cleaned : message;
}


