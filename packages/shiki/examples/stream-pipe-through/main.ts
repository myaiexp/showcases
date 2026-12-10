// A text stream is piped through CodeToTokenTransformStream: by default only finished lines come out
import { CodeToTokenTransformStream } from '@shikijs/stream';
import { createHighlighter } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { chunkedText, codeBox, replayLoop, sampleAnswer, tokenSpan } from '../../shared/stream-kit.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 280 });
  const highlighter = stage.own(await createHighlighter({ themes: ['github-dark'], langs: ['js'] }));
  const theme = highlighter.getTheme('github-dark');
  const code = codeBox(stage.pane(), theme.bg!, theme.fg!);
  const tag = stage.pane('sk-tag');

  let delay = 70;
  stage.say('Text arrives in uneven chunks. Without allowRecalls a line is emitted only once its newline has been seen.');
  const loop = replayLoop(stage, async (signal) => {
    code.replaceChildren();
    // Pipe the text stream through the transform: what comes out is a stream of ThemedToken.
    const tokens = chunkedText(stage, sampleAnswer, { ms: delay, signal }).pipeThrough(
      new CodeToTokenTransformStream({ highlighter, lang: 'js', theme: 'github-dark' }),
    );
    const reader = tokens.getReader();
    let lines = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if ('recall' in value) continue; // never sent while allowRecalls is off
      code.append(tokenSpan(value));
      if (value.content === '\n') lines++;
      tag.textContent = `${lines} lines emitted`;
    }
    tag.textContent = `done: ${lines + 1} lines (the last one is flushed when the stream closes)`;
  });
  stage.slider('Chunk delay', { min: 20, max: 300, step: 10, value: delay, format: (v) => `${v} ms`, onInput: (v) => (delay = v) });
  stage.button('Replay', { onClick: loop.restart });

  return stage.dispose;
};

export default mount;
