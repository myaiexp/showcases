// Text in a LabelCollection: styles, backgrounds, fading by distance
import { Cartesian2, Cartesian3, CesiumWidget, Color, LabelCollection, LabelStyle, NearFarScalar, VerticalOrigin, HorizontalOrigin } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { toggle } from '../../shared/controls.ts';
import { lookAt } from '../../shared/b-view.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits }));
  lookAt(widget, { lon: 20, lat: 40, range: 9e6, pitch: -90 });

  const labels = widget.scene.primitives.add(new LabelCollection());
  const places: [string, number, number, LabelStyle][] = [
    ['Reykjavik', -21.9, 64.1, LabelStyle.FILL_AND_OUTLINE],
    ['Lisbon', -9.1, 38.7, LabelStyle.FILL],
    ['Berlin', 13.4, 52.5, LabelStyle.OUTLINE],
    ['Athens', 23.7, 38, LabelStyle.FILL_AND_OUTLINE],
    ['Cairo', 31.2, 30, LabelStyle.FILL],
    ['Moscow', 37.6, 55.8, LabelStyle.FILL_AND_OUTLINE],
    ['Helsinki', 24.9, 60.2, LabelStyle.OUTLINE],
  ];
  places.forEach(([text, lon, lat, style], i) => {
    labels.add({
      position: Cartesian3.fromDegrees(lon, lat),
      text,
      font: `${14 + (i % 3) * 3}px sans-serif`,
      style,
      fillColor: Color.fromHsl(0.1 + i * 0.12, 0.8, 0.7),
      outlineColor: Color.BLACK,
      outlineWidth: 3,
      showBackground: style === LabelStyle.FILL,
      backgroundColor: Color.BLACK.withAlpha(0.6),
      backgroundPadding: new Cartesian2(8, 5),
      horizontalOrigin: HorizontalOrigin.CENTER,
      verticalOrigin: VerticalOrigin.BOTTOM,
      pixelOffset: new Cartesian2(0, -4),
      // Labels fade out as the camera leaves: opaque inside 4,000 km, gone at 20,000 km.
      translucencyByDistance: new NearFarScalar(4e6, 1, 2e7, 0),
    });
  });
  // One label that rewrites its text every frame: the camera's height.
  const live = labels.add({
    position: Cartesian3.fromDegrees(-30, 20),
    text: '',
    font: '16px monospace',
    fillColor: Color.WHITE,
    showBackground: true,
    backgroundColor: Color.fromCssColorString('#123').withAlpha(0.8),
  });

  let fade = true;
  stage.loop((dt, t) => {
    widget.camera.zoomIn(Math.sin(t * 0.6) * 1.2e6 * dt);
    live.text = `camera ${Math.round(widget.camera.positionCartographic.height / 1000).toLocaleString('en')} km`;
    for (let i = 0; i < places.length; i++) labels.get(i).translucencyByDistance = fade ? new NearFarScalar(4e6, 1, 2e7, 0) : new NearFarScalar(1e9, 1, 2e9, 1);
  });

  if (stage.bar) toggle(stage.bar, 'Fade by distance', true, (v) => (fade = v));
  return () => stage.dispose();
};

export default mount;
