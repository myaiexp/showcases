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
