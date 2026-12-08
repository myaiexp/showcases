// The same value in four font stacks and weights, set with plain CSS on each element
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const VALUES = [1284.5, 96.25, 40312.8, 7.75, 2650.1];
const STYLES = [
  { cls: 'light', label: 'sans 200' },
  { cls: 'heavy', label: 'sans 900 italic' },
  { cls: 'mono', label: 'monospace' },
  { cls: 'serif', label: 'serif' },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Only system font stacks are used: no web fonts are loaded.' });
  const grid = document.createElement('div');
  grid.className = 'grid';
  grid.style.fontSize = stage.preview ? '19px' : '42px';
  stage.root.append(grid);

  const flows = STYLES.map((style) => {
    const cell = document.createElement('div');
    cell.className = 'cell';
    const flow = document.createElement('number-flow');
    flow.className = style.cls;
    flow.format = { minimumFractionDigits: 2, maximumFractionDigits: 2 };
    const tag = document.createElement('code');
    tag.textContent = style.label;
    cell.append(flow, tag);
    grid.append(cell);
    flow.update(VALUES[0]);
    return flow;
  });

  let index = 0;
  const next = () => {
    index = (index + 1) % VALUES.length;
    for (const flow of flows) flow.update(VALUES[index]);
  };
  stage.every(2200, next);
  stage.button('Next value', { onClick: next });

  stage.say('One value, four type styles');
  return stage.dispose;
};

export default mount;
