// Tile3DLayer: a 3D Tiles tileset of b3dm tiles, refined in three levels of detail
import { Deck } from '@deck.gl/core';
import type { MapViewState } from '@deck.gl/core';
import { MVTLayer, Tile3DLayer } from '@deck.gl/geo-layers';
import type { Tileset3D } from '@loaders.gl/tiles';
import type { Mount } from '@/types.ts';
import { mvtLoadOptions, tileLoadOptions } from '../../shared/tile-loaders.ts';
import { ISLAND_CENTER } from '../../shared/tile-mvt.ts';
import { seedFill } from '../../shared/mvt-style.ts';
import { plate } from '../../shared/tile-ui.ts';
import { animate, createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const view: MapViewState = { longitude: ISLAND_CENTER[0], latitude: ISLAND_CENTER[1], zoom: 14.6, pitch: 55, bearing: 30 };
  const note = plate(stage, 'loading tileset.json ...');
  let tileset: Tileset3D | null = null;

  // What the viewer chose to draw this frame, by level of the tile tree.
  const show = (): void => {
    const per = [0, 0, 0];
    for (const t of (tileset?.selectedTiles ?? []) as { depth: number }[]) per[t.depth] = (per[t.depth] ?? 0) + 1;
    note.set(per.map((n, level) => `level ${level}: ${n} tile${n === 1 ? ' ' : 's'}`).join('\n'));
  };

  const deck = new Deck({
    device: stage.device,
    initialViewState: view,
    controller: !ctx.preview,
    layers: [
      // Ground for the town: only the land, land use and water layers of the vector tiles,
      // picked with the MVTLoader's `layers` option.
      new MVTLayer({
        id: 'ground',
        data: 'https://tiles.example/vector/{z}/{x}/{y}.pbf',
        loadOptions: { ...mvtLoadOptions(), mvt: { ...mvtLoadOptions().mvt, layers: ['land', 'landuse', 'water'] } },
        maxZoom: 14,
        getFillColor: seedFill,
        stroked: false,
      }),
      new Tile3DLayer({
        id: 'tile-3d-layer',
        // The tileset.json entry point. Each tile it lists is a b3dm with a glTF inside; the
        // pretend server (shared/tile-server.ts) makes them, loadOptions routes the requests.
        data: 'https://tiles.example/3d/town/tileset.json',
        loadOptions: tileLoadOptions(),
        onTilesetLoad: (ts: Tileset3D) => {
          tileset = ts;
          show();
        },
        pickable: !ctx.preview,
      }),
    ],
    getTooltip: ({ object }: { object?: unknown }) => {
      const tile = object as { depth?: number; id?: string } | null | undefined;
      return tile && tile.depth !== undefined ? `tile ${tile.id}, level ${tile.depth}` : null;
    },
  });

  // Zooming out makes the tileset's geometric error small on screen: a coarse tile replaces its children.
  const stop = ctx.preview
    ? animate((t) => deck.setProps({ viewState: { ...view, zoom: 13.9 + Math.sin(t * 0.4) * 1.6, bearing: 30 + t * 5 } }))
    : () => {};
  const tick = window.setInterval(show, 300);
  return () => {
    stop();
    window.clearInterval(tick);
    stage.release(deck);
  };
};

export default mount;
