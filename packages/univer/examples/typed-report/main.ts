// Report typed live: a Univer document written paragraph by paragraph through the Docs Facade
import { UniverDocsCorePreset } from '@univerjs/preset-docs-core';
import DocsCoreEnUS from '@univerjs/preset-docs-core/locales/en-US';
import { createUniver, LocaleType, mergeLocales, NamedStyleType } from '@univerjs/presets';
import { univerExample } from '../../shared/example.ts';
import { REPORT } from './report.ts';

export default univerExample(import.meta.url, async (stage) => {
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

  // An IDocumentData snapshot: one empty paragraph on a narrow page.
  const doc = univerAPI.createDocument({
    id: 'typed-report',
    title: 'Quarterly report',
    body: { dataStream: '\r\n', paragraphs: [{ startIndex: 0, paragraphId: 'p0' }] },
    documentStyle: {
      pageSize: { width: 480, height: 1400 },
      marginTop: 36,
      marginBottom: 36,
      marginLeft: 40,
      marginRight: 40,
    },
    settings: { zoomRatio: stage.preview ? 0.55 : 1 },
  });
  await stage.rendered(univerAPI);

  const STYLES = { title: NamedStyleType.TITLE, h: NamedStyleType.HEADING_2, p: NamedStyleType.NORMAL_TEXT };
  const chunk = stage.preview ? 6 : 3;

  stage.play(async () => {
    for (;;) {
      for (const [index, [kind, text]] of REPORT.entries()) {
        // The first block reuses the document's empty paragraph; every later one is appended.
        const paragraph = index === 0 ? doc.getParagraphs()[0]! : doc.appendParagraph('');
        paragraph.setStyle({ namedStyleType: STYLES[kind] });
        for (let i = 0; i < text.length; i += chunk) {
          paragraph.appendText(text.slice(i, i + chunk));
          await stage.wait(stage.preview ? 40 : 30);
        }
        stage.say(`${doc.getParagraphs().length} paragraphs: appendParagraph, setStyle({ namedStyleType }), then appendText a few letters at a time`);
        await stage.wait(300);
      }
      stage.info(JSON.stringify(doc.save().body?.paragraphs?.map((p) => p.paragraphStyle?.namedStyleType ?? 1)));
      await stage.wait(2500);
      // Start over: remove every paragraph but the first and empty it.
      for (const paragraph of doc.getParagraphs().slice(1).reverse()) paragraph.remove();
      doc.getParagraphs()[0]!.setText('');
    }
  });
});
