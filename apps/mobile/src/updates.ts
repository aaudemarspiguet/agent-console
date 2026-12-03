import { AppState } from 'react-native';
import * as Updates from 'expo-updates';

/**
 * Keeps the installed app on the newest JavaScript from the cloud (EAS Update, channel "preview"),
 * so a change reaches the phone without a laptop or a dev server: on launch, and each time the app
 * comes back to the front, it checks for an update, downloads it and restarts into it. Does nothing in
 * a development build or on the web, where expo-updates is off.
 */
export function startUpdates(): () => void {
  if (!Updates.isEnabled || __DEV__) return () => {};
  let busy = false;
  const check = async () => {
    if (busy) return;
    busy = true;
    try {
      const { isAvailable } = await Updates.checkForUpdateAsync();
      if (isAvailable) {
        await Updates.fetchUpdateAsync();
        await Updates.reloadAsync();
      }
    } catch {
      // No network or no update server: keep running what is installed.
    } finally {
      busy = false;
    }
  };
  check();
  const sub = AppState.addEventListener('change', (state) => {
    if (state === 'active') check();
  });
  return () => sub.remove();
}
