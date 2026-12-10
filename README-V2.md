# FAIRDRAW V2 — DevHon Edition

## Scope
- Adds an immersive Three.js particle sphere behind the raffle stage (decorative only).
- Replaces the generic sidebar card with real-time eligible / entries / winners counts.
- Changes stage/footer branding to **Powered by DevHon**.
- Keeps CSV importer, draw history, local storage, settings, modals, and cryptographically unbiased winner selection intact.
- Fixes the TypeScript `fatal.row` optional-number build error in raffle.ts.

## Install
Apply the supplied patch with the PowerShell script below. Back up originals first. Install new dependencies using `npm install`, then `npm run test` and `npm run build`.

## Fairness
The selected winner is determined before the cosmetic 3D/rolling animation begins. The 3D scene never chooses or modifies a winner. Local browser data remains editable by the device owner; this is not a tamper-proof externally audited draw.

## Performance and accessibility
WebGL is optional: if unavailable, a CSS visual fallback is displayed. Reduced-motion preference disables the WebGL scene. Device pixel ratio is capped and GPU resources are cleaned up on unmount.

## Verification
This environment cannot access npm registry, so the new Three.js dependencies and production build could not be run here. Execute tests and build on your machine before deployment.
