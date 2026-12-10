// Sun exposure: SunExposure simulates a summer day over a patch of the valley and returns a point cloud of results
import ColorMap from '@giro3d/giro3d/core/ColorMap.js';
import Extent from '@giro3d/giro3d/core/geographic/Extent.js';
import Instance from '@giro3d/giro3d/core/Instance.js';
import type PointCloud from '@giro3d/giro3d/entities/PointCloud.js';
import { SunExposure, type VariableName } from '@giro3d/giro3d/interactions/SunExposure.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, heightAt } from '../../shared/terrain.ts';
import { ramp } from '../../shared/b-cloud.ts';
import { SPOT, addValleyMap, spotView } from '../../shared/b-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The simulation runs once on load: wait for the progress to finish' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = addValleyMap(instance, ctx.preview, false);

  // A probe every 25 m over a 1 km square; one step every 3 hours between 6:00 and 18:00 UTC.
  const half = ctx.preview ? 250 : 500;
  const limits = new Extent(CRS, SPOT.x - half, SPOT.x + half, SPOT.y - half, SPOT.y + half);
  let result: PointCloud | null = null;
  const sun = stage.own(
    new SunExposure({
      instance,
      objects: [map],
      limits,
      start: new Date(Date.UTC(2026, 5, 21, 6, 0)),
      end: new Date(Date.UTC(2026, 5, 21, 18, 0)),
      temporalResolution: 3 * 3600,
      spatialResolution: ctx.preview ? 20 : 25,
    }),
  );
  // `progress` runs from 0 to 1 while the simulation steps through the day.
  stage.every(300, () => {
    if (!result) stage.say(`Simulating the sun: ${Math.round(sun.progress * 100)} %`);
  });

  const names: VariableName[] = ['hoursOfSunlight', 'irradiation', 'meanIrradiance'];
  void sun
    .compute({ signal: stage.signal })
    .then((r) => {
      result = r.entity;
      result.pointSize = 5;
      const show = (name: VariableName): void => {
        const v = r.variables[name];
        result?.setAttributeColorMap(name, new ColorMap({ colors: ramp(['#1b1b3a', '#6a2c70', '#f08a5d', '#ffe66d']), min: v.min, max: v.max }));
        result?.setActiveAttribute(name);
        instance.notifyChange(result);
        stage.say(`${name}: ${v.min.toFixed(1)} to ${v.max.toFixed(1)}, mean ${v.mean.toFixed(1)}`);
      };
      show('hoursOfSunlight');
      stage.select('Variable', { options: names.map((n) => ({ value: n, label: n })), onChange: show });
    })
    .catch(() => undefined);

  const z = heightAt(SPOT.x, SPOT.y);
  stage.orbit(instance, spotView(z, 4));
  stage.say('SunExposure.compute(): probes on the terrain, shadows included');
  return stage.dispose;
};

export default mount;
