// VStory example: Custom character and processor
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Custom character and processor',
  summary:
    'A ShowcaseBadge character is registered with StoryFactory.registerCharacter: a component built on BaseComponentWithText that draws a ribbon badge, with its own appear and disappear processor that grows the badge along its width. The DSL then uses it like any built-in type.',
  section: 'Extensions',
  tags: [
    'StoryFactory',
    'registerCharacter',
    'CharacterComponent',
    'BaseComponentWithText',
    'globalProcessorRegistry',
    'ActionProcessorItem',
  ],
  docs: ['repo/docs/assets/guide/en/tutorial_docs/extend/Custom_Character.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
