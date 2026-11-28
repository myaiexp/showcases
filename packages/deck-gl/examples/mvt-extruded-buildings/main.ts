// MVTLayer: GeoJsonLayer props reach the default sub layers, so buildings can extrude
import { Deck } from '@deck.gl/core';
import type { MapViewState } from '@deck.gl/core';
import { MVTLayer } from '@deck.gl/geo-layers';
import type { Mount } from '@/types.ts';
import { mvtLoadOptions } from '../../shared/tile-loaders.ts';
import { seedFill, seedRadius, seedStroke, seedWidth } from '../../shared/mvt-style.ts';
import type { SeedFeature, SeedProps } from '../../shared/mvt-style.ts';
import { ISLAND_CENTER } from '../../shared/tile-mvt.ts';
import { animate, createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const view: MapViewState = { longitude: ISLAND_CENTER[0] + 0.004, latitude: ISLAND_CENTER[1] + 0.001, zoom: ctx.preview ? 14.3 : 14.6, pitch: 58, bearing: -20 };

  const deck = new Deck({
    device: stage.device,
    initialViewState: view,
    controller: !ctx.preview,
    layers: [
      new MVTLayer<SeedProps>({
        id: 'MVTLayer',
        data: 'https://tiles.example/vector/{z}/{x}/{y}.pbf',
        loadOptions: mvtLoadOptions(),
        maxZoom: 14,
        // The default renderSubLayers draws a GeoJsonLayer per tile, so its props work here.
        // Only buildings carry a height; everything else stays flat.
        extruded: true,
        getElevation: (f: SeedFeature) => (f.properties.layerName === 'buildings' ? (f.properties.height ?? 0) : 0),
        getFillColor: seedFill,
        getLineColor: seedStroke,
        getLineWidth: seedWidth,
        lineWidthUnits: 'pixels',
        getPointRadius: seedRadius,
        pointRadiusUnits: 'pixels',
        stroked: false,
        material: { ambient: 0.5, diffuse: 0.7, shininess: 20, specularColor: [60, 64, 70] },
        // Flat polygons, lines and points sit on one plane: keep them from fighting for depth.
        parameters: { depthCompare: 'less-equal' },
        pickable: !ctx.preview,
      }),
    ],
    getTooltip: ({ object }: { object?: unknown }) => {
      const f = object as SeedFeature | null | undefined;
      return f && f.properties.layerName === 'buildings' ? `${f.properties.name}: ${f.properties.height} m, ${f.properties.use}` : null;
    },
  });

  const stop = ctx.preview ? animate((t) => deck.setProps({ viewState: { ...view, bearing: -20 + t * 6 } })) : () => {};
  return () => {
    stop();
    stage.release(deck);
  };
};

export default mount;
