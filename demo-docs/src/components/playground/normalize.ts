export function normalizeHwpeqSingleLine(input: string): string {
  return (
    input
      // 줄바꿈을 공백으로 치환
      .replace(/\r?\n/g, " ")
      // 탭도 공백으로 통일
      .replace(/\t/g, " ")
      // 연속 공백 축소
      .replace(/\s{2,}/g, " ")
      .trim()
  );
}


