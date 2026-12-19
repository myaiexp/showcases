// Particle Type: renders a word with a bold system font and samples its ink on a grid
export interface Sampled {
  pts: { x: number; y: number }[];
  step: number;
}

const FONT = '"Helvetica Neue", "Segoe UI", ui-sans-serif, system-ui, Arial, sans-serif';

/** Draws `word` centred on a w x h canvas, then picks up to `max` ink points on an even grid. */
export function sampleWord(word: string, w: number, h: number, max: number): Sampled {
  const cv = document.createElement('canvas');
  cv.width = Math.max(1, Math.round(w));
  cv.height = Math.max(1, Math.round(h));
  const g = cv.getContext('2d', { willReadFrequently: true });
  if (!g) return { pts: [], step: 4 };
  g.font = `900 100px ${FONT}`;
  const m = g.measureText(word);
  const asc100 = m.actualBoundingBoxAscent || 72;
  // fit about 80% of the width and 55% of the height, so the strokes come out tall
  const size = Math.min((0.8 * cv.width * 100) / Math.max(1, m.width), (0.55 * cv.height * 100) / asc100);
  g.font = `900 ${size}px ${FONT}`;
  g.textBaseline = 'alphabetic';
  g.textAlign = 'center';
  g.fillStyle = '#fff';
  const mm = g.measureText(word);
  g.fillText(word, cv.width / 2, cv.height / 2 + (mm.actualBoundingBoxAscent - mm.actualBoundingBoxDescent) / 2);
  const { data } = g.getImageData(0, 0, cv.width, cv.height);
  const W = cv.width;

  let ink = 0;
  for (let i = 3; i < data.length; i += 4) if (data[i]! > 127) ink++;
  // neighbours sit one core-width apart; a short word on a big stage stops at 9px and leaves dots spare
  let step = Math.min(9, Math.max(2.2, Math.sqrt(ink / max)));
  const cap = step >= 9;
  let pts: Sampled['pts'] = [];
  for (let tries = 0; tries < 10; tries++) {
    pts = [];
    for (let y = step / 2; y < cv.height; y += step) {
      for (let x = step / 2; x < W; x += step) {
        if (data[(Math.floor(y) * W + Math.floor(x)) * 4 + 3]! > 127) pts.push({ x, y });
      }
    }
    if (pts.length <= max || cap) break;
    step *= Math.sqrt(pts.length / max) * 1.01;
  }
  return { pts: pts.slice(0, max), step };
}
