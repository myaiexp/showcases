// Measure an Angle: two drags make two lines, angleCompleted reports the angle between them
import { DRAG_MODE, Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag the first line, release, then move and click for the second line.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.AXIAL }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ url: MNI152 }]);

  nv.setMouseEventConfig({ leftButton: { primary: DRAG_MODE.angle }, rightButton: DRAG_MODE.contrast, centerButton: DRAG_MODE.pan });
  nv.addEventListener('angleCompleted', (e) => stage.say(`Angle: ${e.detail.angle.toFixed(1)} degrees.`), { signal: stage.signal });
  stage.button('Clear angles', { onClick: () => nv.clearAngles() });

  if (stage.preview) {
    const send = (type: string, x: number, y: number): void => {
      const r = stage.canvas.getBoundingClientRect();
      stage.canvas.dispatchEvent(new MouseEvent(type, { clientX: r.left + x * r.width, clientY: r.top + y * r.height, button: 0, bubbles: true }));
    };
    // First line from (0.35, 0.65) to the vertex (0.5, 0.35); second line from the vertex to a moving end.
    stage.every(250, (i) => {
      const n = i % 10;
      if (n === 0) {
        nv.clearAngles();
        send('mousedown', 0.35, 0.65);
      } else if (n === 1) send('mousemove', 0.42, 0.5);
      else if (n === 2) send('mousemove', 0.5, 0.35);
      else if (n === 3) send('mouseup', 0.5, 0.35);
      else if (n === 4) send('mousemove', 0.58, 0.4);
      else if (n === 5) send('mousemove', 0.68, 0.45);
      else if (n === 6) {
        send('mousedown', 0.68, 0.45);
        send('mouseup', 0.68, 0.45);
      }
    });
  }

  stage.say('Two lines sharing a vertex: the angle between them is measured in degrees.');
  return stage.dispose;
};

export default mount;
