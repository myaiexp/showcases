// timeDomainTo maps the waveform onto a flat scope and onto a circle (angle × radius) at the same time
import { CanvasSpace, Const, Sound, type Group } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Press Play. The same samples are drawn as a scope (left) and wrapped round a circle (right).' });
  const left = stage.pane({ label: 'timeDomainTo([w, h])' });
  const right = stage.pane({ label: 'timeDomainTo([2π, 1])' });
  const flat = stage.own(new CanvasSpace(left).setup({ bgcolor: '#0c0f1a', retina: true }));
  const round = stage.own(new CanvasSpace(right).setup({ bgcolor: '#0c0f1a', retina: true }));
  const fForm = flat.getForm();
  const rForm = round.getForm();

  let sound: Sound | null = null;
  let freq = 110;
  let wave: Group | undefined;
  let ring: Group | undefined;
  const kill = (): void => {
    sound?.stop();
    sound?.dispose();
    sound = null;
  };
  stage.onDispose(kill);

  flat.add(() => {
    if (!sound?.playing) return;
    wave = sound.timeDomainTo([flat.width, flat.height], [0, 0], undefined, wave);
    fForm.strokeOnly('#7fd3ff', 2, 'round').line(wave);
    fForm.strokeOnly('rgba(255,255,255,0.15)', 1).line([[0, flat.height / 2], [flat.width, flat.height / 2]]);
  });
  round.add(() => {
    if (!sound?.playing) {
      rForm.font(15).fillOnly('rgba(255,255,255,0.5)').text([round.width / 2 - 60, round.height / 2], 'press Play');
      return;
    }
    // x is mapped to 0..2π and y to 0..1: the wave becomes an angle and a radius
    ring = sound.timeDomainTo([Const.two_pi, 1], [0, 0], undefined, ring);
    const r = Math.min(round.width, round.height) * 0.4;
    const pts = ring.map((p) => round.center.$add([Math.cos(p.x) * r * (0.35 + p.y * 0.9), Math.sin(p.x) * r * (0.35 + p.y * 0.9)]));
    rForm.strokeOnly('#ffd166', 2, 'round').polygon(pts);
  });

  flat.bindMouse().bindTouch().play();
  round.bindMouse().bindTouch().play();
  stage.button('Play / Stop', {
    onClick: () => {
      if (sound?.playing) sound.stop();
      else {
        sound ??= Sound.generate('triangle', freq).analyze(512);
        sound.volume = 0.2;
        sound.start();
      }
    },
  });
  stage.slider('Frequency (Hz)', { min: 40, max: 440, step: 5, value: freq, onInput: (v) => ((freq = v), sound && (sound.frequency = v)) });
  stage.say('sound.timeDomainTo([w, h]) for a scope · sound.timeDomainTo([Const.two_pi, 1]) for a circle');
  return stage.dispose;
};

export default mount;
