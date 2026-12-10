# V14 Migration Notes

The public product name changed from FAIRDRAW to **PULLTHELEVER**.

- Existing browser storage keys remain `fairdraw:people`, `fairdraw:winners`, `fairdraw:settings` to preserve existing local raffles.
- CSV, cryptographic draw selection and winner history are unchanged.
- The settings page offers Reset Everything with a typed confirmation (`RESET`) and two optional 3D Host features.
- The standalone ZIP is a full source project. To safely update your existing Windows project, use `INSTALL-V14.ps1` at the archive root; it targets only `D:\3DRaffleWebsite` and backs up files before replacing them.

Do not copy source files into a running unrelated project, and don't delete `node_modules` or browser storage just to install this update.
