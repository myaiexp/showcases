// MVTLayer: data as a TileJSON URL, read back through onDataLoad
import { Deck } from '@deck.gl/core';
import type { MapViewState } from '@deck.gl/core';
import { MVTLayer } from '@deck.gl/geo-layers';
import type { Mount } from '@/types.ts';
import { ISLAND_CENTER } from '../../shared/tile-mvt.ts';
import { mvtLoadOptions } from '../../shared/tile-loaders.ts';
import { seedFill, seedRadius, seedStroke, seedWidth } from '../../shared/mvt-style.ts';
import type { SeedProps } from '../../shared/mvt-style.ts';
import { plate } from '../../shared/tile-ui.ts';
import { animate, createStage } from '../../shared/stage.ts';

interface TileJson {
  name?: string;
  attribution?: string;
  minzoom?: number;
  maxzoom?: number;
  tiles: string[];
  vector_layers?: { id: string; fields: Record<string, string> }[];
}

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const view: MapViewState = { longitude: ISLAND_CENTER[0], latitude: ISLAND_CENTER[1], zoom: ctx.preview ? 10.4 : 11.2 };
  const note = plate(stage, 'fetching tiles.json ...');

  const deck = new Deck({
    device: stage.device,
    initialViewState: view,
    controller: !ctx.preview,
    layers: [
      new MVTLayer<SeedProps>({
        id: 'MVTLayer',
        // A TileJSON URL instead of a URL template: the layer fetches it, then loads the
        // tiles it lists, within the zoom range it gives.
        data: 'https://tiles.example/vector/tiles.json',
        loadOptions: mvtLoadOptions(),
        // Typed loosely by the layer: for a TileJSON URL the value is the parsed document.
        onDataLoad: (data: unknown) => {
          const tileJSON = data as TileJson;
          const layers = tileJSON.vector_layers ?? [];
          note.set(
            ctx.preview
              ? `${tileJSON.name}\nzoom ${tileJSON.minzoom}-${tileJSON.maxzoom}, ${layers.length} layers`
              : [
                  `TileJSON: ${tileJSON.name}`,
                  `zoom ${tileJSON.minzoom} to ${tileJSON.maxzoom}`,
                  `tiles: ${tileJSON.tiles[0]}`,
                  ...layers.map((l) => `${l.id}: ${Object.keys(l.fields).join(', ')}`),
                  tileJSON.attribution ?? '',
                ].join('\n'),
          );
        },
        getFillColor: seedFill,
        getLineColor: seedStroke,
        getLineWidth: seedWidth,
        lineWidthUnits: 'pixels',
        getPointRadius: seedRadius,
        pointRadiusUnits: 'pixels',
        stroked: false,
      }),
    ],
  });

  const stop = ctx.preview
    ? animate((t) => deck.setProps({ viewState: { ...view, longitude: view.longitude + Math.sin(t * 0.3) * 0.06, latitude: view.latitude + Math.sin(t * 0.21) * 0.02 } }))
    : () => {};
  return () => {
    stop();
    stage.release(deck);
  };
};

export default mount;
