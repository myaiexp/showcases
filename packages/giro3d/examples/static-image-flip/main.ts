// Static image flipY: a texture source can be read bottom-up or top-down
import { CanvasTexture } from 'three';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';

import Map from '@giro3d/giro3d/entities/Map.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS } from '../../shared/terrain.ts';
import { VALLEY, VIEW } from '../../shared/a-valley.ts';

function letters(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const g = canvas.getContext('2d')!;
  g.fillStyle = '#20324a';
  g.fillRect(0, 0, 512, 512);
  g.fillStyle = '#ffd23a';
  g.font = 'bold 200px sans-serif';
  g.textAlign = 'center';
  g.fillText('TOP', 256, 220);
  g.fillStyle = '#7ad0ff';
  g.fillText('END', 256, 450);
  return canvas;
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'With flipY false a canvas texture reads the right way up; true turns it upside down' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: false, terrain: false });
  instance.add(map);

  let layer: ColorLayer | null = null;
  const apply = (flipY: boolean): void => {
    if (layer) map.removeLayer(layer, { disposeLayer: true });
    // flipY only applies when the source is a three.js texture.
    const texture = new CanvasTexture(letters());
    layer = new ColorLayer({ source: new StaticImageSource({ source: texture, extent: VALLEY, flipY }) });
    map.addLayer(layer);
    stage.say(`StaticImageSource({ source: texture, flipY: ${flipY} })`);
  };
  apply(false);
  stage.toggle('flipY', { checked: false, onChange: apply });
  if (ctx.preview) stage.every(2200, (i) => apply(i % 2 === 0));

  stage.orbit(instance, { ...VIEW.top, position: [0, -2000, 22000], spin: 0 });
  return stage.dispose;
};

export default mount;
