// Globe ellipsoids: EllipsoidHelper draws parallels, meridians and axes for WGS84, a sphere or an exaggerated oblate earth
import Instance from '@giro3d/giro3d/core/Instance.js';
import CoordinateSystem from '@giro3d/giro3d/core/geographic/CoordinateSystem.js';
import Ellipsoid from '@giro3d/giro3d/core/geographic/Ellipsoid.js';
import { GlobeControls } from '@giro3d/giro3d/controls/GlobeControls.js';
import { EllipsoidHelper } from '@giro3d/giro3d/helpers/EllipsoidHelper.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { placeCamera } from '../../shared/b-globe.ts';

const EARTHS = {
  WGS84: Ellipsoid.WGS84,
  'sphere (6371 km)': Ellipsoid.sphere(6_371_000),
  'flattened (1/10)': new Ellipsoid({ semiMajorAxis: 6_378_137, semiMinorAxis: 6_378_137 * 0.9 }),
};
type Name = keyof typeof EARTHS;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to turn, wheel to zoom' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CoordinateSystem.epsg4978, backgroundColor: '#05070d' }));

  let helper: EllipsoidHelper | null = null;
  const show = (name: Name): void => {
    if (helper) {
      instance.remove(helper);
      helper.dispose();
    }
    helper = new EllipsoidHelper({ ellipsoid: EARTHS[name], parallels: 7, meridians: 24, segments: 48 });
    helper.showAxes = true;
    helper.showLabels = !ctx.preview;
    instance.add(helper);
    const e = EARTHS[name];
    stage.say(`${name}: semi-major ${(e.semiMajorAxis / 1000).toFixed(0)} km, semi-minor ${(e.semiMinorAxis / 1000).toFixed(0)} km, flattening ${e.flattening.toFixed(4)}`);
  };
  show('WGS84');

  const camera = instance.view.camera;
  placeCamera(camera, 30, 25, 17_000_000);
  if (!ctx.preview) {
    instance.view.setControls(stage.own(new GlobeControls({ scene: instance.scene, camera, domElement: instance.domElement, enableDamping: true })));
  } else {
    stage.tick(instance, (_dt, t) => placeCamera(camera, 30 + t * 10, 25, 17_000_000));
  }
  const names = Object.keys(EARTHS) as Name[];
  stage.select('Ellipsoid', { options: names.map((n) => ({ value: n, label: n })), onChange: show });
  if (ctx.preview) stage.every(2600, (i) => show(names[(i + 1) % names.length]!));
  stage.toggle('Axes', { checked: true, onChange: (on) => { if (helper) helper.showAxes = on; instance.notifyChange(); } });
  stage.toggle('Normals', { checked: false, onChange: (on) => { if (helper) helper.showNormals = on; instance.notifyChange(); } });
  return stage.dispose;
};

export default mount;
