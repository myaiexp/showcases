// preprocess may push to options.decorations: a regex finds TODO / FIXME and decorates each hit
import { codeToHtml, type ShikiTransformer } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const samples = [
  `// TODO: validate input\nfunction save(x) {\n  // FIXME: not atomic\n  db.put(x)\n}`,
  `const n = 1 // TODO: rename\nlet m = 2\n// FIXME later, TODO now`,
];

// Decorations may only be added in or before preprocess; later hooks are ignored.
const flagNotes: ShikiTransformer = {
  name: 'flag-notes',
  preprocess(code, options) {
    options.decorations ||= [];
    for (const m of code.matchAll(/TODO|FIXME/g)) {
      options.decorations.push({
        start: m.index,
        end: m.index + m[0].length,
        properties: { class: m[0] === 'TODO' ? 'dp-todo' : 'dp-fixme' },
      });
    }
  },
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 280, hint: 'Edit the code: every TODO and FIXME is found again' });
  let source = samples[0]!;
  let area: HTMLTextAreaElement | null = null;
  if (!stage.preview) {
    area = document.createElement('textarea');
    area.className = 'dp-area';
    area.rows = 5;
    area.spellcheck = false;
    area.value = source;
    stage.root.append(area);
  }
  const view = stage.pane('dp-view');
  let ticket = 0;
  const paint = async () => {
    const mine = ++ticket;
    const html = await codeToHtml(source, { lang: 'js', theme: 'vitesse-dark', transformers: [flagNotes] });
    if (stage.disposed || mine !== ticket) return;
    stage.show(view, html);
    stage.say(`${view.querySelectorAll('.dp-todo, .dp-fixme').length} notes decorated by the preprocess hook.`);
  };
  area?.addEventListener('input', () => { source = area!.value; void paint(); }, { signal: stage.signal });
  void paint();
  if (stage.preview) {
    let k = 0;
    stage.every(1600, () => { source = samples[++k % samples.length]!; void paint(); });
  }
  return stage.dispose;
};

export default mount;
