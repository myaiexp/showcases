// One file, several grammars: HTML embeds CSS and JS, Vue embeds TS, Markdown embeds anything fenced
import { codeToHtml } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const files: [lang: string, name: string, code: string][] = [
  ['html', 'index.html', `<style>
  h1 { color: tomato; }
</style>
<h1 id="t">Hi</h1>
<script>
  t.onclick = () => alert(t.textContent)
</script>`],
  ['vue', 'Counter.vue', `<script setup lang="ts">
const n = ref<number>(0)
</script>

<template>
  <button @click="n++">{{ n * 2 }}</button>
</template>`],
  ['markdown', 'README.md', `# Usage

Install, then:

\`\`\`sh
pnpm add shiki
\`\`\`

\`\`\`py
print("embedded python")
\`\`\``],
];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300 });
  const row = stage.pane('el-row');
  const panes = await Promise.all(
    files.map(async ([lang, name, code]) => {
      const pane = stage.pane('el-file', row);
      pane.dataset['name'] = name;
      stage.show(pane, await codeToHtml(code, { lang, theme: 'material-theme-darker' }));
      return pane;
    }),
  );
  stage.say('Each block is one codeToHtml call with the outer language only.');
  if (stage.preview) {
    // Cards show one file at a time.
    stage.every(2000, (i) => panes.forEach((p, n) => (p.hidden = n !== (i + 1) % panes.length)));
    panes.forEach((p, n) => (p.hidden = n !== 0));
  }
  return stage.dispose;
};

export default mount;
