// A slideshow editor: one Motion timeline that is edited while it plays
import { scopeMotion } from 'motion';
import type { Mount } from '@/types.ts';
import { createLive } from '../../shared/live.ts';
import { fmtTime, slideAt } from './logic.ts';
import { runPreview } from './preview.ts';
import { createRuler } from './ruler.ts';
import { createStory } from './story.ts';
import { createStrip } from './strip.ts';
import './style.css';

/** Strip beside the stage from this width; below it the strip lies under the stage. */
const WIDE_FROM = 760;
/** The 560x320 card keeps the strip beside the stage. */
const CARD_WIDE_FROM = 520;

const mount: Mount = (el, { preview, signal }) => {
  el.innerHTML = `
    <div class="se" tabindex="0" aria-label="Story editor" data-wide="false"${preview ? ' data-preview=""' : ''}>
      <header class="se-bar"><b>The Long Way to Nordvik</b><span class="se-count"></span></header>
      <div class="se-body"><div class="se-main"><div class="se-stagewrap"><div class="se-stage" role="img" aria-label="Story preview"></div></div></div></div>
    </div>`;
  const root = el.querySelector<HTMLElement>('.se')!;
  const body = root.querySelector<HTMLElement>('.se-body')!;
  const main = root.querySelector<HTMLElement>('.se-main')!;
  const count = root.querySelector<HTMLElement>('.se-count')!;
  const live = createLive();
  const scope = scopeMotion(el);
  const ac = new AbortController();
  signal.addEventListener('abort', () => ac.abort(), { once: true });
  let disposed = false;

  const story = createStory({ live, stage: root.querySelector<HTMLElement>('.se-stage')! });
  const strip = createStrip({ parent: body, story, live, scope, signal: ac.signal, preview });
  const ruler = createRuler({ parent: main, story, live, scope, signal: ac.signal, preview });

  const summary = (): void => {
    const n = story.slides().length;
    count.textContent = `${n} slide${n === 1 ? '' : 's'} \u00b7 ${fmtTime(story.total())}`;
  };
  // The slide the playhead is in marks its thumbnail and chip.
  let now = '';
  const follow = (t: number): void => {
    const id = story.slides()[slideAt(story.starts(), t)]?.id;
    if (!id || id === now) return;
    now = id;
    strip.setNow(id);
    ruler.setNow(id);
  };
  story.onTick((t) => {
    ruler.setTime(t);
    follow(t);
  });
  story.onCross((id) => ruler.pulse(id));
  story.onEdit(() => {
    now = '';
    summary();
    strip.render();
    ruler.render();
    follow(story.time());
  });

  const fit = (): void => {
    const wide = root.clientWidth >= (preview ? CARD_WIDE_FROM : WIDE_FROM);
    if (root.dataset.wide !== String(wide)) {
      root.dataset.wide = String(wide);
      strip.setHorizontal(!wide);
    }
    ruler.measure();
  };
  const ro = new ResizeObserver(fit);
  ro.observe(root);
  fit();
  summary();
  follow(0);

  if (preview) {
    runPreview(live, story);
  } else {
    // Keys live on the piece's own focusable root; every one has a control on screen.
    root.addEventListener(
      'keydown',
      (e) => {
        if ((e.target as Element).closest('button') && (e.key === ' ' || e.key === 'Enter')) return;
        const at = story.slides().findIndex((s) => s.id === now);
        if (e.key === ' ') story.toggle();
        else if (e.key === 'ArrowRight' && at < story.slides().length - 1) story.playTo(story.slides()[at + 1]!.id);
        else if (e.key === 'ArrowLeft' && at > 0) story.playTo(story.slides()[at - 1]!.id);
        else if (e.key === 'Home') story.restart();
        else return;
        e.preventDefault();
      },
      { signal: ac.signal },
    );
  }

  return () => {
    if (disposed) return;
    disposed = true;
    live.kill();
    scope.cancel();
    ro.disconnect();
    ruler.destroy();
    strip.destroy();
    ac.abort();
    root.remove();
  };
};

export default mount;
