// A post going viral: compact counters climb from thousands into millions, K turning into M
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const STATS = [
  { icon: '▶', label: 'views', start: 912_000, rate: 0.03 },
  { icon: '♥', label: 'likes', start: 86_400, rate: 0.035 },
  { icon: '↻', label: 'shares', start: 9_640, rate: 0.04 },
  { icon: '✎', label: 'replies', start: 948, rate: 0.045 },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The counts grow a few percent each tick. Restart to watch 999.9K become 1M.' });
  const post = document.createElement('div');
  post.className = 'post';
  post.style.fontSize = stage.preview ? '11px' : '18px';
  const text = document.createElement('p');
  text.textContent = 'Just shipped: digits that spin, symbols that fade, layouts that slide.';
  const row = document.createElement('div');
  row.className = 'stats';
  post.append(text, row);
  stage.root.append(post);

  const counters = STATS.map((stat) => {
    const cell = document.createElement('div');
    cell.className = 'stat';
    const icon = document.createElement('span');
    icon.className = 'icon';
    icon.textContent = stat.icon;
    const flow = document.createElement('number-flow');
    // 1234 → "1.2K", 1234567 → "1.2M": when the unit letter changes, it fades across.
    flow.format = { notation: 'compact', maximumFractionDigits: 1 };
    const label = document.createElement('span');
    label.className = 'label';
    label.textContent = stat.label;
    cell.append(icon, flow, label);
    row.append(cell);
    return { stat, flow, count: stat.start };
  });

  const restart = () => {
    for (const c of counters) {
      c.count = c.stat.start;
      c.flow.update(c.count);
    }
  };
  restart();

  stage.every(1300, (i) => {
    if (stage.preview && i % 14 === 13) return restart();
    for (const c of counters) {
      c.count = Math.round(c.count * (1 + c.stat.rate * (0.4 + Math.random())));
      c.flow.update(c.count);
    }
    stage.say(`${counters[0]!.count.toLocaleString('en-US')} views`);
  });
  stage.button('Restart', { onClick: restart });

  return stage.dispose;
};

export default mount;
