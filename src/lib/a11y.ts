import { AccessibilityInfo, Platform } from 'react-native';

/**
 * Speak a message through the screen reader (for results that appear without moving focus).
 * Native only: on web this is a no-op; use `accessibilityLiveRegion` on the element instead.
 */
export function announce(message: string) {
  if (Platform.OS === 'web') return;
  AccessibilityInfo.announceForAccessibility(message);
}
