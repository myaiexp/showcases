// Custom cell render: registerCellCustomRender draws on the canvas for cells that carry a custom marker
import { UniverSheetsCorePreset } from '@univerjs/preset-sheets-core';
import SheetsCoreEnUS from '@univerjs/preset-sheets-core/locales/en-US';
import { createUniver, LocaleType, mergeLocales } from '@univerjs/presets';
import { univerExample } from '../../shared/example.ts';

export default univerExample(import.meta.url, async (stage) => {
  const { univerAPI } = stage.own(
    createUniver({
      locale: LocaleType.EN_US,
      locales: { [LocaleType.EN_US]: mergeLocales(SheetsCoreEnUS) },
      darkMode: true,
      presets: [
        UniverSheetsCorePreset({
          container: stage.pane(),
          header: !stage.preview,
          footer: stage.preview ? false : undefined,
          disableAutoFocus: true,
        }),
      ],
    }),
  );

  const workbook = univerAPI.createWorkbook({ name: 'Render' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 3, 90);
  sheet.getRange('A1:A4').setValues([['Task one'], ['Task two'], ['Task three'], ['Task four']]);
  sheet.getRange('B2').setValue({ custom: { key: 'needCheck' } });
  sheet.getRange('B4').setValue({ custom: { key: 'needCheck' } });
  stage.own(
    univerAPI.registerCellCustomRender([
      {
        drawWith: (ctx, info) => {
          if (info.data?.custom?.key !== 'needCheck') return;
          const { startX, startY } = info.primaryWithCoord;
          ctx.fillText('\u2705', startX + 4, startY + 16);
        },
      },
    ]),
  );
  await stage.rendered(univerAPI);
  sheet.refreshCanvas();
  stage.say('Marks follow their cells: rows are inserted and removed above them');
  stage.play(async () => {
    for (;;) {
      await stage.wait(1400); sheet.insertRowBefore(0); sheet.refreshCanvas();
      await stage.wait(1400); sheet.deleteRow(0); sheet.refreshCanvas();
    }
  });
});
