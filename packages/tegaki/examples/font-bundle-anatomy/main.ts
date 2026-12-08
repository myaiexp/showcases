// the fields of a TegakiBundle, read off the bundle that is writing
import { TegakiEngine, type TegakiBundle } from 'tegaki/core';
import amiri from 'tegaki/fonts/amiri';
import atma from 'tegaki/fonts/atma';
import caveat from 'tegaki/fonts/caveat';
import emsAllure from 'tegaki/fonts/ems-allure';
import hersheyScript from 'tegaki/fonts/hershey-script';
import italianno from 'tegaki/fonts/italianno';
import parisienne from 'tegaki/fonts/parisienne';
import suezOne from 'tegaki/fonts/suez-one';
import tangerine from 'tegaki/fonts/tangerine';
import tillana from 'tegaki/fonts/tillana';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// The heavy CJK bundles are left to the grid example.
const BUNDLES: { name: string; bundle: TegakiBundle; text: string }[] = [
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
];

function describe(b: TegakiBundle): string {
  return [
    `family          ${b.family}`,
    `fullFamily      ${b.fullFamily ?? '(none: the family is the whole font)'}`,
    `lineCap         ${b.lineCap}`,
    `metrics         unitsPerEm ${b.unitsPerEm}, ascender ${b.ascender}, descender ${b.descender}`,
    `glyphData       ${Object.keys(b.glyphData).length} characters`,
    `glyphDataById   ${b.glyphDataById ? `${Object.keys(b.glyphDataById).length} shaper ids` : '(none)'}`,
    `features        ${b.features?.join(' ') ?? '(none)'}`,
  ].join('\n');
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const container = stage.pane();
  container.style.fontSize = stage.preview ? '44px' : '90px';
  const engine = stage.own(
    new TegakiEngine(container, { text: BUNDLES[0]!.text, font: BUNDLES[0]!.bundle, time: { mode: 'uncontrolled', loop: true } }),
  );

  const use = (i: number): void => {
    const { name, bundle, text } = BUNDLES[i]!;
    engine.update({ font: bundle, text });
    engine.restart();
    stage.say(`bundle ${name}: ${Object.keys(bundle.glyphData).length} characters, ${bundle.features?.length ?? 0} features`);
    stage.info(describe(bundle));
  };
  const picker = stage.select('bundle', { options: BUNDLES.map((b, i) => ({ value: i, label: b.name })), value: 0, onChange: use });
  use(0);
  stage.every(3500, (i) => {
    picker?.set((i + 1) % BUNDLES.length);
    use((i + 1) % BUNDLES.length);
  });
  return stage.dispose;
};

export default mount;
