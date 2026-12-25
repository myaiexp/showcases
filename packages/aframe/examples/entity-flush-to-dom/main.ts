// A-Frame keeps component data in memory; flushToDOM writes it back to the element's attributes
import { attributeText, q } from '../../shared/dom.ts';
import { aframeExample } from '../../shared/frame.ts';
import { board, createLog } from '../../shared/log.ts';
import { sway } from '../../shared/card.ts';
import { runSteps } from '../../shared/steps.ts';
import type { Entity } from '../../shared/types.ts';

export default aframeExample(import.meta.url, {
  scene: `
    <a-scene background="color: #0d1420">
      <a-entity id="e" geometry="primitive: box" material="color: red" position="0 1.3 -4">
        <a-entity id="kid" geometry="primitive: sphere; radius: 0.4" material="color: #ffc65d" position="1.4 0 0"></a-entity>
      </a-entity>
      ${board('board', '0 3.3 -5', 6.4, 1.8, 62)}
      <a-plane rotation="-90 0 0" width="12" height="12" position="0 0 -3" color="#33414f"></a-plane>
    </a-scene>`,

  run(stage) {
    const log = createLog(stage, { board: '#board', caption: false });
    const entity = q(stage, '#e');
    const kid = q(stage, '#kid');
    const dom = (el: Entity): string => `${el.id}: material="${attributeText(el, 'material')}"`;
    const read = (title: string): void => {
      log.show(`${title}\nDOM now -> ${dom(entity)}\nDOM now -> ${dom(kid)}`);
      stage.caption(title);
    };
    // Two pairs in turn, so that the DOM is out of date again on every round.
    const pairs = [['blue', 'green'], ['red', '#ffc65d']] as const;
    let round = 0;
    const recolor = (): void => {
      const [parentColor, kidColor] = pairs[round++ % pairs.length]!;
      entity.setAttribute('material', 'color', parentColor);
      kid.setAttribute('material', 'color', kidColor);
    };
    read('start');

    if (stage.preview) sway(stage);
    runSteps(stage, [
      ["setAttribute('material', 'color', ...) on both", recolor, 'Recolour both'],
      ['entity.flushToDOM()', () => entity.flushToDOM(), 'flushToDOM()'],
      ['entity.flushToDOM(true)', () => entity.flushToDOM(true), 'flushToDOM(true)'],
    ], { ms: 2000, after: read });
  },
});
