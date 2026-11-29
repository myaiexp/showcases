// param.update twice with the same value: only { force: true } emits an event
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 200, hint: 'Both buttons set the Param to 7' });
  const { vg } = stage;

  const param = vg.Param.value(7);
  let events = 0;
  const onValue = (): void => {
    events += 1;
    paint();
  };
  param.addEventListener('value', onValue);
  stage.onDispose(() => param.removeEventListener('value', onValue));

  const panel = document.createElement('div');
  panel.style.cssText = 'display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:center';
  const button = (label: string, run: () => void): HTMLButtonElement => {
    const b = document.createElement('button');
    b.textContent = label;
    b.addEventListener('click', run);
    return b;
  };
  const plain = (): void => void param.update(7);
  const forced = (): void => void param.update(7, { force: true });
  panel.append(button('update(7)', plain), button('update(7, { force: true })', forced));
  stage.show(panel);

  const readout = stage.readout();
  function paint(): void {
    readout.textContent = `param.value = ${param.value}\n"value" events received: ${events}`;
  }
  paint();

  if (stage.preview) {
    let n = 0;
    stage.every(700, () => (n++ % 2 === 0 ? plain() : forced()));
  }
  return stage.dispose;
};

export default mount;
