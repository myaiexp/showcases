// Inspector custom panel: a Panel subclass adds your own lil-gui folder to the Inspector
import Instance from '@giro3d/giro3d/core/Instance.js';
import type Map from '@giro3d/giro3d/entities/Map.js';
import Inspector from '@giro3d/giro3d/gui/Inspector.js';
import Panel from '@giro3d/giro3d/gui/Panel.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS } from '../../shared/terrain.ts';
import { addValleyMap } from '../../shared/b-valley.ts';

class OwnedInspector extends Inspector {
  public dispose(): void {
    this.detach();
  }
}

/** A folder of our own: sliders bound to fields of this object, which drive the map's hillshade. */
class LightPanel extends Panel {
  public azimuth = 300;
  public zenith = 35;
  public exaggeration = 1.4;
  private readonly _map: Map;

  public constructor(parent: ConstructorParameters<typeof Panel>[0], instance: Instance, map: Map) {
    super(parent, instance, 'Valley light');
    this._map = map;
    this.addController(this, 'azimuth').min(0).max(360).onChange(() => this.apply());
    this.addController(this, 'zenith').min(5).max(85).onChange(() => this.apply());
    this.addController(this, 'exaggeration').min(0.5).max(4).onChange(() => this.apply());
    this.gui.open();
  }

  private apply(): void {
    this._map.lighting = { ...this._map.lighting, enabled: true, hillshadeAzimuth: this.azimuth, hillshadeZenith: this.zenith, zFactor: this.exaggeration };
    this.notify(this._map);
  }
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Use the "Valley light" folder of the Inspector' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = addValleyMap(instance, ctx.preview);

  if (!ctx.preview) {
    const slot = document.createElement('div');
    slot.style.cssText = 'position:absolute;top:8px;right:8px;z-index:5;max-height:calc(100% - 16px);overflow:auto';
    stage.root.parentElement?.append(slot);
    const inspector = stage.own(new OwnedInspector(slot, instance, { title: 'Inspector', width: 320 }));
    inspector.addPanel(new LightPanel(inspector.gui, instance, map));
    inspector.gui.open();
  } else {
    stage.tick(instance, (_dt, t) => {
      map.lighting = { ...map.lighting, enabled: true, hillshadeAzimuth: 300 + t * 40 };
    });
  }

  stage.orbit(instance, { position: [-2600, -9800, 5200], target: [0, -500, 900], spin: 0.4 });
  stage.say('class LightPanel extends Panel + inspector.addPanel(): your controls next to the built-in ones');
  return stage.dispose;
};

export default mount;
