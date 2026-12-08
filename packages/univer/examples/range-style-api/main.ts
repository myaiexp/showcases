// Range styling: setFontWeight, setFontColor, setBackground, setBorder, alignment and number format chained on a range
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

  const workbook = univerAPI.createWorkbook({ name: 'Style' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 4, 90).setRowHeightsForced(0, 4, 32);
  const area = sheet.getRange('A1:D3');
  area.setValues([[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]);
  const { BorderType, BorderStyleTypes } = univerAPI.Enum;
  const apply = (): void => {
    area.setFontWeight('bold').setFontLine('underline').setFontFamily('Georgia').setFontSize(18).setFontColor('#c0392b')
      .setBackground('#fff2cc').setHorizontalAlignment('center').setVerticalAlignment('middle')
      .setBorder(BorderType.ALL, BorderStyleTypes.THIN, '#555555');
  };
  const clear = (): void => {
    area.setFontWeight(null).setFontLine(null).setFontFamily(null).setFontSize(null).setFontColor(null).setBackground('');
  };
  apply();
  let on = true;
  stage.every(1600, () => {
    on = !on;
    if (on) apply(); else clear();
    stage.say(on ? 'Chained setters: weight, line, family, size, colour, background, border' : 'The same properties set to null');
  });
  stage.button('Style', { onClick: apply });
  stage.button('Clear style', { onClick: clear });
  stage.button('Read style', { onClick: () => stage.info(JSON.stringify(sheet.getRange('A1').getCellStyle(), null, 1)) });
});
