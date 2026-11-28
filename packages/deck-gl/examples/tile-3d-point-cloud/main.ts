// Tile3DLayer: pnts point cloud tiles, coloured by height with getPointColor
import { Deck } from '@deck.gl/core';
import type { MapViewState } from '@deck.gl/core';
import { Tile3DLayer } from '@deck.gl/geo-layers';
import type { Tileset3D } from '@loaders.gl/tiles';
import type { Mount } from '@/types.ts';
import { TERRAIN_CENTER } from '../../shared/geo-layers-art.ts';
import { tileLoadOptions } from '../../shared/tile-loaders.ts';
import { plate } from '../../shared/tile-ui.ts';
import { animate, createStage } from '../../shared/stage.ts';

type Rgba = [number, number, number, number];

/** Blue lowlands through green and yellow to white peaks. */
const RAMP: [number, Rgba][] = [
  [0, [70, 120, 220, 255]],
  [600, [60, 190, 140, 255]],
  [1300, [240, 210, 90, 255]],
  [2000, [240, 120, 90, 255]],
  [2500, [255, 255, 255, 255]],
];

function ramp(h: number): Rgba {
  let k = 1;
  while (k < RAMP.length - 1 && h > RAMP[k]![0]) k++;
  const [h0, c0] = RAMP[k - 1]!;
  const [h1, c1] = RAMP[k]!;
  const t = Math.min(1, Math.max(0, (h - h0) / (h1 - h0)));
  return [c0[0] + (c1[0] - c0[0]) * t, c0[1] + (c1[1] - c0[1]) * t, c0[2] + (c1[2] - c0[2]) * t, 255];
}

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { background: '#070d14' });
  const view: MapViewState = { longitude: TERRAIN_CENTER[0], latitude: TERRAIN_CENTER[1], zoom: ctx.preview ? 9 : 9.6, pitch: 60, bearing: 20 };
  const note = plate(stage, 'loading tileset.json ...');
  let tileset: Tileset3D | null = null;
  const show = (): void => {
    const tiles = (tileset?.selectedTiles ?? []) as { content?: { pointCount?: number } }[];
    const points = tiles.reduce((sum, t) => sum + (t.content?.pointCount ?? 0), 0);
    note.set(`${tiles.length} tiles\n${points.toLocaleString('en-US')} points`);
  };

  const deck = new Deck({
    device: stage.device,
    initialViewState: view,
    controller: !ctx.preview,
    layers: [
      new Tile3DLayer({
        id: 'tile-3d-layer',
        data: 'https://tiles.example/3d/survey/tileset.json',
        loadOptions: tileLoadOptions(),
        // Radius of every point in pixels (pnts tiles only).
        pointSize: ctx.preview ? 1.5 : 2,
        // The tiles carry no colours, so each point takes this: here the height read from
        // its position. The data is binary: the accessor gets the tile's attributes and an index.
        getPointColor: (_d: unknown, info: { index: number; data: unknown }): Rgba => {
          const { POSITION } = (info.data as { attributes: { POSITION: Float32Array } }).attributes;
          return ramp(POSITION[info.index * 3 + 2] ?? 0);
        },
        onTilesetLoad: (ts: Tileset3D) => {
          tileset = ts;
          show();
        },
      }),
    ],
  });

  const stop = ctx.preview ? animate((t) => deck.setProps({ viewState: { ...view, bearing: 20 + t * 8 } })) : () => {};
  const tick = window.setInterval(show, 400);
  return () => {
    stop();
    window.clearInterval(tick);
    stage.release(deck);
  };
};

export default mount;
