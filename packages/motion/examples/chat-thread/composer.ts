// The composer: input, send and mic buttons, the reply quote and the spot a sent message flies out of
import { escapeHtml as esc, type Quote } from './logic.ts';
import { LAYOUT, SPRING, type Ctx } from './ctx.ts';
import { buildMic } from './mic.ts';

export interface Composer {
  /** Where the ghost copy of a message being sent sits (bottom aligned, over the bar). */
  ghosts: HTMLElement;
  quote(): Quote | undefined;
  /** Shows (or with no argument hides) the reply quote; the thread shifts with it. */
  setQuote(q?: Quote): void;
  /** Hides the quote inside a layout update somebody else runs. */
  dropQuote(): void;
  draft(text: string): void;
  clear(): void;
}

const MIC = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const SEND = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12 20 4l-4 16-4-6.5z" fill="currentColor"/></svg>';

export function createComposer(ctx: Ctx, parent: HTMLElement, pin: () => void, onSend: (text: string) => void, onVoice: (seconds: number) => void): Composer {
  const { live } = ctx;
  const form = document.createElement('form');
  form.className = 'ct-compose';
  form.autocomplete = 'off';
  form.innerHTML = `<div class="ct-quote" hidden><span class="ct-qbar"></span><div class="ct-qtext"></div><button type="button" class="ct-qx" aria-label="Cancel reply">×</button></div>
    <div class="ct-bar">
      <div class="ct-ghosts"></div>
      <div class="ct-field"><input class="ct-input" maxlength="240" placeholder="Message" aria-label="Message" enterkeyhint="send"></div>
      <button type="button" class="ct-mic" aria-label="Hold to record a voice note"><span class="ct-mic-in">${MIC}</span></button>
      <button type="submit" class="ct-send" aria-label="Send">${SEND}</button>
    </div>
    <p class="ct-note">Swipe a message right to reply, hold it for reactions, hold the mic to record</p>`;
  parent.append(form);
  const ghosts = form.querySelector<HTMLElement>('.ct-ghosts')!;
  const quoteEl = form.querySelector<HTMLElement>('.ct-quote')!;
  const input = form.querySelector<HTMLInputElement>('.ct-input')!;
  const field = form.querySelector<HTMLElement>('.ct-field')!;
  const mic = form.querySelector<HTMLElement>('.ct-mic')!;
  const micIn = form.querySelector<HTMLElement>('.ct-mic-in')!;
  const send = form.querySelector<HTMLElement>('.ct-send')!;
  const note = form.querySelector<HTMLElement>('.ct-note')!;
  const noteText = note.textContent!;
  let quote: Quote | undefined;
  let has = false;

  // The send button replaces the mic as soon as there is text.
  const refresh = (): void => {
    const now = input.value.trim().length > 0;
    if (now === has) return;
    has = now;
    form.dataset.has = now ? 'text' : '';
    live.slot('c:swap').animate(now ? send : micIn, { scale: [0.55, 1] }, { type: 'spring', bounce: 0.5, visualDuration: 0.35 });
  };

  const fillQuote = (q: Quote | undefined): void => {
    quote = q;
    quoteEl.hidden = !q;
    if (q) quoteEl.querySelector('.ct-qtext')!.innerHTML = `<b>${esc(q.who)}</b><span>${esc(q.text)}</span>`;
  };

  const setQuote = (q?: Quote): void => {
    if (!q && !quote) return;
    live.slot(LAYOUT).layout(
      ctx.root,
      () => {
        fillQuote(q);
        pin();
      },
      SPRING,
    );
    if (q) live.slot('c:quote').animate(quoteEl, { opacity: [0, 1], x: [-34, 0] }, { type: 'spring', bounce: 0.3, visualDuration: 0.5 });
    if (q && !ctx.preview) input.focus({ preventScroll: true });
  };

  const flash = (text: string): void => {
    note.textContent = text;
    live.slot('c:note').animate(note, { opacity: [0, 1] }, { duration: 0.25 });
    live.after(2.2, () => {
      note.textContent = noteText;
    });
  };

  if (ctx.preview) {
    input.readOnly = true;
    input.tabIndex = -1;
    mic.tabIndex = -1;
    send.tabIndex = -1;
  } else {
    const opts = { signal: ctx.signal };
    input.addEventListener('input', refresh, opts);
    form.addEventListener(
      'submit',
      (e) => {
        e.preventDefault();
        const text = input.value.trim();
        if (text) onSend(text);
      },
      opts,
    );
    form.querySelector('.ct-qx')!.addEventListener('click', () => setQuote(), opts);
    buildMic(ctx, { field, mic, micIn, flash }, onVoice);
  }

  return {
    ghosts,
    quote: () => quote,
    setQuote,
    dropQuote: () => fillQuote(undefined),
    draft(text) {
      input.value = text;
      refresh();
    },
    clear() {
      input.value = '';
      refresh();
    },
  };
}
