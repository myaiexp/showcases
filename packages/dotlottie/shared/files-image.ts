// A PNG painted in code, and a Lottie animation that references it (scaffolding)
import { animation, group, keys, rgb, shapeLayer, transform, type Json } from './lottie.ts';

/** Paints a 200×200 badge and returns its PNG bytes. */
export async function badgePng(): Promise<Uint8Array> {
  const canvas = new OffscreenCanvas(200, 200);
  const g = canvas.getContext('2d')!;
  const grad = g.createLinearGradient(0, 0, 200, 200);
  grad.addColorStop(0, '#f97316');
  grad.addColorStop(1, '#db2777');
  g.fillStyle = grad;
  g.beginPath();
  g.roundRect(8, 8, 184, 184, 40);
  g.fill();
  g.fillStyle = '#fff';
  g.font = 'bold 90px sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('PNG', 100, 108);
  const blob = await canvas.convertToBlob({ type: 'image/png' });
  return new Uint8Array(await blob.arrayBuffer());
}

/** One image layer that spins gently. `u` + `p` is where the asset says the file lives (`e: 0`, not embedded). */
export function imageAnimation(u: string, p: string): Json {
  const image: Json = {
    ty: 2, nm: 'badge', ind: 2, refId: 'badge', ip: 0, op: 90, st: 0, sr: 1,
    ks: transform({ p: [250, 250], a: [100, 100], r: keys([[0, -12], [45, 12], [90, -12]]), s: [180, 180] }),
  };
  const dot = shapeLayer('dot', [group('dot', [{ ty: 'el', p: { a: 0, k: [0, 0] }, s: { a: 0, k: [30, 30] } }, { ty: 'fl', c: { a: 0, k: rgb('#5eead4') }, o: { a: 0, k: 100 } }])], { p: [60, 60] });
  return animation({ w: 500, h: 500, fr: 30, op: 90, layers: [dot, image], assets: [{ id: 'badge', w: 200, h: 200, u, p, e: 0 }] });
}
