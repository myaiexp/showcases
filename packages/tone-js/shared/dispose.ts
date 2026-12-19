// Disposes what an example's build() returned: nodes, arrays and objects
import * as Tone from 'tone';

/**
 * Disposes `g`: a node, or every node reachable through arrays and plain objects inside it.
 * A value that has its own dispose() is disposed and not looked into, since it owns its parts.
 * A started source is stopped first: Noise.dispose() only disconnects its looping buffer
 * source, which then keeps running natively for the rest of the visit.
 */
export function disposeAll(g: unknown, seen = new Set<unknown>()): void {
  if (!g || typeof g !== 'object' || seen.has(g)) return;
  seen.add(g);
  if (isStartedSource(g)) stopQuietly(g);
  if ('dispose' in g && typeof g.dispose === 'function') {
    g.dispose();
    return;
  }
  const parts = Array.isArray(g) ? g : Object.getPrototypeOf(g) === Object.prototype ? Object.values(g) : [];
  for (const v of parts) disposeAll(v, seen);
}

interface Stoppable {
  state: string;
  stop(): unknown;
}

/** Tone's Source base class is not exported, so a source is a node with a state and a stop(). */
function isStartedSource(g: object): g is Stoppable {
  return g instanceof Tone.ToneAudioNode && 'state' in g && g.state === 'started' && 'stop' in g && typeof g.stop === 'function';
}

/** Stops a source on its way to dispose(); a context that already ended may refuse the stop. */
function stopQuietly(source: Stoppable): void {
  try {
    source.stop();
  } catch (e) {
    console.warn('disposeAll: could not stop a source before disposing it', e);
  }
}
