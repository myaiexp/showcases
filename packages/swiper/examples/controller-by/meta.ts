// swiper example: Controller By Slide or Container
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Controller By Slide or Container",
  summary: "The by option sets how one slider follows another with a different number of slides. 'slide' maps slide to slide and snaps; 'container' maps the whole travel proportionally, so the follower glides in step with your finger.",
  section: "Controller",
  tags: ["controller","control","by"],
  docs: ["repo/src/pages/swiper-api.mdx","repo/src/modules/controller/controller.ts"],
  provenance: 'pure',
  added: '2026-12-08',
});
