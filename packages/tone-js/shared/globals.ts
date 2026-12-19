// Puts Tone's page-wide Transport, Destination and Draw back the way a fresh page has them
import * as Tone from 'tone';

/** Puts the page-wide Transport and Destination back the way a fresh page has them. */
export function resetGlobals(): void {
  const t = Tone.getTransport();
  t.stop();
  t.cancel(0);
  t.bpm.cancelScheduledValues(0);
  t.bpm.value = 120;
  t.swing = 0;
  t.swingSubdivision = '8n';
  t.timeSignature = 4;
  t.loop = false;
  t.setLoopPoints(0, '4m');
  t.position = 0;
  const dest = Tone.getDestination();
  dest.volume.cancelScheduledValues(0);
  dest.volume.value = 0;
  dest.mute = false;
  Tone.getDraw().cancel(0);
}
