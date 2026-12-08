// form.cls( name ) keeps shapes as separate svg elements instead of merging them
import { Create, Num, Pt, SVGSpace } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Consecutive shapes with the same style merge into one element. A class keeps each one apart, for CSS or scripting.' });
  const space = stage.own(new SVGSpace(stage.pane({ svg: true })).setup({ bgcolor: '#0e1220' }));
  const form = space.getForm();
  let separate = false;
  let count = 0;
  let pts: Pt[] = [];

  space.add({
    start: () => {
      Num.seed('svg-classes');
      pts = Array.from(Create.distributeRandom(space.innerBound, stage.preview ? 40 : 70));
    },
    animate: (time) => {
      if (!pts.length) return;
      if (separate) form.cls('dot');
      form.fillOnly('#4dabff');
      pts.forEach((p, i) => form.point(p.$add(Math.sin(time / 800 + i) * 6, Math.cos(time / 900 + i) * 6), 5, 'circle'));
      form.cls(false); // back to no class
      form.fillOnly(separate ? '#ffd166' : '#ff8f5a').font(12).text(new Pt(10, 20), separate ? "form.cls( 'dot' )" : 'no class: merged');
      count = space.element.querySelectorAll('*').length;
      stage.info(`${pts.length} circles in the svg: ${count} elements in the page\n${separate ? 'each circle is its own element with class "dot"' : 'circles with one style share an element'}`);
    },
  });

  space.play();
  stage.toggle('separate elements', { checked: separate, onChange: (v) => (separate = v) });
  // cards: flip between the two
  if (stage.preview) stage.every(2000, (i) => (separate = i % 2 === 0));
  stage.say('form.cls( "dot" ) ... form.cls( false )');
  return stage.dispose;
};

export default mount;
