/* ============================================================
   KREOVYA — moteur de la page d'accueil v2 (nouvelle direction artistique)
   Même logique métier que app.js (Netlify Forms, données, analytics),
   adaptée aux nouvelles classes. N'affecte aucune autre page.
   ============================================================ */

const REDUCED_V2 = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function submitToNetlifyV2(formName, data){
  return fetch('/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ 'form-name': formName, ...data }).toString(),
  });
}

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
        const res = await submitToNetlifyV2('devis', answers);
        if (!res.ok) throw new Error('Netlify Forms error');
        trackEventV2('form_submit', answers);
        if (typeof gaEvent === 'function') {
          gaEvent('generate_lead', { form_name: 'devis', service: answers.service || '', delai: answers.delai || '' });
        }
        goTo(steps.length - 1);
      } catch (err) {
        showToastV2("Erreur d'envoi — réessayez ou écrivez-nous à info@kreovya.com");
        btn.disabled = false;
        btn.innerHTML = originalLabel;
      }
    });
  });
}

function initContactFormV2(){
  const form = document.getElementById('contactForm');
  if (!form) return;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalLabel = submitBtn?.innerHTML;
    if (submitBtn) { submitBtn.disabled = true; submitBtn.innerHTML = '<span>Envoi…</span>'; }

    try {
      const data = Object.fromEntries(new FormData(form).entries());
      const res = await submitToNetlifyV2('contact', data);
      if (!res.ok) throw new Error('Netlify Forms error');
      form.reset();
      form.hidden = true;
      const confirmMsg = document.createElement('p');
      confirmMsg.className = 'lede';
      confirmMsg.style.textAlign = 'center';
      confirmMsg.textContent = 'Merci ! Votre message a bien été envoyé — nous vous répondrons rapidement.';
      form.insertAdjacentElement('afterend', confirmMsg);
      trackEventV2('form_submit', { form: 'contact' });
      if (typeof gaEvent === 'function') gaEvent('generate_lead', { form_name: 'contact' });
    } catch (err) {
      showToastV2("Erreur d'envoi — réessayez ou écrivez-nous à info@kreovya.com");
      if (submitBtn) { submitBtn.disabled = false; submitBtn.innerHTML = originalLabel; }
    }
  });
}

function initFaqV2(){
  document.querySelectorAll('.faq-item-v2').forEach(item => {
    const q = item.querySelector('.faq-q-v2');
    const a = item.querySelector('.faq-a-v2');
    if (!q || !a) return;
    q.addEventListener('click', () => {
      const isOpen = item.classList.contains('is-open');
      document.querySelectorAll('.faq-item-v2.is-open').forEach(other => {
        if (other !== item) { other.classList.remove('is-open'); other.querySelector('.faq-a-v2').style.maxHeight = null; }
      });
      if (isOpen) { item.classList.remove('is-open'); a.style.maxHeight = null; }
      else { item.classList.add('is-open'); a.style.maxHeight = a.scrollHeight + 'px'; }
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
  initFaqV2();
  initContactFormV2();
  initAnalyticsHooksV2();
});
