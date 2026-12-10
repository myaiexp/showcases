// The same stream twice: stable lines only, and allowRecalls with tokens streaming in mid-line
import { CodeToTokenTransformStream, type RecallToken } from '@shikijs/stream';
import { createHighlighter, type ThemedToken } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { chunkedText, codeBox, replayLoop, sampleAnswer, tokenSpan } from '../../shared/stream-kit.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 280 });
  const highlighter = stage.own(await createHighlighter({ themes: ['nord'], langs: ['js'] }));
  const theme = highlighter.getTheme('nord');
  const row = stage.pane('sk-row');
  const lanes = [false, true].map((allowRecalls) => {
    const cell = stage.pane('sk-cell', row);
    const code = codeBox(cell, theme.bg!, theme.fg!);
    const tag = stage.pane('sk-tag', cell);
    tag.textContent = `allowRecalls: ${allowRecalls}`;
    return { allowRecalls, code, tag };
  });

  stage.say('Off: coarse but never wrong. On: finer tokens straight away, at the price of recalls when a line is re-read.');
  const loop = replayLoop(stage, async (signal) => {
    await Promise.all(
      lanes.map(async ({ allowRecalls, code, tag }) => {
        code.replaceChildren();
        const stream = chunkedText(stage, sampleAnswer, { ms: 80, signal }).pipeThrough(
          new CodeToTokenTransformStream({ highlighter, lang: 'js', theme: 'nord', allowRecalls }),
        );
        const received: { token: ThemedToken; span: HTMLElement }[] = [];
        let recalled = 0;
        await stream.pipeTo(
          new WritableStream<ThemedToken | RecallToken>({
            write(token) {
              if ('recall' in token) {
                // Drop the last N tokens: they are about to be re-sent with their final colours.
                for (const { span } of received.splice(received.length - token.recall)) span.remove();
                recalled += token.recall;
              } else {
                const span = tokenSpan(token);
                code.append(span);
                received.push({ token, span });
              }
              tag.textContent = `allowRecalls: ${allowRecalls} · ${recalled} tokens recalled`;
            },
          }),
        );
      }),
    );
  });
  stage.button('Replay', { onClick: loop.restart });

  return stage.dispose;
};

export default mount;
