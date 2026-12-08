// An Arabic locale breaks the digit parts; numberingSystem 'latn' is the workaround
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const VALUES = [1234.5, 87, 20450.75, 9.25, 560];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'formatToData runs parseInt on every digit character; parseInt("٣") is NaN.' });
  const box = document.createElement('div');
  box.className = 'cols';
  box.style.fontSize = stage.preview ? '26px' : '44px';
  stage.root.append(box);

  const raw = document.createElement('number-flow');
  raw.locales = 'ar-EG';
  raw.format = { minimumFractionDigits: 2 };
  const latn = document.createElement('number-flow');
  latn.locales = 'ar-EG';
  latn.format = { minimumFractionDigits: 2, numberingSystem: 'latn' };

  const left = document.createElement('div');
  left.className = 'col';
  const leftTag = document.createElement('code');
  leftTag.textContent = 'ar-EG';
  left.append(raw, leftTag);
  const right = document.createElement('div');
  right.className = 'col';
  const rightTag = document.createElement('code');
  rightTag.textContent = "numberingSystem: 'latn'";
  right.append(latn, rightTag);
  box.append(left, right);

  let index = 0;
  const show = () => {
    const value = VALUES[index]!;
    raw.update(value);
    latn.update(value);
    const arabic = new Intl.NumberFormat('ar-EG').format(value);
    stage.info(
      `Intl ar-EG prints: ${arabic}\nparseInt(first character) = ${parseInt(arabic[0]!)}\n` +
        `with numberingSystem 'latn': ${new Intl.NumberFormat('ar-EG', { numberingSystem: 'latn' }).format(value)}`,
    );
  };
  show();
  const next = () => {
    index = (index + 1) % VALUES.length;
    show();
  };
  stage.every(2200, next);
  stage.button('Next value', { onClick: next });

  stage.say('Arabic-Indic digits do not survive; latn digits do');
  return stage.dispose;
};

export default mount;
