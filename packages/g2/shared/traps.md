# G2 traps (@antv/g2 5.4.8)

Found while building this gallery. Add to it when you hit a new one.

## Setup, theme and size

- Every chart is `stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }))`.
  `own()` destroys it on unmount and refits it when the full view resizes: `autoFit` alone only
  listens to window resize.
- The theme goes in the constructor, the way the docs' `new Chart({ container, theme: 'classic' })`
  does. A `theme` in `chart.options()` on a composite mark (sankey) is not seen by the parts it
  expands into, so its nodes draw in the light palette.
- Children of a `timingKeyframe` each need their own `theme: 'classicDark'`: neither the
  constructor theme nor one on the keyframe node reaches them, and axis text comes out near-black.
- classicDark leaves the view background transparent, so the stage's `--bg-surface` shows through.

## Rendering and cards

- `chart.render()` resolves when the enter animation ends. A `timingKeyframe` with
  `iterationCount: 'infinite'` never ends, so `await chart.render()` hangs the mount: call
  `void chart.render()` and pass `{ replay: false }` to `mountChart` (the keyframe loops itself).
- A card whose example registers no `stage.every`/`stage.after` timer is torn down and set up
  again every 5.2 s, which replays G2's enter animation. Data loads are cached, so this is cheap.
- Cards cannot take pointer input. Drive interactions with the chart's own events, as the docs
  do: `chart.emit('tooltip:show', { data: { data: { genre: 'Sports' } } })`,
  `chart.emit('element:highlight', { data: { data: {...} } })`, `chart.emit('brush:highlight', …)`.

## Data

- The docs fetch from `gw.alipayobjects.com` and `assets.antv.antgroup.com`. Load the same file
  from `shared/data.ts` (`csv`, `tsv`, `json`) and pass the rows inline. Never `type: 'fetch'`
  with a remote URL; `test/g2-offline.test.ts` fails any URL in an example.
- unemployment2, us-10m and the like are CSV or JSON in `__tests__/data/` where the docs fetch
  JSON: check the file's real header before copying field names.
