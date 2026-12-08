# swiper traps

What surprised you while building this gallery: docs claims that are wrong for the
installed version, page-wide state, cleanup the library does not do. One entry each,
newest last, with the version it applies to. All read from `src/` at 14.5.0.

- **Presses must land inside `.swiper-wrapper`.** `touchEventsTarget` defaults to `'wrapper'`
  (`onTouchStart` returns unless the target is a child of `wrapperEl`), so a pointerdown on the
  `.swiper` container itself is ignored. `shared/ghost.ts` presses the slide under its point.
- **Moves and releases are heard on `document`, filtered by `pointerId`.** A scripted drag needs a
  pointerId of its own (the ghost counts from 900), or two cards dragging at once move each other.
- **Hash Navigation and History rewrite the page URL** (`window.history.replaceState/pushState`,
  `hashchange`/`popstate` on window). The gallery routes on the hash, so those examples run Swiper in
  an iframe page of their own (`shared/frame.ts`); `test/swiper-offline.test.ts` fails them elsewhere.
  `swiper/bundle` installs every module including both, so examples import `swiper` plus
  `swiper/modules`.
- **`destroy(true, true)` is what frees a slider.** `deleteInstance` drops the instance's references and
  `cleanStyles` removes the inline styles and classes it put on slides and wrapper; the stage's `own()`
  calls it with both. Destroy a thumbs or controller follower before its leader: `own()` destroys newest first.
- **`destroy(true, true)` removes every slide's `style` attribute** (and the container's and wrapper's).
  An example that rebuilds its slider on the same slides keeps slide colours on a child element
  (`.tile`) or builds fresh slides, or the colours vanish after the first rebuild.
- **`autoplay.disableOnInteraction` defaults to `false`**, though its JSDoc says `true` (`extendParams`
  in `autoplay.ts`). Set it explicitly when the example is about it.
- **`pauseOnMouseEnter` listens for `pointerenter`/`pointerleave` with `pointerType: 'mouse'` only**,
  so a scripted hover in a card dispatches `new PointerEvent('pointerenter', { pointerType: 'mouse' })`.
- **Keyboard control listens on `document`**: every keyboard-enabled slider in view answers the same key.
  Cards set `keyboard: { enabled: !stage.preview }`.
- **A11y announces only on Enter or Space keydown** on the arrows and bullets; a click or `slideNext()`
  leaves the live region (`span.swiper-notification`) alone.
- **`fadeEffect.crossFade` is deprecated**: use `mode: 'cross-fade' | 'out-in' | 'default'`.
- **`swiper-bundle.min.js` is not in the package's `exports`**: `shared/frame.ts` imports it by a
  relative `node_modules` path with `?url`. `swiper/swiper-bundle.css?url` is exported.
- **`pushState` throws in an `about:srcdoc` iframe.** `shared/frame.ts` writes the frame with
  `document.open()` from this page, which gives it this page's URL, so History has a real path.
  The frame's `pushState` entries join the tab's back stack, so cards pass `replaceState: true`.
- **Swiper Element: `loop` is not a watched attribute**, so set it before `initialize()`. A slotted
  element sits in one slot only, so `slot="slide-N"` content and `loop` do not mix.
- **Virtual `renderExternal` runs inside the constructor**, before `const swiper = …` is assigned:
  use the `this`/first argument, not the outer variable.
- **Checking many cards at once: `/dev/cards.html?pkg=swiper&limit=8`, or `&keep=4` for longer runs.**
  Twelve to sixteen live cards (pictures, 3D layers, loop clones) pushed caxi's Chrome past its 1.2 GB cap;
  eight at a time stayed well under it. The gallery itself never runs more than six.
