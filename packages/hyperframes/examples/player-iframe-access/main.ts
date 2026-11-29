// Iframe access: read the composition's DOM and GSAP timelines through player.iframeElement
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

interface CompositionWindow extends Window {
  __timelines?: Record<string, { duration(): number; getChildren(): unknown[] }>;
}

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const player = await stage.play(composition, { paused: true });
  const panel = stage.panel();

  stage.listen(player, 'ready', () => {
    // The iframe lives in the player's shadow DOM: player.contentWindow is null, iframeElement is not.
    const frame = player.iframeElement;
    const doc = frame.contentDocument!;
    const win = frame.contentWindow as CompositionWindow;
    const roots = [...doc.querySelectorAll('[data-composition-id]')].map((n) => n.getAttribute('data-composition-id'));
    const timelines = Object.entries(win.__timelines ?? {}).map(
      ([id, tl]) => `${id}: ${tl.duration()} s, ${tl.getChildren().length} tweens`,
    );
    const text = `compositions: ${roots.join(', ')}\n__timelines → ${timelines.join('; ')}`;
    if (panel) panel.textContent = text;
    stage.say(timelines.join('; '));
  });

  // Same-origin access also means the page can change the composition's DOM directly.
  button(stage, 'Recolour the dial from the page', () => {
    const dial = player.iframeElement.contentDocument?.getElementById('dial');
    if (dial) dial.style.borderColor = '#ffe14d';
  });
  return stage.dispose;
};

export default mount;
