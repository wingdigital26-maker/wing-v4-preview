/* Wing Digital consent + visitor tags. One file, one config block.
 *
 * NOTHING loads or is sent until the visitor presses Accept. Decline loads nothing.
 * The choice is remembered in this browser (localStorage) for 12 months.
 *
 * TO TURN A TAG ON: paste its id below. An empty id means that tag never loads.
 *   metaPixelId  -> Meta (Facebook) Pixel id, digits only, e.g. '123456789012345'
 *   googleAdsId  -> Google Ads tag id, e.g. 'AW-123456789'
 *   ga4Id        -> GA4 measurement id, e.g. 'G-XXXXXXXXXX'
 *   trackerUrl   -> company-level visit counter (Wing only). Empty = off.
 */
(function () {
  'use strict';

  var CONFIG = {
    metaPixelId: '',
    googleAdsId: '',
    ga4Id: '',
    trackerUrl: 'https://wing-visitors.herosjunkremovaltx.workers.dev/v',
    privacyUrl: '/privacy.html',
    brand: 'Wing Digital'
  };

  var KEY = 'wd_consent_v1';
  var YEAR = 365 * 24 * 3600 * 1000;
  var loaded = false;

  function read() {
    try {
      var o = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (o && (o.c === 'granted' || o.c === 'denied') && Date.now() - o.t < YEAR) return o.c;
    } catch (e) {}
    return null;
  }
  function write(c) {
    try { localStorage.setItem(KEY, JSON.stringify({ c: c, t: Date.now() })); } catch (e) {}
  }

  function addScript(src) {
    var s = document.createElement('script');
    s.async = true;
    s.src = src;
    document.head.appendChild(s);
  }

  function loadTags() {
    if (loaded) return;
    loaded = true;
    var gIds = [CONFIG.googleAdsId, CONFIG.ga4Id].filter(Boolean);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    if (gIds.length) {
      window.gtag('js', new Date());
      gIds.forEach(function (id) { window.gtag('config', id); });
      addScript('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(gIds[0]));
      window.__wdGtag = true;
    }
    if (CONFIG.metaPixelId) {
      /* Standard Meta Pixel loader, run only after consent. */
      (function (f, b, e, v, n, t, s) {
        if (f.fbq) return;
        n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
        if (!f._fbq) f._fbq = n;
        n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
        t = b.createElement(e); t.async = true; t.src = v;
        s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
      })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      window.fbq('init', CONFIG.metaPixelId);
      window.fbq('track', 'PageView');
    }
    if (CONFIG.trackerUrl) {
      /* Company-level visit counter. Sends only the page path and the referring site name.
         No cookie, no id, no fingerprint. The server maps the network to a company. */
      try {
        var ref = '';
        try { ref = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) {}
        var body = JSON.stringify({ p: location.pathname.slice(0, 200), r: ref.slice(0, 100) });
        if (navigator.sendBeacon) navigator.sendBeacon(CONFIG.trackerUrl, body);
        else fetch(CONFIG.trackerUrl, { method: 'POST', body: body, keepalive: true, mode: 'no-cors' });
      } catch (e) {}
    }
  }

  var box = null;
  function hide() { if (box && box.parentNode) box.parentNode.removeChild(box); box = null; }

  function choose(c) {
    var before = read();
    write(c);
    hide();
    if (c === 'granted') loadTags();
    else if (before === 'granted') location.reload(); /* drop tags already running */
  }

  function show() {
    if (box) return;
    var css = document.createElement('style');
    css.textContent =
      '#wd-consent{position:fixed;left:12px;right:12px;bottom:12px;z-index:2147483000;max-width:520px;margin:0 auto;' +
      'background:#0f172a;color:#f8fafc;border:1px solid rgba(255,255,255,.18);border-radius:12px;padding:14px 16px;' +
      'font:400 14px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.35)}' +
      '#wd-consent p{margin:0 0 10px;font-size:13px}#wd-consent a{color:#93c5fd;text-decoration:underline}' +
      '#wd-consent .wd-row{display:flex;gap:10px}' +
      '#wd-consent button{flex:1;min-height:44px;border-radius:8px;border:1px solid #f8fafc;background:#f8fafc;color:#0f172a;' +
      'font:600 14px system-ui,-apple-system,Segoe UI,Roboto,sans-serif;cursor:pointer}' +
      '#wd-consent button:focus-visible{outline:3px solid #60a5fa;outline-offset:2px}';
    document.head.appendChild(css);
    box = document.createElement('div');
    box.id = 'wd-consent';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Cookie choices');
    box.innerHTML =
      '<p>We use cookies to count visits and to show our ads to people who have visited ' + CONFIG.brand + '. ' +
      'Nothing loads until you choose. <a href="' + CONFIG.privacyUrl + '">Privacy policy</a></p>' +
      '<div class="wd-row"><button type="button" data-c="denied">Decline</button>' +
      '<button type="button" data-c="granted">Accept</button></div>';
    box.addEventListener('click', function (e) {
      var c = e.target && e.target.getAttribute && e.target.getAttribute('data-c');
      if (c) choose(c);
    });
    document.body.appendChild(box);
  }

  window.WingConsent = {
    reopen: function () { show(); },
    state: function () { return read(); }
  };

  function start() {
    var c = read();
    if (c === 'granted') { loadTags(); return; }
    if (c === 'denied') return;
    /* Jack 12-23: never ask in the first 10 seconds on the site. The clock starts at the first
       page of the visit and carries over from page to page (sessionStorage, this tab only). */
    var WAIT = 10000, KEY_T = 'wd_first_seen', first = Date.now();
    try {
      var saved = parseInt(sessionStorage.getItem(KEY_T), 10);
      if (saved > 0 && saved <= first) first = saved; else sessionStorage.setItem(KEY_T, String(first));
    } catch (e) {}
    setTimeout(function () { if (!read()) show(); }, Math.max(1500, WAIT - (Date.now() - first)));
  }
  start();
})();
