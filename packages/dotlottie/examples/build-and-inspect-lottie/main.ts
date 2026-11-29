// zip a manifest and animations, load the bytes, read the manifest back
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { lottieJson, type JsonAsset } from '../../shared/assets.ts';
import { caption, checkbox, codeBlock } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';
import { zipDotLottie } from '../../shared/zip.ts';

const POOL: JsonAsset[] = ['snail', 'hourglass', 'dancing-star', 'waves'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 280 });
  const chosen = new Set<JsonAsset>(['snail', 'hourglass']);
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, loop: true, autoplay: true }));
  const label = caption(stage, '');
  const pre = codeBlock(stage, '');

  const rebuild = async (): Promise<void> => {
    const ids = POOL.filter((id) => chosen.has(id));
    if (!ids.length) return;
    const files: Record<string, string | object> = {
      'manifest.json': { version: '2', generator: 'showcases', animations: ids.map((id) => ({ id })) },
    };
    for (const id of ids) files[`a/${id}.json`] = await lottieJson(id);
    if (stage.disposed) return;
    dotLottie.load({ data: zipDotLottie(files), loop: true, autoplay: true });
  };
  dotLottie.addEventListener('load', () => {
    label.textContent = `active ${dotLottie.activeAnimationId} of ${dotLottie.manifest?.animations.length}`;
    if (pre) pre.textContent = JSON.stringify(dotLottie.manifest, null, 2);
  });
  for (const id of POOL) {
    checkbox(stage, id, chosen.has(id), (on) => {
      if (on) chosen.add(id);
      else chosen.delete(id);
      void rebuild();
    });
  }
  void rebuild();

  if (stage.preview) {
    let n = 0;
    stage.repeat(async () => {
      await stage.wait(2200);
      chosen.clear();
      for (const id of POOL.slice(n % 2 ? 1 : 0, (n % 2 ? 1 : 0) + 2)) chosen.add(id);
      n++;
      await rebuild();
    }, 0);
  }
  return stage.dispose;
};

export default mount;
