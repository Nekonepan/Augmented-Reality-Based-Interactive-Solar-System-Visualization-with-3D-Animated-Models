# AGENTS.md

Instructions and project conventions for AI coding agents working in this repository.

## Project Overview

**Solar System AR** (`AR Tata Surya`) is a static, browser-based augmented reality web application built with native HTML, CSS, and JavaScript ES modules. There is **no build system, package manager, or bundler**.

Core libraries are loaded via CDN in [ar.html](ar.html) (the landing page in [index.html](index.html) has zero external CDN dependencies):

- **A-Frame** `1.4.2` — WebGL/3D scene and entity animations
- **MindAR** `1.2.5` — Image-target tracking (`./Marker/targets.mind`, `targetIndex: 0`)
- **`<model-viewer>`** `3.5.0` — Interactive 3D GLB preview inside the planet detail modal

> **Important domain constraint:** Planet sizes, orbital radii, and animation speeds in the AR scene are intentionally scaled for visibility and tap selection. The visualization is **not to astronomical scale**.

## Local Development & Verification

Do **not** open `index.html` directly via `file://` — browsers block ES module imports and camera (`getUserMedia`) access without an HTTP(S) origin.

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000` in a modern WebGL-capable browser. Mobile device testing requires **HTTPS** to satisfy secure-context camera requirements.

There is no automated test runner or linter configured. After making changes, verify manually in a browser:

1. Check `http://localhost:8000` (`index.html`) for landing page layout in both dark and light themes, mobile menu, catalog filtering, quick-info modal, marker lightbox/download, and `Mulai AR` / `?planet=<id>` navigation.
2. Check the browser console for JS/module errors, missing asset `404`s, or A-Frame warnings on `ar.html`.
3. Test the bottom `#planet-bar` shortcut buttons on `ar.html` (usable without a marker) to verify modal content, `<model-viewer>` loading/progress/error retry, fullscreen toggle, and `Escape` key behavior.
4. Point a camera at `Marker/marker.png` to verify MindAR detection, HUD status transitions, `#space-overlay` activation, drag-to-rotate, pinch/wheel zoom, and planet hitbox tapping.

## Repository Structure

```text
.
├── index.html          # Dual-theme landing page / dashboard (entry point)
├── ar.html             # AR app shell, HUD, planet modal, A-Frame assets & scene
├── css/
│   ├── landing.css     # Landing page dual-theme tokens, animations, and layout
│   └── style.css       # AR HUD, shortcut bar, modal, fullscreen, and responsive styles
├── js/
│   ├── landing.js      # Theme toggle, scroll reveal, catalog filtering, quick-info & marker modals
│   ├── main.js         # Scene controls, hitboxes, modal logic, MindAR events
│   └── planet-data.js  # PLANETS dataset (IDs, localized text, model paths, hitbox radii)
├── Marker/             # MindAR compiled targets (targets.mind) and source image (marker.png)
├── Models/             # Runtime .glb files organized in TitleCase folders
├── Textures/           # Planet textures and space-bg.png overlay
└── Blender-Assets/     # Source .blend files
```

## Architecture & Key Invariants

### 1. Data & Scene ID Coupling

- `PLANETS` in [js/planet-data.js](js/planet-data.js) is the single source of truth for shortcut buttons, modal details, and hitbox generation.
- Each `planet.id` in `PLANETS` **must match** the `id` attribute of its `<a-entity>` in [ar.html](ar.html) (`sun`, `mercury`, `venus`, `earth`, `mars`, `jupiter`, `saturn`, `uranus`, `neptune`).
- [js/main.js](js/main.js) dynamically attaches `.planet-hitbox` and highlight `<a-sphere>` children to each planet entity using `planet.hitboxRadius / getEntityScale(planetEl)`, then calls `raycaster.refreshObjects()`. Keep `raycaster="objects: .planet-hitbox; far: 100000"` intact in `ar.html` for MindAR world scale.

### 2. Case-Sensitive Asset Paths

- Hosting targets (e.g., GitHub Pages / Linux servers) are case-sensitive.
- Folders under `Models/`, `Textures/`, and `Blender-Assets/` use **TitleCase** (`Models/Earth/`), while `.glb` filenames use **lowercase** (`Models/Earth/earth.glb`).
- When adding or replacing a model, keep `<a-asset-item id="m-<id>" src="...">` in `ar.html` and `model` in `js/planet-data.js` aligned with the exact filename and casing on disk.
- Do not commit Blender backup files (`*.blend1`).

### 3. Sun-Pivot Gesture & Transform Ownership

- `#sistem` in `ar.html` defaults to `rotation="30 0 0"` and is mutated at runtime in `js/main.js` via `applySystemTransform()` (`rotX` clamped to `[-85, 90]`, initial `30`; `zoomScale` clamped to `[0.5, 2.5]`).
- If you change the initial tilt in `ar.html`, update `rotX` in `js/main.js` to match.
- Preserve the tap-vs-drag/pinch guard (`DRAG_THRESHOLD` and `lastGestureEndAt` cooldown) on `.planet-hitbox` clicks so rotating or zooming the scene does not accidentally open a planet modal.
- Ensure `<a-scene>` and its canvas keep `touch-action: none` so browser scrolling/zooming does not hijack touch gestures.

### 4. Modal & `<model-viewer>` Behavior

- `#planet-viewer` uses `camera-controls`, `disable-pan`, and `auto-rotate`.
- Modal states (`open`, `fullscreen`) and viewer load states (`loading`, `ready`, `error`) are coordinated across [ar.html](ar.html), [css/style.css](css/style.css), and [js/main.js](js/main.js). Preserve ARIA attributes (`aria-modal`, `aria-live`, `aria-pressed`, `aria-label`) and `Escape` handling (exits fullscreen first, then closes the modal).

## Language & Style Conventions

- **User-facing text is Indonesian**: Keep HUD statuses, guidance notes, modal labels, planet names/descriptions/facts, `alt` text, and `aria-label`s in natural Indonesian (with `enName` shown as the English subtitle).
- **Documentation & commits are English**: Write `README.md`, `CHANGELOG.md`, `AGENTS.md`, and commit messages in English.
- **No unnecessary dependencies**: Keep the app framework-free and build-free unless explicitly requested.
- **Respect asset licensing**: Code is MIT-licensed ([LICENSE](LICENSE)), while textures credit **Solar System Scope** (noted in the modal footnote). Preserve existing attribution and check third-party asset terms before adding new media.

## Changelog & Docs Maintenance

- Whenever you make a user-facing change, bug fix, or notable architectural update, record it in [CHANGELOG.md](CHANGELOG.md) under `## [Unreleased]` using [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) categories (`Added`, `Changed`, `Fixed`, `Removed`).
- Update [README.md](README.md) if you change project structure, dependencies, requirements, or setup instructions.
