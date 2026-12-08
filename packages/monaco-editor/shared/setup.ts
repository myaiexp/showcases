// Monaco's web workers for Vite, and the gallery's dark theme, set once per window
import * as monaco from 'monaco-editor';
import EditorWorker from 'monaco-editor/editor/editor.worker.js?worker';
import CssWorker from 'monaco-editor/language/css/css.worker.js?worker';
import HtmlWorker from 'monaco-editor/language/html/html.worker.js?worker';
import JsonWorker from 'monaco-editor/language/json/json.worker.js?worker';
import TsWorker from 'monaco-editor/language/typescript/ts.worker.js?worker';

// docs/integrate-esm.md § Using Vite: implement getWorker (not getWorkerUrl) so Vite bundles
// each worker. The label picks the language service; everything else gets the editor worker.
// `self` is the window this module runs in: the gallery page, or an example's own iframe.
self.MonacoEnvironment = {
  getWorker(_workerId: string, label: string): Worker {
    switch (label) {
      case 'json':
        return new JsonWorker();
      case 'css':
      case 'scss':
      case 'less':
        return new CssWorker();
      case 'html':
      case 'handlebars':
      case 'razor':
        return new HtmlWorker();
      case 'typescript':
      case 'javascript':
        return new TsWorker();
      default:
        return new EditorWorker();
    }
  },
};

// The theme is one per window (monaco.editor.setTheme restyles every editor in it), so the
// gallery page keeps vs-dark. Examples that set their own theme run in an iframe (example.ts).
monaco.editor.setTheme('vs-dark');

export { monaco };
