// Sound.load plays an audio file made in code (a WAV Blob URL): play, pause, volume and progress, drawn as a spectrum
import { CanvasSpace, Color, Sound, type Group } from 'pts';
import type { Mount } from '@/types.ts';
import { makeArpeggioWav } from '../../shared/sample-wav.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The tune is rendered in code to a WAV Blob, then loaded with Sound.load. Play, pause and watch progress.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0c0f1a', retina: true }));
  const form = space.getForm();

  const url = URL.createObjectURL(makeArpeggioWav());
  let sound: Sound | null = null;
  let pts: Group | undefined;
  let volume = 0.6;
  let status = 'loading…';

  Sound.load(url).then((s) => {
    if (stage.disposed) return s.dispose();
    s.source.loop = true; // the loaded Sound wraps an <audio> element
    sound = s.analyze(128);
    sound.volume = volume;
    status = `loaded, playable ${s.playable}`;
  });
  stage.onDispose(() => {
    sound?.stop();
    sound?.dispose();
    sound = null;
    URL.revokeObjectURL(url);
  });

  space.add(() => {
    const w = space.width;
    const h = space.height;
    if (sound) {
      pts = sound.freqDomainTo([w, h * 0.8], [0, 0], [0, 80], pts);
      pts.forEach((p, i) => {
        const hex = Color.oklch(0.7, 0.15, 200 + (i / pts!.length) * 140).toMode('rgb', true).hex;
        form.strokeOnly(hex, Math.max(2, w / pts!.length - 1)).line([[p.x, h * 0.9], [p.x, h * 0.9 - p.y]]);
      });
      form.fillOnly('rgba(255,255,255,0.12)').rect([[0, h - 10], [w, h]]);
      form.fillOnly('#ffd166').rect([[0, h - 10], [w * sound.progress, h]]);
      stage.info(`${status}\nplaying ${sound.playing}  progress ${sound.progress.toFixed(2)}  volume ${sound.volume.toFixed(2)}  type "${sound.type}"`);
    } else {
      form.font(15).fillOnly('rgba(255,255,255,0.5)').text([w / 2 - 40, h / 2], status);
    }
  });

  space.bindMouse().bindTouch().play();
  stage.button('Play / Pause', { onClick: () => sound?.toggle() });
  stage.slider('Volume', { min: 0, max: 1, step: 0.05, value: volume, onInput: (v) => ((volume = v), sound && (sound.volume = v)) });
  stage.say('Sound.load(blobUrl).then(s => s.analyze(128)) → s.toggle() · s.progress');
  return stage.dispose;
};

export default mount;
