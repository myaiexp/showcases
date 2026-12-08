// prefersReducedMotion.matches, a change listener, and respectMotionPreference
import 'number-flow';
import { prefersReducedMotion } from 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Turn on "reduce motion" in your OS settings: the badge flips live and updates start to jump.' });
  const box = document.createElement('div');
  box.className = 'box';
  box.style.fontSize = stage.preview ? '54px' : '90px';

  const flow = document.createElement('number-flow');
  flow.format = { style: 'percent', maximumFractionDigits: 0 };
  const badge = document.createElement('div');
  badge.className = 'badge';
  box.append(flow, badge);
  stage.root.append(box);

  const show = () => {
    // null when there is no matchMedia (server rendering)
    const reduced = prefersReducedMotion?.matches ?? false;
    const animates = !reduced || !flow.respectMotionPreference;
    badge.dataset.reduced = String(reduced);
    badge.textContent = `prefers-reduced-motion: ${reduced ? 'reduce' : 'no-preference'} -> ${animates ? 'animates' : 'jumps'}`;
    stage.say(reduced ? 'Reduced motion is on' : 'Reduced motion is off');
    stage.info(`prefersReducedMotion.matches = ${reduced}\nflow.respectMotionPreference = ${flow.respectMotionPreference}`);
  };
  prefersReducedMotion?.addEventListener('change', show, { signal: stage.signal });

  let value = 0.25;
  flow.update(value);
  const next = () => {
    value = Math.round(Math.random() * 100) / 100;
    flow.update(value);
  };
  stage.every(1900, next);
  show();

  stage.toggle('respectMotionPreference', {
    checked: true,
    onChange: (on) => {
      flow.respectMotionPreference = on;
      show();
    },
  });
  stage.button('Next value', { onClick: next });
  return stage.dispose;
};

export default mount;
