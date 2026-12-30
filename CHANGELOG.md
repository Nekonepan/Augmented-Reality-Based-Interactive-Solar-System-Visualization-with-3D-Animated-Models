# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html) where tagged releases exist.

## [Unreleased]

### Added

- Dual-theme minimalist landing page / dashboard (`index.html`, `css/landing.css`, `js/landing.js`) with light/dark mode toggle, ambient animations, animated CSS solar system orrery, scroll-reveal transitions, project overview/purpose/features/usage guide, filterable 9-body catalog powered by `js/planet-data.js`, quick-info modal, and downloadable/zoomable marker preview.
- Back-to-home button (`#btn-home`) on the AR scene page and `?planet=<id>` query parameter support to open a specific planet's 3D modal directly in AR mode.
- Drag-to-rotate interaction around the Sun pivot (`#sistem`) for the AR solar system scene (`ROTATE_SPEED`, `MIN_TILT_X` / `MAX_TILT_X` clamping, and drag-vs-tap threshold).
- Two-finger pinch zoom and mouse wheel zoom around the Sun pivot (`MIN_ZOOM` `0.5` to `MAX_ZOOM` `2.5`).
- Fullscreen toggle button (`#btn-fullscreen-viewer`) for the 3D planet viewer modal, with `Escape` key exit support.
- Loading status overlay with spinner, progress percentage, error state messaging, and retry button (`#btn-retry-model`) for `<model-viewer>`.
- AR readiness (`arReady`), camera error (`arError`), and marker tracking guidance messages in the top HUD (`#hud-status`, `#hud-note`).

### Changed

- Moved the AR scene entry point from `index.html` to `ar.html` so camera permissions and A-Frame/MindAR CDN libraries load only when users enter AR mode.
- Enabled drag rotation (`camera-controls`) and disabled camera panning (`disable-pan`) in `<model-viewer>`.
- Repositioned modal controls to the viewer corners (fullscreen toggle at top-left, back button at top-right) and hid the back button while in fullscreen mode.
- Made the planet information panel (`.modal-info`) independently scrollable and fixed `<model-viewer>` sizing in fullscreen mode.

### Fixed

- Restored `#btn-fullscreen-viewer svg[hidden] { display: none; }` (and `toggleAttribute('hidden', ...)` on the SVG icons) so expand and collapse icons do not render simultaneously.
- Restored `grid-template-rows: minmax(0, 1fr);` on `#planet-modal.fullscreen .modal-card` so the 3D viewer fills the entire mobile screen in fullscreen mode instead of staying clipped at `210px`.

## [1.0.0] - 2026-12-16

### Added

- MindAR (`1.2.5`) image-target tracking (`Marker/targets.mind`, `Marker/marker.png`) integrated with an A-Frame (`1.4.2`) 3D scene.
- Static 3D solar system layout featuring the Sun and all 8 planets, tilted at `30°` with orbital ring guides, staggered orbital animations, and `1.5x` axis rotation animations (with `1x` reference durations documented).
- Planetary GLB models (`Models/`), 2K surface and Saturn ring textures (`Textures/`), and Blender source files (`Blender-Assets/`) organized into per-body directories.
- 70% opacity starry space background overlay (`Textures/space-bg.png`, `#space-overlay`) displayed while the marker target is active.
- Transparent `.planet-hitbox` spheres, selection highlight spheres, and `far: 100000` raycaster configuration for MindAR world scale.
- Bottom planet shortcut bar (`#planet-bar`) and `<model-viewer>` (`3.5.0`) educational information modal with Indonesian descriptions, statistics, and fun facts.
- Modular file layout separating `css/style.css`, `js/main.js`, and `js/planet-data.js` from `index.html`.
- MIT `LICENSE` and comprehensive English `README.md` with table of contents.

[Unreleased]: https://github.com/Nekonepan/Augmented-Reality-Based-Interactive-Solar-System-Visualization-with-3D-Animated-Models/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/Nekonepan/Augmented-Reality-Based-Interactive-Solar-System-Visualization-with-3D-Animated-Models/releases/tag/v1.0.0
