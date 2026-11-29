// Presents SQL variants: each query becomes a temp table, shown as a table or chart with its SQL text
import { createTable, type Query } from '@uwdata/mosaic-sql';
import type { Stage } from '../../shared/stage.ts';

export interface Variant {
  /** Short name, shown in the menu and the card. */
  label: string;
  /** The query to run; its generated SQL is shown beside the result. */
  query: Query | string;
  /** Draws the result table instead of the default `vg.table`. */
  chart?: (table: string) => Element;
}

const CLAUSES = /\s(FROM|WHERE|GROUP BY|HAVING|WINDOW|QUALIFY|ORDER BY|LIMIT|OFFSET|UNION ALL|UNION|INTERSECT|EXCEPT|USING|ON)\s/g;
/** Breaks the one-line SQL the builders write at each clause, for reading. */
export const pretty = (q: Query | string): string => String(q).replace(CLAUSES, '\n$1 ');

/**
 * Runs every variant into its own temp table, shows the first and, with the menu in the full view
 * or a timer in a card, the others. Returns after the first result is on the page.
 */
export async function showQueries(stage: Stage, variants: Variant[], opts: { height?: number } = {}): Promise<void> {
  const { vg } = stage;
  const names = variants.map((_, i) => `result_${i + 1}`);
  for (let i = 0; i < variants.length; i++) {
    await vg.coordinator().exec(createTable(names[i]!, variants[i]!.query, { temp: true, replace: true }));
  }
  const height = stage.preview ? 125 : (opts.height ?? 260);
  const views = variants.map((v, i) => v.chart?.(names[i]!) ?? vg.table({ from: names[i], height, maxWidth: stage.width }));

  const holder = document.createElement('div');
  const sql = document.createElement('pre');
  sql.style.cssText = 'margin:8px 0 0;font-size:11px;line-height:1.4;color:var(--fg-2);white-space:pre-wrap;max-width:100%';
  const pick = (i: number): void => {
    holder.replaceChildren(views[i]!);
    sql.textContent = stage.preview ? `${variants[i]!.label}: ${pretty(variants[i]!.query).split('\n')[0]}` : pretty(variants[i]!.query);
  };
  pick(0);

  if (stage.preview) {
    stage.show(holder);
    const readout = stage.readout();
    const sync = (i: number): void => {
      pick(i);
      readout.textContent = sql.textContent;
    };
    sync(0);
    let i = 0;
    if (variants.length > 1) stage.every(2200, () => sync(++i % variants.length));
    return;
  }
  const which = vg.Param.value(0);
  which.addEventListener('value', (v: unknown) => pick(v as number));
  const parts: Element[] = [];
  if (variants.length > 1) {
    parts.push(vg.menu({ label: 'Query', options: variants.map((v, i) => ({ value: i, label: v.label })), as: which, value: 0 }));
  }
  parts.push(holder, sql);
  stage.show(vg.vconcat(...parts));
}
