// Custom image source: a class extending ImageSource that draws a labelled metre grid for every request
import { CanvasTexture } from 'three';
import CoordinateSystem from '@giro3d/giro3d/core/geographic/CoordinateSystem.js';
import Extent from '@giro3d/giro3d/core/geographic/Extent.js';
import ImageSource, { ImageResult, type GetImageOptions, type ImageResponse } from '@giro3d/giro3d/sources/ImageSource.js';
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';


import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { VALLEY, VIEW } from '../../shared/a-valley.ts';

/**
 * A source that makes its pictures itself: for each tile request it draws grid lines at a
 * spacing that suits the tile's scale, labelled with their map coordinates.
 */
class GridSource extends ImageSource {
  private readonly extent: Extent;

  constructor(extent: Extent) {
    // 8-bit canvas pictures, read bottom-up, ready immediately.
    super({ flipY: true, is8bit: true, synchronous: true, transparent: true });
    this.extent = extent;
  }

  getCrs(): CoordinateSystem {
    return this.extent.crs;
  }

  getExtent(): Extent {
    return this.extent;
  }

  getImages(options: GetImageOptions): ImageResponse[] {
    const { id, extent, width, height } = options;
    const request = (): ImageResult => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const g = canvas.getContext('2d')!;
      const w = extent.east - extent.west;
      // Pick a round spacing giving about four lines across the tile.
      const step = 10 ** Math.floor(Math.log10(w / 4));
      g.strokeStyle = '#ffd23a';
      g.fillStyle = '#ffffff';
      g.lineWidth = 2;
      g.font = `${Math.round(width / 18)}px monospace`;
      for (let x = Math.ceil(extent.west / step) * step; x < extent.east; x += step) {
        const px = ((x - extent.west) / w) * width;
        g.beginPath();
        g.moveTo(px, 0);
        g.lineTo(px, height);
        g.stroke();
        g.fillText(String(Math.round(x)), px + 4, height * 0.1);
      }
      const h = extent.north - extent.south;
      for (let y = Math.ceil(extent.south / step) * step; y < extent.north; y += step) {
        const py = height - ((y - extent.south) / h) * height;
        g.beginPath();
        g.moveTo(0, py);
        g.lineTo(width, py);
        g.stroke();
        g.fillText(String(Math.round(y)), 4, py - 4);
      }
      return new ImageResult({ id, texture: new CanvasTexture(canvas), extent });
    };
    return [{ id, request }];
  }
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Zoom in and the grid is redrawn finer: the source draws each tile when asked' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 45 }, backgroundColor: '#24415f' });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ name: 'grid', source: new GridSource(VALLEY) }));

  stage.say('class GridSource extends ImageSource { getImages() { ... } }');
  stage.orbit(instance, { ...VIEW.steep, spin: 0.4 });
  return stage.dispose;
};

export default mount;
