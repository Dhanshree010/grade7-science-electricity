# grade7-science-electricity

Interactive **NCERT Grade 7 Science (Curiosity) — Chapter 3: Electricity: Circuits and Their Components** learning module and **1v1 Circuit Duel** battle arena for **Medha Vatika** (`medhavatika.com`).

## Features
- **Home Page** — Drafting-sheet blueprint hero with an interactive split schematic + real-world corkboard LED circuit.
- **Introduction** — *Lights Out in Sector 7* story hook and interactive *Safe or Unsafe?* sorting gate.
- **Concepts Handbook** — Visual cards for Sections `3.1–3.4` (torchlight, cell vs. battery, incandescent bulb vs. LED, switches, 6 standard NCERT symbols, conductors vs. insulators).
- **Simulations & Games (6 Activities)**
  1. X-Ray Torch Dissection
  2. Power Pack Snap (`+` to `−` series cells)
  3. Flip the LED! Conveyor
  4. Circuit Doctor & Corkboard Safety-Pin SOS Switch (live 650 Hz Web Audio Morse tone)
  5. Blueprint Translator & Hardware-to-Symbol Morph
  6. Glow or Stay Dark? Conduction Tester + Insulation Rescue
- **Wrap-Up & Free Lab Sandbox** — Red-Pen Diagram Audit, Real-World Reasoning Tile Builder, printable/PNG-exportable Lab Card, and open SVG circuit builder.
- **1v1 Circuit Duel** — Zero-login, kid-safe battle mode (*TV Remote Zigzag Teardown Race*, *Confidence Clash* polls, *Sabotage & Fix*, *Red-Pen Tiebreaker*, Practice Bot, and live 2-tab sync via `BroadcastChannel`).

## Quick Start (No API Keys Required)

**Requirements:** Node.js `>= 20`

```bash
npm install
npm run dev
```

### Scripts
- `npm run dev` — Start local development server
- `npm test` — Run Vitest unit tests (`solveCircuit` + `Circuit Duel` helpers)
- `npm run build` — TypeScript check + production build into `dist/`
- `npm run preview` — Serve the built `dist/` bundle locally

## Test 1v1 Circuit Duel in Two Tabs
1. Run `npm run dev` (or `npm run preview`).
2. Open the app in **Tab 1** → click **1v1 Duel** → **Create Duel Room**.
3. Copy the invite link (`?room=XXXX`) and open it in **Tab 2** (or enter the 4-letter code under **Join Duel Room**).
4. Both tabs sync live via `BroadcastChannel` + `localStorage` with zero backend setup.

## Optional Environment Variables
Copy `.env.example` to `.env.local` only if you later wire a cross-device multiplayer backend (Supabase Realtime, Firebase, or Socket.IO) or account progress API.

## Deployment
This builds to a pure static bundle in `dist/` and works out of the box with:
- **Vercel** (`vercel.json` included)
- **Netlify** (`netlify.toml` included)
- **GitHub Pages / any static host** (`base: './'` already configured in `vite.config.ts`)
