// emit() with no detail triggers an animation's startEvents; with detail it carries data to listeners
import { q } from '../../shared/dom.ts';
import { aframeExample } from '../../shared/frame.ts';
import { board, createLog } from '../../shared/log.ts';
import { sway } from '../../shared/card.ts';
import { runSteps } from '../../shared/steps.ts';

export default aframeExample(import.meta.url, {
  scene: `
    <a-scene background="color: #0d1420">
      <a-entity id="spinner" geometry="primitive: box" material="color: #ef2d5e" position="-1.2 1.2 -3"
                animation="property: rotation; from: 0 0 0; to: 0 360 0; dur: 1200; easing: easeInOutQuad; startEvents: rotate"></a-entity>
      <a-sphere id="other" color="#ffc65d" radius="0.5" position="1.5 1.2 -3"></a-sphere>
      ${board('board', '0 3.1 -4', 5, 1.4, 52)}
      <a-plane rotation="-90 0 0" width="12" height="12" position="0 0 -3" color="#33414f"></a-plane>
    </a-scene>`,

  run(stage) {
    const log = createLog(stage, { board: '#board', max: 4 });
    const entity = q(stage, '#spinner');
    const other = q(stage, '#other');

    entity.addEventListener('collide', (evt) => log(`collide: target is #${evt.detail.target.id}`));
    const rotate = (): void => {
      log('entity.emit("rotate")  -> animation starts');
      entity.emit('rotate');
    };
    const collide = (): void => entity.emit('collide', { target: other });

    if (stage.preview) sway(stage);
    runSteps(stage, [
      ["emit('rotate')", rotate],
      ["emit('collide', {target})", collide],
    ], { ms: 2200 });
  },
});
