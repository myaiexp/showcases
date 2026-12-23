// Re-sending identical animation data through setAttribute is ignored; emitting a startEvent is not
import { q } from '../../shared/dom.ts';
import { aframeExample } from '../../shared/frame.ts';
import { button } from '../../shared/controls.ts';
import { showStatus } from '../../shared/log.ts';

export default aframeExample(import.meta.url, {
  scene: `
    <a-scene background="color: #10151c">
      <a-box id="viaSet" position="-2 1.6 -4" color="#EF2D5E"></a-box>
      <a-box id="viaEmit" position="2 1.6 -4" color="#4CC3D9"
             animation__slide="property: position; to: 2 3 -4; from: 2 1.6 -4; dur: 800; easing: easeOutQuad; startEvents: slide"></a-box>
      <a-text value="setAttribute" position="-2 0.6 -4" align="center" width="4" color="#cfd8e3"></a-text>
      <a-text value="emit" position="2 0.6 -4" align="center" width="4" color="#cfd8e3"></a-text>
    </a-scene>`,
  run(stage) {
    const setAttributeBox = q(stage, '#viaSet');
    const emitBox = q(stage, '#viaEmit');
    const counts = { setAttribute: 0, emit: 0 };
    const show = (): void => {
      const text = `animationcomplete  via setAttribute: ${counts.setAttribute}   via emit: ${counts.emit}`;
      showStatus(stage, text);
    };
    setAttributeBox.addEventListener('animationcomplete', () => {
      counts.setAttribute++;
      show();
    });
    emitBox.addEventListener('animationcomplete__slide', () => {
      counts.emit++;
      show();
    });
    show();

    const fireSet = (): void => {
      setAttributeBox.object3D.position.set(-2, 1.6, -4);
      setAttributeBox.setAttribute('animation', { property: 'position', from: '-2 1.6 -4', to: '-2 3 -4', dur: 800, easing: 'easeOutQuad' });
    };
    const fireEmit = (): void => emitBox.emit('slide', null, false);
    if (stage.bar) {
      button(stage.bar, 'setAttribute (same data)', fireSet);
      button(stage.bar, 'emit startEvent', fireEmit);
    }
    if (stage.preview) {
      stage.every(1800, () => {
        fireSet();
        fireEmit();
      });
    }
  },
});
