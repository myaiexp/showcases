// A RecallToken is a message in the stream: the receiver must drop its last N tokens before the corrected ones arrive
import { CodeToTokenTransformStream, type RecallToken } from '@shikijs/stream';
import { createHighlighter, type ThemedToken } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { chunkedText, codeBox, replayLoop, tokenSpan } from '../../shared/stream-kit.ts';
import './style.css';

// An opening quote or comment changes how everything after it is coloured.
const text = `const msg = "hello world"
// say it twice
log(msg + msg)
/* later */ done()`;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300 });
  const highlighter = stage.own(await createHighlighter({ themes: ['dracula'], langs: ['js'] }));
  const theme = highlighter.getTheme('dracula');
  const code = codeBox(stage.pane(), theme.bg!, theme.fg!);
  const feed = stage.pane('sh-feed');

  stage.say('Each recall flashes the tokens it discards in red, then the stream re-sends them with their final colours.');
  const loop = replayLoop(stage, async (signal) => {
    code.replaceChildren();
    feed.replaceChildren();
    const received: HTMLElement[] = [];
    const note = (line: string) => {
      const div = Object.assign(document.createElement('div'), { textContent: line });
      feed.append(div);
      while (feed.children.length > (stage.preview ? 3 : 6)) feed.firstElementChild!.remove();
    };
    const stream = chunkedText(stage, text, { ms: 110, sizes: [2, 4, 3, 6, 1, 5], signal }).pipeThrough(
      new CodeToTokenTransformStream({ highlighter, lang: 'js', theme: 'dracula', allowRecalls: true }),
    );
    await stream.pipeTo(
      new WritableStream<ThemedToken | RecallToken>({
        async write(token) {
          if ('recall' in token) {
            // This is what the docs show: discard the last `token.recall` tokens.
            const dropped = received.splice(received.length - token.recall);
            if (dropped.length) {
              note(`recall ${token.recall}`);
              for (const span of dropped) span.style.background = '#ff555566';
              await stage.wait(220);
              for (const span of dropped) span.remove();
            }
          } else {
            const span = tokenSpan(token);
            code.append(span);
            received.push(span);
            if (token.content.trim()) note(`token ${JSON.stringify(token.content)}`);
          }
        },
      }),
    );
  });
  stage.button('Replay', { onClick: loop.restart });

  return stage.dispose;
};

export default mount;
