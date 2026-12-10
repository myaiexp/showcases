// Globe countries: country polygons in longitude/latitude drawn as a ColorLayer with an OpenLayers style function
import { Fill, Stroke, Style } from 'ol/style.js';
import { GeoJSON } from 'ol/format.js';
import Instance from '@giro3d/giro3d/core/Instance.js';
import CoordinateSystem from '@giro3d/giro3d/core/geographic/CoordinateSystem.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import { GlobeControls } from '@giro3d/giro3d/controls/GlobeControls.js';
import Atmosphere from '@giro3d/giro3d/entities/Atmosphere.js';
import Globe from '@giro3d/giro3d/entities/Globe.js';
import VectorSource from '@giro3d/giro3d/sources/VectorSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { COUNTRIES } from '../../shared/world.ts';
import { placeCamera } from '../../shared/b-globe.ts';

const PALETTE = ['#e07a5f', '#f2cc8f', '#81b29a', '#3d85c6', '#b07bc2', '#f4a261', '#8ecae6'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to turn the globe, wheel to zoom' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CoordinateSystem.epsg4978, backgroundColor: '#02030a' }));
  const globe = new Globe();
  instance.add(globe);

  // Features in EPSG:4326 are rasterized by the source into the tiles of the globe, whatever the zoom.
  const features = new GeoJSON().readFeatures(COUNTRIES);
  let outline = true;
  const source = new VectorSource({
    data: features,
    dataProjection: CoordinateSystem.epsg4326,
    style: (feature) => {
      const name = String(feature.get('name'));
      let h = 0;
      for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
      return new Style({
        fill: new Fill({ color: PALETTE[h % PALETTE.length]! }),
        stroke: new Stroke({ color: outline ? '#1d2433' : 'rgba(0,0,0,0)', width: 1 }),
      });
    },
  });
  globe.addLayer(new ColorLayer({ name: 'countries', source, backgroundColor: '#174f86' }));
  instance.add(new Atmosphere());

  const camera = instance.view.camera;
  placeCamera(camera, 15, 40, 20_000_000);
  if (!ctx.preview) {
    instance.view.setControls(stage.own(new GlobeControls({ scene: instance.scene, camera, domElement: instance.domElement, enableDamping: true })));
  } else {
    stage.tick(instance, (_dt, t) => placeCamera(camera, 15 + t * 7, 40, 20_000_000));
  }
  stage.toggle('Outlines', {
    checked: true,
    onChange: (on) => {
      outline = on;
      source.update(); // styles are read again
    },
  });
  stage.say('VectorSource + OpenLayers Style on a Globe: countries from GeoJSON features');
  return stage.dispose;
};

export default mount;
