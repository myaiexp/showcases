// structure: 'inline' gives token spans without <pre>, <code> or line wrappers, for code inside prose
import { codeToHtml } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const snippets: [string, string][] = [
  ['ts', 'array.map((x) => x * 2)'],
  ['css', 'display: grid; gap: 1rem'],
  ['bash', 'git commit -m "fix: typo"'],
  ['py', 'sorted(words, key=len)'],
];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 200 });
  const p = document.createElement('p');
  p.className = 'is-prose';
  const slot = document.createElement('span');
  slot.className = 'is-code';
  p.append('To get there, run ', slot, ' and look at what comes back. The rest of the sentence wraps around it as usual.');
  stage.root.append(p);

  const show = async (i: number) => {
    const [lang, code] = snippets[i % snippets.length]!;
    const html = await codeToHtml(code, { lang, theme: 'vitesse-dark', structure: 'inline' });
    if (stage.disposed) return;
    stage.show(slot, html);
    stage.say(`<span>…</span> × ${slot.children.length}: no <pre>, no <code>, no background.`);
  };
  await show(0);
  stage.every(1600, (i) => void show(i + 1));
  return stage.dispose;
};

export default mount;
