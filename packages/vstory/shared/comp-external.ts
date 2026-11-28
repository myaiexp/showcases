// Registers the vstory-external characters and their actions, once per page
import {
  registerDynamicLine,
  registerDynamicLineAction,
  registerLabelItem,
  registerLabelItemAction,
  registerLottie,
  registerLottieAction,
  registerPopTip,
  registerPopTipAction,
  registerSinglePie,
  registerSinglePieAction,
} from '@visactor/vstory';

const REGISTER = {
  DynamicLine: () => (registerDynamicLine(), registerDynamicLineAction()),
  LabelItem: () => (registerLabelItem(), registerLabelItemAction()),
  Lottie: () => (registerLottie(), registerLottieAction()),
  PopTip: () => (registerPopTip(), registerPopTipAction()),
  SinglePie: () => (registerSinglePie(), registerSinglePieAction()),
};
const done = new Set<string>();

/** registerAll() leaves these out: each external character needs its own register call. */
export function useExternal(name: keyof typeof REGISTER): void {
  if (done.has(name)) return;
  done.add(name);
  REGISTER[name]();
}
