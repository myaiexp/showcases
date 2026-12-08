// Sparkline plugin: one tiny chart per series in its own holder
import bb, { area, line } from 'billboard.js';
import Sparkline from 'billboard.js/dist/plugin/billboardjs-plugin-sparkline';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(
  import.meta.url,
  (stage) => {
    const cls = `spark-${Math.random().toString(36).slice(2, 8)}`;
    const holders = stage.pane({ grow: 1 });
    holders.style.cssText += ';display:flex;flex-direction:column;justify-content:space-around;padding:4px 8px';
    const names = ['cpu', 'memory', 'network', 'disk'];
    for (const name of names) {
      const row = document.createElement('div');
      row.style.cssText = 'display:flex;align-items:center;gap:8px;font:12px ui-monospace,monospace';
      const label = document.createElement('span');
      label.textContent = name;
      label.style.width = '56px';
      const holder = document.createElement('div');
      holder.className = cls;
      holder.style.cssText = 'flex:1;min-width:0';
      row.append(label, holder);
      holders.append(row);
    }
    const data = (s: number) => names.map((n, i) => [n, ...walk(30, 50, 9, s + i)]);
    const chart = stage.own(
      bb.generate({
        bindto: stage.pane({ grow: 0.001 }),
        data: { columns: data(1), types: { cpu: line(), memory: area(), network: line(), disk: area() } },
        size: { height: stage.preview ? 34 : 54 },
        point: { show: false },
        plugins: [new Sparkline({ selector: `.${cls}` })],
      }),
    );
    // The plugin moves its tooltip into document.body and never removes it.
    const tip = (chart as unknown as { internal: { $el: { tooltip: { node(): HTMLElement | null } } } }).internal.$el.tooltip.node();
    stage.onDispose(() => tip?.remove());
    stage.every(2600, (i) => chart.load({ columns: data(30 + i * 4) }));
    stage.say('new Sparkline({ selector }): one tiny chart per series');
  },
  { direction: 'row' },
);
