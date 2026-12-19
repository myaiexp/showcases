// The composer: a textarea that autosizes from Pretext's pre-wrap line count, Enter to send
import { composerHeight } from './measure.ts';
import { SANS } from '../../shared/fonts.ts';
import { M } from './rows.ts';

const MAX_LINES = 6;
/** 16px, not the bubbles' 15: iOS Safari zooms the page into a field set any smaller. */
const FONT = `400 16px ${SANS}`;

export type Composer = { el: HTMLElement; refresh(): void; dispose(): void };

const SEND_ICON =
  '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12l16-8-6 17-3-7z"/></svg>';

/** `live` false draws the same bar without behaviour (preview cards have no input). */
export function createComposer(onSend: (text: string) => void, live: boolean): Composer {
  const el = document.createElement('footer');
  el.className = 'composer';
  const box = document.createElement('div');
  box.className = 'field';
  const ta = document.createElement('textarea');
  ta.rows = 1;
  ta.placeholder = 'Message the crew';
  ta.setAttribute('aria-label', 'Message');
  ta.style.font = FONT;
  ta.style.lineHeight = `${M.lh}px`;
  const send = document.createElement('button');
  send.type = 'button';
  send.className = 'send';
  send.setAttribute('aria-label', 'Send');
  send.innerHTML = SEND_ICON;
  box.append(ta);
  el.append(box, send);

  function refresh(): void {
    const w = ta.clientWidth;
    if (!w) return;
    const { height, scroll } = composerHeight(ta.value, FONT, w, M.lh, MAX_LINES);
    ta.style.height = `${height}px`;
    ta.style.overflowY = scroll ? 'auto' : 'hidden';
  }
  function submit(): void {
    const text = ta.value.replace(/\s*\n\s*/g, ' ').trim();
    if (!text) return;
    ta.value = '';
    refresh();
    onSend(text);
  }
  const onKey = (e: KeyboardEvent): void => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      submit();
    }
  };
  const keep = (e: Event): void => e.preventDefault();
  if (live) {
    ta.addEventListener('input', refresh);
    ta.addEventListener('keydown', onKey);
    send.addEventListener('click', submit);
    send.addEventListener('pointerdown', keep);
  } else {
    ta.disabled = true;
    send.disabled = true;
  }
  return {
    el,
    refresh,
    dispose() {
      ta.removeEventListener('input', refresh);
      ta.removeEventListener('keydown', onKey);
      send.removeEventListener('click', submit);
      send.removeEventListener('pointerdown', keep);
    },
  };
}
