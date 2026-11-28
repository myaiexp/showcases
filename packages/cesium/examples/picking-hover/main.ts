// scene.pick under the pointer lights the hovered box
import {
  BoxGeometry,
  Cartesian2,
  Cartesian3,
  CesiumWidget,
  Color,
  ColorGeometryInstanceAttribute,
  GeometryInstance,
  Matrix4,
  PerInstanceColorAppearance,
  Primitive,
  ScreenSpaceEventHandler,
  ScreenSpaceEventType,
  Transforms,
  defined,
} from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { drift, hue, lookAt, slateGlobe } from '../../shared/b-view.ts';
import { overlay } from '../../shared/b-overlay.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits }));
  slateGlobe(widget);
  lookAt(widget, { lon: 0, lat: 0, height: 30, range: 330, pitch: -35 });
  const hud = overlay(stage);

  // Each box is a GeometryInstance with an `id`; scene.pick returns it as `picked.id`.
  const names = ['alpha', 'bravo', 'charlie', 'delta', 'echo', 'foxtrot'];
  const centres = names.map((_, i) => Cartesian3.fromDegrees((i - 2.5) * 0.0004, 0, 20));
  const base = names.map((_, i) => hue(i, 6, 0.7, 0.5));
  const boxes = widget.scene.primitives.add(
    new Primitive({
      geometryInstances: names.map(
        (id, i) =>
          new GeometryInstance({
            id,
            geometry: BoxGeometry.fromDimensions({ dimensions: new Cartesian3(30, 30, 40), vertexFormat: PerInstanceColorAppearance.VERTEX_FORMAT }),
            modelMatrix: Transforms.eastNorthUpToFixedFrame(centres[i]!, undefined, new Matrix4()),
            attributes: { color: ColorGeometryInstanceAttribute.fromColor(base[i]!) },
          }),
      ),
      appearance: new PerInstanceColorAppearance({ translucent: false, closed: true }),
    }),
  );

  let hovered: string | undefined;
  const hover = (position: Cartesian2 | undefined): void => {
    const picked = position ? widget.scene.pick(position) : undefined;
    const id = defined(picked) && typeof picked.id === 'string' ? picked.id : undefined;
    hud.text(id ? `scene.pick -> id "${id}"` : 'scene.pick -> undefined');
    if (id === hovered || !boxes.ready) return;
    if (hovered) boxes.getGeometryInstanceAttributes(hovered).color = ColorGeometryInstanceAttribute.toValue(base[names.indexOf(hovered)]!);
    if (id) boxes.getGeometryInstanceAttributes(id).color = ColorGeometryInstanceAttribute.toValue(Color.WHITE);
    hovered = id;
  };

  if (stage.preview) {
    // No pointer in a card: aim at one box centre after another, with a ring to show where.
    stage.every(900, (i) => {
      const at = widget.scene.cartesianToCanvasCoordinates(centres[i % names.length]!);
      hud.dot(at);
      hover(at);
    });
  } else {
    // In the full view the real pointer does the same.
    const handler = new ScreenSpaceEventHandler(widget.canvas);
    handler.setInputAction((m: { endPosition: Cartesian2 }) => hover(m.endPosition), ScreenSpaceEventType.MOUSE_MOVE);
    stage.onDispose(() => handler.destroy());
    hud.text('Move the pointer over the boxes');
  }
  drift(stage, widget, 0.05);
  return () => stage.dispose();
};

export default mount;
