import * as Haptics from "expo-haptics";

/** Thin wrapper so haptic calls stay subtle and consistent, and can't throw. */
export const haptic = {
  tap: () => run(() => Haptics.selectionAsync()),
  success: () =>
    run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  warning: () =>
    run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)),
  impactLight: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  impactMedium: () =>
    run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)),
};

function run(fn: () => Promise<void>) {
  fn().catch(() => {});
}
