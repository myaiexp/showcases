// setHyperLink makes cells into URL links, cancelHyperLink removes them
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
    sheet.getRange('A1:B1').setValues([['Page', 'Link']]);
    sheet.getRange('A2:A5').setValues([['Home'], ['Docs'], ['Blog'], ['Contact']]);
    sheet.setColumnWidths(0, 1, 70);
    sheet.setColumnWidths(1, 1, 170);
    await stage.rendered(univerAPI);

    const pages = ['', 'docs', 'blog', 'contact'];
    const add = async (row: number): Promise<void> => {
      await sheet.getRange(`B${row + 2}`).setHyperLink(`https://example.com/${pages[row]}`, `example.com/${pages[row] || 'home'}`);
    };

    if (stage.preview) {
      stage.play(async () => {
        for (;;) {
          for (let r = 0; r < 4; r++) {
            await add(r);
            stage.say(`B${r + 2}.setHyperLink('https://example.com/${pages[r]}', label)`);
            await stage.wait(900);
          }
          await stage.wait(900);
          sheet.getRange('B2:B5').cancelHyperLink();
          stage.say('cancelHyperLink() on B2:B5');
          await stage.wait(1200);
        }
      });
    } else {
      stage.play(async () => {
        for (let r = 0; r < 4; r++) await add(r);
        stage.say('Click a link to open it');
      });
      stage.button('Cancel all links', { onClick: () => sheet.getRange('B2:B5').cancelHyperLink() });
      stage.button('Add them back', { onClick: () => stage.play(async () => { for (let r = 0; r < 4; r++) await add(r); }) });
    }
  },
);
