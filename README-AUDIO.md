# FAIRDRAW V2 Audio Upgrade

- 8-second draw: drum roll starts immediately, suspense horn starts at 4.3 seconds, fanfare starts on reveal.
- UI click effect on interactive buttons, links and checkbox/color controls.
- Existing Sound toggle mutes all effects. Browser autoplay restrictions can block audio until user interacts.
- Winner is selected cryptographically **before** animation starts; audio cannot influence selection.
- Audio files in `public/audio` can be replaced with assets you have permission to use.
- Source audio supplied by the project owner; verify licenses/attribution before public distribution.
- The optional `tada-military.mp3` is included as an alternate fanfare, but not automatically played.
- This patch updates `src/App.tsx` from the FAIRDRAW V2 patch and adds assets. Back up local edits before applying.
