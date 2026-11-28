// In 2D mode the camera views a Rectangle directly: flyTo and setView take one
import { CesiumWidget, Color, Rectangle, SceneMode } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { button } from '../../shared/controls.ts';

const places = [
  { name: 'World', rect: Rectangle.fromDegrees(-180, -85, 180, 85) },
  { name: 'Europe', rect: Rectangle.fromDegrees(-12, 35, 35, 65) },
  { name: 'Japan', rect: Rectangle.fromDegrees(127, 30, 146, 46) },
  { name: 'Australia', rect: Rectangle.fromDegrees(110, -45, 156, -9) },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(
    new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits, shouldAnimate: true, sceneMode: SceneMode.SCENE2D }),
  );
  for (const p of places.slice(1)) {
    widget.entities.add({ rectangle: { coordinates: p.rect, material: Color.ORANGE.withAlpha(0.2), outline: true, outlineColor: Color.ORANGE } });
  }
  widget.camera.setView({ destination: places[0]!.rect });
  const go = (i: number): void => widget.camera.flyTo({ destination: places[i % places.length]!.rect, duration: 1.8 });
  stage.every(3000, (i) => go(i));
  if (stage.bar) places.forEach((p, i) => button(stage.bar!, p.name, () => go(i)));
  return () => stage.dispose();
};

export default mount;
