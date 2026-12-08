// every bundle under tegaki/fonts, one engine each, in a grid
import { TegakiEngine, type TegakiBundle } from 'tegaki/core';
import amiri from 'tegaki/fonts/amiri';
import atma from 'tegaki/fonts/atma';
import caveat from 'tegaki/fonts/caveat';
import emsAllure from 'tegaki/fonts/ems-allure';
import hersheyScript from 'tegaki/fonts/hershey-script';
import italianno from 'tegaki/fonts/italianno';
import kleeOne from 'tegaki/fonts/klee-one';
import lxgwWenkai from 'tegaki/fonts/lxgw-wenkai';
import nanumPenScript from 'tegaki/fonts/nanum-pen-script';
import parisienne from 'tegaki/fonts/parisienne';
import suezOne from 'tegaki/fonts/suez-one';
import tangerine from 'tegaki/fonts/tangerine';
import tillana from 'tegaki/fonts/tillana';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const BUNDLES: { name: string; bundle: TegakiBundle; text: string; heavy?: boolean }[] = [
  { name: 'caveat', bundle: caveat, text: 'Caveat' },
  { name: 'italianno', bundle: italianno, text: 'Italianno' },
  { name: 'parisienne', bundle: parisienne, text: 'Parisienne' },
  { name: 'tangerine', bundle: tangerine, text: 'Tangerine' },
  { name: 'hershey-script', bundle: hersheyScript, text: 'Hershey' },
  { name: 'ems-allure', bundle: emsAllure, text: 'Allure' },
  { name: 'amiri', bundle: amiri, text: 'مرحبا' },
  { name: 'suez-one', bundle: suezOne, text: 'שלום' },
  { name: 'tillana', bundle: tillana, text: 'नमस्ते' },
  { name: 'atma', bundle: atma, text: 'হ্যালো' },
  { name: 'klee-one', bundle: kleeOne, text: 'こんにちは', heavy: true },
  { name: 'nanum-pen-script', bundle: nanumPenScript, text: '손글씨', heavy: true },
  { name: 'lxgw-wenkai', bundle: lxgwWenkai, text: '你好', heavy: true },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420 });
  const holder = stage.pane();
  holder.style.padding = stage.preview ? '2px' : '10px';
  holder.style.fontSize = stage.preview ? '17px' : '34px';
  const grid = document.createElement('div');
  grid.style.cssText = `display:grid;grid-template-columns:repeat(${stage.preview ? 4 : 5},1fr);gap:${stage.preview ? 2 : 8}px`;
  holder.append(grid);

  // The three CJK bundles are several MB each: a card shows the other ten, the full view all thirteen.
  BUNDLES.filter((b) => !stage.preview || !b.heavy).forEach(({ name, bundle, text }, i) => {
    const cell = document.createElement('div');
    cell.style.cssText = 'min-width:0;overflow:hidden';
    const tag = document.createElement('div');
    tag.textContent = name;
    tag.style.cssText = `font:${stage.preview ? 7 : 10}px ui-monospace,monospace;color:#8a8f9c`;
    const writing = document.createElement('div');
    cell.append(tag, writing);
    grid.append(cell);
    stage.own(
      new TegakiEngine(writing, {
        text,
        font: bundle,
        time: { mode: 'uncontrolled', loop: true, delay: i * 0.12, loopGap: 1 },
      }),
    );
  });

  stage.say(stage.preview ? 'tegaki/fonts/*: ten of the thirteen bundles' : 'import bundle from "tegaki/fonts/<name>": thirteen of them');
  return stage.dispose;
};

export default mount;
