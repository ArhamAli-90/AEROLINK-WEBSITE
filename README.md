# AEROLINK · Aviation Operations & Intelligence

Interactive scroll-driven aviation showcase built around a 118-frame commercial aircraft approach sequence (`frames/ezgif-frame-001.jpg` – `ezgif-frame-118.jpg`), theme-reactive dark/light canvas atmosphere, and connected terminal operations modules (**BagTrack**, **Airport Operations**, **CrewConnect**, and **Fleet**).

## Project Structure

- `index.html` — Semantic page markup & Tailwind design config
- `styles.css` — Aero Obsidian light/dark theme tokens, glass HUD styles, and scroll reveal CSS
- `script.js` — Scroll-synchronized 118-frame `<canvas>` engine, procedural clouds/particles, multi-country clocks, and theme switcher
- `frames/` — 118 sequential JPEG frames (`1920x1080`)
- `vercel.json` — Edge CDN cache headers (`immutable` caching for `/frames/*`) and clean static routing for Vercel
- `Main.java` — Zero-dependency Java 8+ local HTTP server for running locally in VS Code, Android Studio, or Antigravity
- `DESIGN.md` — Aero Obsidian design system specification

## Deploy on Vercel

1. Import this repository (`ArhamAli-90/AEROLINK-WEBSITE`) in the [Vercel Dashboard](https://vercel.com/new).
2. Keep **Framework Preset** as **Other** and **Root Directory** as `./` (no build command required — `index.html`, `styles.css`, `script.js`, and `frames/` are served directly from root).
3. Click **Deploy**.

Or deploy via Vercel CLI:

```bash
npx vercel --prod
```

## Run Locally (Java)

```bash
javac Main.java
java Main
```

Then open `http://localhost:8080`.
"# car-assoseries" 
"# car-assoseries" 
