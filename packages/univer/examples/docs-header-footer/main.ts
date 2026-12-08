// Writing a page header and footer through their segment ids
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
      id: 'doc-hf',
      documentStyle: { documentFlavor: DocumentFlavor.TRADITIONAL, pageSize: { width: 300, height: 220 }, marginTop: 50, marginBottom: 50, marginLeft: 24, marginRight: 24 },
      body: makeBody([{ text: 'Body text sits between the header and the footer.' }]),
    });
    await stage.rendered(univerAPI);

    const header = doc.ensurePageHeader();
    const footer = doc.ensurePageFooter();
    const put = (segment: string, text: string): void => {
      doc.getParagraphs(segment)[0]?.setText(text);
    };
    put(header, 'Quarterly report');
    put(footer, 'Page footer');
    stage.say(`ensurePageHeader() -> ${JSON.stringify(header)}`);
    const titles = ['Quarterly report', 'Draft v2', 'Final'];
    if (stage.preview) stage.every(1500, (i) => put(header, titles[i % 3]!));
    else stage.info(`header segment: ${header}\nfooter segment: ${footer}\n${JSON.stringify(doc.getHeaderFooterOptions())}`);
  },
);
