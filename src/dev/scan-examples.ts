// Read only by Vite's dependency scan: reaches the libraries examples import
//
// The app reaches examples through modules a plugin makes (scripts/vite/package-modules.ts), and the
// scan runs no plugin's load hook. Without this file (optimizeDeps.entries) it would find no gallery's
// library, and the dev server would meet each one on a page load. Nothing imports it.
// Exported because the scan drops an expression nothing uses, and its imports with it.
export default import.meta.glob('/packages/*/examples/*/main.ts');
