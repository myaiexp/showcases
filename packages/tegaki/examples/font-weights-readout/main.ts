// bundleWeights / matchFontWeight / bundleForWeight, on a one-face bundle and a two-face one
import { bundleForWeight, bundleWeights, createBundle, matchFontWeight, TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// A second face for Caveat, made from the bundle's own parts: the same strokes standing in for a bold.
const twoFaces = createBundle({
  family: 'Caveat Two Faces',
  fontUrl: caveat.fontUrl,
  glyphData: caveat.glyphData,
  unitsPerEm: caveat.unitsPerEm,
  ascender: caveat.ascender,
  descender: caveat.descender,
  faces: [{ weight: 700, fontUrl: caveat.fontUrl, glyphData: caveat.glyphData }],
});

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'bundleForWeight(bundle, w) is the bundle as it draws at weight w.' });
  const container = stage.pane();
  container.style.fontSize = stage.preview ? '44px' : '90px';
  stage.own(new TegakiEngine(container, { text: 'Two faces', font: twoFaces, time: { mode: 'uncontrolled', loop: true } }));

  const show = (weight: number): void => {
    container.style.fontWeight = String(weight);
    const weights = bundleWeights(twoFaces);
    const matched = matchFontWeight(weights, weight);
    stage.say(`font-weight ${weight} -> face ${matched}`);
    stage.info(
      [
        `bundleWeights(caveat)         = [${bundleWeights(caveat).join(', ')}]`,
        `bundleWeights(twoFaces)       = [${weights.join(', ')}]`,
        `matchFontWeight(weights, ${weight}) = ${matched}`,
        `bundleForWeight(twoFaces, ${weight}).weight = ${bundleForWeight(twoFaces, weight).weight ?? 400}`,
        `bundleForWeight(caveat, ${weight}) === caveat  ${bundleForWeight(caveat, weight) === caveat}`,
      ].join('\n'),
    );
  };
  const slider = stage.slider('wanted weight', { min: 100, max: 900, step: 100, value: 400, onInput: show });
  show(400);
  const weights = [400, 600, 700, 300];
  stage.every(2200, (i) => {
    const w = weights[i % weights.length]!;
    slider?.set(w);
    show(w);
  });
  return stage.dispose;
};

export default mount;
