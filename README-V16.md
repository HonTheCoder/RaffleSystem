# PULLTHELEVER V16 — No Character Layout Fix

This update is built from the V15 Heart-Eyes project and intentionally changes only `src/App.tsx` and `src/styles.css`.

## Fixed

- Selecting **Appearance → No Character** removes the Host's actual layout element rather than leaving an empty placeholder.
- The raffle stage switches to a centered single-column presentation layout, with a wider reel and larger readable winner name on desktop.
- The title, reel and draw button remain centered at desktop, iPad/tablet, and narrow phone widths.
- Selecting **The Host** again restores the existing V15 Host layout and animations.

## Preserved

- Participants, CSV import, draw history, localStorage data, custom themes, sounds, reset confirmation, winner selection, GLB character, V15 heart-eyes celebration.
- No changes to RNG, draw timing, character animations, security rules, or backend.

## Installation

1. Download the ZIP to your Windows Downloads folder, stop Vite with Ctrl+C.
2. Extract and run `INSTALL-V16.ps1` or use the PowerShell command supplied in ChatGPT.
3. The installer verifies the expected V15 source SHA-256 hashes, backs up the affected files to `D:\PULLTHELEVER-Backups`, and modifies `D:\3DRaffleWebsite` directly.
4. The installer runs `npm run test` and `npm run build`. If either fails, it restores only the changed source files.
5. Run `cd D:\3DRaffleWebsite` then `npm run dev`.

## Test manually

- In Appearance, select No Character. Return to Draw studio: the entire main raffle machine should be centered and enlarged, without an empty right column or below-reel character space.
- Test with a long winner name; it should wrap within the reel.
- Check at a desktop width and a phone/tablet width.
- Select The Host again: its original V15 position, animations and heart-eyes should return.
- Confirm previously imported names and draw history remain present.

## Verification limits

TypeScript compilation passed. Static responsive layout previews checked 1440, 1024, 768, 390, and 320 CSS-pixel widths in headless Chromium with centered machine and no horizontal overflow. These previews use the real stage styles but a reduced HTML fixture; they are not full production app/device tests. The uploaded Windows dependencies lack the Linux Rollup binary in this environment, so the Windows installer will run Vitest and the full Vite build.
