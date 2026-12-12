/* ═══════════════════════════════════════════════
   ATELIER KAOUECH — main.js
   ═══════════════════════════════════════════════ */

const WHATSAPP = '21620516736';
const isArabic = () => document.documentElement.lang === 'ar';
const waUrl = text => `https://wa.me/${WHATSAPP}` + (text ? `?text=${encodeURIComponent(text)}` : '');

// ─── WHATSAPP LINKS (pre-filled message) ─────
function updateWhatsAppLinks() {
  document.querySelectorAll('a.wa-link').forEach(a => {
    a.href = waUrl(isArabic() ? a.dataset.msgAr : a.dataset.msg);
  });
}

// ─── LANGUAGE FR / AR ────────────────────────
function setLanguage(lang) {
  const root = document.documentElement;
  root.lang = lang;
  root.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-ar]').forEach(el => {
    if (el.dataset.fr === undefined) el.dataset.fr = el.innerHTML;
    el.innerHTML = lang === 'ar' ? el.dataset.ar : el.dataset.fr;
  });
  document.getElementById('lang-toggle').textContent = lang === 'ar' ? 'Français' : 'عربي';
  updateWhatsAppLinks();
  updateMap();
}
document.getElementById('lang-toggle').addEventListener('click', () => setLanguage(isArabic() ? 'fr' : 'ar'));
updateWhatsAppLinks();

// ─── NAV BACKGROUND ON SCROLL ────────────────
const nav = document.getElementById('nav');
const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 40);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ─── GALLERY FILTER ──────────────────────────
document.querySelectorAll('.filter').forEach(btn => btn.addEventListener('click', () => {
  document.querySelectorAll('.filter').forEach(b => b.classList.toggle('active', b === btn));
  const cat = btn.dataset.filter;
  document.querySelectorAll('.gallery figure').forEach(item => {
    item.hidden = cat !== 'all' && item.dataset.cat !== cat;
  });
}));

// ─── LIGHTBOX ────────────────────────────────
const lightbox = document.getElementById('lightbox');

function openLightbox(figure) {
  const img = figure.querySelector('img');
  const full = document.getElementById('lightbox-img');
  // show the cached thumbnail at once, then swap in the full-size photo
  full.src = img.src;
  full.alt = img.alt;
  const large = new Image();
  large.onload = () => { if (full.src === img.src) full.src = large.src; };
  large.src = img.dataset.full;
  document.getElementById('lightbox-title').textContent = figure.querySelector('strong').textContent;
  lightbox.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeLightbox() {
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
}

document.querySelectorAll('.gallery figure').forEach(figure => {
  figure.addEventListener('click', () => openLightbox(figure));
  figure.addEventListener('keydown', e => { if (e.key === 'Enter') openLightbox(figure); });
});
lightbox.addEventListener('click', e => { if (e.target.tagName !== 'IMG') closeLightbox(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLightbox(); });

// ─── CONTACT FORM → WHATSAPP ─────────────────
document.getElementById('contact-form').addEventListener('submit', e => {
  e.preventDefault();
  const form = e.target;
  const ar = isArabic();
  const name = form.elements.name.value.trim();
  const select = form.elements.service;
  const service = select.selectedIndex > 0 ? select.options[select.selectedIndex].textContent : '';
  const message = form.elements.message.value.trim();

  const lines = [
    ar ? `السلام عليكم، أنا ${name}.` : `Bonjour, je suis ${name}.`,
    service && (ar ? `المشروع: ${service}` : `Projet : ${service}`),
    message
  ].filter(Boolean);

  const url = waUrl(lines.join('\n'));
  const win = window.open(url, '_blank');
  if (win) win.opener = null;
  else window.location.href = url; // popup blocked
});

// ─── LEAFLET MAP ─────────────────────────────
const POSITION = [37.212439031717786, 10.119029847821702];
let marker;

// OpenStreetMap refuses tiles (403) to pages opened straight from disk, since they
// send no Referer. In that case a Google Maps embed is shown instead.
const fromDisk = location.protocol === 'file:';

function showGoogleMap() {
  const frame = document.createElement('iframe');
  frame.title = 'Atelier Kaouech — Ras Jebel';
  document.getElementById('map').replaceChildren(frame);
}

function updateMap() {
  const frame = document.querySelector('#map iframe');
  if (frame) frame.src = `https://maps.google.com/maps?q=${POSITION}&z=16&hl=${isArabic() ? 'ar' : 'fr'}&output=embed`;
  if (!marker) return;
  const ar = isArabic();
  marker.setPopupContent(`<div dir="${ar ? 'rtl' : 'ltr'}">
    <strong>${ar ? 'ورشة الكواش' : 'Atelier Kaouech'}</strong>
    ${ar ? 'رأس الجبل، بنزرت' : 'Ras Jebel, Bizerte'}<br>
    <a href="https://www.google.com/maps/dir/?api=1&destination=${POSITION}" target="_blank" rel="noopener">${ar ? 'الاتجاهات' : 'Itinéraire'}</a>
  </div>`);
}

function initMap() {
  if (fromDisk || !window.L) {
    showGoogleMap();
    updateMap();
  } else {
    // one-finger swipes scroll the page on phones instead of dragging the map
    const map = L.map('map', { scrollWheelZoom: false, dragging: !L.Browser.mobile }).setView(POSITION, 16);

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors', maxZoom: 19
    }).addTo(map);

    const icon = L.divIcon({
      className: 'map-pin', html: '<span><b>K</b></span>',
      iconSize: [40, 40], iconAnchor: [20, 48], popupAnchor: [0, -46]
    });
    marker = L.marker(POSITION, { icon, title: 'Atelier Kaouech' }).addTo(map).bindPopup('');
    updateMap();
    marker.openPopup();
  }
}

// ─── LAZY LOADING ────────────────────────────
// run a task only once its element is about to scroll into view
function whenNear(el, task) {
  if (!('IntersectionObserver' in window)) return task();
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    task();
  }, { rootMargin: '400px' });
  observer.observe(el);
}

const banner = document.querySelector('.banner');
whenNear(banner, () => banner.classList.add('in-view'));

// Leaflet is only downloaded when the visitor gets close to the map
whenNear(document.getElementById('map'), () => {
  if (fromDisk) return initMap();
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
  const script = document.createElement('script');
  script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
  script.onerror = initMap; // falls back to the Google embed
  css.onload = css.onerror = () => document.head.append(script);
  script.onload = initMap;
  document.head.append(css);
});
