// A crowdfunding panel: donations roll the total, percent funded, backer count and a bar
import 'number-flow';
import 'number-flow/group';
import type { Format } from 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const GOAL = 50_000;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Donations arrive at random; donate yourself with the buttons.' });
  const panel = document.createElement('div');
  panel.className = 'panel';
  panel.style.fontSize = stage.preview ? '11px' : '18px';
  stage.root.append(panel);

  // The total and the goal sit on one line: a group keeps "of $50,000" sliding in step.
  const headline = document.createElement('number-flow-group');
  headline.className = 'headline';
  const raised = document.createElement('number-flow');
  raised.className = 'raised';
  raised.format = { style: 'currency', currency: 'USD', maximumFractionDigits: 0 };
  const goal = document.createElement('number-flow');
  goal.className = 'goal';
  goal.format = { style: 'currency', currency: 'USD', maximumFractionDigits: 0 };
  goal.numberPrefix = 'of ';
  headline.append(raised, goal);

  const bar = document.createElement('div');
  bar.className = 'bar';
  const fill = document.createElement('div');
  fill.className = 'fill';
  bar.append(fill);

  const facts = document.createElement('div');
  facts.className = 'facts';
  const fact = (label: string, format: Format) => {
    const cell = document.createElement('div');
    const flow = document.createElement('number-flow');
    flow.format = format;
    const text = document.createElement('span');
    text.textContent = label;
    cell.append(flow, text);
    facts.append(cell);
    return flow;
  };
  const percent = fact('funded', { style: 'percent', maximumFractionDigits: 1 });
  const backers = fact('backers', {});
  const average = fact('average gift', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

  panel.append(headline, bar, facts);
  goal.update(GOAL);

  let total = 0;
  let count = 0;
  const show = () => {
    raised.update(total);
    percent.update(total / GOAL);
    backers.update(count);
    average.update(count ? total / count : 0);
    fill.style.width = `${Math.min(100, (total / GOAL) * 100)}%`;
    panel.classList.toggle('done', total >= GOAL);
  };
  const reset = () => {
    total = 31_480;
    count = 412;
    show();
  };
  reset();

  const donate = (amount: number) => {
    total += amount;
    count += 1;
    show();
    stage.say(`Someone gave $${amount}`);
  };
  stage.every(1100, () => {
    if (total >= GOAL * 1.1) return reset();
    donate([5, 10, 25, 25, 50, 100, 250, 1000][Math.floor(Math.random() * 8)]!);
  });
  for (const amount of [10, 100, 2500]) stage.button(`Give $${amount}`, { onClick: () => donate(amount) });

  return stage.dispose;
};

export default mount;
