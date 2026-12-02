/* ============================================================
   KREOVYA — Consentement aux cookies (Loi 25, Québec)
   Une seule catégorie non essentielle : "statistics" (Google Analytics).
   Rien n'est chargé tant que consent.statistics !== true.
   ============================================================ */

const CONSENT_KEY = 'kreovya_consent';

function getConsent(){
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}

function setConsent(statistics){
  const value = { statistics: !!statistics, ts: Date.now() };
  try { localStorage.setItem(CONSENT_KEY, JSON.stringify(value)); } catch (e) {}
  window.dispatchEvent(new CustomEvent('kreovya-consent-change', { detail: value }));
  return value;
}

function renderBanner(){
  if (document.getElementById('cookieBannerV2')) return;
  const el = document.createElement('div');
  el.id = 'cookieBannerV2';
  el.className = 'cookie-banner-v2';
  el.innerHTML = `
    <div class="cookie-banner-v2-text">
      <p>Nous utilisons des cookies de mesure d'audience (Google Analytics) pour comprendre comment notre site est utilisé. Rien n'est activé sans votre accord.</p>
    </div>
    <div class="cookie-banner-v2-actions">
      <button class="btn-ghost" type="button" data-consent="refuse">Refuser</button>
      <button class="btn-lime" type="button" data-consent="accept">Accepter</button>
    </div>
  `;
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('is-open'));

  el.querySelector('[data-consent="accept"]').addEventListener('click', () => {
    setConsent(true);
    closeBanner();
  });
  el.querySelector('[data-consent="refuse"]').addEventListener('click', () => {
    setConsent(false);
    closeBanner();
  });
}

function closeBanner(){
  const el = document.getElementById('cookieBannerV2');
  if (!el) return;
  el.classList.remove('is-open');
  setTimeout(() => el.remove(), 350);
}

function initCookieConsentV2(){
  const consent = getConsent();
  if (consent === null) renderBanner();

  // Lien "Préférences de cookies" (pied de page) pour changer d'avis à tout moment
  document.querySelectorAll('[data-cookie-preferences]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      renderBanner();
    });
  });
}

document.addEventListener('DOMContentLoaded', initCookieConsentV2);
