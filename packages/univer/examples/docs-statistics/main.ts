// Word, character and paragraph counts read with getStatistics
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
      id: 'doc-stats',
      documentStyle: { documentFlavor: DocumentFlavor.MODERN },
      body: makeBody([{ text: 'Counting words' }, { text: '' }]),
    });
    await stage.rendered(univerAPI);

    const count = async (): Promise<void> => {
      const s = await doc.getDocumentDataModel().getStatistics({ locale: univerAPI.Enum.LocaleType.EN_US });
      stage.say(`${s.words} words, ${s.charactersWithSpaces} characters, ${s.paragraphs} paragraphs`);
      stage.info(JSON.stringify(s, null, 1));
    };
    const words = 'Statistics are computed by the data model from the current text'.split(' ');
    let n = 0;
    const add = (): void => {
      doc.getParagraphs()[1]?.appendText(`${n ? ' ' : ''}${words[n % words.length]}`);
      n++;
      void count();
    };
    void count();
    if (stage.preview) stage.every(900, add);
    else stage.button('Add a word', { onClick: add });
  },
);
