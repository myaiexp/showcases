// two single-line pen fonts against Caveat, with the stroke counts from engine.strokes
import { TegakiEngine, type TegakiBundle } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import emsAllure from 'tegaki/fonts/ems-allure';
import hersheyScript from 'tegaki/fonts/hershey-script';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { direction: 'column' });
  const fontSize = stage.preview ? '30px' : '58px';
  const make = (label: string, font: TegakiBundle): TegakiEngine => {
    const container = stage.pane({ label });
    container.style.fontSize = fontSize;
    return stage.own(
      new TegakiEngine(container, { text: 'Pen plotter script', font, time: { mode: 'uncontrolled', loop: true } }),
    );
  };
  const engines = [make('hershey-script', hersheyScript), make('ems-allure', emsAllure), make('caveat (outline font)', caveat)];

  const counts = (): string => `strokes: hershey-script ${engines[0]!.strokes.length}, ems-allure ${engines[1]!.strokes.length}, caveat ${engines[2]!.strokes.length}`;
  stage.every(400, () => {
    stage.info(counts());
    if (stage.preview) stage.say(counts());
  });
  stage.say('single-line fonts: one pen line per letter');
  return stage.dispose;
};

export default mount;
