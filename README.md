# Solar System AR

Explore the Sun and eight planets in a web-based augmented reality experience. Point your camera at the marker to see animated 3D models orbiting and rotating, then select a planet to view its interactive model and learn a few facts about it.

This is a static web application: it requires no package installation or build step. The page markup, styles, planet data, and interaction logic are separated to make the project easier to understand and extend.

## Features

- Image-marker tracking powered by MindAR.
- A 3D solar system with animated planetary rotation and orbit paths.
- Selectable planet hitboxes in the AR scene.
- A planet shortcut bar at the bottom of the screen.
- An information panel with descriptions, diameters, distances, rotation periods, orbital periods, and fun facts.
- Interactive planet models that can be rotated and zoomed in the panel using `<model-viewer>`.
- Responsive interface for small and large screens.

> **Note:** Object sizes and distances in the AR view are adjusted for visibility; the visualization is not astronomically to scale.

## Technology

- [A-Frame](https://aframe.io/) 1.4.2 — 3D scenes and entities.
- [MindAR](https://hiukim.github.io/mind-ar-js-doc/) 1.2.5 — image-marker tracking.
- [`<model-viewer>`](https://modelviewer.dev/) 3.5.0 — interactive 3D model previews.
- HTML, CSS, and JavaScript ES modules, with no framework or bundler.

Libraries are loaded from CDNs, so an internet connection is required when using the application.

## Getting started

Camera access requires a secure context: use `localhost` during development or serve the application over HTTPS. Do not open `index.html` directly with the `file://` scheme, as browsers may block ES modules and camera access.

Use a modern browser with camera and WebGL support.

1. Make sure Python 3 is installed.
2. From the project directory, start a local server:

   ```bash
   python3 -m http.server 8000
   ```

3. Open <http://localhost:8000> in your browser.
4. Grant camera access when prompted, then point the camera at `Marker/marker.png`, either printed or displayed on another screen.

To try the application on a phone, use an HTTPS address that the device can access. Plain HTTP on a local network generally does not meet the secure-context requirement for camera access.

## How to use

1. Open the application and allow camera access.
2. Point the camera at the marker until the solar system appears.
3. Tap a planet in the scene or select its name from the shortcut bar.
4. Read the planet information in the panel. Drag to rotate the model and pinch to zoom.
5. Close the panel with **Kembali**, by tapping outside the panel, or by pressing `Escape`.

## Project structure

```text
.
├── index.html                 # Page markup and A-Frame scene
├── css/
│   └── style.css              # Styles and responsive layout
├── js/
│   ├── main.js                # UI interactions, hitboxes, and AR events
│   └── planet-data.js         # Planet data and model paths
├── Marker/
│   ├── marker.png             # Marker reference image
│   └── targets.mind           # MindAR tracking data
├── Models/                     # GLB models used in the scene and panel
├── Textures/                   # Planet textures and space background
├── Blender-Assets/             # Source Blender files
├── LICENSE
└── README.md
```

GLB models, textures, and Blender files are grouped by celestial body. The A-Frame scene remains in `index.html`; application data and interaction logic live in separate JavaScript modules.

### Key files

- `index.html` contains the UI structure, A-Frame assets, scene, and planet entities.
- `css/style.css` styles the HUD, planet bar, information panel, and mobile layout.
- `js/planet-data.js` stores each celestial body's name, description, facts, statistics, model path, and hitbox size.
- `js/main.js` creates the shortcuts and hitboxes, fills the information panel, and handles marker-found and marker-lost events.
- `Marker/targets.mind` is the target loaded by MindAR. The scene currently uses target index `0`.

## Adding or replacing a planet

1. Save the GLB model in `Models/<PlanetName>/<file-name>.glb`.
2. Register it as an `<a-asset-item>` inside `<a-assets>` in `index.html`.
3. Add a planet entity to the A-Frame scene with an `id` matching the planet's data `id`. Configure its orbit, position, scale, and animations there.
4. Add a planet object to `PLANETS` in `js/planet-data.js`, including its model path, statistics, description, facts, and `hitboxRadius`.
5. Match the exact capitalization of folder names and paths. Paths are case-sensitive on Linux servers.

Shortcuts and hitboxes are generated from `PLANETS`, but the visible model and its orbit must still be defined in the A-Frame scene.

## Troubleshooting

| Issue | What to check |
| --- | --- |
| The camera does not start | Grant camera permission, use `localhost` or HTTPS, and close other apps that may be using the camera. |
| The marker is not detected | Keep the marker fully visible, well lit, and in focus; make sure it matches `Marker/targets.mind`. |
| A model or texture is missing | Check the path and filename capitalization, and confirm the asset exists. |
| A JavaScript module fails to load | Run the application through an HTTP server rather than `file://`, and verify the `<script type="module">` path. |
| A library fails to load | Check the internet connection; external libraries are loaded from CDNs. |

## Assets and licensing

The project code is licensed under the MIT License; see [`LICENSE`](LICENSE). The interface credits Solar System Scope as a texture source. Licenses and usage terms for third-party models, textures, marker files, and other assets may differ from the code license, so check their terms before redistributing those assets.
