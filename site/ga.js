// Visits and product-link taps (GA4, the property we use for paeverr.com; split by hostname in reports).
// Typed numbers live in the query string (app.js replaceState), so only origin + path is ever sent.
(function () {
  if (location.hostname !== 'kafai.fa.fan') return;
  var ID = 'G-1KV6PXPSF6';
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  var s = document.createElement('script');
  s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
  document.head.appendChild(s);
  gtag('js', new Date());
  gtag('config', ID, { page_location: location.origin + location.pathname, allow_google_signals: false, allow_ad_personalization_signals: false });
  function tap(e) {
    if (e.type === 'auxclick' && e.button !== 1) return;
    var a = e.target && e.target.closest ? e.target.closest('a[href^="https://s.shopee.co.th/"]') : null;
    if (a) gtag('event', 'click_shopee_outbound', { id: a.pathname.slice(1), productId: a.pathname.slice(1), path: location.pathname, platform: 'shopee', source: 'kafai' });
  }
  document.addEventListener('click', tap, true);
  document.addEventListener('auxclick', tap, true);
})();
