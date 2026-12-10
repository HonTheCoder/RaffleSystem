<div align="center">

# PULLTHELEVER

### Make every winner reveal a moment worth remembering.

**A cinematic, customizable raffle experience for live events, giveaways, and celebrations.**

**Designed & developed by [DevHon](https://github.com/HonTheCoder)**

![React](https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-3D-black?style=flat-square&logo=threedotjs&logoColor=white)

**Import names. Pull the lever. Celebrate the winner.**

</div>

---

## The experience

PULLTHELEVER transforms a regular name picker into a showpiece. A vertical name reel builds suspense with a drum roll and dramatic reveal, while an animated 3D Host reaches for the lever and celebrates alongside the winner. Everything from the event title to the accent colors can be tailored to your occasion.

> **Built for the spotlight, engineered for fairness.** The visuals bring the excitement; a separate cryptographically secure selection routine determines the result.

### Highlights

- **The live raffle stage** — a large, readable vertical name reel built for big screens and live presentations.
- **Animated 3D Host** — a character powered by Three.js, with lever interaction, idle motion, celebration animation, and 3D expressions; switch to a clean *No Character* stage when preferred.
- **Event-ready audio** — click feedback, suspense drum roll, a horn/riser, fanfare, and optional sound controls.
- **Easy participant management** — import `.csv` files, add names one by one or in bulk, skip duplicates, search entries, and export the list.
- **Winner history** — keep a record of each draw with its timestamp and eligible pool details; export results as CSV.
- **Personalized design** — editable event title/subtitle, primary and secondary colors, curated color palettes, and animation preferences.
- **Start fresh securely** — *Reset Everything* requires typing `RESET` before deleting this raffle's browser-saved data.
- **Responsive and accessible-minded** — phone/tablet layouts, reduced-motion handling, semantic controls, and keyboard focus styles.

## Built with

| Layer | Technology | Role |
| --- | --- | --- |
| UI | **React 19 + TypeScript 5** | Typed, component-driven frontend |
| Tooling | **Vite 6** | Fast development server and production bundling |
| 3D | **Three.js** + optimized **GLB/glTF** | Character rendering, rig/lever motion, and 3D expressions |
| Styling | **Custom CSS**, CSS variables, **DM Sans**, **Space Grotesk** | Responsive layouts, event themes, and typography |
| Icons | **Lucide React** | Consistent iconography |
| CSV | **Papa Parse** | Participant import and validation |
| Celebration | **canvas-confetti** + HTML audio | Winner reveals and sound effects |
| Fair draws | **Web Crypto API** (`crypto.getRandomValues`) | Uniform random index with rejection sampling |
| Tests | **Vitest** | Raffle, motion, and expression unit tests |
| Persistence | **Browser localStorage** | Keeps event entries, history, and settings locally |

**Architecture:** browser-only frontend. No backend, database, login, or paid API is required for this version.

## Get started

**Requirements:** Node.js 20+ and npm; a modern browser with WebGL for the 3D Host.

```powershell
# Clone your repository
git clone https://github.com/HonTheCoder/RaffleSystem.git
cd RaffleSystem

# Install dependencies and start local development
npm install
npm run dev
```

Open the address Vite prints, normally **http://localhost:5173/**.

To run the project's checks:

```powershell
npm run test
npm run build
npm run preview
```

### Using PULLTHELEVER

1. In **Participants**, import a CSV (a `Name` column or a single-column file works) or add entries manually.
2. In **Appearance**, set the event name, theme colors, sound options, and whether to show the Host.
3. Open **Draw studio** and select **Spin the Raffle**.
4. The app chooses a winner *before* the lever and reel animations play. The chosen name is then revealed.
5. Review and export results in **Draw history**. Use **Reset Everything** to start a genuinely new event when needed.

Example CSV:

```csv
Name
Alex Rivera
Jamie Santos
Taylor Cruz
```

## Fairness, privacy & limitations

**Unbiased selection:** the app uses `crypto.getRandomValues()` and rejection sampling rather than `Math.random()` or weighted entries. When *Exclude previous winners* is enabled, previously selected participants are removed from later eligible pools.

**Not independently tamper-proof:** this is a client-side raffle. Its host can still change participant lists or browser data. The app does **not** offer third-party verification, signed audit logs, or server-enforced anti-tampering controls. Use an independently supervised or verifiable process for prizes requiring formal auditability.

**Local-first:** participants, winner history, and preferences stay in the current browser's `localStorage`. They are not synchronized across devices. Clearing browser data, using another browser, or opening another device can result in different records. Export important results before clearing data.

**Media:** the included sounds and character assets may have separate creator licenses. Verify their reuse and redistribution terms before publishing or redistributing a public copy.

## Project structure

```text
RaffleSystem/
├── public/
│   ├── audio/                 # Raffle and UI sound files
│   ├── models/                # 3D Host GLB model
│   └── favicon.svg
├── src/
│   ├── components/
│   │   └── HostCharacter3D.tsx
│   ├── lib/
│   │   ├── raffle.ts          # CSV + cryptographic selection
│   │   ├── hostMotion.ts      # Lever and character motion math
│   │   ├── hostMood.ts        # Happy/heart-eyes expression state
│   │   └── *.test.ts          # Unit tests
│   ├── App.tsx                # App UI and raffle flow
│   ├── main.tsx
│   └── styles.css             # Themes + responsive layout
├── index.html
├── package.json
├── package-lock.json
└── vite.config.ts
```

## Deployment

PULLTHELEVER can be deployed as a **static Vite app** on Vercel. Connect the GitHub repository, use `npm run build`, and publish the generated `dist` folder. HTTPS is recommended so the Web Crypto API and modern browser features operate in a secure context.

The site is responsive by design, but **test on the actual iOS, iPadOS, and Android devices** used for your event. WebGL availability and audio autoplay policies can vary by device/browser.

---

<div align="center">

**PULLTHELEVER** — *The moment before the name is called.*

**Developed by [DevHon](https://github.com/HonTheCoder)**

*Interested in a custom interactive website, event experience, or creative frontend? Explore my projects on GitHub.*

</div>
