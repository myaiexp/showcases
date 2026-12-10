// Draws small pictures on a 2D canvas and returns them as data: URLs the Phaser loader can take
export function drawUrl(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void): string {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d')!);
  return canvas.toDataURL('image/png');
}

/** A rounded colour tile with a number on it. */
export function tileUrl(n: number, size = 64): string {
  return drawUrl(size, size, (c) => {
    c.fillStyle = `hsl(${(n * 37) % 360} 70% 60%)`;
    c.beginPath();
    c.roundRect(2, 2, size - 4, size - 4, 12);
    c.fill();
    c.fillStyle = '#0f131a';
    c.font = `bold ${size * 0.45}px monospace`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(String(n), size / 2, size / 2 + 2);
  });
}
