// Bézier studio: a small vector editor with a pen, a select tool, shape stamps, booleans and SVG export
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { createDoc } from './doc.ts';
import { keyHandler } from './keys.ts';
import { createPen } from './pen.ts';
import { runCard } from './script.ts';
import { createSelect } from './select.ts';
import { seed } from './shapes.ts';
import { buildToolbar, type Toolbar } from './toolbar.ts';
import './style.css';

/** The workspace around the artboard: CSS only, so it never reaches the exported SVG. */
const WORKSPACE = '#1e2127';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { fill: true, background: WORKSPACE });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);

  const doc = createDoc(scope, stage.preview);
  seed(doc);
  const pen = createPen(doc);
  const select = createSelect(doc);
  doc.tools.pen = pen.tool;
  doc.tools.select = select;
  // Paper's key listener is page-wide, so cards never install one (the full view's guards are in keys.ts).
  if (!stage.preview) pen.tool.onKeyDown = select.onKeyDown = keyHandler(doc);
  doc.setTool('select');

  const toolbar: Toolbar | null = stage.preview ? null : buildToolbar(stage, doc, 'bezier-studio.svg');
  stage.onResize(({ width, height }) => {
    const free = toolbar ? toolbar.layout(width, height) : { x: 0, y: 0, w: width, h: height };
    doc.layout(width, height, free);
  });

  if (stage.preview) runCard(stage, doc);
  return stage.dispose;
};

export default mount;
