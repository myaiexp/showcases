// The token stream is read with for await, and each token is shown as a chip with its colour and font style
import { CodeToTokenTransformStream } from '@shikijs/stream';
import { createHighlighter } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { chunkedText, codeBox, replayLoop, sampleAnswer, tokenSpan } from '../../shared/stream-kit.ts';
import './style.css';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300 });
  const highlighter = stage.own(await createHighlighter({ themes: ['one-dark-pro'], langs: ['js'] }));
  const theme = highlighter.getTheme('one-dark-pro');
  const code = codeBox(stage.pane(), theme.bg!, theme.fg!);
  const feed = stage.pane('sf-feed');

  stage.say('A ReadableStream is async iterable: the loop body runs once per token, in order, as they arrive.');
  const loop = replayLoop(stage, async (signal) => {
    code.replaceChildren();
    feed.replaceChildren();
    const tokens = chunkedText(stage, sampleAnswer, { ms: 55, signal }).pipeThrough(
      new CodeToTokenTransformStream({ highlighter, lang: 'js', theme: 'one-dark-pro' }),
    );
    for await (const token of tokens) {
      if ('recall' in token) continue;
      code.append(tokenSpan(token));
      if (!token.content.trim()) continue;
      // A chip per token: its text in its own colour, and the colour value beside it.
      const chip = document.createElement('span');
      chip.className = 'sf-chip';
      chip.append(tokenSpan(token), Object.assign(document.createElement('i'), { textContent: token.color ?? '' }));
      feed.append(chip);
      while (feed.children.length > (stage.preview ? 4 : 9)) feed.firstElementChild!.remove();
    }
  });
  stage.button('Replay', { onClick: loop.restart });

  return stage.dispose;
};

export default mount;
