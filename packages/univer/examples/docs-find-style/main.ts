// Highlight every literal match of a word inside a paragraph
import { UniverDocsCorePreset } from '@univerjs/preset-docs-core';
import DocsCoreEnUS from '@univerjs/preset-docs-core/locales/en-US';
import { createUniver, LocaleType, mergeLocales, DocumentFlavor, BooleanNumber, type IDocumentBody, type IParagraphStyle, type ITextStyle } from '@univerjs/presets';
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
      id: 'doc-find',
      documentStyle: { documentFlavor: DocumentFlavor.MODERN },
      body: makeBody([{ text: 'The cat saw the dog, and the dog saw the cat sit by the door.' }]),
    });
    await stage.rendered(univerAPI);

    const paragraph = doc.getParagraphs()[0]!;
    const mark = (word: string, colour: string): void => {
      // Clear the previous highlight, then style every match.
      paragraph.getTextRange().setTextStyle({ bg: { rgb: '#ffffff' }, bl: BooleanNumber.FALSE });
      const hits = paragraph.findAllText(word);
      for (const range of hits) range.setTextStyle({ bg: { rgb: colour }, bl: BooleanNumber.TRUE });
      stage.say(`findAllText("${word}") -> ${hits.length} ranges`);
    };
    const words: [string, string][] = [['the', '#fde68a'], ['cat', '#bbf7d0'], ['dog', '#bfdbfe']];
    if (stage.preview) stage.every(1500, (i) => mark(...words[i % 3]!));
    else {
      mark(...words[0]!);
      stage.text('Find', { value: 'the', on: 'input', size: 10, onChange: (v) => v && mark(v, '#fde68a') });
    }
  },
);
