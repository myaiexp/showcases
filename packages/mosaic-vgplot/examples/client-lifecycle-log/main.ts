// A MosaicClient subclass that logs the coordinator's lifecycle calls
import { Query, count, type FilterExpr } from '@uwdata/mosaic-sql';
import { MosaicClient } from '@uwdata/mosaic-core';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 120, hint: 'Brush the histogram: the client is asked for a new query' });
  const { vg } = stage;

  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));
  const brush = vg.Selection.intersect();

  const log = document.createElement('pre');
  log.style.cssText = 'margin:0;font-size:11px;line-height:1.35;min-height:11em;width:100%;color:var(--fg-2);overflow:hidden';
  const lines: string[] = [];
  const note = (text: string): void => {
    lines.push(text);
    if (lines.length > (stage.preview ? 6 : 12)) lines.shift();
    log.textContent = lines.join('\n');
  };

  class LoggingClient extends MosaicClient {
    rows: unknown[] = [];
    override async prepare() {
      note('prepare()  (the docs call fields() and fieldInfo(); 0.35 has prepare)');
    }
    override query(filter?: FilterExpr) {
      note(`query(filter = ${String(filter ?? '').slice(0, 48) || 'none'})`);
      return Query.from('penguins').select('species', { n: count() }).groupby('species').where(filter ?? []);
    }
    override queryPending() {
      note('queryPending()');
      return this;
    }
    override queryResult(data: { toArray(): unknown[] }) {
      this.rows = data.toArray();
      note(`queryResult(${this.rows.length} rows)`);
      return this;
    }
    override update() {
      note('update()');
      return this;
    }
  }
  const client = new LoggingClient(brush);
  vg.coordinator().connect(client);
  stage.onDispose(() => vg.coordinator().disconnect(client));

  const plot = vg.plot(
    vg.rectY(vg.from('penguins'), { x: vg.bin('body_mass'), y: vg.count(), fill: 'steelblue', inset: 0.5 }),
    vg.intervalX({ as: brush }),
    vg.width(stage.width),
    vg.height(stage.preview ? 70 : stage.height),
  );
  stage.show(vg.vconcat(plot, log));

  if (stage.preview) {
    await stage.ghost.drawn(plot);
    stage.repeat(async () => {
      await stage.ghost.sweep(plot, [0.1, 0.25], [0.3, 0.6], 1200);
      await stage.wait(1200);
      stage.ghost.brush(plot, null);
    }, 1200);
  }
  return stage.dispose;
};

export default mount;
