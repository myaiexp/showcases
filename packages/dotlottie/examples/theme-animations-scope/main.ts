// One packed theme, two animations; the ring rule names only animation "two"
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { caption, codeBlock } from '../../shared/controls.ts';
import { slotsLab } from '../../shared/slots-lab.ts';
import { createStage } from '../../shared/stage.ts';
import { zipDotLottie } from '../../shared/zip.ts';

const lab = JSON.stringify(slotsLab({ spin: false }));
const theme = {
  rules: [
    { id: 'accent', type: 'Color', value: [0, 0.5, 1] }, // no `animations`: applies to every animation
    { id: 'ring', type: 'Color', animations: ['two'], value: [1, 1, 1] }, // only animation "two"
  ],
};
const archive = (): ArrayBuffer =>
  zipDotLottie({
    'manifest.json': { version: '2', animations: [{ id: 'one' }, { id: 'two' }], themes: [{ id: 'cool' }] },
    'a/one.json': lab,
    'a/two.json': lab,
    't/cool.json': theme,
  });

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { canvases: 2, height: 280, hint: 'Both players call setTheme("cool"). Only animation "two" is named by the white-ring rule.' });
  caption(stage, 'animation one  |  animation two');
  ['one', 'two'].forEach((animationId, i) => {
    const dotLottie = stage.own(new DotLottie({ canvas: stage.canvases[i]!, data: archive(), animationId, autoplay: true, loop: true }));
    dotLottie.addEventListener('load', () => dotLottie.setTheme('cool'));
  });
  codeBlock(stage, `// t/cool.json\n${JSON.stringify(theme, null, 1)}`);
  return stage.dispose;
};

export default mount;
