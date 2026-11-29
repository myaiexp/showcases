// A .lottie assembled in the page: one animation, three themes in t/
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { button, caption, codeBlock } from '../../shared/controls.ts';
import { rgb } from '../../shared/lottie.ts';
import { slotsLab } from '../../shared/slots-lab.ts';
import { createStage } from '../../shared/stage.ts';
import { zipDotLottie } from '../../shared/zip.ts';

const themes = {
  ember: { rules: [{ id: 'accent', type: 'Color', value: rgb('#ff5d2a') }, { id: 'ring', type: 'Color', value: rgb('#ffd166') }, { id: 'blobFill', type: 'Color', value: rgb('#9b2226') }] },
  glacier: { rules: [{ id: 'accent', type: 'Color', value: rgb('#e0fbfc') }, { id: 'ring', type: 'Color', value: rgb('#98c1d9') }, { id: 'blobFill', type: 'Color', value: rgb('#3d5a80') }] },
  moss: { rules: [{ id: 'accent', type: 'Color', value: rgb('#d9ed92') }, { id: 'ring', type: 'Color', value: rgb('#76c893') }, { id: 'blobFill', type: 'Color', value: rgb('#1a759f') }] },
};
const manifest = {
  version: '2',
  generator: 'dotLottie showcase',
  animations: [{ id: 'lab', themes: Object.keys(themes) }],
  themes: Object.keys(themes).map((id) => ({ id })),
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360, hint: 'manifest.json lists the themes; each one is a file under t/. Nothing was fetched: the archive was zipped in this page.' });
  const data = zipDotLottie({
    'manifest.json': manifest,
    'a/lab.json': slotsLab(),
    ...Object.fromEntries(Object.entries(themes).map(([id, theme]) => [`t/${id}.json`, theme])),
  });
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data, themeId: 'ember', autoplay: true, loop: true }));
  const label = caption(stage, 'themeId: ember');
  const pick = (id: string): void => {
    dotLottie.setTheme(id);
    label.textContent = `activeThemeId: ${dotLottie.activeThemeId}`;
  };
  for (const id of Object.keys(themes)) button(stage, id, () => pick(id));
  codeBlock(stage, `// manifest.json\n${JSON.stringify(manifest, null, 1)}\n\n// t/ember.json\n${JSON.stringify(themes.ember)}`);

  if (stage.preview) {
    const ids = Object.keys(themes);
    let n = 1;
    dotLottie.addEventListener('load', () => stage.repeat(async () => {
      await stage.wait(1500);
      pick(ids[n++ % ids.length]!);
    }, 0));
  }
  return stage.dispose;
};

export default mount;
