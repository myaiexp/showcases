// Cleanup step that frees the projection nodes animateLayout keeps
import * as Motion from 'motion';

// animateLayout() mounts a projection node for every [data-layout] / [data-layout-id] element it sees, on
// a page-wide root, and only a later layout update that removes the element unmounts it. An example that
// unmounts without one leaves every such element reachable from that root (measured: 66 per photo-library
// card). releaseLayout runs that last update: one instant animateLayout per root that removes them.

/**
 * Set this attribute on an element while it is taken out of layout animations by removing its `data-layout`
 * (a row held by a drag), and remove it when the attribute goes back: releaseLayout can then still find it.
 */
export const LIFTED = 'data-layout-lifted';
const HELD = `[data-layout], [data-layout-id], [${LIFTED}]`;

type Thenable = { then(resolve: (value: unknown) => void, reject?: (error: unknown) => void): unknown };

export interface ReleaseOptions {
  /** The parts of Motion to call: the page's by default, an iframe's for frame pieces. */
  M?: Pick<typeof Motion, 'animateLayout' | 'flushLayoutSnapshots'>;
  /** Runs the update; pass a scope's `ignore` so a surrounding scope does not collect it. */
  run?: <T>(fn: () => T) => T;
  onError?: (err: unknown) => void;
}

/**
 * Removes every layout-animated element under each root (and the root itself if it is one) in one instant
 * layout update, so Motion drops their nodes. Call it in cleanup after stopping the example's animations and
 * before anything empties its DOM. A root inside another root is covered by the outer one.
 */
export function releaseLayout(roots: Iterable<Element> | Element, o: ReleaseOptions = {}): void {
  const { M = Motion, run = (fn) => fn(), onError = console.error } = o;
  const all = 'nodeType' in roots ? [roots] : [...roots];
  const outer = all.filter((r) => !all.some((other) => other !== r && other.contains(r)));
  for (const root of outer) {
    const adopted = [...root.querySelectorAll(HELD)];
    if (root.matches(HELD)) adopted.push(root);
    // A lifted element (out of layout during a drag) gets its attribute back, so the update tracks and drops it.
    for (const e of adopted) if (e.hasAttribute(LIFTED)) e.setAttribute('data-layout', '');
    if (!adopted.length) continue;
    const builder = run(() =>
      (M.animateLayout as (...a: unknown[]) => Thenable)(root, () => adopted.forEach((e) => e.remove()), { duration: 0 }),
    );
    builder.then(() => undefined, onError);
  }
  // Builders normally run on a microtask, when the example's own cleanup has already emptied its DOM and the
  // builder would find nothing to release. Flushing runs them now, while the elements are still in place.
  if (outer.length) M.flushLayoutSnapshots();
}
