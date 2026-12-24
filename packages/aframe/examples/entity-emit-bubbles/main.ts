// emit() sends a DOM event that bubbles to parents by default; pass false to keep it on the entity
import { q } from '../../shared/dom.ts';
import { aframeExample } from '../../shared/frame.ts';
import { board, createLog } from '../../shared/log.ts';
import { sway } from '../../shared/card.ts';
import { runSteps } from '../../shared/steps.ts';

export default aframeExample(import.meta.url, {
  scene: `
    <a-scene background="color: #0d1420">
      <a-entity id="parent" position="0 1.2 -3">
        <a-box id="child" color="#4CC3D9" position="0 0 0"></a-box>
      </a-entity>
      ${board('board', '0 3.1 -4', 5, 1.4, 52)}
      <a-plane rotation="-90 0 0" width="12" height="12" position="0 0 -3" color="#33414f"></a-plane>
    </a-scene>`,

  run(stage) {
    const log = createLog(stage, { board: '#board', max: 4 });
    const parent = q(stage, '#parent');
    const child = q(stage, '#child');

    child.addEventListener('sink', () => log('child heard sink'));
    parent.addEventListener('sink', (evt) => log(`parent heard sink (detail: ${JSON.stringify(evt.detail)})`));

    const bubbling = (): void => {
      log('child.emit("sink", {depth: 2})  (bubbles by default)');
      child.emit('sink', { depth: 2 });
    };
    const quiet = (): void => {
      log('child.emit("sink", null, false)');
      child.emit('sink', null, false);
    };

    if (stage.preview) sway(stage);
    runSteps(stage, [
      ['emit (bubbles)', bubbling],
      ['emit (bubbles: false)', quiet],
    ], { ms: 1800 });
  },
});
