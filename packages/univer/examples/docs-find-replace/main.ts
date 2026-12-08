// The docs find and replace plugin registered next to the shared find-replace plugin
import { UniverDocsFindReplacePlugin } from '@univerjs/docs-find-replace';
import { UniverDocsCorePreset } from '@univerjs/preset-docs-core';
import DocsCoreEnUS from '@univerjs/preset-docs-core/locales/en-US';
import { UniverFindReplacePlugin } from '@univerjs/preset-sheets-find-replace';
import FindReplaceEnUS from '@univerjs/preset-sheets-find-replace/locales/en-US';
import { createUniver, LocaleType, mergeLocales, DocumentFlavor, type IDocumentBody, type IParagraphStyle, type ITextStyle } from '@univerjs/presets';
import { univerExample } from '../../shared/example.ts';

export default univerExample(
  import.meta.url,
  async (stage) => {
    const { univerAPI } = stage.own(
      createUniver({
        locale: LocaleType.EN_US,
        locales: { [LocaleType.EN_US]: mergeLocales(DocsCoreEnUS, FindReplaceEnUS) },
        darkMode: true,
        presets: [
          UniverDocsCorePreset({
            container: stage.pane(),
            header: !stage.preview,
            footer: stage.preview ? false : undefined,
            disableAutoFocus: true,
          }),

        ],
        plugins: [UniverFindReplacePlugin, UniverDocsFindReplacePlugin],
      }),
    );

    // A body from paragraphs: runs name the words to style, and every index is computed from the text.
    const makeBody = (paras: { text: string; style?: IParagraphStyle; runs?: [string, ITextStyle][] }[]): IDocumentBody => {
      let data = '';
      const paragraphs: NonNullable<IDocumentBody['paragraphs']> = [];
      const textRuns: NonNullable<IDocumentBody['textRuns']> = [];
      paras.forEach((p, i) => {
        for (const [word, ts] of p.runs ?? []) {
          const at = p.text.indexOf(word);
          if (at >= 0) textRuns.push({ st: data.length + at, ed: data.length + at + word.length, ts });
        }
        data += `${p.text}\r`;
        paragraphs.push({ startIndex: data.length - 1, paragraphId: `p${i}`, paragraphStyle: p.style });
      });
      return { dataStream: `${data}\n`, paragraphs, textRuns };
    };
    const doc = univerAPI.createDocument({
      id: 'doc-find-replace',
      documentStyle: { documentFlavor: DocumentFlavor.MODERN },
      body: makeBody([
        { text: 'The quick brown fox jumps over the lazy dog.' },
        { text: 'The fox is quick; the dog is not.' },
        { text: 'Find "fox" or "dog", then replace them.' },
      ]),
    });
    await stage.rendered(univerAPI);

    stage.say('Ctrl+F finds, Ctrl+H replaces');
    const words = ['fox', 'dog', 'cat'];
    let from = 'fox';
    stage.every(1800, (i) => {
      const to = words[(i + 1) % 3]!;
      for (const p of doc.getParagraphs()) p.setText(p.getText().split(from).join(to));
      from = to;
    });
    if (!stage.preview) stage.info('Click the document and press Ctrl+F or Ctrl+H (Cmd on a Mac) to open the dialog. The buttons below only edit the text through the Facade.');
  },
);
