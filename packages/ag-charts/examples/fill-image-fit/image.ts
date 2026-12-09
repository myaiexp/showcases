// Painted image: a striped sunset drawn on a canvas, as a data URL

/** Paints a width by height picture of a sun over stripes and returns it as a PNG data URL. */
export function paintImage(width: number, height: number): string {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const g = canvas.getContext('2d')!;
  const sky = g.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#2b1a5c');
  sky.addColorStop(0.6, '#d9534f');
  sky.addColorStop(1, '#f5d76e');
  g.fillStyle = sky;
  g.fillRect(0, 0, width, height);
  g.fillStyle = '#fff3c4';
  g.beginPath();
  g.arc(width * 0.5, height * 0.62, height * 0.28, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = 'rgba(20, 10, 40, 0.55)';
  for (let y = height * 0.7; y < height; y += 7) g.fillRect(0, y, width, 3);
  return canvas.toDataURL('image/png');
}
