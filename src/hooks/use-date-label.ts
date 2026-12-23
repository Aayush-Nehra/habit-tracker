import { useSyncExternalStore } from 'react';

// The date/locale differ between static render and the client, so render it on the
// client only (empty on the server and during hydration) to avoid a hydration mismatch.
const subscribeNoop = () => () => {};
const getServerLabel = () => '';
const getLabel = () =>
  new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });

export function useDateLabel(): string {
  return useSyncExternalStore(subscribeNoop, getLabel, getServerLabel);
}
