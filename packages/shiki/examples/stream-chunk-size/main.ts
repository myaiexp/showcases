// Bigger chunks mean fewer recalls: a slider sets how many characters arrive at once and the counters follow
import { CodeToTokenTransformStream, type RecallToken } from '@shikijs/stream';
import { createHighlighter, type ThemedToken } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { chunkedText, codeBox, replayLoop, sampleAnswer, tokenSpan } from '../../shared/stream-kit.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300 });
  const highlighter = stage.own(await createHighlighter({ themes: ['material-theme-palenight'], langs: ['js'] }));
  const theme = highlighter.getTheme('material-theme-palenight');
  const code = codeBox(stage.pane(), theme.bg!, theme.fg!);
  const tag = stage.pane('sk-tag');

  let size = stage.preview ? 1 : 3;
  stage.say('Every chunk re-reads the line it ends in. One character at a time recalls the most, a whole line at a time none.');
  const loop = replayLoop(stage, async (signal) => {
    code.replaceChildren();
    const spans: HTMLElement[] = [];
    let chunks = 0;
    let recalled = 0;
    let emitted = 0;
    const text = chunkedText(stage, sampleAnswer, { sizes: [size], ms: stage.preview ? 40 : 50, signal });
    const counted = text.pipeThrough(
      new TransformStream<string, string>({
        transform(chunk, controller) {
          chunks++;
          controller.enqueue(chunk);
        },
      }),
    );
    await counted.pipeThrough(new CodeToTokenTransformStream({ highlighter, lang: 'js', theme: 'material-theme-palenight', allowRecalls: true })).pipeTo(
      new WritableStream<ThemedToken | RecallToken>({
        write(token) {
          if ('recall' in token) {
            recalled += token.recall;
            for (const span of spans.splice(spans.length - token.recall)) span.remove();
          } else {
            emitted++;
            const span = tokenSpan(token);
            code.append(span);
            spans.push(span);
          }
          tag.textContent = `${size} chars per chunk · ${chunks} chunks · ${emitted} tokens sent · ${recalled} recalled`;
        },
      }),
    );
  });
  stage.slider('Chunk size', { min: 1, max: 40, step: 1, value: size, format: (v) => `${v} chars`, onInput: (v) => { size = v; loop.restart(); } });
  stage.button('Replay', { onClick: loop.restart });
  // The card steps through sizes by itself.
  if (stage.preview) stage.every(7000, (n) => { size = [1, 8, 30][n % 3]!; loop.restart(); });

  return stage.dispose;
};

export default mount;
