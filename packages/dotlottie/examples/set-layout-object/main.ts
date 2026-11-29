// setLayout({ ...dotLottie.layout, ... }) and what dotLottie.layout reports
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { lottieJson } from '../../shared/assets.ts';
import { button, caption, codeBlock } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 280, width: 520 });
  const data = await lottieJson('dancing-star');
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data, loop: true, autoplay: true }));
  const label = caption(stage, 'layout (default)');
  const json = codeBlock(stage, '');

  const show = (): void => {
    const text = JSON.stringify(dotLottie.layout);
    label.textContent = `${dotLottie.layout?.fit ?? 'default'} · [${dotLottie.layout?.align?.join(', ') ?? '0.5, 0.5'}]`;
    if (json) json.textContent = `dotLottie.layout\n${text ?? 'undefined'}`;
  };
  const step = (patch: object): void => {
    dotLottie.setLayout({ ...dotLottie.layout, ...patch });
    show();
  };
  button(stage, "fit: 'cover'", () => step({ fit: 'cover' }));
  button(stage, "fit: 'contain'", () => step({ fit: 'contain' }));
  button(stage, 'align: [0, 1]', () => step({ align: [0, 1] }));
  button(stage, 'align: [0.5, 0.5]', () => step({ align: [0.5, 0.5] }));
  show();

  if (stage.preview) {
    const steps: object[] = [{ fit: 'cover' }, { align: [0, 1] }, { fit: 'contain' }, { align: [0.5, 0.5] }];
    let n = 0;
    stage.repeat(async () => {
      await stage.wait(1600);
      step(steps[n++ % steps.length]!);
    }, 0);
  }
  return stage.dispose;
};

export default mount;
