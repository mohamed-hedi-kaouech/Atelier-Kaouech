/* ═══════════════════════════════════════════════
   ATELIER KAOUECH — main.js
   ═══════════════════════════════════════════════ */

// ─── LEAFLET MAP ─────────────────────────────
function initMap() {
  const map = L.map('map', { zoomControl: true, scrollWheelZoom: false })
    .setView([37.212439031717786, 10.119029847821702], 15);

  L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; OpenStreetMap contributors &copy; CartoDB',
    subdomains: 'abcd', maxZoom: 19
  }).addTo(map);

  const customIcon = L.divIcon({
    html: `<div style="
      width:42px;height:42px;
      background:linear-gradient(135deg,#C9A96E,#A07840);
      border-radius:50% 50% 50% 0;
      transform:rotate(-45deg);
      border:3px solid #E1DCC9;
      box-shadow:0 4px 15px rgba(0,0,0,0.6);
      display:flex;align-items:center;justify-content:center;
    "><span style="transform:rotate(45deg);color:#1F150C;font-weight:900;font-size:13px;font-family:'Playfair Display',serif;">K</span></div>`,
    iconSize: [42, 42], iconAnchor: [21, 42], popupAnchor: [0, -48],
    className: ''
  });

  L.marker([37.212439031717786, 10.119029847821702], { icon: customIcon })
    .addTo(map)
    .bindPopup(`
      <div style="font-family:'Inter',sans-serif;padding:10px;min-width:170px">
        <strong style="color:#412D15;font-size:1rem;font-family:'Playfair Display',serif">Atelier Kaouech</strong><br>
        <span style="color:#888;font-size:0.8rem">Menuiserie Artisanale</span><br>
        <hr style="border-color:#E1DCC9;margin:7px 0">
        <span style="font-size:0.82rem;color:#555">Tunis, Tunisie</span>
      </div>
    `)
    .openPopup();
}

// ─── GALLERY FILTER ───────────────────────────
function filterGallery(cat, btn) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.querySelectorAll('.gallery-item').forEach(item => {
    const match = cat === 'all' || item.dataset.cat === cat;
    item.classList.toggle('hidden', !match);
  });
}

// ─── LIGHTBOX ────────────────────────────────
function openLightbox(title, sub, imgSrc) {
  document.getElementById('lightbox-title').textContent = title;
  document.getElementById('lightbox-sub').textContent   = sub;

  document.getElementById('lightbox-img').innerHTML = imgSrc
    ? `<img src="${imgSrc}" alt="${title}" style="width:100%;max-height:70vh;object-fit:contain;">`
    : `<svg>…fallback placeholder…</svg>`;  // keep your current SVG as fallback

  document.getElementById('lightbox').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeLightbox(e) {
  const lb = document.getElementById('lightbox');
  if (e.target === lb) {
    lb.classList.remove('open');
    document.body.style.overflow = '';
  }
}

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.getElementById('lightbox').classList.remove('open');
    document.body.style.overflow = '';
  }
});

// ─── SCROLL REVEAL ───────────────────────────
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) e.target.classList.add('visible');
  });
}, { threshold: 0.1 });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// ─── CONTACT FORM ────────────────────────────
function handleContact(e) {
  e.preventDefault();
  const btn = document.getElementById('submit-btn');
  btn.textContent = 'Envoi en cours…';
  btn.disabled = true;

  // Simulate send (replace with real fetch/API later)
  setTimeout(() => {
    btn.textContent = 'Envoyer le message';
    btn.disabled = false;
    e.target.reset();
    showToast('Message envoyé — nous vous répondrons sous 24h.');
  }, 1400);
}
function handleContact(e) {
  e.preventDefault();
  const btn = document.getElementById('submit-btn');
  btn.textContent = 'Envoi en cours…';
  btn.disabled = true;

  const firstName = document.getElementById('fname').value;
  const lastName = document.getElementById('lname').value;
  const email = document.getElementById('email').value;
  const phone = document.getElementById('phone').value || 'Non renseigné';
  const service = document.getElementById('service').value || 'Non sélectionné';
  const userMessage = document.getElementById('message').value;

  const templateParams = {
    from_name: `${firstName} ${lastName}`,
    from_email: email,
    phone: phone,
    service: service,
    message: `
  📩 Nouvelle demande de contact

  👤 Nom : ${firstName} ${lastName}
  📧 Email : ${email}
  📞 Téléphone : ${phone}
  🛠️ Service : ${service}

  💬 Message :
  ${userMessage}
    `,
    to_email: 'kaouechmohamedhedi29@gmail.com',
  };

  emailjs.send('service_kaoeuch', 'template_hp2rwt9', templateParams)
    .then(() => {
      btn.textContent = 'Envoyer le message';
      btn.disabled = false;
      document.getElementById('contact-form').reset();
      showToast('Message envoyé — nous vous répondrons sous 24h.');
    })
    .catch(err => {
      console.error('EmailJS error:', err);
      btn.textContent = 'Envoyer le message';
      btn.disabled = false;
      showToast('Erreur d\'envoi. Veuillez réessayer ou nous appeler directement.');
    });
}
function showToast(msg) {
  let t = document.getElementById('toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'toast'; t.className = 'toast';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 4000);
}

// ─── INIT ────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initMap();

  const contactForm = document.getElementById('contact-form');
  if (contactForm) contactForm.addEventListener('submit', handleContact);
});
