// A spy transformer logs each hook as it fires; the chips replay the order Shiki called them in
import { codeToHtml, type ShikiTransformer } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `const total = items
  .map((i) => i.price)
  .reduce((a, b) => a + b)`;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300 });
  const view = stage.pane('ho-code');
  const chips = stage.pane('ho-chips');

  // Every hook writes its name to the log; the order is what Shiki calls them in.
  const log: string[] = [];
  const spy: ShikiTransformer = {
    name: 'spy',
    preprocess() { log.push('preprocess'); },
    tokens() { log.push('tokens'); },
    span() { log.push('span'); },
    line() { log.push('line'); },
    code() { log.push('code'); },
    pre() { log.push('pre'); },
    root() { log.push('root'); },
    postprocess() { log.push('postprocess'); },
  };
  const html = await codeToHtml(code, { lang: 'ts', theme: 'vitesse-dark', transformers: [spy] });
  if (stage.disposed) return stage.dispose;
  stage.show(view, html);

  // Fold runs of the same hook into one chip with a count.
  const runs: { name: string; n: number }[] = [];
  for (const name of log) {
    const last = runs.at(-1);
    if (last?.name === name) last.n++;
    else runs.push({ name, n: 1 });
  }
  const els = runs.map(({ name, n }) => {
    const chip = document.createElement('span');
    chip.className = 'ho-chip';
    chip.textContent = n > 1 ? `${name} ×${n}` : name;
    chips.append(chip);
    return chip;
  });
  const light = (k: number) => els.forEach((c, j) => c.classList.toggle('ho-on', j === k));
  stage.say(`${log.length} hook calls in all. The chips replay them in the order Shiki made them.`);
  stage.every(stage.preview ? 450 : 700, (i) => light(i % (els.length + 2)));

  return stage.dispose;
};

export default mount;
