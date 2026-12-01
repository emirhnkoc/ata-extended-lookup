# ATA Lookup (S1000D Issue 7)

**Live:** [https://ata100.emirhan.me](https://ata100.emirhan.me)

An offline-capable, mobile-first **ATA / S1000D Standard Numbering System (SNS)** reference built for aircraft maintenance technicians, interns, and aviation maintenance students.

## Highlights

- **Official S1000D Issue 7 (`2026-07-16`) Dataset**: Extracted directly from S1000D Chapters `8.2.1` (Generic SNS, Systems `00–18`) and `8.2.5` (Air vehicle, engines and equipment, Systems `20–99`), covering **89 chapters**, **94 system variants**, and **556 subsystems** — including modern propulsion chapters (`72` Electric engine, `85` Fuel cell system, `86` Lift system, `87` Propulsion battery).
- **Gallery-Style Right-Edge ATA Scrubber**: Touch/pointer-draggable vertical index (`00` → `99`) with 1:1 scroll tracking, a spring-animated cockpit readout loupe, subtle haptic feedback on mobile, `IntersectionObserver` scroll sync, and keyboard slider navigation.
- **Civil / All / Military Scope & Multi-Variant Tabs**: Defaults to **Civil** aviation systems; toggle **All** or **Military** with one click. Chapters `42`, `46`, and `72` present their official S1000D variants via accessible tabs.
- **Bilingual UI (`TR` / `EN`) + Turkish Aviation Search**: Preserves verbatim English S1000D titles and definitions while supporting diacritic-insensitive Turkish search (`iniş takımı` / `inis takimi`, `yakıt`, `buzlanma`, `hidrolik`, `32-40`, `3240`).
- **AMM Hangar / Night Apron Themes**: High-contrast daylight manual theme and dark flight-deck/apron theme following system preference without FOUC.
- **Quick Copy, Favorites & `⌘K` Palette**: One-tap copy with toast confirmation, starred chapters (`localStorage`), full S1000D reading drawer, and `⌘K` / `Ctrl+K` command menu.
- **Offline PWA**: Pre-cached via Workbox (`vite-plugin-pwa`) for hangar use without connectivity.

## Tech Stack

- **React 19** + **TypeScript** + **Vite 6** + **Tailwind CSS v4**
- **@base-ui/react** (Drawer/Dialog & Tabs), **cmdk**, **motion**, **sonner**, **lucide-react**
- **Vitest** for unit & dataset integrity tests
- **Python (`PyMuPDF`)** reproducible extraction script (`scripts/extract_s1000d_sns.py`)

## Development

```bash
npm install
npm test
npm run typecheck
npm run dev
```

### Production Build & Preview

```bash
npm run build
npm run preview
```

### Re-extracting S1000D Data

Place `S1000D Issue 7.pdf` at the configured path in `scripts/extract_s1000d_sns.py` and run:

```bash
python scripts/extract_s1000d_sns.py
```

## Docker / Dokploy Deployment

The repository includes a multi-stage `Dockerfile` (`node:22-alpine` build → `nginx:alpine` static SPA server on port `80`) and `nginx.conf`.

## License

Available under the [MIT License](LICENSE).
