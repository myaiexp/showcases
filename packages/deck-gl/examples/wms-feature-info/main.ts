// WMSLayer: getFeatureInfoText asks the service what lies under a pixel
import { Deck } from '@deck.gl/core';
import type { MapViewState, PickingInfo } from '@deck.gl/core';
import { _WMSLayer as WMSLayer } from '@deck.gl/geo-layers';
import type { Mount } from '@/types.ts';
import { tileLoadOptions } from '../../shared/tile-loaders.ts';
import { plate } from '../../shared/tile-ui.ts';
import { createStage } from '../../shared/stage.ts';

// Pixels a card asks about, in turn (the viewport is about 280 by 200 in a card).
const PROBES: [number, number][] = [[140, 100], [60, 60], [210, 150], [100, 160]];

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const view: MapViewState = { longitude: 8, latitude: 47, zoom: ctx.preview ? 5 : 6 };
  const note = plate(stage, ctx.preview ? 'asking the service ...' : 'click the map');

  const layer = new WMSLayer({
    id: 'wms',
    data: 'https://tiles.example/wms',
    serviceType: 'wms',
    layers: ['land', 'borders', 'relief'],
    loadOptions: tileLoadOptions(),
  });

  // Set by cleanup: a reply that lands after it must not touch the removed plate.
  let stopped = false;
  // The layer asks the service about a pixel of the image it last drew; x and y are viewport pixels.
  const ask = async (x: number, y: number): Promise<void> => {
    const text = await layer.getFeatureInfoText(x, y);
    if (stopped) return;
    note.set(`getFeatureInfoText(${Math.round(x)}, ${Math.round(y)})\n${text}`);
    marker.style.left = `${x}px`;
    marker.style.top = `${y}px`;
    marker.style.display = 'block';
  };
  const marker = document.createElement('div');
  Object.assign(marker.style, { position: 'absolute', width: '12px', height: '12px', margin: '-6px 0 0 -6px', border: '2px solid #ff5a8c', borderRadius: '50%', display: 'none', pointerEvents: 'none', zIndex: '2' });

  const deck = new Deck({
    device: stage.device,
    initialViewState: view,
    controller: !ctx.preview,
    layers: [layer],
    onClick: (info: PickingInfo) => {
      void ask(info.x, info.y);
    },
  });
  stage.box.append(marker);

  let timer = 0;
  if (ctx.preview) {
    let k = 0;
    // The first image arrives half a second after the first frame, so ask a little later.
    timer = window.setInterval(() => {
      const [x, y] = PROBES[k++ % PROBES.length]!;
      ask(x, y).catch(() => {});
    }, 2200);
  }
  return () => {
    stopped = true;
    window.clearInterval(timer);
    stage.release(deck);
  };
};

export default mount;
