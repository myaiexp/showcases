// MapMode2D: INFINITE_SCROLL repeats the map sideways
import { Cartesian3, CesiumWidget, Color, MapMode2D, Rectangle, SceneMode } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { select } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  let widget: CesiumWidget | undefined;
  // mapMode2D is a constructor option; rebuild the widget to switch (the full view's select does).
  const build = (mode: keyof typeof MapMode2D): void => {
    widget?.destroy();
    const next = stage.own(
      new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits, shouldAnimate: true, sceneMode: SceneMode.SCENE2D, mapMode2D: MapMode2D[mode] }),
    );
    next.entities.add({ position: Cartesian3.fromDegrees(0, 0), point: { pixelSize: 14, color: Color.ORANGE } });
    next.camera.setView({ destination: Rectangle.fromDegrees(-100, -50, 100, 60) });
    widget = next;
  };
  build('ROTATE');
  // In ROTATE mode the camera heading is free: the card turns the map slowly.
  stage.loop((dt) => {
    if (widget && !widget.isDestroyed() && stage.preview) widget.camera.twistRight(dt * 0.3);
  });
  if (stage.bar) select(stage.bar, 'mapMode2D', ['ROTATE', 'INFINITE_SCROLL'] as const, 'ROTATE', build);
  return () => stage.dispose();
};

export default mount;
