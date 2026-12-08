// fullcalendar example: Non-Business Hours Class
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Non-Business Hours Class',
  summary:
    "nonBusinessHoursClass styles the shading over the hours that are not business hours. Here evenings and weekends get a diagonal hatch instead of the theme's flat tint.",
  section: 'Business Hours',
  tags: ['nonBusinessHoursClass', 'businessHours', 'timeGridWeek'],
  docs: [
    'pages/fullcalendar-io/docs/business-hours-render-hooks-md.md',
    'pages/fullcalendar-io/docs/businessHours-md.md',
    'pages/fullcalendar-io/docs/business-hours-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
