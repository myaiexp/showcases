// A flow appended after the group exists joins it through number-flow-connect
import 'number-flow';
import 'number-flow/group';
import { CONNECT_EVENT } from 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Add a pill: it connects, the group learns of it, and the update slides every pill together.' });
  const group = document.createElement('number-flow-group');
  group.className = 'pills';
  group.style.fontSize = stage.preview ? '22px' : '38px';
  stage.root.append(group);

  const log: string[] = [];
  // The element dispatches this when it connects; it bubbles up to the group.
  group.addEventListener(CONNECT_EVENT, (e) => {
    log.push(`${CONNECT_EVENT} from pill ${(e.target as HTMLElement).dataset.n}`);
    stage.info(log.slice(-8).join('\n'));
  }, { signal: stage.signal });

  let serial = 0;
  const pills: HTMLElementTagNameMap['number-flow'][] = [];
  const values = () => 10 ** (1 + Math.floor(Math.random() * 4)) + Math.floor(Math.random() * 90);

  const add = () => {
    if (pills.length >= 4) return;
    const pill = document.createElement('number-flow');
    pill.className = 'pill';
    pill.dataset.n = String(++serial);
    pill.format = { useGrouping: false };
    group.append(pill); // connects here
    pill.update(values());
    pills.push(pill);
    for (const other of pills.slice(0, -1)) other.update(values());
  };
  const removeLast = () => {
    if (pills.length <= 1) return;
    pills.pop()!.remove();
    for (const other of pills) other.update(values());
  };

  add();
  if (stage.preview) {
    stage.play(async () => {
      for (;;) {
        await stage.wait(1500);
        add();
        await stage.wait(1500);
        add();
        await stage.wait(1500);
        removeLast();
        await stage.wait(1500);
        removeLast();
      }
    });
  } else {
    stage.every(2600, () => pills.length > 0 && pills[0]!.update(values()));
  }
  stage.button('Add pill', { onClick: add });
  stage.button('Remove last', { onClick: removeLast });

  stage.say('Pills join and leave the group');
  return stage.dispose;
};

export default mount;
