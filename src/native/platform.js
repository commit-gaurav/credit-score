import { Capacitor } from '@capacitor/core';

/**
 * Platform / Target Detection Helper
 *
 * Keeps Android App features separated from the Website:
 * - On Website (`npm run dev` / `npm run build`): both are false -> original Website UI & routes.
 * - On Android App (`npm run build:app` or inside the .apk): returns true -> enables /settings & native bridges.
 */
export const IS_APP_BUILD = import.meta.env.VITE_BUILD_TARGET === 'app';

export function isAppTarget() {
  return IS_APP_BUILD || Capacitor.isNativePlatform();
}
