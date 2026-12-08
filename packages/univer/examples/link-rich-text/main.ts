// A rich-text cell whose middle words are a link
import { UniverSheetsCorePreset } from '@univerjs/preset-sheets-core';
import SheetsCoreEnUS from '@univerjs/preset-sheets-core/locales/en-US';
import { UniverSheetsHyperLinkPreset } from '@univerjs/preset-sheets-hyper-link';
import SheetsLinkEnUS from '@univerjs/preset-sheets-hyper-link/locales/en-US';
import { createUniver, LocaleType, mergeLocales } from '@univerjs/presets';
import { univerExample } from '../../shared/example.ts';

export default univerExample(
  import.meta.url,
  async (stage) => {
    const { univerAPI } = stage.own(
      createUniver({
        locale: LocaleType.EN_US,
        locales: { [LocaleType.EN_US]: mergeLocales(SheetsCoreEnUS, SheetsLinkEnUS) },
        darkMode: true,
        presets: [
          UniverSheetsCorePreset({
            container: stage.pane(),
            header: !stage.preview,
            footer: stage.preview ? false : undefined,
            disableAutoFocus: true,
          }),
          UniverSheetsHyperLinkPreset(),
        ],
      }),
    );

    const sheet = univerAPI.createWorkbook({ name: 'Links' }).getActiveSheet();
    sheet.setColumnWidths(0, 1, 280);
    sheet.setRowHeights(0, 3, 40);
    await stage.rendered(univerAPI);

    const build = (url: string) =>
      univerAPI.newRichText().text('Read ').link('the Univer documentation', url).text(' for details.');
    const put = (url: string): void => {
      const rich = build(url);
      sheet.getRange('A1').setRichTextValueForCell(rich);
      stage.say(url);
    };
    const plain = (): void => {
      const rich = build('https://example.com/docs');
      const [link] = rich.getLinks();
      if (link) rich.removeLink(link.rangeId);
      sheet.getRange('A1').setRichTextValueForCell(rich);
      stage.say('removeLink(rangeId): the words stay, the link goes');
    };

    put('https://example.com/docs');
    if (stage.preview) {
      stage.every(2000, (i) => (i % 3 === 2 ? plain() : put(i % 3 ? 'https://example.com/guides' : 'https://example.com/docs')));
    } else {
      stage.button('Link to /docs', { onClick: () => put('https://example.com/docs') });
      stage.button('Link to /guides', { onClick: () => put('https://example.com/guides') });
      stage.button('Remove the link', { onClick: plain });
    }
  },
);
