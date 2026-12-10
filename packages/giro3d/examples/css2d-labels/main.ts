// CSS2D labels: HTML labels pinned to 3D positions, drawn by the Instance's CSS2DRenderer
import { CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import Instance from '@giro3d/giro3d/core/Instance.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, heightAt } from '../../shared/terrain.ts';
import { addValleyMap } from '../../shared/b-valley.ts';

const PLACES: [string, number, number][] = [
  ['Lake', -300, -5200],
  ['River bend', -1000, -1750],
  ['Old pass', 2200, 2400],
  ['North ridge', -1500, 4200],
  ['Meadow', 400, -300],
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  addValleyMap(instance, ctx.preview);

  // A CSS2DObject wraps a DOM element and follows its 3D position on screen.
  const labels = PLACES.map(([name, x, y]) => {
    const div = document.createElement('div');
    div.textContent = name;
    div.style.cssText = 'font:600 12px ui-monospace,monospace;color:#10151c;background:rgba(255,255,255,0.88);padding:2px 7px;border-radius:9px;white-space:nowrap';
    const label = new CSS2DObject(div);
    label.position.set(x, y, heightAt(x, y) + 120);
    instance.add(label);
    return label;
  });

  stage.orbit(instance, { position: [-2600, -8800, 4800], target: [0, -500, 800], spin: 0.4 });
  stage.toggle('Labels', { checked: true, onChange: (v) => { labels.forEach((l) => (l.visible = v)); instance.notifyChange(); } });
  stage.say('CSS2DObject + Instance.add: DOM labels anchored on the terrain');
  return stage.dispose;
};

export default mount;
