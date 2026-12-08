// An attach plugin: an asset made in code, asynchronously, with redraw() once it is ready
import { type TegakiPlugin, TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

/** A five-point star drawn on an OffscreenCanvas, handed over as an ImageBitmap. */
function makeStar(size: number): Promise<ImageBitmap> {
  const canvas = new OffscreenCanvas(size, size);
  const g = canvas.getContext('2d')!;
  g.fillStyle = '#ffd24d';
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = (i % 2 ? 0.2 : 0.48) * size;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    g.lineTo(size / 2 + Math.cos(a) * r, size / 2 + Math.sin(a) * r);
  }
  g.fill();
  return createImageBitmap(canvas);
}

/** Stamps the star at every pen once `load()` has finished. */
function stamps(load: () => Promise<ImageBitmap>, onState: (ready: boolean) => void): TegakiPlugin {
  let star: ImageBitmap | null = null;
  const redraws = new Set<() => void>(); // one per engine the plugin is attached to
  return {
    name: 'async-star-stamp',
    attach({ redraw }) {
      redraws.add(redraw);
      if (redraws.size === 1) {
        load().then((image) => {
          if (redraws.size === 0) return image.close();
          star = image;
          onState(true);
          for (const r of redraws) r(); // paused or controlled time would never draw it otherwise
        }, () => undefined);
      }
      return () => {
        redraws.delete(redraw);
        if (redraws.size > 0) return;
        star?.close();
        star = null;
        onState(false);
      };
    },
    overlay({ ctx, frame, fontSize }) {
      if (!star) return; // nothing to draw until the asset exists
      const size = fontSize * 0.5;
      for (const { head } of frame.active) ctx.drawImage(star, head.x - size / 2, head.y - size / 2, size, size);
    },
  };
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Time is controlled here, so nothing redraws on its own: the stars appear the moment redraw() runs, 1.5s after mounting. Drag the slider meanwhile.' });
  const box = stage.pane();
  box.style.fontSize = stage.preview ? '54px' : '120px';

  // The star takes 1.5s to "arrive". stage.wait rejects if the stage is disposed meanwhile.
  const slow = async (): Promise<ImageBitmap> => (await stage.wait(1500), makeStar(48));
  const plugin = stamps(slow, (ready) => stage.say(ready ? 'attach: asset ready → redraw()' : 'attach: waiting for the asset…'));

  const engine = stage.own(new TegakiEngine(box, { text: 'stars', font: caveat, time: 0.8, plugins: [plugin] }));
  const seek = stage.slider('time (s)', { min: 0, max: 3, step: 0.01, value: 0.8, onInput: (t) => engine.update({ time: t }) });
  if (stage.preview) stage.frame((t) => engine.update({ time: engine.duration * (0.5 - 0.5 * Math.cos(t / 1400)) }));
  void seek;

  stage.say('attach: waiting for the asset…');
  return stage.dispose;
};

export default mount;
