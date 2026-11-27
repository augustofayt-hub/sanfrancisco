// Menú móvil
const nav = document.querySelector('.nav');
const toggle = document.querySelector('.nav__toggle');
toggle.addEventListener('click', () => {
  const open = nav.classList.toggle('is-open');
  toggle.setAttribute('aria-expanded', open);
});
document.querySelectorAll('.nav__links a').forEach(a =>
  a.addEventListener('click', () => {
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
  })
);

// Botón de WhatsApp desactivado hasta tener el número
document.querySelectorAll('[aria-disabled="true"]').forEach(el =>
  el.addEventListener('click', e => e.preventDefault())
);

// Lightbox para afiches
const lightbox = document.getElementById('lightbox');
const lbImg = lightbox.querySelector('img');
function openLightbox(src, alt) {
  lbImg.src = src;
  lbImg.alt = alt || '';
  lightbox.hidden = false;
  document.body.style.overflow = 'hidden';
}
function closeLightbox() {
  lightbox.hidden = true;
  lbImg.src = '';
  document.body.style.overflow = '';
}
lightbox.addEventListener('click', e => { if (e.target !== lbImg) closeLightbox(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !lightbox.hidden) closeLightbox(); });

// Novedades: se cargan desde novedades.json (más adelante, desde una planilla de Google)
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function formatDate(iso) {
  const d = new Date(iso + 'T12:00:00');
  if (isNaN(d)) return esc(iso);
  return d.toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' });
}
async function loadNews() {
  const list = document.getElementById('news-list');
  try {
    const res = await fetch('novedades.json', { cache: 'no-store' });
    const items = (await res.json())
      .filter(n => n.visible !== false)
      .sort((a, b) => (b.fecha || '').localeCompare(a.fecha || ''));
    if (!items.length) {
      list.innerHTML = '<p class="muted">Por ahora no hay novedades. ¡Volvé pronto!</p>';
      return;
    }
    list.innerHTML = items.map(n => `
      <article class="news__item reveal">
        ${n.imagen ? `<button class="news__img" data-src="${esc(n.imagen)}" data-alt="${esc(n.titulo)}" aria-label="Ver afiche: ${esc(n.titulo)}">
          <img src="${esc(n.imagen)}" alt="${esc(n.titulo)}" loading="lazy"></button>` : ''}
        <div class="news__body">
          <span class="news__date">${formatDate(n.fecha)}</span>
          <h3>${esc(n.titulo)}</h3>
          <p>${esc(n.texto)}</p>
        </div>
      </article>`).join('');
    list.querySelectorAll('.news__img').forEach(b =>
      b.addEventListener('click', () => openLightbox(b.dataset.src, b.dataset.alt))
    );
    observe(list.querySelectorAll('.reveal'));
  } catch (err) {
    list.innerHTML = '<p class="muted">No pudimos cargar las novedades. Mirá nuestro <a href="https://www.facebook.com/ParroquiaSanFranciscoTigre/" target="_blank" rel="noopener">Facebook</a>.</p>';
  }
}

// Animación suave al hacer scroll
const io = 'IntersectionObserver' in window
  ? new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
    }), { threshold: .12 })
  : null;
function observe(els) {
  els.forEach(el => io ? io.observe(el) : el.classList.add('is-visible'));
}
document.querySelectorAll('.section__head, .split__text, .split__media, .place, .group, .card--plain, .table-wrap')
  .forEach(el => el.classList.add('reveal'));
observe(document.querySelectorAll('.reveal'));

loadNews();
