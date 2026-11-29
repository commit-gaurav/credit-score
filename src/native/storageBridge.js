import { Capacitor } from '@capacitor/core';
import { CapacitorSQLite } from '@capacitor-community/sqlite';

// Name of the single private SQLite database file stored on the Android phone
const DB_NAME = 'altscore_local';

// Keys belonging to CreditContext so clearAllData() wipes everything cleanly
export const CREDIT_STORAGE_KEYS = {
  TRANSACTIONS: 'altscore_real_transactions_v2',
  ACCOUNTS: 'altscore_accounts_v2',
  SELECTED_ACCOUNT: 'altscore_selected_account_v2',
  LIQUID_BALANCE: 'altscore_liquid_balance_v2',
  SIMULATED: 'altscore_simulated_metrics_v2',
  IS_INGESTED: 'altscore_is_ingested_v2',
  FILE_NAME: 'altscore_file_name_v2',
};

// Internal flags to keep database setup and concurrent writes safe
let initPromise = null;
let dbInitialized = false;
// Simple sequential queue so parallel React saves never collide on a single SQLite transaction
let writeQueue = Promise.resolve();

/**
 * Returns true ONLY when running inside the compiled Android/iOS Capacitor app.
 * On the website (Chrome, Safari, Edge, localhost), this returns false.
 */
export function isNativeApp() {
  return Capacitor.isNativePlatform();
}

/**
 * Builds a scoped key name so multiple local/Google accounts on the same phone
 * keep completely separate credit histories and simulator states.
 */
function buildScopedKey(key, scopeKey = 'default') {
  if (!scopeKey || scopeKey === 'default') return key;
  return `${scopeKey}::${key}`;
}

/**
 * Helper to check if a given storage key maps to our structured `transactions` table.
 */
function isTransactionsKey(key) {
  return key === 'transactions' || key === CREDIT_STORAGE_KEYS.TRANSACTIONS;
}

/**
 * Queues write operations one-by-one so SQLite never receives overlapping transactions.
 */
function enqueueWrite(task) {
  const next = writeQueue.then(task, task);
  writeQueue = next.catch(() => {});
  return next;
}

/**
 * Runs a single SQL write/DDL statement on the native SQLite database.
 */
async function runSingleSql(statement, values = [], useAutoTransaction = false) {
  return CapacitorSQLite.run({
    database: DB_NAME,
    statement,
    values,
    transaction: useAutoTransaction,
  });
}

/**
 * Wraps bulk SQLite writes inside an explicit BEGIN / COMMIT / ROLLBACK transaction.
 * If any statement fails halfway through, the whole batch rolls back safely.
 */
async function withNativeTransaction(workFn) {
  await CapacitorSQLite.beginTransaction({ database: DB_NAME });
  try {
    const result = await workFn();
    await CapacitorSQLite.commitTransaction({ database: DB_NAME });
    return result;
  } catch (err) {
    try {
      await CapacitorSQLite.rollbackTransaction({ database: DB_NAME });
    } catch {
      // Ignore rollback errors if connection was already closed
    }
    throw err;
  }
}

/**
 * Initializes on-device storage:
 * - On Website: immediately returns without touching native SQLite.
 * - On Android: opens `altscore_local.db` and creates tables if they do not exist yet.
 */
export async function initStorage() {
  if (!isNativeApp()) {
    return { native: false, ready: true };
  }

  if (dbInitialized) {
    return { native: true, ready: true };
  }

  // Share one initialization promise if multiple components call initStorage() at startup
  if (initPromise) {
    return initPromise;
  }

  initPromise = (async () => {
    try {
      // 1. Check if the SQLite database connection is already open (e.g. after hot reload)
      let isOpen = false;
      try {
        const openRes = await CapacitorSQLite.isDBOpen({ database: DB_NAME });
        isOpen = Boolean(openRes?.result);
      } catch {
        isOpen = false;
      }

      // 2. Create connection & open the database file on phone storage if not open yet
      if (!isOpen) {
        try {
          await CapacitorSQLite.createConnection({
            database: DB_NAME,
            version: 1,
            encrypted: false,
            mode: 'no-encryption',
            readonly: false,
          });
        } catch (connErr) {
          // Ignore error if connection already exists in Capacitor's native registry
          const msg = String(connErr?.message || connErr || '');
          if (!msg.toLowerCase().includes('already exists')) {
            throw connErr;
          }
        }
        await CapacitorSQLite.open({ database: DB_NAME, readonly: false });
      }

      // 3. Create tables cleanly — strictly one SQL statement per call
      await runSingleSql(
        `CREATE TABLE IF NOT EXISTS transactions (
          id TEXT PRIMARY KEY,
          date TEXT NOT NULL,
          description TEXT NOT NULL,
          category TEXT,
          type TEXT NOT NULL,
          amount REAL NOT NULL,
          status TEXT,
          periodic INTEGER DEFAULT 0,
          cadence TEXT,
          account TEXT,
          owner_key TEXT DEFAULT 'default',
          raw_json TEXT
        )`,
        [],
        true
      );

      // Migrate older installs smoothly if `transactions` was created before `owner_key`
      try {
        await runSingleSql(
          `ALTER TABLE transactions ADD COLUMN owner_key TEXT DEFAULT 'default'`,
          [],
          true
        );
      } catch {
        // Column already exists on fresh or migrated DBs — safe to ignore
      }

      await runSingleSql(
        `CREATE TABLE IF NOT EXISTS app_state (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL,
          updated_at INTEGER NOT NULL
        )`,
        [],
        true
      );

      await runSingleSql(
        `CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date)`,
        [],
        true
      );

      await runSingleSql(
        `CREATE INDEX IF NOT EXISTS idx_transactions_owner ON transactions(owner_key)`,
        [],
        true
      );

      dbInitialized = true;
      return { native: true, ready: true };
    } catch (err) {
      console.error('[storageBridge] Failed to initialize SQLite:', err);
      initPromise = null;
      return { native: true, ready: false, error: err };
    }
  })();

  return initPromise;
}

/**
 * Saves any app data item by key:
 * - On Website: writes directly to browser localStorage.
 * - On Android: saves transactions into the `transactions` SQLite table (in a transaction),
 *   and saves all other settings/metrics into the `app_state` SQLite table.
 */
export async function saveData(key, value, scopeKey = 'default') {
  const scopedKey = buildScopedKey(key, scopeKey);

  // Web fallback — keeps existing website behavior 100% unchanged while isolating per user
  if (!isNativeApp()) {
    try {
      const serialized = typeof value === 'string' ? value : JSON.stringify(value);
      localStorage.setItem(scopedKey, serialized);
    } catch (err) {
      console.warn('[storageBridge] Web localStorage save failed:', err);
    }
    return;
  }

  return enqueueWrite(async () => {
    const status = await initStorage();
    if (!status.ready) return;

    if (isTransactionsKey(key)) {
      const txList = Array.isArray(value) ? value : [];
      const ownerKey = scopeKey || 'default';
      const initStateKey = buildScopedKey('__transactions_initialized__', ownerKey);

      // Wrap bulk clear + inserts for this user scope in a single atomic SQLite transaction
      await withNativeTransaction(async () => {
        await runSingleSql('DELETE FROM transactions WHERE COALESCE(owner_key, \'default\') = ?', [ownerKey], false);

        for (const tx of txList) {
          const baseId = String(tx.id || `tx-${Date.now()}-${Math.random()}`);
          const rowId = ownerKey === 'default' ? baseId : `${ownerKey}::${baseId}`;
          await runSingleSql(
            `INSERT OR REPLACE INTO transactions
             (id, date, description, category, type, amount, status, periodic, cadence, account, owner_key, raw_json)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              rowId,
              String(tx.date || ''),
              String(tx.description || ''),
              tx.category ? String(tx.category) : '',
              String(tx.type || 'Debit'),
              Number(tx.amount) || 0,
              tx.status ? String(tx.status) : '',
              tx.periodic ? 1 : 0,
              tx.cadence ? String(tx.cadence) : '',
              tx.account ? String(tx.account) : '',
              ownerKey,
              JSON.stringify(tx),
            ],
            false
          );
        }

        // Mark that transactions have been saved at least once for this user scope
        await runSingleSql(
          'INSERT OR REPLACE INTO app_state (key, value, updated_at) VALUES (?, ?, ?)',
          [initStateKey, 'true', Date.now()],
          false
        );
      });
      return;
    }

    // Standard single-key state save into app_state
    const serialized = JSON.stringify(value);
    await runSingleSql(
      'INSERT OR REPLACE INTO app_state (key, value, updated_at) VALUES (?, ?, ?)',
      [scopedKey, serialized, Date.now()],
      true
    );
  });
}

/**
 * Loads saved data by key, returning `fallbackValue` if nothing has been saved yet.
 * - On Website: reads from localStorage.
 * - On Android: queries the local SQLite database offline.
 */
export async function loadData(key, fallbackValue = null, scopeKey = 'default') {
  const scopedKey = buildScopedKey(key, scopeKey);

  // Web fallback
  if (!isNativeApp()) {
    try {
      const raw = localStorage.getItem(scopedKey);
      if (raw === null) return fallbackValue;
      try {
        return JSON.parse(raw);
      } catch {
        return raw;
      }
    } catch {
      return fallbackValue;
    }
  }

  try {
    const status = await initStorage();
    if (!status.ready) return fallbackValue;

    if (isTransactionsKey(key)) {
      const ownerKey = scopeKey || 'default';
      const initStateKey = buildScopedKey('__transactions_initialized__', ownerKey);

      // Check if this user scope has saved transactions before
      const initFlagRes = await CapacitorSQLite.query({
        database: DB_NAME,
        statement: 'SELECT value FROM app_state WHERE key = ?',
        values: [initStateKey],
      });
      const hasInitialized = (initFlagRes?.values?.length || 0) > 0;
      if (!hasInitialized) return fallbackValue;

      const res = await CapacitorSQLite.query({
        database: DB_NAME,
        statement:
          "SELECT id, date, description, category, type, amount, status, periodic, cadence, account, raw_json FROM transactions WHERE COALESCE(owner_key, 'default') = ? ORDER BY date DESC",
        values: [ownerKey],
      });

      const rows = res?.values || [];
      return rows.map((row) => {
        if (row.raw_json) {
          try {
            return JSON.parse(row.raw_json);
          } catch {
            // Fall through to column reconstruction
          }
        }
        return {
          id: row.id,
          date: row.date,
          description: row.description,
          category: row.category,
          type: row.type,
          amount: Number(row.amount) || 0,
          status: row.status,
          periodic: Boolean(row.periodic),
          cadence: row.cadence || undefined,
          account: row.account || undefined,
        };
      });
    }

    const res = await CapacitorSQLite.query({
      database: DB_NAME,
      statement: 'SELECT value FROM app_state WHERE key = ?',
      values: [scopedKey],
    });

    const rows = res?.values || [];
    if (rows.length === 0) return fallbackValue;

    try {
      return JSON.parse(rows[0].value);
    } catch {
      return rows[0].value;
    }
  } catch (err) {
    console.warn(`[storageBridge] Failed to load "${scopedKey}" from SQLite:`, err);
    return fallbackValue;
  }
}

/**
 * Completely wipes saved financial data for the active user scope (or all scopes if omitted),
 * while preserving registered login accounts.
 */
export async function clearAllData(scopeKey = null) {
  try {
    if (scopeKey) {
      Object.values(CREDIT_STORAGE_KEYS).forEach((k) =>
        localStorage.removeItem(buildScopedKey(k, scopeKey))
      );
    } else {
      Object.values(CREDIT_STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
    }
  } catch {
    // Ignore storage errors
  }

  if (!isNativeApp()) {
    return;
  }

  return enqueueWrite(async () => {
    const status = await initStorage();
    if (!status.ready) return;

    await withNativeTransaction(async () => {
      if (scopeKey) {
        const ownerKey = scopeKey || 'default';
        await runSingleSql(
          "DELETE FROM transactions WHERE COALESCE(owner_key, 'default') = ?",
          [ownerKey],
          false
        );
        const keysToDelete = [
          ...Object.values(CREDIT_STORAGE_KEYS).map((k) => buildScopedKey(k, ownerKey)),
          buildScopedKey('__transactions_initialized__', ownerKey),
        ];
        for (const k of keysToDelete) {
          await runSingleSql('DELETE FROM app_state WHERE key = ?', [k], false);
        }
      } else {
        await runSingleSql('DELETE FROM transactions', [], false);
        for (const k of [...Object.values(CREDIT_STORAGE_KEYS), '__transactions_initialized__']) {
          await runSingleSql('DELETE FROM app_state WHERE key = ?', [k], false);
        }
      }
    });
  });
}
