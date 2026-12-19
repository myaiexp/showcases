// A messenger: type and send (a shared-layout flight), long-press for reactions, swipe to reply, hold the mic for a voice note
import { scopeMotion } from 'motion';
import type { Mount } from '@/types.ts';
import { createLive } from '../../shared/live.ts';
import { createChat } from './chat.ts';
import { createComposer } from './composer.ts';
import type { Ctx, Hooks } from './ctx.ts';
import { buildHeader, buildList } from './convos.ts';
import { runPreview } from './preview.ts';
import { createReactions } from './reactions.ts';
import { makeConvos } from './script.ts';
import { createThread } from './thread.ts';
import './style.css';

/** Screens at least this wide show the conversation list beside the thread. */
const WIDE_FROM = 760;
/** The 560x320 card keeps the list too, which reads best in that short box. */
const CARD_WIDE_FROM = 520;

const mount: Mount = (el, { preview }) => {
  el.innerHTML = `
    <div class="ct${preview ? ' ct-cardmode' : ''}" tabindex="0" aria-label="Messenger" data-wide="false">
      <aside class="ct-list"></aside>
      <section class="ct-pane">
        <header class="ct-head"></header>
        <div class="ct-body"><div class="ct-thread" role="log" aria-label="Messages"></div></div>
      </section>
    </div>`;
  const root = el.querySelector<HTMLElement>('.ct')!;
  const live = createLive();
  const scope = scopeMotion(el);
  const ac = new AbortController();
  let observer: ResizeObserver | undefined;
  let disposed = false;

  const ctx: Ctx = { live, scope, root, preview, signal: ac.signal };
  // The bubbles reach reactions and the composer through these; they are set once everything exists.
  const hooks: Hooks = { reply: () => undefined, hold: () => undefined };

  const convos = makeConvos();
  const pane = root.querySelector<HTMLElement>('.ct-pane')!;
  const body = root.querySelector<HTMLElement>('.ct-body')!;
  const header = buildHeader(root.querySelector<HTMLElement>('.ct-head')!);
  const thread = createThread(ctx, root.querySelector<HTMLElement>('.ct-thread')!, hooks);
  const reactions = createReactions(ctx, thread, body, (id) => hooks.reply(id));

  // The composer and the chat need each other (sending reads the quote, the list updates after a post).
  let chat!: ReturnType<typeof createChat>;
  const composer = createComposer(
    ctx,
    pane,
    thread.pin,
    (text) => chat.sendText(text),
    (seconds) => chat.sendVoice(seconds),
  );
  const list = buildList(ctx, root.querySelector<HTMLElement>('.ct-list')!, convos, (c) => {
    reactions.close();
    chat.open(c);
  });
  chat = createChat({ ctx, thread, composer, list, header, convos });
  hooks.hold = (id) => reactions.open(id);
  hooks.reply = (id) => {
    const q = chat.quoteOf(id);
    if (q) composer.setQuote(q);
  };

  const first = chat.active();
  thread.load(first);
  header.show(first);
  list.select(first);

  const fit = (): void => {
    const wide = root.clientWidth >= (preview ? CARD_WIDE_FROM : WIDE_FROM);
    if (root.dataset.wide !== String(wide)) root.dataset.wide = String(wide);
    // Only a reader already at the end stays there; one scrolled up keeps their place.
    if (thread.nearEnd()) thread.pin();
  };
  observer = new ResizeObserver(fit);
  observer.observe(root);
  fit();

  if (preview) {
    live.onDispose(runPreview({ live, chat, composer, thread, reactions }));
  } else {
    // Keys stay on the messenger's own root; the input keeps every other key for typing.
    root.addEventListener('keydown', (e) => e.key === 'Escape' && reactions.isOpen() && (reactions.close(), e.preventDefault()), { signal: ac.signal });
  }

  return () => {
    if (disposed) return;
    disposed = true;
    live.kill();
    scope.cancel();
    observer?.disconnect();
    ac.abort();
  };
};

export default mount;
