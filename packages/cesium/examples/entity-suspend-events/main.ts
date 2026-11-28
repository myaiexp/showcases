// EntityCollection.suspendEvents batches many adds into one collectionChanged
import { Cartesian3, CesiumWidget, Color } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { button, readout } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits, shouldAnimate: true }));
  const entities = widget.entities;
  let events = 0;
  entities.collectionChanged.addEventListener(() => events++);
  widget.camera.setView({ destination: Cartesian3.fromDegrees(10, 30, stage.preview ? 2.2e7 : 1.8e7) });

  const out = stage.bar ? readout(stage.box) : null;
  const show = (label: string): void => {
    if (out) out.textContent = `${label}\nentities: ${entities.values.length}   collectionChanged events so far: ${events}`;
  };
  const batch = (n: number, suspended: boolean): void => {
    const before = events;
    if (suspended) entities.suspendEvents();
    for (let i = 0; i < n; i++) {
      entities.add({
        position: Cartesian3.fromDegrees(Math.random() * 360 - 180, Math.random() * 140 - 70),
        point: { pixelSize: 5, color: Color.fromHsl(Math.random(), 0.9, 0.6) },
      });
    }
    // resumeEvents sends one event describing everything added meanwhile.
    if (suspended) entities.resumeEvents();
    show(`added ${n} ${suspended ? 'between suspendEvents and resumeEvents' : 'one by one'}: ${events - before} event(s)`);
  };
  // Cards alternate the two ways and clear the globe now and then.
  stage.every(1500, (i) => {
    if (i % 4 === 0) entities.removeAll();
    else batch(60, i % 2 === 0);
  });
  if (stage.bar) {
    button(stage.bar, 'Add 200, one event each', () => batch(200, false));
    button(stage.bar, 'Add 200, suspended', () => batch(200, true));
    button(stage.bar, 'Clear', () => {
      entities.removeAll();
      show('cleared');
    });
    show('press a button');
  }
  return () => stage.dispose();
};

export default mount;
