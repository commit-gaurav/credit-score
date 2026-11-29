import { registerPlugin } from '@capacitor/core';
import { isNativeApp } from './storageBridge';
import { parseSmsAlerts, scrubPii } from '../utils/dataParser';

/**
 * Connect JavaScript to our native Kotlin plugin registered in MainActivity.java.
 * On the website, Capacitor creates a harmless stub (we guard calls with isNativeApp()).
 */
const SmsReader = registerPlugin('SmsReader');

// Keywords that identify genuine bank/UPI transaction alerts vs. spam or personal chats
const BANK_SMS_KEYWORDS =
  /\b(debited|credited|upi|imps|neft|rtgs|a\/c|acct|account|rs\.?|inr|spent|withdrawn|deposited|bill|electricity|bescom|tata power|broadband|avl bal|available balance)\b/i;

/**
 * Checks/requests Android READ_SMS permission at runtime.
 * Expects: nothing.
 * Returns: Promise<{ granted: boolean, status: string, message?: string }>
 */
export async function requestSmsPermission() {
  if (!isNativeApp()) {
    return {
      granted: false,
      status: 'unavailable',
      message: 'Automatic SMS scanning is only available in the Android app. On the website, please paste SMS alerts manually or upload a CSV/PDF.',
    };
  }

  try {
    const res = await SmsReader.requestSmsPermission();
    const granted = Boolean(res?.granted);
    return {
      granted,
      status: res?.status || (granted ? 'granted' : 'denied'),
      message: granted
        ? 'SMS permission granted.'
        : 'SMS permission was denied. You can allow SMS access in Android Settings.',
    };
  } catch (err) {
    return {
      granted: false,
      status: 'error',
      message: err?.message || 'Could not request SMS permission.',
    };
  }
}

/**
 * One-Tap SMS Sync: fetches the last 6 months of SMS from Android offline,
 * filters for bank/UPI alerts, masks sensitive PII, and parses them into ledger transactions.
 *
 * Expects: optional { months = 6 }
 * Returns: Promise<{
 *   success: boolean,
 *   transactions: Array,
 *   rawCount: number,
 *   matchedCount: number,
 *   permissionDenied?: boolean,
 *   syncedAt?: number,
 *   message: string
 * }>
 */
export async function syncBankSms({ months = 6 } = {}) {
  // 1. Protect the website from calling Android-only native SMS code
  if (!isNativeApp()) {
    return {
      success: false,
      transactions: [],
      rawCount: 0,
      matchedCount: 0,
      message: 'One-Tap SMS Sync works inside the Android app. On the website, use manual SMS paste or file upload.',
    };
  }

  // 2. Ask for READ_SMS permission cleanly first
  const perm = await requestSmsPermission();
  if (!perm.granted) {
    return {
      success: false,
      permissionDenied: true,
      transactions: [],
      rawCount: 0,
      matchedCount: 0,
      message: perm.message,
    };
  }

  try {
    // 3. Call our Kotlin plugin to query content://sms/inbox (100% offline)
    const response = await SmsReader.readRecentSms({ months });
    const rawMessages = Array.isArray(response?.messages) ? response.messages : [];

    // 4. Keep only messages that look like bank/UPI alerts and ignore personal 10-digit mobile senders
    const bankMessages = rawMessages.filter((msg) => {
      const address = String(msg?.address || '').trim();
      const body = String(msg?.body || '').trim();
      if (!body || body.length < 15) return false;
      if (/^(\+91)?[6-9]\d{9}$/.test(address)) return false;
      return BANK_SMS_KEYWORDS.test(body);
    });

    if (bankMessages.length === 0) {
      return {
        success: true,
        transactions: [],
        rawCount: rawMessages.length,
        matchedCount: 0,
        syncedAt: Date.now(),
        message:
          rawMessages.length === 0
            ? 'Your SMS inbox had no messages in the last 6 months.'
            : `Scanned ${rawMessages.length} SMS messages, but found no bank or UPI transaction alerts.`,
      };
    }

    // 5. Parse each matched SMS safely through our existing PII-scrubbing parser
    const transactions = [];
    bankMessages.forEach((msg, idx) => {
      const cleanedBody = scrubPii(String(msg.body || ''));
      const parsedList = parseSmsAlerts(cleanedBody);
      const isoDate =
        msg.date && !isNaN(Number(msg.date))
          ? new Date(Number(msg.date)).toISOString().slice(0, 10)
          : undefined;

      parsedList.forEach((tx, subIdx) => {
        transactions.push({
          ...tx,
          // Stable unique ID so re-syncing never duplicates the exact same SMS
          id: `tx-sms-${msg.date || idx}-${idx}-${subIdx}`,
          date: isoDate || tx.date,
          source: 'SMS',
          sender: scrubPii(String(msg.address || 'BANK')),
        });
      });
    });

    return {
      success: true,
      transactions,
      rawCount: rawMessages.length,
      matchedCount: bankMessages.length,
      syncedAt: Date.now(),
      message: `Synced ${transactions.length} verified transactions from ${bankMessages.length} bank SMS alerts.`,
    };
  } catch (err) {
    return {
      success: false,
      transactions: [],
      rawCount: 0,
      matchedCount: 0,
      message: err?.message || 'Failed to read SMS inbox safely.',
    };
  }
}
