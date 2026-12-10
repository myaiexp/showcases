// bundledLanguagesInfo: every grammar's id, display name and aliases, searchable
import { bundledLanguagesInfo } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 460 });
  const list = stage.pane('ll-list');
  const rows = bundledLanguagesInfo.map((lang) => {
    const row = document.createElement('div');
    row.className = 'll-row';
    const name = document.createElement('b');
    name.textContent = lang.name;
    const id = document.createElement('code');
    id.textContent = [lang.id, ...(lang.aliases ?? [])].join(' · ');
    row.append(name, id);
    list.append(row);
    return [`${lang.name} ${lang.id} ${(lang.aliases ?? []).join(' ')}`.toLowerCase(), row] as const;
  });

  const filter = (q: string) => {
    const needle = q.trim().toLowerCase();
    let shown = 0;
    for (const [text, row] of rows) {
      row.hidden = !text.includes(needle);
      if (!row.hidden) shown++;
    }
    stage.say(`${shown} of ${bundledLanguagesInfo.length} languages; ${bundledLanguagesInfo.reduce((n, l) => n + (l.aliases?.length ?? 0), 0)} aliases in all`);
  };
  stage.text('Search', { value: '', onChange: filter });
  filter('');

  if (stage.preview) {
    // Cards type a few searches.
    const terms = ['script', 'sql', 'lisp', 'yml', 'shell', 'ml'];
    stage.every(1500, (i) => filter(terms[i % terms.length]!));
  }
  return stage.dispose;
};

export default mount;
