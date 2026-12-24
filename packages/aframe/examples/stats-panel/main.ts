// <a-scene stats>: the metrics panel, with counts that follow what the scene holds
import { button } from '../../shared/controls.ts';
import { qa } from '../../shared/dom.ts';
import { aframeExample } from '../../shared/frame.ts';

export default aframeExample(import.meta.url, {
  scene: `
    <a-scene stats background="color: #10151c">
      <a-box position="-1 1.6 -4" color="#4CC3D9" animation="property: rotation; to: 0 360 0; dur: 8000; easing: linear; loop: true"></a-box>
      <a-sphere position="1 1.6 -4" radius="0.6" color="#EF2D5E"></a-sphere>
    </a-scene>`,
  run(stage) {
    stage.caption('stats panel, top left of the view');
    let n = 0;
    const add = (count: number): void => {
      for (let k = 0; k < count; k++, n++) {
        const s = document.createElement('a-sphere');
        s.setAttribute('radius', '0.25');
        s.setAttribute('color', `hsl(${(n * 47) % 360}, 70%, 60%)`);
        s.setAttribute('position', `${((n % 7) - 3) * 0.9} ${0.4 + Math.floor(n / 7) * 0.6} -3`);
        s.setAttribute('data-extra', '');
        stage.scene.append(s);
      }
    };
    const remove = (count: number): void => {
      const spheres = qa(stage, 'a-sphere[data-extra]');
      for (let k = 0; k < count; k++) spheres.pop()?.remove();
    };
    if (stage.bar) {
      button(stage.bar, 'add 20 spheres', () => add(20));
      button(stage.bar, 'remove 20', () => remove(20));
    }
    if (stage.preview) stage.every(900, (i) => (i % 6 < 3 ? add(10) : remove(10)));
  },
});
