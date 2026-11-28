// MVTLayer: a URL template of vector tiles, styled by each feature's layer and class
import { Deck } from '@deck.gl/core';
import type { MapViewState, PickingInfo } from '@deck.gl/core';
import { MVTLayer } from '@deck.gl/geo-layers';
import type { MVTLayerPickingInfo } from '@deck.gl/geo-layers';
import type { Feature, Geometry } from 'geojson';
import type { Mount } from '@/types.ts';
import { ISLAND_CENTER } from '../../shared/tile-mvt.ts';
import { mvtLoadOptions } from '../../shared/tile-loaders.ts';
import type { SeedProps } from '../../shared/mvt-style.ts';
import { animate, createStage } from '../../shared/stage.ts';

type F = Feature<Geometry, SeedProps>;

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const view: MapViewState = { longitude: ISLAND_CENTER[0], latitude: ISLAND_CENTER[1], zoom: ctx.preview ? 10.3 : 11 };

  const layer = new MVTLayer<SeedProps>({
    id: 'MVTLayer',
    // The tiles come from a pretend server (shared/tile-server.ts): loadOptions swaps the
    // network for it, so the URL template reads as it would against a real tile service.
    data: 'https://tiles.example/vector/{z}/{x}/{y}.pbf',
    loadOptions: mvtLoadOptions(),
    minZoom: 0,
    maxZoom: 14,
    // Every feature carries `layerName`, the vector tile layer it came from.
    getFillColor: (f: F) => {
      switch (f.properties.layerName) {
        case 'places':
          return [255, 110, 110];
        case 'water':
          return [44, 96, 160];
        case 'buildings':
          return [190, 196, 214];
        case 'landuse':
          return [64, 112, 80];
        case 'land':
          return f.properties.class === 'island' ? [92, 116, 94] : [40, 54, 72];
        default:
          return [240, 240, 240];
      }
    },
    getLineWidth: (f: F) => {
      switch (f.properties.class) {
        case 'street':
          return 2;
        case 'motorway':
          return 5;
        default:
          return 1;
      }
    },
    getLineColor: (f: F) => (f.properties.class === 'motorway' ? [255, 196, 84] : [206, 214, 228]),
    lineWidthUnits: 'pixels',
    getPointRadius: 4,
    pointRadiusUnits: 'pixels',
    stroked: false,
    pickable: !ctx.preview,
  });

  const deck = new Deck({
    device: stage.device,
    initialViewState: view,
    controller: !ctx.preview,
    layers: [layer],
    getTooltip: ({ object }: MVTLayerPickingInfo<SeedProps> | PickingInfo) => {
      const f = object as F | null;
      return f ? (f.properties.name ?? f.properties.layerName) : null;
    },
  });

  // A card has no pointer: it drifts across the island instead.
  const stop = ctx.preview
    ? animate((t) => deck.setProps({ viewState: { ...view, longitude: view.longitude + Math.sin(t * 0.25) * 0.05, latitude: view.latitude + Math.cos(t * 0.19) * 0.02, zoom: 10.3 + Math.sin(t * 0.3) * 0.5 } }))
    : () => {};
  return () => {
    stop();
    stage.release(deck);
  };
};

export default mount;
