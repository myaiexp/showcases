// ribbonType 'grid' and a menu map that hides and disables formatting buttons
import { UniverDocsCorePreset } from '@univerjs/preset-docs-core';
import DocsCoreEnUS from '@univerjs/preset-docs-core/locales/en-US';
import { createUniver, LocaleType, mergeLocales, DocumentFlavor, type IDocumentBody, type IParagraphStyle, type ITextStyle } from '@univerjs/presets';
import { univerExample } from '../../shared/example.ts';

export default univerExample(
  import.meta.url,
  async (stage) => {
    const { univerAPI } = stage.own(
      createUniver({
        locale: LocaleType.EN_US,
        locales: { [LocaleType.EN_US]: mergeLocales(DocsCoreEnUS) },
        darkMode: true,
        presets: [
          UniverDocsCorePreset({
            container: stage.pane(),
            header: !stage.preview,
            footer: stage.preview ? false : undefined,
            disableAutoFocus: true,
            ribbonType: 'grid', menu: { 'doc.command.set-inline-format-bold': { hidden: true }, 'doc.command.set-inline-format-italic': { hidden: true, disabled: true } },
          }),

        ],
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
      id: 'doc-menu',
      documentStyle: { documentFlavor: DocumentFlavor.MODERN },
      body: makeBody([{ text: 'Menu configuration' }, { text: 'In the full view the toolbar has no Bold or Italic button.' }]),
    });
    await stage.rendered(univerAPI);
    stage.say("menu: { 'doc.command.set-inline-format-bold': { hidden: true } }");
    const words = ['hidden', 'disabled', 'reordered'];
    stage.every(1500, (i) => doc.getParagraphs()[1]?.setText(`Menu items can be ${words[i % 3]} by command id.`));
  },
);
