// WMSLayer: srs chooses the projection the images are requested in
import { Deck } from '@deck.gl/core';
import type { MapViewState } from '@deck.gl/core';
import { _WMSLayer as WMSLayer } from '@deck.gl/geo-layers';
import type { Mount } from '@/types.ts';
import { controlBar, select } from '../../shared/controls.ts';
import { tileLoadOptions } from '../../shared/tile-loaders.ts';
import { plate } from '../../shared/tile-ui.ts';
import { createStage } from '../../shared/stage.ts';

type Srs = 'auto' | 'EPSG:3857' | 'EPSG:4326';
const SRS: readonly Srs[] = ['auto', 'EPSG:3857', 'EPSG:4326'];

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const view: MapViewState = { longitude: 14, latitude: 52, zoom: ctx.preview ? 3.2 : 3.8 };
  const note = plate(stage);
  let srs: Srs = 'EPSG:3857';

  const layer = (): WMSLayer =>
    new WMSLayer({
      id: 'wms',
      data: 'https://tiles.example/wms',
      serviceType: 'wms',
      layers: ['land', 'graticule'],
      // 'auto' asks for EPSG:3857 in a MapView. EPSG:4326 asks for a plate carree image,
      // which the layer then stretches over web mercator: the graticule shows how far.
      srs,
      loadOptions: tileLoadOptions(),
    });
  const show = (): void => note.set(`srs: '${srs}'${srs === 'EPSG:4326' ? '\n(image stretched in latitude)' : ''}`);
  const deck = new Deck({ device: stage.device, initialViewState: view, controller: !ctx.preview, layers: [layer()] });
  const apply = (next: Srs): void => {
    srs = next;
    show();
    deck.setProps({ layers: [layer()] });
  };
  show();
  if (!ctx.preview) select(controlBar(el), 'srs', SRS, apply, srs);

  let timer = 0;
  if (ctx.preview) timer = window.setInterval(() => apply(srs === 'EPSG:3857' ? 'EPSG:4326' : 'EPSG:3857'), 3600);
  return () => {
    window.clearInterval(timer);
    stage.release(deck);
  };
};

export default mount;
