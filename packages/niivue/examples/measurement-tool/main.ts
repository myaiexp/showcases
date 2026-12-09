// Measure a Distance: left-drag in measurement mode, and measurementCompleted reports the length
import { DRAG_MODE, Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag across the brain to measure; the length stays on the image.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.AXIAL, showMeasureUnits: true }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ url: MNI152 }]);

  // Left button measures instead of moving the crosshair.
  nv.setMouseEventConfig({ leftButton: { primary: DRAG_MODE.measurement }, rightButton: DRAG_MODE.contrast, centerButton: DRAG_MODE.pan });
  nv.addEventListener('measurementCompleted', (e) => stage.say(`Measured ${e.detail.distance.toFixed(1)} mm.`), { signal: stage.signal });
  stage.button('Clear measurements', { onClick: () => nv.clearMeasurements() });

  if (stage.preview) {
    // The same mouse events a reader would produce, sent to the canvas from code.
    const send = (type: string, x: number, y: number): void => {
      const r = stage.canvas.getBoundingClientRect();
      stage.canvas.dispatchEvent(new MouseEvent(type, { clientX: r.left + x * r.width, clientY: r.top + y * r.height, button: 0, bubbles: true }));
    };
    const lines = [[0.3, 0.3, 0.7, 0.6], [0.3, 0.7, 0.7, 0.3], [0.25, 0.5, 0.75, 0.5]];
    stage.every(250, (i) => {
      const [x0, y0, x1, y1] = lines[Math.floor(i / 4) % lines.length]!;
      const step = i % 4;
      if (step === 0) {
        if (i % 12 === 0) nv.clearMeasurements();
        send('mousedown', x0!, y0!);
      } else if (step === 1) send('mousemove', (x0! + x1!) / 2, (y0! + y1!) / 2);
      else if (step === 2) send('mousemove', x1!, y1!);
      else send('mouseup', x1!, y1!);
    });
  }

  stage.say('Drag from one point to another; the distance in millimetres is drawn along the line.');
  return stage.dispose;
};

export default mount;
