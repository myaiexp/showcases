// MVTLayer: highlightedFeatureId finds a road in every tile it crosses, by a property
import { Deck } from '@deck.gl/core';
import type { MapViewState, PickingInfo } from '@deck.gl/core';
import { MVTLayer } from '@deck.gl/geo-layers';
import type { Mount } from '@/types.ts';
import { ISLAND_CENTER } from '../../shared/tile-mvt.ts';
import { mvtLoadOptions } from '../../shared/tile-loaders.ts';
import { seedFill, seedRadius, seedStroke, seedWidth } from '../../shared/mvt-style.ts';
import type { SeedFeature, SeedProps } from '../../shared/mvt-style.ts';
import { plate } from '../../shared/tile-ui.ts';
import { animate, createStage } from '../../shared/stage.ts';

// The roads in the tiles have no feature id, only a `uid` property, so a road cut by tile
// edges is several features with one uid. These are the island's long roads.
const ROADS: [number, string][] = [
  [1000, 'Ring Road'],
  [1001, 'Route 2'],
  [1002, 'Route 3'],
  [1003, 'Route 4'],
  [1004, 'Route 5'],
];

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const view: MapViewState = { longitude: ISLAND_CENTER[0], latitude: ISLAND_CENTER[1], zoom: ctx.preview ? 10.2 : 10.9 };
  const note = plate(stage);
  let chosen: number | null = ROADS[0]![0];

  const layers = () => [
    new MVTLayer<SeedProps>({
      id: 'MVTLayer',
      data: 'https://tiles.example/vector/{z}/{x}/{y}.pbf',
      loadOptions: mvtLoadOptions(),
      maxZoom: 14,
      // Without a feature id, name the property that identifies a feature across tiles.
      uniqueIdProperty: 'uid',
      // Every feature whose uid matches is highlighted, in every tile that holds a piece of it.
      highlightedFeatureId: chosen,
      highlightColor: [255, 70, 150, 255],
      getFillColor: seedFill,
      getLineColor: seedStroke,
      getLineWidth: seedWidth,
      lineWidthUnits: 'pixels',
      getPointRadius: seedRadius,
      pointRadiusUnits: 'pixels',
      stroked: false,
      pickable: !ctx.preview,
      onClick: (info: PickingInfo) => {
        const f = info.object as SeedFeature | null;
        const uid = f?.properties.uid;
        if (uid === undefined) return;
        chosen = uid;
        show();
        deck.setProps({ layers: layers() });
      },
    }),
  ];
  const show = (): void => {
    const name = ROADS.find(([id]) => id === chosen)?.[1] ?? 'a street';
    note.set(chosen === null ? 'highlightedFeatureId: null' : `highlightedFeatureId: ${chosen}\n${name}${ctx.preview ? '' : '\nclick a road to highlight it'}`);
  };

  const deck = new Deck({ device: stage.device, initialViewState: view, controller: !ctx.preview, layers: layers() });
  show();

  // A card has no pointer: it steps through the long roads instead.
  let stop = (): void => {};
  if (ctx.preview) {
    let last = -1;
    stop = animate((t) => {
      const k = Math.floor(t / 2) % ROADS.length;
      if (k === last) return;
      last = k;
      chosen = ROADS[k]![0];
      show();
      deck.setProps({ layers: layers() });
    });
  }
  return () => {
    stop();
    stage.release(deck);
  };
};

export default mount;
