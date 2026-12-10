// Blue planet: a Globe in ECEF with land painted in code, wrapped in an Atmosphere that follows the sun
import { Vector3 } from 'three';
import Coordinates from '@giro3d/giro3d/core/geographic/Coordinates.js';
import CoordinateSystem from '@giro3d/giro3d/core/geographic/CoordinateSystem.js';
import Extent from '@giro3d/giro3d/core/geographic/Extent.js';
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import { GlobeControls } from '@giro3d/giro3d/controls/GlobeControls.js';
import Atmosphere from '@giro3d/giro3d/entities/Atmosphere.js';
import Globe from '@giro3d/giro3d/entities/Globe.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { paintWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to turn the globe, wheel to zoom' });
  // A globe lives in ECEF: metres from the centre of the earth (EPSG:4978).
  const instance = stage.own(
    new Instance({ target: stage.root, crs: CoordinateSystem.epsg4978, backgroundColor: '#000005' }),
  );

  const globe = new Globe();
  instance.add(globe);
  // An image covering Extent.WGS84 (longitude and latitude) is wrapped round the whole ellipsoid.
  globe.addLayer(
    new ColorLayer({
      name: 'earth',
      source: new StaticImageSource({
        source: paintWorld(ctx.preview ? 1024 : 4096, { ocean: '#174f86', land: '#7fa552', borders: '#e8e4c0' }),
        extent: Extent.WGS84,
      }),
    }),
  );

  // The atmosphere scatters light from wherever its sun is: blue by day, a red rim at dusk.
  const atmosphere = new Atmosphere();
  instance.add(atmosphere);

  // Start 18,000 km above the Atlantic.
  const camera = instance.view.camera;
  new Coordinates(CoordinateSystem.epsg4326, -30, 20, 18_000_000).as(CoordinateSystem.epsg4978).toVector3(camera.position);
  camera.lookAt(0, 0, 0);
  if (!ctx.preview) {
    const controls = stage.own(
      new GlobeControls({ scene: instance.scene, camera, domElement: instance.domElement, enableDamping: true }),
    );
    instance.view.setControls(controls);
  }

  // The sun circles the equator once a minute; the card's camera turns the other way.
  const sun = new Vector3();
  stage.tick(instance, (_dt, t) => {
    const angle = 0.3 - (t / 60) * Math.PI * 2;
    sun.set(Math.cos(angle), Math.sin(angle), 0.3).multiplyScalar(150_000_000_000);
    atmosphere.setSunPosition(sun);
    if (ctx.preview) {
      const a = -0.5 + t * 0.08;
      camera.position.set(Math.cos(a), Math.sin(a), 0.4).normalize().multiplyScalar(26_000_000);
      camera.lookAt(0, 0, 0);
    }
  });

  stage.toggle('Atmosphere', {
    checked: true,
    onChange: (on) => {
      atmosphere.visible = on;
      instance.notifyChange();
    },
  });
  stage.say('Globe + Atmosphere.setSunPosition: the sky glow follows a sun circling the earth');
  return stage.dispose;
};

export default mount;
