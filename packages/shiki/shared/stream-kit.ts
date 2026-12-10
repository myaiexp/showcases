// Plumbing for the @shikijs/stream examples: a fake LLM text stream and tokens drawn as spans
import type { ThemedToken } from 'shiki';
import type { Stage } from './stage.ts';
import './stream-kit.css';

/**
 * A ReadableStream<string> that hands out `text` in small uneven chunks, one every `ms`,
 * the way an LLM answer arrives. It waits on `stage.wait`, so it closes quietly on dispose.
 */
export function chunkedText(stage: Stage, text: string, o: { sizes?: number[]; ms?: number; signal?: AbortSignal } = {}): ReadableStream<string> {
  const sizes = o.sizes ?? [3, 5, 2, 7, 4, 6];
  const ms = o.ms ?? 70;
  let pos = 0;
  let n = 0;
  return new ReadableStream<string>({
    async pull(controller) {
      try {
        await stage.wait(ms);
      } catch {
        controller.close();
        return;
      }
      if (o.signal?.aborted) {
        controller.close();
        return;
      }
      const size = sizes[n++ % sizes.length]!;
      controller.enqueue(text.slice(pos, pos + size));
      pos += size;
      if (pos >= text.length) controller.close();
    },
  });
}

/** One token as a span: colour, background and font style (bit flags: 1 italic, 2 bold, 4 underline, 8 strikethrough). */
export function tokenSpan(token: ThemedToken): HTMLSpanElement {
  const span = document.createElement('span');
  span.textContent = token.content;
  if (token.color) span.style.color = token.color;
  if (token.bgColor) span.style.backgroundColor = token.bgColor;
  const fs = token.fontStyle ?? 0;
  if (fs & 1) span.style.fontStyle = 'italic';
  if (fs & 2) span.style.fontWeight = 'bold';
  const deco = [fs & 4 ? 'underline' : '', fs & 8 ? 'line-through' : ''].filter(Boolean).join(' ');
  if (deco) span.style.textDecoration = deco;
  return span;
}

/** A <pre><code> in `parent` painted with a theme's background and foreground; returns the code element. */
export function codeBox(parent: HTMLElement, bg: string, fg: string): HTMLElement {
  const pre = document.createElement('pre');
  pre.className = 'sk-pre';
  pre.style.background = bg;
  pre.style.color = fg;
  const code = document.createElement('code');
  pre.append(code);
  parent.append(pre);
  return code;
}

/**
 * Runs `run` again and again with a pause between runs, until the stage is disposed.
 * `restart()` aborts the run in progress (its signal) so the next one starts at once.
 */
export function replayLoop(stage: Stage, run: (signal: AbortSignal) => Promise<void>, pause = 1800): { restart(): void } {
  let ctl = new AbortController();
  stage.play(async () => {
    for (;;) {
      ctl = new AbortController();
      try {
        await run(ctl.signal);
      } catch (err) {
        if (!ctl.signal.aborted) throw err;
      }
      if (!ctl.signal.aborted) await stage.wait(pause);
    }
  });
  return { restart: () => ctl.abort() };
}

/** A short "LLM answer" that every stream example types out (lines of 38 characters or fewer). */
export const sampleAnswer = `async function loadUser(id) {
  const res = await get('/user/' + id)
  if (!res.ok) {
    throw new Error("not found")
  }
  // the parsed body
  return res.json()
}`;
