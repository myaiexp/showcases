// projectionDomain fits the projection to whichever country a menu selects
import { feature } from 'topojson-client';
import type { Topology } from 'topojson-specification';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { dataJSON } from '../../shared/data.ts';

interface Country {
  type: 'Feature';
  properties: { name: string };
}

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Pick a country to fit', height: 400 });
  const { vg } = stage;
  const topo = await dataJSON<Topology>('countries-110m.json');
  const all = (feature(topo, topo.objects.countries! as never) as unknown as { features: Country[] }).features;
  const names = ['Japan', 'France', 'Brazil', 'Australia', 'Chile', 'Madagascar'];
  const pick = (n: string): object => all.find((f) => f.properties.name === n) ?? all[0]!;

  const chosen = vg.Param.value('Japan');
  const domain = vg.Param.value({ type: 'FeatureCollection', features: [pick('Japan')] });
  chosen.addEventListener('value', (n: string) => domain.update({ type: 'FeatureCollection', features: [pick(n)] }));
  const inset = vg.Param.value(20);

  const plot = vg.plot(
    vg.geo(all, { geometry: 'geometry', fill: '#3a4a3f', stroke: '#0a0a0a', strokeWidth: 0.4 }),
    vg.projectionType('mercator'),
    vg.projectionDomain(domain),
    vg.projectionInset(inset),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(
    stage.preview
      ? plot
      : vg.vconcat(
          vg.hconcat(
            vg.menu({ label: 'country', as: chosen, options: names }),
            vg.slider({ label: 'inset', as: inset, min: 0, max: 100, step: 1 }),
          ),
          plot,
        ),
  );

  if (stage.preview) {
    let i = 0;
    stage.every(1500, () => chosen.update(names[++i % names.length]));
  }
  return stage.dispose;
};

export default mount;
