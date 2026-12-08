// A small offset on each progress callback staggers a row of dots
import { CanvasSpace, Num, Pt, Shaping, Tempo } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'All dots follow the same beat; dot i starts i x offset ms later. Set the offset to 0 and they move together.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();
  const tempo = new Tempo(75);
  space.add(tempo);
  const N = stage.preview ? 9 : 13;
  const lift = new Array<number>(N).fill(0);
  let offset = 90;

  // registering again under the same name replaces the earlier callback
  const register = (): void => {
    for (let i = 0; i < N; i++) {
      // a negative offset fires later, a positive one sooner
      tempo.every(2).progress((_count, t) => void (lift[i] = Shaping.cubicInOut(Num.cycle(t))), -i * offset, `dot${i}`);
    }
  };
  register();

  space.add(() => {
    const gap = space.width / (N + 1);
    for (let i = 0; i < N; i++) {
      const p = new Pt(gap * (i + 1), space.height * 0.7 - lift[i]! * space.height * 0.4);
      form.strokeOnly('rgba(255,255,255,0.12)', 1).line([new Pt(p.x, space.height * 0.7), p]);
      form.fillOnly(`hsl(${180 + i * 14},80%,${55 + lift[i]! * 15}%)`).point(p, 7 + lift[i]! * 4, 'circle');
    }
    stage.info(`tempo.every( 2 ).progress( fn, -i * ${offset}, 'dot' + i )`);
  });

  space.play();
  stage.slider('offset (ms)', { min: 0, max: 200, step: 5, value: offset, onInput: (v) => ((offset = v), register()) });
  stage.say('tempo.every( 2 ).progress( fn, offsetMs )');
  return stage.dispose;
};

export default mount;
