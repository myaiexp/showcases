// Keyboard shortcuts: V and P pick a tool, Delete, Enter and Escape, Ctrl/Cmd+Z and Ctrl/Cmd+Shift+Z
import type paper from 'paper';
import type { Doc } from './doc.ts';
import { remove } from './ops.ts';

/** True while a text field has the focus: Paper's document-level key listener also hears its typing. */
function typing(): boolean {
  const el = document.activeElement as HTMLElement | null;
  return !!el && (/^(input|textarea|select)$/i.test(el.tagName) || el.isContentEditable);
}

/**
 * A Tool#onKeyDown handler. Paper listens on the document and hands keys to the first visible
 * view, so it only returns false (stops the browser's default) for keys it acted on.
 */
export function keyHandler(doc: Doc): (e: paper.KeyEvent) => boolean | void {
  return (e) => {
    if (typing()) return;
    const mod = e.modifiers.control || e.modifiers.command;
    if (mod && e.key === 'z') {
      if (e.modifiers.shift) doc.redo();
      else doc.undo();
      return false;
    }
    if (mod && e.key === 'y') {
      doc.redo();
      return false;
    }
    if (mod || e.modifiers.alt) return;
    switch (e.key) {
      case 'v':
        doc.setTool('select');
        return false;
      case 'p':
        doc.setTool('pen');
        return false;
      case 'delete':
      case 'backspace':
        remove(doc);
        return false;
      case 'enter':
        if (!doc.draft) return;
        doc.draft.finish();
        return false;
      case 'escape':
        if (doc.draft) doc.draft.cancel();
        else if (doc.pending || doc.items.length > 0) {
          doc.pending = null;
          doc.clear();
          doc.say('');
        } else return;
        return false;
    }
  };
}
