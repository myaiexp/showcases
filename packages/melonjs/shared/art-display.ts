// Test cards and pixel art for the display and scaling examples (sample data)
import { makeCanvas } from './art-props.ts';

/** A test card: grid lines, a circle (which ovals when stretched), corner marks. */
export function paintGrid(w: number, h: number): HTMLCanvasElement {
  const [canvas, g] = makeCanvas(w, h);
  g.fillStyle = '#1c2a44';
  g.fillRect(0, 0, w, h);
  g.strokeStyle = '#3d5a8c';
  g.lineWidth = 1;
  for (let x = 0; x <= w; x += 20) {
    g.beginPath();
    g.moveTo(x + 0.5, 0);
    g.lineTo(x + 0.5, h);
    g.stroke();
  }
  for (let y = 0; y <= h; y += 20) {
    g.beginPath();
    g.moveTo(0, y + 0.5);
    g.lineTo(w, y + 0.5);
    g.stroke();
  }
  g.strokeStyle = '#ffd23f';
  g.lineWidth = 3;
  g.beginPath();
  g.arc(w / 2, h / 2, Math.min(w, h) * 0.42, 0, Math.PI * 2);
  g.stroke();
  g.strokeRect(1.5, 1.5, w - 3, h - 3);
  g.fillStyle = '#ff5a5a';
  for (const [x, y] of [[0, 0], [w - 14, 0], [0, h - 14], [w - 14, h - 14]] as const) g.fillRect(x, y, 14, 14);
  return canvas;
}

/** A 16x16 pixel-art heart, drawn from a string map, for nearest versus linear sampling. */
export function paintPixelHeart(): HTMLCanvasElement {
  const rows = [
    '................',
    '..xxxx....xxxx..',
    '.xrrrrx..xrrrrx.',
    'xrrwwrrxxrrrrrrx',
    'xrrwrrrrrrrrrrrx',
    'xrrrrrrrrrrrrrrx',
    'xrrrrrrrrrrrrrrx',
    '.xrrrrrrrrrrrrx.',
    '..xrrrrrrrrrrx..',
    '...xrrrrrrrrx...',
    '....xrrrrrrx....',
    '.....xrrrrx.....',
    '......xrrx......',
    '.......xx.......',
    '................',
    '................',
  ];
  const colors: Record<string, string> = { x: '#4a0f1c', r: '#e02848', w: '#ffb0c0' };
  const [canvas, g] = makeCanvas(16, 16);
  rows.forEach((row, y) => [...row].forEach((c, x) => {
    if (c === '.') return;
    g.fillStyle = colors[c] as string;
    g.fillRect(x, y, 1, 1);
  }));
  return canvas;
}
