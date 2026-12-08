// glyphEffect: a wave and a decaying shake, per glyph, in one draw batch
import { Application, BitmapText, Color, loader, timer } from 'melonjs';
import { makeBitmapFont } from '../../shared/font-bitmap.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#1a1030' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#1a1030');

  const font = makeBitmapFont();
  await loader.preload([{ name: 'sample', type: 'image', src: font.image.toDataURL() }], undefined, false);
  const settings = { font: 'sample', fontData: font.fnt, textAlign: 'center' } as const;

  const title = new BitmapText(320, 70, { ...settings, size: 2, text: 'WAVING TITLE LINE', fillStyle: new Color().parseCSS('#ffd23f') });
  app.world.addChild(title, 1);
  // Phase from the glyph's POSITION (ctx.x), not its index, so the wavelength is fixed in pixels.
  // Round the offsets: whole pixels step cleanly when the frame is upscaled.
  title.glyphEffect = (out, ctx) => {
    out.offsetY = Math.round(Math.sin(ctx.time * 0.005 + ctx.x * 0.02) * 10);
    // A per-glyph tint multiplies the label's own fill.
    const k = 0.5 + 0.5 * Math.sin(ctx.time * 0.004 + ctx.x * 0.012);
    out.tint.setColor(255, 160 + k * 95, 120 + k * 135);
  };

  const banner = new BitmapText(320, 210, { ...settings, size: 2, text: 'CAPSIZED!', fillStyle: new Color().parseCSS('#ff5a5a') });
  app.world.addChild(banner, 1);

  // A shake: each glyph picks its own direction, held for a tick, and the whole thing decays.
  const angle = (i: number, tick: number) => {
    const h = Math.sin(i * 127.1 + tick * 311.7) * 43758.5453;
    return (h - Math.floor(h)) * Math.PI * 2;
  };
  const impact = (amplitude: number, durationMs: number, rate: number) => {
    let start: number | undefined; // ctx.time on the first call: the label's clock never resets
    return (out: { offsetX: number; offsetY: number }, ctx: { time: number; index: number }) => {
      start ??= ctx.time;
      const t = ctx.time - start;
      const left = 1 - t / durationMs;
      if (left <= 0) return;
      const amp = amplitude * left * left;
      const tick = (t / 1000) * rate;
      const held = Math.floor(tick);
      const k = tick - held;
      const a = angle(ctx.index, held);
      const b = angle(ctx.index, held + 1);
      out.offsetX = Math.round((Math.sin(a) + (Math.sin(b) - Math.sin(a)) * k) * amp);
      out.offsetY = Math.round((Math.cos(a) + (Math.cos(b) - Math.cos(a)) * k) * amp);
    };
  };
  // A new impact each time a hit lands: it measures from its own first call.
  banner.glyphEffect = impact(6, 650, 24);
  timer.setInterval(() => (banner.glyphEffect = impact(6, 650, 24)), 1800);

  stage.caption('BitmapText.glyphEffect(out, ctx)');
});
