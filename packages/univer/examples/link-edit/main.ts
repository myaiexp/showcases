// Read, retarget and cancel links with getHyperLinks, updateHyperLink and cancelHyperLink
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
    sheet.getRange('A1').setValue('Links');
    sheet.setColumnWidths(0, 1, 190);
    await stage.rendered(univerAPI);

    const cell = sheet.getRange('A2');
    const next = sheet.getRange('A3');
    await cell.setHyperLink('https://example.com/one', 'First address');
    await next.setHyperLink('https://example.com/two', 'Second address');
    const show = (): void => stage.info(sheet.getRange('A2:A3').getHyperLinks().map((l) => `${l.label} -> ${l.url}`).join('\n') || 'no links');
    show();

    const steps: (() => Promise<void> | void)[] = [
      async () => { await cell.updateHyperLink('https://example.com/three', 'Updated address'); stage.say('updateHyperLink(url, label)'); },
      () => { sheet.getRange('A2:A3').cancelHyperLink(sheet.getRange('A3').getHyperLinks()[0]); stage.say('cancelHyperLink(link): only A3 loses its link'); },
      async () => { await next.setHyperLink('https://example.com/two', 'Second address'); await cell.updateHyperLink('https://example.com/one', 'First address'); stage.say('back to the start'); },
    ];
    if (stage.preview) {
      stage.every(1900, async (i) => { await steps[i % 3]!(); show(); });
    } else {
      stage.button('Update A2', { onClick: () => stage.play(async () => { await steps[0]!(); show(); }) });
      stage.button('Cancel A3 link', { onClick: () => { void steps[1]!(); show(); } });
      stage.button('Reset', { onClick: () => stage.play(async () => { await steps[2]!(); show(); }) });
    }
  },
);
