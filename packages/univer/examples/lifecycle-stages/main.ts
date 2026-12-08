// Lifecycle stages: LifeCycleChanged fires Starting, Ready, Rendered and Steady; each one is logged into the sheet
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

  const names = ['Starting', 'Ready', 'Rendered', 'Steady'];
  const t0 = performance.now();
  const seen: [string, number][] = [];
  let sheet: ReturnType<ReturnType<typeof univerAPI.createWorkbook>['getActiveSheet']> | undefined;

  function show(): void {
    if (!sheet) return;
    sheet.getRange(1, 0, seen.length, 2).setValues(seen.map(([n, ms]) => [n, ms + ' ms']));
  }
  // Register before the workbook exists: Ready fires when createWorkbook builds the first unit.
  univerAPI.addEvent(univerAPI.Event.LifeCycleChanged, ({ stage: now }) => {
    seen.push([names[now] ?? String(now), Math.round(performance.now() - t0)]);
    show();
    stage.say('Reached ' + (names[now] ?? now) + '; getCurrentLifecycleStage() is ' + univerAPI.getCurrentLifecycleStage());
  });

  const workbook = univerAPI.createWorkbook({ name: 'Lifecycle' });
  sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 2, 110);
  sheet.getRange('A1:B1').setValues([['Stage', 'Since createUniver']]).setFontWeight('bold');
  show();
  await stage.rendered(univerAPI);
  stage.info('Calls that need the canvas (headers, scrolling, selection) belong after Rendered.');
});
