# PULLTHELEVER — The Raffle Experience

**Developed by DevHon** · React + TypeScript + Vite + Three.js

PULLTHELEVER is a standalone, responsive local-first raffle studio with CSV import, manual entries, a vertical name reel, audio, configurable event branding, and an animated 3D Host. The draw result uses browser cryptographic randomness. All motion, expressions, lever movement, and audio are presentation-only and cannot choose or change the winner.

## Requirements

- Node.js and npm (Node 20+ recommended)
- Modern Chromium, Firefox, or Safari with WebGL support

## Local development

```powershell
cd D:\3DRaffleWebsite
npm install
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

## Checks

```powershell
npm run test
npm run build
```

## How to use

1. Go to **Participants**; import a CSV or enter participant names manually.
2. Customize event title, subtitle, colors, and reveal preferences under **Appearance**.
3. Open **Draw studio**, then press **Spin the Raffle**.
4. The winner is randomly selected **before** the lever animation. The Host pulls the lever, the name reel spins, and the selected winner is revealed.
5. Winner records can be exported from **Draw history**.

## New in V14

- Rebranded visible website and browser title to **PULLTHELEVER**.
- Added **Reset Everything** under **Appearance** with a type-`RESET` confirmation. It resets participants, winners, and preferences, and returns to Draw studio. No unrelated browser data is cleared.
- Added an optional gentle 3D idle dance and occasional 3D **happy / impatient thought-face bubbles**, created as actual Three.js geometry rather than Unicode emoji or images. Disable each effect under Appearance.
- Improved phone, iPad, and tablet layouts, including iOS-friendly form sizes, safe-area spacing, and reduced-motion handling.
- Preserved existing secure draw, CSV parser, winners, audio and local-storage key names; old browser raffle data remains accessible after updating.

## Data safety and fairness

The current app stores participants, results, and preferences in your browser using the legacy `fairdraw:*` keys solely for compatibility. **Do not change these keys during rebranding** or existing data would appear lost. Reset Everything deliberately clears these three project-specific keys, after explicit confirmation.

The selection uses `crypto.getRandomValues()` with rejection sampling to avoid modulo bias. When **Exclude previous winners** is enabled, already-selected participant IDs are excluded from later draws. A local-only app does not prevent an organizer from editing participant data; it is not independently tamper-proof or externally audited.

## Runtime and fallback

WebGL is needed for the Host. If unavailable, the site can continue to draw without the 3D Host. Animated transitions honor `prefers-reduced-motion`. Smaller devices arrange the Host below the name reel so participant names remain readable. Avoid using many browser tabs rendering 3D simultaneously.

## Source layout

- `src/App.tsx`: UI, state, CSV import, settings, reset confirmation and draw timing
- `src/components/HostCharacter3D.tsx`: Host GLB viewer, lever, idle dance, and 3D expression bubbles
- `src/lib/raffle.ts`: secure selection and CSV utilities, deliberately preserved from V13
- `src/lib/hostMotion.ts`: bounded joint and lever timing math
- `src/styles.css`: desktop and responsive layouts
- `public/models/`: existing rigged GLB model
- `public/audio/`: supplied sound effects

## Deploying

Run `npm run build`, then deploy the generated Vite build using your regular GitHub/Vercel workflow. No database or secrets are required for the current local-first version. Test on actual phones/tablets before using it for an event.
