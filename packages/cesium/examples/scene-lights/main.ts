// scene.light: a DirectionalLight against the default SunLight
import { Cartesian3, CesiumWidget, Color, DirectionalLight, Matrix4, SunLight, Transforms } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { select, slider } from '../../shared/controls.ts';
import { tower } from '../../shared/models.ts';
import { addModel } from '../../shared/b-model.ts';
import { drift, lookAt, slateGlobe } from '../../shared/b-view.ts';

const kinds = ['DirectionalLight', 'SunLight'] as const;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits }));
  slateGlobe(widget, '#243447');
  lookAt(widget, { lon: 0, lat: 0, height: 30, range: 260, pitch: -25 });

  const heights = [40, 70, 55, 90, 45];
  const models = await Promise.all(
    heights.map((h, i) =>
      addModel(stage, widget.scene, {
        url: tower(h),
        modelMatrix: Transforms.eastNorthUpToFixedFrame(Cartesian3.fromDegrees((i - 2) * 0.0005, 0, 0), undefined, new Matrix4()),
      }),
    ),
  );
  if (models.some((m) => !m)) return () => stage.dispose();

  // A DirectionalLight points along `direction` in world (ECEF) coordinates; here a local east-up-ish vector made fixed.
  const toWorld = Transforms.eastNorthUpToFixedFrame(Cartesian3.fromDegrees(0, 0, 0));
  const aim = (azimuth: number): Cartesian3 =>
    Matrix4.multiplyByPointAsVector(toWorld, new Cartesian3(Math.cos(azimuth), Math.sin(azimuth), -0.45), new Cartesian3());
  let kind: (typeof kinds)[number] = 'DirectionalLight';
  let intensity = 3;
  let colour = '#ffe2b0';
  const light = new DirectionalLight({ direction: aim(0), color: Color.fromCssColorString(colour), intensity });
  widget.scene.light = light;
  const use = (k: (typeof kinds)[number]): void => {
    kind = k;
    widget.scene.light = k === 'SunLight' ? new SunLight() : light;
  };

  stage.loop((_dt, t) => {
    if (kind === 'DirectionalLight') {
      light.direction = aim(t * 0.8);
      light.intensity = intensity;
      light.color = Color.fromCssColorString(colour);
    }
  });
  drift(stage, widget, 0.05);
  if (stage.preview) stage.every(5000, (i) => use(kinds[i % 2]!));

  if (stage.bar) {
    select(stage.bar, 'scene.light', kinds, kind, use);
    slider(stage.bar, 'intensity', [0.5, 8, 0.5], intensity, (v) => (intensity = v));
    select(stage.bar, 'colour', ['#ffe2b0', '#9fd0ff', '#ff8aa8'] as const, '#ffe2b0', (v) => (colour = v));
  }
  return () => stage.dispose();
};

export default mount;
