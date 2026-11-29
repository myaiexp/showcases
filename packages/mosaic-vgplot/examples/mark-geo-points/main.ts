// A database dot layer drawn on a projected geo basemap
import { feature } from 'topojson-client';
import type { Topology } from 'topojson-specification';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { dataJSON } from '../../shared/data.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('walmarts', 'data/walmarts.parquet'));
  const topo = await dataJSON<Topology>('us-counties-10m.json');
  const states = feature(topo, topo.objects.states! as never) as unknown as { features: object[] };

  const plot = vg.plot(
    vg.geo(states.features, { geometry: 'geometry', fill: '#202a24', stroke: '#667', strokeWidth: 0.5 }),
    vg.dot(vg.from('walmarts'), { x: 'longitude', y: 'latitude', r: 1.1, fill: 'orange', fillOpacity: 0.6 }),
    vg.projectionType('albers-usa'),
    vg.margin(4),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(plot);
  return stage.dispose;
};

export default mount;
