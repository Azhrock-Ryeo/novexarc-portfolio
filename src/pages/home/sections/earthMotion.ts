// One drag across the interactive area = one 60-second video rotation.
export const SECONDS_PER_DRAG = 60;
export const MAX_SPEED = 12;
export const DECAY_SECONDS = 0.65;
export type PointerSample = { x: number; time: number };
export const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value));
export const wrapTime = (time: number, duration: number) => duration > 0 ? ((time % duration) + duration) % duration : 0;
export const decaySpeed = (speed: number, dt: number) => 1 + (speed - 1) * Math.exp(-dt / DECAY_SECONDS);

// Exact integration makes recovery independent of display refresh rate.
export function coastStep(speed: number, dt: number) {
  const fraction = Math.exp(-dt / DECAY_SECONDS);
  return { speed: 1 + (speed - 1) * fraction, advance: dt + (speed - 1) * DECAY_SECONDS * (1 - fraction) };
}

export function releaseVelocity(samples: PointerSample[], now: number, secondsPerPixel: number) {
  const last = samples.at(-1);
  if (!last || now - last.time > 120) return 0; // A held-still pointer must not launch a stale flick.
  const recent = samples.filter((sample) => last.time - sample.time <= 120);
  if (recent.length < 2) return 0;
  const first = recent[0];
  const seconds = (last.time - first.time) / 1000;
  if (seconds < 0.008) return 0;
  return clamp((last.x - first.x) / seconds * secondsPerPixel, -MAX_SPEED, MAX_SPEED);
}
