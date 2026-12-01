/* ============================================================
   KREOVYA — moteur de la page d'accueil v2 (nouvelle direction artistique)
   Même logique métier que app.js (endpoint Formspree, données, analytics),
   adaptée aux nouvelles classes. N'affecte aucune autre page.
   ============================================================ */

const REDUCED_V2 = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const FORMSPREE_ENDPOINT_V2 = 'https://formspree.io/info@kreovya.com';

function initMobileMenuV2(){
  const burger = document.querySelector('.burger-v2');
  const menu = document.querySelector('.mobile-menu-v2');
  if (!burger || !menu) return;
  burger.addEventListener('click', () => menu.classList.add('is-open'));
  menu.querySelectorAll('a, .close-v2').forEach(el => el.addEventListener('click', () => menu.classList.remove('is-open')));
}

function initRevealV2(){
  const targets = document.querySelectorAll('.reveal, .reveal-scale');
  if (!targets.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { threshold: 0.14, rootMargin: '0px 0px -8% 0px' });
  targets.forEach(t => io.observe(t));
}

function trackEventV2(name, data){
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: name, ...data });
}
function initAnalyticsHooksV2(){
  document.querySelectorAll('[data-track]').forEach(el => {
    el.addEventListener('click', () => trackEventV2(el.dataset.track, { label: el.dataset.trackLabel || '' }));
  });
}

let toastTimerV2 = null;
function showToastV2(msg){
  let t = document.getElementById('toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); }
  t.textContent = msg;
  t.classList.add('is-visible');
  clearTimeout(toastTimerV2);
  toastTimerV2 = setTimeout(() => t.classList.remove('is-visible'), 2800);
}

function initStarterV2(){
  const modal = document.getElementById('starterV2');
  if (!modal) return;
  const openers = document.querySelectorAll('[data-open-starter]');
  const closeBtn = modal.querySelector('.starter-v2-close');
  const backdrop = modal.querySelector('.starter-v2-backdrop');
  const steps = Array.from(modal.querySelectorAll('.starter-v2-step'));
  const progressEls = Array.from(modal.querySelectorAll('.starter-v2-progress span'));
  let current = 0;
  const answers = {};

  function open(){ modal.classList.add('is-open'); document.body.style.overflow = 'hidden'; goTo(0); }
  function close(){ modal.classList.remove('is-open'); document.body.style.overflow = ''; }
  openers.forEach(b => b.addEventListener('click', open));
  closeBtn?.addEventListener('click', close);
  backdrop?.addEventListener('click', close);

  function goTo(i){
    current = i;
    steps.forEach((s, idx) => s.classList.toggle('is-active', idx === i));
    progressEls.forEach((p, idx) => { p.classList.toggle('is-done', idx < i); p.classList.toggle('is-active', idx === i); });
  }

  modal.querySelectorAll('.starter-v2-option').forEach(opt => {
    opt.addEventListener('click', () => {
      const step = opt.closest('.starter-v2-step');
      step.querySelectorAll('.starter-v2-option').forEach(o => o.classList.remove('is-selected'));
      opt.classList.add('is-selected');
      answers[step.dataset.field] = opt.dataset.value;
      setTimeout(() => goTo(current + 1), 220);
    });
  });

  modal.querySelectorAll('[data-next]').forEach(btn => {
    btn.addEventListener('click', () => {
      const step = btn.closest('.starter-v2-step');
      step.querySelectorAll('input, textarea').forEach(f => { answers[f.name] = f.value; });
      goTo(current + 1);
    });
  });
  modal.querySelectorAll('[data-back]').forEach(btn => {
    btn.addEventListener('click', () => goTo(current - 1));
  });
  modal.querySelectorAll('[data-submit]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const step = btn.closest('.starter-v2-step');
      step.querySelectorAll('input, textarea').forEach(f => { answers[f.name] = f.value; });

      const originalLabel = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = '<span>Envoi…</span>';

      try {
        const res = await fetch(FORMSPREE_ENDPOINT_V2, {
          method: 'POST',
          headers: { 'Accept': 'application/json' },
          body: JSON.stringify({ _subject: 'KREOVYA — Nouvelle demande de projet', ...answers }),
        });
        if (!res.ok) throw new Error('Formspree error');
        trackEventV2('form_submit', answers);
        goTo(steps.length - 1);
      } catch (err) {
        showToastV2("Erreur d'envoi — réessayez ou écrivez-nous à info@kreovya.com");
        btn.disabled = false;
        btn.innerHTML = originalLabel;
      }
    });
  });
}

function initTestimonialsV2(){
  const track = document.querySelector('.testi-track-v2');
  if (!track) return;
  const cards = Array.from(track.children);
  if (!cards.length) return;

  function cardStep(){
    const style = getComputedStyle(track);
    const gap = parseFloat(style.gap) || 20;
    return cards[0].getBoundingClientRect().width + gap;
  }
  function next(){
    const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    track.scrollTo({ left: atEnd ? 0 : track.scrollLeft + cardStep(), behavior: 'smooth' });
  }
  function prev(){
    const atStart = track.scrollLeft <= 4;
    const maxScroll = track.scrollWidth - track.clientWidth;
    track.scrollTo({ left: atStart ? maxScroll : track.scrollLeft - cardStep(), behavior: 'smooth' });
  }
  document.querySelector('.testi-nav-v2 .next')?.addEventListener('click', next);
  document.querySelector('.testi-nav-v2 .prev')?.addEventListener('click', prev);
}

document.addEventListener('DOMContentLoaded', () => {
  initMobileMenuV2();
  initRevealV2();
  initStarterV2();
  initTestimonialsV2();
  initAnalyticsHooksV2();
});
