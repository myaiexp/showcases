// A year of strong earthquakes on a turning orthographic globe
import { feature } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import type { Mount } from '@/types.ts';
import { dataJSON } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 460, hint: 'Drag the sliders to turn the globe' });
  const { vg } = stage;

  await vg.coordinator().exec(vg.loadParquet('quakes', 'data/earthquakes.parquet'));
  // No spatial extension offline: the land outline is GeoJSON passed straight to the geo mark.
  // vgplot turns the feature objects into columns, so the geometry column is named explicitly.
  const world = await dataJSON<Topology<{ land: GeometryCollection }>>('countries-110m.json');
  const land = feature(world, world.objects.land).features;

  const longitude = vg.Param.value(-150);
  const latitude = vg.Param.value(-15);
  // projectionRotate takes one [λ, φ] value, so it gets a Param of its own, fed by the two above.
  const rotate = vg.Param.value([-longitude.value, -latitude.value]);
  const turn = (): unknown => rotate.update([-longitude.value, -latitude.value]);
  longitude.addEventListener('value', turn);
  latitude.addEventListener('value', turn);
  stage.onDispose(() => {
    longitude.removeEventListener('value', turn);
    latitude.removeEventListener('value', turn);
  });

  const size = Math.min(stage.width, stage.height);
  const globe = vg.plot(
    vg.sphere({ fill: '#0b1726', stroke: 'currentColor', strokeOpacity: 0.5 }),
    vg.graticule({ stroke: 'currentColor', strokeOpacity: 0.12 }),
    vg.geo(land, { geometry: 'geometry', fill: '#2c3a4d', stroke: '#51627a', strokeWidth: 0.5 }),
    vg.dot(vg.from('quakes'), {
      x: 'longitude',
      y: 'latitude',
      r: vg.sql`exp(magnitude)`,
      fill: '#ff7a3d',
      fillOpacity: 0.35,
      stroke: '#ff7a3d',
      strokeWidth: 0.6,
    }),
    vg.projectionType('orthographic'),
    vg.projectionRotate(rotate),
    vg.rRange([0, 18]),
    vg.margin(4),
    vg.width(size),
    vg.height(size),
  );

  if (stage.preview) {
    stage.show(globe);
    stage.every(60, () => longitude.update(((longitude.value + 181) % 360) - 180));
  } else {
    stage.show(
      vg.vconcat(
        vg.hconcat(
          vg.slider({ label: 'Longitude', as: longitude, min: -180, max: 180, step: 1 }),
          vg.slider({ label: 'Latitude', as: latitude, min: -90, max: 90, step: 1 }),
        ),
        globe,
      ),
    );
  }
  return stage.dispose;
};

export default mount;
