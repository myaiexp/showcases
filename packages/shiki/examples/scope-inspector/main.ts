// includeExplanation: every token carries its TextMate scope stack and the theme rule that coloured it
import { codeToTokens, type ThemedToken } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `import { readFile } from 'node:fs/promises'

const MAX = 10 // lines to show
export async function head(path: string) {
  const text = await readFile(path, 'utf8')
  return text.split(/\\r?\\n/).slice(0, MAX)
}`;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 380, hint: 'Hover a token to see why it has its colour.' });

  const { tokens, bg, fg } = await codeToTokens(code, {
    lang: 'ts',
    theme: 'dark-plus',
    includeExplanation: true,
  });
  if (stage.disposed) return stage.dispose;

  const row = stage.pane('si-row');
  const pre = document.createElement('pre');
  pre.className = 'si-code';
  pre.style.background = bg ?? '';
  pre.style.color = fg ?? '';
  const panel = stage.pane('si-panel', row);
  row.prepend(pre);

  const spans: [HTMLSpanElement, ThemedToken][] = [];
  for (const line of tokens) {
    for (const token of line) {
      const span = document.createElement('span');
      span.textContent = token.content;
      span.style.color = token.color ?? '';
      pre.append(span);
      if (token.content.trim()) spans.push([span, token]);
    }
    pre.append('\n');
  }

  const inspect = ([span, token]: [HTMLSpanElement, ThemedToken]) => {
    for (const [s] of spans) s.classList.toggle('si-on', s === span);
    panel.replaceChildren();
    // A token may cover several explanation parts; the first one is enough here.
    const part = token.explanation?.[0];
    const head = document.createElement('div');
    head.className = 'si-head';
    head.textContent = `"${token.content}"  ${token.color ?? ''}`;
    head.style.borderColor = token.color ?? '';
    panel.append(head);
    // Scopes run outermost first; the innermost one is the most specific.
    for (const scope of part?.scopes ?? []) {
      const div = document.createElement('div');
      div.className = 'si-scope';
      div.textContent = scope.scopeName;
      const rule = scope.themeMatches?.at(-1);
      if (rule) {
        const hit = document.createElement('span');
        hit.className = 'si-rule';
        hit.textContent = `← ${rule.name ?? String(rule.scope)}`;
        div.append(hit);
      }
      panel.append(div);
    }
  };

  for (const pair of spans) {
    pair[0].addEventListener('pointerenter', () => inspect(pair), { signal: stage.signal });
  }
  inspect(spans.find(([, t]) => t.content === 'readFile') ?? spans[0]!);
  stage.say(`${spans.length} tokens, each with its scope stack. "←" marks the theme rule that matched.`);

  if (stage.preview) {
    // Cards walk through a few telling tokens.
    const picks = ['readFile', "'node:fs/promises'", 'MAX', '// lines to show', 'async', 'string', '/'];
    let i = 0;
    stage.every(1300, () => {
      const want = picks[i++ % picks.length]!;
      const hit = spans.find(([, t]) => t.content.trim() === want) ?? spans[i % spans.length]!;
      inspect(hit);
    });
  }

  return stage.dispose;
};

export default mount;
