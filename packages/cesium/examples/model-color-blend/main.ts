// Model.color with the three ColorBlendModes
import { Cartesian3, CesiumWidget, Color, ColorBlendMode, JulianDate, Matrix4, Transforms } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { select, slider } from '../../shared/controls.ts';
import { airplane } from '../../shared/models.ts';
import { addModel } from '../../shared/b-model.ts';
import { drift, lookAt, slateGlobe } from '../../shared/b-view.ts';

const modes = { HIGHLIGHT: ColorBlendMode.HIGHLIGHT, REPLACE: ColorBlendMode.REPLACE, MIX: ColorBlendMode.MIX } as const;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits }));
  // Fix the clock at noon so models are sunlit whatever time it really is.
  widget.clock.currentTime = JulianDate.fromIso8601('2026-06-21T12:00:00Z');
  slateGlobe(widget);
  lookAt(widget, { lon: 0, lat: 0, height: 100, range: 150, pitch: -25, heading: 0 });

  // One plane per blend mode, side by side (north-south), all tinted the same orange.
  const names = Object.keys(modes) as (keyof typeof modes)[];
  const models = await Promise.all(
    names.map((name, i) =>
      addModel(stage, widget.scene, {
        url: airplane(),
        modelMatrix: Transforms.eastNorthUpToFixedFrame(Cartesian3.fromDegrees(0, (i - 1) * 0.0004, 100), undefined, new Matrix4()),
        color: Color.ORANGE,
        colorBlendMode: modes[name],
        colorBlendAmount: 0.5,
      }),
    ),
  );
  if (models.some((m) => !m)) return () => stage.dispose();

  // Card: the tint colour cycles. Full view: choose the mode and amount (MIX uses colorBlendAmount).
  stage.loop((_dt, t) => models.forEach((m) => m && (m.color = Color.fromHsl((t * 0.1) % 1, 0.9, 0.55))));
  drift(stage, widget, 0.2);

  if (stage.bar) {
    select(stage.bar, 'Middle plane', Object.keys(modes) as (keyof typeof modes)[], 'REPLACE', (v) => (models[1]!.colorBlendMode = modes[v]));
    slider(stage.bar, 'colorBlendAmount', [0, 1, 0.05], 0.5, (v) => models.forEach((m) => m && (m.colorBlendAmount = v)));
  }
  return () => stage.dispose();
};

export default mount;
