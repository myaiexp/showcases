// Internal hyperlinks: to a range and to another sheet, then navigate to them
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

    const workbook = univerAPI.createWorkbook({ name: 'Links' });
    const sheet = workbook.getActiveSheet().setName('Index');
    const other = workbook.insertSheet('Data');
    other.getRange('A1:B4').setValues([['Key', 'Value'], ['a', 1], ['b', 2], ['c', 3]]);
    workbook.setActiveSheet(sheet);
    sheet.getRange('A1:A3').setValues([['Jump to Data!B2:B4'], ['Jump to sheet Data'], ['Back here']]);
    sheet.setColumnWidths(0, 1, 200);
    await stage.rendered(univerAPI);

    await sheet.getRange('A1').setHyperLink(other.getRange('B2:B4').getUrl(), 'Jump to Data!B2:B4');
    await sheet.getRange('A2').setHyperLink(other.getUrl(), 'Jump to sheet Data');
    await sheet.getRange('A3').setHyperLink(sheet.getRange('A1').getUrl(), 'Back to A1');
    stage.info(`A1 -> ${sheet.getRange('A1').getHyperLinks()[0]?.url}\nparsed: ${JSON.stringify(workbook.parseSheetHyperlink(other.getRange('B2:B4').getUrl()))}`);

    const go = (url: string): void => {
      workbook.navigateToSheetHyperlink(url);
      stage.say(`navigateToSheetHyperlink -> ${workbook.getActiveSheet().getSheetName()}`);
    };
    if (stage.preview) {
      stage.play(async () => {
        for (;;) {
          await stage.wait(1800);
          go(other.getRange('B2:B4').getUrl());
          await stage.wait(1800);
          go(sheet.getRange('A1').getUrl());
        }
      });
    } else {
      stage.button('Go to Data!B2:B4', { onClick: () => go(other.getRange('B2:B4').getUrl()) });
      stage.button('Go to Index!A1', { onClick: () => go(sheet.getRange('A1').getUrl()) });
    }
  },
);
