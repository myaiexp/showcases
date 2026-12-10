// Tiled image source: an OpenLayers tile source whose tiles are painted in memory, wrapped for a ColorLayer
import TileImage from 'ol/source/TileImage.js';
import { createXYZ } from 'ol/tilegrid.js';
import TiledImageSource from '@giro3d/giro3d/sources/TiledImageSource.js';
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';


import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { VALLEY, VIEW } from '../../shared/a-valley.ts';

/** One tile as a data URL: a coloured square with its z/x/y label. */
function paintTile(z: number, x: number, y: number): string {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const g = canvas.getContext('2d')!;
  g.fillStyle = `hsl(${(z * 70 + x * 23 + y * 41) % 360}, 55%, 45%)`;
  g.fillRect(0, 0, 128, 128);
  g.strokeStyle = '#fff';
  g.lineWidth = 4;
  g.strokeRect(2, 2, 124, 124);
  g.fillStyle = '#fff';
  g.font = 'bold 22px monospace';
  g.fillText(`${z}/${x}/${y}`, 12, 70);
  return canvas.toDataURL('image/png');
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Zoom in: the source switches to finer levels of its own tile pyramid' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 45 } });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));

  // A tile pyramid over the valley (levels 0 to 4) and a source that makes each tile on demand.
  const tileGrid = createXYZ({ extent: [VALLEY.west, VALLEY.south, VALLEY.east, VALLEY.north], maxZoom: 4, tileSize: 128 });
  const olSource = new TileImage({
    projection: 'EPSG:3857',
    tileGrid,
    tileUrlFunction: ([z, x, y]) => (z == null || x == null || y == null ? undefined : paintTile(z, x, y)),
  });
  map.addLayer(new ColorLayer({ name: 'tiles', opacity: 0.85, source: new TiledImageSource({ source: olSource, extent: VALLEY }) }));

  stage.say('TiledImageSource({ source: new TileImage({ tileGrid, tileUrlFunction }) })');
  stage.orbit(instance, { ...VIEW.steep, spin: 0.4 });
  return stage.dispose;
};

export default mount;
