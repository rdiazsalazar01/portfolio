/* ================================================
   shared.js - Portfolio of Rodrigo Diaz
   ================================================ */

// ── SCROLL REVEAL ──────────────────────────────
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// ── NAV SHADOW ON SCROLL ───────────────────────
const nav = document.querySelector('nav');
if (nav) {
  window.addEventListener('scroll', () => {
    nav.style.boxShadow = window.scrollY > 60
      ? '0 1px 24px rgba(28,26,23,0.09)'
      : 'none';
  }, { passive: true });
}

// Hover flyouts with click/tap and keyboard alternatives.
document.querySelectorAll('.nav-dropdown').forEach(dropdown => {
  const trigger = dropdown.querySelector('.nav-projects-toggle');
  const menu = dropdown.querySelector('.nav-dropdown-menu');
  const groups = [...dropdown.querySelectorAll('.nav-group-toggle')];
  let closeTimer;
  function position() {
    if (window.innerWidth <= 600) { menu.style.removeProperty('--menu-left'); return; }
    const rect = dropdown.getBoundingClientRect();
    const width = Math.min(330, (window.innerWidth - 32) / 2);
    const left = Math.max(16, Math.min(rect.left, window.innerWidth - width * 2 - 16));
    menu.style.setProperty('--menu-left', (left - rect.left) + 'px');
  }
  function setGroup(button, open) {
    button.setAttribute('aria-expanded', String(open));
    document.getElementById(button.getAttribute('aria-controls')).hidden = !open;
  }
  function open() {
    clearTimeout(closeTimer);
    position();
    menu.hidden = false;
    dropdown.classList.add('open');
    trigger.setAttribute('aria-expanded', 'true');
  }
  function close() {
    clearTimeout(closeTimer);
    dropdown.classList.remove('open');
    trigger.setAttribute('aria-expanded', 'false');
    menu.hidden = true;
    groups.forEach(button => setGroup(button, false));
  }
  function select(button) {
    open();
    groups.forEach(other => setGroup(other, other === button));
  }
  dropdown.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') open(); });
  dropdown.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse') closeTimer = setTimeout(close, 180);
  });
  trigger.addEventListener('click', event => {
    if (event.pointerType === 'mouse') return open();
    trigger.getAttribute('aria-expanded') === 'true' ? close() : open();
  });
  groups.forEach(button => {
    button.parentElement.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') select(button); });
    button.addEventListener('click', () => {
      const expanded = button.getAttribute('aria-expanded') === 'true';
      if (window.innerWidth > 600) select(button);
      else { open(); groups.forEach(other => setGroup(other, other === button && !expanded)); }
    });
    button.addEventListener('keydown', event => {
      if (event.key === 'ArrowRight') {
        select(button);
        document.getElementById(button.getAttribute('aria-controls')).querySelector('a').focus();
        event.preventDefault();
      }
    });
    button.nextElementSibling.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft') { setGroup(button, false); button.focus(); event.preventDefault(); }
    });
  });
  document.addEventListener('click', event => { if (!dropdown.contains(event.target)) close(); });
  dropdown.addEventListener('focusout', event => { if (!dropdown.contains(event.relatedTarget)) close(); });
  dropdown.addEventListener('keydown', event => {
    if (event.key === 'Escape') { close(); trigger.focus(); event.preventDefault(); }
  });
  window.addEventListener('resize', position);
});


// Show supplied drone images; retain a clean layout while files are pending.
document.querySelectorAll('[data-drone-image]').forEach(img => {
  const figure = img.closest('[data-drone-figure]');
  const fallback = figure.nextElementSibling?.matches('[data-drone-fallback]') ? figure.nextElementSibling : null;
  function update() {
    const loaded = img.complete && img.naturalWidth > 0;
    figure.hidden = !loaded;
    if (fallback) fallback.hidden = loaded;
  }
  img.addEventListener('load', update);
  img.addEventListener('error', update);
  // Hidden lazy images may not begin loading, so request them immediately.
  img.loading = 'eager';
  update();
});
