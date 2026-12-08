// flow.digits is read when a digit is created: assigning it later does nothing, rebuilding works
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    hint: 'Both flows begin without digits. Press "Rebuild left" to replace the left element with one created with digits.',
  });
  const box = document.createElement('div');
  box.className = 'cols';
  box.style.fontSize = stage.preview ? '44px' : '72px';
  stage.root.append(box);

  const leftCol = document.createElement('div');
  leftCol.className = 'col';
  const leftTag = document.createElement('code');
  leftTag.textContent = 'digits set later';
  const rightCol = document.createElement('div');
  rightCol.className = 'col';
  const rightTag = document.createElement('code');
  rightTag.textContent = 'rebuilt';
  box.append(leftCol, rightCol);

  let seconds = 56;

  // Left: created and updated once with no digits, then digits assigned after creation.
  let late = document.createElement('number-flow');
  late.format = { minimumIntegerDigits: 2 };
  late.trend = 1;
  leftCol.append(late, leftTag);
  late.update(seconds);
  late.digits = { 1: { max: 5 } }; // too late: the digits already exist

  // Right: a fresh element whose digits are set before its first update().
  let fresh = document.createElement('number-flow');
  fresh.format = { minimumIntegerDigits: 2 };
  fresh.trend = 1;
  fresh.digits = { 1: { max: 5 } };
  rightCol.append(fresh, rightTag);
  fresh.update(seconds);

  stage.every(1300, () => {
    seconds = (seconds + 1) % 60;
    late.update(seconds);
    fresh.update(seconds);
    stage.info(
      `left.digits = ${JSON.stringify(late.digits)} (ignored by the digits already built)\nright.digits = ${JSON.stringify(fresh.digits)}`,
    );
  });

  stage.button('Rebuild left', {
    onClick: () => {
      const rebuilt = document.createElement('number-flow');
      rebuilt.format = { minimumIntegerDigits: 2 };
      rebuilt.trend = 1;
      rebuilt.digits = { 1: { max: 5 } };
      late.replaceWith(rebuilt);
      late = rebuilt;
      late.update(seconds);
      leftTag.textContent = 'rebuilt';
    },
  });

  stage.say('Watch 59 to 00: the late assignment still spins through 6 to 9');
  return stage.dispose;
};

export default mount;
