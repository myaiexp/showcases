// markers(): a table of an animation's markers, each row plays its range
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { lottieJson, type JsonAsset } from '../../shared/assets.ts';
import { caption, select } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const FILES = ['test', 'lolo-boss', 'swinging'] as const satisfies readonly JsonAsset[];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300 });
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: await lottieJson('test'), loop: true, autoplay: true }));
  const label = caption(stage, '');
  const table = document.createElement('table');
  table.style.cssText = 'font:12px ui-monospace,monospace;color:var(--fg-2);border-collapse:collapse;min-width:300px';
  if (!stage.preview) stage.box.append(table);

  const draw = (): void => {
    table.replaceChildren();
    const rows = dotLottie.markers(); // [{ name, start, end }, …] in frames
    label.textContent = `${rows.length} markers · ${dotLottie.totalFrames} frames`;
    const head = table.insertRow();
    for (const h of ['name', 'start', 'end']) head.insertCell().textContent = h;
    for (const m of rows) {
      const tr = table.insertRow();
      tr.style.cursor = 'pointer';
      tr.title = `setMarker(${JSON.stringify(m.name)})`;
      tr.onclick = () => dotLottie.setMarker(m.name);
      for (const v of [JSON.stringify(m.name), m.start, m.end]) tr.insertCell().textContent = String(v);
    }
    for (const td of table.querySelectorAll('td')) td.style.padding = '2px 14px';
  };
  dotLottie.addEventListener('load', draw);

  select(stage, 'animation', FILES, async (name) => {
    dotLottie.load({ data: await lottieJson(name), loop: true, autoplay: true });
  });
  if (stage.preview) {
    let n = 0;
    stage.repeat(async () => {
      const names = dotLottie.markers().map((m) => m.name);
      if (names.length) dotLottie.setMarker(names[n++ % names.length]!);
      await stage.wait(1500);
    }, 0);
  }
  return stage.dispose;
};

export default mount;
