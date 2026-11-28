// SampledPositionProperty.setInterpolationOptions: the same five samples
import { Cartesian3, CesiumWidget, ClockRange, Color, HermitePolynomialApproximation, JulianDate, LagrangePolynomialApproximation, LinearApproximation, SampledPositionProperty } from 'cesium';
import type { InterpolationAlgorithm } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits, shouldAnimate: true }));
  const start = JulianDate.fromIso8601('2026-06-21T00:00:00Z');
  const stop = JulianDate.addSeconds(start, 40, new JulianDate());
  Object.assign(widget.clock, { startTime: start.clone(), stopTime: stop.clone(), currentTime: start.clone(), clockRange: ClockRange.LOOP_STOP, multiplier: 1 });

  const lons = [0, 4, 8, 12, 16];
  const lats = [46, 50, 46, 50, 46];
  const make = (algorithm: InterpolationAlgorithm, degree: number, color: Color, dy: number): void => {
    const position = new SampledPositionProperty();
    lons.forEach((lon, i) => position.addSample(JulianDate.addSeconds(start, i * 10, new JulianDate()), Cartesian3.fromDegrees(lon, lats[i]! + dy, 100000)));
    // Linear joins samples with straight lines; Lagrange and Hermite fit smooth polynomials through them.
    position.setInterpolationOptions({ interpolationAlgorithm: algorithm, interpolationDegree: degree });
    widget.entities.add({
      position,
      point: { pixelSize: 12, color },
      path: { leadTime: 40, trailTime: 40, width: 3, material: color, resolution: 0.5 },
    });
  };
  make(LinearApproximation, 1, Color.CYAN, 0);
  make(LagrangePolynomialApproximation, 4, Color.ORANGE, 1.2);
  make(HermitePolynomialApproximation, 2, Color.LIME, 2.4);
  widget.camera.setView({ destination: Cartesian3.fromDegrees(8, 40, stage.preview ? 1.6e6 : 1.3e6), orientation: { heading: 0, pitch: -1.1, roll: 0 } });
  return () => stage.dispose();
};

export default mount;
