import * as Haptics from 'expo-haptics';
import { AccessibilityInfo } from 'react-native';

let reduceMotion = false;

AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
  reduceMotion = enabled;
});

AccessibilityInfo.addEventListener('reduceMotionChanged', (enabled) => {
  reduceMotion = enabled;
});

export async function lightImpact(): Promise<void> {
  if (reduceMotion) return;
  try {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  } catch {
    // Haptics unavailable on simulator
  }
}
