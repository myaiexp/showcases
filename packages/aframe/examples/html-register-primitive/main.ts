// registerPrimitive makes a new element from default components and attribute mappings
import { q } from '../../shared/dom.ts';
import { aframeExample } from '../../shared/frame.ts';
import { slider } from '../../shared/controls.ts';
import { board, createLog } from '../../shared/log.ts';
import { sway } from '../../shared/card.ts';

export default aframeExample(import.meta.url, {
  setup(AFRAME) {
    const { extendDeep } = AFRAME.utils;
    // The mesh mixin makes material a default component and maps the base material attributes.
    // extendDeep copies its nested objects by reference, so each primitive needs a mixin of its own.
    const { getMeshMixin } = AFRAME.primitives;

    // The docs' a-box registration, under a new name.
    AFRAME.registerPrimitive('a-crate', extendDeep({}, getMeshMixin(), {
      defaultComponents: { geometry: { primitive: 'box' } },
      mappings: { depth: 'geometry.depth', height: 'geometry.height', width: 'geometry.width' },
    }));

    // Defaults plus a mapping that renames a property: segments -> geometry.segmentsRadial.
    AFRAME.registerPrimitive('a-pyramid', extendDeep({}, getMeshMixin(), {
      defaultComponents: { geometry: { primitive: 'cone', segmentsRadial: 4, radiusBottom: 0.8, height: 1.4 }, rotation: { x: 0, y: 45, z: 0 } },
      mappings: { size: 'geometry.radiusBottom', sides: 'geometry.segmentsRadial', height: 'geometry.height' },
    }));
  },

  scene: `
    <a-scene background="color: #0d1420">
      <a-crate color="#ffc65d" width="1.2" height="0.8" position="-2 0.4 -3.5"></a-crate>
      <a-pyramid id="p" color="#7be0c3" position="0 0.7 -3.5"></a-pyramid>
      <a-pyramid color="#ef2d5e" sides="6" size="0.6" position="2 0.7 -3.5"></a-pyramid>
      ${board('board', '0 3.8 -4.5', 7.6, 1.6, 76)}
      <a-plane rotation="-90 0 0" width="12" height="12" position="0 0 -3" color="#33414f"></a-plane>
    </a-scene>`,

  run(stage) {
    const log = createLog(stage, { board: '#board', caption: false });
    const p = q(stage, '#p');
    const show = (): void => {
      const { mappings } = stage.AFRAME.primitives.primitives['a-pyramid'] as { mappings: Record<string, string> };
      // The mesh mixin adds some fifty material mappings; the board shows the ones registered here.
      const own = Object.entries(mappings).filter(([, to]) => to.startsWith('geometry.'));
      const g = p.getAttribute('geometry');
      const values = own.map(([, to]) => to.slice('geometry.'.length)).map((prop) => `${prop} ${g[prop]}`);
      log.show(`a-pyramid mappings:\n${own.map(([attr, to]) => `  ${attr} -> ${to}`).join('\n')}\n<a-pyramid> geometry: ${[g.primitive, ...values].join(', ')}`);
    };
    const setSides = (v: number): void => {
      p.setAttribute('sides', v);
      // A primitive applies a mapped attribute in a microtask, after setAttribute returns.
      queueMicrotask(show);
    };
    show();
    stage.caption('AFRAME.registerPrimitive("a-pyramid", {defaultComponents, mappings})');
    if (stage.preview) {
      sway(stage);
      // From 5: the pyramid starts with 4 sides.
      stage.every(1500, (i) => setSides(3 + ((i + 1) % 5)));
    } else if (stage.bar) {
      slider(stage.bar, 'sides (mapped to geometry.segmentsRadial)', [3, 10, 1], 4, setSides);
    }
  },
});
