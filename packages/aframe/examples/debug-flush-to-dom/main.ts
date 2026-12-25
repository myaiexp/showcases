// The raw DOM attribute versus component data, with and without the debug component
import { attributeText, q } from '../../shared/dom.ts';
import { button } from '../../shared/controls.ts';
import { aframeExample } from '../../shared/frame.ts';
import { fmt } from '../../shared/format.ts';
import { showStatus } from '../../shared/log.ts';
import { flip } from '../../shared/steps.ts';

export default aframeExample(import.meta.url, {
  scene: `
    <a-scene background="color: #10151c">
      <a-box id="mover" position="-2 1.6 -4" color="#7BC8A4"
             animation="property: position; to: 2 1.6 -4; dur: 3000; dir: alternate; easing: easeInOutSine; loop: true"></a-box>
    </a-scene>`,
  run(stage) {
    const el = q(stage, '#mover');
    stage.every(200, () => {
      const raw = attributeText(el, 'position');
      const text = `debug on: ${stage.scene.hasAttribute('debug')}\nDOM attribute  position="${raw}"\ncomponent data  ${fmt(el.object3D.position)}`;
      showStatus(stage, text, `DOM position="${raw}"`);
    });
    const setDebug = (on: boolean): void => {
      if (on) stage.scene.setAttribute('debug', '');
      else stage.scene.removeAttribute('debug');
    };
    flip(stage, 'debug', false, setDebug, { ms: 2600 });
    if (stage.bar) button(stage.bar, 'el.flushToDOM()', () => el.flushToDOM());
  },
});
