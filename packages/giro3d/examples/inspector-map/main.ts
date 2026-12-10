// Inspector on a map: the lil-gui Inspector lists the instance, camera, entities, layers and processing charts
import Instance from '@giro3d/giro3d/core/Instance.js';
import Inspector from '@giro3d/giro3d/gui/Inspector.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS } from '../../shared/terrain.ts';
import { addValleyMap } from '../../shared/b-valley.ts';

/** Inspector has detach(), not dispose(): this one detaches itself when the stage frees it. */
class OwnedInspector extends Inspector {
  public dispose(): void {
    this.detach();
  }
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Open the Inspector and expand Entities, then the map and its layers' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  addValleyMap(instance, ctx.preview);

  if (!ctx.preview) {
    // The panel is an ordinary DOM element: give it a corner of the scene to sit in.
    const slot = document.createElement('div');
    slot.style.cssText = 'position:absolute;top:8px;right:8px;z-index:5;max-height:calc(100% - 16px);overflow:auto';
    stage.root.parentElement?.append(slot);
    const inspector = stage.own(new OwnedInspector(slot, instance, { title: 'Inspector', width: 340 }));
    inspector.gui.open();
  }

  stage.orbit(instance, { position: [-2600, -9800, 5200], target: [0, -500, 900], spin: 0.5 });
  stage.say('Inspector: Instance, View, Tools, Processing, Entities and the Outliner in one lil-gui panel');
  return stage.dispose;
};

export default mount;
