// componentchanged tells a listener which component of an entity was modified
import { fmt } from '../../shared/format.ts';
import { getRandomColor } from '../../shared/color.ts';
import { q } from '../../shared/dom.ts';
import { aframeExample } from '../../shared/frame.ts';
import { button } from '../../shared/controls.ts';
import { board, createLog } from '../../shared/log.ts';
import { sway } from '../../shared/card.ts';
import type { Entity } from '../../shared/types.ts';

export default aframeExample(import.meta.url, {
  setup(AFRAME) {
    // The animation component writes object3D.position, which changes no component and so fires no event.
    AFRAME.registerComponent('shuttle', {
      tick(time) {
        this.el.setAttribute('position', { x: -2 * Math.cos((time / 3000) * Math.PI), y: 1.2, z: -3 });
      },
    });
  },
  scene: `
    <a-scene background="color: #0d1420">
      <a-box id="e" color="#4CC3D9" position="-2 1.2 -3" shuttle></a-box>
      ${board('board', '0 3.2 -4', 5.4, 1.2, 54)}
      <a-plane rotation="-90 0 0" width="12" height="12" position="0 0 -3" color="#33414f"></a-plane>
    </a-scene>`,

  run(stage) {
    const log = createLog(stage, { board: '#board' });
    // The latest line per component, newest last: in a plain history, the box's five moves a second would push a
    // colour change out before anyone could read it.
    const latest = new Map<string, string>();
    const report = (name: string, line: string): void => {
      latest.delete(name);
      latest.set(name, line);
      log.show([...latest.values()].join('\n'));
    };
    const entity = q(stage, '#e');
    // The event is throttled, and the docs advise a tick handler for reading position.
    entity.addEventListener('componentchanged', (evt) => {
      if (evt.detail.name === 'position') {
        const p = evt.target.getAttribute('position');
        report('position', `Entity has moved to ${fmt(p)}!`);
      } else report(evt.detail.name, `componentchanged: ${evt.detail.name}`);
    });
    if (stage.preview) sway(stage);
    else if (stage.bar) button(stage.bar, "setAttribute('color', random)", () => entity.setAttribute('color', getRandomColor()));
  },
});
