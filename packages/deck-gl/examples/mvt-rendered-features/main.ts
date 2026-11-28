// MVTLayer: getRenderedFeatures lists what the viewport shows, counted here by layer
import { Deck } from '@deck.gl/core';
import type { MapViewState } from '@deck.gl/core';
import { MVTLayer } from '@deck.gl/geo-layers';
import type { Feature } from 'geojson';
import type { Mount } from '@/types.ts';
import { ISLAND_CENTER } from '../../shared/tile-mvt.ts';
import { mvtLoadOptions } from '../../shared/tile-loaders.ts';
import { seedFill, seedRadius, seedStroke, seedWidth } from '../../shared/mvt-style.ts';
import type { SeedProps } from '../../shared/mvt-style.ts';
import { plate } from '../../shared/tile-ui.ts';
import { animate, createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const view: MapViewState = { longitude: ISLAND_CENTER[0], latitude: ISLAND_CENTER[1], zoom: ctx.preview ? 12.6 : 12.8 };
  const note = plate(stage, 'loading tiles ...');
  let timer = 0;

  const layer = new MVTLayer<SeedProps>({
    id: 'MVTLayer',
    data: 'https://tiles.example/vector/{z}/{x}/{y}.pbf',
    loadOptions: mvtLoadOptions(),
    maxZoom: 14,
    // getRenderedFeatures picks every object in the viewport, so the layer must be pickable.
    pickable: true,
    // GeoJSON features, not the binary format: with binary tiles the pick comes back with almost no polygons.
    binary: false,
    // Features cut by a tile edge come back once per piece, unless a property names them.
    uniqueIdProperty: 'uid',
    getFillColor: seedFill,
    getLineColor: seedStroke,
    getLineWidth: seedWidth,
    lineWidthUnits: 'pixels',
    getPointRadius: seedRadius,
    pointRadiusUnits: 'pixels',
    stroked: false,
    // Called once every tile the viewport needs has loaded.
    onViewportLoad: () => count(),
  });

  const count = (): void => {
    const features = layer.getRenderedFeatures() as Feature<never, SeedProps>[];
    const byLayer = new Map<string, number>();
    for (const f of features) byLayer.set(f.properties.layerName, (byLayer.get(f.properties.layerName) ?? 0) + 1);
    const rows = ['land', 'landuse', 'water', 'roads', 'buildings', 'places'].map((name) => `${name.padEnd(10)}${String(byLayer.get(name) ?? 0).padStart(4)}`);
    note.set(`getRenderedFeatures(): ${features.length}\n${rows.join('\n')}`);
  };
  // The docs advise against counting on every view change: wait until the view rests.
  const later = (): void => {
    window.clearTimeout(timer);
    timer = window.setTimeout(count, 300);
  };

  const deck = new Deck({
    device: stage.device,
    initialViewState: view,
    controller: !ctx.preview,
    layers: [layer],
    onViewStateChange: later,
  });

  // A card has no pointer: it pans around the town and counts again every second and a half.
  const stop = ctx.preview ? animate((t) => deck.setProps({ viewState: { ...view, longitude: view.longitude + Math.sin(t * 0.35) * 0.02, latitude: view.latitude + Math.sin(t * 0.27) * 0.012 } })) : () => {};
  const recount = ctx.preview ? window.setInterval(count, 1500) : 0;
  return () => {
    stop();
    window.clearInterval(recount);
    window.clearTimeout(timer);
    stage.release(deck);
  };
};

export default mount;
