// Live ears: a Waveform and an FFT tapped off a showcase's master node
import * as Tone from 'tone';
import { rms, type Ears } from './fft.ts';

export { bands, type Ears } from './fft.ts';

/**
 * Taps `node` (a piece's master Limiter) with a 1024-sample Waveform and a 1024-bin FFT. Both
 * analysers mix the channels down to mono, as a card's replay does.
 */
export function liveEars(node: Tone.ToneAudioNode): Ears & { dispose(): void } {
  const wave = new Tone.Waveform(1024);
  const fft = new Tone.FFT({ size: 1024, smoothing: 0.8 });
  node.connect(wave);
  node.connect(fft);
  const sampleRate = Tone.getContext().sampleRate;
  return {
    sampleRate,
    waveform: () => wave.getValue(),
    spectrum: () => fft.getValue(),
    level: () => rms(wave.getValue()),
    dispose() {
      // Dispose the ears before the node they tap. If the node went first its native
      // connections are already gone and disconnect() throws, which would abort the caller's
      // cleanup, so that case is tolerated here.
      try {
        node.disconnect(wave);
        node.disconnect(fft);
      } catch {
        /* the tapped node was disposed first: nothing left to disconnect */
      }
      wave.dispose();
      fft.dispose();
    },
  };
}
