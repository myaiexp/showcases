// One dual-theme render shown twice: the copy on top switches to the dark variables and wipes across
import { codeToHtml } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `// Sun position, roughly
function sunAltitude(hour: number, lat = 60) {
  const noon = Math.abs(12 - hour) / 12
  const tilt = 90 - lat
  return Math.max(0, tilt * (1 - noon * 2))
}

for (const h of [6, 9, 12, 15, 18])
  console.log(h, sunAltitude(h).toFixed(1))`;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300 });

  // Every token carries both colours: light inline, dark as --shiki-dark.
  const html = await codeToHtml(code, {
    lang: 'ts',
    themes: { light: 'github-light', dark: 'github-dark' },
  });
  if (stage.disposed) return stage.dispose;

  const box = stage.pane('dn-box');
  const day = stage.pane('dn-layer', box);
  const night = stage.pane('dn-layer dn-dark', box);
  stage.show(day, html);
  stage.show(night, html);

  // The night layer is clipped to the right of the edge; move the edge to wipe.
  const setEdge = (pct: number) => {
    night.style.clipPath = `inset(0 0 0 ${pct}%)`;
    box.style.setProperty('--edge', `${pct}%`);
  };
  setEdge(50);

  // Dragging the slider takes over from the automatic sweep.
  let manual = false;
  stage.slider('Edge', {
    min: 0, max: 100, step: 1, value: 50, format: (v) => `${v}%`,
    onInput: (v) => {
      manual = true;
      setEdge(v);
    },
  });
  stage.say('Light on the left, dark on the right: the same HTML, one CSS class apart.');

  // Sweep back and forth on its own.
  let t = 0;
  stage.frame((_now, dt) => {
    if (manual) return;
    t += dt;
    setEdge(50 + 50 * Math.sin(t * 0.8));
  });

  return stage.dispose;
};

export default mount;
