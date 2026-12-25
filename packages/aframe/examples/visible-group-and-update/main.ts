// A container's visible flag hides everything inside it
import { q } from '../../shared/dom.ts';
import { aframeExample } from '../../shared/frame.ts';
import { showStatus } from '../../shared/log.ts';
import { runSteps } from '../../shared/steps.ts';

export default aframeExample(import.meta.url, {
  scene: `
    <a-scene background="color: #10151c">
      <a-entity id="group" position="0 1.6 -4">
        <a-box position="-1.5 0 0" color="#EF2D5E"></a-box>
        <a-sphere position="0 0 0" radius="0.7" color="#4CC3D9"></a-sphere>
        <a-cone position="1.5 0 0" radius-bottom="0.6" radius-top="0" color="#FFC65D"></a-cone>
      </a-entity>
      <a-torus position="0 0.2 -4" radius="1.6" radius-tubular="0.04" color="#cfd8e3" rotation="90 0 0"></a-torus>
    </a-scene>`,
  run(stage) {
    const group = q(stage, '#group');
    const show = (via: string): void => {
      const text = `${via}\ngetAttribute('visible') = ${group.getAttribute('visible')}   object3D.visible = ${group.object3D.visible}   component data = ${group.components.visible?.data ?? 'none yet'}`;
      showStatus(stage, text, `${via}: visible = ${group.object3D.visible}`);
    };
    const viaAttribute = (): void => {
      const next = !group.object3D.visible;
      group.setAttribute('visible', next);
      // A write to object3D.visible leaves the component's data behind. When that data already equals `next`,
      // setAttribute sees no change and skips update(), so apply the data here.
      if (group.object3D.visible !== next) group.components.visible!.update();
      show("setAttribute('visible', …)");
    };
    const viaThree = (): void => {
      group.object3D.visible = !group.object3D.visible;
      show('object3D.visible = …');
    };
    runSteps(stage, [
      ["setAttribute('visible', !visible)", viaAttribute],
      ['object3D.visible = !visible', viaThree],
    ], { ms: 1300 });
    show('initial');
  },
});
