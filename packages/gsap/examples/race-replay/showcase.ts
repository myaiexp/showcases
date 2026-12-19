// gsap showcase: Race Replay
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Race Replay',
  summary:
    'A marathon replay over an illustrated city. Eight runners, each on a CustomEase built from their own pace profile, share one master timeline you can scrub, speed up, jump along by label, and follow with a camera. The leaderboard re-ranks with Flip as the order changes.',
  tags: ['MotionPath', 'CustomEase', 'timeline', 'labels', 'tweenTo', 'timeScale', 'Draggable', 'Flip', 'DrawSVG', 'attr', 'context'],
  docs: [
    'pages/gsap-com/docs/v3/Plugins/MotionPathPlugin.md',
    'pages/gsap-com/docs/v3/Eases/CustomEase.md',
    'pages/gsap-com/docs/v3/GSAP/Timeline.md',
    'pages/gsap-com/docs/v3/GSAP/Timeline/addLabel-.md',
    'pages/gsap-com/docs/v3/GSAP/Timeline/tweenTo-.md',
    'pages/gsap-com/docs/v3/GSAP/Timeline/timeScale-.md',
    'pages/gsap-com/docs/v3/GSAP/Timeline/progress-.md',
    'pages/gsap-com/docs/v3/Plugins/Draggable.md',
    'pages/gsap-com/docs/v3/Plugins/Flip.md',
    'pages/gsap-com/docs/v3/Plugins/Flip/static-killFlipsOf-.md',
    'pages/gsap-com/docs/v3/Plugins/DrawSVGPlugin.md',
    'pages/gsap-com/docs/v3/GSAP/CorePlugins/Attributes.md',
  ],
  added: '2026-12-19',
});
