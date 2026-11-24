# AltScore AI — Project Architecture & Implementation Plan

## 1. PROJECT OVERVIEW

**AltScore AI** is a consumer-facing **Alternative Credit Readiness, Self-Advocacy & Financial Health Platform** designed for Indian thin-file borrowers—including gig workers (Zomato/Swiggy/Uber partners), small shopkeepers (Kirana store owners), rural artisans, and first-time loan applicants.

While traditional credit bureaus (CIBIL, Experian) routinely reject applicants who lack formal borrowing histories, AltScore AI empowers users to:
1. Understand their cash-flow credit readiness using transparent, explainable machine learning.
2. Ingest their own 6-month bank statements (CSV/PDF) and bank SMS/email alerts on-device with zero privacy leakage.
3. Discover what habits to improve via an interactive What-If scenario simulator.
4. Export a verified **"Bank Appeal Credit Passbook"** to formally appeal to bank managers and NBFC loan officers with proof of steady cash flow and disciplined bill repayments.

---

## 2. TECH STACK

- **Python (3.10+)** — Core programming language for data extraction, machine learning, and UI.
- **Streamlit** — Interactive, reactive web application framework running locally.
- **pandas** — High-performance in-memory tabular data manipulation and ledger transformations.
- **scikit-learn** — Trains, evaluates, and extracts exact linear weights from Logistic Regression.
- **NumPy** — Mathematical operations, statistical distributions, and standard deviation calculations.
- **pypdf** — Local, on-device parsing of password-protected PDF bank statements.
- **Git** — Version control and recovery checkpoints.
- **Zero External Database / Zero Cloud APIs** — All data processing, statement parsing, PII redaction, and scoring happen **100% on-device in memory** to ensure complete privacy under India's DPDP Act.

---

## 3. FEATURES & CAPABILITIES

### Phase 1: Core Explainable Engine & Archetypes (Completed)
- **3 Synthetic Archetypes:** Ramesh Kumar (Gig Worker), Sunita Devi (Rural Artisan), Aarav Sharma (Kirana Owner).
- **4 Core Alternative Credit Features:**
  1. **Income Stability Index (0.0 to 1.0):** Normalized month-over-month cash inflow consistency.
  2. **Bill-Payment Consistency (0.0 to 1.0):** Fraction of recorded utility/telecom bills paid on time.
  3. **Payment Regularity (0.0 to 1.0):** Fraction of observation months with active incoming deposits.
  4. **Financial Liquidity Buffer (0.0 to 6.0 months):** Liquid savings divided by average essential monthly outflows.
- **Reproducible Synthetic Population ($N=1,000$):** Fixed seed (`seed=42`) with realistic latent logistic target generation and noise.
- **Logistic Regression Classifier:** 75/25 stratified train/test split with held-out metrics (ROC-AUC, Precision, Recall, F1).
- **Illustrative 300–900 Score:** Bounded linear mapping ($\text{Score} = \text{round}(300 + 600 \times P)$) and risk tiers (Low, Medium, High).
- **Local Prediction Explanation:** Decomposes decision into exact linear log-odds ($\beta_i \times x_i$).
- **Interactive What-If Coach:** Live reactive sliders updating probability, score, pre-approved micro-line, and explanations.
- **Demographic Fairness Audit:** Post-scoring grouping across Gender and Urban/Rural geography checking the EEOC Four-Fifths rule.

### Phase 2: Consumer Credit Readiness & Real-Data Ingestion (Planned)
- **Core Extractor Bug Fixes:**
  - *Silent Gap Months Fix:* Calendar span detection penalizing months with zero income instead of skipping them.
  - *Essential Outflows Fix:* Incorporate utility bills into essential monthly living expenses for realistic liquidity buffer calculation.
- **Local Bank SMS & Email Alert Ingestion Engine:**
  - Strict TRAI header whitelist (`HDFCBK`, `SBIINB`, `PAYTM`, `ICICIB`, `AXISBK`, `KOTAKB`, etc.).
  - Automatic discard of personal messages from 10-digit mobile numbers (`+91...`).
  - Regex pattern matching for amounts, debit/credit types, dates, and merchants.
- **Unlabelled Periodic Transaction Detection:**
  - Time-delta clustering ($7 \pm 2$ days for gig settlements, $30 \pm 4$ days for utilities/rent) to classify unlabelled transactions into recurring cash flow vs. one-off personal spending.
- **Multi-Account Isolation:**
  - Detect masked account numbers (`XX1234`) and filter calculations strictly to the user-selected bank account.
- **Local Bank Statement Ingestion (CSV / PDF) & PII Scrubber:**
  - Drag-and-drop 6-month statement parsing (with optional PDF password support).
  - Automated regex scrubbing of PAN card numbers, Aadhaar numbers, full account numbers, customer names, and addresses.
- **Bank Appeal Credit Passbook Exporter:**
  - One-click exportable/printable formal underwriting memorandum for bank branch credit managers and NBFC loan officers.

---

## 4. FOLDER STRUCTURE

```text
credit-project/
├── PLAN.md                    — Editable build plan, slice checklist, and decision log.
├── README.md                  — Installation, run instructions, demo script, and limitations.
├── BACKEND.md                 — Plain-English architectural guide.
├── requirements.txt           — Minimal Python dependencies (Streamlit, pandas, scikit-learn, pypdf).
├── app.py                     — Unified Streamlit dashboard and user presentation flow.
├── data/
│   ├── __init__.py             — Package initializer.
│   ├── personas.py             — 3 synthetic profiles & 6-month transaction ledgers.
│   └── synthetic_data.py       — Reproducible N=1,000 dataset generator (seed=42).
├── features/
│   ├── __init__.py             — Package initializer.
│   ├── extraction.py           — 4 behavioral credit signals with gap-month and utility fixes.
│   ├── sms_parser.py           — Local on-device SMS/Email alert regex engine & account filter.
│   ├── statement_parser.py     — Local CSV & PDF statement ingestor + PII scrubber.
│   └── passbook_export.py      — Printable Bank Appeal Credit Passbook generator.
├── model/
│   ├── __init__.py             — Package initializer.
│   └── scoring.py              — Logistic regression, score mapping, and linear explanations.
├── fairness/
│   ├── __init__.py             — Package initializer.
│   └── audit.py                — Demographic approval rates & disparate impact ratios.
└── .gitignore                  — Excludes virtual environments, caches, and local generated artifacts.
```

---

## 5. DATABASE DESIGN

**N/A.** There is no database. All personas, synthetic datasets, user-uploaded statements, and SMS logs are processed **entirely in memory**. No sensitive consumer banking records are ever persisted to disk or cloud databases.

---

## 6. KEY MODULES & RESPONSIBILITIES

| Module | Primary Responsibility | Key Functions |
| :--- | :--- | :--- |
| `data/personas.py` | Built-in demo archetypes and ledgers | `get_personas()` |
| `data/synthetic_data.py` | Reproducible population generator | `generate_synthetic_dataset(seed, row_count)` |
| `features/extraction.py` | 4 behavioral cash-flow feature extractors | `extract_features(transactions, liquid_balance)` |
| `features/sms_parser.py` | Local regex SMS/Email parser & periodicity detector | `parse_sms_alerts(raw_text, selected_account)` |
| `features/statement_parser.py` | Local CSV/PDF parser with PII scrubbing | `parse_bank_statement(file_obj, password)`, `scrub_pii(df)` |
| `features/passbook_export.py` | Bank advocacy passbook HTML/PDF memo | `generate_bank_appeal_passbook(...)` |
| `model/scoring.py` | Logistic regression training, scoring, & explanations | `train_model()`, `predict_repayment_probability()`, `explain_prediction()` |
| `fairness/audit.py` | Algorithmic group fairness & Four-Fifths audit | `calculate_fairness_metrics()` |
| `app.py` | Unified Streamlit UI (dual-mode switcher, passbook, coach) | `main()`, `render_control_bar_and_coach()` |

---

## 7. DATA FLOW (END-TO-END)

```
[User Input Source: Demo Persona OR Real Upload (Statement/SMS)]
                        │
                        ▼
       [Local Parser & PII Redaction Shield]
    (Strips PAN, Phone, Address; Filters Account)
                        │
                        ▼
           [Normalized Transaction Ledger]
    (Date, Description, Type, Amount, Category)
                        │
                        ▼
           [features/extraction.py]
  (Calculates: Stability, Consistency, Regularity, Buffer)
                        │
                        ▼
             [model/scoring.py]
    (Computes: Repayment Probability P, Score 300-900)
                        │
        ┌───────────────┴───────────────┐
        ▼                               ▼
[Interactive What-If Coach]     [Bank Appeal Passbook Exporter]
(Live sliders for simulation)   (Formal memorandum for bank manager)
```

---

## 8. BUILD ORDER

### Phase 1: Core Prototype (Slices 1–10) — COMPLETED
- [x] **Slice 1:** App shell, custom FinTech CSS, and research disclaimer.
- [x] **Slice 2:** Synthetic personas and 6-month transaction records.
- [x] **Slice 3:** Feature definitions and extraction engine.
- [x] **Slice 4:** Reproducible $N=1,000$ synthetic training data generator.
- [x] **Slice 5:** Baseline Logistic Regression training and held-out evaluation.
- [x] **Slice 6:** Persona prediction, illustrative 300–900 score, and risk tiers.
- [x] **Slice 7:** Local linear prediction explanation decomposition ($\beta \times x$).
- [x] **Slice 8:** Interactive main-canvas What-If simulator.
- [x] **Slice 9:** Demographic fairness audit (Gender & Urban/Rural Four-Fifths rule).
- [x] **Slice 10:** Flagship mobile-first redesign, KPI strip, and dual tabs.

---

### Phase 2: Consumer Credit Readiness & Real Data (Slices 11–15) — ACTIVE PLAN

#### Slice 11: Core Feature Extractor Bug Fixes
- **Scope:**
  - Fix **Silent Gap Months bug**: Build calendar month sequence between min and max transaction dates; impute 0 for missing income months so income volatility and regularity are penalized realistically.
  - Fix **Essential Outflow bug**: Include utility bills in essential monthly outflows so liquidity buffer reflects true burn rate.
- **Runnable Result:** Unit tests pass verifying gap months lower stability and utility bills increase outflow burn rate.

#### Slice 12: Local Bank SMS & Email Alert Ingestion Engine
- **Scope:**
  - Create `features/sms_parser.py`.
  - Discard 10-digit personal mobile numbers; whitelist registered Indian bank headers (`HDFCBK`, `SBIINB`, `PAYTM`, etc.).
  - Implement regex extraction for amount, date, debit/credit, and masked account number (`XX1234`).
  - Implement time-delta clustering ($7 \pm 2$ days, $30 \pm 4$ days) to tag unlabelled periodic transactions.
- **Runnable Result:** Pasting a block of raw bank SMS messages correctly extracts transactions and isolates accounts.

#### Slice 13: Local Bank Statement Ingestor (CSV/PDF) & PII Scrubber
- **Scope:**
  - Create `features/statement_parser.py` and add `pypdf` to `requirements.txt`.
  - Build PII scrubber (redacts PAN, Aadhaar, full account number, phone, address).
  - Ingest CSV and password-protected PDF bank statements into standard transaction ledger dictionaries.
- **Runnable Result:** Uploading a 6-month bank statement extracts ledger rows with personal data masked.

#### Slice 14: Bank Appeal Credit Passbook Exporter
- **Scope:**
  - Create `features/passbook_export.py`.
  - Generate a formal printable HTML/PDF credit advocacy memorandum addressed to bank branch credit managers.
  - Detail verified cash-flow metrics, 6-month turnover, on-time bill payment %, and explainable model reasoning.
- **Runnable Result:** Clicking "Print / Export Bank Appeal Passbook" renders a print-ready advocacy memorandum.

#### Slice 15: Streamlit UI Dual-Mode Integration
- **Scope:**
  - Add top-level mode selector: `👥 Explore Synthetic Archetypes` vs `📥 Ingest Real Statement / SMS`.
  - Add drag-and-drop file uploader and SMS paste box with account switcher dropdown.
  - Wire parsed transactions directly into the existing What-If coach, KPI strip, and Bank Appeal Passbook exporter.
- **Runnable Result:** User can seamlessly switch between demo personas and their own real bank data.

---

### Phase 3: Flagship React SPA & Neumorphic Design System (Active)

#### Slice 16: React + Vite + Tailwind + Framer Motion Frontend Initialization
- **Scope:**
  - Initialize React 18/19 + Vite 6 + Tailwind CSS v3/v4 + Framer Motion + Lucide React in workspace root.
  - Implement strict Warm-Grey Neumorphism design system on `#E6E4DF` canvas (`.neu-raised`, `.neu-inset`, `.neu-btn`, `.neu-pill`).
  - Enforce `Plus Jakarta Sans`, `tabular-nums` on numbers/currency/scores, and global smooth scrolling.
  - Build responsive global shell: Header bar with credit shield, privacy badge, circular `(?)` help drawer, collapsible prototype notice strip, dual-mode segmented switcher with sliding active pill, and minimal footer.
- **Runnable Result:** Clean `npm run build` with zero errors, responsive across PC ($\ge 1024\text{px}$) and Phone ($375\text{px}–430\text{px}$).

#### Slice 17: Dual-Mode Input Console & Borrower Archetype Ingestion
- **Scope:**
  - Build 2-column Desktop layout (`1.2fr` Input Console, `1.8fr` What-If Coach Placeholder) and clean mobile vertical stack.
  - Mode 1 Borrower Profile Selector: 3 clickable Neumorphic persona cards (Ramesh Kumar, Sunita Devi, Aarav Sharma) with active detail card displaying role badge, region/gender tag, verified savings pill, periodic transaction count, and behavioral narrative.
  - Mode 2 Real Data Ingestion Console: Sage-tinted on-device privacy banner, inner sub-tabs (Drag & Drop CSV/PDF zone + PDF password toggle; Bank SMS alert textarea with 10-digit discard notice), interactive mock parse success pill, multi-account switcher dropdown, and debossed liquid balance input.
  - Lifted state in shared `CreditContext`.
- **Runnable Result:** Clean `npm run build` with zero errors, live switching updates baseline signals in real time.

#### Slice 18: Interactive What-If Scenario Coach & Sticky 3-Card KPI Strip (Active Plan)
- **Scope:**
  - Build `src/utils/creditEngine.js`: Calibrated Logistic Regression scoring math engine ($\beta_0 = -3.20$, $\beta_1 = 2.10$, $\beta_2 = 2.45$, $\beta_3 = 1.15$, $\beta_4 = 0.32$), probability sigmoid, illustrative score (300–900), risk tiers (Prime $\ge 810$, Near-Prime $720–809$, High Risk $< 720$), pre-approved micro-line scaling (₹10,000–₹1,00,000), and live delta computations.
  - Build `<RollingNumber />`: Reusable Framer Motion `useSpring` + `useTransform` component enforcing `tabular-nums` for smooth real-time rolling digits without layout jitter.
  - Build `<WhatIfCoach />`: 4 continuous custom Neumorphic sliders (Income Stability, Bill Consistency, Payment Regularity, Liquidity Buffer) in a 2x2 desktop grid and 1-column mobile stack, with debossed track, cobalt fill, raised thumb, live floating delta badges, and "Reset to Baseline" button.
  - Build `<StickyKpiStrip />`: Sticky 3-card metric strip below input console (Illustrative Credit Score with debossed progress gauge & live delta badge; Repayment Probability with sigmoid pill; Pre-Approved Micro-Line with live delta & eligibility pill).
  - Extend `CreditContext.jsx` with simulated metrics, live scoring, and delta outputs.
- **Runnable Result:** Clean `npm run build`, smooth dragging with rolling number updates, zero horizontal page overflow.

---

## 9. PROGRESS LOG

- [x] Slice 1 — App shell and disclaimer — Completed (`6c620e3`)
- [x] Slice 2 — Synthetic personas and transactions — Completed (`fc5b7fb`)
- [x] Slice 3 — Feature definitions and extraction — Completed (`9cf4851`)
- [x] Slice 4 — Reproducible training data — Completed (`6315a5c`)
- [x] Slice 5 — Model training and held-out evaluation — Completed (`fda2362`)
- [x] Slice 6 — Persona prediction, score, and category — Completed (`0a2299e`)
- [x] Slice 7 — Prediction explanation — Completed (`cb2009a`)
- [x] Slice 8 — What-if simulator — Completed (`8b595c7`)
- [x] Slice 9 — Fairness audit — Completed (`6fcf2b5`)
- [x] Slice 10 — Mobile-first UI redesign & dual tabs — Completed (`a1afa71`)
- [x] Slice 11 — Core feature extractor bug fixes — Completed
- [x] Slice 12 — Local Bank SMS/Email parser & periodicity detector — Completed
- [x] Slice 13 — Local Statement ingestor (CSV/PDF) & PII scrubber — Completed
- [x] Slice 14 — Bank Appeal Credit Passbook exporter — Completed
- [x] Slice 15 — Streamlit UI dual-mode integration — Completed
- [x] Slice 16 — React + Vite + Tailwind + Framer Motion Frontend Initialization — Completed
- [x] Slice 17 — Dual-Mode Input Console & Borrower Archetype Ingestion — Completed
- [x] Slice 18 — Interactive What-If Scenario Coach & Sticky 3-Card KPI Strip — Completed
- [x] Slice 19 — Main Navigation Tabs, Liquid Glass Transitions & Tab 1 Consumer Trust Passbook — Completed
- [x] Slice 20 — Tab 2: Institutional Underwriting & Algorithmic Fairness Audit Table (Bank Lens) — Completed
- [x] Slice 21 — Floating AI Financial Coach Widget & Full Responsive Polish Pass — Completed
- [x] Slice 22 — Multi-Page Architecture with `react-router-dom`, Auth & Real-Data Refactor — Completed

### CURRENT STATE
- **All 22 Slices Fully Completed & Verified:**
  - Phase 1 (Slices 1–10): Python Explainable ML Engine & Streamlit Prototype.
  - Phase 2 (Slices 11–15): Real Data Ingestion (CSV/PDF PII Scrubber, TRAI SMS Engine, Passbook Exporter).
  - Phase 3 (Slices 16–21): Flagship React SPA with Warm-Grey Neumorphism, What-If Coach, Sticky KPI Strip, Passbook, Underwriting, and Floating AI Coach.
  - Phase 4 (Slice 22): Multi-Page Production Web App (`react-router-dom`), Protected Routes (`/login`, `/`, `/data`, `/profile`), Google Auth (`@react-oauth/google`), Desktop Top Navbar with About/Profile pairing, Mobile Sticky Bottom Nav, Real-Data State Persistence (`localStorage`), and complete removal of prototype personas and notice banners.
- **Active Dev Server:** Running on `http://127.0.0.1:5173/` (Vite 6 SPA).

---

## 10. DECISIONS LOG

- **Local Regex Engine over Cloud LLM APIs:** We reject sending raw SMS/email alerts to external LLMs (e.g. OpenAI/Gemini) because financial SMS contains highly sensitive personal data. A local regex engine is 100% private, free, and operates offline.
- **Local `pypdf` over Cloud OCR:** Statement extraction runs completely inside the user's local environment, preventing third-party exposure of bank statements.
- **Retain Logistic Regression over SHAP:** SHAP is an explanation tool for black-box models. For Logistic Regression, linear contributions ($\beta \times x$) are mathematically identical to linear SHAP values, offering zero accuracy drop and 100% regulatory transparency.
- **Time-Delta Periodicity Clustering:** When transactions lack clean category labels, the app identifies recurring cash flow by analyzing deposit cadences ($7 \pm 2$ days, $30 \pm 4$ days) and amount variance ($\pm 25\%$).
