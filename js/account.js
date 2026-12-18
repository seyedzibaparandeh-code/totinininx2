(function () {
  'use strict';

  var panel = document.getElementById('acPanel');
  var pagerEl = document.getElementById('acPager');
  if (!panel) return;
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var USERS_KEY = 'tooti-users';
  var SESSION_KEY = 'tooti-session';
  var PER = 9;
  var view = 'courses';
  var page = 1;
  var sort = 'newest';
  var savedLayout = 'grid';
  var orderTab = 'current';
  var openOrderId = '';
  var undo = null;
  var DEMO = { courses: [], orders: [] };
  var session = null;
  var user = null;

  function fa(n) {
    return String(n).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; });
  }
  function money(n) {
    try { return Number(n || 0).toLocaleString('en-US') + ' تومان'; }
    catch (e) { return n + ' تومان'; }
  }
  function toast(msg) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.classList.remove('show'); }, 2600);
  }
  function loadJSON(key, fallback) {
    try {
      var v = JSON.parse(localStorage.getItem(key) || '');
      return v || fallback;
    } catch (e) { return fallback; }
  }
  function saveJSON(key, v) {
    try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {}
  }
  function users() { return loadJSON(USERS_KEY, {}); }
  function saveUsers(u) { saveJSON(USERS_KEY, u); }

  function getSession() {
    return loadJSON(SESSION_KEY, null);
  }

  function ico(d) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">' + d + '</svg>';
  }

  function restartAnim() {
    panel.classList.remove('is-on');
    void panel.offsetWidth;
    panel.classList.add('is-on');
  }

  function setView(v, extra) {
    view = v;
    page = 1;
    if (v !== 'order') openOrderId = '';
    if (extra) openOrderId = extra;
    Array.prototype.forEach.call(document.querySelectorAll('.ac-nav-btn[data-view]'), function (b) {
      b.classList.toggle('is-on', b.getAttribute('data-view') === (v === 'order' ? 'orders' : v));
    });
    var h = v === 'order' ? 'order-' + extra : v;
    if (location.hash.replace('#', '') !== h) history.replaceState(null, '', '#' + h);
    paint();
  }

  function isCourseItem(it) {
    if (!it) return false;
    if (it.kind === 'course' || it.type === 'دوره' || it.type === 'course') return true;
    if (it.kind === 'product' || it.type === 'محصول') return false;
    if (it.href && String(it.href).indexOf('course-detail.html') !== -1) return true;
    return (DEMO.courses || []).some(function (c) {
      return (it.id != null && String(c.id) === String(it.id)) || (c.name && c.name === it.name);
    });
  }

  function coursesList() {
    var lib = loadJSON('tooti-library', []);
    var map = {};
    DEMO.courses.forEach(function (c) { map[c.id] = Object.assign({}, c); });
    var rec = (session && users()[session.phone]) || {};
    (rec.courses || []).forEach(function (c) {
      map[c.id] = {
        id: c.id,
        name: c.title || c.name,
        img: c.img,
        price: 0,
        old: 0,
        free: !c.license,
        license: c.license || '',
        watchUrl: 'course-detail.html?id=' + encodeURIComponent(c.id),
        at: c.at || 0
      };
    });
    var liveOrders = loadJSON('tooti-orders', []);
    var myPhone = (user && user.phone) || (session && session.phone) || '';
    var myEmail = (user && user.email) || (session && session.email) || '';
    if (Array.isArray(liveOrders) && (myPhone || myEmail)) {
      liveOrders.forEach(function (o) {
        if (!o || o.status === 'cancel') return;
        var mine = (myPhone && (o.phone === myPhone || o.user === myPhone)) ||
          (myEmail && (o.email === myEmail || o.user === myEmail));
        if (!mine) return;
        (o.items || []).forEach(function (it) {
          if (!isCourseItem(it)) return;
          var cid = it.id || it.name;
          var prev = map[cid];
          map[cid] = {
            id: cid,
            name: it.name || (prev && prev.name) || 'دوره آموزشی',
            img: it.img || (prev && prev.img) || 'assets/images/hero.jpg',
            price: Number(it.price) || 0,
            old: Number(it.old) || 0,
            free: !(it.license || (prev && prev.license)),
            license: it.license || (prev && prev.license) || '',
            watchUrl: 'course-detail.html?id=' + encodeURIComponent(cid),
            at: o.at || (prev && prev.at) || 0
          };
        });
      });
    }
    lib.forEach(function (c) {
      if (!map[c.id]) {
        map[c.id] = {
          id: c.id,
          name: c.name,
          img: c.img,
          price: 0,
          old: 0,
          free: true,
          watchUrl: (c.kind === 'mini' ? 'mini-course-detail.html?id=' : 'course-detail.html?id=') + encodeURIComponent(c.id),
          at: c.at || 0
        };
      }
    });
    var list = Object.keys(map).map(function (k) { return map[k]; });
    if (sort === 'free') list = list.filter(function (c) { return c.free; });
    if (sort === 'cheap') list.sort(function (a, b) { return a.price - b.price; });
    else if (sort === 'pricey') list.sort(function (a, b) { return b.price - a.price; });
    else list.sort(function (a, b) { return (b.at || 0) - (a.at || 0); });
    return list;
  }

  function savedList() {
    var slugs = loadJSON('tooti-saved-arts', []);
    var base = window.__tootiArts || [];
    var extra = loadJSON('tooti-admin-articles', []);
    var arts = base.slice();
    if (Array.isArray(extra)) {
      extra.forEach(function (ea) {
        if (ea && ea.slug && !arts.some(function (a) { return a.slug === ea.slug; })) arts.push(ea);
      });
    }
    var list = slugs.map(function (s) {
      return arts.filter(function (a) { return a.slug === s; })[0];
    }).filter(Boolean);
    if (sort === 'oldest') list = list.slice().reverse();
    return list;
  }

  function statusFa(s) {
    var map = {
      review: 'در صف بررسی',
      confirmed: 'تایید سفارش',
      preparing: 'در حال آماده سازی',
      shipped: 'ارسال شده',
      current: 'در صف بررسی',
      done: 'تحویل شده',
      cancel: 'لغو شده'
    };
    return map[s] || s || 'در صف بررسی';
  }
  function statusGroup(s) {
    if (s === 'done') return 'done';
    if (s === 'cancel') return 'cancel';
    return 'current';
  }
  function ensureDemoOrders() {
    try {
      if (localStorage.getItem('tooti-orders-demo-v2')) return;
      var existing = loadJSON('tooti-orders', []);
      if (!Array.isArray(existing)) existing = [];
      var demo = [
        {
          id: 'ORD-2052', status: 'review', adminRead: false, at: Date.now() - 300000,
          name: 'سید کاربر', phone: '09123456789', email: 'seyed@zibaparandeh.com', user: '09123456789',
          province: 'تهران', city: 'تهران', street: 'بلوار کشاورز، خیابان فلسطین، پلاک ۱۲، واحد ۴', postal: '1415511111',
          payWay: 'کارت به کارت', total: 1380000,
          items: [
            { id: 'talk', name: 'آموزش سخن‌گویی طوطی', kind: 'course', qty: 1, price: 890000, img: 'assets/images/cat-parrots.jpg', license: '' },
            { id: 1, name: 'غذای کامل طوطی (پلت)', kind: 'product', qty: 2, price: 185000, img: 'assets/images/prod-pellet.jpg' },
            { id: 7, name: 'اسباب‌بازی چوبی جویدنی', kind: 'product', qty: 1, price: 120000, img: 'assets/images/prod-toy.jpg' }
          ]
        },
        {
          id: 'ORD-2051', status: 'review', adminRead: false, at: Date.now() - 900000,
          name: 'سید کاربر', phone: '09123456789', email: 'seyed@zibaparandeh.com', user: '09123456789',
          payWay: 'پرداخت آنلاین', total: 890000,
          items: [
            { id: 'tooti-home', name: 'دوره جامع مسترکلاس طوطی‌سانان', kind: 'course', qty: 1, price: 890000, img: 'assets/images/hero.jpg', license: 'LIC-TOOTI-8942' }
          ]
        },
        {
          id: 'ORD-2053', status: 'preparing', adminRead: false, at: Date.now() - 3600000,
          name: 'سید کاربر', phone: '09123456789', email: 'seyed@zibaparandeh.com', user: '09123456789',
          province: 'تهران', city: 'تهران', street: 'خیابان ولیعصر، بالاتر از پارک ساعی، پلاک ۴۲', postal: '1415563111',
          payWay: 'پرداخت آنلاین', total: 335000,
          items: [
            { id: 2, name: 'ارزن مخصوص عروس هلندی', kind: 'product', qty: 2, price: 95000, img: 'assets/images/prod-millet.jpg' },
            { id: 4, name: 'مولتی‌ویتامین پرندگان', kind: 'product', qty: 1, price: 145000, img: 'assets/images/prod-vitamin.jpg' }
          ]
        },
        {
          id: 'ORD-2054', status: 'shipped', adminRead: true, ship: 'تیپاکس', trackCode: '248910004512', shipDate: '۱۴۰۵/۰۹/۲۲',
          at: Date.now() - 86400000,
          name: 'سید کاربر', phone: '09123456789', email: 'seyed@zibaparandeh.com', user: '09123456789',
          province: 'البرز', city: 'کرج', street: 'عظیمیه، بلوار شریعتی، کوچه نسترن، پلاک ۸', postal: '3155612345',
          payWay: 'پرداخت آنلاین', total: 98000,
          items: [
            { id: 5, name: 'شربت کلسیم و ویتامین D', kind: 'product', qty: 1, price: 98000, img: 'assets/images/prod-vitamin.jpg' }
          ]
        }
      ];
      var ids = {};
      existing.forEach(function (x) { if (x && x.id) ids[String(x.id)] = true; });
      saveJSON('tooti-orders', demo.filter(function (d) { return !ids[String(d.id)]; }).concat(existing));
      localStorage.setItem('tooti-orders-demo-v2', '1');
    } catch (e) {}
  }

  function allUserOrders() {
    ensureDemoOrders();
    var live = loadJSON('tooti-orders', []);
    var myPhone = (user && user.phone) || (session && session.phone) || '';
    var myEmail = (user && user.email) || (session && session.email) || '';
    var mine = (Array.isArray(live) ? live : []).filter(function (o) {
      if (!myPhone && !myEmail) return false;
      return (myPhone && (o.phone === myPhone || o.user === myPhone)) ||
        (myEmail && (o.email === myEmail || o.user === myEmail));
    }).map(function (o) {
      var allItems = o.items || [];
      var items = allItems.filter(function (it) {
        return !isCourseItem(it);
      }).map(function (it) {
        return {
          id: it.id,
          name: it.name || 'محصول',
          qty: it.qty || 1,
          price: Number(it.price) || 0,
          old: Number(it.old) || Number(it.price) || 0,
          img: it.img || 'assets/images/hero.jpg',
          href: 'shop.html'
        };
      });
      if (!items.length) return null;
      var sum = items.reduce(function (acc, it) { return acc + it.price * it.qty; }, 0);
      var isMixed = items.length < allItems.length;
      var total = isMixed ? sum : ((o.total != null ? Number(o.total) : sum) + (Number(o.walletUsed) || 0));
      var addr = [o.province, o.city, o.street].filter(Boolean).join('، ');
      return {
        id: String(o.id),
        status: o.status || 'review',
        statusText: statusFa(o.status || 'review'),
        date: o.at ? new Date(o.at).toLocaleDateString('fa-IR') : '—',
        total: total,
        track: o.trackCode || o.track || '—',
        shipDate: o.shipDate || '',
        receiver: o.name || (user && ((user.first || '') + ' ' + (user.last || '')).trim()) || 'کاربر',
        phone: o.phone || myPhone || '—',
        address: addr || '—',
        pay: o.payWay || 'پرداخت آنلاین',
        shipCost: Number(o.shipCost) || 0,
        shipLabel: o.ship || o.shipLabel || 'در انتظار ارسال',
        items: items
      };
    }).filter(Boolean);
    var seen = {};
    var out = [];
    mine.forEach(function (o) { seen[o.id] = true; out.push(o); });
    (DEMO.orders || []).forEach(function (o) {
      if (seen[String(o.id)]) return;
      var shopIts = (o.items || []).filter(function (it) { return !isCourseItem(it); });
      if (shopIts.length) out.push(Object.assign({}, o, { items: shopIts }));
    });
    return out;
  }

  function ordersList() {
    return allUserOrders().filter(function (o) {
      if (orderTab === 'all') return true;
      return statusGroup(o.status) === orderTab;
    });
  }

  function counts() {
    var all = allUserOrders();
    return {
      current: all.filter(function (o) { return statusGroup(o.status) === 'current'; }).length,
      done: all.filter(function (o) { return statusGroup(o.status) === 'done'; }).length,
      cancel: all.filter(function (o) { return statusGroup(o.status) === 'cancel'; }).length
    };
  }

  function pageSlice(list) {
    var total = Math.max(1, Math.ceil(list.length / PER));
    if (page > total) page = total;
    var start = (page - 1) * PER;
    return { items: list.slice(start, start + PER), total: total, n: list.length };
  }

  function renderPager(total) {
    if (window.tootiPager) window.tootiPager.render(pagerEl, page, total, function (n) {
      page = n;
      paint();
      panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  function copyText(t) {
    function fallback() {
      var i = document.createElement('textarea');
      i.value = t || '';
      i.setAttribute('readonly', '');
      i.style.position = 'fixed';
      i.style.left = '-9999px';
      document.body.appendChild(i);
      i.select();
      try { document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(i);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(t || '').catch(fallback);
    } else fallback();
    note('لایسنس دوره با موفقیت کپی شد');
  }

  var noteTimer = null;
  function placeNote(el) {
    var bottom = 12;
    var promo = document.getElementById('promoBar');
    var head = document.querySelector('.site-header');
    if (promo && promo.offsetParent !== null) {
      var pr = promo.getBoundingClientRect();
      if (pr.bottom > bottom) bottom = pr.bottom;
    }
    if (head) {
      var hr = head.getBoundingClientRect();
      if (hr.bottom > bottom) bottom = hr.bottom;
    }
    el.style.top = (bottom + 12) + 'px';
  }
  function note(msg, withUndo) {
    var el = document.getElementById('acNote');
    var txt = document.getElementById('acNoteTxt');
    var btn = document.getElementById('acNoteUndo');
    var bar = document.getElementById('acNoteBar');
    if (!el || !txt) { toast(msg); return; }
    txt.textContent = msg;
    el.hidden = false;
    placeNote(el);
    if (btn) btn.hidden = !withUndo;
    if (bar) {
      bar.hidden = !withUndo;
      bar.style.animation = 'none';
      if (withUndo) { void bar.offsetWidth; bar.style.animation = 'acUndoFill 5s linear forwards'; }
    }
    requestAnimationFrame(function () { el.classList.add('is-on'); });
    clearTimeout(noteTimer);
    noteTimer = setTimeout(function () {
      el.classList.remove('is-on');
      setTimeout(function () { el.hidden = true; }, 280);
      if (withUndo) undo = null;
    }, withUndo ? 5000 : 2800);
  }

  function openGuide() {
    var box = document.getElementById('acModal');
    var body = document.getElementById('acModalBody');
    var help = ico('<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2-3 4"/><line x1="12" y1="17" x2="12.01" y2="17"/>');
    var sp = '<span class="ac-sp" aria-hidden="true"><svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="15" fill="#0f4c3a"/><polygon points="13,10 24,16 13,22" fill="#fff"/></svg></span>';
    body.innerHTML = '<h2 id="acModalTitle" class="ac-modal-h">' + help + sp + 'راهنمای فعال‌سازی اسپات‌پلیر</h2>' +
      '<ol class="ac-steps">' +
      '<li><b>۱.</b> از سایت اسپات‌پلیر نرم‌افزار را برای ویندوز یا موبایل دانلود و نصب کنید.</li>' +
      '<li><b>۲.</b> برنامه را باز کنید و وارد حساب اسپات‌پلیر شوید.</li>' +
      '<li><b>۳.</b> کد لایسنس همین کارت را کپی کنید.</li>' +
      '<li><b>۴.</b> در برنامه گزینه فعال‌سازی را بزنید و کد را وارد کنید.</li>' +
      '<li><b>۵.</b> پس از تأیید، دوره در کتابخانه اسپات‌پلیر شما ظاهر می‌شود.</li>' +
      '</ol>';
    box.hidden = false;
    requestAnimationFrame(function () { box.classList.add('is-open'); });
    if (window.tnBack) window.tnBack.push('acModal', function () { closeGuide(true); });
  }

  function renderCourses() {
    var pack = pageSlice(coursesList());
    var keyIcon = '<svg class="ac-key-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" fill-rule="evenodd" d="M7 6a6 6 0 1 0 5.65 8H17v4h4v-4h2v-4H12.65A6 6 0 0 0 7 6Zm0 8a2 2 0 1 1 0-4 2 2 0 0 1 0 4Z"/></svg>';
    var html = '<div class="ac-head"><h1>دوره‌های من <button type="button" class="ac-head-guide" data-guide="1">' + ico('<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2-3 4"/><line x1="12" y1="17" x2="12.01" y2="17"/>') + 'راهنمای فعال‌سازی</button></h1><div class="ac-tools">' +
      '<span class="ac-sort-lab">مرتب‌سازی<span class="ac-sort-extra"> بر اساس</span>:</span>' +
      '<select class="ac-select" id="acSort">' +
      '<option value="newest"' + (sort === 'newest' ? ' selected' : '') + '>جدیدترین</option>' +
      '<option value="pricey"' + (sort === 'pricey' ? ' selected' : '') + '>گران‌ترین</option>' +
      '<option value="cheap"' + (sort === 'cheap' ? ' selected' : '') + '>ارزان‌ترین</option>' +
      '<option value="free"' + (sort === 'free' ? ' selected' : '') + '>رایگان</option>' +
      '</select></div></div><div class="ac-grid">';
    pack.items.forEach(function (c) {
      var watch = c.watchUrl || ((String(c.id).indexOf('mini') === 0 ? 'mini-course-detail.html?id=' : 'course-detail.html?id=') + encodeURIComponent(c.id));
      var info = (String(c.id).indexOf('mini') === 0 ? 'mini-course-detail.html?id=' : 'course-detail.html?id=') + encodeURIComponent(c.id);
      html += '<article class="ac-card">' +
        '<div class="ac-thumb">' +
          (c.free ? '<span class="ac-free">رایگان</span>' : '') +
          '<img src="' + c.img + '" alt="">' +
        '</div>' +
        '<div class="ac-card-body">' +
        '<h3><a href="' + info + '">' + c.name + '</a></h3>' +
        '<div class="ac-price"><b>' + (c.free ? 'رایگان' : money(c.price)) + '</b>' +
        (c.old && c.old > c.price ? '<del>' + money(c.old) + '</del>' : '') + '</div>' +
        (c.free
          ? '<div class="ac-card-foot"><a class="ac-view-btn" href="' + watch + '">مشاهده دوره</a>' +
            '<a class="ac-info" href="' + info + '">توضیحات دوره</a></div>'
          : '<div class="ac-lic">' + keyIcon +
            '<code>' + c.license + '</code><button type="button" data-copy="' + c.license + '">کپی</button></div>') +
        '</div></article>';
    });
    html += '</div>';
    panel.innerHTML = html;
    renderPager(pack.total);
  }

  function renderSaved() {
    var pack = pageSlice(savedList());
    var html = '<div class="ac-head"><h1>ذخیره شده‌ها</h1><div class="ac-tools">' +
      '<select class="ac-select" id="acSort">' +
      '<option value="newest"' + (sort === 'newest' ? ' selected' : '') + '>جدیدترین</option>' +
      '<option value="oldest"' + (sort === 'oldest' ? ' selected' : '') + '>قدیمی‌ترین</option></select>' +
      '<div class="ac-layout-btns">' +
      '<button type="button" class="ac-ico-btn' + (savedLayout === 'grid' ? ' is-on' : '') + '" data-lay="grid" aria-label="نمایش شبکه‌ای">' +
      ico('<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>') + '</button>' +
      '<button type="button" class="ac-ico-btn' + (savedLayout === 'row' ? ' is-on' : '') + '" data-lay="row" aria-label="نمایش ردیفی">' +
      ico('<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>') + '</button>' +
      '</div></div></div>';
    html += savedLayout === 'row' ? '<div class="ac-rows">' : '<div class="ac-grid">';
    var trashIco = ico('<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>');
    if (!pack.n) html += '<p class="ac-empty">مطلب ذخیره‌شده‌ای نیست.</p>';
    pack.items.forEach(function (a) {
      var href = 'article.html?slug=' + a.slug;
      if (savedLayout === 'row') {
        html += '<article class="ac-row ac-card">' +
          '<a class="ac-thumb-link" href="' + href + '"><img src="' + a.img + '" alt=""></a>' +
          '<div><h3><a href="' + href + '">' + a.title + '</a></h3></div>' +
          '<div class="ac-card-foot" style="margin:0">' +
          '<a class="ac-view-btn" href="' + href + '">مشاهده</a>' +
          '<button type="button" class="ac-unsave" data-unsave="' + a.slug + '" aria-label="حذف از ذخیره‌ها" title="حذف">' + trashIco + '</button></div></article>';
      } else {
        html += '<article class="ac-card">' +
          '<a class="ac-thumb-link" href="' + href + '"><img src="' + a.img + '" alt=""></a>' +
          '<div class="ac-card-body"><h3><a href="' + href + '">' + a.title + '</a></h3>' +
          '<div class="ac-card-foot"><a class="ac-view-btn" href="' + href + '">مشاهده</a>' +
          '<button type="button" class="ac-unsave" data-unsave="' + a.slug + '" aria-label="حذف از ذخیره‌ها" title="حذف">' + trashIco + '</button></div>' +
          '</div></article>';
      }
    });
    html += '</div>';
    panel.innerHTML = html;
    renderPager(pack.total);
  }

  function renderOrders() {
    var c = counts();
    var list = ordersList();
    var checkIco = ico('<polyline points="20 6 9 17 4 12" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>');
    var xIco = ico('<line x1="18" y1="6" x2="6" y2="18" stroke-width="3" stroke-linecap="round"/><line x1="6" y1="6" x2="18" y2="18" stroke-width="3" stroke-linecap="round"/>');
    var chev = ico('<polyline points="15 18 9 12 15 6" stroke-linecap="round" stroke-linejoin="round"/>');
    var receipt = ico('<path d="M4 2v20l3-2 3 2 3-2 3 2 3-2 1 .7V2l-1 .7L16 2l-3 2-3-2-3 2z" stroke-linejoin="round"/><line x1="8" y1="9" x2="16" y2="9" stroke-linecap="round"/><line x1="8" y1="13" x2="14" y2="13" stroke-linecap="round"/>');
    function tab(k, t) {
      return '<button type="button" class="ac-tab' + (orderTab === k ? ' is-on' : '') + '" data-otab="' + k + '">' + t + ' <b>' + fa(c[k]) + '</b></button>';
    }
    var html = '<h1 class="ac-otitle">تاریخچه سفارشات</h1><div class="ac-tabs">' +
      tab('current', 'جاری') + tab('done', 'تحویل شده') + tab('cancel', 'لغو شده') + '</div>';
    list.forEach(function (o) {
      html += '<article class="ac-order">' +
        '<div class="ac-order-sec">' +
          '<div class="ac-order-top"><span class="ac-st ' + statusGroup(o.status) + '"><i>' + (o.status === 'cancel' ? xIco : checkIco) + '</i>' + esc(o.statusText) + '</span>' +
          '<button type="button" class="ac-go" data-oid="' + esc(o.id) + '" aria-label="جزئیات">' + chev + '</button></div>' +
          '<div class="ac-order-meta"><strong>' + o.date + '</strong><span class="sep"></span>' +
          '<span><small>کد سفارش</small><strong>' + fa(o.id) + '</strong></span><span class="sep"></span>' +
          '<span><small>مبلغ</small><strong class="ac-amt">' + money(o.total) + '</strong></span></div>' +
        '</div>' +
        '<div class="ac-order-sec"><div class="ac-thumbs">' + o.items.map(function (it) {
          return '<a href="' + it.href + '" title="' + it.name + '"><img src="' + it.img + '" alt="' + it.name + '"></a>';
        }).join('') + '</div></div>' +
        '<div class="ac-order-sec ac-order-foot"><button type="button" class="ac-link" data-oid="' + o.id + '">' + receipt + 'مشاهده جزئیات سفارش</button></div>' +
      '</article>';
    });
    if (!list.length) html += '<p class="ac-empty">سفارشی در این وضعیت نیست.</p>';
    panel.innerHTML = html;
    if (pagerEl) pagerEl.innerHTML = '';
  }

  function renderOrder(id) {
    var o = allUserOrders().filter(function (x) { return String(x.id) === String(id); })[0];
    if (!o) { setView('orders'); return; }
    var html = '<button type="button" class="ac-link" data-back="orders">← بازگشت به سفارش‌ها</button>' +
      '<div class="ac-detail-box"><div class="ac-dl">' +
      '<div><span>کد پیگیری / بارنامه</span><strong dir="ltr">' + esc(o.track || '—') + '</strong></div>' +
      '<div><span>تاریخ ثبت</span><strong>' + esc(o.date) + '</strong></div>' +
      (o.shipDate ? '<div><span>تاریخ ارسال</span><strong>' + esc(o.shipDate) + '</strong></div>' : '') +
      '<div><span>تحویل‌گیرنده</span><strong>' + esc(o.receiver) + '</strong></div>' +
      '<div><span>شماره موبایل</span><strong dir="ltr">' + esc(o.phone) + '</strong></div>' +
      '<div><span>آدرس</span><strong>' + esc(o.address) + '</strong></div>' +
      '<div><span>مبلغ</span><strong class="ac-amt">' + money(o.total) + '</strong></div>' +
      '<div><span>نوع پرداخت</span><strong>' + esc(o.pay) + '</strong></div>' +
      '<div><span>هزینه ارسال</span><strong>' + (o.shipCost ? money(o.shipCost) : 'رایگان') + '</strong></div>' +
      '</div><p class="ac-ship">شرکت ارسال‌کننده: <strong>' + esc(o.shipLabel) + '</strong></p>';
    var pct = o.status === 'done' ? 100 : (o.status === 'cancel' ? 12 : (o.status === 'shipped' ? 82 : (o.status === 'preparing' ? 60 : (o.status === 'confirmed' ? 40 : 25))));
    html += '<div class="ac-progress-wrap"><div class="ac-progress ' + statusGroup(o.status) + '"><i style="width:' + pct + '%"></i></div><small>وضعیت: ' + esc(o.statusText) + '</small></div></div>';
    var sum = 0;
    var save = 0;
    o.items.forEach(function (it) {
      var old = it.old || it.price;
      var off = old > it.price ? Math.round((old - it.price) / old * 100) : 0;
      sum += it.price * it.qty;
      save += Math.max(0, old - it.price) * it.qty;
      html += '<div class="ac-item-big">' +
        '<a class="ac-thumb-wrap" href="' + it.href + '">' +
          (off ? '<span class="ac-off-badge">٪' + fa(off) + '</span>' : '') +
          '<img src="' + it.img + '" alt="' + it.name + '">' +
        '</a>' +
        '<div><h3><a href="' + it.href + '">' + esc(it.name) + '</a></h3><p class="qty">تعداد ' + fa(it.qty) + (it.license ? ' · <span dir="ltr">لایسنس: ' + esc(it.license) + '</span>' : '') + '</p></div>' +
        '<strong class="ac-item-price">' + money(it.price) + '</strong></div>';
    });
    html += '<div class="ac-sum">' +
      '<div class="ac-sum-row"><span>مبلغ کل سفارش</span><b>' + money(sum) + '</b></div>' +
      (save > 0 ? '<div class="ac-sum-row"><span>سود شما</span><b>' + money(save) + '</b></div>' : '') +
      '<div class="ac-sum-row final"><span>مبلغ نهایی سفارش شما</span><b>' + money(o.total) + '</b></div></div>';
    panel.innerHTML = html;
    if (pagerEl) pagerEl.innerHTML = '';
  }

  function renderTickets() {
    panel.innerHTML = '<div class="ac-head"><h1>تیکت پشتیبانی</h1></div>' +
      '<form class="ac-form" id="acTicket">' +
      '<label>موضوع<select class="ac-select" name="topic" required><option value="">انتخاب کنید</option>' +
      '<option>سفارش و ارسال</option><option>دوره‌ها</option><option>مشکل فنی</option><option>مالی و پرداخت</option><option>سایر</option></select></label>' +
      '<label>نام<input class="ac-input" name="name" required value="' + ((user && user.first) || '') + '"></label>' +
      '<label>عنوان<input class="ac-input" name="title" required></label>' +
      '<label>توضیحات<textarea class="ac-area" name="body" required></textarea></label>' +
      '<label>پیوست تصویر<input class="ac-input" type="file" name="file" accept="image/*"></label>' +
      '<button class="ac-save" type="submit">ارسال تیکت</button></form>';
    if (pagerEl) pagerEl.innerHTML = '';
  }

  function renderProfile() {
    user = users()[session.phone] || user || {};
    panel.innerHTML = '<div class="ac-head"><h1>ویرایش اطلاعات حساب</h1></div>' +
      '<form class="ac-form" id="acProfile">' +
      '<label>نام<input class="ac-input" name="first" required value="' + (user.first || '') + '"></label>' +
      '<label>نام خانوادگی<input class="ac-input" name="last" required value="' + (user.last || '') + '"></label>' +
      '<label>شماره همراه<input class="ac-input" name="mobile" value="' + (user.phone || '') + '"></label>' +
      '<label>ایمیل<input class="ac-input" name="email" value="' + (user.email || session.phone || '') + '"></label>' +
      '<h3 style="margin:8px 0 0">تغییر رمز عبور</h3>' +
      '<label>رمز فعلی<input class="ac-input" type="password" name="oldpass" autocomplete="current-password"></label>' +
      '<label>رمز جدید<input class="ac-input" type="password" name="newpass" autocomplete="new-password"></label>' +
      '<label>تکرار رمز جدید<input class="ac-input" type="password" name="newpass2" autocomplete="new-password"></label>' +
      '<button class="ac-save" type="submit">ذخیره</button></form>';
    if (pagerEl) pagerEl.innerHTML = '';
  }

  function renderAddresses() {
    user = users()[session.phone] || user || {};
    var ads = user.addresses || [];
    var html = '<div class="ac-head"><h1>آدرس‌ها</h1></div>';
    var pen = ico('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z"/>');
    var trash = ico('<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/>');
    ads.forEach(function (a, i) {
      html += '<div class="ac-addr">' +
        '<button type="button" class="ac-addr-act edit" data-editaddr="' + i + '">' + pen + '<span>ویرایش</span></button>' +
        '<div><strong>' + a.title + '</strong><p>' + a.line + '</p></div>' +
        '<button type="button" class="ac-addr-act del" data-deladdr="' + i + '">' + trash + '<span>حذف</span></button></div>';
    });
    html += '<form class="ac-form" id="acAddr"><h3 id="acAddrTitle">افزودن آدرس جدید</h3>' +
      '<input type="hidden" name="idx" value="">' +
      '<label>عنوان<input class="ac-input" name="title" placeholder="خانه / محل کار" required></label>' +
      '<label>آدرس کامل<textarea class="ac-area" name="line" required></textarea></label>' +
      '<button class="ac-save" type="submit">ذخیره آدرس</button></form>';
    panel.innerHTML = html;
    if (pagerEl) pagerEl.innerHTML = '';
  }

  function renderWallet() {
    var accPage = {};
    try { accPage = JSON.parse(localStorage.getItem('tooti-account-page') || '{}') || {}; } catch (e) {}
    var who = (session && (session.phone || session.email)) || '';
    var wallets = loadJSON('tooti-wallet', {});
    var bal = Number(wallets[who]) || 0;
    var logs = loadJSON('tooti-wallet-log', []).filter(function (x) { return !x.who || x.who === who; });
    var logHtml = logs.length ? logs.map(function (it) {
      var dt = it.at ? new Date(it.at).toLocaleDateString('fa-IR') : '';
      var amt = Number(it.amount) || 0;
      var amtTxt = amt < 0 ? '−' + money(Math.abs(amt)) : '+' + money(amt);
      var amtCol = amt < 0 ? ' style="color:#b42318"' : '';
      return '<div class="ac-wallet-item"><div><strong>' + esc(it.title || 'شارژ کیف پول') + '</strong><div style="font-size:.78rem;opacity:.7">' + esc(dt) + '</div></div><b' + amtCol + '>' + amtTxt + '</b></div>';
    }).join('') : '<div class="ac-empty"><strong>تراکنشی ثبت نشده است</strong><p>هدایای شارژ کیف پول و تراکنش‌های شما اینجا نمایش داده می‌شوند.</p></div>';
    panel.innerHTML = '<h1 class="ac-otitle">' + esc(accPage.walletTitle || 'کیف پول من') + '</h1>' +
      (accPage.walletDesc ? '<p style="margin:0 0 16px;opacity:.8;font-size:.9rem">' + esc(accPage.walletDesc) + '</p>' : '') +
      '<div class="ac-wallet-hero"><div><small>موجودی قابل استفاده</small><strong>' + money(bal) + '</strong></div>' +
      '<a href="shop.html" class="ac-save" style="background:#fff;color:#0f4c3a;text-decoration:none">خرید از فروشگاه</a></div>' +
      '<form class="ac-form" id="acTopupForm" style="margin:0 0 18px;padding:16px;border-radius:16px;border:1px solid var(--border);background:var(--surface)">' +
        '<h3 style="margin:0 0 10px;font-size:1rem">افزایش موجودی کیف پول</h3>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">' +
          [100000, 250000, 500000, 1000000].map(function (v) {
            return '<button type="button" class="ac-tab" data-topup-preset="' + v + '">' + money(v) + '</button>';
          }).join('') +
        '</div>' +
        '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">' +
          '<input class="ac-input" type="number" id="acTopupAmt" min="1000" step="1000" value="250000" placeholder="مبلغ به تومان" style="flex:1;min-width:180px" required>' +
          '<button class="ac-save" type="submit" id="acTopupBtn">افزایش موجودی و پرداخت</button>' +
        '</div>' +
      '</form>' +
      '<div class="ac-wallet-log">' + logHtml + '</div>';
    if (pagerEl) pagerEl.innerHTML = '';
    var topupForm = document.getElementById('acTopupForm');
    if (topupForm) {
      topupForm.querySelectorAll('[data-topup-preset]').forEach(function (b) {
        b.addEventListener('click', function () {
          var inp = document.getElementById('acTopupAmt');
          if (inp) inp.value = b.getAttribute('data-topup-preset');
        });
      });
      topupForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var inp = document.getElementById('acTopupAmt');
        var amt = Math.floor(Number(inp && inp.value) || 0);
        if (!isFinite(amt) || amt < 1000) {
          toast('حداقل مبلغ افزایش موجودی ۱٬۰۰۰ تومان است');
          return;
        }
        location.href = 'cart.html?topup=' + encodeURIComponent(String(amt));
      });
    }
  }

  function paint() {
    restartAnim();
    if (view === 'courses') renderCourses();
    else if (view === 'saved') renderSaved();
    else if (view === 'orders') renderOrders();
    else if (view === 'order') renderOrder(openOrderId);
    else if (view === 'wallet') renderWallet();
    else if (view === 'tickets') renderTickets();
    else if (view === 'profile') renderProfile();
    else if (view === 'addresses') renderAddresses();
    else if (view === 'notifs') renderNotifs();
  }

  function loadNotifs() {
    var list = [];
    try { list = JSON.parse(localStorage.getItem('tooti-site-notifs') || '[]') || []; } catch (e) { list = []; }
    var who = (session && (session.phone || session.email)) || '';
    return list.filter(function (n) { return !n.to || n.to === who; });
  }
  function saveNotifs(list) {
    try { localStorage.setItem('tooti-site-notifs', JSON.stringify(list)); } catch (e) {}
    if (typeof window.tootiPaintNotifs === 'function') window.tootiPaintNotifs();
    var n = list.filter(function (x) { return !x.read; }).length;
    var faN = fa(n);
    Array.prototype.forEach.call(document.querySelectorAll('.js-notif-count'), function (el) {
      if (n < 1) { el.hidden = true; el.textContent = '0'; }
      else { el.hidden = false; el.textContent = faN; }
    });
  }
  function renderNotifs() {
    var list = loadNotifs();
    var unread = list.filter(function (x) { return !x.read; });
    if (unread.length) {
      list.forEach(function (x) { x.read = true; });
      saveNotifs(list);
    }
    var html = '<div class="ac-head"><h1>اعلان‌های سایت</h1></div>';
    if (!list.length) html += '<p class="ac-empty">اعلانی نیست.</p>';
    else html += '<div class="ac-notifs">' + list.map(function (n) {
      return '<article class="ac-notif' + (n.read ? '' : ' is-new') + '">' +
        '<div class="ac-notif-ico">🔔</div>' +
        '<div><h3>' + n.title + '</h3><p>' + (n.body || '') + '</p>' +
        (n.sub ? '<p class="ac-notif-sub">' + n.sub + '</p>' : '') +
        '<small>' + (n.date || '') + '</small></div></article>';
    }).join('') + '</div>';
    panel.innerHTML = html;
    if (pagerEl) pagerEl.innerHTML = '';
  }

  panel.addEventListener('click', function (e) {
    var row = e.target.closest('.ac-item-big');
    if (row && !e.target.closest('a')) {
      Array.prototype.forEach.call(panel.querySelectorAll('.ac-item-big'), function (r) { r.classList.toggle('is-on', r === row); });
      return;
    }
    var copy = e.target.closest('[data-copy]');
    if (copy) { copyText(copy.getAttribute('data-copy')); return; }
    if (e.target.closest('[data-guide]')) { openGuide(); return; }
    var lay = e.target.closest('[data-lay]');
    if (lay) { savedLayout = lay.getAttribute('data-lay'); paint(); return; }
    var ot = e.target.closest('[data-otab]');
    if (ot) { orderTab = ot.getAttribute('data-otab'); paint(); return; }
    var oid = e.target.closest('[data-oid]');
    if (oid) { setView('order', oid.getAttribute('data-oid')); return; }
    if (e.target.closest('[data-back]')) { setView('orders'); return; }
    var un = e.target.closest('[data-unsave]');
    if (un) {
      e.preventDefault();
      var slug = un.getAttribute('data-unsave');
      var arts = window.__tootiArts || [];
      var item = arts.filter(function (a) { return a.slug === slug; })[0];
      var slugs = loadJSON('tooti-saved-arts', []).filter(function (s) { return s !== slug; });
      saveJSON('tooti-saved-arts', slugs);
      if (undo && undo.timer) clearTimeout(undo.timer);
      undo = { item: item || { slug: slug, title: '', img: '' }, timer: null };
      note('مطلب مورد نظر از ذخیره‌ها پاک شد', true);
      paint();
      return;
    }
    var del = e.target.closest('[data-deladdr]');
    if (del) {
      var all = users();
      var u = all[session.phone] || {};
      u.addresses = (u.addresses || []).filter(function (_, i) { return String(i) !== del.getAttribute('data-deladdr'); });
      all[session.phone] = u;
      saveUsers(all);
      paint();
      return;
    }
    var ed = e.target.closest('[data-editaddr]');
    if (ed) {
      var i = parseInt(ed.getAttribute('data-editaddr'), 10);
      var uu = (users()[session.phone] || {}).addresses || [];
      var form = document.getElementById('acAddr');
      if (form && uu[i]) {
        form.idx.value = String(i);
        form.title.value = uu[i].title;
        form.line.value = uu[i].line;
        var t = document.getElementById('acAddrTitle');
        if (t) t.textContent = 'ویرایش آدرس';
        form.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  });
  panel.addEventListener('change', function (e) {
    if (e.target.id === 'acSort') { sort = e.target.value; page = 1; paint(); }
  });
  panel.addEventListener('submit', function (e) {
    if (e.target.id === 'acTicket') {
      e.preventDefault();
      var fd = new FormData(e.target);
      var tks = loadJSON('tooti-tickets', []);
      if (!Array.isArray(tks)) tks = [];
      tks.unshift({
        id: Date.now(),
        type: 'ticket',
        user: session && (session.phone || session.email) || '',
        phone: session && session.phone || '',
        email: session && session.email || '',
        name: String(fd.get('name') || ''),
        topic: String(fd.get('topic') || ''),
        title: String(fd.get('title') || ''),
        body: String(fd.get('body') || ''),
        at: Date.now()
      });
      saveJSON('tooti-tickets', tks);
      toast('تیکت ثبت شد. به‌زودی پاسخ می‌دهیم.');
      e.target.reset();
    }
    if (e.target.id === 'acProfile') {
      e.preventDefault();
      var fd = new FormData(e.target);
      var all = users();
      var u = all[session.phone] || {};
      u.first = fd.get('first');
      u.last = fd.get('last');
      u.phone = fd.get('mobile');
      u.email = fd.get('email');
      var oldp = String(fd.get('oldpass') || '');
      var np = String(fd.get('newpass') || '');
      var np2 = String(fd.get('newpass2') || '');
      if (np || np2 || oldp) {
        if (oldp !== String(u.pass || '')) { toast('رمز فعلی درست نیست'); return; }
        if (np.length < 6) { toast('رمز جدید حداقل ۶ کاراکتر باشد'); return; }
        if (np !== np2) { toast('تکرار رمز یکسان نیست'); return; }
        u.pass = np;
      }
      all[session.phone] = u;
      saveUsers(all);
      session.name = u.first;
      saveJSON(SESSION_KEY, session);
      var hello = document.getElementById('acHello');
      if (hello) hello.textContent = u.first;
      toast('اطلاعات ذخیره شد');
    }
    if (e.target.id === 'acAddr') {
      e.preventDefault();
      var fd2 = new FormData(e.target);
      var all2 = users();
      var u2 = all2[session.phone] || {};
      u2.addresses = u2.addresses || [];
      var rec = { title: fd2.get('title'), line: fd2.get('line') };
      var ix = fd2.get('idx');
      if (ix !== '' && ix != null && u2.addresses[ix]) u2.addresses[ix] = rec;
      else u2.addresses.push(rec);
      all2[session.phone] = u2;
      saveUsers(all2);
      paint();
      toast('آدرس ذخیره شد');
    }
  });

  document.querySelector('.ac-nav').addEventListener('click', function (e) {
    var b = e.target.closest('[data-view]');
    if (b) setView(b.getAttribute('data-view'));
  });
  document.getElementById('acLogout').addEventListener('click', function () {
    try { localStorage.removeItem(SESSION_KEY); } catch (e) {}
    location.href = 'index.html';
  });
  var modal = document.getElementById('acModal');
  function closeGuide(fromBack) {
    if (fromBack !== true && window.tnBack) window.tnBack.pop('acModal');
    modal.classList.remove('is-open');
    setTimeout(function () { modal.hidden = true; }, 220);
  }
  var noteUndo = document.getElementById('acNoteUndo');
  if (noteUndo) noteUndo.addEventListener('click', function () {
    if (!undo || !undo.item) return;
    var sl = loadJSON('tooti-saved-arts', []);
    if (sl.indexOf(undo.item.slug) === -1) sl.unshift(undo.item.slug);
    saveJSON('tooti-saved-arts', sl);
    undo = null;
    clearTimeout(noteTimer);
    var el = document.getElementById('acNote');
    if (el) { el.classList.remove('is-on'); el.hidden = true; }
    paint();
  });
  document.getElementById('acModalClose').addEventListener('click', closeGuide);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeGuide(); });

  session = getSession();
  if (!session || !session.phone) {
    location.replace('index.html');
    return;
  }
  user = users()[session.phone] || { first: session.name || 'کاربر' };
  if (!loadNotifs().length) {
    saveNotifs([
      { id: 1, title: 'سفارش شما ثبت شد', body: 'در حال بررسی است. وضعیت از طریق همین بخش به‌روزرسانی می‌شود.', date: '۱۴۰۵/۰۵/۳۰', read: false },
      { id: 2, title: 'دوره فعال شد', body: 'دوره جامع پرورش و تکثیر حرفه‌ای طوطی‌سانان به بخش دوره‌های شما اضافه شد.', date: '۱۴۰۵/۰۵/۲۸', read: false }
    ]);
  } else saveNotifs(loadNotifs());
  var hello = document.getElementById('acHello');
  if (hello) hello.textContent = user.first || session.name || 'کاربر';
  (function initAccountPageAndWallet() {
    var accPage = {};
    try { accPage = JSON.parse(localStorage.getItem('tooti-account-page') || '{}') || {}; } catch (e) {}
    var hp = document.getElementById('acHelloPrefix');
    if (hp && accPage.helloPrefix) hp.textContent = accPage.helloPrefix;
    var sideBox = document.getElementById('acWalletSide');
    var sideLbl = document.getElementById('acWalletSideLbl');
    var sideAmt = document.getElementById('acWalletAmt');
    var navBtn = document.getElementById('acWalletNavBtn');
    var tabLbl = document.getElementById('acWalletTabLbl');
    if (sideBox) {
      sideBox.hidden = accPage.showWalletInSidebar === false;
      sideBox.addEventListener('click', function () { setView('wallet'); });
    }
    if (sideLbl) sideLbl.textContent = accPage.walletSideLabel || 'موجودی شما';
    if (navBtn) navBtn.hidden = accPage.showWalletTab === false;
    if (tabLbl && accPage.walletTabLabel) tabLbl.textContent = accPage.walletTabLabel;
    var who = (session && (session.phone || session.email)) || '';
    var wallets = loadJSON('tooti-wallet', {});
    if (wallets[who] == null && Number(accPage.defaultBalance) > 0) {
      wallets[who] = Number(accPage.defaultBalance);
      saveJSON('tooti-wallet', wallets);
    }
    if (sideAmt) {
      try { sideAmt.textContent = Number(wallets[who] || 0).toLocaleString('en-US'); }
      catch (e) { sideAmt.textContent = String(Number(wallets[who]) || 0); }
    }
  })();

  var hash = (location.hash || '#courses').replace('#', '');
  if (hash.indexOf('order-') === 0) { view = 'order'; openOrderId = hash.slice(6); }
  else if (hash) view = hash;

  window.addEventListener('hashchange', function () {
    var h = location.hash.replace('#', '');
    if (h.indexOf('order-') === 0) setView('order', h.slice(6));
    else if (h && h !== view) setView(h);
  });

  Promise.all([
    fetch('data/account-demo.json', { cache: 'no-store' }).then(function (r) { return r.json(); }),
    fetch('data/articles.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).catch(function () { return { articles: [] }; })
  ]).then(function (pair) {
    DEMO = pair[0] || DEMO;
    window.__tootiArts = pair[1].articles || [];
    var saved = loadJSON('tooti-saved-arts', []);
    if (!saved.length && window.__tootiArts.length) {
      saveJSON('tooti-saved-arts', window.__tootiArts.slice(0, 10).map(function (a) { return a.slug; }));
    }
    Array.prototype.forEach.call(document.querySelectorAll('.ac-nav-btn[data-view]'), function (b) {
      b.classList.toggle('is-on', b.getAttribute('data-view') === (view === 'order' ? 'orders' : view));
    });
    paint();
  });
})();
