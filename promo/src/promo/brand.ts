// KILOWASH // SYS-24H — Verified tokens & claims ledger (see docs/superpowers/specs/2026-12-16-promo-video-and-readme-design.md)
export const BRAND = {
  name: "KILOWASH",
  badge: "SYS-24H",
  tagline: "In-browser AI cutouts & exact-size compression.",
  problems: [
    "Sketchy online converters.",
    "Upload limit: 2 MB max.",
    "Your files on someone's server.",
  ],
  chips: ["0 SERVER UPLOADS", "WEBGPU AI", "IMG · GIF · VID · PDF"],
  stats: [
    ["0", "SERVER UPLOADS"],
    ["5", "SMART CYCLES"],
    ["100%", "IN-BROWSER"],
  ] as [string, string][],
  cta: {
    url: "https://kilowash-lee.vercel.app/",
    repo: "github.com/LyKhan77/Kilowash",
  },
  musicCredit: "Original procedural synth bed & Web-Audio-style laundromat SFX",
  music: { master: "promo_master.wav", cut: "promo_cut.wav" },
  // Exact tokens from src/index.css (Day & Night shifts)
  colors: {
    // Day Shift
    wall: "#ECE6DC",
    wallGrid: "rgba(17, 17, 17, 0.11)",
    ink: "#111111",
    machine: "#FFFDF8",
    machineSide: "#E5DFD3",
    panel: "#D8D3C8",
    card: "#FFFFFF",
    subtle: "#F7F4EE",
    muted: "#525252",
    // Night Shift
    nightBg: "#0B111A",
    nightWall: "#121A26",
    nightWallGrid: "rgba(148, 163, 184, 0.16)",
    nightInk: "#060A12",
    nightCard: "#162030",
    nightSubtle: "#1D293B",
    nightText: "#F8FAFC",
    nightMuted: "#CBD5E1",
    // 4 Official Cycle Accents
    wash: "#00E5FF",
    spin: "#FF5416",
    both: "#FFE600",
    clarify: "#22C55E",
    // Aliases matching skill kit
    bg: "#ECE6DC",
    surface: "#FFFFFF",
    elevated: "#FFFDF8",
    border: "#111111",
    borderStrong: "#111111",
    text: "#111111",
    text2: "#525252",
    text3: "#737373",
    accent: "#00E5FF",
    onAccent: "#111111",
  },
  fonts: {
    sans: "'Space Grotesk', system-ui, sans-serif",
    mono: "'JetBrains Mono', ui-monospace, monospace",
  },
} as const;
