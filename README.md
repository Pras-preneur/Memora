# MEMORA — 3D Interactive First Fit Memory Allocation Simulator

**Visualize. Allocate. Understand.**

An interactive 3D Operating Systems and System Programming (OSPP) laboratory demonstrating the **First Fit Memory Allocation** algorithm with a persistent 3D computer hardware environment, proportional linear memory blocks, deterministic step history, live execution console, Chart.js analytics, and interactive knowledge challenges.

## Pages & Routes

- `/` — **Home**: 5-stage scroll-driven hardware journey and sticky First Fit walkthrough
- `/learn` — **Understanding Memory**: OS memory concepts and interactive 3D example
- `/algorithm` — **Algorithm Explorer**: Synchronized pseudocode highlighter, trace, and complexity (`O(P × H)`)
- `/simulator` — **3D First Fit Simulator**: Custom memory holes/processes, playback controls, speed (`0.5x–3x`), timeline scrubbing, raycast hex-address inspector, and deallocation with hole coalescing
- `/analytics` — **Memory Analytics**: Live Chart.js telemetry and 3D external fragmentation lab derived from simulator state
- `/quiz` — **Quiz & Challenges**: Difficulty-tiered problems with proportional memory diagrams
- `/about` — **About the Project**: OSPP problem statement, methodology, and credits

## Tech Stack

- **HTML5 / CSS3** (Crystal Coral glassmorphism, `Cormorant Garamond`, `Manrope`, `DM Mono`)
- **Vanilla JavaScript (ES6+)** with History API client-side routing & `LocalStorage` persistence
- **Three.js** (Persistent hardware environment + proportional 3D memory simulator)
- **GSAP + ScrollTrigger** (Scroll-driven camera choreography & timeline animations)
- **Chart.js** & **Lucide Icons**
- **Vite**

## Local Development & Verification

```bash
npm install
npm run test:algo   # Verify First Fit algorithm & edge cases
npm run dev         # Start local Vite dev server
npm run build       # Build production bundle to dist/
```
