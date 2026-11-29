// The canvas: an own canvas can sit behind the content, so confetti comes from under it
import { confetti } from 'party-js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  // behind: true puts the stage's canvas under the scene's elements instead of over them.
  const stage = createStage(el, ctx, { behind: true, hint: 'The confetti starts hidden under the opaque card and flutters out around it.' });
  const card = document.createElement('div');
  card.style.cssText = `padding:${stage.preview ? '14px 22px' : '28px 48px'};border-radius:12px;background:#2a3142;
    border:1px solid #3d4660;color:#e8ecf5;text-align:center;font-weight:600`;
  card.textContent = 'Your content';
  stage.scene.append(card);

  card.addEventListener('click', () => {
    stage.own(confetti(card, { canvas: stage.canvas, count: 50 }));
  });
  card.style.cursor = 'pointer';

  stage.demo(1800, () => card.click());
  return stage.dispose;
};

export default mount;
