// Tab colours: setTabColor paints a sheet tab, an empty string resets it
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
          footer: undefined,
          disableAutoFocus: true,
        }),
      ],
    }),
  );

  const workbook = univerAPI.createWorkbook({ name: 'Colours' });
  const sheets = [workbook.getActiveSheet().setName('Revenue'), workbook.insertSheet('Costs'), workbook.insertSheet('Forecast')];
  workbook.setActiveSheet(sheets[0]!);
  const palette = ['#e06666', '#f6b26b', '#93c47d', '#6fa8dc', '#8e7cc3'];
  stage.every(800, (i) => {
    sheets.forEach((s, k) => s.setTabColor(i % 7 === 6 && k === 1 ? '' : palette[(i + k * 2) % palette.length]!));
    stage.say('setTabColor(' + sheets.map((s) => JSON.stringify(s.getTabColor())).join(', ') + ')');
  });
  stage.color('Revenue tab', { value: '#6fa8dc', onInput: (hex) => sheets[0]!.setTabColor(hex) });
});
