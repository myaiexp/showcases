// Paints a brick wall with brass studs: colour, and normals with a gloss mask

const W = 480;
const H = 270;

/** Height of the wall surface at a pixel, 0..1, and whether it is a brass stud. */
function surface(x: number, y: number): { h: number; stud: boolean } {
  // Studs: hemispheres on a grid, the only shiny metal on the wall.
  const sx = ((x + 60) % 120) - 60;
  const sy = ((y + 45) % 90) - 45;
  const r = Math.hypot(sx, sy);
  if (r < 11) return { h: 0.6 + 0.4 * Math.sqrt(1 - (r / 11) ** 2), stud: true };
  // Bricks 60x30, every other row shifted by half a brick; mortar sinks between them.
  const row = Math.floor(y / 30);
  const bx = (x + (row % 2) * 30) % 60;
  const by = y % 30;
  const edge = Math.min(bx, 60 - bx, by, 30 - by);
  const mortar = Math.min(1, edge / 4);
  const grain = 0.04 * Math.sin(x * 0.9 + y * 0.3) * Math.sin(y * 1.3 - x * 0.2);
  return { h: 0.45 * mortar + grain, stud: false };
}

/**
 * The colour image (a canvas) and the normal map (an ImageBitmap built from raw pixels,
 * premultiplyAlpha 'none', so the gloss mask in alpha does not erase the directions).
 */
export async function paintWall(): Promise<{ colour: HTMLCanvasElement; normals: ImageBitmap }> {
  const colour = document.createElement('canvas');
  colour.width = W;
  colour.height = H;
  const cctx = colour.getContext('2d')!;
  const cpx = cctx.createImageData(W, H);
  const npx = new ImageData(W, H);
  const height = (x: number, y: number): number => surface(Math.min(W - 1, Math.max(0, x)), Math.min(H - 1, Math.max(0, y))).h;

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      const { h, stud } = surface(x, y);
      // Colour: warm bricks with per-brick variation, dark mortar, brass studs.
      const row = Math.floor(y / 30);
      const brick = Math.floor((x + (row % 2) * 30) / 60) + row * 7;
      const shade = 0.75 + 0.25 * Math.abs(Math.sin(brick * 12.9898));
      const [r, g, b] = stud ? [214, 168, 82] : h < 0.2 ? [70, 62, 58] : [150 * shade, 82 * shade, 62 * shade];
      cpx.data.set([r, g, b, 255], i);
      // Normal from the height gradient, packed to 0..255 (x right, y down, z out of the wall).
      const dx = (height(x + 1, y) - height(x - 1, y)) * 4;
      const dy = (height(x, y + 1) - height(x, y - 1)) * 4;
      const len = Math.hypot(dx, dy, 1);
      // Alpha is the gloss mask: brass shines, brick barely does.
      npx.data.set([(-dx / len) * 127 + 128, (-dy / len) * 127 + 128, (1 / len) * 127 + 128, stud ? 255 : 30], i);
    }
  }
  cctx.putImageData(cpx, 0, 0);
  const normals = await createImageBitmap(npx, { premultiplyAlpha: 'none' });
  return { colour, normals };
}
