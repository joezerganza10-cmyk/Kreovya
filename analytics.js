/* ============================================================
   KREOVYA — Google Analytics 4 (gating par consentement, Loi 25)
   GA4_MEASUREMENT_ID reste vide tant que le client ne l'a pas fourni :
   aucun script Google n'est chargé tant que cette valeur est vide,
   peu importe le consentement.
   ============================================================ */

const GA4_MEASUREMENT_ID = ''; // ex.: 'G-XXXXXXXXXX' — à remplir une fois reçu

let ga4Loaded = false;

function loadGA4(){
  if (ga4Loaded || !GA4_MEASUREMENT_ID) return;
  ga4Loaded = true;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function(){ window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', GA4_MEASUREMENT_ID, { anonymize_ip: true });

  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA4_MEASUREMENT_ID;
  document.head.appendChild(script);
}

function gaEvent(name, params){
  if (typeof window.gtag === 'function') window.gtag('event', name, params || {});
}

function initAnalyticsV2(){
  try {
    const raw = localStorage.getItem('kreovya_consent');
    const consent = raw ? JSON.parse(raw) : null;
    if (consent && consent.statistics) loadGA4();
  } catch (e) {}

  window.addEventListener('kreovya-consent-change', (e) => {
    if (e.detail && e.detail.statistics) loadGA4();
  });

  // Clics sur "Devis gratuit" / "Démarrer un projet" (déjà posés via data-track + data-track-label)
  document.querySelectorAll('[data-track]').forEach(el => {
    el.addEventListener('click', () => gaEvent(el.dataset.track, { label: el.dataset.trackLabel || '' }));
  });

  // Clic sur une adresse courriel
  document.querySelectorAll('a[href^="mailto:"]').forEach(el => {
    el.addEventListener('click', () => gaEvent('email_click', { email: el.getAttribute('href').replace('mailto:', '') }));
  });

  // Clic sur un numéro de téléphone (prêt dès qu'un vrai numéro sera ajouté au site)
  document.querySelectorAll('a[href^="tel:"]').forEach(el => {
    el.addEventListener('click', () => gaEvent('phone_click', { phone: el.getAttribute('href').replace('tel:', '') }));
  });

  // Consultation d'une réalisation (clic vers un vrai site client)
  document.querySelectorAll('.portfolio-card-v2').forEach(card => {
    card.addEventListener('click', () => {
      const name = card.querySelector('h3')?.textContent || '';
      gaEvent('view_realisation', { realisation_name: name });
    });
  });
}

document.addEventListener('DOMContentLoaded', initAnalyticsV2);
