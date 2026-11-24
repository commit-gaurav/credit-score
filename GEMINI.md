# AltScore AI — Workspace Rules & Design Lock

## 1. Project & Tech Stack
- App: AltScore AI (Evaluates 6-month periodic transaction history to calculate an illustrative credit score, repayment probability, and loan eligibility).
- Stack: React + Vite + Tailwind CSS + Framer Motion + Lucide React + `react-router-dom` + `@react-oauth/google`.
- Architecture: Multi-page production web app with client-side routing (`react-router-dom`) and shared state (`AuthContext` + `CreditContext`).
- Routes:
  * `/login`: Authentication page with Google Sign-In.
  * `/`: Home page (Credit standing dashboard, What-If simulator, and Passbook view).
  * `/loan`: Loan page (Pre-approved limits, EMI calculations, terms, and lender disbursal).
  * `/your-data`: Your Data page (Uploaded bank statements, SMS alerts ingestion, plain-English behavioral metrics, and statement management).
  * `/ledger`: Ledger page (Sanitized 6-month periodic transaction flow, search, and category filters).
  * `/profile`: User profile, account management, liquid savings runway, and on-device privacy controls.
  * **Removed Route:** Old `/data` ("Score Data") route is completely removed.

## 2. Authentication & Protected Routes
- Protected routes via `AuthContext` using Google Authentication (`@react-oauth/google`).
- Unauthenticated users attempting to access protected pages (`/`, `/loan`, `/your-data`, `/ledger`, `/profile`) are redirected to `/login`.
- Clean Neumorphic login screen with Google OAuth button and on-device privacy guarantee.

## 3. Strict Real-Data Rule (No Prototype Elements)
- NEVER add synthetic personas (e.g. Ramesh Kumar, Sunita Devi, Aarav Sharma), demo mode switchers, or prototype/research disclaimers.
- All calculations run strictly on real user-uploaded CSV/PDF bank statements or pasted bank SMS alerts processed 100% on-device in browser memory.

## 4. No Technical Math in Main UI (Plain-English & PDF Exports)
- NEVER display raw logistic regression weights (β), logits ($z$), or technical model formulas on main application pages.
- Keep the UI 100% plain-English, intuitive, and user-friendly for everyday borrowers.
- Move user-specific measurements + "why it matters" into a downloadable User Report PDF.
- Move full measurement techniques, mathematical coefficients (β), odds ratios, and algorithmic fairness methodology into a downloadable Methodology PDF accessible inside the About modal.

## 5. Navigation & UX Clarity
- Keep every page uncluttered with generous whitespace and clear visual hierarchy.
- Top Navbar (Desktop `>= 768px`):
  * Left: Brand Logo + "AltScore AI".
  * Center: Main page navigation links (`Home`, `Loan`, `Your Data`, `Ledger`) with active pill indicator.
  * Right: `About` icon button placed directly beside the `Profile` icon/avatar button.
- Mobile Navigation (`< 768px`):
  * Top bar: Brand logo (left) + `About` icon placed directly beside the `Profile` icon (right).
  * Sticky bottom navigation bar with Neumorphic touch-friendly icon tabs (`Home`, `Loan`, `Your Data`, `Ledger`, `Profile`) with clean icon + short label, adhering to minimum 48px touch target height.

## 6. Warm Earthy Neumorphic Palette (Light Mode Only — Eye-Friendly & Colorful)
- NEVER add dark mode or dark-mode toggles.
- NEVER use neon gradients, harsh pure-white `#FFFFFF` canvas backgrounds, or multi-color gradient headings.
- Canvas & Surface Base: Warm Stone Grey `#E6E4DF`.
- Raised (Extruded) Shadow: `-6px -6px 14px rgba(255, 254, 250, 0.88), 6px 6px 14px rgba(178, 173, 164, 0.55)`.
- Inset (Debossed) Shadow: `inset 4px 4px 8px rgba(178, 173, 164, 0.55), inset -4px -4px 8px rgba(255, 254, 250, 0.85)`.
- Subtle Etched Border: `1px solid rgba(255, 255, 255, 0.55)`.
- Border Radius: `18px` to `24px` for cards, containers, and pills.
- Typography Colors:
  * Primary Text: `#1C2026` (High-contrast deep warm charcoal)
  * Secondary Text: `#575D66` (Muted warm slate)
- Tasteful Earthy Accent Palette (Vibrant, Non-Glaring, Eye-Friendly):
  * Sage Green: `#4F7A65` (soft tint `#DCE6DF`) — Healthy habits, credits, verified uploads, Prime risk tier
  * Muted Cobalt / Slate Blue: `#3B6790` (soft tint `#DCE5EE`) — Primary CTAs, active tabs, income, primary actions
  * Warm Terracotta / Clay: `#C46D4E` (soft tint `#EFE0DA`) — Alerts, debits, improvement areas, High Risk tier
  * Soft Ochre / Amber: `#C58B32` (soft tint `#F0E6D2`) — Near-prime tier, highlights, liquidity runway

## 7. Zero-Lag Sliders & 60FPS Performance
- Font: `Plus Jakarta Sans`.
- ALL numbers, scores, currency (₹), percentages, and table metrics MUST use `font-variant-numeric: tabular-nums` so digits stay sharp and never jitter.
- Smooth scrolling (`scroll-behavior: smooth`) must remain enabled globally.
- Zero-Lag Sliders: NEVER trigger full-page React re-renders on every slider pixel or rolling-number frame. Use Framer Motion `useMotionValue` + `useSpring` updating DOM text directly via `ref.current.textContent` for smooth 60fps performance without frame drops.
- All major page and view transitions MUST use the modular `<LiquidGlassTransition />` wrapper with configurable timing in one exported config object so animations can be swapped or customized later.

## 8. Responsive & Privacy Rules
- Must render cleanly on both Desktop (`>= 1024px`) and Phone (`375px–430px`) with zero horizontal page overflow (`overflow-x: hidden`).
- Touch targets (buttons, links, navigation tabs, slider thumbs) must be at least `48px` tall on mobile.
- Floating AI Financial Coach must be positioned with proper bottom clearance on mobile (`bottom-20` on `< 768px`) to never overlap the sticky bottom navigation bar.
- Keep all data parsing and PII redaction strictly client-side (on-device) in browser memory.

## 9. No Duplicate UI Controls
- Never repeat the same metric, button, or value readout twice inside the same card or modal.
- Avoid floating thumb bubbles on sliders that already display a prominent numeric value above.
- Restrict to only one primary Download action button per modal or view.

## 10. Unified Modal Backdrop
- All modals (About, Passbook Preview, SMS/Email Paste) MUST render via `ReactDOM.createPortal(..., document.body)` outside `<LiquidGlassTransition>`.
- Use one shared `<ModalBackdrop>` component (`fixed inset-0 z-50 bg-[#1C2026]/55 backdrop-blur-[3px]`) so the entire background darkens consistently across all devices.

## 11. Verification Rule
- After every code change, always run `npm run build` and fix all build/lint errors before finishing the turn.
