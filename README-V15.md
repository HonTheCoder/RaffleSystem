# PULLTHELEVER V15 — 3D Heart-Eyes Update

This is a targeted visual update built from the existing V14 project.

## Changes

- Removed the impatient/sad 3D thought face entirely. After a draw, the Host cannot display it again.
- Added a true 3D smiley with pink heart-shaped eyes made with beveled Three.js extruded geometry and a glossy material.
- Heart-eyes appear the moment the winner is revealed and remain visible briefly when the Host returns to idle (approximately 7–9 seconds total).
- The standard happy 3D face can still appear sometimes when waiting, but never during the lever pull or name reel spin.
- The heart-eyes appear without animated pulsing for users who prefer reduced motion.
- Appearance copy updated to explain this behavior.
- No changes to secure winner selection, CSV parsing, participants, audio, themes, storage keys, or GLB model.

## Install

1. Download this ZIP to Downloads.
2. Stop the running Vite server (Ctrl+C).
3. Run the PowerShell block provided in ChatGPT, or extract this ZIP and run INSTALL-V15.ps1.
4. The installer validates original V14 source hashes, backs up replaced files outside your project, applies only five files, runs tests and production build, and reverts those files on failure.
5. Start: `cd D:\3DRaffleWebsite` then `npm run dev`.

## Verify

- Before a draw: sometimes a happy face, never an impatient one.
- During pull/spin: no floating expression covering the name reel.
- On winner reveal: the host displays glossy 3D heart eyes and a smile.
- After jumping: heart eyes linger for several seconds while idle, then disappear without becoming a sad face.
- With the Appearance > 3D mood expressions setting off, no faces appear.
- Check existing participant list, draw history, and current theme: they should be unchanged.

## Scope and limitations

This is a visual-only patch. Existing automatically generated GLB skin weights still constrain natural limb movement. Browser rendering and visual timing must be checked locally. This update does not alter the actual raffle probability or draw fairness.
