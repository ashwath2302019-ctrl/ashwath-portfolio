# Ashwath S K — Portfolio

**Engineering meets imagination.**  
A scroll-choreographed, WebGL-driven portfolio built with Next.js App Router, TypeScript, Tailwind CSS, Three.js / React Three Fiber, Drei, GSAP ScrollTrigger, and Lenis.

## Architecture & Sections

- **Hero (`src/components/sections/HeroSection.tsx`)**: Multi-angle portrait (`public/assets/portraits/`) with cursor-responsive view switching, oversized `ASHWATH` typography, and a Ghost of Tsushima-inspired Three.js atmosphere (`TsushimaHeroScene.tsx`) featuring crimson maple leaves (`maple-leaf.glb`) and subtle outer-edge topographic contour lines.
- **Story & Stats (`src/components/sections/StorySection.tsx`)**: Progressive scroll-revealed narrative and animated editorial counters.
- **Experience (`src/components/sections/ExperienceSection.tsx`)**: Sticky timeline on desktop / vertical timeline on mobile with an interactive Playwright testing simulation (Tacbot AI) and 3D EV hub motor (`hub-motor.glb`, SPR EMF Innovations).
- **Selected Creations (`src/components/sections/ProjectsSection.tsx`)**:
  - **01 — Digital Twin Solar Panel (`SolarTwinShowcase.tsx`, `solar-panel.glb`)**: Scroll-controlled 3D solar panel with Normal / Shading / Overheating modes and simulated telemetry.
  - **02 — Digital Twin Pump Monitoring (`PumpTwinShowcase.tsx`, `industrial-pump.glb`)**: Scroll-controlled 3D centrifugal pump with bounding-box-fitted three-quarter camera orbit, Digital Twin wireframe replica, and Normal / Warning / Fault modes.
  - **03 & 04 — Personal Finance Tracker & We Build Website**: Desktop horizontal scroll-pinned showcase (vertical on mobile) with case-study modals.
- **Technical Toolkit (`src/components/sections/SkillsSection.tsx`)**: Scroll-driven 3D CPU & socket assembly (`ProcessorCanvas.tsx`, `unmarked_processor_cpu__socket_hp_lp_anim.glb`) with exploded view, circuit pathways, and 6 interactive skill categories.
- **Creator (`src/components/sections/CreatorSection.tsx`)**: 3D YouTube logo (`youtube-logo.glb`), audio waveforms, and `44,000+` subscriber milestone.
- **Education & Contact Finale**: Editorial credentials, copy-email action, and resume download (`public/Ashwath_SK_Resume.pdf`).

## Asset Locations & Optimization

- **3D Models (`public/models/`)**: Draco-compressed GLBs with WebP textures (`1024px` max) optimized via `@gltf-transform/cli` while preserving node hierarchies and embedded animations. Original unoptimized GLBs are backed up locally in `.local-archive/models-orig/` (gitignored).
- **Local Draco Decoders (`public/draco/`)**: `draco_decoder.js`, `draco_decoder.wasm`, and `draco_wasm_wrapper.js` served locally so Three.js `useGLTF` requires no external CDN.
- **HDRI (`public/assets/hdri/studio_small_08_1k.hdr`)**: Shared studio environment lighting across Three.js scenes (`src/lib/studioHdri.ts`).
- **Fonts (`src/fonts/`)**: Locally hosted variable WOFF2 fonts (`ClashDisplay-Variable.woff2`, `Satoshi-Variable.woff2`, `CabinetGrotesk-Variable.woff2`) with license files (`*_FFL.txt`).
- **Portraits (`public/assets/portraits/`)**: Optimized WebP portraits (`front.webp`, `left-mid.webp`, `left-far.webp`, `right-mid.webp`, `right-far.webp`).

## Environment Variables

- `NEXT_PUBLIC_SITE_URL` *(optional)*: Stable canonical production domain used for `metadataBase`, canonical links, Open Graph, `/sitemap.xml`, `/robots.txt`, and JSON-LD (configured in `src/lib/site.ts`, see `.env.example`). Defaults to `VERCEL_PROJECT_PRODUCTION_URL` on Vercel or `https://ashwath-portfolio.vercel.app`.

## Local Development & Production

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
# Type check
npx tsc --noEmit

# Lint
npm run lint

# Production build & start
npm run build
npm run start
```

## Deploy to Vercel

1. Push this repository (excluding `.local-archive/`, `node_modules/`, `.next/`) to GitHub.
2. Import the project in [Vercel](https://vercel.com/new) (Next.js framework preset is auto-detected).
3. Use the default build command (`npm run build`) and install command (`npm install`).
4. Click **Deploy**.

## Attribution

- **CPU Processor Model**: `unmarked-processor-cpu-socket-hp-lp-anim` by sliqixy (Sketchfab, CC-BY-4.0)
- **Industrial Pump Model**: `centrifugal-pump` by Yousef Waleed (Sketchfab, CC-BY-4.0)
- **Solar Panel Model**: `solar-panel` by Sketchfab creator (CC-BY-4.0)
- **250W Hub Motor Model**: `250w-hub-motor` by Sketchfab creator (CC-BY-4.0)
- **YouTube Logo Model**: `youtube-logo-free` by Sketchfab creator (CC-BY-4.0)
- **Maple Leaf Scan Model**: `maple-leaf-scan` by Sketchfab creator (CC-BY-4.0)
- **Studio HDRI**: `studio_small_08_1k.hdr` (Poly Haven, CC0)
- **Fonts**: Clash Display, Satoshi, Cabinet Grotesk (Fontshare Free Font License)
