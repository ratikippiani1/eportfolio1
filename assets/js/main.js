// Fade in on scroll
const obs = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('in');
      if (e.target.tagName === 'VIDEO') {
        e.target.style.opacity = '1';
        e.target.style.transform = 'none';
        e.target.play().catch(() => {});
      }
      obs.unobserve(e.target);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.f').forEach(el => obs.observe(el));

// Lightbox
function openLB(src) {
  document.getElementById('lbi').src = src;
  document.getElementById('lb').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeLB() {
  document.getElementById('lb').classList.remove('open');
  document.body.style.overflow = '';
}
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeLB();
    closeTextModal();
  }
});

// Story modal
let textModalEl = null;

function ensureTextModal() {
  if (textModalEl) return textModalEl;
  textModalEl = document.createElement('div');
  textModalEl.id = 'tb-modal';
  textModalEl.className = 'tb-modal';
  textModalEl.setAttribute('aria-hidden', 'true');
  textModalEl.innerHTML = `
    <div class="tb-modal-panel" role="dialog" aria-modal="true" aria-label="Story text">
      <span class="tb-modal-title" id="tb-modal-title"></span>
      <div class="tb-modal-body" id="tb-modal-body"></div>
      <button class="tb-modal-close" type="button" id="tb-modal-close">CLOSE</button>
    </div>
  `;
  textModalEl.addEventListener('click', (e) => {
    if (e.target === textModalEl) closeTextModal();
  });
  textModalEl.querySelector('#tb-modal-close').addEventListener('click', closeTextModal);
  document.body.appendChild(textModalEl);
  return textModalEl;
}

function openTextModal(title, bodyHtml) {
  const modal = ensureTextModal();
  const titleEl = modal.querySelector('#tb-modal-title');
  const bodyEl = modal.querySelector('#tb-modal-body');
  titleEl.textContent = title || '';
  bodyEl.innerHTML = bodyHtml || '';
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeTextModal() {
  const modal = document.getElementById('tb-modal');
  if (!modal) return;
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  const lb = document.getElementById('lb');
  if (!lb || !lb.classList.contains('open')) {
    document.body.style.overflow = '';
  }
}

document.querySelectorAll('.tb').forEach((block) => {
  const body = block.querySelector('.sb');
  if (!body) return;
  const sn = block.querySelector('.sn');
  const title = sn ? sn.textContent.trim() : 'STORY';
  block.classList.add('tb-modal-trigger');
  block.setAttribute('role', 'button');
  block.setAttribute('tabindex', '0');
  block.addEventListener('click', (e) => {
    const isInteractive = e.target.closest('a, button, input, textarea, select, video, img');
    if (isInteractive) return;
    openTextModal(title, body.innerHTML);
  });
  block.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openTextModal(title, body.innerHTML);
    }
  });
});

// Navbar state
const navDropdown = document.querySelector('.nav-dropdown');
const seriesToggle = document.querySelector('.nav-series-toggle');
const navMain = document.querySelector('.nav-main');
const navAbout = document.querySelector('.nav-about');

function closeSeriesMenu() {
  if (!navDropdown || !seriesToggle) return;
  navDropdown.classList.remove('open');
  seriesToggle.setAttribute('aria-expanded', 'false');
}

function openSeriesMenu() {
  if (!navDropdown || !seriesToggle) return;
  navDropdown.classList.add('open');
  seriesToggle.setAttribute('aria-expanded', 'true');
}

if (seriesToggle && navDropdown) {
  seriesToggle.addEventListener('click', (e) => {
    e.preventDefault();
    if (navDropdown.classList.contains('open')) closeSeriesMenu();
    else openSeriesMenu();
  });

  document.addEventListener('click', (e) => {
    if (!navDropdown.contains(e.target)) closeSeriesMenu();
  });
}

function syncNavActive() {
  if (!navMain || !navAbout || !seriesToggle) return;

  navMain.classList.remove('active');
  navAbout.classList.remove('active');
  seriesToggle.classList.remove('active');

  const path = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const hash = window.location.hash.toLowerCase();
  const isSeriesPath = [
    'old-tbilisi.html',
    'scales-of-existence.html',
    'tusheti.html',
    'udziro-lake.html',
    'europe-on-film.html',
    'the-tourist.html'
  ].includes(path);

  if (path === 'about.html') {
    navAbout.classList.add('active');
    return;
  }

  if (isSeriesPath || hash.startsWith('#series-')) {
    seriesToggle.classList.add('active');
    return;
  }

  navMain.classList.add('active');
}

document.querySelectorAll('.nav-dropdown-link').forEach((link) => {
  link.addEventListener('click', () => {
    closeSeriesMenu();
    syncNavActive();
  });
});

window.addEventListener('hashchange', syncNavActive);
window.addEventListener('pageshow', syncNavActive);
syncNavActive();

// #region agent log tusheti image diagnostics
(function tushetiDiagnostics() {
  // Run only on local development to avoid noisy failed fetches on Vercel/production.
  const isLocal =
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1' ||
    window.location.protocol === 'file:';
  if (!isLocal) return;

  const endpoint = 'http://127.0.0.1:7525/ingest/3805ed50-73e7-43ca-a66a-d91d750a87aa';
  const sessionId = '1b8c0b';

  const tushetiImgs = Array.from(document.querySelectorAll('img[src*="assets/images/tusheti/"]'));
  if (!tushetiImgs.length) return;

  let errorLogged = false;
  let loadLogged = false;

  // initial context
  fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Debug-Session-Id': sessionId
    },
    body: JSON.stringify({
      sessionId,
      location: 'main.js:tushetiDiagnostics:init',
      message: 'tusheti diagnostics init',
      data: {
        protocol: window.location.protocol,
        origin: window.location.origin,
        href: window.location.href,
        tushetiCount: tushetiImgs.length
      },
      timestamp: Date.now(),
      hypothesisId: 'H1_CORS_FILE_ORIGIN'
    })
  }).catch(() => {});

  tushetiImgs.forEach((img, idx) => {
    img.addEventListener('error', () => {
      if (errorLogged) return;
      errorLogged = true;

      fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Debug-Session-Id': sessionId
        },
        body: JSON.stringify({
          sessionId,
          location: 'main.js:tushetiDiagnostics:error',
          message: 'tusheti image error (first)',
          data: {
            index: idx,
            src: img.getAttribute('src'),
            currentSrc: img.currentSrc,
            crossOriginAttr: img.getAttribute('crossorigin'),
            crossOriginProp: img.crossOrigin,
            width: img.naturalWidth,
            height: img.naturalHeight
          },
          timestamp: Date.now(),
          hypothesisId: 'H1_CORS_FILE_ORIGIN'
        })
      }).catch(() => {});
    });

    img.addEventListener('load', () => {
      if (loadLogged) return;
      loadLogged = true;

      fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Debug-Session-Id': sessionId
        },
        body: JSON.stringify({
          sessionId,
          location: 'main.js:tushetiDiagnostics:load',
          message: 'tusheti image load (first)',
          data: {
            index: idx,
            src: img.getAttribute('src'),
            currentSrc: img.currentSrc,
            crossOriginAttr: img.getAttribute('crossorigin'),
            width: img.naturalWidth,
            height: img.naturalHeight
          },
          timestamp: Date.now(),
          hypothesisId: 'H2_WRONG_PATH_OR_MIME'
        })
      }).catch(() => {});
    });
  });
})();
// #endregion
