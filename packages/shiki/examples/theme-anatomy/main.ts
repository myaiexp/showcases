// getTheme: a loaded theme as data, its rules listed with their colours
import { bundledThemesInfo, createHighlighter, type BundledTheme } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420 });
  const highlighter = stage.own(await createHighlighter({ themes: [], langs: [] }));
  const head = stage.pane('ta-head');
  const rules = stage.pane('ta-rules');

  const open = async (id: BundledTheme) => {
    await highlighter.loadTheme(id);
    if (stage.disposed) return;
    const theme = highlighter.getTheme(id);
    head.style.background = theme.bg;
    head.style.color = theme.fg;
    head.textContent = `${theme.displayName ?? theme.name} · ${theme.type} · bg ${theme.bg} · fg ${theme.fg} · ${Object.keys(theme.colors ?? {}).length} editor colours · ${theme.settings.length} rules`;
    rules.replaceChildren();
    rules.style.background = theme.bg;
    for (const rule of theme.settings) {
      if (!rule.scope || !rule.settings.foreground) continue;
      const row = document.createElement('div');
      row.style.color = rule.settings.foreground;
      if (rule.settings.fontStyle?.includes('italic')) row.style.fontStyle = 'italic';
      if (rule.settings.fontStyle?.includes('bold')) row.style.fontWeight = '700';
      row.textContent = `${rule.settings.foreground}  ${[rule.scope].flat().join(', ')}`;
      rules.append(row);
    }
  };

  const ids = bundledThemesInfo.map((t) => t.id as BundledTheme);
  stage.select<BundledTheme>('Theme', { options: bundledThemesInfo.map((t) => ({ value: t.id as BundledTheme, label: t.displayName })), value: 'nord', onChange: (id) => void open(id) });
  await open('nord');
  if (stage.preview) stage.every(2000, (i) => void open(ids[(i * 7 + 3) % ids.length]!));
  return stage.dispose;
};

export default mount;
