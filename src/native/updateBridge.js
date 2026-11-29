// Matches the installed version in package.json / android build
export const CURRENT_APP_VERSION = '2.0.2';
export const CURRENT_VERSION_CODE = 3;

// Public GitHub Releases endpoint for AltScore AI
const GITHUB_REPO = 'commit-gaurav/credit-score';
const LATEST_RELEASE_URL = `https://api.github.com/repos/${GITHUB_REPO}/releases/latest`;

/**
 * Compares two version strings like "2.1.0" and "v2.0.0".
 * Returns: 1 if latest > current, -1 if latest < current, 0 if equal.
 */
function compareVersions(latest = '0.0.0', current = '0.0.0') {
  const cleanA = String(latest).replace(/^v/i, '').split('-')[0].split('.').map(Number);
  const cleanB = String(current).replace(/^v/i, '').split('-')[0].split('.').map(Number);
  const len = Math.max(cleanA.length, cleanB.length);

  for (let i = 0; i < len; i++) {
    const numA = Number.isFinite(cleanA[i]) ? cleanA[i] : 0;
    const numB = Number.isFinite(cleanB[i]) ? cleanB[i] : 0;
    if (numA > numB) return 1;
    if (numA < numB) return -1;
  }
  return 0;
}

/**
 * Checks GitHub Releases for a newer AltScore AI Android APK.
 * Safe when offline (returns immediately without crashing).
 *
 * Expects: nothing.
 * Returns: Promise<{
 *   updateAvailable: boolean,
 *   currentVersion: string,
 *   latestVersion: string,
 *   downloadUrl: string | null,
 *   releaseNotes: string,
 *   assetName?: string,
 *   assetSizeMb?: string,
 *   offline?: boolean,
 *   noReleasesYet?: boolean,
 *   message: string
 * }>
 */
export async function checkForAppUpdate() {
  // 1. Offline guard: never hang or crash when phone is in Airplane Mode
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return {
      updateAvailable: false,
      offline: true,
      currentVersion: CURRENT_APP_VERSION,
      latestVersion: CURRENT_APP_VERSION,
      downloadUrl: null,
      releaseNotes: '',
      message: 'Offline mode active — connect to the internet to check for updates.',
    };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(LATEST_RELEASE_URL, {
      headers: { Accept: 'application/vnd.github+json' },
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    // If no GitHub Releases have been published yet, treat current build as up-to-date
    if (res.status === 404) {
      return {
        updateAvailable: false,
        noReleasesYet: true,
        currentVersion: CURRENT_APP_VERSION,
        latestVersion: CURRENT_APP_VERSION,
        downloadUrl: null,
        releaseNotes: '',
        message: `You are running the latest version (v${CURRENT_APP_VERSION}).`,
      };
    }

    if (!res.ok) {
      throw new Error(`GitHub returned status ${res.status}`);
    }

    const release = await res.json();
    const rawTag = String(release?.tag_name || CURRENT_APP_VERSION);
    const latestVersion = rawTag.replace(/^v/i, '');
    const releaseNotes = String(release?.body || '').trim();

    // Look for an attached .apk file in the release assets
    const assets = Array.isArray(release?.assets) ? release.assets : [];
    const apkAsset = assets.find((a) => String(a?.name || '').toLowerCase().endsWith('.apk'));

    const updateAvailable = compareVersions(latestVersion, CURRENT_APP_VERSION) > 0;
    const downloadUrl = apkAsset?.browser_download_url || release?.html_url || null;
    const assetSizeMb = apkAsset?.size
      ? `${(apkAsset.size / (1024 * 1024)).toFixed(1)} MB`
      : undefined;

    return {
      updateAvailable,
      currentVersion: CURRENT_APP_VERSION,
      latestVersion,
      downloadUrl,
      releaseNotes,
      assetName: apkAsset?.name,
      assetSizeMb,
      message: updateAvailable
        ? `Update available: v${latestVersion} (installed: v${CURRENT_APP_VERSION}).`
        : `You are up to date on v${CURRENT_APP_VERSION}.`,
    };
  } catch (err) {
    clearTimeout(timeoutId);
    const isTimeout = err?.name === 'AbortError';
    return {
      updateAvailable: false,
      offline: isTimeout || (typeof navigator !== 'undefined' && navigator.onLine === false),
      currentVersion: CURRENT_APP_VERSION,
      latestVersion: CURRENT_APP_VERSION,
      downloadUrl: null,
      releaseNotes: '',
      message: isTimeout
        ? 'Update check timed out. Please try again with a stronger connection.'
        : 'Could not reach GitHub Releases right now.',
    };
  }
}

/**
 * Starts downloading the new .apk from GitHub Releases so Android prompts an in-place update
 * (keeping all existing on-device SQLite data intact).
 *
 * Expects: downloadUrl (string)
 * Returns: { started: boolean, message: string }
 */
export function downloadAndInstallUpdate(downloadUrl) {
  if (!downloadUrl || typeof downloadUrl !== 'string') {
    return { started: false, message: 'No APK download link was provided.' };
  }

  // Only allow trusted GitHub release/asset HTTPS links
  const isTrustedGithubUrl =
    downloadUrl.startsWith('https://github.com/') ||
    downloadUrl.startsWith('https://objects.githubusercontent.com/');

  if (!isTrustedGithubUrl) {
    return { started: false, message: 'Blocked untrusted download URL.' };
  }

  // Opening the .apk link lets Android's system downloader handle download + in-place update prompt
  window.open(downloadUrl, '_system');
  return {
    started: true,
    message: 'Downloading update APK — tap the downloaded file notification to update.',
  };
}
