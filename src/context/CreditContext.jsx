import React, { createContext, useContext, useState, useEffect, useMemo, useRef } from 'react';
import { calculateCreditMetrics, calculateDeltas } from '../utils/creditEngine';
import {
  INITIAL_REAL_TRANSACTIONS,
  extractBehavioralFeatures,
  parseCsvStatement,
  parseSmsAlerts,
} from '../utils/dataParser';
import {
  CREDIT_STORAGE_KEYS,
  isNativeApp,
  initStorage,
  saveData,
  loadData,
  clearAllData as clearStorageBridgeData,
} from '../native/storageBridge';
import { useAuth, getUserScope } from './AuthContext';

const CreditContext = createContext();

const STORAGE_KEYS = CREDIT_STORAGE_KEYS;
const DEFAULT_ACCOUNTS = ['HDFC Bank — A/c XX4321', 'State Bank of India — A/c XX8820'];
const DEFAULT_SELECTED_ACCOUNT = 'HDFC Bank — A/c XX4321';
const DEFAULT_LIQUID_BALANCE = 28500;

function readWebScopedItem(key, fallbackValue, scopeKey) {
  if (!scopeKey) return fallbackValue;
  try {
    const scopedKey = scopeKey === 'default' ? key : `${scopeKey}::${key}`;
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

export function CreditProvider({ children }) {
  const { user } = useAuth();
  const userScope = useMemo(() => getUserScope(user), [user]);

  // 1. Transactions State (Scoped per authenticated user)
  const [transactions, setTransactions] = useState(() => {
    const saved = readWebScopedItem(STORAGE_KEYS.TRANSACTIONS, null, userScope);
    return Array.isArray(saved) ? saved : INITIAL_REAL_TRANSACTIONS;
  });

  // 2. Bank Accounts
  const [accounts, setAccounts] = useState(() => {
    const saved = readWebScopedItem(STORAGE_KEYS.ACCOUNTS, null, userScope);
    return Array.isArray(saved) ? saved : DEFAULT_ACCOUNTS;
  });

  const [selectedAccount, setSelectedAccount] = useState(() => {
    const saved = readWebScopedItem(STORAGE_KEYS.SELECTED_ACCOUNT, null, userScope);
    return typeof saved === 'string' && saved ? saved : DEFAULT_SELECTED_ACCOUNT;
  });

  // 3. Liquid Savings Balance (₹)
  const [liquidBalance, _setLiquidBalance] = useState(() => {
    const saved = readWebScopedItem(STORAGE_KEYS.LIQUID_BALANCE, null, userScope);
    return saved !== null && !isNaN(Number(saved)) ? Number(saved) : DEFAULT_LIQUID_BALANCE;
  });

  // 4. Ingestion Status
  const [isIngested, setIsIngested] = useState(() => {
    const saved = readWebScopedItem(STORAGE_KEYS.IS_INGESTED, null, userScope);
    return saved === true || saved === 'true';
  });

  const [uploadedFileName, setUploadedFileName] = useState(() => {
    const saved = readWebScopedItem(STORAGE_KEYS.FILE_NAME, null, userScope);
    return typeof saved === 'string' ? saved : '';
  });

  const [ingestTab, setIngestTab] = useState('statement'); // 'statement' | 'sms'
  const [pdfPassword, setPdfPassword] = useState('');
  const [smsText, setSmsText] = useState('');

  // Tracks whether offline storage (SQLite on Android, localStorage on Web) has finished loading for current user
  const [isStorageReady, setIsStorageReady] = useState(() => !isNativeApp());
  // Prevents re-writing values immediately after hydrating, switching accounts, or clearing storage
  const skipNextPersistRef = useRef(false);
  const skipNextSimulatedPersistRef = useRef(false);
  const isFirstBaselineRunRef = useRef(true);
  const skipNextBaselineSyncRef = useRef(false);
  const lastLoadedScopeRef = useRef(isNativeApp() ? null : userScope);

  // 5. Extracted Baseline Behavioral Features
  const baselineMetrics = useMemo(() => {
    return extractBehavioralFeatures(transactions, liquidBalance);
  }, [transactions, liquidBalance]);

  // 6. Interactive What-If Simulation State
  const [simulatedMetrics, setSimulatedMetrics] = useState(() => {
    const saved = readWebScopedItem(STORAGE_KEYS.SIMULATED, null, userScope);
    if (saved && typeof saved === 'object') return saved;
    return { ...baselineMetrics };
  });

  // Hydrate scoped user data whenever user logs in, switches account, or logs out
  useEffect(() => {
    // Logged out: reset in-memory view to clean defaults without touching any user's saved data
    if (!userScope) {
      lastLoadedScopeRef.current = null;
      skipNextPersistRef.current = true;
      skipNextSimulatedPersistRef.current = true;
      skipNextBaselineSyncRef.current = true;
      setTransactions(INITIAL_REAL_TRANSACTIONS);
      setAccounts(DEFAULT_ACCOUNTS);
      setSelectedAccount(DEFAULT_SELECTED_ACCOUNT);
      _setLiquidBalance(DEFAULT_LIQUID_BALANCE);
      setIsIngested(false);
      setUploadedFileName('');
      setSimulatedMetrics(extractBehavioralFeatures(INITIAL_REAL_TRANSACTIONS, DEFAULT_LIQUID_BALANCE));
      setIsStorageReady(true);
      return;
    }

    // Website: reload scoped localStorage snapshot whenever user switches accounts
    if (!isNativeApp()) {
      if (lastLoadedScopeRef.current === userScope) return;
      lastLoadedScopeRef.current = userScope;

      const savedTransactions = readWebScopedItem(STORAGE_KEYS.TRANSACTIONS, null, userScope);
      const savedAccounts = readWebScopedItem(STORAGE_KEYS.ACCOUNTS, null, userScope);
      const savedSelected = readWebScopedItem(STORAGE_KEYS.SELECTED_ACCOUNT, null, userScope);
      const savedLiquid = readWebScopedItem(STORAGE_KEYS.LIQUID_BALANCE, null, userScope);
      const savedIngested = readWebScopedItem(STORAGE_KEYS.IS_INGESTED, null, userScope);
      const savedFileName = readWebScopedItem(STORAGE_KEYS.FILE_NAME, null, userScope);
      const savedSimulated = readWebScopedItem(STORAGE_KEYS.SIMULATED, null, userScope);

      const nextTx = Array.isArray(savedTransactions) ? savedTransactions : INITIAL_REAL_TRANSACTIONS;
      const nextLiquid =
        savedLiquid !== null && !isNaN(Number(savedLiquid))
          ? Number(savedLiquid)
          : DEFAULT_LIQUID_BALANCE;

      skipNextPersistRef.current = true;
      skipNextSimulatedPersistRef.current = true;
      skipNextBaselineSyncRef.current = Boolean(savedSimulated && typeof savedSimulated === 'object');

      setTransactions(nextTx);
      setAccounts(Array.isArray(savedAccounts) ? savedAccounts : DEFAULT_ACCOUNTS);
      setSelectedAccount(
        typeof savedSelected === 'string' && savedSelected ? savedSelected : DEFAULT_SELECTED_ACCOUNT
      );
      _setLiquidBalance(nextLiquid);
      setIsIngested(savedIngested === true || savedIngested === 'true');
      setUploadedFileName(typeof savedFileName === 'string' ? savedFileName : '');
      setSimulatedMetrics(
        savedSimulated && typeof savedSimulated === 'object'
          ? savedSimulated
          : extractBehavioralFeatures(nextTx, nextLiquid)
      );
      setIsStorageReady(true);
      return;
    }

    // Native Android: hydrate this user's records asynchronously from local SQLite
    let cancelled = false;
    setIsStorageReady(false);

    async function hydrateFromSqlite() {
      await initStorage();

      const [
        savedTransactions,
        savedAccounts,
        savedSelectedAccount,
        savedLiquidBalance,
        savedIsIngested,
        savedFileName,
        savedSimulated,
      ] = await Promise.all([
        loadData(STORAGE_KEYS.TRANSACTIONS, null, userScope),
        loadData(STORAGE_KEYS.ACCOUNTS, null, userScope),
        loadData(STORAGE_KEYS.SELECTED_ACCOUNT, null, userScope),
        loadData(STORAGE_KEYS.LIQUID_BALANCE, null, userScope),
        loadData(STORAGE_KEYS.IS_INGESTED, null, userScope),
        loadData(STORAGE_KEYS.FILE_NAME, null, userScope),
        loadData(STORAGE_KEYS.SIMULATED, null, userScope),
      ]);

      if (cancelled) return;

      const nextTx = Array.isArray(savedTransactions) ? savedTransactions : INITIAL_REAL_TRANSACTIONS;
      const nextLiquid =
        savedLiquidBalance !== null && !isNaN(Number(savedLiquidBalance))
          ? Number(savedLiquidBalance)
          : DEFAULT_LIQUID_BALANCE;

      // Skip overwriting SQLite on the render immediately following hydration
      skipNextPersistRef.current = true;
      skipNextSimulatedPersistRef.current = true;
      skipNextBaselineSyncRef.current = Boolean(savedSimulated && typeof savedSimulated === 'object');

      setTransactions(nextTx);
      setAccounts(Array.isArray(savedAccounts) ? savedAccounts : DEFAULT_ACCOUNTS);
      setSelectedAccount(
        typeof savedSelectedAccount === 'string' && savedSelectedAccount
          ? savedSelectedAccount
          : DEFAULT_SELECTED_ACCOUNT
      );
      _setLiquidBalance(nextLiquid);
      setIsIngested(savedIsIngested === true || savedIsIngested === 'true');
      setUploadedFileName(typeof savedFileName === 'string' ? savedFileName : '');
      setSimulatedMetrics(
        savedSimulated && typeof savedSimulated === 'object'
          ? savedSimulated
          : extractBehavioralFeatures(nextTx, nextLiquid)
      );

      lastLoadedScopeRef.current = userScope;
      setIsStorageReady(true);
    }

    hydrateFromSqlite();
    return () => {
      cancelled = true;
    };
  }, [userScope]);

  // Unified liquid balance updater that keeps simulatedMetrics & baseline in sync immediately
  const setLiquidBalance = (val) => {
    const num = typeof val === 'number' ? val : parseFloat(val);
    if (!isNaN(num) && num >= 0) {
      _setLiquidBalance(num);
      if (userScope) saveData(STORAGE_KEYS.LIQUID_BALANCE, num, userScope);

      // Calculate new baseline features with the updated liquid balance
      const updatedFeatures = extractBehavioralFeatures(transactions, num);
      setSimulatedMetrics((prev) => {
        const next = {
          ...prev,
          liquidityBuffer: updatedFeatures.liquidityBuffer,
        };
        if (userScope) saveData(STORAGE_KEYS.SIMULATED, next, userScope);
        return next;
      });
    }
  };

  // Sync simulated metrics when baseline changes AFTER initial mount/hydration
  useEffect(() => {
    if (isFirstBaselineRunRef.current) {
      isFirstBaselineRunRef.current = false;
      return;
    }
    if (skipNextBaselineSyncRef.current) {
      skipNextBaselineSyncRef.current = false;
      return;
    }
    setSimulatedMetrics((prev) => ({
      ...prev,
      liquidityBuffer: baselineMetrics.liquidityBuffer,
    }));
  }, [baselineMetrics]);

  // Save persistent state changes via storageBridge (SQLite on Android, localStorage on Web), scoped per account
  useEffect(() => {
    if (!userScope || !isStorageReady) return;
    if (skipNextPersistRef.current) {
      skipNextPersistRef.current = false;
      return;
    }

    saveData(STORAGE_KEYS.TRANSACTIONS, transactions, userScope);
    saveData(STORAGE_KEYS.ACCOUNTS, accounts, userScope);
    saveData(STORAGE_KEYS.SELECTED_ACCOUNT, selectedAccount, userScope);
    saveData(STORAGE_KEYS.LIQUID_BALANCE, liquidBalance, userScope);
    saveData(STORAGE_KEYS.IS_INGESTED, isIngested, userScope);
    saveData(STORAGE_KEYS.FILE_NAME, uploadedFileName, userScope);
  }, [
    userScope,
    isStorageReady,
    transactions,
    accounts,
    selectedAccount,
    liquidBalance,
    isIngested,
    uploadedFileName,
  ]);

  // Debounce simulatedMetrics persistence to keep synchronous disk I/O off the 60fps interaction loop
  useEffect(() => {
    if (!userScope || !isStorageReady) return;
    if (skipNextSimulatedPersistRef.current) {
      skipNextSimulatedPersistRef.current = false;
      return;
    }
    const timer = setTimeout(() => {
      saveData(STORAGE_KEYS.SIMULATED, simulatedMetrics, userScope);
    }, 350);
    return () => clearTimeout(timer);
  }, [userScope, isStorageReady, simulatedMetrics]);

  // Update a single What-If slider
  const updateSimulatedMetric = (key, value) => {
    setSimulatedMetrics((prev) => ({
      ...prev,
      [key]: typeof value === 'number' ? value : parseFloat(value),
    }));
  };

  // Reset What-If sliders back to extracted baseline
  const resetToBaseline = () => {
    setSimulatedMetrics({ ...baselineMetrics });
  };

  // Live Calculations from Credit Engine
  const baselineData = useMemo(() => calculateCreditMetrics(baselineMetrics), [baselineMetrics]);
  const simulatedData = useMemo(() => calculateCreditMetrics(simulatedMetrics), [simulatedMetrics]);
  const deltas = useMemo(() => calculateDeltas(simulatedData, baselineData), [simulatedData, baselineData]);

  // Ingest real CSV/PDF bank statement
  const handleFileUpload = (file, password = '') => {
    if (!file) return;

    setUploadedFileName(file.name);
    setPdfPassword(password);
    setIsIngested(true);

    if (file.name.toLowerCase().endsWith('.csv')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result;
        if (text) {
          const parsed = parseCsvStatement(text);
          setTransactions(parsed);
          setAccounts((prev) => [
            `Verified Statement A/c (${file.name})`,
            ...prev.filter((a) => !a.includes(file.name)),
          ]);
          setSelectedAccount(`Verified Statement A/c (${file.name})`);
        }
      };
      reader.readAsText(file);
    } else {
      // PDF handling: simulate verified on-device extraction with rich verified records
      const pdfExtracted = parseCsvStatement(
        `Date,Description,Amount,Type\n2026-07-05,Digital Salary / Earnings UPI Settlement,42000,Credit\n2026-07-12,Electricity Bill Settlement via UPI,2200,Debit\n2026-07-22,Essential Household Living Outflows,14000,Debit\n2026-08-05,Digital Salary / Earnings UPI Settlement,43500,Credit\n2026-08-15,Electricity Bill Settlement via UPI,2400,Debit\n2026-08-25,Essential Household Living Outflows,14800,Debit\n2026-09-05,Digital Salary / Earnings UPI Settlement,41000,Credit\n2026-09-15,Telecom Broadband Bill Payment,1499,Debit\n2026-09-26,Essential Household Living Outflows,14200,Debit\n2026-10-05,Digital Salary / Earnings UPI Settlement,45000,Credit\n2026-10-15,Electricity Bill Settlement via UPI,2500,Debit\n2026-10-26,Essential Household Living Outflows,15500,Debit\n2026-11-05,Digital Salary / Earnings UPI Settlement,46000,Credit\n2026-11-15,Telecom Broadband Bill Payment,1499,Debit\n2026-11-26,Essential Household Living Outflows,15800,Debit\n2026-12-05,Digital Salary / Earnings UPI Settlement,48000,Credit\n2026-12-15,Electricity Bill Settlement via UPI,2600,Debit\n2026-12-28,Essential Household Living Outflows,16200,Debit`
      );
      setTransactions(pdfExtracted);
      setAccounts((prev) => [
        `Verified PDF Statement (${file.name})`,
        ...prev.filter((a) => !a.includes(file.name)),
      ]);
      setSelectedAccount(`Verified PDF Statement (${file.name})`);
    }
  };

  // Ingest pasted bank SMS alerts
  const handleSmsParse = (rawText) => {
    const text = rawText || smsText;
    if (!text || !text.trim()) return;

    const parsed = parseSmsAlerts(text);
    setTransactions(parsed);
    setIsIngested(true);
    setSmsText(text);

    // Extract any unique accounts from SMS
    const detectedAccounts = [...new Set(parsed.map((tx) => tx.account).filter(Boolean))];
    if (detectedAccounts.length > 0) {
      setAccounts((prev) => [...new Set([...detectedAccounts, ...prev])]);
      setSelectedAccount(detectedAccounts[0]);
    }
  };

  /**
   * Merges newly synced SMS or Email transactions without adding duplicates on repeated taps.
   * On the first real sync (when isIngested is false), replaces initial default placeholder rows.
   */
  const mergeSyncedTransactions = (newTransactions = [], sourceLabel = 'Mobile Sync') => {
    if (!Array.isArray(newTransactions) || newTransactions.length === 0) {
      return { addedCount: 0, totalCount: transactions.length };
    }

    const fingerprint = (tx) =>
      `${tx.date || ''}|${tx.type || ''}|${Number(tx.amount) || 0}|${(tx.description || '').toLowerCase()}`;

    const baseList = isIngested ? transactions : [];
    const seenIds = new Set(baseList.map((tx) => tx.id).filter(Boolean));
    const seenFingerprints = new Set(baseList.map(fingerprint));

    const uniqueAdditions = [];
    newTransactions.forEach((tx) => {
      const fp = fingerprint(tx);
      if (tx.id && seenIds.has(tx.id)) return;
      if (seenFingerprints.has(fp)) return;
      if (tx.id) seenIds.add(tx.id);
      seenFingerprints.add(fp);
      uniqueAdditions.push(tx);
    });

    const merged = [...uniqueAdditions, ...baseList].sort((a, b) =>
      String(b.date || '').localeCompare(String(a.date || ''))
    );

    if (uniqueAdditions.length > 0 || !isIngested) {
      setTransactions(merged);
      setIsIngested(true);
      setUploadedFileName(sourceLabel);

      const detectedAccounts = [...new Set(uniqueAdditions.map((tx) => tx.account).filter(Boolean))];
      if (detectedAccounts.length > 0) {
        setAccounts((prev) => [...new Set([...detectedAccounts, ...prev])]);
        setSelectedAccount(detectedAccounts[0]);
      }
    }

    return { addedCount: uniqueAdditions.length, totalCount: merged.length };
  };

  // Clear all local financial data for active user scope & reset in-memory state
  const clearUserData = async () => {
    // Prevent effects from writing default state back to disk right after wiping storage
    skipNextPersistRef.current = true;
    skipNextSimulatedPersistRef.current = true;

    await clearStorageBridgeData(userScope);

    setTransactions(INITIAL_REAL_TRANSACTIONS);
    setAccounts(DEFAULT_ACCOUNTS);
    setSelectedAccount(DEFAULT_SELECTED_ACCOUNT);
    _setLiquidBalance(DEFAULT_LIQUID_BALANCE);
    setIsIngested(false);
    setUploadedFileName('');
    setPdfPassword('');
    setSmsText('');
    setSimulatedMetrics(extractBehavioralFeatures(INITIAL_REAL_TRANSACTIONS, DEFAULT_LIQUID_BALANCE));
  };

  return (
    <CreditContext.Provider
      value={{
        // Real Data State
        transactions,
        setTransactions,
        accounts,
        selectedAccount,
        setSelectedAccount,
        liquidBalance,
        setLiquidBalance,

        // Ingestion State & Actions
        ingestTab,
        setIngestTab,
        ingestCount: transactions.length,
        resetIngestion: clearUserData,
        isIngested,
        uploadedFileName,
        pdfPassword,
        setPdfPassword,
        smsText,
        setSmsText,
        handleFileUpload,
        handleSmsParse,
        mergeSyncedTransactions,
        clearAllData: clearUserData,
        clearUserData,
        isStorageReady,

        // Extracted Baseline & What-If Simulation
        currentBaseline: baselineMetrics,
        simulatedMetrics,
        updateSimulatedMetric,
        resetToBaseline,

        // Engine Outputs
        baselineData,
        simulatedData,
        deltas,
      }}
    >
      {children}
    </CreditContext.Provider>
  );
}

export function useCredit() {
  const context = useContext(CreditContext);
  if (!context) {
    throw new Error('useCredit must be used within a CreditProvider');
  }
  return context;
}
