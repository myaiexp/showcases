// Custom plugin: a "peak" badge kept in step with the data through the lifecycle hooks
import bb, { areaSpline } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

interface Internal {
  api: { data: { max(): { value: number }[] | number } };
  $el: { chart: { node(): HTMLElement } };
}

/** Shows the largest value on the chart in a corner badge. */
class PeakBadge {
  static version = '1.0.0';
  version = PeakBadge.version;
  $$!: Internal;
  private badge: HTMLElement | null = null;

  options: { prefix: string };

  constructor(options: { prefix: string }) {
    this.options = options;
  }

  $beforeInit(): void {}

  $init(): void {
    this.badge = document.createElement('div');
    this.badge.style.cssText =
      'position:absolute;right:8px;top:4px;padding:2px 8px;border-radius:10px;background:#ffd166;color:#222;font:11px ui-monospace,monospace;z-index:3';
    this.$$.$el.chart.node().append(this.badge);
  }

  $afterInit(): void {}

  $redraw(): void {
    const max = this.$$.api.data.max();
    const value = Array.isArray(max) ? Math.max(...max.map((d) => d.value)) : max;
    if (this.badge) this.badge.textContent = `${this.options.prefix} ${Math.round(value)}`;
  }

  $willDestroy(): void {
    this.badge?.remove();
    this.badge = null;
  }
}

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { columns: [['load', ...walk(14, 50, 12, 4)]], type: areaSpline() },
      legend: { show: false },
      plugins: [new PeakBadge({ prefix: 'peak' })],
    }),
  );
  stage.every(2400, (i) => chart.load({ columns: [['load', ...walk(14, 50, 12, 40 + i)]] }));
  stage.button('chart.plugins', { onClick: () => stage.info(`chart.plugins.length: ${(chart as unknown as { plugins: unknown[] }).plugins.length}`) });
  stage.say('plugins: [new PeakBadge()]: $init adds the badge, $redraw updates it');
});
