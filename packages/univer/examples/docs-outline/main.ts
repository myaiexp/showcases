// The outline navigation panel switched on with the toc option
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
            toc: true,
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
    const h = (text: string, level: NamedStyleType) => ({ text, style: { namedStyleType: level } });
    const doc = univerAPI.createDocument({
      id: 'doc-outline',
      documentStyle: { documentFlavor: DocumentFlavor.MODERN },
      body: makeBody([
        h('Handbook', NamedStyleType.TITLE),
        h('Getting started', NamedStyleType.HEADING_1),
        { text: 'Install it and open a document.' },
        h('Editing', NamedStyleType.HEADING_1),
        { text: 'Type, format, repeat.' },
        h('Sharing', NamedStyleType.HEADING_2),
        { text: 'Send the link.' },
        h('Reference', NamedStyleType.HEADING_1),
        { text: 'Every command has an id.' },
      ]),
    });
    await stage.rendered(univerAPI);
    stage.say('toc: true shows the outline of the headings');
    stage.every(1600, (i) => doc.getParagraphs()[2]?.setText(['Install it and open a document.', 'Open a document and look around.'][i % 2]!));
  },
);
