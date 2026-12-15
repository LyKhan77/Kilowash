import { Easing, interpolate, spring } from "remotion";
import { BRAND } from "./brand";

export const C = BRAND.colors;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Clamped cubic in-out tween of frame f from [a,b] to [from,to]. */
export const ease = (f: number, a: number, b: number, from: number, to: number) =>
  interpolate(f, [a, b], [from, to], { ...clamp, easing: Easing.inOut(Easing.cubic) });

/** Springy 0..1 entrance starting at frame `delay`. */
export const pop = (f: number, fps: number, delay = 0, damping = 14) =>
  spring({ frame: f - delay, fps, config: { damping, stiffness: 165, mass: 0.72 } });

/** Click ripple progress 0..1 during `len` frames after `at`, else 0. */
export const rip = (f: number, at: number, len = 18) => (f >= at && f <= at + len ? (f - at) / len : 0);

/** True for a short "pressed" window after `at`. */
export const pressed = (f: number, at: number, len = 8) => f >= at && f <= at + len;

/** Eased cursor path through [frame, x, y] keys. Frames must strictly increase: build them with at(fraction). */
export const track = (f: number, keys: [number, number, number][]) => {
  const fr = keys.map((k) => k[0]);
  const o = { ...clamp, easing: Easing.inOut(Easing.cubic) };
  return { x: interpolate(f, fr, keys.map((k) => k[1]), o), y: interpolate(f, fr, keys.map((k) => k[2]), o) };
};
