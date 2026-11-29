# dotLottie gallery assets

Copied unchanged (renamed to kebab-case) from `fixtures/` in
[LottieFiles/dotlottie-web](https://github.com/LottieFiles/dotlottie-web) at tag
`@lottiefiles/dotlottie-web@0.83.2`. That repository is MIT licensed (its `LICENSE`, Copyright
LottieFiles). They are the player's own test animations: artwork and the `.lottie` packages that
carry themes, markers and state machines. They are content, not examples of the API.

The `.lottie` files are stored unpacked under `lottie/<name>/` (each archive's entries,
unchanged) because Vite has no asset type for `.lottie`; `../assets.ts` zips them back into
an archive with the same entries when an example asks for one.

The fixture fonts (Impact, Arboria) are not copied: they are not openly licensed. Text examples use
the repo's OFL fontsource packages through `../fonts.ts`.

| File (`lottie/<name>/` = a .lottie) | Fixture | What it carries |
|---|---|---|
| lottie/ `star-rating`, `toggle`, `smiley-slider`, `hover` | `sm/*.lottie` | One animation and one state machine each |
| lottie/ `shapes-sm` | `sm.lottie` | Layer-scoped hover and click state machine |
| lottie/ `multi-themes` | `multi_themes.lottie` | Six themes on `bg_color` / `check_color` slots |
| lottie/ `exploding-pigeon` | `exploding_pigeon.lottie` | dotLottie 1.0 file with markers `bird`, `explosion`, `feather` |
| lottie/ `layout-example`, `test` | same names | Small dotLottie 1.0 and 2.0 files |
| `test.json` | `test.json` | Two colour slots (`c0`, `c1`) and four markers |
| `text.json`, `bezier-path.json` | `text.json`, `bezier_path.json` | A text slot and a path slot |
| `lolo-boss.json`, `cat-loader.json`, `swinging.json` | `lottie/lolo.json`, … | Markers |
| everything else | `*.json`, `lottie/*.json` | Artwork |
