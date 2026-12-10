// A small bar-chart overlay for the corner of a stage canvas
import type { Stage } from './stage.ts';

export interface BarRow {
  label: string;
  value: number;
}

/** A panel of horizontal bars laid over the stage's canvas; the stage frees it with its box. */
export function barChart(stage: Stage, unit: string, width = 300): { set(rows: BarRow[]): void } {
  const panel = document.createElement('div');
  panel.style.cssText = `position:absolute;left:8px;top:8px;width:${width}px;padding:6px 8px;border-radius:6px;
    background:rgba(16,20,28,.72);font:10px/1.5 ui-monospace,monospace;color:#e6e9ef;pointer-events:none`;
  stage.canvas.parentElement!.append(panel);
  return {
    set(rows) {
      const max = Math.max(...rows.map((r) => r.value), 1e-6);
      panel.replaceChildren(
        ...rows.map((r) => {
          const row = document.createElement('div');
          row.style.cssText = 'display:grid;grid-template-columns:132px 1fr 52px;gap:6px;align-items:center';
          const label = document.createElement('span');
          label.textContent = r.label;
          label.style.cssText = 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
          const track = document.createElement('div');
          const bar = document.createElement('div');
          bar.style.cssText = `height:6px;border-radius:3px;background:#2bd9ff;width:${(r.value / max) * 100}%`;
          track.append(bar);
          const value = document.createElement('span');
          value.textContent = `${r.value.toFixed(1)} ${unit}`;
          value.style.textAlign = 'right';
          row.append(label, track, value);
          return row;
        }),
      );
    },
  };
}
