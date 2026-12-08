// Timing lab: sliders for transformTiming, spinTiming and opacityTiming durations
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const VALUES = [8, 12_480, 305, 99_000, 47, 6_150];
const PRESETS = [
  { transform: 250, spin: 250, opacity: 150 },
  { transform: 900, spin: 900, opacity: 450 },
  { transform: 1800, spin: 400, opacity: 1200 },
];
const EASE = 'cubic-bezier(0.2, 0.8, 0.2, 1)';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Duration sliders in ms. Press Next value to see each timing at work; opacity matters when symbols change.' });

  const col = document.createElement('div');
  col.className = 'col';
  col.style.fontSize = stage.preview ? '52px' : '96px';
  const flow = document.createElement('number-flow');
  flow.format = { notation: 'compact' };
  const code = document.createElement('div');
  code.className = 'code';
  col.append(flow, code);
  stage.root.append(col);

  const time = { transform: 900, spin: 900, opacity: 450 };
  const apply = (): void => {
    flow.transformTiming = { duration: time.transform, easing: EASE };
    flow.spinTiming = { duration: time.spin, easing: EASE };
    flow.opacityTiming = { duration: time.opacity, easing: 'ease-out' };
    code.textContent = `transform ${time.transform} · spin ${time.spin} · opacity ${time.opacity}`;
    stage.info(code.textContent);
  };
  apply();
  flow.update(VALUES[0]);

  let n = 0;
  const next = (): void => flow.update(VALUES[++n % VALUES.length]);

  if (stage.preview) {
    stage.play(async () => {
      for (let p = 0; ; p = (p + 1) % PRESETS.length) {
        Object.assign(time, PRESETS[p]);
        apply();
        await stage.wait(400);
        next();
        await stage.wait(PRESETS[p]!.transform + 700);
        next();
        await stage.wait(PRESETS[p]!.transform + 700);
      }
    });
    stage.say('three durations, three presets');
  } else {
    stage.say('Timings apply to the next update(): drag a slider, then press Next value.');
    const slide = (label: string, key: keyof typeof time): void => {
      stage.slider(label, {
        min: 50,
        max: 3000,
        step: 50,
        value: time[key],
        format: (v) => `${v} ms`,
        onInput: (v) => {
          time[key] = v;
          apply();
        },
      });
    };
    slide('transform', 'transform');
    slide('spin', 'spin');
    slide('opacity', 'opacity');
    stage.button('Next value', { onClick: next });
  }

  return stage.dispose;
};

export default mount;
