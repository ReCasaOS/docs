// Matomo page tracking, the same site as recasaos.org (ixelia.matomo.cloud, site 18).
// Mintlify loads every .js file of the repository on every page.
(function () {
  var _paq = (window._paq = window._paq || []);
  _paq.push(['trackPageView']);
  _paq.push(['enableLinkTracking']);
  var u = 'https://ixelia.matomo.cloud/';
  _paq.push(['setTrackerUrl', u + 'matomo.php']);
  _paq.push(['setSiteId', '18']);
  var g = document.createElement('script');
  g.async = true;
  g.src = 'https://cdn.matomo.cloud/ixelia.matomo.cloud/matomo.js';
  document.head.appendChild(g);

  // The docs change page without reloading: count each new address once.
  var last = location.href;
  function track() {
    if (location.href === last) return;
    _paq.push(['setReferrerUrl', last]);
    last = location.href;
    _paq.push(['setCustomUrl', last]);
    _paq.push(['setDocumentTitle', document.title]);
    _paq.push(['trackPageView']);
  }
  var push = history.pushState;
  history.pushState = function () {
    var result = push.apply(this, arguments);
    setTimeout(track, 300); // the title changes just after the address
    return result;
  };
  window.addEventListener('popstate', function () { setTimeout(track, 300); });
})();
