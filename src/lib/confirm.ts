import { Alert, Platform } from 'react-native';

/**
 * Ask before a destructive action. Native shows an `Alert` with a destructive button; web falls
 * back to `window.confirm` (RN-web's `Alert` has no buttons). `onConfirm` runs only if confirmed.
 */
export function confirmDestructive({
  title,
  message,
  confirmLabel,
  onConfirm,
}: {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
}) {
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n\n${message}`)) onConfirm();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: confirmLabel, style: 'destructive', onPress: onConfirm },
  ]);
}
