// Range protection: getRangePermission().protect() guards B2:C4 and protectedRangeShadow controls the shading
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
          sheets: { protectedRangeShadow: 'always' },
        }),
      ],
    }),
  );

  const workbook = univerAPI.createWorkbook({ name: 'Range' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 3, 76);
  sheet.getRange('A1:C1').setValues([['Item', 'Qty', 'Price']]).setFontWeight('bold');
  sheet.getRange('A2:C4').setValues([['Apples', 4, 0.5], ['Pears', 2, 0.8], ['Plums', 9, 0.25]]);
  await stage.rendered(univerAPI);
  const guarded = sheet.getRange('B2:C4').getRangePermission();
  await guarded.protect({ name: 'Quantities', allowViewByOthers: true, allowedUsers: [] });
  stage.info('B2:C4 is protected: listRules() finds ' + (await guarded.listRules()).length + ' rule');
  const strategies = ['always', 'non-editable', 'non-viewable', 'none'] as const;
  stage.select<(typeof strategies)[number]>('Shadow', {
    options: strategies.map((s) => ({ value: s, label: s })),
    value: 'always',
    onChange: (s) => univerAPI.setProtectedRangeShadowStrategy(s),
  });
  stage.every(1600, (i) => {
    const s = strategies[i % strategies.length]!;
    univerAPI.setProtectedRangeShadowStrategy(s);
    stage.say('setProtectedRangeShadowStrategy("' + s + '"), now ' + univerAPI.getProtectedRangeShadowStrategy());
  });
});
