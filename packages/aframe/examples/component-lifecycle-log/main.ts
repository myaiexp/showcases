// Every lifecycle handler writes to a log: init, update, play, tick, pause and remove
import { q } from '../../shared/dom.ts';
import { aframeExample } from '../../shared/frame.ts';
import { board, createLog } from '../../shared/log.ts';
import { sway } from '../../shared/card.ts';
import { runSteps } from '../../shared/steps.ts';

export default aframeExample(import.meta.url, {
  setup(AFRAME) {
    AFRAME.registerComponent<{ speed: number }>('lifecycle', {
      schema: { speed: { default: 1 } },
      init() {
        this.ticks = 0;
        this.el.emit('step', 'init()');
      },
      update(oldData) {
        this.el.emit('step', `update(): speed ${oldData.speed ?? 'none yet'} -> ${this.data.speed}`);
      },
      play() {
        this.el.emit('step', 'play()');
      },
      tick(_t, dt) {
        this.ticks++;
        this.el.object3D.rotation.y += (dt / 1000) * this.data.speed;
        if (this.ticks === 1) this.el.emit('step', 'tick() running every frame');
      },
      pause() {
        this.el.emit('step', 'pause()');
      },
      remove() {
        this.el.emit('step', 'remove()');
      },
    });
  },

  scene: `
    <a-scene background="color: #0d1420">
      <a-box id="e" color="#4CC3D9" position="0 1.4 -3"></a-box>
      ${board('board', '0 3.5 -4', 6, 1.8, 60)}
      <a-plane rotation="-90 0 0" width="12" height="12" position="0 0 -3" color="#33414f"></a-plane>
    </a-scene>`,

  run(stage) {
    const log = createLog(stage, { board: '#board', max: 6 });
    const el = q(stage, '#e');
    stage.scene.addEventListener('step', (evt) => log((evt as CustomEvent<string>).detail));
    const attach = (): void => el.setAttribute('lifecycle', 'speed: 1');
    attach();
    // No report: the component's own handlers write the log.
    runSteps(
      stage,
      [
        ["setAttribute('lifecycle', 'speed', 3)", () => el.setAttribute('lifecycle', 'speed', 3)],
        ['pause()', () => el.pause()],
        ['play()', () => el.play()],
        ["removeAttribute('lifecycle')", () => el.removeAttribute('lifecycle')],
        ["setAttribute('lifecycle', ...)", attach],
      ],
      { ms: 1500 },
    );
    if (stage.preview) sway(stage);
  },
});
