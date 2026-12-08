// engine.toSVG: the same writing as a self-drawing SVG once, a looping one, or finished artwork, shown in an img
import { TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

type Mode = 'animated' | 'loop' | 'static';
const OPTIONS = { animated: { animated: true }, loop: { loop: true }, static: { animated: false } } as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Left is the live canvas, right is the SVG string rendered by an img. An img plays SMIL and CSS keyframe animations on its own.' });
  const live = stage.pane({ label: 'canvas' });
  const exported = stage.pane({ label: 'toSVG()' });
  live.style.fontSize = stage.preview ? '30px' : '64px';
  exported.style.cssText += ';height:100%;display:flex;align-items:center;justify-content:center;padding:6px';
  const img = document.createElement('img');
  img.style.cssText = 'max-width:100%;max-height:100%';
  exported.append(img);

  const engine = stage.own(new TegakiEngine(live, { text: 'Export me', font: caveat, time: { mode: 'uncontrolled', loop: true, loopGap: 1.5 } }));

  let url: string | null = null;
  let mode: Mode = stage.preview ? 'loop' : 'animated';
  function refresh(): void {
    const svg = engine.toSVG(OPTIONS[mode]);
    const next = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    img.src = next;
    if (url) URL.revokeObjectURL(url);
    url = next;
    stage.info(`engine.toSVG(${JSON.stringify(OPTIONS[mode])}) → ${svg.length} characters\n${svg.slice(0, 260)}…`);
    stage.say(`engine.toSVG(${JSON.stringify(OPTIONS[mode])})`);
  }
  stage.onDispose(() => url && URL.revokeObjectURL(url));

  // The SVG reuses the engine's measured layout, so wait for it, and again after shaping.
  stage.after(400, refresh);
  stage.after(1200, refresh);
  stage.select<Mode>('mode', { options: (['animated', 'loop', 'static'] as const).map((value) => ({ value, label: value })), onChange: (v) => ((mode = v), refresh()) });

  return stage.dispose;
};

export default mount;
