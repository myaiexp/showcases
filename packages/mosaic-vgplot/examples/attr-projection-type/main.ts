// A menu picks projectionType and a slider rotates the globe under projectionRotate
import { feature } from 'topojson-client';
import type { Topology } from 'topojson-specification';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { dataJSON } from '../../shared/data.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Pick a projection and rotate it', height: 400 });
  const { vg } = stage;
  const topo = await dataJSON<Topology>('countries-110m.json');
  const countries = feature(topo, topo.objects.countries! as never) as unknown as { features: object[] };

  const kinds = ['orthographic', 'equal-earth', 'natural-earth1', 'mercator', 'stereographic', 'equirectangular'];
  const kind = vg.Param.value(stage.preview ? 'orthographic' : 'equal-earth');
  const lon = vg.Param.value(0);
  const rotate = vg.Param.array([lon, -15]);
  const plot = vg.plot(
    vg.sphere({ fill: '#10243a', stroke: '#456' }),
    vg.graticule({ stroke: '#fff', strokeOpacity: 0.15 }),
    vg.geo(countries.features, { geometry: 'geometry', fill: '#6a9955', stroke: '#0a0a0a', strokeWidth: 0.4 }),
    vg.projectionType(kind),
    vg.projectionRotate(rotate),
    vg.margin(6),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(
    stage.preview
      ? plot
      : vg.vconcat(
          vg.hconcat(
            vg.menu({ label: 'projectionType', as: kind, options: kinds }),
            vg.slider({ label: 'rotate', as: lon, min: -180, max: 180, step: 1 }),
          ),
          plot,
        ),
  );

  if (stage.preview) {
    let a = 0;
    stage.every(60, () => lon.update(((a += 3) % 360) - 180));
  }
  return stage.dispose;
};

export default mount;
