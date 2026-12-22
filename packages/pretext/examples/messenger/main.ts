// Messenger: a crew group chat of five thousand messages, laid out by Pretext's rich inline text
import type { Mount } from '@/types.ts';
import { seeded } from '@/random.ts';
import { loadFonts } from '../../shared/fonts.ts';
import { buildChrome } from './chrome.ts';
import { createComposer } from './composer.ts';
import { createList } from './list.ts';
import { createSearch } from './search.ts';
import { answer, generateThread, liveMessage, ME, type Msg } from './thread.ts';
import './style.css';

const TOTAL = 5000;
const INITIAL = 600;
const PREVIEW_MSGS = 40;

const mount: Mount = async (el, ctx) => {
  await loadFonts();
  if (ctx.signal.aborted) return () => {};
  const preview = ctx.preview;
  const r = seeded(preview ? 11 : 2025);
  const all = preview ? generateThread(PREVIEW_MSGS, 7, Date.now(), 2) : generateThread(TOTAL, 7, Date.now());

  const ui = buildChrome(el);
  const list = createList(ui.chat);
  const timers = new Set<ReturnType<typeof setTimeout>>();
  const later = (fn: () => void, ms: number): void => {
    const id = setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
  };

  let replying = false;
  const send = (text: string): void => {
    const last = list.all[list.all.length - 1]!;
    list.append({ id: last.id + 1, who: ME, ts: Date.now(), text }, true);
    if (replying) return;
    replying = true;
    const a = answer(r, text);
    later(() => list.setTyping(a.who), 500);
    later(() => {
      list.setTyping(null);
      list.append({ id: list.all.length, who: a.who, ts: Date.now(), text: a.text }, false);
      replying = false;
    }, 1700 + r() * 900);
  };

  const composer = createComposer(send, !preview);
  ui.chat.append(composer.el);
  const search = createSearch(
    () => list.all,
    (i) => {
      list.setHit(i);
      list.jumpTo(i);
    },
    () => list.setHit(-1),
  );
  if (!preview) ui.tools.append(search.el, search.button);

  let w = 0;
  let h = 0;
  const onResize = (): void => {
    if (el.clientWidth === w && el.clientHeight === h) return;
    if (!el.clientWidth || !el.clientHeight) return;
    w = el.clientWidth;
    h = el.clientHeight;
    ui.root.classList.toggle('wide', w >= 900);
    ui.root.classList.toggle('narrow', w < 460);
    list.resize();
    composer.refresh();
  };
  const ro = new ResizeObserver(onResize);
  ro.observe(el);

  list.reset(all, Math.max(0, all.length - (preview ? PREVIEW_MSGS : INITIAL)));
  onResize();

  if (preview) {
    // A conversation that keeps arriving: typing dots, then the message, the list following.
    const arrive = (): void => {
      const last = list.all[list.all.length - 1]!;
      const msg: Msg = liveMessage(r, last, Date.now());
      list.setTyping(msg.who, true);
      later(() => {
        list.setTyping(null);
        list.append(msg, true, true);
        // Keep the DOM and the arrays bounded: start over from the newest few.
        if (list.all.length > 2 * PREVIEW_MSGS) list.reset(list.all.slice(-PREVIEW_MSGS), 0);
        later(arrive, 450);
      }, 750);
    };
    later(arrive, 700);
  }

  return () => {
    for (const t of timers) clearTimeout(t);
    timers.clear();
    ro.disconnect();
    search.dispose();
    composer.dispose();
    list.dispose();
    ui.root.remove();
  };
};

export default mount;
