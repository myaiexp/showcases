// Named styles and alignment on paragraphs, changed through paragraph.setStyle
import { UniverDocsCorePreset } from '@univerjs/preset-docs-core';
import DocsCoreEnUS from '@univerjs/preset-docs-core/locales/en-US';
import { createUniver, LocaleType, mergeLocales, DocumentFlavor, NamedStyleType, HorizontalAlign, type IDocumentBody, type IParagraphStyle, type ITextStyle } from '@univerjs/presets';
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
      id: 'doc-paragraphs',
      documentStyle: { documentFlavor: DocumentFlavor.MODERN },
      body: makeBody([
        { text: 'Quarterly notes', style: { namedStyleType: NamedStyleType.TITLE } },
        { text: 'Highlights', style: { namedStyleType: NamedStyleType.HEADING_1 } },
        { text: 'Sales rose in every region, and support tickets fell for the third quarter running.' },
        { text: 'Alignment changes below.', style: { horizontalAlign: HorizontalAlign.LEFT } },
      ]),
    });
    await stage.rendered(univerAPI);

    const aligns: [string, HorizontalAlign][] = [['LEFT', HorizontalAlign.LEFT], ['CENTER', HorizontalAlign.CENTER], ['RIGHT', HorizontalAlign.RIGHT], ['JUSTIFIED', HorizontalAlign.JUSTIFIED]];
    const set = (i: number): void => {
      const [name, horizontalAlign] = aligns[i % 4]!;
      doc.getParagraphs()[3]?.setStyle({ horizontalAlign });
      stage.say(`paragraph.setStyle({ horizontalAlign: ${name} })`);
    };
    set(1);
    if (stage.preview) stage.every(1300, (i) => set(i + 2));
    else for (const [i, [name]] of aligns.entries()) stage.button(name, { onClick: () => set(i) });
  },
);
