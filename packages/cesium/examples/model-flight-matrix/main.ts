// An airliner steered by its modelMatrix
import { Cartesian3, CesiumWidget, HeadingPitchRoll, JulianDate, Math as CesiumMath, Transforms } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';
import { airplane } from '../../shared/models.ts';
import { addModel } from '../../shared/b-model.ts';
import { lookAt } from '../../shared/b-view.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits }));
  // Fix the clock at noon so models are sunlit whatever time it really is.
  widget.clock.currentTime = JulianDate.fromIso8601('2026-06-21T12:00:00Z');
  lookAt(widget, { lon: 8.5, lat: 47, height: 3000, range: 700, pitch: -20, heading: 90 });

  const model = await addModel(stage, widget.scene, { url: airplane(), scale: 2 });
  if (!model) return () => stage.dispose();

  // A flat circle: the heading is the direction of travel (clockwise from east), roll banks into the turn.
  let bank = 35;
  const radius = 160;
  stage.loop((_dt, t) => {
    const a = t * 0.7;
    const position = Cartesian3.fromDegrees(8.5 + (radius * Math.cos(a)) / 76000, 47 + (radius * Math.sin(a)) / 111000, 3000);
    const hpr = new HeadingPitchRoll(-(a + Math.PI / 2), 0, CesiumMath.toRadians(-bank));
    // headingPitchRollToFixedFrame puts the model at `position`, nose along its heading, on the local east-north-up frame.
    Transforms.headingPitchRollToFixedFrame(position, hpr, undefined, undefined, model.modelMatrix);
  });

  if (stage.bar) slider(stage.bar, 'Bank (degrees)', [0, 70, 5], bank, (v) => (bank = v));
  return () => stage.dispose();
};

export default mount;
