// MosaicClient.queryError shows a failed query's message; requestQuery retries
import { Query, count } from '@uwdata/mosaic-sql';
import { MosaicClient } from '@uwdata/mosaic-core';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Alternates between a broken query and a good one' });
  const { vg } = stage;

  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const status = document.createElement('pre');
  status.style.cssText = 'margin:0;white-space:pre-wrap;max-width:100%;min-height:6em;font-size:12px';
  stage.show(status);
  const readout = stage.readout();

  class ReportingClient extends MosaicClient {
    override queryPending() {
      status.style.color = 'var(--fg-2)';
      status.textContent = 'queryPending()…';
      return this;
    }
    override queryResult(data: { numRows: number; toArray(): { n: number }[] }) {
      status.style.color = 'var(--green, #6c6)';
      status.textContent = `queryResult(): ${data.numRows} row, n = ${data.toArray()[0]!.n}`;
      return this;
    }
    override queryError(error: unknown) {
      status.style.color = 'tomato';
      status.textContent = `queryError(): ${String(error).slice(0, stage.preview ? 90 : 300)}`;
      return this;
    }
  }
  const client = new ReportingClient();
  vg.coordinator().connect(client);
  stage.onDispose(() => vg.coordinator().disconnect(client));

  let bad = false;
  const next = (): void => {
    bad = !bad;
    const q = bad ? Query.from('penguins').select({ n: count('no_such_column') }) : Query.from('penguins').select({ n: count() });
    readout.textContent = String(q);
    void client.requestQuery(q);
  };
  next();
  if (stage.preview) stage.every(1800, next);
  else {
    const button = document.createElement('button');
    button.textContent = 'Send the other query';
    button.addEventListener('click', next);
    stage.show(button);
  }
  return stage.dispose;
};

export default mount;
