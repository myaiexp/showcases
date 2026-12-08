// A plugin with an ink hook for the canvas and an svg hook for the exported file
import { expandBox, type TegakiPlugin, TegakiEngine, unionBoxes } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const SHADOW = { dx: 3, dy: 4, blur: 3, color: '#27d3ff' };

function shadow(withSvgHook: boolean): TegakiPlugin {
  return {
    name: 'svg-hook-shadow',
    bounds: ({ strokes }) => expandBox(unionBoxes(strokes.map((s) => s.path.bounds())), 14),
    // The canvas: a shadowed copy of the finished ink, laid under it.
    ink({ ctx }) {
      const copy = document.createElement('canvas');
      copy.width = ctx.canvas.width;
      copy.height = ctx.canvas.height;
      copy.getContext('2d')!.drawImage(ctx.canvas, 0, 0);
      const k = ctx.getTransform().a; // device px per CSS px
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = 'destination-over';
      Object.assign(ctx, { shadowColor: SHADOW.color, shadowBlur: SHADOW.blur * k, shadowOffsetX: SHADOW.dx * k, shadowOffsetY: SHADOW.dy * k });
      ctx.drawImage(copy, 0, 0);
    },
    // The file: the same shadow as an SVG filter around the ink.
    svg: withSvgHook
      ? (svg) => {
          const id = svg.id('shadow');
          svg.defs(
            `<filter id="${id}" filterUnits="userSpaceOnUse" ${svg.region}>` +
              `<feDropShadow dx="${SHADOW.dx}" dy="${SHADOW.dy}" stdDeviation="${SHADOW.blur / 2}" flood-color="${SHADOW.color}" /></filter>`,
          );
          svg.ink(`filter="url(#${id})"`);
        }
      : undefined,
  };
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The canvas always has the shadow. The file only has it while the plugin carries an svg hook.' });
  const live = stage.pane({ label: 'canvas (ink hook)' });
  const filePane = stage.pane({ label: 'toSVG() (svg hook)' });
  live.style.fontSize = stage.preview ? '34px' : '72px';
  filePane.style.cssText += ';height:100%;display:flex;align-items:center;justify-content:center;padding:6px';
  const img = document.createElement('img');
  img.style.cssText = 'max-width:100%;max-height:100%';
  filePane.append(img);

  let withHook = true;
  const engine = stage.own(
    new TegakiEngine(live, { text: 'Shadow', font: caveat, time: { mode: 'uncontrolled', loop: true, loopGap: 1.2 }, plugins: [shadow(true)] }),
  );

  let url: string | null = null;
  function refresh(): void {
    const next = URL.createObjectURL(new Blob([engine.toSVG({ animated: false })], { type: 'image/svg+xml' }));
    img.src = next;
    if (url) URL.revokeObjectURL(url);
    url = next;
    stage.say(withHook ? 'svg(svg): svg.defs(filter) + svg.ink(filter=…)' : 'no svg hook: the file has the ink, not the shadow');
  }
  stage.onDispose(() => url && URL.revokeObjectURL(url));
  stage.after(400, refresh);
  stage.after(1200, refresh);

  stage.toggle('plugin has an svg hook', {
    checked: withHook,
    onChange: (v) => {
      withHook = v;
      engine.update({ plugins: [shadow(v)] });
      stage.after(150, refresh);
    },
  });

  return stage.dispose;
};

export default mount;
