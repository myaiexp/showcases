// Paragraph-level edits: append, insert, setText, appendText and remove
import { UniverDocsCorePreset } from '@univerjs/preset-docs-core';
import DocsCoreEnUS from '@univerjs/preset-docs-core/locales/en-US';
import { createUniver, LocaleType, mergeLocales, DocumentFlavor, NamedStyleType, type IDocumentBody, type IParagraphStyle, type ITextStyle } from '@univerjs/presets';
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
      id: 'doc-edit',
      documentStyle: { documentFlavor: DocumentFlavor.MODERN },
      body: makeBody([{ text: 'Shopping list', style: { namedStyleType: NamedStyleType.HEADING_1 } }, { text: 'Milk' }, { text: 'Bread' }]),
    });
    await stage.rendered(univerAPI);

    const list = (): string => doc.getParagraphs().map((p) => JSON.stringify(p.getText())).join('\n');
    const steps: [string, () => void][] = [
      ['appendParagraph("Eggs")', () => doc.appendParagraph('Eggs')],
      ['insertParagraph(2, "Butter")', () => doc.insertParagraph(2, 'Butter')],
      ['paragraphs[1].setText("Oat milk")', () => doc.getParagraphs()[1]?.setText('Oat milk')],
      ['paragraphs[1].appendText(" (2)")', () => doc.getParagraphs()[1]?.appendText(' (2)')],
      ['paragraphs[2].remove()', () => doc.getParagraphs()[2]?.remove()],
    ];
    const run = (i: number): void => {
      const [label, fn] = steps[i % steps.length]!;
      if (i % steps.length === 0 && i > 0) {
        for (const p of doc.getParagraphs().slice(1).reverse()) p.remove();
        doc.appendParagraph('Milk');
        doc.appendParagraph('Bread');
      }
      fn();
      stage.say(label);
      stage.info(list());
    };
    if (stage.preview) stage.every(1500, run);
    else {
      let n = 0;
      stage.button('Next edit', { onClick: () => run(n++) });
    }
  },
);
