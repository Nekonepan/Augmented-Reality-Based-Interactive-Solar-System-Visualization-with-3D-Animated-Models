import { PLANETS } from './planet-data.js';

const sceneEl = document.querySelector('a-scene');
const markerTarget = document.getElementById('marker-target');
const sistemEl = document.getElementById('sistem');
const spaceOverlay = document.getElementById('space-overlay');
const hudStatus = document.getElementById('hud-status');
const planetBar = document.getElementById('planet-bar');
const planetModal = document.getElementById('planet-modal');
const planetViewer = document.getElementById('planet-viewer');
const btnClose = document.getElementById('btn-close');

const highlights = new Map();
const buttons = new Map();
let activePlanetId = null;

// Pivot rotasi tata surya di #sistem (pusatnya tepat di posisi Matahari: 0, 0, 0)
const ROTATE_SPEED = 0.4; // derajat per piksel geser
const DRAG_THRESHOLD = 8; // px sebelum dianggap gesture putar (bukan ketuk)
const MIN_TILT_X = -85;
const MAX_TILT_X = 90;

let isTargetVisible = false;
let rotX = 30;
let rotY = 0;
let activePointerId = null;
let startX = 0;
let startY = 0;
let lastX = 0;
let lastY = 0;
let isDragging = false;
let lastDragEndAt = 0;

function applySystemRotation() {
  if (!sistemEl || !sistemEl.object3D) return;
  const degToRad = Math.PI / 180;
  sistemEl.object3D.rotation.order = 'XYZ';
  sistemEl.object3D.rotation.set(rotX * degToRad, rotY * degToRad, 0);
}

function setupSystemRotation() {
  const canvas = sceneEl.canvas;
  if (!canvas || canvas.dataset.rotateReady) return;
  canvas.dataset.rotateReady = 'true';

  applySystemRotation();

  canvas.addEventListener('pointerdown', (e) => {
    if (!isTargetVisible || planetModal.classList.contains('open')) return;
    if (e.isPrimary === false) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    activePointerId = e.pointerId;
    startX = e.clientX;
    startY = e.clientY;
    lastX = e.clientX;
    lastY = e.clientY;
    isDragging = false;
  });

  window.addEventListener('pointermove', (e) => {
    if (activePointerId === null || e.pointerId !== activePointerId) return;
    if (!isTargetVisible || planetModal.classList.contains('open')) {
      activePointerId = null;
      isDragging = false;
      return;
    }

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
    applySystemRotation();
  });

  const endDrag = (e) => {
    if (activePointerId === null || e.pointerId !== activePointerId) return;
    if (isDragging) {
      lastDragEndAt = performance.now();
    }
    activePointerId = null;
    isDragging = false;
  };

  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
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

function openPlanetModal(id) {
  const planet = PLANETS.find((p) => p.id === id);
  if (!planet) return;

  setHighlight(id);

  document.getElementById('modal-category').textContent = planet.category;
  document.getElementById('modal-title').textContent = planet.name;
  document.getElementById('modal-subtitle').textContent = planet.enName;
  document.getElementById('modal-desc').textContent = planet.desc;
  document.getElementById('stat-diameter').textContent = planet.diameter;
  document.getElementById('stat-distance').textContent = planet.distance;
  document.getElementById('stat-rotation').textContent = planet.rotation;
  document.getElementById('stat-orbit').textContent = planet.orbit;
  document.getElementById('modal-fact').textContent = planet.fact;

  planetViewer.setAttribute('src', planet.model);
  planetViewer.setAttribute('alt', `Model 3D ${planet.name}`);
  planetViewer.cameraOrbit = '0deg 75deg auto';

  planetModal.classList.add('open');
}

function closePlanetModal() {
  planetModal.classList.remove('open');
  planetViewer.removeAttribute('src');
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
      if (isDragging || performance.now() - lastDragEndAt < 250) return;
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

btnClose.addEventListener('click', closePlanetModal);
planetModal.addEventListener('click', (e) => {
  if (e.target === planetModal) closePlanetModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && planetModal.classList.contains('open')) {
    closePlanetModal();
  }
});

if (sceneEl.hasLoaded) {
  setupPlanetHitboxes();
  setupSystemRotation();
} else {
  sceneEl.addEventListener('loaded', () => {
    setupPlanetHitboxes();
    setupSystemRotation();
  });
}
if (!sceneEl.canvas) {
  sceneEl.addEventListener('renderstart', setupSystemRotation, { once: true });
}

markerTarget.addEventListener('targetFound', () => {
  isTargetVisible = true;
  spaceOverlay.classList.add('active');
  hudStatus.textContent = 'Geser untuk putar • Ketuk planet atau pilih tombol';
});

markerTarget.addEventListener('targetLost', () => {
  isTargetVisible = false;
  activePointerId = null;
  isDragging = false;
  spaceOverlay.classList.remove('active');
  hudStatus.textContent = 'Arahkan kamera ke marker Tata Surya';
  if (!planetModal.classList.contains('open')) {
    setHighlight(null);
  }
});
