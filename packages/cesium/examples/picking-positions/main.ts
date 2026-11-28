// pickEllipsoid, globe.pick and pickPosition compared on hills
import { Cartesian2, Cartesian3, Cartographic, CesiumWidget, Color, PointPrimitiveCollection, ScreenSpaceEventHandler, ScreenSpaceEventType, Math as CesiumMath, defined } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { colourByHeight, hillTerrain } from '../../shared/b-terrain.ts';
import { lookAt } from '../../shared/b-view.ts';
import { overlay } from '../../shared/b-overlay.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, terrainProvider: hillTerrain(), creditContainer: stage.credits }));
  const { scene, camera } = widget;
  colourByHeight(scene);
  // pickPosition reads the depth buffer, so the globe must write depth against the terrain.
  scene.globe.depthTestAgainstTerrain = true;
  lookAt(widget, { lon: 0, lat: 0, height: 500, range: 9000, pitch: -40 });
  const hud = overlay(stage);
  const marks = scene.primitives.add(new PointPrimitiveCollection());
  const markers = [Color.YELLOW, Color.CYAN, Color.MAGENTA].map((color) => marks.add({ color, pixelSize: 11, show: false, position: Cartesian3.ZERO }));

  const describe = (p: Cartesian3 | undefined): string => {
    if (!defined(p)) return 'none';
    const c = Cartographic.fromCartesian(p);
    return `${CesiumMath.toDegrees(c.longitude).toFixed(4)}, ${CesiumMath.toDegrees(c.latitude).toFixed(4)}, ${c.height.toFixed(0)} m`;
  };
  const probe = (at: Cartesian2): void => {
    hud.dot(at);
    // 1. The ray's hit on the smooth WGS84 ellipsoid (ignores terrain).
    const ellipsoid = camera.pickEllipsoid(at, scene.globe.ellipsoid);
    // 2. The ray's hit on the terrain surface itself.
    const terrain = scene.globe.pick(camera.getPickRay(at)!, scene);
    // 3. Whatever the depth buffer holds at that pixel.
    const depth = scene.pickPositionSupported ? scene.pickPosition(at) : undefined;
    [ellipsoid, terrain, depth].forEach((p, i) => {
      markers[i]!.show = defined(p);
      if (defined(p)) markers[i]!.position = p;
    });
    hud.text(`pickEllipsoid  ${describe(ellipsoid)}\nglobe.pick     ${describe(terrain)}\npickPosition   ${describe(depth)}`);
  };

  if (stage.preview) {
    const w = stage.width;
    stage.every(1100, (i) => probe(new Cartesian2(w * (0.25 + 0.5 * ((i * 0.37) % 1)), 70 + ((i * 53) % 110))));
  } else {
    const handler = new ScreenSpaceEventHandler(widget.canvas);
    handler.setInputAction((m: { endPosition: Cartesian2 }) => probe(m.endPosition), ScreenSpaceEventType.MOUSE_MOVE);
    stage.onDispose(() => handler.destroy());
    hud.text('Move the pointer over the hills');
  }
  return () => stage.dispose();
};

export default mount;
