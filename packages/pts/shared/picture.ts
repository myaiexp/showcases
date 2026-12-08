// Sample data: a small landscape painted on a canvas in code, returned as a data: URL (no image file is loaded)
export const PICTURE_W = 320;
export const PICTURE_H = 220;

/** A sunset over layered hills and a town, with a fixed pseudo-random sprinkle of stars. */
export function paintPicture(): string {
  const cv = document.createElement('canvas');
  cv.width = PICTURE_W;
  cv.height = PICTURE_H;
  const g = cv.getContext('2d')!;

  const sky = g.createLinearGradient(0, 0, 0, PICTURE_H * 0.7);
  sky.addColorStop(0, '#1b1f5e');
  sky.addColorStop(0.45, '#c2417a');
  sky.addColorStop(0.8, '#ff9a4d');
  sky.addColorStop(1, '#ffe08a');
  g.fillStyle = sky;
  g.fillRect(0, 0, PICTURE_W, PICTURE_H);

  g.fillStyle = '#fff4cc';
  for (let i = 0; i < 40; i++) g.fillRect((Math.sin(i * 12.9898) * 43758.5453 % 1 + 1) % 1 * PICTURE_W, (Math.sin(i * 78.233) * 12345.6789 % 1 + 1) % 1 * PICTURE_H * 0.4, 1.5, 1.5);

  const sun = g.createRadialGradient(220, 120, 4, 220, 120, 46);
  sun.addColorStop(0, '#ffffff');
  sun.addColorStop(0.35, '#ffe9a8');
  sun.addColorStop(1, 'rgba(255,200,120,0)');
  g.fillStyle = sun;
  g.fillRect(150, 60, 140, 140);

  const hills: [string, number, number, number][] = [
    ['#6b2d6b', 0.62, 0.05, 1.3],
    ['#3a2260', 0.72, 0.07, 2.1],
    ['#1b1440', 0.84, 0.06, 0.4],
  ];
  for (const [colour, base, amp, phase] of hills) {
    g.fillStyle = colour;
    g.beginPath();
    g.moveTo(0, PICTURE_H);
    for (let x = 0; x <= PICTURE_W; x += 4) g.lineTo(x, PICTURE_H * (base + amp * Math.sin(x * 0.02 + phase) + amp * 0.5 * Math.sin(x * 0.05 + phase * 2)));
    g.lineTo(PICTURE_W, PICTURE_H);
    g.fill();
  }

  // a row of little lit windows on the front hill
  for (let i = 0; i < 18; i++) {
    const x = 20 + i * 16;
    const h = 12 + ((i * 37) % 22);
    g.fillStyle = '#0d0a24';
    g.fillRect(x, PICTURE_H - h - 6, 12, h + 6);
    g.fillStyle = i % 3 ? '#ffd166' : '#7fd3ff';
    g.fillRect(x + 3, PICTURE_H - h, 3, 3);
    g.fillRect(x + 7, PICTURE_H - h + 6, 3, 3);
  }
  return cv.toDataURL('image/png');
}
