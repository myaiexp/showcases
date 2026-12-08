// Effects on all game audio: re-route the master gain through Web Audio nodes
import { Application, audio, Text } from 'melonjs';
import { button, select } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

const MODES = ['dry', 'reverb', 'echo', 'underwater'] as const;
type Mode = (typeof MODES)[number];

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#0f1620' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#0f1620');

  const label = new Text(320, 160, { font: 'monospace', size: 24, fillStyle: '#dff1ff', textAlign: 'center', textBaseline: 'middle', text: 'mix: dry' });
  app.world.addChild(label, 1);

  // getAudioContext creates the context if needed; both return null when audio is unavailable.
  const ctx = audio.getAudioContext();
  const master = audio.getMasterGain();
  if (!ctx || !master) {
    label.setText('no Web Audio here');
    return;
  }

  // reverb: a decaying noise burst as the impulse response
  const impulse = ctx.createBuffer(2, ctx.sampleRate * 1.8, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const data = impulse.getChannelData(c);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 3);
  }
  const reverb = ctx.createConvolver();
  reverb.buffer = impulse;
  // echo: a delay that feeds itself through a quieter gain
  const delay = ctx.createDelay(1);
  delay.delayTime.value = 0.28;
  const feedback = ctx.createGain();
  feedback.gain.value = 0.45;
  delay.connect(feedback).connect(delay);
  // underwater: a low-pass
  const lowpass = ctx.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.frequency.value = 500;

  // master -> speakers becomes master -> effect -> speakers (setVolume and muteAll still work).
  const wire = (mode: Mode) => {
    master.disconnect();
    delay.disconnect();
    if (mode === 'dry') {
      master.connect(ctx.destination);
    } else if (mode === 'reverb') {
      master.connect(ctx.destination);
      master.connect(reverb).connect(ctx.destination);
    } else if (mode === 'echo') {
      master.connect(ctx.destination);
      master.connect(delay);
      delay.connect(ctx.destination);
      delay.connect(feedback);
    } else {
      master.connect(lowpass).connect(ctx.destination);
    }
    label.setText(`mix: ${mode}`);
  };
  select(stage.bar, 'effect on the mix', MODES, 'dry', wire);

  // A note to hear it through: layered partials, then silence for the tail.
  button(stage.bar, 'play note', () => audio.tone({ freq: [330, 495, 660], duration: 0.35, gain: 0.25 }));
  button(stage.bar, 'play noise hit', () => audio.noise({ duration: 0.2, gain: 0.25, filter: { type: 'lowpass', frequency: 2500 } }));
  stage.caption('master gain -> effect node -> destination');
});
