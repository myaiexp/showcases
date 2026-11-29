// geo features from a TopoJSON file, with sphere and graticule marks
import { feature } from 'topojson-client';
import type { Topology } from 'topojson-specification';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { dataJSON } from '../../shared/data.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const { vg } = stage;
  const topo = await dataJSON<Topology>('countries-110m.json');
  const countries = feature(topo, topo.objects.countries! as never) as unknown as { features: object[] };

  const plot = vg.plot(
    vg.sphere({ fill: '#0f2236', stroke: '#456' }),
    vg.graticule({ stroke: '#fff', strokeOpacity: 0.12 }),
    vg.geo(countries.features, { geometry: 'geometry', fill: '#5c8a63', stroke: '#0a0a0a', strokeWidth: 0.4 }),
    vg.projectionType('equal-earth'),
    vg.margin(6),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(plot);
  return stage.dispose;
};

export default mount;
