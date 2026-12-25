// pool__enemy="mixin: enemy; size: 6": request, play, return
import { toggle } from '../../shared/controls.ts';
import { aframeExample } from '../../shared/frame.ts';
import { showStatus } from '../../shared/log.ts';
import { runSteps } from '../../shared/steps.ts';
import type { Entity } from '../../shared/types.ts';

export default aframeExample(import.meta.url, {
  scene: `
    <a-scene pool__enemy="mixin: enemy; size: 6" background="color: #10151c">
      <a-assets>
        <a-mixin id="enemy" geometry="primitive: octahedron; radius: 0.35" material="color: #EF2D5E; flatShading: true"
                 animation="property: rotation; to: 0 360 0; dur: 2400; easing: linear; loop: true"></a-mixin>
      </a-assets>
      <a-plane rotation="-90 0 0" position="0 0 -4" width="12" height="8" color="#39475a"></a-plane>
    </a-scene>`,
  run(stage) {
    const pool = stage.scene.components.pool__enemy!;
    const out: { el: Entity; place: number }[] = [];
    let seq = 0;
    const report = (note: string): void => {
      const text = `${note}   out: ${out.length}   pool size: ${pool.data.size}   dynamic: ${pool.data.dynamic}`;
      showStatus(stage, text);
    };
    const spawn = (): void => {
      const el: Entity | undefined = pool.requestEntity();
      if (!el) return report('pool exhausted (requestEntity() returned undefined)');
      // Six places to a row. One still taken (dynamic: more than six out) sends the entity to the row behind.
      let place = seq++ % 6;
      while (out.some((o) => o.place === place)) place += 6;
      // Entities from the pool are paused: play() starts their components' ticks and animations.
      el.setAttribute('position', `${(place % 6) * 1.5 - 3.75} ${1 + (place % 3) * 0.8} ${-4 - Math.floor(place / 6)}`);
      el.play();
      out.push({ el, place });
      report('requestEntity() + play()');
    };
    const giveBack = (): void => {
      const oldest = out.shift();
      if (!oldest) return report('nothing to return');
      pool.returnEntity(oldest.el);
      report('returnEntity()');
    };
    report('ready');
    runSteps(stage, [
      ['requestEntity()', spawn],
      ['returnEntity() oldest', giveBack],
    ], { ms: 500 });
    if (stage.bar) toggle(stage.bar, 'dynamic', false, (v) => stage.scene.setAttribute('pool__enemy', 'dynamic', v));
  },
});
