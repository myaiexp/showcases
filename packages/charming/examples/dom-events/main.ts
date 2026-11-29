// Event listeners in an attribute object: onmouseover, onmousedown, onmouseup, onmouseout
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300, hint: 'Hover and press the chip.' });
  const holder = document.createElement('div');
  holder.style.cssText = `width:${stage.width}px;height:${stage.height}px;display:flex;align-items:center;justify-content:center`;
  stage.show(holder);

  const paint = (node: HTMLElement, text: string, background: string): void => {
    node.style.background = background;
    node.textContent = text;
    stage.say(text);
  };

  // Every listener gets (event, node): the node is the element itself.
  const chip = cm.html`<span ${{
    style_display: 'inline-block',
    style_padding: '18px 34px',
    style_border_radius: '999px',
    style_background: '#2b3240',
    style_color: 'white',
    style_font: '600 18px system-ui, sans-serif',
    style_user_select: 'none',
    style_cursor: 'pointer',
    onmouseover: (_event: Event, node: HTMLElement) => paint(node, 'mouseover', '#c9a227'),
    onmousedown: (_event: Event, node: HTMLElement) => paint(node, 'mousedown', '#d1495b'),
    onmouseup: (_event: Event, node: HTMLElement) => paint(node, 'mouseup', '#c9a227'),
    onmouseout: (_event: Event, node: HTMLElement) => paint(node, 'mouseout', '#2b3240'),
  }}>hover me!</span>`;
  holder.append(chip);

  // Cards have no pointer: they dispatch the same four events themselves.
  if (stage.preview) {
    const events = ['mouseover', 'mousedown', 'mouseup', 'mouseout'];
    let n = 0;
    stage.every(600, () => chip.dispatchEvent(new MouseEvent(events[n++ % events.length]!)));
  }

  return stage.dispose;
};

export default mount;
