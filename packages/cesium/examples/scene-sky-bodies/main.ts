// Sun, moon, stars, bloom and background colour switched in turn
import { Cartesian3, CesiumWidget, Color, HeadingPitchRange, JulianDate, Math as CesiumMath } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { toggle } from '../../shared/controls.ts';
import { drift } from '../../shared/b-view.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits, shouldAnimate: true }));
  const { scene } = widget;
  const start = JulianDate.fromIso8601('2026-06-21T15:00:00Z');
  widget.clock.currentTime = start.clone();
  widget.clock.multiplier = 1800;
  // Look at the Earth's limb from the side, so the sun, moon and stars are in view.
  widget.camera.lookAt(Cartesian3.ZERO, new HeadingPitchRange(CesiumMath.toRadians(250), CesiumMath.toRadians(10), 2.4e7));

  const flags = { sun: true, moon: true, stars: true, bloom: true, atmosphere: true };
  const apply = (): void => {
    if (scene.sun) scene.sun.show = flags.sun;
    if (scene.moon) scene.moon.show = flags.moon;
    if (scene.skyBox) scene.skyBox.show = flags.stars;
    scene.sunBloom = flags.bloom;
    if (scene.skyAtmosphere) scene.skyAtmosphere.show = flags.atmosphere;
  };
  scene.backgroundColor = Color.fromCssColorString('#0b1026');
  apply();

  // Card: each element in turn drops out and comes back.
  const names = Object.keys(flags) as (keyof typeof flags)[];
  if (stage.preview) {
    stage.every(1500, (i) => {
      for (const n of names) flags[n] = true;
      flags[names[i % names.length]!] = false;
      apply();
    });
  }
  drift(stage, widget, 0.04);

  if (stage.bar) {
    toggle(stage.bar, 'sun', true, (v) => ((flags.sun = v), apply()));
    toggle(stage.bar, 'moon', true, (v) => ((flags.moon = v), apply()));
    toggle(stage.bar, 'skyBox (stars)', true, (v) => ((flags.stars = v), apply()));
    toggle(stage.bar, 'sunBloom', true, (v) => ((flags.bloom = v), apply()));
    toggle(stage.bar, 'skyAtmosphere', true, (v) => ((flags.atmosphere = v), apply()));
  }
  return () => stage.dispose();
};

export default mount;
