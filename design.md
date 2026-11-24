# AltScore AI — Complete UI/UX Feature & Screen Design Specification (`design.md`)

> **Document Purpose:** This specification provides the complete inventory of all pages, views, sections, buttons, sliders, input fields, badges, and modal components for **AltScore AI**. It is formatted as an actionable design blueprint for UI designers and Design AI models (e.g., v0, Lovable, Claude Artifacts, Figma AI) to generate production-grade, accessible **Neumorphic (Soft UI)** web and mobile-web interfaces.

---

## 1. Design System & Aesthetic Foundation

### A. Neumorphic (Soft UI) Visual Language
* **The Neumorphic Principle:** UI components appear physically molded, embossed, or debossed into the canvas surface using dual directional soft shadows.
  * **Extruded (Raised) Elements (Cards, Buttons, Score Tiles):**
    * Background color matches canvas surface: `#E0E5EC` (or `#E8ECF2`).
    * Top-Left Light Highlight: `box-shadow: -6px -6px 14px rgba(255, 255, 255, 0.9)`.
    * Bottom-Right Dark Shadow: `box-shadow: 6px 6px 14px rgba(163, 177, 198, 0.6)`.
    * Border Radius: `16px` to `24px` for smooth organic contours.
  * **Inset (Pressed/Debossed) Elements (Input Boxes, Sliders, Active Toggles):**
    * Inner Shadows: `box-shadow: inset 4px 4px 8px rgba(163, 177, 198, 0.5), inset -4px -4px 8px rgba(255, 255, 255, 0.8)`.
  * **Pressed Button State:** Transitions smoothly from extruded (`raised`) to inset (`pressed down`) on `:active`.

### B. High-Contrast FinTech Color Palette (Accessibility Guaranteed)
* **Canvas Background:** Soft Muted Slate `#E0E5EC` (or `#E8ECF2`)
* **Primary Brand Accent:** Deep Cobalt Blue `#2563EB` (Used for primary CTA buttons, active tab indicators)
* **Primary Text:** Deep Navy Charcoal `#0F172A` (Ensures 100% WCAG AAA contrast ratio on soft gray surfaces)
* **Secondary / Label Text:** Muted Slate `#475569`
* **Success / Prime Risk Tier:** Emerald Green `#059669` (Score $\ge 810$, Low Risk)
* **Warning / Near-Prime Tier:** Amber Gold `#D97706` (Score $720 – 809$, Medium Risk)
* **High Risk / Builder Tier:** Crimson Coral `#DC2626` (Score $< 720$, High Risk)
* **Borders / Separators:** Subtle etched border `1px solid rgba(255, 255, 255, 0.6)`

### C. Typography
* **Primary Typeface:** `Plus Jakarta Sans` or `Inter` (geometric, legible at small phone scales).
* **Weights:** `400` (Regular body), `600` (Labels & table headers), `700` (Subheadings & buttons), `800` (Hero numbers & KPI scores).

---

## 2. Information Architecture: Screen & View Hierarchy

The web application operates on a **Single-Page Reactive Architecture** with two top-level operating modes and two institutional lens tabs:

```
[Top Navigation Bar: Brand Logo + Prototype Notice Badge + Theme/Help]
                           │
                           ▼
[Top-Level Mode Selector: 👥 Explore Archetypes  VS  📥 Ingest Real Statement/SMS]
                           │
      ┌────────────────────┴────────────────────┐
      ▼                                         ▼
[Mode 1: Archetype Selector]              [Mode 2: Real Data Ingestion Console]
(3 Synthetic Persona Cards)               (CSV/PDF Drag-Drop + SMS Paste + Account Switcher)
      │                                         │
      └────────────────────┬────────────────────┘
                           │
                           ▼
[Sticky 3-Card KPI Strip: Illustrative Score | Repayment Prob | Pre-Approved Micro-Line]
                           │
                           ▼
[Main Navigation Tabs: 📱 Consumer Trust Passbook  VS  🏦 Institutional Underwriting]
      │                                                │
      ├─► Section 1: Credit Standing Summary           ├─► Section 1: Underwriting Decision & Metrics
      ├─► Section 2: Pre-Approved Micro-Line Terms     ├─► Section 2: Local Linear Log-Odds Decomposition
      ├─► Section 3: Daily Financial Health Habits     ├─► Section 3: Baseline Model Evaluation (ROC-AUC)
      ├─► Section 4: What-If Delta Comparison          └─► Section 4: Demographic Fairness Audit Table
      ├─► Section 5: Actionable Credit Building Tips
      ├─► Section 6: Verified 6-Month Activity Ledger
      └─► Section 7: 📑 Bank Appeal Passbook Exporter (Print/Download Modal)
                           │
                           ▼
[Floating AI Financial Coach Widget (Chatbot Pill - Bottom Right)]
[Footer: Regulatory Disclaimer + Version Info]
```

---

## 3. Comprehensive Inventory of Every Section, Button & Widget

---

### Header 1: Global Navigation & Hero Banner

#### Desktop Web View:
* **Brand Identity (Left):**
  * Icon: Embossed Cobalt Blue Credit Shield icon `💳`.
  * Title: `AltScore AI` (Font size: `28px`, Bold `800`).
  * Subtitle: `Explainable Alternative Credit Intelligence & Algorithmic Fairness Platform` (`13px`, Slate Gray).
* **Status Badge (Right):**
  * Neumorphic pill badge: `● On-Device Engine • Zero Cloud Privacy Leakage`.
  * Help / Info icon button: Circular embossed button `(?)` opening a quick explanatory drawer.
* **Collapsible Research Notice:**
  * Embossed accordion strip: `ℹ️ Prototype & Non-Lending Notice (Click to expand)`.
  * Content: Stated compliance that AltScore AI is an educational self-advocacy tool, not a CIBIL bureau replacement.

#### Mobile Web View (Phone Viewport: 375px – 430px):
* Compact header bar (`60px` height) with logo and title stacked.
* Status pill badge collapses to an icon with green active dot.
* Notice strip becomes a subtle dismissible banner.

---

### Header 2: Top-Level Dual-Mode Switcher

* **Visual Style:** Segmented Neumorphic pill container (debossed trough with an extruded active sliding pill).
* **Options:**
  1. `👥 Explore Synthetic Archetypes` (Default demo mode).
  2. `📥 Ingest Real Statement / SMS` (Self-assessment mode).
* **Interaction:** Clicking toggles the canvas below with zero page reload.

---

### Section 3A: Mode 1 — Persona Archetype Selector & What-If Coach

*(Active when "Explore Synthetic Archetypes" is selected)*

#### Left Column (Desktop) / Top Card (Mobile): Borrower Profile
* **Section Heading:** `👤 Select Thin-File Borrower Archetype`
* **Dropdown / Radio Card Deck:**
  * Dropdown selector with 3 options:
    1. `Ramesh Kumar — Gig Worker (Rideshare & Delivery)`
    2. `Sunita Devi — Rural Artisan & Dairy Cooperative`
    3. `Aarav Sharma — Small Shopkeeper (Kirana Retail Store)`
* **Persona Detail Card (Neumorphic Extruded Surface):**
  * Tags row: `[Role: Gig Worker]`, `[Region: Urban (Male)]`, `[Savings: ₹18,500.00]`.
  * Narrative summary: Short explanation of their income source and payment discipline.

#### Right Column (Desktop) / Bottom Card (Mobile): Interactive What-If Scenario Coach
* **Section Heading:** `🎛️ Interactive What-If Scenario Coach`
* **Subtext:** `Adjust behavioral cash-flow habits to simulate credit score and limit changes in real time:`
* **Controls (4 Sliders in 2x2 Grid on Desktop, Stacked on Mobile):**
  1. **Slider 1 — Income Flow Stability:**
     * Range: `0.00` to `1.00`, Step: `0.01`.
     * Neumorphic track with a cobalt blue thumb.
     * Helper text: `Monthly income predictability (1.0 = steady).`
  2. **Slider 2 — Bill Payment Consistency:**
     * Range: `0.00` to `1.00`, Step: `0.01`.
     * Helper text: `Fraction of utility/phone bills paid on time.`
  3. **Slider 3 — Payment Regularity:**
     * Range: `0.00` to `1.00`, Step: `0.01`.
     * Helper text: `Frequency of observation months with active income deposits.`
  4. **Slider 4 — Emergency Liquidity Buffer:**
     * Range: `0.0` to `6.0` months, Step: `0.1`.
     * Helper text: `Months of living expenses covered by savings (capped at 6.0).`
* **Reset Button:** Small extruded pill button: `↺ Reset to Baseline`.

---

### Section 3B: Mode 2 — Real Data Ingestion Console & What-If Coach

*(Active when "Ingest Real Statement / SMS" is selected)*

#### Left Column (Desktop) / Top Card (Mobile): On-Device Data Ingestor
* **Section Heading:** `📥 Ingest Your Bank Data (100% On-Device)`
* **Privacy Assurance Banner:**
  * Embossed green-tinted card: `🔒 Zero Cloud Exposure: All PAN, Aadhaar, phone numbers, and addresses are redacted locally in your browser memory before calculation.`
* **Ingestion Tab Selector (Neumorphic Tabs):**
  * **Tab 1: 📄 Upload Bank Statement (CSV / PDF)**
    * **Drag-and-Drop Dropzone:**
      * Dotted debossed surface with cloud upload icon `☁️`.
      * Main text: `Drag and drop your 6-month bank statement file here`.
      * Supported format tag: `Supports .CSV or .PDF (Max 25MB)`.
      * Action Button: Extruded pill `Browse Files`.
    * **Password Input Field (Optional):**
      * Debossed text input: `Statement PDF Password (if locked)`.
      * Placeholder: `e.g. DOB (DDMMYYYY) or PAN`.
      * Password visibility toggle button `👁️`.
  * **Tab 2: 📱 Paste Bank SMS Alerts**
    * **Text Area Input:**
      * Large debossed text box (`140px` height).
      * Placeholder:
        ```
        Paste raw SMS alerts here. Example:
        AD-HDFCBK: A/c *4321 credited with Rs 24,000.00 on 05-Jul-2026 by UPI settlement.
        AD-HDFCBK: A/c *4321 debited for Rs 1,800.00 on 12-Jul-2026 for electricity bill.
        ```
      * Caption: `Informal chats from 10-digit mobile numbers are automatically discarded. Only official TRAI headers (HDFCBK, SBIINB, PAYTM, etc.) are processed.`
* **Parse Feedback & Status Card:**
  * Success Badge: `✅ Ingested 18 verified transactions from statement.pdf (PII Redacted)`.
* **Account Switcher Dropdown (If multiple accounts detected):**
  * Label: `Select Bank Account to Evaluate:`
  * Dropdown options: e.g. `HDFC Bank — A/c XX4321` vs `SBI — A/c XX8820`.
* **Liquid Savings Input:**
  * Debossed numeric input: `Current Liquid Balance in Bank / Wallet (₹)` (Default: `₹25,000`).

#### Right Column (Desktop) / Bottom Card (Mobile): Connected What-If Coach
* Uses the **exact same 4 sliders** as Section 3A, initialized with the borrower's extracted baseline values from their uploaded statement.

---

### Section 4: The Sticky 3-Card KPI Strip

*(Always visible directly below the control section. Sticky on desktop scroll, prominent top anchor on mobile).*

* **Card 1: Illustrative Credit Score**
  * Title: `ILLUSTRATIVE CREDIT SCORE` (`11px`, Slate Gray, Uppercase).
  * Main Metric: Large bold number (e.g. `866` or `656`) with `/ 900` scale.
  * Delta Indicator (if sliders moved): e.g. `(+42 pts)` in Emerald Green or `(-18 pts)` in Crimson.
  * Status Badge: Neumorphic extruded pill:
    * `● Low Risk • Prime Equivalent` (Green)
    * `▲ Medium Risk • Near Prime` (Amber)
    * `■ High Risk • Micro Builder` (Red)
  * Visual Gauge: Neumorphic debossed progress bar (`300` to `900`).
* **Card 2: Repayment Probability**
  * Title: `REPAYMENT PROBABILITY`.
  * Main Metric: Percentage e.g. `94.4%` (Bold `2.4rem`).
  * Badge: `Calibrated Logistic Sigmoid`.
  * Subtext: `Multi-factor cash-flow behavioral estimate`.
* **Card 3: Pre-Approved Micro-Line**
  * Title: `PRE-APPROVED MICRO-LINE`.
  * Main Metric: Rupee amount e.g. `₹75,000` (with live simulated delta e.g. `+₹15,000`).
  * Badge: `Pre-Approved` or `Eligible with Review` or `Credit Builder Line`.
  * Subtext: `Instant micro-line terms • UPI Disbursed`.

---

### Section 5: Tab 1 — Consumer Trust Passbook (Borrower Lens)

* **Tab Header:** `📱 Consumer Trust Passbook (Borrower Lens)`

#### Section 5.1: Credit Standing & Pre-Approved Loan Facility
* Two-column extruded card:
  * Left: Explanation of current credit standing in plain, encouraging language.
  * Right: Pre-approved terms box:
    * `Approved Limit: ₹75,000`
    * `Estimated Interest: 10.5% p.a.`
    * `Repayment Tenure: 12 – 24 Months`
    * Caption: `Disburses instantly via UPI to your registered bank account upon confirmation.`

#### Section 5.2: Daily Financial Health Habits (4 Behavioral Cards)
* **Card A — Income Flow Reliability:** Progress bar + Score e.g. `88% Score`. Explains predictability of weekly payouts.
* **Card B — On-Time Bill Discipline:** Progress bar + Score e.g. `100% On-Time`. Explains why paying electricity/mobile on time protects scores.
* **Card C — Active Deposit Regularity:** Progress bar + Score e.g. `100% Active`. Explains value of having deposits in all calendar months.
* **Card D — Emergency Survival Reserves:** Progress bar + Buffer e.g. `3.8 Months`. Explains how savings cushion protects against loan default.

#### Section 5.3: What-If Delta Comparison Table (Only shows when sliders moved)
* Modern table comparing:
  * `Metric Name` | `Baseline Verified Value` | `Simulated Value` | `Net Shift (+/-)`

#### Section 5.4: Actionable Credit Building Tips
* Collapsible extruded card: `💡 Actionable Tips to Unlock Higher Credit Limits`.
* Tips: Maintaining ₹5,000 more savings buffer, never delaying utility bills, depositing cash digitally via UPI.

#### Section 5.5: Verified 6-Month Passbook Activity Ledger
* Collapsible table: `📋 View Recent 6-Month Passbook Activity Ledger`.
* Columns: `Date`, `Description (PII Scrubbed)`, `Category`, `Type (Credit/Debit)`, `Amount (₹)`, `Status`.

#### Section 5.6: 📑 Bank Appeal Credit Passbook Exporter (The Crown Feature)
* **Card Style:** Highlighted extruded card with an embossed Cobalt Blue accent border.
* **Title:** `📑 Official Bank Appeal Credit Passbook Exporter`
* **Description:** `Generate a formal, print-ready credit advocacy memorandum addressed to the Branch Credit Manager demonstrating your verified 6-month cash-flow stability and disciplined bill repayments.`
* **Action Buttons:**
  1. **Primary Button:** Extruded Cobalt Blue button `📥 Download Formal Bank Appeal Passbook (.html)`.
  2. **Secondary Button / Expander:** `👁️ Preview Formal Print-Ready Memorandum` (Opens an in-browser live preview).

---

### Section 6: Tab 2 — Institutional Underwriting & Fairness Audit (Bank Lens)

* **Tab Header:** `🏦 Institutional Underwriting & Algorithmic Fairness Audit (Bank Lens)`

#### Section 6.1: Institutional Risk Underwriting Console
* Metrics row: `Repayment Probability: 94.39%`, `Calibrated Logistic Logit: +2.8219`, `Underwriting Recommendation: Approved`.

#### Section 6.2: Local Prediction Explanation (Linear Log-Odds Decomposition)
* **Table of Feature Contributions:**
  * Columns: `Feature Name`, `Applicant Value (x)`, `Model Weight (β)`, `Local Contribution (β × x)`, `Direction (Positive/Negative)`.
* **Summary Counters:** `Base Intercept (β₀ = -3.20)`, `Net Total Logit (+2.82)`, `Sigmoid Output P (94.4%)`.
* **Explainer Box:** Explains difference between global model weights and local applicant contributions.

#### Section 6.3: Baseline Model Performance (25% Held-Out Test Split)
* 4-card metric strip:
  * `ROC-AUC: 0.5834`
  * `Accuracy: 80.0%`
  * `Precision: 80.8%`
  * `Recall: 98.5%`
* Collapsible: `🔍 Inspect Global Logistic Regression Weights`.

#### Section 6.4: Demographic Fairness & Disparate Impact Audit
* Institutional compliance table:
  * Columns: `Dimension`, `Reference Group`, `Comparison Group`, `Disparate Impact Ratio`, `Four-Fifths Rule (≥ 0.80)`, `Zero-Rate Check`.
  * Rows: `Gender (Female vs. Male)` and `Geography (Rural vs. Urban)`.
* **The Proxy Bias Dilemma Governance Alert:** Critical warning explaining why omitting demographics from inputs does not remove proxy discrimination.

---

### Section 7: Floating AI Financial Coach Widget (Chatbot)

*(Fixed floating pill button on bottom-right of screen).*

* **Collapsed State:**
  * Circular Neumorphic button with robot/chat icon `💬 Ask Financial Coach`.
  * Pulse dot indicating readiness.
* **Expanded State (Chat Drawer / Floating Card):**
  * Dimensions: `380px` width, `500px` height (Desktop) / Fullscreen Sheet (Mobile).
  * **Header:** `🤖 AltScore AI Financial Coach • Plain-English Explainer`.
  * **Quick Prompt Pills:**
    * `How can I raise my score to 850?`
    * `Why is my utility bill consistency so important?`
    * `How do I show this passbook to my bank branch manager?`
  * **Chat Thread:** User queries and assistant responses explaining scores, financial habits, and loan appeal steps.
  * **Input Bar:** Debossed text input with send button `➤`.

---

## 4. Desktop Web vs. Mobile Web (Phone Browser) Responsive Rules

| Feature / Area | Desktop Web Experience ($\ge 1024\text{px}$) | Mobile Web Experience (Phone: $375\text{px} - 430\text{px}$) |
| :--- | :--- | :--- |
| **Hero Banner** | Wide horizontal banner with inline title, subtitle, and prototype badge. | Stacked compact header; badge collapses into an icon with tooltip. |
| **Mode Selector** | Horizontal segmented control pill bar across canvas width. | Full-width segmented toggle with touch-friendly `48px` tap targets. |
| **Control Bar & Coach** | **2-Column Split:** Left (1.2) Profile/Upload, Right (1.8) What-If Sliders. | **Vertical Stack:** Ingestion Dropzone on top, What-If Coach stacked directly below. |
| **KPI Strip** | 3 equal-width columns side-by-side (`1fr 1fr 1fr`). | Stacked vertical cards or 1-row horizontal swipe carousel. |
| **What-If Sliders** | 2x2 grid (two sliders per row). | Single column (1 slider per row) with large touch-friendly slider thumbs. |
| **Navigation Tabs** | Side-by-side pill tabs with generous padding. | Horizontally scrollable touch tabs with active cobalt pill highlight. |
| **Ledger Table** | Full wide table with all 6 columns visible. | Horizontally scrollable table or compact transaction cards with debit/credit color tags. |
| **Passbook Export** | Side-by-side: Download button + embedded live preview window. | Full-width `📥 Download Passbook` CTA button; preview opens in a full-screen modal. |
| **AI Chatbot** | Floating popup window in bottom-right corner (`380px × 500px`). | Bottom sheet overlay that slides up from screen bottom on tap. |

---

## 5. Ready-to-Use Prompt for Downstream Design AIs

*(Copy and paste this section directly into your UI design AI tool)*

```text
You are an expert FinTech UI/UX designer. Create a responsive web and mobile-web design for "AltScore AI" using a modern NEUMORPHIC (Soft UI) aesthetic.

Key Specifications:
1. Palette: Soft gray-slate canvas (#E0E5EC or #E8ECF2), dual directional soft shadows (top-left white highlight, bottom-right soft dark shadow), deep cobalt blue accent (#2563EB), and high-contrast deep navy text (#0F172A).
2. Screen Hierarchy:
   - Header with Logo, subtitle, and "100% On-Device Privacy" badge.
   - Dual-Mode Segmented Switcher: "👥 Explore Synthetic Archetypes" vs "📥 Ingest Real Statement / SMS".
   - Control & What-If Area: File drag-and-drop / SMS paste on left, 4 interactive behavioral sliders on right (Income Stability, Bill Consistency, Regularity, Liquidity Buffer).
   - Sticky 3-Card KPI Strip: Illustrative Credit Score (300-900), Repayment Probability (%), and Pre-Approved Micro-Line (₹).
   - Main Tabs: "📱 Consumer Trust Passbook" and "🏦 Institutional Underwriting & Fairness Audit".
   - Crown Action: "📑 Bank Appeal Credit Passbook Exporter" with "Download Formal Passbook (.html)" button.
   - Floating AI Financial Coach chatbot widget on bottom-right.
3. Deliver both Desktop Web (1200px) and Mobile Web (390px) responsive layouts with thumb-friendly tap targets, high contrast, and accessible FinTech typography.
```
