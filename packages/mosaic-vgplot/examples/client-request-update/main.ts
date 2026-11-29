// A client re-queries with requestUpdate() when its LIMIT param changes
import { Query, desc } from '@uwdata/mosaic-sql';
import { MosaicClient } from '@uwdata/mosaic-core';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { renderRows, type Row } from './rows.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Slide to list more or fewer penguins' });
  const { vg } = stage;

  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const rowsParam = vg.Param.value(4);
  const host = document.createElement('div');
  const readout = stage.readout();

  class TopClient extends MosaicClient {
    override query() {
      const q = Query.from('penguins')
        .select('species', 'island', 'body_mass')
        .where(vg.isNotNull('body_mass'))
        .orderby(desc('body_mass'), 'species')
        .limit(rowsParam.value as number);
      readout.textContent = stage.preview ? `LIMIT ${rowsParam.value}` : String(q);
      return q;
    }
    override queryResult(data: { toArray(): Row[] }) {
      renderRows(host, data.toArray());
      return this;
    }
  }
  const client = new TopClient();
  vg.coordinator().connect(client);
  const onValue = (): void => void client.requestUpdate();
  rowsParam.addEventListener('value', onValue);
  stage.onDispose(() => {
    rowsParam.removeEventListener('value', onValue);
    vg.coordinator().disconnect(client);
  });

  if (stage.preview) {
    stage.show(host);
    let t = 0;
    stage.every(900, () => rowsParam.update(2 + (t++ % 5)));
  } else {
    stage.show(vg.vconcat(vg.slider({ label: 'Rows', min: 1, max: 12, step: 1, as: rowsParam }), host));
  }
  return stage.dispose;
};

export default mount;
