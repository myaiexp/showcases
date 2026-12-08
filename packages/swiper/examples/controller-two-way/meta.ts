// swiper example: Controller Two-Way
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Controller Two-Way",
  summary: "Setting controller.control on each slider to the other keeps the pair in step both ways: drag either one and the other follows. The links are made after both exist, since neither can name a slider that has not been created yet.",
  section: "Controller",
  tags: ["controller","control"],
  docs: ["repo/src/pages/swiper-api.mdx","repo/src/modules/controller/controller.ts"],
  provenance: 'pure',
  added: '2026-12-08',
});
