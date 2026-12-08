// swiper example: Accessibility Slide Labels
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Accessibility Slide Labels",
  summary: "A11y puts a role, a role description and a label on the slider and on each slide. slideLabelMessage uses {{index}} and {{slidesLength}}; containerMessage and containerRoleDescriptionMessage name the whole carousel. The panel reads them back from the DOM.",
  section: "Accessibility",
  tags: ["a11y","slideLabelMessage","containerMessage","containerRoleDescriptionMessage","itemRoleDescriptionMessage","slideRole"],
  docs: ["repo/src/pages/swiper-api.mdx","repo/src/modules/a11y/a11y.ts"],
  provenance: 'pure',
  added: '2026-12-08',
});
