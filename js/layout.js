/* فراخوانی هدر و فوتر از header.html و footer.html + صفحه لودینگ هوشمند و حالت به‌روزرسانی */
(function () {
  'use strict';

  (function ensureResponsiveCss() {
    if (!document.head) return;
    ['css/responsive-tablet.css', 'css/responsive-mobile.css'].forEach(function (href) {
      if (!document.querySelector('link[href^="' + href + '"]')) {
        var lnk = document.createElement('link');
        lnk.rel = 'stylesheet';
        lnk.href = href + '?v=20261218ai';
        document.head.appendChild(lnk);
      }
    });
  })();

  var loaderEl = null;
  var graceTimer = null;
  var pageFinished = false;
  var loaderCfg = { enabled: true, title: 'طوطی نی نی', subtitle: 'در حال اتصال و بارگذاری، لطفاً کمی صبر کنید...', durationMs: 300, pages: {}, maintText: 'این صفحه در حال ویرایش و به‌روزرسانی است؛ به زودی با امکانات جدید برمی‌گردیم!' };
  try {
    var rawL = JSON.parse(localStorage.getItem('tooti-loader') || 'null');
    if (rawL && typeof rawL === 'object') loaderCfg = Object.assign(loaderCfg, rawL);
  } catch (e) {}
  var curPage = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  var isPageMaint = !!(loaderCfg.pages && loaderCfg.pages[curPage]);

  var parrotSvg = '<svg viewBox="0 0 64 64" width="60" height="60" aria-hidden="true">' +
    '<defs><linearGradient id="lgMaintBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3E8B63"/><stop offset="1" stop-color="#1B4332"/></linearGradient></defs>' +
    '<circle cx="32" cy="32" r="30" fill="url(#lgMaintBg)"/>' +
    '<ellipse cx="32" cy="57" rx="13" ry="7" fill="#143627"/>' +
    '<path d="M22 17 L25 7 L28 15 Z" fill="#F6C453"/>' +
    '<path d="M28 15 L32 4 L36 15 Z" fill="#F6C453"/>' +
    '<path d="M36 15 L39 7 L42 17 Z" fill="#F6C453"/>' +
    '<circle cx="32" cy="34" r="19" fill="#F5F0E1"/>' +
    '<circle cx="22" cy="38" r="5.5" fill="#E8823C"/>' +
    '<circle cx="42" cy="38" r="5.5" fill="#E8823C"/>' +
    '<circle cx="22" cy="36" r="2.7" fill="#2C2118"/>' +
    '<circle cx="42" cy="36" r="2.7" fill="#2C2118"/>' +
    '<circle cx="23" cy="35" r="1" fill="#fff"/>' +
    '<circle cx="43" cy="35" r="1" fill="#fff"/>' +
    '<path d="M28 43 Q32 40 36 43 Q32 51 28 43 Z" fill="#9A9386"/>' +
  '</svg>';

  function mountMaint() {
    if (loaderEl || !document.body) return;
    var wrap = document.createElement('div');
    wrap.className = 'tooti-loader-overlay is-maint';
    wrap.id = 'tootiLoaderOverlay';
    var card = document.createElement('div');
    card.className = 'tooti-maint-card';
    var pWrap = document.createElement('div');
    pWrap.className = 'tooti-maint-parrot';
    pWrap.innerHTML = parrotSvg;
    var badge = document.createElement('span');
    badge.className = 'tooti-maint-badge';
    badge.innerHTML = '<span class="tooti-maint-dot"></span> در حال به‌روزرسانی و ارتقا';
    var h = document.createElement('h2');
    h.className = 'tooti-maint-title';
    h.textContent = loaderCfg.title || 'طوطی نی نی';
    var p = document.createElement('p');
    p.className = 'tooti-maint-sub';
    p.textContent = loaderCfg.maintText || 'این صفحه در حال ویرایش و به‌روزرسانی است؛ به زودی با امکانات جدید برمی‌گردیم!';
    var bar = document.createElement('div');
    bar.className = 'tooti-maint-bar';
    bar.innerHTML = '<i></i>';
    card.appendChild(pWrap);
    card.appendChild(badge);
    card.appendChild(h);
    card.appendChild(p);
    card.appendChild(bar);
    if (curPage !== 'index.html') {
      var homeLink = document.createElement('a');
      homeLink.href = 'index.html';
      homeLink.className = 'tooti-maint-btn';
      homeLink.textContent = 'بازگشت به صفحه اصلی';
      card.appendChild(homeLink);
    }
    wrap.appendChild(card);
    document.body.appendChild(wrap);
    loaderEl = wrap;
  }

  function mountSlowLoader() {
    if (loaderEl || pageFinished || loaderCfg.enabled === false || !document.body) return;
    var wrap = document.createElement('div');
    wrap.className = 'tooti-loader-overlay';
    wrap.id = 'tootiLoaderOverlay';
    var spin = document.createElement('div');
    spin.className = 'tooti-loader-spin';
    var h = document.createElement('h2');
    h.className = 'tooti-loader-title';
    h.textContent = loaderCfg.title || 'طوطی نی نی';
    var p = document.createElement('p');
    p.className = 'tooti-loader-sub';
    p.textContent = loaderCfg.subtitle || 'در حال اتصال و بارگذاری، لطفاً کمی صبر کنید...';
    wrap.appendChild(spin);
    wrap.appendChild(h);
    wrap.appendChild(p);
    document.body.appendChild(wrap);
    loaderEl = wrap;
  }

  function mountLoader() {
    if (isPageMaint) {
      mountMaint();
      return;
    }
    if (loaderCfg.enabled === false || graceTimer) return;
    var delay = Math.max(150, Math.min(2000, Number(loaderCfg.durationMs) || 300));
    graceTimer = setTimeout(mountSlowLoader, delay);
  }

  function hideLoader() {
    if (isPageMaint) return;
    pageFinished = true;
    if (graceTimer) { clearTimeout(graceTimer); graceTimer = null; }
    if (!loaderEl) return;
    loaderEl.classList.add('is-hide');
    setTimeout(function () {
      if (loaderEl && loaderEl.parentNode) loaderEl.parentNode.removeChild(loaderEl);
      loaderEl = null;
    }, 320);
  }

  async function put(id, file) {
    var slot = document.getElementById(id);
    if (!slot) return;
    var res = await fetch(file, { cache: 'no-store' });
    if (!res.ok) throw new Error(file);
    var html = await res.text();
    var doc = new DOMParser().parseFromString(html, 'text/html');
    Array.prototype.forEach.call(doc.body.querySelectorAll('script'), function (s) {
      s.remove();
    });
    slot.outerHTML = doc.body.innerHTML;
  }

  async function load() {
    mountLoader();
    if (!document.getElementById('site-header') && !document.getElementById('site-footer') && !document.getElementById('site-chat')) {
      document.dispatchEvent(new Event('layout:ready'));
      hideLoader();
      return;
    }
    try {
      await Promise.all([
        put('site-header', 'header.html'),
        put('site-footer', 'footer.html'),
        put('site-chat', 'chat.html')
      ]);
    } catch (e) {
      console.error('هدر/فوتر/چت لود نشد. با Live Server باز کن.', e);
    }
    document.dispatchEvent(new Event('layout:ready'));
    hideLoader();
  }

  (function initBackStack() {
    if (window.tnBack) return;
    var stack = [];
    var seq = 0;
    var ignorePop = 0;

    function syncBodyCls() {
      if (document.body) document.body.classList.toggle('tn-overlay-open', stack.length > 0);
    }

    function push(id, closeFn) {
      if (!id || typeof closeFn !== 'function') return;
      for (var i = stack.length - 1; i >= 0; i--) {
        if (stack[i].id === id) return;
      }
      seq += 1;
      stack.push({ id: id, seq: seq, close: closeFn });
      syncBodyCls();
      try {
        history.pushState({ __tnBack: seq, id: id }, '', location.href);
      } catch (e) {}
    }

    function pop(id) {
      var idx = -1;
      for (var i = stack.length - 1; i >= 0; i--) {
        if (stack[i].id === id) { idx = i; break; }
      }
      if (idx === -1) return;
      var isTop = (idx === stack.length - 1);
      stack.splice(idx, 1);
      syncBodyCls();
      if (isTop && history.state && history.state.__tnBack) {
        ignorePop += 1;
        try {
          history.back();
        } catch (e) {
          ignorePop = Math.max(0, ignorePop - 1);
        }
      }
    }

    window.addEventListener('popstate', function () {
      if (ignorePop > 0) {
        ignorePop -= 1;
        return;
      }
      if (!stack.length) return;
      var top = stack.pop();
      syncBodyCls();
      if (top && typeof top.close === 'function') {
        try { top.close(true); } catch (e) {}
      }
    });

    window.tnBack = {
      push: push,
      pop: pop,
      has: function (id) {
        return stack.some(function (x) { return x.id === id; });
      }
    };
  })();

  (function applySiteBrandMeta() {
    try {
      var hf = JSON.parse(localStorage.getItem('tooti-hf') || 'null');
      var H = hf && hf.header;
      if (!H) return;
      var sName = String(H.siteTitle || H.brandName || '').trim();
      if (sName && document.title) {
        if (document.title.indexOf('طوطی نی نی') !== -1) {
          document.title = document.title.replace(/طوطی نی نی/g, sName);
        } else if (document.title.indexOf('طوطی نی‌نی') !== -1) {
          document.title = document.title.replace(/طوطی نی‌نی/g, sName);
        }
      }
      if (H.faviconImg && document.head) {
        var iconEl = document.querySelector('link[rel="icon"], link[rel="shortcut icon"]');
        if (!iconEl) {
          iconEl = document.createElement('link');
          iconEl.rel = 'icon';
          document.head.appendChild(iconEl);
        }
        iconEl.href = H.faviconImg;
      }
    } catch (e) {}
  })();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', load);
  } else {
    load();
  }
})();
