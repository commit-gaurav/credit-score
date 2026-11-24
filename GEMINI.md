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

## 6. Warm Earthy Neumorphic Palette & Tonal Surface Hierarchy (Light Mode Only)
- NEVER add dark mode or dark-mode toggles.
- NEVER use neon gradients, harsh pure-white `#FFFFFF` canvas backgrounds, or multi-color gradient headings.

### A. Tonal Surface Hierarchy (Separating Chrome from Canvas)
- **Main Page Canvas**: `#E6E4DF` (Warm Stone Grey).
- **Navbar & Bottom Nav Surface**: `#D9DDD8` (Cool-Warm Sage-Stone tint, slightly deeper than canvas with `backdrop-blur-md` and a crisp bottom/top border `rgba(79, 122, 101, 0.22)` so navigation is unmistakably distinct from the body).
- **Elevated Card Surfaces**: Keep base `#E6E4DF` for neutral cards, and use subtle, low-saturation tinted Neumorphic card surfaces for key sections:
  * **Sage Card Tint**: `#DFE5DF` (border `rgba(79, 122, 101, 0.24)`) — Healthy habits, verified uploads, Prime tier
  * **Slate Blue Card Tint**: `#DEE3E8` (border `rgba(59, 103, 144, 0.24)`) — Primary CTAs, active tabs, income streams
  * **Warm Ochre Card Tint**: `#EAE4D7` (border `rgba(197, 139, 50, 0.26)`) — Near-prime tier, liquidity runway, warnings
  * **Soft Terracotta Card Tint**: `#EAE0DC` (border `rgba(196, 109, 78, 0.24)`) — Alerts, debits, improvement areas, High Risk tier

### B. Accent Palette (Rich Yet Eye-Friendly — No Neon, No Pure White)
- **Primary Brand Slate-Cobalt**: `#2F5D8A` (hover `#244A70`) — Primary CTAs, active pills, links, key brand icons
- **Deep Sage Green**: `#3F6F58` (soft tint `#DFE5DF`) — Verified credentials, credits, healthy cash flow, Prime tier
- **Warm Ochre / Amber**: `#B87D28` (soft tint `#EAE4D7`) — Near-prime highlights, survival runway, alert badges
- **Warm Terracotta**: `#B85D40` (soft tint `#EAE0DC`) — Outflow debits, improvement alerts, High Risk tier

### C. Neumorphic Dual Shadows & Radii
- **Raised (Extruded) Shadow**: `-6px -6px 14px rgba(255, 254, 250, 0.88), 6px 6px 14px rgba(178, 173, 164, 0.55)` (tuned to match each tinted surface so the 3D relief stays sharp).
- **Inset (Debossed) Shadow**: `inset 4px 4px 8px rgba(178, 173, 164, 0.55), inset -4px -4px 8px rgba(255, 254, 250, 0.85)`.
- **Subtle Etched Border**: `1px solid rgba(255, 255, 255, 0.55)` on neutral cards, or matching tinted rgba borders on colored surfaces.
- **Border Radius**: `18px` to `24px` for cards, containers, and navigation pills.
- **Typography Colors**:
  * Primary Text: `#1C2026` (High-contrast deep warm charcoal)
  * Secondary Text: `#575D66` (Muted warm slate)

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
