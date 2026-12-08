# wavesurfer.js traps

What surprised you while building this gallery: docs claims that are wrong for the
installed version, page-wide state, cleanup the library does not do. One entry each,
newest last, with the version it applies to.

- **Cards move the cursor with `setTime`, never `play()`** (8.1.1). `stage.drift(ws)` loops `ws.setTime(t)` in a
  frame loop once the clip is decoded, and `setTime` emits `timeupdate`, so the cursor, the progress colour,
  `region-in`/`region-out` and timeupdate readouts all follow without sound. `stage.own(ws)` also mutes the
  instance in a card, as a backstop.
- **A region click also reaches the waveform** (8.1.1). The wrapper's own click handler seeks to the clicked
  point after `region-clicked` fires, so `region.play()` from that handler starts at the click, not the region
  start. Call `e.stopPropagation()` on the event `region-clicked` passes in first.
- **Nothing exists before `decode`** (8.1.1). `WaveSurfer.create` loads on a microtask, so `getDuration()` is 0
  and `getDecodedData()` is null until `decode`/`ready`. Add regions and read peaks in a `decode` or `ready`
  handler (regions added earlier work, but their positions wait for the duration).
- **The waveform lives in a shadow root** (8.1.1). `container.querySelector` finds nothing inside it; reach the
  parts through `ws.getWrapper()`, `region.element`, or style them from `style.css` with `::part(...)`.
- **Zoom-plugin wheel events before `decode` throw** (8.1.1). The plugin calls `ws.zoom`, which throws "No audio
  loaded" until the audio is decoded, even though `getDuration()` already reads the media element's duration.
  Scripted wheel events start in a `decode` handler.
- **Decoding resamples to `sampleRate`, 8000 by default** (8.1.1). `getDecodedData()` and the spectrogram's top
  frequency follow it, so anything above 4 kHz vanishes. Spectrogram examples pass `sampleRate: RATE` (22050,
  from `shared/samples.ts`).
- **`ghost.drag` cannot drag a region** (8.1.1). Its points are relative to the target's current rect, and a
  region moves under the pointer, so the drag runs away. Drag regions with absolute client coordinates.
- **Most plugin options are fixed at creation** (8.1.1). Timeline, Hover, Minimap, Zoom, Record and the
  spectrogram label options have no setter: rebuild the plugin (`destroy`, then `ws.registerPlugin(X.create(...))`).
  Spectrogram `setOptions` takes the display and analysis options, throws for the label ones, and returns a
  promise that rejects with AbortError when a newer call supersedes it.
- **Marker labels wrap character by character** (8.1.1). A zero-length region's flag is narrow, so keep its
  `content` to a few characters.
- **Spectrogram and record cards are heavy** (8.1.1). caxi's 1.2 GB cap went with 8 of them live; check them
  four at a time on `/dev/cards.html`.
- **State `progress` is seconds** (8.1.1). `getState().progress` is an alias of `currentTime`; the 0..1 value is
  `progressPercent`.
- **`signal.subscribe(fn)` does not call `fn` at once** (8.1.1). Read `.value` for the first paint; pass the
  returned unsubscribe to `stage.onDispose`.
- **`splitChannels` heights are per channel** (8.1.1). A numeric `height` applies to each channel (overlay mode
  shares one), so the instance is `height × channels` tall.
- **`maxPeak` only counts with `normalize: true`** (8.1.1), and `maxPeak: 0` reads as unset.
- **`setOptions({ height: 'auto' })` does not follow later parent resizes** (8.1.1); call `setOptions` again.
- **`dragToSeek` listens on window** (8.1.1). A ghost drag in one card reaches every mounted `dragToSeek`
  instance's window listeners.
- **A superseded `load()` rejects with AbortError and emits no `error`** (8.1.1). Clip switchers `.catch()` it.
- **`backend: 'WebAudio'` makes `getMediaElement()` return null** (8.1.1).
- **`replacePeaks` is `@internal`** (8.1.1), though public in the types: the gallery leaves it out.
