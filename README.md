# Solar System AR

Explore the Sun and all eight planets in an interactive, browser-based augmented reality experience. Point a camera at the image marker to reveal an animated 3D solar system, select a celestial body, and explore its model and educational facts.

The project is a static website built with HTML, CSS, and native JavaScript modules. It has no package installation or build step, so it can be served by a simple local web server or a static hosting provider.

![The image marker used to start the AR experience](Marker/marker.png)

## Table of contents

- [Overview](#overview)
- [Features](#features)
- [How it works](#how-it-works)
- [Technology stack](#technology-stack)
- [Requirements](#requirements)
- [Getting started](#getting-started)
- [Using the application](#using-the-application)
- [Project structure](#project-structure)
- [Planet and asset catalogue](#planet-and-asset-catalogue)
- [Adding or replacing a planet](#adding-or-replacing-a-planet)
- [Changing the tracking marker](#changing-the-tracking-marker)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Credits and licensing](#credits-and-licensing)

## Overview

The experience combines image tracking with an animated A-Frame scene. When MindAR recognizes the configured marker, the solar system appears in the camera view. The Sun sits at the center, with the eight planets moving along animated orbit paths.

Selecting a planet opens an information panel containing a second interactive view of its 3D model, a short description, physical and orbital statistics, and a fun fact. Planet dimensions and distances in the AR scene are intentionally adjusted to make the objects visible and selectable; the visualization is **not to astronomical scale**.

## Features

- Image-marker tracking through MindAR.
- A-Frame scene containing the Sun and eight orbiting planets.
- Animated rotation for celestial bodies and animated planetary orbits.
- Planet selection through scene hitboxes or the shortcut bar.
- Information panel with category, description, diameter, distance, rotation, orbital period, and a fun fact.
- Interactive model preview with drag-to-rotate and pinch-to-zoom controls.
- HUD status that responds when the marker is found or lost.
- Responsive layout for desktop and mobile screens.
- No framework, package manager, or compilation step required.

## How it works

1. The browser loads A-Frame, MindAR, and `<model-viewer>` from their CDNs.
2. MindAR uses `Marker/targets.mind` to track the image target at index `0`.
3. When the target is detected, the A-Frame scene displays the solar system and the HUD updates. Losing the target resets the status and background overlay.
4. `js/main.js` creates a selectable hitbox and highlight for each matching planet entity, and builds the shortcut buttons from the planet data.
5. Selecting a planet fills the information panel and loads its GLB model into `<model-viewer>`.

The static scene layout and entity animations are authored in `index.html`. Planet descriptions and paths are stored separately from the interaction code.

## Technology stack

| Technology | Version | Purpose |
| --- | --- | --- |
| [A-Frame](https://aframe.io/) | 1.4.2 | Web-based 3D scene and entities |
| [MindAR](https://hiukim.github.io/mind-ar-js-doc/) | 1.2.5 | Image-target tracking |
| [`<model-viewer>`](https://modelviewer.dev/) | 3.5.0 | Interactive GLB preview in the information panel |
| HTML and CSS | — | Page structure and responsive presentation |
| JavaScript ES modules | Native | Planet data and browser interactions |

The three libraries are loaded from CDNs. An internet connection is therefore needed when the application runs.

## Requirements

- A modern browser with camera and WebGL support.
- Camera permission granted to the site.
- A secure browser context: `localhost` for local development or HTTPS for a deployed site.
- Internet access for the CDN-hosted libraries.
- The marker image, either printed or displayed on a separate screen.

## Getting started

Do not open `index.html` directly using the `file://` scheme. Browsers can restrict ES module imports and camera access for local files.

1. Install or locate Python 3.
2. From the project root, start a local web server:

   ```bash
   python3 -m http.server 8000
   ```

3. Open <http://localhost:8000> in a modern browser.
4. Allow camera access when prompted.
5. Point the camera at the marker shown above or at `Marker/marker.png`.

To test on a phone, serve the site over HTTPS at an address the phone can reach. A plain HTTP address on a local network usually does not qualify as a secure context for camera access.

## Using the application

1. Open the site and grant camera permission.
2. Hold the marker in view until the AR scene appears.
3. Select a celestial body by tapping its model or choosing its name in the bottom shortcut bar.
4. Read its information in the panel. Drag the model to rotate it and use a pinch gesture to zoom.
5. Close the panel using **Kembali**, by tapping outside it, or by pressing `Escape`.

The shortcut bar is available independently of marker detection, so it can also be used to browse the information panels without first finding the marker.

## Project structure

```text
.
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── main.js
│   └── planet-data.js
├── Marker/
│   ├── marker.png
│   └── targets.mind
├── Models/
│   ├── Earth/earth.glb
│   ├── Jupiter/jupiter.glb
│   ├── Mars/mars.glb
│   ├── Mercury/mercury.glb
│   ├── Neptune/neptune.glb
│   ├── Saturn/saturn.glb
│   ├── Sun/sun.glb
│   ├── Uranus/uranus.glb
│   └── Venus/venus.glb
├── Textures/
│   ├── <CelestialBody>/
│   └── space-bg.png
├── Blender-Assets/
│   └── <CelestialBody>/*.blend
├── LICENSE
└── README.md
```

### Application files

- **`index.html`** — page markup, HUD, planet bar and information panel, A-Frame assets, and the 3D scene.
- **`css/style.css`** — application layout, modal, controls, and responsive styles.
- **`js/planet-data.js`** — the `PLANETS` array containing IDs, localized names, categories, model paths, hitbox radii, descriptions, statistics, and facts.
- **`js/main.js`** — generates shortcut buttons and hitboxes, manages highlights and the information panel, and listens for MindAR target events.

### Asset directories

- **`Marker/`** — the source image (`marker.png`) and compiled MindAR target data (`targets.mind`).
- **`Models/`** — GLB files used by the A-Frame scene and the information panel.
- **`Textures/`** — planet texture images and the space background.
- **`Blender-Assets/`** — Blender source files for the 3D models.

Folder and file names are case-sensitive on many hosting systems. Keep references in the HTML and JavaScript consistent with the actual paths.

## Planet and asset catalogue

The application currently contains the Sun and all eight planets:

| Body | Data ID | GLB model |
| --- | --- | --- |
| Sun | `sun` | `Models/Sun/sun.glb` |
| Mercury | `mercury` | `Models/Mercury/mercury.glb` |
| Venus | `venus` | `Models/Venus/venus.glb` |
| Earth | `earth` | `Models/Earth/earth.glb` |
| Mars | `mars` | `Models/Mars/mars.glb` |
| Jupiter | `jupiter` | `Models/Jupiter/jupiter.glb` |
| Saturn | `saturn` | `Models/Saturn/saturn.glb` |
| Uranus | `uranus` | `Models/Uranus/uranus.glb` |
| Neptune | `neptune` | `Models/Neptune/neptune.glb` |

The statistics and explanatory text are educational reference values displayed by the interface. In particular, the Sun's entry describes its position at the center of the solar system and its galactic orbit rather than a planetary orbit.

## Adding or replacing a planet

To add a new body, update both its scene entity and its data:

1. Put its GLB file in `Models/<BodyName>/<file-name>.glb`.
2. Register the model under `<a-assets>` in `index.html`, using a unique asset ID such as `m-<id>`.
3. Add its A-Frame entity to the scene. The entity's `id` must match the body's `id` in `PLANETS`; define its model reference, position, scale, orbit, and animations.
4. Add a data object to `PLANETS` in `js/planet-data.js`. Include the name, category, model path, hitbox radius, description, statistics, and fact.
5. Check every path and capitalization. The shortcut and hitbox are generated from `PLANETS`, but the visible model and orbit still need to be defined in the A-Frame scene.

Optional source files and textures can be stored under the matching `Blender-Assets/` and `Textures/` directories.

## Changing the tracking marker

The A-Frame scene loads `./Marker/targets.mind` and listens for target index `0`. If you replace the marker image, regenerate the MindAR target data to match the new image, update `Marker/marker.png`, and confirm that the configured target index matches the generated target set.

## Deployment

This project can be hosted as static files; no server-side application or build output is required. Publish the project root so `index.html`, `css/`, `js/`, and the asset directories keep their relative paths. Use HTTPS in production so browsers can grant camera access. The CDN-hosted libraries also mean the deployed page needs internet connectivity.

## Troubleshooting

| Issue | What to check |
| --- | --- |
| Camera does not start | Grant camera permission, use `localhost` or HTTPS, and close other applications that might be using the camera. |
| Marker is not detected | Keep the full marker visible, well lit, and in focus. Confirm it matches `Marker/targets.mind` and that the target index is correct. |
| Scene appears but a model is missing | Check the `<a-asset-item>` path, the `gltf-model` reference, and filename capitalization. |
| Information panel opens but its model is missing | Check the `model` path for that entry in `js/planet-data.js`. |
| A planet cannot be selected in the scene | Check that its A-Frame entity `id` matches the data `id`, and that its hitbox radius is appropriate for its model scale. |
| JavaScript module fails to load | Serve the site over HTTP/HTTPS instead of `file://`; verify `./js/main.js` and its import path. |
| A library fails to load | Check the internet connection and browser developer console; the libraries are fetched from CDNs. |

## Credits and licensing

The project code is licensed under the MIT License; see [`LICENSE`](LICENSE). The application credits Solar System Scope as a source for planet textures. Third-party model, texture, marker, and other asset terms may differ from the code license; review those terms before redistributing the assets.
