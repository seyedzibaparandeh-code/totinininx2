(function () {
  'use strict';

  var DATA = { categories: [], birds: [], products: [] };
  var hasAdminOv = false;
  var cat = 'all';
  var bird = 'all';
  var sort = 'newest';
  var q = '';
  var onlySale = false;
  var onlyStock = false;
  var maxPrice = 3000000;
  var FAV_KEY = 'tooti-fav-shop';

  var catsEl = document.getElementById('shCats');
  var birdEl = document.getElementById('shBird');
  var sortEl = document.getElementById('shSort');
  var saleEl = document.getElementById('shSale');
  var stockEl = document.getElementById('shStock');
  var searchEl = document.getElementById('shSearch');
  var priceEl = document.getElementById('shPrice');
  var priceLabel = document.getElementById('shPriceLabel');
  var resetEl = document.getElementById('shReset');
  var grid = document.getElementById('shGrid');
  var empty = document.getElementById('shEmpty');
  var countEl = document.getElementById('shCount');
  var pagerEl = document.getElementById('shPager');
  var currentPage = 1;
  var ITEMS_PER_PAGE = 15;

  function fa(n) {
    return String(n).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; });
  }
  function money(n) {
    try { return n.toLocaleString('fa-IR') + ' تومان'; } catch (e) { return n + ' تومان'; }
  }
  function toast(msg) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.classList.remove('show'); }, 2200);
  }
  function loadFav() {
    try { return JSON.parse(localStorage.getItem(FAV_KEY) || '[]'); } catch (e) { return []; }
  }
  function saveFav(arr) {
    try { localStorage.setItem(FAV_KEY, JSON.stringify(arr)); } catch (e) {}
  }

  function catLabel(id) {
    var c = DATA.categories.find(function (x) { return x.id === id; });
    return c ? c.label : id;
  }

  function avail(p) {
    if (!p || p.oos) return 0;
    var q = Number(p.qty);
    if (isFinite(q)) return Math.max(0, q);
    return p.stock === false ? 0 : 99;
  }
  function inStock(p) {
    var vs = varsOf(p);
    if (vs.length) return !p.oos && vs.some(function (v) { return v.stock == null || Number(v.stock) > 0; });
    return avail(p) > 0;
  }
  function filtered() {
    var list = DATA.products.filter(function (p) {
      if (p.draft) return false;
      if (cat !== 'all') {
        var pcats = p.cats && p.cats.length ? p.cats : [p.cat];
        if (pcats.indexOf(cat) === -1 && p.cat !== cat) return false;
      }
      if (bird !== 'all' && p.bird !== bird && p.bird !== 'general') return false;
      if (onlySale && !(p.old > p.price)) return false;
      if (onlyStock && !inStock(p)) return false;
      if (!(priceEl && Number(priceEl.value) >= Number(priceEl.max)) && p.price > maxPrice) return false;
      if (q) {
        var hay = (p.name + ' ' + p.desc + ' ' + catLabel(p.cat)).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
    if (sort === 'cheap') list.sort(function (a, b) { return a.price - b.price; });
    else if (sort === 'pricey') list.sort(function (a, b) { return b.price - a.price; });
    else if (sort === 'sale') list.sort(function (a, b) { return (b.old - b.price) - (a.old - a.price); });
    else if (sort === 'newest') {
      var hasTs = list.some(function (p) { return Number(p.created) > 0; });
      if (hasTs) {
        list.sort(function (a, b) { return (Number(b.created) || 0) - (Number(a.created) || 0); });
      } else if (!hasAdminOv) {
        list = list.slice().reverse();
      }
    }
    else list.sort(function (a, b) { return b.reviews - a.reviews; });
    return list;
  }

  var CART_KEY = 'tooti-cart-items';
  var animOn = true;

  function cartItems() {
    try { return JSON.parse(localStorage.getItem(CART_KEY) || '[]') || []; } catch (e) { return []; }
  }
  function persistCart(items) {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
      localStorage.setItem('tooti-cart', String(items.reduce(function (s, it) { return s + it.qty; }, 0)));
    } catch (e) {}
    document.dispatchEvent(new CustomEvent('tooti-cart-changed'));
    var badge = document.getElementById('cartCount');
    if (badge) {
      var n = items.reduce(function (s, it) { return s + it.qty; }, 0);
      badge.textContent = n > 99 ? '+۹۹' : n;
      badge.hidden = n === 0;
    }
  }
  function payloadOf(p, qty) {
    return {
      id: p.id,
      cat: p.cat || '',
      type: 'محصول',
      name: p.name,
      price: p.price,
      old: p.old || 0,
      save: Math.max(0, (p.old || 0) - p.price),
      img: p.img,
      qty: qty
    };
  }
  function qtyOf(name) {
    var it = cartItems().find(function (x) { return x.name === name; });
    return it ? it.qty : 0;
  }
  function setQty(p, qty) {
    if (!p || (!inStock(p) && qty > 0)) return;
    if (qty > avail(p)) qty = avail(p);
    var item = payloadOf(p, qty);
    if (typeof window.tootiCartSetQty === 'function') window.tootiCartSetQty(item);
    else {
      persistCart(syncLocal(item));
      var wrap = document.getElementById('cartWrap');
      if (wrap) {
        wrap.classList.remove('is-closed');
        wrap.classList.add('is-open');
        setTimeout(function () {
          if (wrap && !wrap.matches(':hover')) wrap.classList.remove('is-open');
        }, 3000);
      }
    }
    animOn = false;
    paint();
    animOn = true;
    refreshModal();
  }
  function syncLocal(item) {
    var items = cartItems();
    var i = -1;
    items.forEach(function (it, idx) { if (it.name === item.name) i = idx; });
    if (item.qty <= 0) {
      if (i !== -1) items.splice(i, 1);
    } else if (i !== -1) {
      items[i] = Object.assign({}, items[i], item);
    } else items.push(item);
    return items;
  }
  function addCart(p) {
    if (!p || !inStock(p)) return;
    if (qtyOf(p.name) >= avail(p)) return;
    var item = payloadOf(p, qtyOf(p.name) + 1);
    if (typeof window.tootiCartAdd === 'function') window.tootiCartAdd(item);
    else {
      persistCart(syncLocal(item));
      toast('✓ «' + p.name + '» به سبد اضافه شد');
      var wrap = document.getElementById('cartWrap');
      if (wrap) {
        wrap.classList.remove('is-closed');
        wrap.classList.add('is-open');
        setTimeout(function () {
          if (wrap && !wrap.matches(':hover')) wrap.classList.remove('is-open');
        }, 3000);
      }
    }
    animOn = false;
    paint();
    animOn = true;
    refreshModal();
  }

  function varsOf(p) {
    return (p && Array.isArray(p.variants)) ? p.variants.filter(function (v) { return v && Number(v.price) > 0; }) : [];
  }
  function varRange(p) {
    var vs = varsOf(p);
    if (!vs.length) return null;
    var ps = vs.map(function (v) { return Number(v.price) || 0; });
    return { min: Math.min.apply(null, ps), max: Math.max.apply(null, ps) };
  }
  function faMoneyNum(n) {
    try { return Number(n || 0).toLocaleString('fa-IR'); } catch (e) { return fa(n || 0); }
  }

  function card(p, index) {
    var off = !inStock(p);
    var vs = varsOf(p);
    var rng = varRange(p);
    var sale = !vs.length && p.old > p.price;
    var delay = animOn ? ((index % 12) * 0.04) : 0;
    var inCart = qtyOf(p.name);
    var badge = off ? '<span class="sh-badge out">ناموجود</span>'
      : (sale
          ? '<span class="sh-badge sale">' + fa(Math.round((p.old - p.price) / p.old * 100)) + '٪<span class="sh-off-word"> تخفیف</span></span>'
          : (p.badge ? '<span class="sh-badge">' + p.badge + '</span>' : ''));
    var priceHtml = rng
      ? (rng.min !== rng.max
          ? ('<strong class="sh-range">از ' + faMoneyNum(rng.min) + ' - ' + faMoneyNum(rng.max) + ' تومان</strong>')
          : ('<strong>' + money(rng.min) + '</strong>'))
      : ('<strong>' + money(p.price) + '</strong>' + (sale ? '<del>' + money(p.old) + '</del>' : ''));
    var action = off
      ? '<div class="sh-actions"><button type="button" class="sh-add" disabled>ناموجود</button></div>'
      : (vs.length
          ? '<div class="sh-actions"><button type="button" class="sh-add sh-choose" data-choose="' + p.id + '">انتخاب گزینه‌ها</button></div>'
          : '<div class="sh-actions">' +
              (inCart
                ? '<div class="sh-qty" data-id="' + p.id + '">' +
                    '<button type="button" class="sh-minus" aria-label="کم کردن">−</button>' +
                    '<b>' + fa(inCart) + '</b>' +
                    '<button type="button" class="sh-plus" aria-label="زیاد کردن">+</button>' +
                  '</div>'
                : '<button type="button" class="sh-add" data-id="' + p.id + '">افزودن به سبد</button>') +
            '</div>');
    return '<article class="sh-card' + (animOn ? '' : ' no-anim') + '" data-id="' + p.id + '" data-name="' + p.name + '" style="animation-delay:' + delay + 's">' +
      '<div class="thumb">' +
        '<img src="' + p.img + '" alt="' + p.name + '" loading="lazy">' +
        badge +
      '</div>' +
      '<div class="sh-body">' +
        '<span class="sh-cat-label">' + catLabel(p.cat) + '</span>' +
        '<h3>' + p.name + '</h3>' +
        '<div class="sh-price">' + priceHtml + '</div>' +
        action +
      '</div></article>';
  }

  function paint() {
    var list = filtered();
    var totalPages = Math.max(1, Math.ceil(list.length / ITEMS_PER_PAGE));
    if (currentPage > totalPages) currentPage = totalPages;
    var start = (currentPage - 1) * ITEMS_PER_PAGE;
    var pageList = list.slice(start, start + ITEMS_PER_PAGE);
    grid.innerHTML = pageList.map(card).join('');
    empty.hidden = list.length > 0;
    var from = list.length ? start + 1 : 0;
    var to = start + pageList.length;
    countEl.textContent = list.length
      ? 'نمایش ' + fa(from) + ' تا ' + fa(to) + ' از ' + fa(list.length) + ' کالا'
      : 'نمایش ۰ کالا';
    if (priceLabel) priceLabel.textContent = money(maxPrice);
    if (window.tootiPager) {
      window.tootiPager.render(pagerEl, currentPage, totalPages, function (n) {
        currentPage = n;
        paint();
        if (grid) grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }

  function bindGrid() {
    grid.addEventListener('click', function (e) {
      var fav = e.target.closest('[data-fav]');
      if (fav) {
        e.preventDefault();
        var id = fav.getAttribute('data-fav');
        var arr = loadFav();
        if (arr.indexOf(id) !== -1) arr = arr.filter(function (x) { return x !== id; });
        else arr.push(id);
        saveFav(arr);
        paint();
        return;
      }
      var ch = e.target.closest('.sh-choose');
      if (ch) {
        var cp = DATA.products.find(function (x) { return x.id === ch.getAttribute('data-choose'); });
        if (cp) openModal(cp);
        return;
      }
      var add = e.target.closest('.sh-add');
      if (add && !add.disabled) {
        var p = DATA.products.find(function (x) { return x.id === add.getAttribute('data-id'); });
        if (p) addCart(p);
        return;
      }
      var plus = e.target.closest('.sh-plus');
      var minus = e.target.closest('.sh-minus');
      var box = e.target.closest('.sh-qty');
      if ((plus || minus) && box) {
        var prod = DATA.products.find(function (x) { return x.id === box.getAttribute('data-id'); });
        if (!prod) return;
        var n = qtyOf(prod.name);
        if (plus) addCart(prod);
        else setQty(prod, n - 1);
        return;
      }
      if (e.target.closest('.sh-actions')) return;
      var card = e.target.closest('.sh-card');
      if (!card) return;
      var hit = DATA.products.find(function (x) { return x.id === card.getAttribute('data-id'); });
      if (hit) openModal(hit);
    });
  }

  var modal = document.getElementById('pdModal');
  var modalBody = document.getElementById('pdBody');
  var modalClose = document.getElementById('pdClose');
  var openId = '';
  var openVarIdx = 0;

  function activeProdForModal(p) {
    var vs = varsOf(p);
    if (!vs.length) return p;
    var v = vs[openVarIdx] || vs[0];
    var vStock = v.stock != null ? Math.max(0, Number(v.stock) || 0) : avail(p);
    return Object.assign({}, p, {
      id: p.id + ':' + (openVarIdx || 0),
      name: p.name + ' (' + v.label + ')',
      price: Number(v.price) || 0,
      old: 0,
      qty: vStock,
      oos: p.oos || vStock <= 0
    });
  }

  function galleryOf(p) {
    if (p.gallery && p.gallery.length) {
      var g = p.gallery.slice();
      if (p.img && g.indexOf(p.img) === -1) g.unshift(p.img);
      return g;
    }
    var extras = ['assets/images/prod-pellet.jpg', 'assets/images/prod-millet.jpg', 'assets/images/prod-toy.jpg', 'assets/images/prod-vitamin.jpg', 'assets/images/prod-cage.jpg', 'assets/images/prod-waterer.jpg'];
    var list = [p.img];
    extras.forEach(function (src) {
      if (src !== p.img && list.length < 4) list.push(src);
    });
    return list;
  }

  function featsOf(p) {
    var map = {
      food: ['فرمولاسیون متعادل و مناسب تغذیه روزانه', 'بسته‌بندی تازه با تاریخ مصرف مشخص', 'مناسب طوطی‌سانان و پرندگان زینتی', 'ارسال سریع با بسته‌بندی ایمن'],
      med: ['ضمانت اصالت کالا', 'مشاوره رایگان قبل از مصرف', 'تاریخ انقضای معتبر', 'مناسب دوره نقاهت و تقویت'],
      toy: ['جنس ایمن و بدون رنگ سمی', 'کمک به کاهش کسالت و پرکنی', 'قابل شست‌وشو و بادوام', 'غنی‌سازی محیط قفس'],
      gear: ['نصب ساده در خانه', 'جنس مقاوم و قابل شست‌وشو', 'طراحی مناسب تهویه و بهداشت', 'سازگار با قفس استاندارد'],
      bird: ['مشاوره انتخاب نژاد', 'راهنمای هفته‌های اول نگهداری', 'پشتیبانی پس از خرید', 'بررسی سلامت پیش از تحویل'],
      pack: ['صرفه‌جویی نسبت به خرید تکی', 'ترکیب هماهنگ اقلام ضروری', 'مناسب شروع نگهداری', 'ارسال یکجا و سریع']
    };
    if (p.feats && p.feats.length) return p.feats;
    return map[p.cat] || map.medicine || map.med || map.gear;
  }

  function modalAction(p) {
    var eff = activeProdForModal(p);
    var n = qtyOf(eff.name);
    if (avail(eff) <= 0) return '<button type="button" class="sh-add" disabled>ناموجود</button>';
    return '<button type="button" class="sh-add" data-pd-add="' + p.id + '">افزودن به سبد</button>' +
      (n ? '<div class="sh-qty" data-pd-qty="' + p.id + '">' +
        '<button type="button" class="sh-minus" aria-label="کم کردن">−</button>' +
        '<b>' + fa(n) + '</b>' +
        '<button type="button" class="sh-plus" aria-label="زیاد کردن">+</button></div>' : '');
  }

  function checkIco() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>';
  }

  function renderModal(p, imgSrc) {
    if (!modalBody || !p) return;
    var vs = varsOf(p);
    if (openVarIdx >= vs.length) openVarIdx = 0;
    var eff = activeProdForModal(p);
    var sale = !vs.length && p.old > p.price;
    var gals = galleryOf(p);
    var current = imgSrc || p.img;
    var varHtml = vs.length
      ? '<div class="pd-variants"><span class="pd-var-lbl">انتخاب وزن / بسته‌بندی:</span><div class="pd-var-list">' +
          vs.map(function (v, idx) {
            var vOff = v.stock != null && Number(v.stock) <= 0;
            return '<button type="button" class="pd-var-btn' + (idx === openVarIdx ? ' is-on' : '') + (vOff ? ' is-oos' : '') + '" data-pd-var="' + idx + '">' + fa(v.label) + (vOff ? ' (ناموجود)' : '') + '</button>';
          }).join('') +
        '</div></div>'
      : '';
    modalBody.innerHTML =
      '<div class="pd-visual">' +
        '<div class="pd-stage">' +
          '<button type="button" class="pd-nav pd-prev" data-pd-nav="-1" aria-label="عکس قبلی">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="9 18 15 12 9 6"/></svg>' +
          '</button>' +
          '<div class="pd-main-img"><img id="pdMainImg" src="' + current + '" alt="' + p.name + '"></div>' +
          '<button type="button" class="pd-nav pd-next" data-pd-nav="1" aria-label="عکس بعدی">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="15 18 9 12 15 6"/></svg>' +
          '</button>' +
        '</div>' +
        '<div class="pd-thumbs">' + gals.map(function (src) {
          return '<button type="button" class="' + (src === current ? 'is-on' : '') + '" data-src="' + src + '"><img src="' + src + '" alt=""></button>';
        }).join('') + '</div>' +
      '</div>' +
      '<aside class="pd-buy">' +
        '<span class="pd-kicker">' + catLabel(p.cat) + '</span>' +
        '<h2 class="pd-title" id="pdTitle">' + p.name + '</h2>' +
        '<div class="pd-desc-acc">' +
          '<button type="button" class="pd-desc-toggle" aria-expanded="false"><span>مشاهده توضیحات و ویژگی‌ها</span><span class="pd-desc-chev" aria-hidden="true">▾</span></button>' +
          '<div class="pd-desc-body">' +
            '<p class="pd-desc">' + (p.desc || 'این محصول از اقلام منتخب فروشگاه طوطی نی نی است.') +
              ' برای استفاده روزمره در خانه طراحی شده و با معیار کیفیت فروشگاه بررسی می‌شود. بسته‌بندی ایمن و ارسال سریع همراه آن است.</p>' +
            '<ul class="pd-feats">' + featsOf(p).map(function (t) {
              return '<li>' + checkIco() + t + '</li>';
            }).join('') + '</ul>' +
          '</div>' +
        '</div>' +
        varHtml +
        '<div class="pd-sticky-bar">' +
          '<div class="pd-deal">' +
            '<div class="pd-price-col">' +
              (sale ? '<span class="pd-off">' + fa(Math.round((p.old - p.price) / p.old * 100)) + '٪ تخفیف</span>' : '') +
              '<div class="pd-price"><strong>' + money(eff.price) + '</strong>' + (sale ? '<del>' + money(p.old) + '</del>' : '') + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="pd-actions">' + modalAction(p) + '</div>' +
        '</div>' +
      '</aside>';

    modalBody.setAttribute('data-gals', gals.join('|'));
    var descTog = modalBody.querySelector('.pd-desc-toggle');
    if (descTog) {
      descTog.addEventListener('click', function () {
        var acc = descTog.closest('.pd-desc-acc');
        if (!acc) return;
        var open = acc.classList.toggle('is-open');
        descTog.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }
  }

  function showGalSrc(src) {
    var img = document.getElementById('pdMainImg');
    if (!img || !src || img.getAttribute('src') === src) return;
    img.src = src;
    img.classList.remove('pd-swap');
    void img.offsetWidth;
    img.classList.add('pd-swap');
    Array.prototype.forEach.call(modal.querySelectorAll('.pd-thumbs button'), function (b) {
      b.classList.toggle('is-on', b.getAttribute('data-src') === src);
    });
  }
  function stepGal(dir) {
    var gals = (modalBody.getAttribute('data-gals') || '').split('|').filter(Boolean);
    var img = document.getElementById('pdMainImg');
    if (!img || !gals.length) return;
    var i = gals.indexOf(img.getAttribute('src'));
    if (i < 0) i = 0;
    showGalSrc(gals[(i + dir + gals.length) % gals.length]);
  }

  function openModal(p) {
    if (!modal || !p) return;
    openId = p.id;
    openVarIdx = 0;
    renderModal(p);
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    if (window.tnBack) window.tnBack.push('shopProductModal', function () { closeModal(true); });
  }
  function closeModal(fromBack) {
    if (fromBack !== true && window.tnBack) window.tnBack.pop('shopProductModal');
    if (!modal) return;
    modal.hidden = true;
    openId = '';
    document.body.style.overflow = '';
  }
  function refreshModal() {
    if (!openId) return;
    var p = DATA.products.find(function (x) { return x.id === openId; });
    if (!p) return;
    var img = document.getElementById('pdMainImg');
    renderModal(p, img ? img.getAttribute('src') : p.img);
  }

  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modal) {
    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeModal();
      var nav = e.target.closest('[data-pd-nav]');
      if (nav) {
        stepGal(parseInt(nav.getAttribute('data-pd-nav'), 10));
        return;
      }
      var thumb = e.target.closest('.pd-thumbs [data-src]');
      if (thumb) {
        showGalSrc(thumb.getAttribute('data-src'));
        return;
      }
      var vBtn = e.target.closest('[data-pd-var]');
      if (vBtn) {
        openVarIdx = Number(vBtn.getAttribute('data-pd-var')) || 0;
        var vp = DATA.products.find(function (x) { return x.id === openId; });
        var curImg = document.getElementById('pdMainImg');
        if (vp) renderModal(vp, curImg ? curImg.getAttribute('src') : vp.img);
        return;
      }
      var add = e.target.closest('[data-pd-add]');
      if (add) {
        var p = DATA.products.find(function (x) { return x.id === add.getAttribute('data-pd-add'); });
        if (p) {
          var effAdd = activeProdForModal(p);
          if (qtyOf(effAdd.name) > 0) {
            toast('✓ محصول شما به سبد خرید اضافه شد');
          } else {
            addCart(effAdd);
            toast('✓ محصول شما به سبد خرید اضافه شد');
          }
        }
        return;
      }
      var box = e.target.closest('[data-pd-qty]');
      if (box) {
        var prod = DATA.products.find(function (x) { return x.id === box.getAttribute('data-pd-qty'); });
        if (!prod) return;
        var effProd = activeProdForModal(prod);
        if (e.target.closest('.sh-plus')) addCart(effProd);
        else if (e.target.closest('.sh-minus')) setQty(effProd, qtyOf(effProd.name) - 1);
      }
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modal && !modal.hidden) closeModal();
  });

  var CAT_ICONS = {
    all: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    food: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-3.8 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
    med: '<path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/>',
    toy: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    gear: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
    bird: '<path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/><line x1="16" y1="8" x2="2" y2="22"/><line x1="17.5" y1="15" x2="9" y2="15"/>',
    pack: '<polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/>'
  };
  function catIcon(c) {
    if (c && c.icon) {
      return '<span class="cat-ico-box" aria-hidden="true"><span class="cat-ico-mask" style="--ico-url:url(\'' + String(c.icon).replace(/'/g, "\\'") + '\')"></span></span>';
    }
    var id = c && c.id ? c.id : c;
    var d = CAT_ICONS[id] || '<path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/>';
    return '<span class="cat-ico-box" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg></span>';
  }

  function renderChrome() {
    catsEl.innerHTML = DATA.categories.map(function (c) {
      return '<button type="button" class="sh-cat' + (c.id === cat ? ' is-active' : '') + '" data-cat="' + c.id + '">' + catIcon(c) + '<span>' + c.label + '</span></button>';
    }).join('');
    if (birdEl) {
      birdEl.innerHTML = DATA.birds.map(function (b) {
        return '<option value="' + b.id + '"' + (b.id === bird ? ' selected' : '') + '>' + b.label + '</option>';
      }).join('');
    }
  }

  catsEl.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-cat]');
    if (!btn) return;
    cat = btn.getAttribute('data-cat');
    Array.prototype.forEach.call(catsEl.querySelectorAll('.sh-cat'), function (b) {
      b.classList.toggle('is-active', b === btn);
    });
    currentPage = 1;
    paint();
  });
  if (birdEl) birdEl.addEventListener('change', function () { bird = birdEl.value; currentPage = 1; paint(); });
  if (sortEl) sortEl.addEventListener('change', function () { sort = sortEl.value; currentPage = 1; paint(); });
  if (saleEl) saleEl.addEventListener('change', function () { onlySale = saleEl.checked; currentPage = 1; paint(); });
  if (stockEl) stockEl.addEventListener('change', function () { onlyStock = stockEl.checked; currentPage = 1; paint(); });
  if (searchEl) searchEl.addEventListener('input', function () { q = searchEl.value.trim().toLowerCase(); currentPage = 1; paint(); });
  if (priceEl) priceEl.addEventListener('input', function () { maxPrice = parseInt(priceEl.value, 10) || 3000000; currentPage = 1; paint(); });
  if (resetEl) resetEl.addEventListener('click', function () {
    cat = 'all'; bird = 'all'; sort = 'newest'; q = ''; onlySale = false; onlyStock = false; maxPrice = 3000000; currentPage = 1;
    if (searchEl) searchEl.value = '';
    if (sortEl) sortEl.value = 'newest';
    if (saleEl) saleEl.checked = false;
    if (stockEl) stockEl.checked = false;
    if (priceEl) priceEl.value = '3000000';
    if (birdEl) birdEl.value = 'all';
    Array.prototype.forEach.call(catsEl.querySelectorAll('.sh-cat'), function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-cat') === 'all');
    });
    paint();
  });

  var params = new URLSearchParams(location.search);
  if (params.get('cat')) cat = params.get('cat');
  if (params.get('q')) {
    q = params.get('q').toLowerCase();
    searchEl.value = params.get('q');
  }

  bindGrid();
  document.addEventListener('tooti-cart-changed', function () {
    if (!grid || !DATA.products.length) return;
    animOn = false;
    paint();
    animOn = true;
    refreshModal();
  });

  function hexA(hex, a) {
    var h = String(hex || '#000000').replace('#', '');
    if (h.length === 3) h = h.split('').map(function (c) { return c + c; }).join('');
    var n = parseInt(h, 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }
  function applyShopPage(P) {
    if (!P) return;
    if (P.slides && P.slides.length) {
      var root = document.getElementById('shSlider');
      if (root) {
        Array.prototype.slice.call(root.querySelectorAll('.sh-slide')).forEach(function (n) { n.remove(); });
        var html = P.slides.map(function (sl, i) {
          var ov = 'linear-gradient(270deg,' + hexA(sl.o1 || '#07241a', sl.a1 != null ? sl.a1 : 0.9) + ' 0%,' +
            hexA(sl.o2 || '#0c4630', sl.a2 != null ? sl.a2 : 0.58) + ' 48%,' +
            hexA(sl.o3 || '#105a3c', sl.a3 != null ? sl.a3 : 0.12) + ' 100%)';
          var cta = 'linear-gradient(135deg,' + (sl.cta1 || '#3dce7a') + ',' + (sl.cta2 || '#1b7a54') + ')';
          return '<div class="sh-slide' + (i === 0 ? ' is-active' : '') + '" data-i="' + i + '">' +
            '<img src="' + (sl.img || '') + '" alt="">' +
            '<div class="sh-slide-shade" style="background:' + ov + '"></div>' +
            '<div class="sh-slide-copy">' +
            (sl.badge ? '<span class="sh-pill">' + sl.badge + '</span>' : '') +
            '<h1>' + (sl.title || '') + '</h1>' +
            (sl.text ? '<p>' + sl.text + '</p>' : '') +
            (sl.btn ? '<a class="sh-slide-cta" href="' + (sl.href || '#') + '" style="background:' + cta + '">' + sl.btn + '</a>' : '') +
            '</div></div>';
        }).join('');
        var prev = document.getElementById('shPrev');
        if (prev) prev.insertAdjacentHTML('beforebegin', html);
        else root.insertAdjacentHTML('afterbegin', html);
      }
    }
    if (P.categories && P.categories.length) DATA.categories = P.categories;
    var root = document.getElementById('shSlider');
    if (root) {
      if (P.dropShadow === false) root.style.boxShadow = 'none';
      else {
        var col = P.dropColor || '#0f4c3a';
        var al = P.dropAlpha != null ? P.dropAlpha : 0.14;
        root.style.boxShadow = '0 18px 40px ' + hexA(col, al);
      }
    }
  }
  var sliderCtl = { i: 0, timer: null, bound: false };
  function initSlider() {
    var root = document.getElementById('shSlider');
    var dots = document.getElementById('shDots');
    if (!root || !dots) return;
    function slides() { return Array.prototype.slice.call(root.querySelectorAll('.sh-slide')); }
    var list = slides();
    if (!list.length) return;
    sliderCtl.i = 0;
    dots.innerHTML = list.map(function (_, n) {
      return '<button type="button" class="sh-dot-btn' + (n === 0 ? ' is-active' : '') + '" data-i="' + n + '" aria-label="اسلاید ' + (n + 1) + '"></button>';
    }).join('');
    function go(n) {
      var sl = slides();
      if (!sl.length) return;
      sliderCtl.i = (n + sl.length) % sl.length;
      sl.forEach(function (s, k) { s.classList.toggle('is-active', k === sliderCtl.i); });
      Array.prototype.forEach.call(dots.children, function (d, k) {
        d.classList.toggle('is-active', k === sliderCtl.i);
      });
    }
    function loop() {
      clearInterval(sliderCtl.timer);
      sliderCtl.timer = setInterval(function () { go(sliderCtl.i + 1); }, 4800);
    }
    if (!sliderCtl.bound) {
      sliderCtl.bound = true;
      dots.addEventListener('click', function (e) {
        var b = e.target.closest('[data-i]');
        if (!b) return;
        go(parseInt(b.getAttribute('data-i'), 10));
        loop();
      });
      var prev = document.getElementById('shPrev');
      var next = document.getElementById('shNext');
      if (prev) prev.addEventListener('click', function () { go(sliderCtl.i - 1); loop(); });
      if (next) next.addEventListener('click', function () { go(sliderCtl.i + 1); loop(); });
    }
    loop();
  }
  initSlider();

  fetch('data/shop.json', { cache: 'no-store' })
    .then(function (r) { if (!r.ok) throw new Error('shop.json'); return r.json(); })
    .then(function (json) {
      DATA = json;
      try {
        var baseImgById = {};
        var baseImgByName = {};
        (DATA.products || []).forEach(function (bp) {
          if (bp && bp.id) baseImgById[String(bp.id)] = bp.img || '';
          if (bp && bp.name) baseImgByName[bp.name] = bp.img || '';
        });
        var ov = JSON.parse(localStorage.getItem('tooti-admin-shop') || 'null');
        if (ov && ov.products && ov.products.length) {
          hasAdminOv = true;
          DATA.products = ov.products.map(function (op) {
            var fb = baseImgById[String(op.id)] || baseImgByName[op.name] || 'assets/images/prod-pellet.jpg';
            var pic = (op.img && op.img !== 'undefined') ? op.img : ((op.thumb && op.thumb !== 'undefined') ? op.thumb : fb);
            var gals = Array.isArray(op.gallery) ? op.gallery.filter(function (g) { return g && g !== 'undefined'; }) : [];
            if (!gals.length) gals = [pic];
            return Object.assign({}, op, { img: pic, gallery: gals });
          });
          if (ov.categories && ov.categories.length) {
            var baseCats = DATA.categories || [];
            ov.categories.forEach(function (oc) {
              if (!oc || !oc.id) return;
              var ex = baseCats.find(function (bc) { return bc.id === oc.id; });
              if (!ex) baseCats.push(oc);
            });
            DATA.categories = baseCats;
          }
        }
      } catch (e) {}
      var page = null;
      try { page = JSON.parse(localStorage.getItem('tooti-shop-page') || 'null'); } catch (e2) { page = null; }
      applyShopPage(page);
      initSlider();
      renderChrome();
      paint();
      var pid = params.get('id');
      if (pid) {
        var hit = DATA.products.find(function (x) { return x.id === pid; });
        if (hit) openModal(hit);
      }
    })
    .catch(function () {
      empty.hidden = false;
      empty.querySelector('strong').textContent = 'داده فروشگاه لود نشد';
      empty.querySelector('p').textContent = 'با Live Server باز کن تا shop.json خوانده شود.';
    });
})();
