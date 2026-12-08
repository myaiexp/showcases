// Fold the sections under a heading with SetHeadingCollapsedCommand
import { UniverDocsCorePreset, SetHeadingCollapsedCommand } from '@univerjs/preset-docs-core';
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
    const h = (text: string) => ({ text, style: { namedStyleType: NamedStyleType.HEADING_1 } });
    const doc = univerAPI.createDocument({
      id: 'doc-collapse',
      documentStyle: { documentFlavor: DocumentFlavor.MODERN },
      body: makeBody([
        h('First section'),
        { text: 'Details of the first section.' },
        { text: 'More details.' },
        h('Second section'),
        { text: 'Details of the second section.' },
        { text: 'Even more details.' },
      ]),
    });
    await stage.rendered(univerAPI);

    // makeBody gives paragraph i the id "p<i>": the headings are p0 and p3.
    const fold = (paragraphId: string, collapsed: boolean): void => {
      void univerAPI.executeCommand(SetHeadingCollapsedCommand.id, { unitId: doc.getId(), paragraphId, collapsed });
      stage.say(`SetHeadingCollapsedCommand { paragraphId: "${paragraphId}", collapsed: ${collapsed} }`);
    };
    if (stage.preview) {
      const steps: [string, boolean][] = [['p0', true], ['p3', true], ['p0', false], ['p3', false]];
      stage.every(1500, (i) => fold(...steps[i % 4]!));
    } else {
      stage.toggle('Collapse the first section', { checked: false, onChange: (c) => fold('p0', c) });
      stage.toggle('Collapse the second section', { checked: false, onChange: (c) => fold('p3', c) });
    }
  },
);
