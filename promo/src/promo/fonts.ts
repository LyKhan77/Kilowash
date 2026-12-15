// Load Space Grotesk & JetBrains Mono before rendering frame 0 so Remotion never falls back to system fonts.
import { continueRender, delayRender } from "remotion";

const CSS_URL =
  "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;700&family=Space+Grotesk:wght@500;700;800&display=block";
const FACES = [
  "500 16px 'Space Grotesk'",
  "700 16px 'Space Grotesk'",
  "800 16px 'Space Grotesk'",
  "500 16px 'JetBrains Mono'",
  "700 16px 'JetBrains Mono'",
];

if (typeof document !== "undefined" && !document.getElementById("promo-fonts")) {
  const handle = delayRender("Loading KILOWASH fonts");
  const link = document.createElement("link");
  link.id = "promo-fonts";
  link.rel = "stylesheet";
  link.href = CSS_URL;
  link.onload = () =>
    Promise.all(FACES.map((face) => document.fonts.load(face))).finally(() => continueRender(handle));
  link.onerror = () => continueRender(handle);
  document.head.appendChild(link);
}
