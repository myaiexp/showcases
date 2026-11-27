// The app a scene node belongs to, so helpers build children for the right app
import type * as pc from 'playcanvas';

/**
 * `new pc.Entity(name)` without an app takes the page's current application, and every
 * app's tick makes itself current. With several cards live, an entity built after an
 * `await` then belongs to another card's app: it registers with that app's component
 * systems, draws in that card, and that app's destroy throws ("reading 'layers' of null").
 * So every entity here is built with an explicit app (test/playcanvas-entity-app.test.ts),
 * and a helper that only gets a parent takes the parent's.
 */
export function appOf(node: pc.GraphNode): pc.AppBase {
  for (let n: pc.GraphNode | null = node; n; n = n.parent) {
    // The engine's typings keep Entity._app private; it is the app the entity was built for.
    const app = (n as unknown as { _app?: pc.AppBase })._app;
    if (app) return app;
  }
  throw new Error(`appOf: ${node.name} has no entity above it that knows its app`);
}
