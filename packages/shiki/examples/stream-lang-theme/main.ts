// Each sample starts a new transform stream with its own lang and theme, as a chat tool does per code block
import { CodeToTokenTransformStream, type RecallToken } from '@shikijs/stream';
import { createHighlighter, type ThemedToken } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { chunkedText, codeBox, replayLoop, tokenSpan } from '../../shared/stream-kit.ts';

const samples = [
  { lang: 'python', theme: 'vitesse-dark', text: `def mean(xs):\n    # average of a list\n    return sum(xs) / len(xs)\n\nprint(mean([1, 2, 3]))` },
  { lang: 'json', theme: 'github-dark', text: `{\n  "name": "demo",\n  "tags": ["a", "b"],\n  "size": 42,\n  "live": true\n}` },
  { lang: 'css', theme: 'rose-pine', text: `.card {\n  display: grid;\n  gap: 8px;\n  color: #e0def4;\n  padding: 1rem 2rem;\n}` },
  { lang: 'sql', theme: 'dracula', text: `SELECT name, COUNT(*) AS n\nFROM orders\nWHERE paid = true\nGROUP BY name\nORDER BY n DESC;` },
] as const;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300 });
  const highlighter = stage.own(
    await createHighlighter({ themes: [...new Set(samples.map((s) => s.theme))], langs: [...new Set(samples.map((s) => s.lang))] }),
  );
  const box = stage.pane();
  const code = codeBox(box, '', '');
  const pre = code.parentElement!;
  const tag = stage.pane('sk-tag');

  let i = 0;
  const loop = replayLoop(stage, async (signal) => {
    const sample = samples[i % samples.length]!;
    const theme = highlighter.getTheme(sample.theme);
    pre.style.background = theme.bg!;
    pre.style.color = theme.fg!;
    code.replaceChildren();
    tag.textContent = `${sample.lang} · ${sample.theme}`;
    const spans: HTMLElement[] = [];
    await chunkedText(stage, sample.text, { ms: 60, signal })
      .pipeThrough(new CodeToTokenTransformStream({ highlighter, lang: sample.lang, theme: sample.theme, allowRecalls: true }))
      .pipeTo(
        new WritableStream<ThemedToken | RecallToken>({
          write(token) {
            if ('recall' in token) for (const span of spans.splice(spans.length - token.recall)) span.remove();
            else {
              const span = tokenSpan(token);
              code.append(span);
              spans.push(span);
            }
          },
        }),
      );
    i++;
  }, 1500);
  stage.say('One highlighter serves every stream; the lang and theme are options of each new transform.');
  stage.button('Next sample', { onClick: () => { i++; loop.restart(); } });

  return stage.dispose;
};

export default mount;
