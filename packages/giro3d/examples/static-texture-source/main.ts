// Texture source: a three.js DataTexture of generated pixels used directly as a layer's image
import { DataTexture, RGBAFormat, UnsignedByteType } from 'three';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { VALLEY, VIEW, aerial } from '../../shared/a-valley.ts';

/** A 64 × 64 plasma of coloured waves, as raw RGBA bytes. */
function plasma(): DataTexture {
  const n = 64;
  const data = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const v = Math.sin(x / 5) + Math.sin(y / 7) + Math.sin((x + y) / 9);
      const i = (y * n + x) * 4;
      data[i] = 128 + 127 * Math.sin(v * 2);
      data[i + 1] = 128 + 127 * Math.sin(v * 2 + 2.1);
      data[i + 2] = 128 + 127 * Math.sin(v * 2 + 4.2);
      data[i + 3] = 255;
    }
  }
  const texture = new DataTexture(data, n, n, RGBAFormat, UnsignedByteType);
  texture.needsUpdate = true;
  return texture;
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'No canvas and no file: the pixels are a typed array wrapped in a DataTexture' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 45 } });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));
  const layer = new ColorLayer({ opacity: 0.65, source: new StaticImageSource({ source: plasma(), extent: VALLEY, flipY: false }) });
  map.addLayer(layer);

  stage.say('StaticImageSource({ source: DataTexture })');
  stage.orbit(instance, { ...VIEW.steep, spin: 0.4 });
  return stage.dispose;
};

export default mount;
