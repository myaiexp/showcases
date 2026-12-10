// ShikiStreamTokenizer without streams: enqueue() three chunks, see what is stable, unstable and recalled, then close()
import { ShikiStreamTokenizer } from '@shikijs/stream';
import { createHighlighter } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { codeBox, tokenSpan } from '../../shared/stream-kit.ts';
import './style.css';

const chunks = ['const greet', 'ing = "hel', 'lo wor', 'ld"\nlet n = ', '10\nn += 1', '\nlog(n)'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300 });
  const highlighter = stage.own(await createHighlighter({ themes: ['catppuccin-mocha'], langs: ['js'] }));
  const theme = highlighter.getTheme('catppuccin-mocha');
  const code = codeBox(stage.pane(), theme.bg!, theme.fg!);
  const tag = stage.pane('st-tag');
  const log = stage.pane('st-log');

  const tokenizer = new ShikiStreamTokenizer({ highlighter, lang: 'js', theme: 'catppuccin-mocha' });
  let unstable: HTMLElement[] = [];
  let next = 0;

  const reset = () => {
    tokenizer.clear();
    code.replaceChildren();
    log.replaceChildren();
    unstable = [];
    next = 0;
    tag.textContent = 'ready: nothing enqueued';
  };
  reset();

  const step = async () => {
    if (next >= chunks.length) {
      // close() hands back the last line as stable: nothing more will be recalled.
      const { stable } = tokenizer.close();
      for (const span of unstable) span.classList.remove('st-unstable');
      tag.textContent = `close(): ${stable.length} unstable tokens became stable`;
      next++;
      return;
    }
    if (next > chunks.length) return reset();
    const chunk = chunks[next++]!;
    // The result says how many earlier unstable tokens to drop, the newly stable ones, and the new unstable tail.
    const { recall, stable, unstable: tail } = await tokenizer.enqueue(chunk);
    if (stage.disposed) return;
    for (const span of unstable.splice(0)) span.remove();
    for (const t of stable) code.append(tokenSpan(t));
    for (const t of tail) {
      const span = tokenSpan(t);
      span.classList.add('st-unstable');
      code.append(span);
      unstable.push(span);
    }
    tag.textContent = `enqueue(${JSON.stringify(chunk)}): recall ${recall}, ${stable.length} stable, ${tail.length} unstable`;
    log.textContent = `${tokenizer.tokensStable.length} stable tokens kept · unstable ones are dimmed`;
  };

  stage.say('Dimmed tokens are unstable: the next chunk may recolour them. A newline makes the line before it stable.');
  stage.button('Enqueue next chunk', { onClick: () => void step() });
  stage.button('Restart', { onClick: reset });
  stage.every(stage.preview ? 1100 : 2000, () => void step());

  return stage.dispose;
};

export default mount;
