// Scene order & durations (seconds). Boundaries aligned to 120 BPM beat grid (0.50s beats, 2.50s reveal drop).
export type SceneId =
  | "hook"
  | "reveal"
  | "washSpin"
  | "dryingStudio"
  | "clarify"
  | "pdfSpin"
  | "videoBulk"
  | "roomUx"
  | "outro"
  | "gifLoad"
  | "gifCycle"
  | "gifCollect";

export type Cut = { id: SceneId; sec: number }[];
export type CutName = "master" | "cut" | "gif";

export const CUTS: Record<CutName, { total: number; scenes: Cut }> = {
  master: {
    total: 52.0,
    scenes: [
      { id: "hook", sec: 2.5 },
      { id: "reveal", sec: 3.5 },
      { id: "washSpin", sec: 7.5 },
      { id: "dryingStudio", sec: 6.5 },
      { id: "clarify", sec: 6.5 },
      { id: "pdfSpin", sec: 7.5 },
      { id: "videoBulk", sec: 6.5 },
      { id: "roomUx", sec: 6.0 },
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
      { id: "dryingStudio", sec: 3.5 },
      { id: "outro", sec: 3.5 },
    ],
  },
  gif: {
    total: 12.0,
    scenes: [
      { id: "gifLoad", sec: 4.0 },
      { id: "gifCycle", sec: 4.0 },
      { id: "gifCollect", sec: 4.0 },
    ],
  },
};

for (const [name, c] of Object.entries(CUTS)) {
  const sum = c.scenes.reduce((s, x) => s + x.sec, 0);
  if (Math.abs(sum - c.total) > 1e-6) {
    throw new Error(`cut ${name}: scenes sum ${sum}s, expected ${c.total}s`);
  }
}
