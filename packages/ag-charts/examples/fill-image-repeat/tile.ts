// Painted tile: a small checked tile drawn on a canvas, as a data URL

/** Paints a size by size tile and returns it as a PNG data URL. */
export function paintTile(size: number): string {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const g = canvas.getContext('2d')!;
  g.fillStyle = '#4a90e2';
  g.fillRect(0, 0, size, size);
  g.fillStyle = '#9fd3ff';
  g.fillRect(0, 0, size / 2, size / 2);
  g.fillRect(size / 2, size / 2, size / 2, size / 2);
  g.fillStyle = '#ffd86f';
  g.beginPath();
  g.arc(size / 2, size / 2, size / 6, 0, Math.PI * 2);
  g.fill();
  return canvas.toDataURL('image/png');
}
