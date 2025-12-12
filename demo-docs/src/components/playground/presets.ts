export type HwpeqPreset = Readonly<{
  id: string;
  name: string;
  description?: string;
  hwpeq: string;
}>;

export const PLAYGROUND_PRESETS: readonly HwpeqPreset[] = [
  {
    id: "default",
    name: "기본 예제",
    description: "분수",
    hwpeq: "{a+b} over {c+d}",
  },
  {
    id: "fraction",
    name: "분수",
    description: "over / atop",
    hwpeq: "{a+b} over {c+d}",
  },
  {
    id: "sqrt",
    name: "제곱근",
    description: "sqrt",
    hwpeq: "sqrt{x^2 + y^2}",
  },
  {
    id: "sum",
    name: "합",
    description: "sum from/to",
    hwpeq: "sum from{i=1} to{n} i^2",
  },
  {
    id: "integral",
    name: "적분",
    description: "int from/to",
    hwpeq: "int from{0} to{inf} e^{-x^2} dx",
  },
  {
    id: "matrix",
    name: "행렬",
    description: "matrix (&, #)",
    hwpeq: "matrix{1 & 2 & 3 # 4 & 5 & 6}",
  },
] as const;

export const DEFAULT_PRESET_ID: HwpeqPreset["id"] = "default";

export function findPresetById(id: string | null | undefined): HwpeqPreset | undefined {
  if (!id) return undefined;
  return PLAYGROUND_PRESETS.find((p) => p.id === id);
}


