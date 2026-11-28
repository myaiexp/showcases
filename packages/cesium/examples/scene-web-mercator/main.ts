// mapProjection: GeographicProjection (plate carrée) against
import { CesiumWidget, Color, GeographicProjection, Rectangle, SceneMode, WebMercatorProjection } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { select } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const projections = { Geographic: () => new GeographicProjection(), 'Web Mercator': () => new WebMercatorProjection() };
  let widget: CesiumWidget | undefined;
  // mapProjection is a constructor option, so changing it means building a new widget.
  const build = (name: keyof typeof projections): void => {
    if (widget) widget.destroy();
    widget = undefined;
    const next = stage.own(
      new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits, sceneMode: SceneMode.SCENE2D, mapProjection: projections[name]() }),
    );
    // A 10° x 10° square at every 30° latitude: equal on a plate carrée, stretched towards the poles in Mercator.
    for (const lat of [0, 30, 55]) {
      next.entities.add({
        rectangle: { coordinates: Rectangle.fromDegrees(-20, lat, -10, lat + 10), material: Color.ORANGE.withAlpha(0.7) },
      });
    }
    next.camera.setView({ destination: Rectangle.fromDegrees(-80, -5, 60, 70) });
    widget = next;
  };
  // The card shows Mercator, where the three equal squares stretch toward the pole; the full view can compare.
  build('Web Mercator');
  if (stage.bar) select(stage.bar, 'mapProjection', Object.keys(projections) as (keyof typeof projections)[], 'Web Mercator', build);
  return () => stage.dispose();
};

export default mount;
