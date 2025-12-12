export type ShareDecodeResult =
  | { ok: true; hwpeq: string }
  | { ok: false; reason: "missing" | "invalid" | "too_long" };

const HWPEQ_QUERY_KEY = "hwpeq";

// 너무 긴 URL은 브라우저/프록시에서 잘릴 수 있어 적당히 제한합니다.
export const MAX_SHARE_QUERY_LENGTH = 3000;

export function encodeHwpeqToQueryValue(hwpeq: string): string {
  return encodeURIComponent(hwpeq);
}

export function decodeHwpeqFromQueryValue(value: string): ShareDecodeResult {
  if (!value) return { ok: false, reason: "missing" };
  // URLSearchParams.get()은 이미 디코딩된 문자열을 반환합니다.
  return { ok: true, hwpeq: value };
}

export function getHwpeqFromCurrentUrl(): ShareDecodeResult {
  const url = new URL(window.location.href);
  const raw = url.searchParams.get(HWPEQ_QUERY_KEY);
  if (!raw) return { ok: false, reason: "missing" };
  // 길이 체크는 인코딩 기준으로 수행 (실제 URL 길이에 더 가깝습니다)
  if (encodeHwpeqToQueryValue(raw).length > MAX_SHARE_QUERY_LENGTH) return { ok: false, reason: "too_long" };
  return decodeHwpeqFromQueryValue(raw);
}

export function buildShareUrl(hwpeq: string): { ok: true; url: string } | { ok: false; reason: "too_long" } {
  const encodedLen = encodeHwpeqToQueryValue(hwpeq).length;
  if (encodedLen > MAX_SHARE_QUERY_LENGTH) return { ok: false, reason: "too_long" };

  const url = new URL(window.location.href);
  // 여기서는 raw 값을 넣고, URLSearchParams가 안전하게 인코딩하도록 맡깁니다.
  url.searchParams.set(HWPEQ_QUERY_KEY, hwpeq);
  return { ok: true, url: url.toString() };
}

export function syncHwpeqToUrl(hwpeq: string): { ok: true } | { ok: false; reason: "too_long" } {
  const encodedLen = encodeHwpeqToQueryValue(hwpeq).length;
  const url = new URL(window.location.href);

  if (encodedLen > MAX_SHARE_QUERY_LENGTH) {
    url.searchParams.delete(HWPEQ_QUERY_KEY);
    window.history.replaceState({}, "", url.toString());
    return { ok: false, reason: "too_long" };
  }

  url.searchParams.set(HWPEQ_QUERY_KEY, hwpeq);
  window.history.replaceState({}, "", url.toString());
  return { ok: true };
}


