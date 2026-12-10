# FAIRDRAW V10 - Host Motion and Framing

This update starts from the user's uploaded FAIRDRAW-V9-Latest.zip.

## Changed
- `src/components/HostCharacter3D.tsx`: orthographic responsive framing, more stable camera bounds, crossfaded animation actions, smoother lever timing, subtle breathing/idle movement, safer resource cleanup.
- `src/styles.css`: canvas clipping/size overrides.

## Preserved
- `src/App.tsx`, `src/lib/raffle.ts`, CSV handling, cryptographic draw selection, winner history, sounds, settings, assets and branding are unchanged.

## Limitations
- The auto-rigged model has estimated skin weights. These improvements cannot make inaccurate hand contact or deformation anatomically perfect. A corrected rig and tailored animation would be needed for truly natural movement.
- Run `npm install`, `npm run test`, and `npm run build` locally before production use.

## Safe install
The included INSTALL-V10.ps1 installs to `D:\FAIRDRAW-V10-Test` by default, never overwriting your live project. Run it from PowerShell after extracting the ZIP.
