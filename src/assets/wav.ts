// WAV files made in code: float channels to 16-bit PCM

const HEADER = 44;

/**
 * A 16-bit PCM WAV file. `channels` holds one array of samples per channel, all the same length;
 * samples outside -1..1 are clamped. For a data: URL, pass the result to `dataUrl` (./data-url.ts).
 */
export function wavBytes(channels: readonly ArrayLike<number>[], rate: number): Uint8Array<ArrayBuffer> {
  const frames = channels[0]?.length ?? 0;
  if (channels.some((c) => c.length !== frames)) throw new Error('wavBytes: channels differ in length');
  const frameBytes = channels.length * 2;
  const dataBytes = frames * frameBytes;
  const out = new Uint8Array(HEADER + dataBytes);
  const dv = new DataView(out.buffer);
  const text = (at: number, s: string): void => out.set(new TextEncoder().encode(s), at);
  text(0, 'RIFF');
  dv.setUint32(4, HEADER - 8 + dataBytes, true);
  text(8, 'WAVEfmt ');
  dv.setUint32(16, 16, true); // fmt chunk size
  dv.setUint16(20, 1, true); // PCM
  dv.setUint16(22, channels.length, true);
  dv.setUint32(24, rate, true);
  dv.setUint32(28, rate * frameBytes, true);
  dv.setUint16(32, frameBytes, true);
  dv.setUint16(34, 16, true); // bits per sample
  text(36, 'data');
  dv.setUint32(40, dataBytes, true);
  let at = HEADER;
  for (let i = 0; i < frames; i++) {
    for (const channel of channels) {
      dv.setInt16(at, Math.round(Math.max(-1, Math.min(1, channel[i]!)) * 32767), true);
      at += 2;
    }
  }
  return out;
}

/** The same file as a Blob, for `URL.createObjectURL`. */
export function wavBlob(channels: readonly ArrayLike<number>[], rate: number): Blob {
  return new Blob([wavBytes(channels, rate)], { type: 'audio/wav' });
}
