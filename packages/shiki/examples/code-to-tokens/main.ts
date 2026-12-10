// codeToTokens: the coloured pieces of each line, as plain objects you render yourself
import { codeToTokens } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const samples = ['<div class="foo">bar</div>', '<a href="/docs" target="_blank">Read</a>', '<img src="a.png" alt="" />'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const chips = stage.pane('ct-chips');

  const render = async (code: string) => {
    const { tokens, bg } = await codeToTokens(code, { lang: 'html', theme: 'min-dark' });
    if (stage.disposed) return;
    chips.replaceChildren();
    chips.style.background = bg ?? '';
    for (const token of tokens[0] ?? []) {
      const chip = document.createElement('div');
      chip.className = 'ct-chip';
      const text = document.createElement('code');
      text.textContent = token.content.replace(/ /g, '·');
      text.style.color = token.color ?? '';
      const info = document.createElement('small');
      info.textContent = `${token.offset} · ${token.color}`;
      chip.append(text, info);
      chips.append(chip);
    }
    stage.say(`${tokens[0]?.length ?? 0} tokens: { content, offset, color, fontStyle }`);
  };

  stage.text('Code', { value: samples[0]!, onChange: (v) => void render(v) });
  await render(samples[0]!);
  if (stage.preview) stage.every(1800, (i) => void render(samples[(i + 1) % samples.length]!));
  return stage.dispose;
};

export default mount;
