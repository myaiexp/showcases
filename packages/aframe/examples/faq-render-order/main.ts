// Transparent objects render in DOM order unless sortTransparentObjects sorts them far to near
import { q } from '../../shared/dom.ts';
import { aframeExample } from '../../shared/frame.ts';
import { toggle } from '../../shared/controls.ts';
import { board, createLog } from '../../shared/log.ts';
import { sway } from '../../shared/card.ts';
import { flip } from '../../shared/steps.ts';

export default aframeExample(import.meta.url, {
  scene: `
    <a-scene background="color: #0d1420" renderer="sortTransparentObjects: false">
      <!-- Listed near-to-far: without sorting the near panes draw first and the far ones then paint over them. -->
      <a-plane id="p1" width="2" height="2" color="#ef2d5e" opacity="0.6" transparent="true" position="-0.5 1.6 -2.5"></a-plane>
      <a-plane id="p2" width="2" height="2" color="#4CC3D9" opacity="0.6" transparent="true" position="0 1.6 -3.2"></a-plane>
      <a-plane id="p3" width="2" height="2" color="#ffc65d" opacity="0.6" transparent="true" position="0.5 1.6 -3.9"></a-plane>
      ${board('board', '0 3.8 -5.5', 7.4, 1.3, 74)}
      <a-plane rotation="-90 0 0" width="12" height="12" position="0 0 -3" color="#33414f"></a-plane>
    </a-scene>`,

  run(stage) {
    const log = createLog(stage, { board: '#board', caption: false });
    const scene = stage.scene;
    let renderOrderSet = false;
    // Both settings are read each time: which one decides does not depend on which changed last.
    const show = (): void => {
      const sorted: boolean = scene.getAttribute('renderer').sortTransparentObjects;
      const order = renderOrderSet ? 'furthest to nearest, renderOrder decides' : sorted ? 'furthest to nearest' : 'DOM order (pane 1 first)';
      log.show(`sortTransparentObjects: ${sorted}, renderOrder: ${renderOrderSet ? '0 far, 1 middle, 2 near' : 'all 0'}\ntransparent objects: ${order}`);
    };
    const setSorting = (on: boolean): void => {
      scene.setAttribute('renderer', { sortTransparentObjects: on });
      show();
    };
    const setRenderOrder = (on: boolean): void => {
      // Object3D.renderOrder wins over everything: the lowest value draws first.
      (['#p3', '#p2', '#p1'] as const).forEach((id, i) => (q(stage, id).getObject3D('mesh')!.renderOrder = on ? i : 0));
      renderOrderSet = on;
      show();
    };
    show();
    if (stage.preview) sway(stage, { yaw: 20 });
    flip(stage, 'sortTransparentObjects', false, setSorting, { ms: 2000 });
    if (stage.bar) toggle(stage.bar, 'renderOrder far to near', false, setRenderOrder);
  },
});
