// Plumbing for the @shikijs/markdown-it examples: the Markdown source, the rendered page, links that go nowhere
import type { Stage } from './stage.ts';
import './markdown-view.css';

export interface MarkdownView {
  /** The rendered page's box. */
  out: HTMLElement;
  /** Shows the Markdown source (full view only) and puts markdown-it's HTML on the page. */
  show(source: string, html: string): void;
}

/** Source and rendered page side by side (the card shows the page only). Clicks on rendered links are cancelled. */
export function markdownView(stage: Stage): MarkdownView {
  const row = stage.pane('mk-row');
  const src = stage.preview ? null : stage.pane('mk-src', row);
  const out = stage.pane('mk-out', row);
  // A rendered link must not change the gallery's hash route.
  out.addEventListener(
    'click',
    (e) => {
      if ((e.target as Element).closest('a')) e.preventDefault();
    },
    { signal: stage.signal },
  );
  return {
    out,
    show(source, html) {
      if (src) src.textContent = source;
      stage.show(out, html);
    },
  };
}
