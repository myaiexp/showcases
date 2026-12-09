// A second tsParticles engine, for examples that register their own extensions
//
// The page's `tsParticles` closed registration before the first card loaded (shared/engine.ts),
// so `addShape`, `addPreset`, `addPalette`, `addEasing` and `register` throw TSP-1003 on it.
// The package exports Engine only as a type, but the singleton's constructor builds a fresh
// one: its own plugin manager, open for registration until its own first load. `loadAll`
// gives it the same plugins the page engine has; the example then registers its own.
import { tsParticles, type Engine } from '@tsparticles/engine';
import { loadAll } from '@tsparticles/all';

/** A new engine with every @tsparticles/all plugin queued and registration still open. */
export async function freshEngine(): Promise<Engine> {
  const EngineClass = tsParticles.constructor as new () => Engine;
  const engine = new EngineClass();
  await loadAll(engine);
  return engine;
}
