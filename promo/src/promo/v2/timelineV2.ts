// Version 2 Real-UI Hybrid timeline — exact same 120 BPM beat grid (52s master, 28s cutdown, 12s GIF)
export type SceneIdV2 =
  | "hook"
  | "reveal"
  | "washSpin"
  | "dryingStudio"
  | "clarify"
  | "pdfSpin"
  | "dayNight"
  | "powerPack"
  | "outro"
  | "gifRealLoad"
  | "gifRealSpin"
  | "gifRealCollect";

export type CutV2 = { id: SceneIdV2; sec: number }[];
export type CutNameV2 = "master" | "cut" | "gif";

export const CUTS_V2: Record<CutNameV2, { total: number; scenes: CutV2 }> = {
  master: {
    total: 52.0,
    scenes: [
      { id: "hook", sec: 2.5 },
      { id: "reveal", sec: 3.5 },
      { id: "washSpin", sec: 7.5 },
      { id: "dryingStudio", sec: 6.5 },
      { id: "clarify", sec: 6.5 },
      { id: "pdfSpin", sec: 7.5 },
      { id: "dayNight", sec: 6.5 },
      { id: "powerPack", sec: 6.0 },
      { id: "outro", sec: 5.5 },
    ],
  },
  cut: {
    total: 28.0,
    scenes: [
      { id: "hook", sec: 2.5 },
      { id: "reveal", sec: 3.0 },
      { id: "washSpin", sec: 5.5 },
      { id: "clarify", sec: 4.5 },
      { id: "pdfSpin", sec: 5.5 },
      { id: "dayNight", sec: 3.5 },
      { id: "outro", sec: 3.5 },
    ],
  },
  gif: {
    total: 12.0,
    scenes: [
      { id: "gifRealLoad", sec: 4.0 },
      { id: "gifRealSpin", sec: 4.0 },
      { id: "gifRealCollect", sec: 4.0 },
    ],
  },
};

for (const [name, c] of Object.entries(CUTS_V2)) {
  const sum = c.scenes.reduce((s, x) => s + x.sec, 0);
  if (Math.abs(sum - c.total) > 1e-6) {
    throw new Error(`v2 cut ${name}: scenes sum ${sum}s, expected ${c.total}s`);
  }
}
