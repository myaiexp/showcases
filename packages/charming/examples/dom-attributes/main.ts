// Attribute objects: id and className, aria_ and style_ keys, and the markup they produce
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 320 });
  const holder = document.createElement('div');
  holder.style.cssText = `width:${stage.width}px;height:${stage.height}px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;overflow:hidden`;
  stage.show(holder);
  const markup = document.createElement('pre');
  markup.style.cssText = 'margin:0;max-width:94%;white-space:pre-wrap;word-break:break-all;text-align:center;font:11px/1.5 ui-monospace,monospace;color:#9aa4b2';
  holder.append(markup);
  let current: HTMLElement | null = null;

  stage.loop((t) => {
    const hue = Math.round((t * 40) % 360);
    const button = cm.html`<button ${{
      id: 'save',
      className: 'primary',
      aria_label: 'Save document', // snake_case becomes aria-label
      'aria-expanded': 'false', // kebab-case works too
      style_background: `hsl(${hue}, 70%, 45%)`,
      style_color: 'white',
      style_padding: stage.preview ? '8px 18px' : '12px 28px',
      style_border: '0',
      style_border_radius: '8px',
      style_font_size: stage.preview ? '14px' : '18px',
    }}>Save</button>`;
    current?.remove();
    current = holder.insertBefore(button, markup);
    markup.textContent = button.outerHTML.replace(/ style="[^"]*"/, ' style="…"');
  }, 5);

  return stage.dispose;
};

export default mount;
