// Storm Jar weather logic: how intensity (0..1) and a strike's distance map to sound and light
export const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/** Rain bed level in dB: a hush at 0, a steady wash at 1. */
export const rainDb = (i: number): number => lerp(-60, -22, Math.pow(clamp01(i), 0.8));
/** The rain's low-pass cutoff: dull and soft when light, brighter when heavy (kept under 7 kHz). */
export const rainCutoff = (i: number): number => lerp(700, 4800, clamp01(i));
/** Chance that a 16th-note slot lets a droplet fall. */
export const dropProbability = (i: number): number => lerp(0.04, 0.9, Math.pow(clamp01(i), 1.3));
/** Wind bed level in dB. */
export const windDb = (i: number): number => lerp(-52, -26, clamp01(i));
/** How far the gust LFO swings (0 steady .. 1 full gusts). */
export const windDepth = (i: number): number => lerp(0.3, 1, clamp01(i));
/** Chance per bar of a self-thrown strike: none at or under 0.6. */
export const thunderProbability = (i: number): number => Math.max(0, 1.5 * (clamp01(i) - 0.6));

/** Distance of a strike from the jar's sky position: 0 on the far hills, 1 on the near meadow. */
export const closeness = (skyY: number): number => clamp01((skyY - 0.08) / 0.6);
/** Seconds between the flash and the thunder: sound is slow, and farther is later. */
export const thunderDelay = (near: number): number => lerp(3.4, 0.12, clamp01(near));
/** Cutoff of the thunder's dark filter: far thunder loses everything but the rumble. */
export const thunderCutoff = (near: number): number => lerp(240, 2400, clamp01(near));
/** Thunder loudness (velocity 0..1). */
export const thunderVelocity = (near: number): number => lerp(0.32, 1, clamp01(near));
/** How long the thunder envelope is held, in seconds: far thunder rolls on longer. */
export const thunderHold = (near: number): number => lerp(2.2, 0.8, clamp01(near));
/** How much of the jar a bolt lights: near strikes flood it, far ones flicker. */
export const flashPower = (near: number): number => lerp(0.35, 1, clamp01(near));

const WORDS = ['Still', 'Drizzle', 'Rain', 'Downpour', 'Storm'];
/** A word for the dial's reading. */
export const intensityWord = (i: number): string => WORDS[Math.min(WORDS.length - 1, Math.floor(clamp01(i) * WORDS.length))]!;

// ---- the card's scripted performance -----------------------------------------------------------
export const CARD_SECONDS = 10;
const smooth = (t: number): number => t * t * (3 - 2 * t);
/** Intensity over the card: a drizzle building to a downpour. */
export const cardIntensity = (t: number): number => lerp(0.12, 0.95, smooth(clamp01(t / 9)));
/** Two taps on the sky: seconds in, across (0..1) and down (0..1 of the jar). */
export const CARD_STRIKES: readonly { t: number; x: number; y: number }[] = [
  { t: 4.4, x: 0.3, y: 0.4 },
  { t: 7.0, x: 0.72, y: 0.55 },
];
