// A stand-in microphone: a pulsing buzz fed into a MediaStream that is never connected to the speakers

export interface SyntheticMic {
  stream: MediaStream;
  /** Stops the oscillators and closes the AudioContext. */
  close(): void;
}

/** Oscillators shaped by two slow LFOs into a speech-like swell, ending in a MediaStreamAudioDestinationNode. */
export function syntheticMic(): SyntheticMic {
  const audio = new AudioContext();
  const out = audio.createMediaStreamDestination(); // not audio.destination: nothing is audible
  const voice = audio.createGain();
  voice.gain.value = 0.45;
  voice.connect(out);

  const tone = (type: OscillatorType, hz: number): OscillatorNode => {
    const o = audio.createOscillator();
    o.type = type;
    o.frequency.value = hz;
    return o;
  };
  const pitch = tone('sawtooth', 170);
  pitch.connect(voice);
  const lfo = (hz: number, depth: number): OscillatorNode => {
    const o = tone('sine', hz);
    const g = audio.createGain();
    g.gain.value = depth;
    o.connect(g).connect(voice.gain);
    return o;
  };
  const oscillators = [pitch, lfo(0.55, 0.4), lfo(3.3, 0.25)];
  oscillators.forEach((o) => o.start());
  void audio.resume();

  return {
    stream: out.stream,
    close() {
      oscillators.forEach((o) => o.stop());
      void audio.close();
    },
  };
}
