// Monaco for the Shiki gallery: one editor worker, set up once per window (the page never loads this, only a frame does)
import * as monaco from 'monaco-editor';
import EditorWorker from 'monaco-editor/editor/editor.worker.js?worker';

// Every example here uses languages Shiki highlights, so no language service (and no
// TypeScript, JSON, CSS or HTML worker) is needed: every label gets the editor worker.
self.MonacoEnvironment = {
  getWorker: () => new EditorWorker(),
};

export { monaco };
