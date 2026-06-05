import * as Haptics from 'expo-haptics';

function runHaptic(action: () => Promise<void>) {
  if (process.env.EXPO_OS === 'web') return;
  void action().catch(() => {
    // Haptics are supportive only; never let them interrupt the task flow.
  });
}

export function playCompletionHaptic() {
  runHaptic(() => Haptics.selectionAsync());
}

export function playStreakHaptic() {
  setTimeout(() => {
    runHaptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
  }, 140);
}
