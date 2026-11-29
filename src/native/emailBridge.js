import { isNativeApp } from './storageBridge';
import { parseSmsAlerts, scrubPii } from '../utils/dataParser';

// Gmail API query: only fetch banking/utility/statement emails from the last 180 days
const GMAIL_BANK_QUERY =
  'newer_than:180d (debited OR credited OR UPI OR "bank statement" OR "electricity bill" OR IMPS OR NEFT)';

// Small batch size keeps RAM usage tiny even on older phones
const EMAIL_BATCH_SIZE = 15;

/**
 * Helper to check if the device currently has an internet connection.
 */
function isDeviceOffline() {
  return typeof navigator !== 'undefined' && navigator.onLine === false;
}

/**
 * Decodes Gmail's URL-safe base64 email body into readable plain text.
 */
function decodeBase64Url(encoded = '') {
  try {
    const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(base64);
    return decodeURIComponent(
      binary
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
  } catch {
    return '';
  }
}

/**
 * Extracts plain text from a Gmail API message payload without retaining HTML bloat.
 */
function extractEmailPlainText(payload, fallbackSnippet = '') {
  if (!payload) return fallbackSnippet;

  if (payload.mimeType === 'text/plain' && payload.body?.data) {
    return decodeBase64Url(payload.body.data);
  }

  if (Array.isArray(payload.parts)) {
    for (const part of payload.parts) {
      const found = extractEmailPlainText(part, '');
      if (found) return found;
    }
  }

  // Fallback to stripped HTML or snippet
  if (payload.body?.data) {
    const html = decodeBase64Url(payload.body.data);
    return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  }

  return fallbackSnippet;
}

/**
 * One-Tap Email Sync: connects directly from the user's device to Gmail (no middleman server),
 * fetches matching bank alert emails in small batches, scrubs PII, and returns parsed transactions.
 *
 * Expects: { accessToken?: string, maxEmails?: number, onProgress?: (done, total) => void }
 * Returns: Promise<{
 *   success: boolean,
 *   transactions: Array,
 *   fetchedCount: number,
 *   offline?: boolean,
 *   needsAuth?: boolean,
 *   syncedAt?: number,
 *   message: string
 * }>
 */
export async function syncBankEmails({ accessToken = '', maxEmails = 45, onProgress } = {}) {
  // 1. Emails live on mail servers, so handle offline mode clearly without crashing
  if (isDeviceOffline()) {
    return {
      success: false,
      offline: true,
      transactions: [],
      fetchedCount: 0,
      message:
        'You are offline. Connect briefly to sync Gmail alerts, or import a saved .eml / PDF statement offline.',
    };
  }

  // 2. Require a read-only Gmail OAuth access token from Google Sign-In
  if (!accessToken) {
    return {
      success: false,
      needsAuth: true,
      transactions: [],
      fetchedCount: 0,
      message: isNativeApp()
        ? 'Grant read-only Gmail access when prompted to fetch bank alert emails straight to your phone.'
        : 'Sign in with Gmail read-only permission or paste/upload your statement offline.',
    };
  }

  try {
    // 3. List only matching message IDs first (very lightweight JSON response)
    const listUrl = `https://gmail.googleapis.com/gmail/v1/users/me/messages?q=${encodeURIComponent(
      GMAIL_BANK_QUERY
    )}&maxResults=${Math.min(100, maxEmails)}`;

    const listRes = await fetch(listUrl, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (listRes.status === 401 || listRes.status === 403) {
      return {
        success: false,
        needsAuth: true,
        transactions: [],
        fetchedCount: 0,
        message: 'Gmail authorization expired or was denied. Please reconnect Google access.',
      };
    }

    if (!listRes.ok) {
      throw new Error(`Gmail API returned status ${listRes.status}`);
    }

    const listData = await listRes.json();
    const messageRefs = Array.isArray(listData?.messages) ? listData.messages : [];

    if (messageRefs.length === 0) {
      return {
        success: true,
        transactions: [],
        fetchedCount: 0,
        syncedAt: Date.now(),
        message: 'No bank or UPI alert emails found in the last 6 months.',
      };
    }

    // 4. Fetch & parse in small batches so raw email bodies are immediately discarded from RAM
    const allTransactions = [];
    for (let i = 0; i < messageRefs.length; i += EMAIL_BATCH_SIZE) {
      const batch = messageRefs.slice(i, i + EMAIL_BATCH_SIZE);

      const batchDetails = await Promise.all(
        batch.map(async (ref) => {
          try {
            const msgRes = await fetch(
              `https://gmail.googleapis.com/gmail/v1/users/me/messages/${ref.id}?format=full`,
              { headers: { Authorization: `Bearer ${accessToken}` } }
            );
            if (!msgRes.ok) return null;
            return await msgRes.json();
          } catch {
            return null;
          }
        })
      );

      for (const msg of batchDetails) {
        if (!msg) continue;
        const rawText = extractEmailPlainText(msg.payload, msg.snippet || '');
        const cleanText = scrubPii(rawText);
        if (!cleanText || cleanText.length < 15) continue;

        const parsed = parseSmsAlerts(cleanText);
        const isoDate =
          msg.internalDate && !isNaN(Number(msg.internalDate))
            ? new Date(Number(msg.internalDate)).toISOString().slice(0, 10)
            : undefined;

        parsed.forEach((tx, subIdx) => {
          allTransactions.push({
            ...tx,
            id: `tx-email-${msg.id}-${subIdx}`,
            date: isoDate || tx.date,
            source: 'Email',
          });
        });
      }

      if (typeof onProgress === 'function') {
        onProgress(Math.min(i + batch.length, messageRefs.length), messageRefs.length);
      }
    }

    return {
      success: true,
      transactions: allTransactions,
      fetchedCount: messageRefs.length,
      syncedAt: Date.now(),
      message: `Synced ${allTransactions.length} transactions from ${messageRefs.length} bank alert emails.`,
    };
  } catch (err) {
    return {
      success: false,
      offline: isDeviceOffline(),
      transactions: [],
      fetchedCount: 0,
      message: err?.message || 'Unable to sync bank emails right now.',
    };
  }
}

/**
 * 100% Offline Helper: Parses exported .eml or copied bank alert email text locally without internet.
 * Expects: rawEmailText (string)
 * Returns: Array of sanitized transaction objects tagged with source: 'Email'
 */
export function parseOfflineEmailText(rawEmailText = '') {
  if (!rawEmailText || !rawEmailText.trim()) return [];
  // Strip HTML tags if user pasted an HTML email, then redact PII
  const plainText = rawEmailText.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const scrubbed = scrubPii(plainText);
  const parsed = parseSmsAlerts(scrubbed);
  return parsed.map((tx, idx) => ({
    ...tx,
    id: `tx-eml-${Date.now()}-${idx}`,
    source: 'Email',
  }));
}
