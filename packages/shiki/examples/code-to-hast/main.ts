// codeToHast returns the tree before it becomes HTML: shown here as an outline beside the code
import { codeToHast, codeToHtml } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `.text-red { color: red; }
a:hover { text-decoration: underline; }`;

// The hast types, taken from what codeToHast returns.
type Root = Awaited<ReturnType<typeof codeToHast>>;
type Node = Root | Root['children'][number];

/** One outline row per node: tag, class and style, or the text. */
function outline(node: Node, depth: number, out: HTMLElement) {
  const row = document.createElement('div');
  row.style.paddingLeft = `${depth * 14}px`;
  if (node.type === 'text') {
    row.className = 'ch-text';
    row.textContent = JSON.stringify(node.value);
  } else if (node.type === 'element') {
    const { class: cls, style } = node.properties;
    row.textContent = `<${node.tagName}>${cls ? ` .${String(cls)}` : ''}${style ? `  ${String(style)}` : ''}`;
  } else if (node.type === 'root') {
    row.textContent = 'root';
  } else return;
  out.append(row);
  if ('children' in node) for (const child of node.children as Node[]) outline(child, depth + 1, out);
}

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 380 });
  const opts = { lang: 'css', theme: 'catppuccin-mocha' } as const;
  const hast = await codeToHast(code, opts);
  if (stage.disposed) return stage.dispose;

  stage.show(stage.pane(), await codeToHtml(code, opts));
  const tree = stage.pane('ch-tree');
  outline(hast, 0, tree);
  stage.say('root › pre › code › span.line › span (one per token) › text');

  if (stage.preview) {
    // Cards scroll the outline.
    let y = 0;
    stage.frame(() => {
      y = (y + 0.4) % Math.max(1, tree.scrollHeight - tree.clientHeight + 30);
      tree.scrollTop = y;
    });
  }
  return stage.dispose;
};

export default mount;
