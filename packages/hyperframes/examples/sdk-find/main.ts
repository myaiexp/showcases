// SDK queries: getElements() as a table, find({ text }) outlining each match in the film
import { openComposition } from '@hyperframes/sdk';
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const QUERIES = ['day', 'every', 'NEW', 'a'] as const;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const comp = await openComposition(composition);
  stage.onDispose(() => comp.dispose());

  // Every element, in document order, with the fields an editor would show.
  const panel = stage.panel();
  if (panel) {
    panel.textContent = comp
      .getElements()
      .map((e) => `${e.scopedId.padEnd(12)} <${e.tag}> start ${e.start ?? '-'} text ${JSON.stringify(e.text)} tweens ${e.animationIds.length}`)
      .join('\n');
  }

  let outlined: string[] = [];
  const search = async (text: string): Promise<void> => {
    comp.batch(() => {
      for (const id of outlined) comp.setStyle(id, { outline: null, outlineOffset: null });
      // find() matches a substring of each element's own text and returns scoped ids.
      outlined = comp.find({ text });
      for (const id of outlined) comp.setStyle(id, { outline: '8px solid #22d3ee', outlineOffset: '12px' });
    });
    await stage.play(comp.serialize());
    stage.say(`find({ text: "${text}" }) → [${outlined.join(', ')}]`);
  };
  await search(QUERIES[0]);

  select(stage, 'find({ text })', QUERIES, (q) => void search(q));
  if (stage.preview) {
    let i = 0;
    stage.every(3000, () => void search(QUERIES[++i % QUERIES.length]!));
  }
  return stage.dispose;
};

export default mount;
