# Tone.js showcases

Date: 2026-12-19. Mase asked for proper Tone.js showcases: original pieces that show what the
library can do when its parts are combined, playable instruments and generative music with live
visuals, not docs ports. They follow the showcase kind (`docs/showcases.md`: `showcase.ts`, the
wide 320px cards, the quality bar, per-batch verification). This doc covers what is specific to
Tone.js: what the set must show, the shared module that keeps cards silent, and the twelve pieces.
Mase asked for an overnight run without a verdict between batches, so the forks below were
decided in-session.

## What Tone.js is good at, and what the set must show

Tone.js wraps Web Audio in musical concepts. Its parts:

- **Instruments**: `Synth`, `AMSynth`, `FMSynth`, `MonoSynth`, `MembraneSynth`, `MetalSynth`,
  `NoiseSynth`, `PluckSynth`, `PolySynth` voicing any monophonic synth.
- **Sources**: oscillators (fat, AM, FM, PWM), `Noise`, `Player`, `GrainPlayer`, `ToneAudioBuffer`.
- **Effects and components**: filters, `AutoFilter`, `Chorus`, `Vibrato`, `FeedbackDelay`,
  `PingPongDelay`, `Reverb`, `Distortion`, `Compressor`/`Limiter`, envelopes
  (`AmplitudeEnvelope`, `FrequencyEnvelope`), `LFO`, `Panner`, `Panner3D`, `Channel` (volume,
  pan, mute, solo), signal math (`Scale`, `Multiply`).
- **Time**: the `Transport` (bpm ramps, swing, loop points), `Loop`, `Part`, `Sequence`,
  `Pattern`, event `probability` and `humanize`, `Draw` for visuals in sync, musical time
  (`"8n"`, `"1m"`, `nextSubdivision`), `Frequency` (note names, MIDI, `harmonize`, `transpose`).
- **Analysis and rendering**: `Waveform`, `FFT`, `Meter`, and `Offline` (render a graph to a
  buffer faster than real time).

The reference gallery shows these one class per card behind a Play button and a scope. The set
leads with what that undersells: whole instruments you play with touch, music that writes
itself on the Transport, and visuals that are driven by the sound (its waveform, its spectrum,
the notes as they are heard). Each piece composes at least three of the parts above.

## Silent cards: the shared module

A card may never make sound. The existing stage (`shared/stage.ts`) solves that for docs ports by
rendering the spec with `Tone.Offline` and animating the rendered waveform. Showcases reuse the
idea, not the stage: a showcase draws its own full-bleed scene, so it needs the sound's analysis
and its note events, not a Play button and scope. New shared files (plumbing only; every piece's
Tone calls stay in the piece):

- **`shared/globals.ts`**: `resetGlobals()`, moved out of `stage-live.ts` (which imports it):
  stops and resets the Transport (bpm, swing, loop, time signature, position) and the
  Destination's volume and mute, cancels Draw. Live showcases call it on cleanup through
  `live.dispose()`; a card's render never touches the page Transport.
- **`shared/fft.ts`**: a radix-2 FFT with a Blackman window (the AnalyserNode's) that turns 2 × `size`
  samples into `size` dB magnitudes the way `Tone.FFT.getValue()` reports them, so a card's spectrum
  and the live one share drawing code. Small differences in look are accepted.
- **`shared/ears.ts`**: `interface Ears { waveform(): Float32Array; spectrum(): Float32Array;
  level(): number; readonly sampleRate: number }` and `bands(ears, n, lo = 40, hi = 12000):
  Float32Array`, n log-spaced bands in 0..1 (dB mapped from −90..−10), which reads bin
  frequencies from `sampleRate` so the card's 22050 Hz render and the page's 48 kHz context map
  alike. `liveEars(node)` taps a node (the piece's master `Limiter`) with `Tone.Waveform(1024)`
  (1024 samples) and `Tone.FFT(1024)` (1024 bins, smoothing 0.8), both mono (the analyser mixes
  channels down), and has `dispose()`. `level()` is the RMS of the current waveform in both.
- **`shared/replay.ts`**: `renderPreview<G>({ seconds, channels = 2, signal, build, perform,
  dispose? })` with `build(): G | Promise<G>` (async so a `Reverb` can be awaited) and
  `perform(g: G, show: Show): void`. Inside one queued `renderOffline` (so it waits its turn
  behind other cards) it awaits `build()`, then calls `perform(g, show)`, which schedules the
  whole scripted performance from offline time 0 and starts the offline Transport itself if it
  uses one (`transport.start(0)`; the render simply ends at `seconds`, so nothing has to stop it).
  What is analysed is the render's whole output, the offline Destination. Every `show(time, fn)`
  is recorded as a cue. After the render it disposes `g` (`dispose ?? disposeAll`) and returns a
  `Replay`, or null if aborted: `tick(): number` (call once per animation frame; it advances a
  looping clock, fires due cues in order, updates the ears' window and returns seconds into the
  loop), `loops` (how many times it wrapped, so a piece can reset its scene), and `ears` over the
  mono mix of the channels (waveform = the last 1024 samples, spectrum = the FFT of the last 2048
  smoothed per frame like the live analyser, level = RMS). Cue functions only touch the view:
  `g` is disposed before the first one fires.
- **`shared/render.ts`** gains an optional `sampleRate` argument (default `CARD_RATE`) so a piece
  can render source material for the live view at the page context's rate (grain-field).
- **`shared/live.ts`**: `openLive(signal)` waits for the card render queue to drain (`idle()`)
  before any node is built (a card render may hold Tone's global context), then returns `show`
  (`Tone.getDraw().schedule`), `unlock()` (calls `Tone.start()`; must run inside the gesture
  handler), `unlocked`, and `dispose()` (cancels Draw and runs `resetGlobals()`).
- **`shared/canvas.ts`**: `fitCanvas(host, { maxDpr })`: a canvas filling `host`, sized by a
  `ResizeObserver` (0 and unchanged sizes ignored), device-pixel ratio capped (2 in the full view,
  1.5 in cards), `onResize(fn)`, `dispose()`.

The stage's trap list (`shared/stage.ts`) applies to every piece and gains two entries:
showcases trigger played notes at `Tone.immediate()` (the default `now()` adds the context's
0.1 s lookAhead, too late for an instrument under a finger), and never touch `Tone.getListener()`
(page-wide; Firefox lacks AudioListener's `positionX`/`forwardX` params, so spatial pieces move
the sources around a fixed listener instead).

`docs/package-rules.md`'s Tone.js entry gains one line: showcases build on `shared/replay.ts`,
`shared/live.ts` and `shared/ears.ts`, not on `toneStage`.

## Shared rules for every piece

- **Engine and view.** Each piece has an `engine.ts` whose `build()` creates every node it will
  ever use (pools included) and returns an object whose methods take an audio `time`; it never
  creates a node or calls `Tone.now()`/`Tone.getTransport()` inside a callback (the stage trap: in a
  card the offline clock runs with the page's context current). It captures the Transport inside
  `build()`. The view (canvas) never reads Tone; it draws from state the main file hands it and
  from `Ears`. One `perform(engine, show)` script per piece drives the card: a scripted
  performance (notes, gestures as automation, a started Transport) over `seconds`.
  In the live view the main file may read the page's Transport (`getTicksAtTime(Tone.immediate())`)
  and hand the result to the view; in a card the same quantity comes from a pure function of
  time shared with `perform`, or from cues.
- **Card.** `renderPreview` then a rAF loop on `replay.tick()`: the view animates the scripted
  performance in step with the rendered audio, with no controls, network or sound. Scripted
  gestures (a finger's path, a crank's turning) are functions of time shared by `perform` and the
  view, so picture and sound agree. Cards render at 22050 Hz: keep filter cutoffs and PluckSynth
  dampening under 7 kHz (the stage trap). Card render lengths stay ≤ 12 s.
- **Full view.** The scene is drawn and alive before any sound (an idle animation); a designed
  start affordance (the piece's own button or "touch to play" hint, part of the look) unlocks audio
  on the first gesture. Played notes start at `Tone.immediate()`; Transport events reach the view
  through `show(time, fn)`. Master chain per piece ends in a `Limiter` (−1 dB) to the destination.
- **Input.** Pointer events with `touch-action: none` on play surfaces, so touch and mouse behave
  the same; multi-touch where the instrument is played with fingers (pointerId → voice). Keys on a
  focusable root (`tabindex="0"`, focused on pointerdown), each with an on-screen equivalent.
- **Sizing.** Root `width:100%; height:100%` in `el`; layout from `fitCanvas`/`ResizeObserver`.
  Every piece is laid out for 340 × 320 (phone card) up to 1200 × 720; at full view under 600px
  wide, controls wrap or collapse into the piece's own compact layout, touch targets ≥ 36px.
- **Bounded.** Particles, ripples and trails live in fixed-size pools drawn on canvas; the DOM is
  built once. Voices come from pools (round-robin). Cleanup stops the rAF, timers, listeners,
  observers, the Transport and every event, disposes every node, then `live.dispose()`.
- **Original.** Melodies, patterns, chord progressions and presets are written for the piece and
  live in a `data.ts`; names and palettes are the piece's own.
- **Pure logic is tested.** Logic that does not need audio (physics, Euclidean rhythms, Life,
  formant interpolation, pin layouts, spring motor) lives in Tone-free modules with a
  `test/tone-js-<slug>.test.ts`.
- **Docs.** `showcase.ts` lists the vendored files whose APIs the piece uses
  (`repo/Tone/<area>/<Class>.ts`, wiki pages such as `repo/Transport.md`).

## The set (twelve, three batches of four)

Ordered on the package page by `lead`: music-box, groovebox, theremin, tide-pool, bounce-garden,
vowel-choir, storm-jar, grain-field, patch-bay, euclid-orbits, life-score, firefly-field.

### Batch 1: instruments

1. **`groovebox`: a six-track drum machine and acid bass.** Kick (`MembraneSynth`), snare and clap
   (`NoiseSynth` through band-pass filters; the clap is three quick triggers), closed and open hat
   (`MetalSynth` ×2), bass (`MonoSynth` saw with filter envelope through `Distortion`). One
   `Sequence` of 16 steps on the Transport drives every track; swing via `transport.swing` on 16ths.
   Each track has a `Channel` (volume, mute, solo) into the master and into per-track send `Gain`s
   feeding a `FeedbackDelay` ("8n.") and a `Reverb` bus. Macro knobs: Tempo, Swing, Cutoff, Drive,
   Space, Echo. Four original pattern slots A–D; switching queues to the next bar. Bass steps
   carry a scale degree (drag a lit bass step up or down). Visual: a dark hardware panel, the step
   grid with a playhead, per-row hit flashes from `show()`, a backlit spectrum strip (`bands`, 32)
   behind the grid. Under 600px wide: track tabs, a 4×4 pad grid for the chosen track, and a
   six-row mini overview. Card: patterns A then B, 8 s.

2. **`music-box`: a wind-up cylinder music box.** Fifteen tines (two octaves of a major scale from
   C5) played by `PolySynth(FMSynth)` with bell-like settings, each tine a few cents off true
   (`Frequency(...).transpose`), through a body `Filter`, a short `Reverb` and a quiet `NoiseSynth`
   tick per pluck. The pins are a looping `Part` of a 2-bar, 16th-note drum, edited with
   `part.add`/`part.remove`. The spring motor is the Transport's tempo: winding the crank
   (circular drag around its hub, or the Wind button / Space) stores energy, the motor sets
   `transport.bpm.rampTo(...)` from it and spends it as it plays, so the box slows and stops on its
   own, ratcheting (`MetalSynth` clicks) while wound. The motor is a pure model (`motor.ts`): energy
   added by winding, spent per beat, bpm = f(energy) with a floor of 24; below the floor the box
   pauses the Transport (`transport.pause(time)`) and winding starts it again. Live, main updates
   `bpm.rampTo` from the model every 100 ms and reads the cylinder angle from the Transport's ticks
   at `Tone.immediate()`. In a card, `perform` winds once at 0, writes the model's bpm curve as
   `setValueAtTime` steps at 20 Hz, and pauses where the model stops; the view's angle is the
   model's integrated beats at the replay time, so picture and sound share one function. Visual: a
   brass cylinder turning in a wooden case (pins rotate past a comb whose teeth flex when plucked),
   the crank, and a toggle to "unroll" the drum into a flat sheet where tapping a cell sets or
   clears a pin. Card: a full wind playing the original tune and running down, 10 s. Tested: the
   motor model (energy, bpm curve, integrated beats, stop time), pin ↔ Part mapping.

3. **`theremin`: an aurora theremin for up to four fingers.** Each pointer owns a voice (`Synth`
   with a fat oscillator and its own `Filter` and `LFO` on detune), x → pitch over three octaves
   (continuous, or snapped to a scale with a glide via `frequency.rampTo`), y → brightness and
   vibrato depth. Master: `Chorus`, `PingPongDelay`, `Reverb`, `Limiter`. Visual: a night sky;
   each voice leaves a ribbon trail coloured by pitch, and the live `Waveform` is drawn along the
   trail's normal so the ribbon is the sound's own shape; `FFT` bands raise aurora curtains along
   the top; faint note guides labelled by `Frequency(...).toNote()`. Controls: Snap (off,
   pentatonic, minor), Wave (sine, triangle, saw), Echo. Card: two scripted fingers on
   Lissajous paths, automated with ramps at 20 Hz, 8 s.

4. **`bounce-garden`: balls that play the ledges you draw.** Droppers at the top release balls on
   the Transport (`Loop`, a quarter note apart by default); balls fall under fixed-step
   deterministic physics (1/240 s) and bounce off ledges drawn by dragging (up to 12, oldest goes;
   tap a ledge to remove it). Each bounce plays a note: pitch from the ledge's length on the chosen
   scale (longer is lower), velocity from impact speed, pan from x (`Panner` per pooled voice),
   timbre per dropper (`FMSynth` bell, `PluckSynth` pool, `MembraneSynth` wood), through a
   `FeedbackDelay`, `Reverb` and `Compressor`. Live, the simulation runs on the view's clock: the
   drop `Loop`'s callback calls `show(time, () => sim.drop(dropper))`, so a ball appears when its
   beat is heard, and impacts trigger notes at `Tone.immediate()`. In a card, `perform`
   pre-simulates 8 s with drops at their audio times (sim time = audio time), schedules each
   impact's note at its time, and the view re-simulates from the same drop list, stepping to the
   replay time (reset each loop). Ledges glow and shiver when struck. Controls: tempo, scale,
   clear, a "garden" preset. Tested: the simulation is deterministic, and stepping it frame by
   frame to t yields the same impacts as one pre-simulation to t.

### Batch 2: generative and textures

5. **`tide-pool`: generative ambient you can drop pebbles into.** At 80 BPM an original four-chord
   progression changes each 2 bars (`scheduleRepeat`); a pad (`PolySynth(AMSynth)` with fat sine)
   holds it through `AutoFilter`, `Chorus`, `Reverb`. Five creatures each own a `Loop` (different
   intervals, `probability`, `humanize`) playing chord tones on an `FMSynth` voice pool in their
   register, panned by position; a sine drone under an `LFO`-swept filter. Visual: a rock pool from
   above, creatures drifting, a ripple from each note (pooled, ≤ 48) in its pitch-class colour,
   water tinted by low `FFT` bands. Tapping the water drops a pebble: a chord tone by distance
   from the centre, quantized to the next 16th (`nextSubdivision`) while the pool runs, at
   `Tone.immediate()` before it does; creatures can be dragged.
   Controls: Fill the pool (start/stop), Tide (density), Depth (reverb and filter). Card: 12 s.

6. **`vowel-choir`: a choir you shape with a vowel chart.** A `PolySynth` of fat-saw voices sings
   chords (`Frequency(root).harmonize`) through a `Vibrato` into three parallel band-pass `Filter`s
   (the formants F1–F3) and a `Reverb`; pink `Noise` through the same formants breathes an onset on
   each chord. Dragging a puck over the vowel trapezoid (a e i o u) interpolates the formant
   frequencies (`rampTo`). Six chord pads; an Auto mode runs an original progression on a `Part`
   with the puck wandering. Visual: the chart with puck and trail, the `FFT` spectrum with F1–F3
   markers in Hz, and a drawn mouth whose opening and rounding follow F1 and F2. Card: Auto mode,
   10 s. Tested: the formant interpolation.

7. **`storm-jar`: a storm in a glass jar.** One Intensity control (a dial, plus vertical drag on
   the sky) drives a rain bed (pink `Noise` through filters), droplets (a `Loop` with
   intensity-driven `probability` on a `PolySynth(MembraneSynth)` tuned high, randomly panned),
   wind (brown `Noise` through an `AutoFilter`, gusts from an `LFO` on its gain) and automatic
   thunder (a `Loop` per bar with `probability` = max(0, 1.5 × (intensity − 0.6)), striking at a
   random spot). Tapping the sky throws lightning where you tap: the flash is immediate and the thunder
   (brown `Noise`, `FrequencyEnvelope` on a low-pass, `AmplitudeEnvelope`, `Distortion`, long
   `Reverb`) arrives later and darker the farther the strike. Visual: a jar holding a meadow at
   night, pooled rain streaks and splashes (one per droplet note), grass bending in the wind,
   procedural bolts. Card: intensity rising, two strikes, 10 s.

8. **`grain-field`: granular play over a recording made in code.** Before `openLive` or
   `renderPreview`, the piece renders an original 8 s phrase (a bowed fat-saw chord progression, a
   `PluckSynth` melody, a little noise) through `renderOffline` (queued, never inside `build`): at
   the page context's sample rate live, at `CARD_RATE` in a card. `build()` turns the channels into
   a `ToneAudioBuffer` (`fromArray`) and a private reversed copy (`slice`, then `reverse = true`,
   which flips that copy in place). Two `GrainPlayer`s (one per finger) granulate it: x → the loop
   window's position, y → `grainSize`; Pitch (`detune`, snapped to fifths and octaves), Drift
   (`playbackRate`), Freeze, and one global Reverse that swaps both players onto the reversed copy
   (mirroring the window position); the drawing and the Tape button (a `Player` on the forward
   buffer, from the scanner position) never change direction. `Panner` per player,
   `FeedbackDelay`, `Reverb`. GrainPlayer exposes no grain events, so sparks are synthesised from
   the parameters (one per grain at `playbackRate / grainSize` per second, from the window). Visual:
   the buffer's waveform as a field of stalks, scanners as glowing columns with their window,
   sparks (pooled, ≤ 200), brightness from `level()`. Card: a scripted sweep whose parameters are
   functions of time shared by `perform` and the view, 9 s.

### Batch 3: systems

9. **`patch-bay`: a small modular synth you patch with cables.** Modules: two VCOs
   (`Oscillator`, wave and coarse pitch), Noise, LFO, VCF (`Filter`, cutoff and resonance), ENV
   (`Envelope`, ADSR), VCA (`Gain` at 0 with a CV input), Delay (`FeedbackDelay`), Out. Drag from an
   output jack to an input jack to connect (`connect`/`disconnect` live); CV inputs scale through
   a `Multiply` whose factor is the amount knob (0 when idle, so an unused input adds nothing to its
   Param) into `detune`, `frequency` or `gain`. A connection that would close a loop is refused
   unless the loop passes through the Delay (Web Audio silences delay-free cycles). A 13-key strip sets
   both VCOs' pitch and gates ENV. Four original presets (wobble bass, wind, bleeps, pluck).
   Visual: a rack panel, sagging cables with a little sway, a scope per module from a
   `Waveform` tap (updated round-robin). Card: a preset with scripted keys, the Out scope from the
   replay ears, 8 s. Tested: the patch model (valid connections, which nodes connect where).

10. **`euclid-orbits`: polymeter rings.** Five concentric rings, each a Euclidean rhythm (k pulses
    over n steps, rotated) on its own `Sequence`: kick (`MembraneSynth`), clave (`MetalSynth`),
    shaker (`NoiseSynth`), bass (`MonoSynth` walking the chord root), bell (`FMSynth` stepping
    through an arpeggio). Select a ring by tapping it; its panel sets n, k, rotation and mute; drag
    along a ring to rotate it. Tempo and swing on the Transport. Visual: rings turning against a
    fixed strike line, hits flashing and bursting (pooled), the polyrhythm's coincidences lit.
    Card: a preset 3-against-4-against-5, 8 s. Tested: the Euclidean generator.

11. **`life-score`: Conway's Life as a sequencer.** A 16 × 10 grid; a playhead sweeps a column per
    16th; live cells in the column sound their row's note (pentatonic over two octaves) on a
    `PolySynth`, and the lowest live cell among the bottom three rows also plays a `MonoSynth` bass
    (one bass note per column, since a monophonic synth throws on two notes at one time); a new generation each bar (`scheduleRepeat`
    "1m"), births accented. `PingPongDelay`, `StereoWidener`, `Reverb`. Paint cells by
    dragging; stamps (glider, blinker, R-pentomino), random, clear, wrap toggle, tempo,
    step. Visual: cells blooming and fading, the playhead column lighting what sounds. Card: a
    seeded soup, 10 s. Tested: the Life step and the column → notes mapping.

12. **`firefly-field`: fireflies singing around you in 3D.** Six fireflies, each an
    `FMOscillator` through an `AmplitudeEnvelope` and a `Panner3D` (HRTF), chirp on their own
    `Loop`s with `probability`; a shared `Reverb` and a quiet meadow bed (`Noise`, `AutoFilter`).
    They fly deterministic paths around the listener; dragging turns your head, and since the
    listener stays fixed (Listener trap above) the piece rotates their positions into head space
    and sets each panner's position (`positionX/Y/Z.rampTo`). Panners use `panningModel: 'HRTF'`,
    `distanceModel: 'inverse'`, `refDistance` 1, `rolloffFactor` 1.2; batch 3 first confirms that
    HRTF renders in the 22050 Hz offline context and falls back to `equalpower` in cards if not. Tap a firefly to call it closer; Call
    All syncs them into a chorus on the next bar. Visual: a first-person night meadow with glow,
    flashes on each chirp, and a small top-down compass of positions. A "headphones" note sits in
    the design. Card: scripted head turn, 10 s.

## Verifying and landing

Per batch, as `docs/showcases.md` § Verifying a batch says: `pnpm check:pkg tone-js`;
`/dev/cards.html?pkg=tone-js&slugs=<batch>` OK and no CLEANUP-THROW; screenshots of each full
view at 1280 and 390 wide; one interaction per piece with touch emulation on, checked by its
visible effect; a reviewer reads the batch; commit and deploy the batch on its own. One dev
server and one browser slot, since another builder shares the box. After the last batch,
`docs/package-showcase-list.md` marks Tone.js `✅ showcases (12)`.
