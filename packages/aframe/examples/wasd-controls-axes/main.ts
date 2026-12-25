// wsAxis / adAxis choose which axes the keys move; wsInverted / adInverted flip them
import { holdKey, sway } from '../../shared/card.ts';
import { q } from '../../shared/dom.ts';
import { select, toggle } from '../../shared/controls.ts';
import { aframeExample } from '../../shared/frame.ts';
import { fmt } from '../../shared/format.ts';

export default aframeExample(import.meta.url, {
  scene: `
    <a-scene background="color: #10151c">
      <a-box id="mover" wasd-controls="wsAxis: y; adAxis: z; adInverted: true; acceleration: 40" position="0 1.6 -4" color="#EF2D5E"></a-box>
      <a-plane rotation="-90 0 0" position="0 0 -4" width="12" height="12" color="#39475a"></a-plane>
    </a-scene>`,
  run(stage) {
    const mover = q(stage, '#mover');
    stage.every(150, () => stage.caption(`box position ${fmt(mover.object3D.position)}`));
    if (stage.preview) {
      sway(stage, { yaw: 12 });
      // Up, away, down, back. The box's position ends each leg, so it stays above the ground and in view
      // at any frame rate. It coasts about a metre past each bound.
      const { position } = mover.object3D;
      const legs = {
        KeyS: { done: () => position.y > 2.6, next: 'KeyD' },
        KeyD: { done: () => position.z < -5.4, next: 'KeyW' },
        KeyW: { done: () => position.y < 2.4, next: 'KeyA' },
        KeyA: { done: () => position.z > -5, next: 'KeyS' },
      } as const;
      holdKey<keyof typeof legs>(stage, 'KeyS', (held) => (legs[held].done() ? legs[held].next : held), { ms: 50 });
      return;
    }
    const axes = ['x', 'y', 'z'] as const;
    const set = (k: string) => (v: string | boolean) => mover.setAttribute('wasd-controls', k, v);
    select(stage.bar!, 'wsAxis', axes, 'y', set('wsAxis'));
    select(stage.bar!, 'adAxis', axes, 'z', set('adAxis'));
    toggle(stage.bar!, 'wsInverted', false, set('wsInverted'));
    toggle(stage.bar!, 'adInverted', true, set('adInverted'));
  },
});
