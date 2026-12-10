// Feature points: landmarks as Point features, drawn as sprites with a size, colour and custom image
import { CanvasTexture } from 'three';
import VectorSource from 'ol/source/Vector.js';
import Instance from '@giro3d/giro3d/core/Instance.js';
import FeatureCollection from '@giro3d/giro3d/entities/FeatureCollection.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS } from '../../shared/terrain.ts';
import { TOWN, TOWN_VIEW, addTownGround, makeLandmarks } from '../../shared/b-city.ts';

/** A round marker painted on a canvas, usable as a point image. */
function marker(color: string): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  g.beginPath();
  g.arc(32, 32, 26, 0, Math.PI * 2);
  g.fillStyle = color;
  g.fill();
  g.lineWidth = 6;
  g.strokeStyle = '#ffffff';
  g.stroke();
  return new CanvasTexture(c);
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#a9c4dc' }));
  addTownGround(instance, ctx.preview ? 512 : 1024);

  const textures = { civic: marker('#e8590c'), transport: marker('#1c7ed6'), health: marker('#2f9e44') };
  let size = 48;
  const points = new FeatureCollection({
    source: new VectorSource({ features: makeLandmarks() }),
    extent: TOWN,
    minLevel: 0,
    maxLevel: 0,
    elevation: 30, // the sprites float 30 m above the ground
    style: (f) => ({
      point: {
        image: textures[f.get('kind') as keyof typeof textures],
        pointSize: size,
        sizeAttenuation: false,
      },
    }),
  });
  instance.add(points);

  stage.orbit(instance, TOWN_VIEW);
  stage.slider('Point size', {
    min: 16, max: 160, step: 4, value: size,
    onInput: (v) => {
      size = v;
      points.updateStyles();
    },
  });
  if (ctx.preview) {
    // Each distinct size makes new materials, so step through a few sizes rather than animating.
    stage.every(1200, (i) => {
      size = [40, 72, 104, 72][i % 4]!;
      points.updateStyles();
    });
  }
  stage.say('PointStyle: image, pointSize and sizeAttenuation turn Point features into markers');
  return stage.dispose;
};

export default mount;
