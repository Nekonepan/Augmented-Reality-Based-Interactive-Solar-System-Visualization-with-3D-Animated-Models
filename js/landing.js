import { PLANETS } from './planet-data.js';

const THEME_STORAGE_KEY = 'solar-ar-theme';

const siteNav = document.getElementById('site-nav');
const scrollProgress = document.getElementById('scroll-progress');
const themeToggle = document.getElementById('theme-toggle');
const menuToggle = document.getElementById('menu-toggle');
const navLinks = document.getElementById('nav-links');
const orreryStage = document.getElementById('orrery-stage');
const filterBar = document.getElementById('filter-bar');
const planetGrid = document.getElementById('planet-grid');

const infoModal = document.getElementById('info-modal');
const infoModalClose = document.getElementById('info-modal-close');
const markerModal = document.getElementById('marker-modal');
const markerModalClose = document.getElementById('marker-modal-close');
const btnZoomMarker = document.getElementById('btn-zoom-marker');

let lastFocusedEl = null;

function getFilterGroup(planet) {
  const cat = planet.category.toLowerCase();
  if (cat.includes('bintang')) return 'bintang';
  if (cat.includes('terestrial')) return 'terestrial';
  if (cat.includes('raksasa gas')) return 'gas';
  if (cat.includes('raksasa es')) return 'es';
  return 'all';
}

function applyTheme(theme, persist = false) {
  const resolved = theme === 'light' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', resolved);

  const isLight = resolved === 'light';
  const nextLabel = isLight ? 'Ganti ke tema gelap' : 'Ganti ke tema terang';
  themeToggle.setAttribute('aria-pressed', String(isLight));
  themeToggle.setAttribute('aria-label', nextLabel);
  themeToggle.setAttribute('title', nextLabel);

  if (persist) {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, resolved);
    } catch {
      // Abaikan jika penyimpanan lokal tidak tersedia
    }
  }
}

function initTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 'dark';
  applyTheme(current, false);

  themeToggle.addEventListener('click', () => {
    const active = document.documentElement.getAttribute('data-theme') || 'dark';
    applyTheme(active === 'dark' ? 'light' : 'dark', true);
  });

  if (window.matchMedia) {
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    mq.addEventListener('change', (event) => {
      try {
        if (localStorage.getItem(THEME_STORAGE_KEY)) return;
      } catch {
        // lanjut ikuti preferensi sistem
      }
      applyTheme(event.matches ? 'light' : 'dark', false);
    });
  }
}

function initNav() {
  const closeMenu = () => {
    navLinks.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Buka menu navigasi');
  };

  menuToggle.addEventListener('click', () => {
    const willOpen = !navLinks.classList.contains('open');
    navLinks.classList.toggle('open', willOpen);
    menuToggle.setAttribute('aria-expanded', String(willOpen));
    menuToggle.setAttribute('aria-label', willOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi');
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  const updateScrollUI = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
    scrollProgress.style.width = `${progress.toFixed(1)}%`;
    siteNav.classList.toggle('scrolled', scrollTop > 12);
  };

  updateScrollUI();
  window.addEventListener('scroll', updateScrollUI, { passive: true });
}

function initOrreryParallax() {
  if (!orreryStage || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!window.matchMedia('(pointer: fine)').matches) return;

  orreryStage.addEventListener('pointermove', (event) => {
    const rect = orreryStage.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    orreryStage.style.transform = `perspective(900px) rotateY(${(x * 7).toFixed(2)}deg) rotateX(${(-y * 7).toFixed(2)}deg)`;
  });

  orreryStage.addEventListener('pointerleave', () => {
    orreryStage.style.transform = '';
  });
}

function initScrollReveal() {
  const nodes = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    nodes.forEach((node) => node.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.14, rootMargin: '0px 0px -30px 0px' },
  );

  nodes.forEach((node) => observer.observe(node));
}

function renderCatalog(filter = 'all') {
  planetGrid.innerHTML = '';
  const items = filter === 'all'
    ? PLANETS
    : PLANETS.filter((planet) => getFilterGroup(planet) === filter);

  items.forEach((planet, index) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'planet-card';
    card.style.setProperty('--delay', `${index * 45}ms`);

    const top = document.createElement('div');
    top.className = 'planet-card-top';

    const orb = document.createElement('div');
    orb.className = `planet-orb orb-${planet.id}`;
    orb.setAttribute('aria-hidden', 'true');

    const meta = document.createElement('div');
    meta.className = 'planet-card-meta';

    const cat = document.createElement('span');
    cat.className = 'planet-cat';
    cat.textContent = planet.category;

    const name = document.createElement('h3');
    name.className = 'planet-name';
    name.textContent = planet.name;

    const en = document.createElement('div');
    en.className = 'planet-en';
    en.textContent = planet.enName;

    meta.append(cat, name, en);
    top.append(orb, meta);

    const desc = document.createElement('p');
    desc.className = 'planet-desc';
    desc.textContent = planet.desc;

    const foot = document.createElement('div');
    foot.className = 'planet-card-foot';

    const dist = document.createElement('span');
    dist.textContent = planet.distance;

    const cta = document.createElement('span');
    cta.className = 'planet-card-cta';
    cta.textContent = 'Detail →';

    foot.append(dist, cta);
    card.append(top, desc, foot);
    card.addEventListener('click', () => openInfoModal(planet, card));
    planetGrid.appendChild(card);
  });
}

function syncBodyModalLock() {
  const anyOpen = !infoModal.hidden || !markerModal.hidden;
  document.body.classList.toggle('modal-open', anyOpen);
}

function openInfoModal(planet, triggerEl) {
  lastFocusedEl = triggerEl || document.activeElement;
  const orb = document.getElementById('info-modal-orb');
  orb.className = `planet-orb orb-lg orb-${planet.id}`;

  document.getElementById('info-modal-category').textContent = planet.category;
  document.getElementById('info-modal-title').textContent = planet.name;
  document.getElementById('info-modal-subtitle').textContent = planet.enName;
  document.getElementById('info-modal-desc').textContent = planet.desc;
  document.getElementById('info-stat-diameter').textContent = planet.diameter;
  document.getElementById('info-stat-distance').textContent = planet.distance;
  document.getElementById('info-stat-rotation').textContent = planet.rotation;
  document.getElementById('info-stat-orbit').textContent = planet.orbit;
  document.getElementById('info-modal-fact').textContent = planet.fact;
  document.getElementById('info-modal-ar-link').href = `./ar.html?planet=${encodeURIComponent(planet.id)}`;

  infoModal.hidden = false;
  syncBodyModalLock();
  infoModalClose.focus();
}

function closeInfoModal() {
  if (infoModal.hidden) return;
  infoModal.hidden = true;
  syncBodyModalLock();
  if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
    lastFocusedEl.focus();
  }
}

function openMarkerModal() {
  lastFocusedEl = btnZoomMarker;
  markerModal.hidden = false;
  syncBodyModalLock();
  markerModalClose.focus();
}

function closeMarkerModal() {
  if (markerModal.hidden) return;
  markerModal.hidden = true;
  syncBodyModalLock();
  if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
    lastFocusedEl.focus();
  }
}

function initFilters() {
  const chips = filterBar.querySelectorAll('.filter-chip');
  chips.forEach((chip) => {
    chip.setAttribute('aria-pressed', String(chip.classList.contains('active')));
    chip.addEventListener('click', () => {
      chips.forEach((item) => {
        const isActive = item === chip;
        item.classList.toggle('active', isActive);
        item.setAttribute('aria-pressed', String(isActive));
      });
      renderCatalog(chip.dataset.filter || 'all');
    });
  });
}

function initModals() {
  infoModalClose.addEventListener('click', closeInfoModal);
  infoModal.addEventListener('click', (event) => {
    if (event.target === infoModal) closeInfoModal();
  });

  btnZoomMarker.addEventListener('click', openMarkerModal);
  markerModalClose.addEventListener('click', closeMarkerModal);
  markerModal.addEventListener('click', (event) => {
    if (event.target === markerModal) closeMarkerModal();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (!markerModal.hidden) {
      closeMarkerModal();
    } else if (!infoModal.hidden) {
      closeInfoModal();
    }
  });
}

initTheme();
initNav();
initOrreryParallax();
initScrollReveal();
initFilters();
initModals();
renderCatalog('all');
