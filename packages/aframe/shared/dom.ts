// The scene's DOM: typed element lookups, raw attribute text, and waiting for asset items
import type { Stage } from './frame.ts';
import type { Entity } from './types.ts';

/** The first entity in the scene matching `selector`; throws when there is none. */
export function q(stage: Stage, selector: string): Entity {
  const el = stage.scene.querySelector(selector);
  if (!el) throw new Error(`No entity matches ${selector}`);
  return el as Entity;
}

/**
 * The text of an attribute as the DOM holds it, or null when it is not set. A-Frame overrides
 * getAttribute on its elements to return a component's parsed data, so this calls the original.
 */
export function attributeText(el: Element, name: string): string | null {
  return Element.prototype.getAttribute.call(el, name);
}

/** Every entity in the scene matching `selector`. */
export function qa(stage: Stage, selector: string): Entity[] {
  return Array.from(stage.scene.querySelectorAll(selector)) as Entity[];
}

/**
 * Resolves when every `<a-asset-item>` under `root` has loaded or failed. With markup injected
 * after the page loads, `<a-assets>` does not always wait for its items (they are not yet
 * upgraded when it connects), so `run()` can start before `item.data` is set.
 */
export function itemsLoaded(root: ParentNode): Promise<void> {
  const items = [...root.querySelectorAll('a-asset-item')] as (HTMLElement & { hasLoaded?: boolean })[];
  return Promise.all(
    items.map(
      (el) =>
        new Promise<void>((resolve) => {
          if (el.hasLoaded) return resolve();
          el.addEventListener('loaded', () => resolve());
          el.addEventListener('error', () => resolve());
          // An error that fired before this call cannot be seen again: stop waiting after a while.
          setTimeout(resolve, 2500);
        }),
    ),
  ).then(() => undefined);
}
