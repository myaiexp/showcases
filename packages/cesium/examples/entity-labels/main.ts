// LabelGraphics: fill and outline styles, background, scale, origin and font
import { Cartesian2, Cartesian3, CesiumWidget, Color, ConstantProperty, HorizontalOrigin, LabelStyle, VerticalOrigin } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { toggle } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits, shouldAnimate: true }));
  const base = { horizontalOrigin: HorizontalOrigin.CENTER, verticalOrigin: VerticalOrigin.CENTER };
  const labels = [
    { text: 'FILL', lon: -20, lat: 45, style: LabelStyle.FILL, fillColor: Color.WHITE },
    { text: 'OUTLINE', lon: 0, lat: 45, style: LabelStyle.OUTLINE, outlineColor: Color.CYAN, outlineWidth: 3 },
    { text: 'BOTH', lon: 20, lat: 45, style: LabelStyle.FILL_AND_OUTLINE, fillColor: Color.GOLD, outlineColor: Color.BLACK, outlineWidth: 4 },
  ];
  for (const l of labels) {
    widget.entities.add({ position: Cartesian3.fromDegrees(l.lon, l.lat), label: { ...base, font: 'bold 28px sans-serif', ...l } });
  }
  const boxed = widget.entities.add({
    position: Cartesian3.fromDegrees(0, 30),
    label: {
      ...base,
      text: 'Background\nbox',
      font: '22px monospace',
      showBackground: true,
      backgroundColor: Color.fromCssColorString('#7b2cbf').withAlpha(0.8),
      backgroundPadding: new Cartesian2(12, 8),
      scale: 1,
    },
  });
  widget.entities.add({
    position: Cartesian3.fromDegrees(0, 15),
    label: { ...base, text: 'Pixel offset', font: '18px sans-serif', pixelOffset: new Cartesian2(0, -30), fillColor: Color.LIME },
    point: { pixelSize: 8, color: Color.LIME },
  });
  widget.camera.setView({ destination: Cartesian3.fromDegrees(0, 30, stage.preview ? 1.5e7 : 1.2e7) });
  stage.loop((_dt, t) => {
    if (stage.preview) boxed.label!.scale = new ConstantProperty(1 + 0.3 * Math.sin(t * 2));
  });
  if (stage.bar) toggle(stage.bar, 'showBackground', true, (v) => (boxed.label!.showBackground = new ConstantProperty(v)));
  return () => stage.dispose();
};

export default mount;
