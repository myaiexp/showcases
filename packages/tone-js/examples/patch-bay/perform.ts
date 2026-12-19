// The card's scripted performance: a preset's cables and knobs, then its score played on the keys
import type { Show } from '../../shared/replay.ts';
import { defaultKnobs } from './modules.ts';
import { patchOfPreset, type Preset } from './data.ts';
import type { Engine } from './engine.ts';

/** Sets up the preset and schedules every note: pitch and gate at the audio time, the key picture as a cue. */
export function perform(e: Engine, show: Show, preset: Preset, keys: { press(k: number): void; lift(k: number): void }): void {
  for (const [k, v] of Object.entries({ ...defaultKnobs(), ...preset.knobs })) e.knob(k, v);
  e.setPatch(patchOfPreset(preset));
  for (const n of preset.score) {
    e.pitch(preset.base + n.key, n.at);
    e.gate(true, n.at);
    e.gate(false, n.at + n.len);
    show(n.at, () => keys.press(n.key));
    show(n.at + n.len, () => keys.lift(n.key));
  }
}
