# Implementation Plan: Initialize React + Vite + Tailwind Frontend Shell for AltScore AI

Initialize a responsive **React + Vite + Tailwind CSS + Framer Motion + Lucide Icons** web application for **AltScore AI** strictly conforming to the **Warm-Grey Neumorphism Design Lock** defined in [`GEMINI.md`](file:///d:/credit%20project/GEMINI.md).

---

## Goal Description

AltScore AI requires a flagship web frontend to replace the Python Streamlit prototype with an ultra-responsive, mobile-first Single-Page Application (SPA). 

This initial step establishes:
1. **The Modern Build & Frontend Foundation:**
   - React 18/19 + Vite 6 + Tailwind CSS + Framer Motion + Lucide React.
   - Clean project scaffolding in the root workspace without interfering with the Python backend/tests.
2. **Strict Warm-Grey Neumorphism Visual System:**
   - Warm greyish stone canvas base: `#E6E4DF` (Light mode only; zero harsh white or neon gradients).
   - Reusable CSS utility classes: `.neu-raised`, `.neu-inset`, `.neu-btn` (with active tactile depression), and `.neu-pill`.
   - Plus Jakarta Sans typography with `tabular-nums` on all metrics/numbers and global smooth scrolling.
3. **Responsive Global Shell & Navigation (PC $\ge 1024\text{px}$ & Phone $375\text{px}–430\text{px}$):**
   - **Top Header Bar:** Embossed Cobalt Blue Credit Shield icon, bold title, subtitle, on-device privacy badge with pulsing status dot, and a circular embossed `(?)` button launching a Neumorphic info drawer.
   - **Collapsible Prototype Notice Strip:** Embossed accordion bar explaining non-lending self-advocacy status, dismissible on mobile.
   - **Top-Level Dual-Mode Segmented Switcher:** Debossed pill trough with a smoothly sliding raised active pill (Framer Motion `layoutId`) toggling between *"Explore Synthetic Archetypes"* and *"Ingest Real Statement / SMS"*.
   - **Minimal Footer:** Regulatory disclaimer and version badge.
4. **Verification:** Validated with `npm run build`.

---

## User Review Required

> [!IMPORTANT]
> **Coexistence with Python Backend:**  
> The React web app will be initialized directly in the root workspace (`D:\credit project`). Existing Python backend files (`app.py`, `features/`, `model/`, `data/`, `tests/`, `.venv/`) remain completely untouched and preserved.

> [!NOTE]
> **Design Lock Conformance ([GEMINI.md](file:///d:/credit%20project/GEMINI.md)):**  
> - Canvas background: strictly `#E6E4DF`.
> - Shadows: strictly `-6px -6px 14px rgba(255, 254, 250, 0.88), 6px 6px 14px rgba(178, 173, 164, 0.55)` for raised elements, and `inset 4px 4px 8px rgba(178, 173, 164, 0.55), inset -4px -4px 8px rgba(255, 254, 250, 0.85)` for debossed elements.
> - High-contrast text: `#1C2026` primary, `#575D66` secondary.
> - Minimum `48px` touch targets on phone screens.

---

## Proposed Changes

```
credit-project/
├── package.json               # [NEW] React, Vite, Tailwind, Framer Motion, Lucide React dependencies
├── vite.config.js             # [NEW] Vite configuration with React plugin
├── tailwind.config.js         # [NEW] Custom Neumorphic shadow tokens, colors & fonts
├── postcss.config.js          # [NEW] PostCSS configuration
├── index.html                 # [NEW] Plus Jakarta Sans font preloading & meta viewport
├── src/
│   ├── index.css              # [NEW] Tailwind directives, Neumorphic utilities (.neu-raised, .neu-inset, .neu-btn), smooth scroll
│   ├── main.jsx               # [NEW] React entrypoint
│   ├── App.jsx                # [NEW] Main layout shell orchestrating Header, Notice, Switcher & Footer
│   └── components/
│       ├── Header.jsx         # [NEW] Brand shield, title, privacy pill, circular (?) help button
│       ├── InfoDrawer.jsx     # [NEW] Neumorphic modal/drawer explaining on-device privacy & scoring
│       ├── NoticeStrip.jsx    # [NEW] Collapsible embossed prototype disclaimer
│       ├── ModeSwitcher.jsx   # [NEW] Debossed pill trough with sliding Framer Motion active pill
│       └── Footer.jsx         # [NEW] Compliance disclaimer and version badge
```

---

### Component 1: Build Scaffolding & Configuration

#### [NEW] `package.json`
* Core scripts: `"dev": "vite"`, `"build": "vite build"`, `"preview": "vite preview"`.
* Dependencies:
  * `react`: `^18.3.1`, `react-dom`: `^18.3.1`
  * `framer-motion`: `^11.18.0`
  * `lucide-react`: `^0.469.0`
* DevDependencies:
  * `vite`: `^6.0.7`, `@vitejs/plugin-react`: `^4.3.4`
  * `tailwindcss`: `^3.4.17`, `postcss`: `^8.4.49`, `autoprefixer`: `^10.4.20`

#### [NEW] `tailwind.config.js`
* Custom Neumorphic shadows matching [`GEMINI.md`](file:///d:/credit%20project/GEMINI.md).
* Palette: `canvas: '#E6E4DF'`, `text-main: '#1C2026'`, `text-muted: '#575D66'`, `accent-blue: '#2563EB'`.
* Font family: `Plus Jakarta Sans`.

#### [NEW] `index.html`
* Loads `Plus Jakarta Sans` Google font.
* Viewport meta tag with touch optimization.

---

### Component 2: Design System & Styling (`src/index.css`)

#### [NEW] `src/index.css`
* Tailwind imports + Neumorphic classes (`.neu-raised`, `.neu-inset`, `.neu-btn`, `.neu-pill`).
* Smooth scrolling and global `tabular-nums` enforcement.

---

### Component 3: Global Shell & Navigation Components

#### [NEW] `src/components/Header.jsx`
* Embossed Cobalt Blue Credit Shield icon, title, subtitle, on-device privacy badge with status pulse, and circular `(?)` button.
* Responsive: 60px height on mobile.

#### [NEW] `src/components/InfoDrawer.jsx`
* Neumorphic slide-out drawer / modal with `AnimatePresence`.

#### [NEW] `src/components/NoticeStrip.jsx`
* Embossed accordion bar explaining educational self-advocacy role. Dismissible on mobile.

#### [NEW] `src/components/ModeSwitcher.jsx`
* Debossed pill trough with `layoutId` animated sliding active pill (`48px` touch target).

#### [NEW] `src/components/Footer.jsx`
* Minimal footer with regulatory disclaimer and version tag.

#### [NEW] `src/App.jsx`
* Single-page shell connecting Header, NoticeStrip, ModeSwitcher, Active Mode Container, and Footer.

---

## Verification Plan

### Automated Build Verification
1. Run `npm install` (using `BypassSandbox: true` if needed for network access on Windows).
2. Run `npm run build` to verify clean compilation with zero warnings/errors.

```powershell
npm run build
```

### Manual Verification
1. Inspect at $1280\text{px}$ (Desktop): Verify `#E6E4DF` canvas, dual shadows, drawer open/close, mode switcher animation.
2. Inspect at $390\text{px}$ (Mobile): Verify $60\text{px}$ header, $\ge 48\text{px}$ touch targets, zero horizontal scroll.
