# AltScore AI — Android Mobile App Master Plan (`app.md`)

> **Status:** Planning Phase (Draft v1.0)  
> **Scope:** Native-wrapped Android Application (`.apk` / `.aab`) sharing core business logic, ML scoring, and Earthy Neumorphic UI with the AltScore AI web app, upgraded with **100% on-device encrypted storage**, **offline ML execution**, **one-tap SMS & Email ingestion**, **GitHub Releases in-app updates**, and **mobile-app-specific UI changes**.

---

## 1. Core Principles & Non-Negotiable Rules

1. **100% On-Device Storage (Zero Cloud Uploads):**
   * Raw SMS alerts, email text, bank statements, and parsed transactions are **never** uploaded to any backend or third-party cloud server.
   * All financial data lives strictly inside an **encrypted SQLite database** on the user's phone.
2. **100% Offline ML Scoring & App Operation:**
   * Once data is on the phone, every feature—Credit Score calculation, What-If Simulator, Loan Eligibility & EMI Goal Planner, Transaction Ledger, and PDF Report export—works **completely offline (even in Airplane Mode)**.
3. **Manual One-Tap Sync (No Background Auto-Sync):**
   * No silent background battery drain or hidden scraping.
   * Users explicitly tap **"Sync Messages"** or **"Sync Emails"** when they want to ingest new transactions.
4. **Website Isolation Guarantee:**
   * All app code lives cleanly inside `D:\credit project` without breaking or bloating the website.
   * `npm run dev` / `npm run build` continues to run and deploy the website independently.
5. **Design System Lock (`GEMINI.md`):**
   * Light Mode Only (`#E6E4DF` warm stone canvas, `#D9DDD8` navigation chrome, Sage `#3F6F58`, Slate-Cobalt `#2F5D8A`, Warm Ochre `#B87D28`, Warm Terracotta `#B85D40`).
   * `Plus Jakarta Sans` typography, `tabular-nums` on all numbers/currency, minimum `48px` touch targets, and zero duplicate controls.

---

## 2. Technology Stack & Architectural Decisions

| Layer | Selected Technology | Why Selected | Alternatives Considered |
| :--- | :--- | :--- | :--- |
| **App Framework** | **Capacitor** (`@capacitor/core`, `@capacitor/android`) around React + Vite | Reuses ~90% of existing website code (`creditEngine.js`, `dataParser.js`, `pdfGenerators.js`, Neumorphic CSS) while letting us write real **Kotlin** plugins for Android permissions. | React Native / Flutter / Pure Kotlin (all require rewriting 100% of the UI and JS math from scratch). |
| **On-Device Database** | **Encrypted SQLite** (`@capacitor-community/sqlite` + SQLCipher) on Android; `localStorage` fallback on Web | Stores thousands of 6–24 month transactions in a fast, private, hardware-encrypted file on disk. | Plain `localStorage` (5 MB cap, unencrypted) or Firebase/Supabase (violates no-cloud rule). |
| **SMS Reader** | **Custom Kotlin Plugin (`SmsReaderPlugin.kt`)** using `Telephony.Sms.Inbox` (`READ_SMS`) | Scans the last 6 months of bank/UPI SMS **100% offline** in one tap, filtering by banking keywords inside Android's cursor (~125 KB RAM). | Manual copy-paste only (higher friction); Background `BroadcastReceiver` (excluded per user preference for one-tap sync). |
| **Email Reader** | **Direct On-Device Gmail OAuth 2.0** (batched fetch) + **Local `.eml`/PDF Import** | Connects phone directly to Gmail with **no middleman server**, fetches bank alerts in batches of 20–30, parses & saves to SQLite, and immediately clears raw email text from RAM. | Third-party aggregators like Plaid/Finbox (route emails through external servers). |
| **Offline ML Engine** | **`creditEngine.js` (Logistic Regression)** + optional **ONNX Runtime Mobile** (`.onnx`) | Runs current calibrated Logistic Regression locally in `< 1 ms` with zero internet. Future Python-trained models (`scikit-learn` / XGBoost) export to `.onnx` (~3–5 MB). | Cloud AI APIs (need internet + leak data), PyTorch Mobile / TFLite (heavier/clunkier for tabular models). |
| **App Updates (Non-Play Store)** | **GitHub Releases In-App Update Checker** + Same-Keystore `.apk` | Friends/testers tap **"Check for Updates"** inside Settings; if online, downloads new `.apk` from GitHub Releases and triggers Android's in-place update without losing SQLite data. | Play Store-only updates (requires $25 console + `READ_SMS` policy review). |

### Estimated App Footprint
* **APK Download Size:** ~12–15 MB (`~5 MB` Capacitor shell + `~1.5 MB` compiled React bundle + `~5 MB` SQLite/SQLCipher).
* **RAM Usage:** ~60–100 MB normal UI operation; only `+2 to 10 MB` temporary spike during batched one-tap SMS/Email parsing.

---

## 3. Website vs. App Separation Strategy

We use a two-level strategy so the Website and App share core logic while allowing **major UI differences** where needed:

1. **Runtime Platform Flag (`src/native/platform.js`):**
   ```js
   import { Capacitor } from '@capacitor/core';
   export const isNativeApp = Capacitor.isNativePlatform();
   ```
   Used inside shared components to toggle native features (e.g., showing One-Tap Sync buttons on Android vs. manual paste on Web).

2. **Build Target Flag (`VITE_TARGET=web` vs `VITE_TARGET=app`):**
   * `npm run dev` / `npm run build` $\rightarrow$ Website build (`VITE_TARGET=web`), ignoring `android/`.
   * `npm run build:app` $\rightarrow$ Android App build (`VITE_TARGET=app`), loading app-specific pages (e.g., `/settings` route replacing top-level `/profile` nav) and bundling into `android/` via `npx cap sync android`.

---

## 4. Planned Folder Structure (`D:\credit project`)

```text
D:\credit project\
├── src\
│   ├── pages\
│   │   ├── HomePage.jsx          [SHARED / APP-ADAPTED]
│   │   ├── LoanPage.jsx          [SHARED]
│   │   ├── YourDataPage.jsx      [MODIFIED - Adds One-Tap Sync Messages & Sync Emails on App]
│   │   ├── LedgerPage.jsx        [SHARED]
│   │   ├── ProfilePage.jsx       [SHARED - Accessed from Settings -> Profile card on App]
│   │   ├── LoginPage.jsx         [SHARED]
│   │   └── app\                  [NEW - App-only pages]
│   │       └── SettingsPage.jsx  [NEW - Replaces Profile tab in App bottom/top nav]
│   ├── native\                   [NEW - Platform bridge layer]
│   │   ├── platform.js           (Capacitor.isNativePlatform() + build target helpers)
│   │   ├── storageBridge.js      (Encrypted SQLite on Android; localStorage on Web)
│   │   ├── smsBridge.js          (Calls Kotlin SmsReaderPlugin.readBankMessages())
│   │   ├── emailBridge.js        (Direct Gmail OAuth batched sync + .eml parser)
│   │   └── updateBridge.js       (Checks GitHub Releases version.json & installs .apk)
│   ├── context\
│   │   └── CreditContext.jsx     [MODIFIED - Uses storageBridge + exposes syncSms/syncEmails/clearAllData]
│   ├── utils\
│   │   ├── dataParser.js         [EXISTING - scrubPii(), parseSmsAlerts(), extractBehavioralFeatures()]
│   │   ├── creditEngine.js       [EXISTING - calculateCreditMetrics(), calculateLoanEmi(), etc.]
│   │   └── pdfGenerators.js      [EXISTING - Offline PDF generation]
│   └── App.jsx                   [MODIFIED - Registers /settings route for App target]
│
├── android\                      [NEW - Auto-generated by Capacitor, ignored by Vite]
│   └── app\src\main\
│       ├── AndroidManifest.xml   (READ_SMS, REQUEST_INSTALL_PACKAGES for GitHub APK updates)
│       └── java\com\altscore\ai\
│           └── SmsReaderPlugin.kt [NEW - Kotlin plugin reading 6-month filtered SMS offline]
│
├── capacitor.config.json         [NEW - appId: "com.altscore.ai", webDir: "dist"]
├── package.json                  [MODIFIED - Adds Capacitor, SQLite & build:app scripts]
└── app.md                        [THIS PLAN]
```

---

## 5. Complete End-to-End Dataflow

```text
[1. USER TAP]
   User taps "Sync Messages" (or "Sync Emails") in YourDataPage.jsx
        │
        ├──► SMS (100% Offline):
        │    smsBridge.scanBankSms() ──► Kotlin SmsReaderPlugin.readBankMessages()
        │    Queries Android Telephony.Sms.Inbox (last 6 months + bank/UPI keywords)
        │    Returns filtered raw SMS strings (~125 KB RAM)
        │
        └──► Email (Direct Phone-to-Gmail OAuth, then Offline):
             emailBridge.syncBankEmails() ──► Gmail REST API (batches of 20-30, newer_than:180d)
             Extracts plain text, clears raw payload from RAM after each batch
        │
        ▼
[2. PRIVACY SCRUBBING & PARSING — src/utils/dataParser.js]
   parseSmsAlerts(rawText)
        ├──► scrubPii(text) masks account numbers, phone numbers, Aadhaar/PAN in RAM
        └──► Regex extracts { id, date, description, amount, type, category, source }
        │
        ▼
[3. ENCRYPTED ON-DEVICE STORAGE — src/native/storageBridge.js]
   saveTransactions(dedupedList)
        └──► Writes to encrypted SQLite (altscore_local.db via SQLCipher)
        │
        ▼
[4. BEHAVIORAL FEATURE EXTRACTION — src/utils/dataParser.js]
   extractBehavioralFeatures(transactions, liquidBalance)
        └──► Returns { incomeStability, billConsistency, paymentRegularity, liquidityBuffer }
        │
        ▼
[5. OFFLINE ML SCORING — src/utils/creditEngine.js]
   calculateCreditMetrics(metrics)
        └──► Returns { score (300–900), probability, riskTier, microLine }
        │
        ▼
[6. UI & LOAN ENGINE — src/context/CreditContext.jsx -> Pages]
   HomePage (RollingNumber + WhatIfCoach)
   LoanPage (calculateLoanEmi, getScoreNeededForLoan, getImprovementRoadmap)
   LedgerPage & YourDataPage (Sanitized flows + offline PDF export)
```

---

## 6. App-Specific UI Changes Specification

> *Note: This section captures all App UI changes requested so far and will be expanded as additional UI changes are specified.*

### Change 1: Replace Top-Level `Profile` Page Navigation with `Settings` Page (`/settings`)
* **Navigation (`src/components/Navbar.jsx`):**
  * In the App, the **Profile** tab/button in the Mobile Bottom Nav and Top Header is replaced by **Settings** (gear icon + `"Settings"` label, route `/settings`, minimum `48px` touch target).
* **New `SettingsPage.jsx` (`/settings`) Layout (Warm Earthy Neumorphic):**
  1. **Profile Entry Card (Top Section):**
     * Elevated Neumorphic card (`.neu-raised` / `.neu-surface-slate`) displaying:
       * User's Google **Profile Picture** (circular avatar with Sage ring).
       * Label **"Profile"** alongside user's display name & verified email.
       * Right chevron (`ChevronRight`) indicating drill-down navigation.
     * **Interaction:** Tapping anywhere on this card navigates to **`/profile`** (`ProfilePage.jsx`), showing all existing Profile sections (Verified Identity, Liquid Savings & Financial Runway editor, Credit Standing summary).
  2. **Data & Privacy Controls Section:**
     * Local Storage status indicator (Encrypted On-Device SQLite, Last SMS/Email Sync timestamp).
     * **"Clear All App Data"** action button (destructive Terracotta accent) with a confirmation modal that wipes local SQLite transactions, resets metrics/liquid balance, and keeps zero residual traces.
  3. **App Updates Section (Method 2 — GitHub Releases):**
     * **"Check for Updates"** row showing current installed version (e.g., `v1.0.0`).
     * Tapping checks `version.json` / latest GitHub Release on `commit-gaurav/credit-score` when online.
     * If a newer `.apk` is found, displays release notes + **"Download & Update"** button (triggers Android's in-place APK installer while preserving all SQLite data). If offline, gracefully informs the user *"Offline mode active — connect to internet to check for updates"*.
  4. **Account & App Info Section:**
     * **About & Methodology** button (opens `AboutModal` + Methodology PDF).
     * **Log Out** button (signs out Google session cleanly via `AuthContext` and returns to `/login`).

### Change 2: Manual One-Tap Sync Controls on `Your Data` (`/your-data`)
* Add two prominent Neumorphic action buttons inside the Ingestion Console when running on the Android App (`isNativeApp === true`):
  1. **"Sync Messages"** (One-tap SMS scan via `smsBridge.scanBankSms()`, showing count of newly imported bank/UPI transactions).
  2. **"Sync Emails"** (One-tap Gmail sync via `emailBridge.syncBankEmails()`, showing batched progress and newly imported alerts).
* Retain existing CSV/PDF statement upload and manual SMS paste as offline fallbacks.

---

## 7. Implementation Phases & Verification Plan

### Phase 1: Capacitor & Build Target Setup
* Install `@capacitor/core`, `@capacitor/cli`, `@capacitor/android`, `@capacitor-community/sqlite`.
* Initialize `capacitor.config.json` (`com.altscore.ai`) and `android/` directory.
* Add `build:app` script to `package.json`.

### Phase 2: Native Bridges & Kotlin SMS Plugin
* Implement `SmsReaderPlugin.kt` (`READ_SMS` permission request + 6-month filtered cursor query).
* Implement `src/native/storageBridge.js`, `smsBridge.js`, `emailBridge.js`, and `updateBridge.js`.
* Integrate `storageBridge` into `CreditContext.jsx`.

### Phase 3: App UI Changes (`/settings`, Drill-Down `/profile`, One-Tap Sync)
* Build `src/pages/app/SettingsPage.jsx` with Profile drill-down card, Clear Data modal, Check for Updates, and Log Out.
* Update `Navbar.jsx` and `App.jsx` routing for App target.
* Add One-Tap **Sync Messages** & **Sync Emails** buttons to `YourDataPage.jsx`.

### Phase 4: Verification Plan
1. **Website Regression Check:** Run `npm run build` and verify `npm run dev` renders the website identically with zero errors.
2. **Android Build & Sync:** Run `npm run build:app` followed by `npx cap sync android`.
3. **Device / Emulator Testing:**
   * Grant `READ_SMS` permission $\rightarrow$ tap **"Sync Messages"** $\rightarrow$ verify bank SMS parse into `/ledger` and update `/loan` & `/`.
   * Enable **Airplane Mode** $\rightarrow$ relaunch app $\rightarrow$ verify SQLite loads saved data, sliders run at 60fps, PDF exports work, and `/settings` $\rightarrow$ **Profile** drill-down, **Clear Data**, and **Log Out** all behave cleanly.
   * Test **Check for Updates** against a test GitHub Release `.apk` (incremented `versionCode`, same keystore) to confirm in-place update preserves SQLite data.
