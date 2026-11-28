// WMSLayer: one map image per view from a WMS, layers chosen from its capabilities
import { Deck } from '@deck.gl/core';
import type { MapViewState } from '@deck.gl/core';
import { _WMSLayer as WMSLayer } from '@deck.gl/geo-layers';
import type { Mount } from '@/types.ts';
import { button, check, controlBar } from '../../shared/controls.ts';
import { tileLoadOptions } from '../../shared/tile-loaders.ts';
import { plate } from '../../shared/tile-ui.ts';
import { WMS_VIEWS } from '../../shared/wms-views.ts';
import { createStage } from '../../shared/stage.ts';

interface CapabilityLayer {
  name?: string;
  title: string;
  layers?: CapabilityLayer[];
}

/** The named layers of a capabilities document, whatever their nesting. */
function named(layers: CapabilityLayer[] = []): { name: string; title: string }[] {
  return layers.flatMap((l) => [...(l.name ? [{ name: l.name, title: l.title }] : []), ...named(l.layers)]);
}

type StepView = keyof typeof WMS_VIEWS;
// A card has no pointer: it plays these steps, one every few seconds. A new view or new layers
// make the layer request a fresh image once the view has rested for half a second.
const STEPS: { layers: string[]; view: StepView }[] = [
  { layers: ['land'], view: 'World' },
  { layers: ['land', 'borders'], view: 'World' },
  { layers: ['land', 'borders', 'graticule'], view: 'World' },
  { layers: ['land', 'relief', 'graticule'], view: 'Massif' },
  { layers: ['seed-island', 'graticule'], view: 'Seed Island' },
];

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  let view: MapViewState = WMS_VIEWS.World;
  let chosen: string[] = ['land', 'borders'];
  const note = plate(stage, 'GetCapabilities ...');
  let service = '';

  const layer = (): WMSLayer =>
    new WMSLayer({
      id: 'wms',
      // The service URL. serviceType 'wms' skips autodetection; `layers` are WMS layer names.
      data: 'https://tiles.example/wms',
      serviceType: 'wms',
      layers: chosen,
      // loadOptions swaps the network for the pretend WMS (shared/tile-server.ts).
      loadOptions: tileLoadOptions(),
      onMetadataLoad: (metadata) => {
        const all = named(metadata.layers as CapabilityLayer[]);
        service = `${metadata.title}: ${all.map((l) => l.name).join(', ')}`;
        if (bar) {
          for (const l of all) check(bar, l.title, chosen.includes(l.name), (on) => toggle(l.name, on));
          for (const name of Object.keys(WMS_VIEWS) as StepView[]) button(bar, name, () => jump(WMS_VIEWS[name]));
        }
        show();
      },
    });

  const show = (): void => note.set(ctx.preview ? `layers: [${chosen.join(', ')}]` : `${service || 'GetCapabilities ...'}\nlayers: [${chosen.join(', ')}]`);
  const deck = new Deck({ device: stage.device, initialViewState: view, controller: !ctx.preview, layers: [layer()] });
  const bar = ctx.preview ? null : controlBar(el);
  const toggle = (name: string, on: boolean): void => {
    chosen = on ? [...chosen, name] : chosen.filter((n) => n !== name);
    show();
    deck.setProps({ layers: [layer()] });
  };
  const jump = (to: MapViewState): void => {
    view = to;
    deck.setProps({ initialViewState: { ...to } });
  };

  let timer = 0;
  if (ctx.preview) {
    let k = 0;
    const step = (): void => {
      const s = STEPS[k++ % STEPS.length]!;
      chosen = s.layers;
      show();
      deck.setProps({ viewState: WMS_VIEWS[s.view], layers: [layer()] });
    };
    timer = window.setInterval(step, 3200);
    step();
  }
  return () => {
    window.clearInterval(timer);
    stage.release(deck);
  };
};

export default mount;
