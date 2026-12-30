import { PLANETS } from './planet-data.js';

const sceneEl = document.querySelector('a-scene');
const markerTarget = document.getElementById('marker-target');
const sistemEl = document.getElementById('sistem');
const spaceOverlay = document.getElementById('space-overlay');
const hudStatus = document.getElementById('hud-status');
const planetBar = document.getElementById('planet-bar');
const planetModal = document.getElementById('planet-modal');
const planetViewer = document.getElementById('planet-viewer');
const viewerLoadingStatus = document.getElementById('viewer-loading-status');
const viewerLoadingMessage = document.getElementById('viewer-loading-message');
const btnRetryModel = document.getElementById('btn-retry-model');
const btnClose = document.getElementById('btn-close');
const btnFullscreenViewer = document.getElementById('btn-fullscreen-viewer');
const iconExpand = document.getElementById('icon-expand');
const iconCollapse = document.getElementById('icon-collapse');

const highlights = new Map();
const buttons = new Map();
let activePlanetId = null;

// Pivot rotasi & zoom tata surya di #sistem (pusatnya tepat di posisi Matahari: 0, 0, 0)
const ROTATE_SPEED = 0.4; // derajat per piksel geser
const DRAG_THRESHOLD = 8; // px sebelum dianggap gesture putar (bukan ketuk)
const MIN_TILT_X = -85;
const MAX_TILT_X = 90;
const MIN_ZOOM = 0.5;
const MAX_ZOOM = 2.5;
const WHEEL_ZOOM_SENSITIVITY = 0.0015;

let isTargetVisible = false;
let rotX = 30;
let rotY = 0;
let zoomScale = 1;
const activePointers = new Map();
let startX = 0;
let startY = 0;
let lastX = 0;
let lastY = 0;
let isDragging = false;
let isPinching = false;
let lastPinchDistance = 0;
let lastGestureEndAt = 0;

function applySystemTransform() {
  if (!sistemEl || !sistemEl.object3D) return;
  const degToRad = Math.PI / 180;
  sistemEl.object3D.rotation.order = 'XYZ';
  sistemEl.object3D.rotation.set(rotX * degToRad, rotY * degToRad, 0);
  sistemEl.object3D.scale.set(zoomScale, zoomScale, zoomScale);
}

function setArStatus(state, message) {
  hudStatus.dataset.state = state;
  hudStatus.textContent = message;
}

function getPinchDistance() {
  const pts = Array.from(activePointers.values());
  if (pts.length < 2) return 0;
  return Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
}

function resetGestures() {
  activePointers.clear();
  isDragging = false;
  isPinching = false;
  lastPinchDistance = 0;
}

function setupSystemControls() {
  const canvas = sceneEl.canvas;
  if (!canvas || canvas.dataset.controlsReady) return;
  canvas.dataset.controlsReady = 'true';

  applySystemTransform();

  canvas.addEventListener('pointerdown', (e) => {
    if (!isTargetVisible || planetModal.classList.contains('open')) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointers.size === 1) {
      startX = e.clientX;
      startY = e.clientY;
      lastX = e.clientX;
      lastY = e.clientY;
      isDragging = false;
      isPinching = false;
      lastPinchDistance = 0;
    } else if (activePointers.size >= 2) {
      isDragging = false;
      isPinching = true;
      lastPinchDistance = getPinchDistance();
    }
  });

  window.addEventListener('pointermove', (e) => {
    if (!activePointers.has(e.pointerId)) return;
    if (!isTargetVisible || planetModal.classList.contains('open')) {
      resetGestures();
      return;
    }

    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointers.size >= 2) {
      const dist = getPinchDistance();
      if (lastPinchDistance > 0 && dist > 0) {
        const ratio = dist / lastPinchDistance;
        zoomScale = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoomScale * ratio));
        applySystemTransform();
      }
      lastPinchDistance = dist;
      isPinching = true;
      return;
    }

    if (isPinching) return;

    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;

    if (!isDragging) {
      const moved = Math.hypot(e.clientX - startX, e.clientY - startY);
      if (moved < DRAG_THRESHOLD) return;
      isDragging = true;
    }

    rotY += dx * ROTATE_SPEED;
    rotX = Math.max(MIN_TILT_X, Math.min(MAX_TILT_X, rotX + dy * ROTATE_SPEED));
    applySystemTransform();
  });

  const endPointer = (e) => {
    if (!activePointers.has(e.pointerId)) return;
    activePointers.delete(e.pointerId);

    if (activePointers.size < 2) {
      lastPinchDistance = 0;
    }

    if (activePointers.size === 0) {
      if (isDragging || isPinching) {
        lastGestureEndAt = performance.now();
      }
      isDragging = false;
      isPinching = false;
    }
  };

  window.addEventListener('pointerup', endPointer);
  window.addEventListener('pointercancel', endPointer);

  canvas.addEventListener('wheel', (e) => {
    if (!isTargetVisible || planetModal.classList.contains('open')) return;
    e.preventDefault();
    const factor = Math.exp(-e.deltaY * WHEEL_ZOOM_SENSITIVITY);
    zoomScale = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoomScale * factor));
    applySystemTransform();
  }, { passive: false });
}

function getEntityScale(el) {
  const raw = el.getAttribute('scale');
  if (!raw) return 1;
  if (typeof raw === 'string') return parseFloat(raw.trim().split(/\s+/)[0]) || 1;
  return raw.x || 1;
}

function setHighlight(id) {
  if (activePlanetId && highlights.has(activePlanetId)) {
    highlights.get(activePlanetId).setAttribute('visible', 'false');
  }
  if (activePlanetId && buttons.has(activePlanetId)) {
    buttons.get(activePlanetId).classList.remove('active');
  }
  activePlanetId = id;
  if (id && highlights.has(id)) {
    highlights.get(id).setAttribute('visible', 'true');
  }
  if (id && buttons.has(id)) {
    buttons.get(id).classList.add('active');
  }
}

function setViewerFullscreen(enabled) {
  const label = enabled ? 'Tampilkan deskripsi planet' : 'Layar penuh model 3D';
  planetModal.classList.toggle('fullscreen', enabled);
  btnFullscreenViewer.setAttribute('aria-pressed', String(enabled));
  btnFullscreenViewer.setAttribute('aria-label', label);
  btnFullscreenViewer.setAttribute('title', label);
  iconExpand.toggleAttribute('hidden', enabled);
  iconCollapse.toggleAttribute('hidden', !enabled);
}

function setViewerLoadState(state, message, canRetry = false) {
  viewerLoadingStatus.dataset.state = state;
  viewerLoadingMessage.textContent = message;
  viewerLoadingStatus.hidden = state === 'ready';
  btnRetryModel.hidden = !canRetry;
}

function loadPlanetModel(planet, retry = false) {
  setViewerLoadState('loading', 'Memuat model 3D…');
  const applySource = () => {
    if (retry && (!planetModal.classList.contains('open') || activePlanetId !== planet.id)) return;
    planetViewer.setAttribute('alt', `Model 3D ${planet.name}`);
    planetViewer.setAttribute('src', planet.model);
    planetViewer.cameraOrbit = '0deg 75deg auto';
  };

  if (retry) {
    planetViewer.removeAttribute('src');
    requestAnimationFrame(applySource);
    return;
  }

  applySource();
}

function openPlanetModal(id) {
  const planet = PLANETS.find((p) => p.id === id);
  if (!planet) return;

  setHighlight(id);
  setViewerFullscreen(false);

  document.getElementById('modal-category').textContent = planet.category;
  document.getElementById('modal-title').textContent = planet.name;
  document.getElementById('modal-subtitle').textContent = planet.enName;
  document.getElementById('modal-desc').textContent = planet.desc;
  document.getElementById('stat-diameter').textContent = planet.diameter;
  document.getElementById('stat-distance').textContent = planet.distance;
  document.getElementById('stat-rotation').textContent = planet.rotation;
  document.getElementById('stat-orbit').textContent = planet.orbit;
  document.getElementById('modal-fact').textContent = planet.fact;

  planetModal.classList.add('open');
  loadPlanetModel(planet);
}

function closePlanetModal() {
  setViewerFullscreen(false);
  planetModal.classList.remove('open');
  planetViewer.removeAttribute('src');
  setViewerLoadState('ready', '');
  setHighlight(null);
}

function setupShortcutBar() {
  PLANETS.forEach((planet) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'planet-btn';
    btn.textContent = planet.name;
    btn.addEventListener('click', () => openPlanetModal(planet.id));
    planetBar.appendChild(btn);
    buttons.set(planet.id, btn);
  });
}

function refreshRaycaster() {
  if (sceneEl.components && sceneEl.components.raycaster) {
    sceneEl.components.raycaster.refreshObjects();
  }
}

function setupPlanetHitboxes() {
  PLANETS.forEach((planet) => {
    const planetEl = document.getElementById(planet.id);
    if (!planetEl || planetEl.querySelector('.planet-hitbox')) return;

    const scale = getEntityScale(planetEl);
    const localRadius = planet.hitboxRadius / scale;

    const hitbox = document.createElement('a-sphere');
    hitbox.classList.add('planet-hitbox');
    hitbox.setAttribute('radius', localRadius.toFixed(3));
    hitbox.setAttribute('segments-width', '16');
    hitbox.setAttribute('segments-height', '12');
    hitbox.setAttribute('material', 'opacity: 0; transparent: true; depthWrite: false');
    hitbox.addEventListener('loaded', refreshRaycaster);
    hitbox.addEventListener('click', () => {
      if (isDragging || isPinching || performance.now() - lastGestureEndAt < 250) return;
      if (!planetModal.classList.contains('open')) {
        openPlanetModal(planet.id);
      }
    });

    const highlight = document.createElement('a-sphere');
    highlight.setAttribute('radius', (localRadius * 0.85).toFixed(3));
    highlight.setAttribute('segments-width', '18');
    highlight.setAttribute('segments-height', '14');
    highlight.setAttribute('visible', 'false');
    highlight.setAttribute('material', 'color: #7dd3fc; opacity: 0.28; shader: flat; transparent: true; depthWrite: false');

    planetEl.appendChild(hitbox);
    planetEl.appendChild(highlight);
    highlights.set(planet.id, highlight);
  });

  refreshRaycaster();
}

setupShortcutBar();

const requestedPlanet = new URLSearchParams(window.location.search).get('planet');
if (requestedPlanet && PLANETS.some((p) => p.id === requestedPlanet)) {
  openPlanetModal(requestedPlanet);
}

btnClose.addEventListener('click', closePlanetModal);
btnFullscreenViewer.addEventListener('click', () => {
  setViewerFullscreen(!planetModal.classList.contains('fullscreen'));
});
btnRetryModel.addEventListener('click', () => {
  const planet = PLANETS.find((item) => item.id === activePlanetId);
  if (planet) loadPlanetModel(planet, true);
});
planetViewer.addEventListener('progress', (event) => {
  if (event.detail.reason !== 'model-load' || viewerLoadingStatus.dataset.state !== 'loading') return;
  const percentage = Math.round(event.detail.totalProgress * 100);
  viewerLoadingMessage.textContent = `Memuat model 3D… ${percentage}%`;
});
planetViewer.addEventListener('load', () => {
  if (planetModal.classList.contains('open')) setViewerLoadState('ready', '');
});
planetViewer.addEventListener('error', (event) => {
  if (!planetModal.classList.contains('open')) return;
  const isContextLost = event.detail?.type === 'webglcontextlost';
  setViewerLoadState(
    'error',
    isContextLost
      ? 'Tampilan 3D mengalami gangguan. Muat ulang halaman untuk mencoba kembali.'
      : 'Model 3D gagal dimuat. Periksa koneksi internet lalu coba lagi.',
    !isContextLost,
  );
});
planetModal.addEventListener('click', (e) => {
  if (e.target === planetModal) closePlanetModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && planetModal.classList.contains('open')) {
    if (planetModal.classList.contains('fullscreen')) {
      setViewerFullscreen(false);
    } else {
      closePlanetModal();
    }
  }
});

if (sceneEl.hasLoaded) {
  setupPlanetHitboxes();
  setupSystemControls();
} else {
  sceneEl.addEventListener('loaded', () => {
    setupPlanetHitboxes();
    setupSystemControls();
  });
}
if (!sceneEl.canvas) {
  sceneEl.addEventListener('renderstart', setupSystemControls, { once: true });
}

sceneEl.addEventListener('arReady', () => {
  setArStatus('scanning', 'Kamera aktif — arahkan ke marker Tata Surya');
});

sceneEl.addEventListener('arError', () => {
  isTargetVisible = false;
  resetGestures();
  setArStatus('error', 'Kamera tidak tersedia — izinkan akses kamera lalu muat ulang');
});

markerTarget.addEventListener('targetFound', () => {
  isTargetVisible = true;
  spaceOverlay.classList.add('active');
  setArStatus('tracking', 'Marker terdeteksi • Geser putar • Cubit zoom • Ketuk planet');
});

markerTarget.addEventListener('targetLost', () => {
  isTargetVisible = false;
  resetGestures();
  spaceOverlay.classList.remove('active');
  setArStatus('scanning', 'Marker hilang — arahkan kamera kembali ke marker Tata Surya');
  if (!planetModal.classList.contains('open')) {
    setHighlight(null);
  }
});
