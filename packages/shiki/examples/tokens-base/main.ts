// codeToTokensBase: just ThemedToken[][], drawn as a grid of lines and tokens
import { codeToTokensBase } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `SELECT name, count(*) AS n
FROM visits
WHERE day > now() - interval '7 days'
GROUP BY name
ORDER BY n DESC;`;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const lines = await codeToTokensBase(code, { lang: 'sql', theme: 'everforest-dark' });
  if (stage.disposed) return stage.dispose;

  const grid = stage.pane('tb-grid');
  const cells: HTMLElement[] = [];
  lines.forEach((line, y) => {
    const row = document.createElement('div');
    row.className = 'tb-row';
    row.dataset['n'] = `[${y}]`;
    line.forEach((token) => {
      const cell = document.createElement('span');
      cell.textContent = token.content;
      cell.style.color = token.color ?? '';
      cell.style.borderColor = `${token.color ?? '#888888'}66`;
      row.append(cell);
      cells.push(cell);
    });
    grid.append(row);
  });
  stage.say(`${lines.length} lines × ${lines.map((l) => l.length).join(', ')} tokens`);

  // Light up the tokens one by one, in array order.
  stage.every(stage.preview ? 140 : 220, (i) => {
    cells.forEach((c, n) => c.classList.toggle('tb-on', n === i % cells.length));
  });
  return stage.dispose;
};

export default mount;
