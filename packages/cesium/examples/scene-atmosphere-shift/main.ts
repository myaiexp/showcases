// Hue, saturation and brightness shifts on the atmosphere
import { Cartesian3, CesiumWidget, HeadingPitchRange, JulianDate, Math as CesiumMath } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { slider, toggle } from '../../shared/controls.ts';
import { drift } from '../../shared/b-view.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits, shouldAnimate: false }));
  widget.clock.currentTime = JulianDate.fromIso8601('2026-06-21T21:00:00Z');
  const { globe } = widget.scene;
  const skyAtmosphere = widget.scene.skyAtmosphere!;
  globe.enableLighting = true;
  widget.camera.lookAt(Cartesian3.ZERO, new HeadingPitchRange(CesiumMath.toRadians(250), CesiumMath.toRadians(10), 2.6e7));

  // Shifts are relative: hue in turns (-1..1), saturation and brightness added to the default 0.
  const apply = (hue: number, sat: number, bri: number): void => {
    skyAtmosphere.hueShift = globe.atmosphereHueShift = hue;
    skyAtmosphere.saturationShift = globe.atmosphereSaturationShift = sat;
    skyAtmosphere.brightnessShift = globe.atmosphereBrightnessShift = bri;
  };
  let auto = true;
  stage.loop((_dt, t) => {
    if (auto) apply(Math.sin(t * 0.5) * 0.5, 0.2 * Math.sin(t * 0.9), 0.1 * Math.sin(t * 0.7));
  });
  drift(stage, widget, 0.05);

  if (stage.bar) {
    const state = { hue: 0, sat: 0, bri: 0 };
    const manual = (): void => apply(state.hue, state.sat, state.bri);
    toggle(stage.bar, 'Auto cycle', true, (v) => (auto = v));
    slider(stage.bar, 'hueShift', [-1, 1, 0.05], 0, (v) => {
      auto = false;
      state.hue = v;
      manual();
    });
    slider(stage.bar, 'saturationShift', [-1, 1, 0.05], 0, (v) => {
      auto = false;
      state.sat = v;
      manual();
    });
    slider(stage.bar, 'brightnessShift', [-1, 1, 0.05], 0, (v) => {
      auto = false;
      state.bri = v;
      manual();
    });
    toggle(stage.bar, 'showGroundAtmosphere', true, (v) => (globe.showGroundAtmosphere = v));
  }
  return () => stage.dispose();
};

export default mount;
