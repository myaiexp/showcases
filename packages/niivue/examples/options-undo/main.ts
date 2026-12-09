// Undo for Options: record changes with watchOptsChanges, undo by writing the old value back
import { Niivue, type NVConfigOptions, SHOW_RENDER } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Change a few options, then press Undo to step back through them.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  // Cards leave out the 3D tile, the slow part of a multiplanar draw.
  const nv = stage.own(
    new Niivue({
      ...stage.options,
      multiplanarShowRender: stage.preview ? SHOW_RENDER.NEVER : SHOW_RENDER.AUTO,
    }),
  );
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ ...brain }]);

  type Change = { name: keyof NVConfigOptions; old: unknown };
  const history: Change[] = [];
  const watch = (): void =>
    nv.watchOptsChanges((name, _value, old) => {
      history.push({ name, old });
      stage.say(`${history.length} change${history.length === 1 ? '' : 's'} recorded; last: ${String(name)}`);
    });
  watch();

  const undo = (): void => {
    const last = history.pop();
    if (!last) return;
    // Pause the watcher so the undo itself is not recorded as a change.
    nv.unwatchOptsChanges();
    (nv.opts as Record<string, unknown>)[last.name] = last.old;
    nv.drawScene();
    watch();
    stage.say(`undid ${String(last.name)}; ${history.length} left`);
  };

  const set = (name: 'crosshairWidth' | 'isColorbar' | 'isRuler', value: number | boolean): void => {
    (nv.opts as Record<string, unknown>)[name] = value;
    nv.drawScene();
  };
  stage.slider('crosshairWidth', { min: 1, max: 8, step: 1, value: 1, onInput: (v) => set('crosshairWidth', v) });
  stage.toggle('isColorbar', { checked: false, onChange: (v) => set('isColorbar', v) });
  stage.toggle('isRuler', { checked: false, onChange: (v) => set('isRuler', v) });
  stage.button('Undo', { onClick: undo });

  // Cards make three changes, then undo them one by one.
  stage.every(900, (i) => {
    if (!stage.preview) return;
    const step = i % 6;
    if (step === 0) set('crosshairWidth', 5);
    else if (step === 1) set('isColorbar', true);
    else if (step === 2) set('isRuler', true);
    else undo();
  });

  return stage.dispose;
};

export default mount;
