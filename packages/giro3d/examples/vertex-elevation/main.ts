// Vertex elevation: an elevation callback returns one height per vertex, so a flat route climbs and dips
import VectorSource from 'ol/source/Vector.js';
import Instance from '@giro3d/giro3d/core/Instance.js';
import FeatureCollection from '@giro3d/giro3d/entities/FeatureCollection.js';
import type { LineString } from 'ol/geom';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS } from '../../shared/terrain.ts';
import { TOWN, TOWN_VIEW, addTownGround, makeRoute } from '../../shared/b-city.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#a9c4dc' }));
  addTownGround(instance, ctx.preview ? 512 : 1024);

  let amplitude = 60;
  const route = makeRoute();
  const lines = new FeatureCollection({
    source: new VectorSource({ features: [route] }),
    extent: TOWN,
    minLevel: 0,
    maxLevel: 0,
    // One height for every vertex of the 2D line (the array must have as many values as vertices).
    elevation: (f) => {
      const count = (f.getGeometry() as LineString).getCoordinates().length;
      return Array.from({ length: count }, (_, i) => 80 + amplitude * Math.sin((i / count) * Math.PI * 6));
    },
    style: { stroke: { color: '#ff5d73', lineWidth: 10, lineWidthUnits: 'world' } },
  });
  instance.add(lines);

  stage.orbit(instance, TOWN_VIEW);
  stage.slider('Amplitude (m)', {
    min: 0, max: 120, step: 5, value: amplitude,
    onInput: (v) => {
      amplitude = v;
      lines.updateStyles();
    },
  });
  if (ctx.preview) stage.tick(instance, (_dt, t) => {
    amplitude = 60 + 50 * Math.sin(t);
    lines.updateStyles();
  });
  stage.say('FeatureCollection elevation: (feature) => number[], one height per vertex');
  return stage.dispose;
};

export default mount;
