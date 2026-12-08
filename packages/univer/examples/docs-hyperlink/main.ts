// A document with a hyperlink, built from rich text and re-aimed with updateLink
import { UniverDocsCorePreset } from '@univerjs/preset-docs-core';
import DocsCoreEnUS from '@univerjs/preset-docs-core/locales/en-US';
import { UniverDocsHyperLinkPreset } from '@univerjs/preset-docs-hyper-link';
import DocsLinkEnUS from '@univerjs/preset-docs-hyper-link/locales/en-US';
import { createUniver, LocaleType, mergeLocales, DocumentFlavor } from '@univerjs/presets';
import { univerExample } from '../../shared/example.ts';

export default univerExample(
  import.meta.url,
  async (stage) => {
    const { univerAPI } = stage.own(
      createUniver({
        locale: LocaleType.EN_US,
        locales: { [LocaleType.EN_US]: mergeLocales(DocsCoreEnUS, DocsLinkEnUS) },
        darkMode: true,
        presets: [
          UniverDocsCorePreset({
            container: stage.pane(),
            header: !stage.preview,
            footer: stage.preview ? false : undefined,
            disableAutoFocus: true,
          }),
          UniverDocsHyperLinkPreset(),
        ],
      }),
    );

    const build = (url: string | null) => {
      const rich = univerAPI
        .newRichText()
        .text('Read ')
        .link('the Univer documentation', 'https://example.com/docs')
        .text(' for details.');
      const [link] = rich.getLinks();
      if (link && url) rich.updateLink(link.rangeId, url);
      if (link && !url) rich.removeLink(link.rangeId);
      return rich.getData();
    };
    const open = (url: string | null): void => {
      const data = build(url);
      univerAPI.createDocument({ ...data, id: 'doc-link', documentStyle: { ...data.documentStyle, documentFlavor: DocumentFlavor.MODERN } });
    };
    open('https://example.com/docs');
    await stage.rendered(univerAPI);
    stage.say('rich.link(text, url) -> getData() -> createDocument');
    stage.info(`links: ${JSON.stringify(univerAPI.getActiveDocument()?.save().body?.customRanges?.map((r) => r.properties))}`);

    if (stage.preview) {
      stage.play(async () => {
        const urls = ['https://example.com/guides', null, 'https://example.com/docs'];
        for (let i = 0; ; i++) {
          await stage.wait(1800);
          const id = univerAPI.getActiveDocument()?.getId();
          if (id) univerAPI.disposeUnit(id);
          open(urls[i % 3]!);
          stage.say(urls[i % 3] ? `updateLink -> ${urls[i % 3]}` : 'removeLink: the words stay, the link goes');
        }
      });
    }
  },
);
