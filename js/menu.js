/* =========================================================
   Vicinanzastudio® — header e menu (tutte le pagine)
   1. Header fisso: diventa pieno quando scorri
   2. Menu a hamburger su telefono e tablet
   ========================================================= */

/* ---------- 1. Header fisso ---------- */
const siteHeader = document.querySelector('.site-header');
const isHome = Boolean(document.getElementById('hero'));
const updateHeader = () => {
  siteHeader.classList.toggle('is-scrolled', !isHome || window.scrollY > 40);
};
window.addEventListener('scroll', updateHeader, { passive: true });
updateHeader();

/* ---------- 2. Menu a hamburger ---------- */
const menu = document.getElementById('mobileMenu');
const openBtn = document.getElementById('menuOpen');
const closeBtn = document.getElementById('menuClose');

function openMenu() {
  menu.hidden = false;
  requestAnimationFrame(() => menu.classList.add('is-open'));
  document.body.classList.add('menu-open');
  openBtn.setAttribute('aria-expanded', 'true');
  closeBtn.focus();
}

function closeMenu({ returnFocus = true } = {}) {
  menu.classList.remove('is-open');
  document.body.classList.remove('menu-open');
  openBtn.setAttribute('aria-expanded', 'false');
  const finish = () => { menu.hidden = true; };
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) finish();
  else setTimeout(finish, 300);
  if (returnFocus) openBtn.focus();
}

if (menu && openBtn && closeBtn) {
  openBtn.addEventListener('click', openMenu);
  closeBtn.addEventListener('click', () => closeMenu());

  // Una voce chiude il menu e porta alla sezione
  menu.querySelectorAll('[data-menu-link]').forEach(link => {
    link.addEventListener('click', () => closeMenu({ returnFocus: false }));
  });

  // Esc chiude il menu
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !menu.hidden) closeMenu();
  });

  // Il tasto Tab resta dentro il menu finché è aperto
  menu.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const items = [...menu.querySelectorAll('a, button')];
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  // Se lo schermo diventa largo (computer), il menu si chiude
  window.matchMedia('(min-width: 992px)').addEventListener('change', e => {
    if (e.matches && !menu.hidden) closeMenu({ returnFocus: false });
  });
}
