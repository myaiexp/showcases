// Motion preference: respectMotionPreference true obeys prefers-reduced-motion, false animates anyway
import 'number-flow';
import { canAnimate, prefersReducedMotion } from 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const VALUES = [4180, 920, 7305, 66, 2750, 15_040];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'With "reduce motion" on in your OS, the left flow jumps and the right one still animates.' });

  const row = document.createElement('div');
  row.className = 'row';
  row.style.fontSize = stage.preview ? '22px' : '56px';

  const make = (label: string, respect: boolean): HTMLElementTagNameMap['number-flow'] => {
    const cell = document.createElement('div');
    cell.className = 'cell';
    const tag = document.createElement('div');
    tag.className = 'tag';
    tag.textContent = label;
    const flow = document.createElement('number-flow');
    flow.respectMotionPreference = respect;
    cell.append(tag, flow);
    row.append(cell);
    return flow;
  };
  const obey = make('respect: true', true);
  const ignore = make('respect: false', false);
  const status = document.createElement('div');
  status.className = 'state';
  status.textContent = `prefersReducedMotion.matches = ${prefersReducedMotion?.matches}`;
  stage.root.append(row, status);

  let n = 0;
  const show = (value: number): void => {
    obey.update(value);
    ignore.update(value);
    stage.info(
      `prefersReducedMotion.matches = ${prefersReducedMotion?.matches}\ncanAnimate = ${canAnimate}\nobey.computedAnimated = ${obey.computedAnimated}\nignore.computedAnimated = ${ignore.computedAnimated}`,
    );
  };
  show(VALUES[0]!);

  // The query can change while the page is open.
  prefersReducedMotion?.addEventListener(
    'change',
    () => {
      status.textContent = `prefersReducedMotion.matches = ${prefersReducedMotion?.matches}`;
    },
    { signal: stage.signal },
  );

  if (stage.preview) {
    stage.every(1700, () => show(VALUES[++n % VALUES.length]!));
    stage.say('respectMotionPreference');
  } else {
    stage.say('Toggle "reduce motion" in your OS or devtools rendering tab and press Next value.');
    stage.button('Next value', { onClick: () => show(VALUES[++n % VALUES.length]!) });
  }

  return stage.dispose;
};

export default mount;
