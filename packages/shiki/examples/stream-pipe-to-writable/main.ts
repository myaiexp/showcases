// The token stream is drained by pipeTo into a WritableStream whose start, write and close callbacks report their state
import { CodeToTokenTransformStream, type RecallToken } from '@shikijs/stream';
import { createHighlighter, type ThemedToken } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { chunkedText, codeBox, replayLoop, sampleAnswer, tokenSpan } from '../../shared/stream-kit.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 280 });
  const highlighter = stage.own(await createHighlighter({ themes: ['tokyo-night'], langs: ['js'] }));
  const theme = highlighter.getTheme('tokyo-night');
  const code = codeBox(stage.pane(), theme.bg!, theme.fg!);
  const tag = stage.pane('sk-tag');

  stage.say('pipeTo() pulls tokens as the sink is ready: start() runs first, write() once per token, close() at the end.');
  const loop = replayLoop(stage, async (signal) => {
    code.replaceChildren();
    let writes = 0;
    const sink = new WritableStream<ThemedToken | RecallToken>({
      start: () => void (tag.textContent = 'start(): sink ready'),
      write(token) {
        if ('recall' in token) return; // allowRecalls is off, so none arrive
        code.append(tokenSpan(token));
        tag.textContent = `write() × ${++writes}`;
      },
      close: () => void (tag.textContent = `close(): ${writes} tokens written`),
      abort: () => void (tag.textContent = `abort(): stopped after ${writes} tokens`),
    });
    // The signal stops the whole pipe: the source is cancelled and the sink's abort() runs.
    await chunkedText(stage, sampleAnswer, { ms: 60, signal })
      .pipeThrough(new CodeToTokenTransformStream({ highlighter, lang: 'js', theme: 'tokyo-night' }))
      .pipeTo(sink, { signal });
  });
  stage.button('Replay', { onClick: loop.restart });

  return stage.dispose;
};

export default mount;
