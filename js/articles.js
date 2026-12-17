(function () {
  'use strict';

  var SPECIES_BREEDS = { all: ['همه نژادها'] };
  var TOPICS = ['همه موضوعات'];
  var ITEMS = [];

  var kind = 'all';
  var selectedBirdType = 'all';
  var selectedBreed = 'all';
  var selectedTopic = 'همه موضوعات';
  var q = '';
  var sortBy = 'newest';
  
  var currentPage = 1;
  var ITEMS_PER_PAGE = 9;

  var grid = document.getElementById('hubGrid');
  var empty = document.getElementById('hubEmpty');
  var topicChips = document.getElementById('hubTopicChips');
  var search = document.getElementById('hubSearch');
  var btnSearch = document.getElementById('btnSearch');
  var sortSelect = document.getElementById('hubSort');
  var birdTypeSelect = document.getElementById('birdTypeSelect');
  var birdBreedSelect = document.getElementById('birdBreedSelect');
  var paginationEl = document.getElementById('hubPagination');
  var featuredListEl = document.getElementById('hubFeaturedList');
  var popularListEl = document.getElementById('hubPopularList');
  var LEARN_P = null;

  function fa(n) {
    return String(n).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; });
  }

  function hrefOf(it) {
    if (it.kind === 'mini') return 'mini-course-detail.html?id=' + encodeURIComponent(it.slug);
    return 'article.html?slug=' + it.slug;
  }

  function loadSavedSlugs() {
    try {
      var raw = JSON.parse(localStorage.getItem('tooti-saved-arts') || '[]');
      return Array.isArray(raw) ? raw : [];
    } catch (e) {
      return [];
    }
  }

  function updateBreedOptions() {
    var breeds = SPECIES_BREEDS[selectedBirdType] || ['همه نژادها'];
    birdBreedSelect.innerHTML = breeds.map(function (b) {
      var val = (b === 'همه نژادها' || b === 'مرغ و خروس') ? 'all' : b;
      return '<option value="' + val + '">' + b + '</option>';
    }).join('');
    selectedBreed = 'all';
  }

  function setIco(el, val) {
    if (!el || val == null || val === '') return;
    if (String(val).indexOf('data:') === 0 || /\.(svg|webp|png|jpe?g)(\?|$)/i.test(val)) {
      el.innerHTML = '<img src="' + val + '" alt="" style="width:20px;height:20px;object-fit:contain">';
    } else el.textContent = val;
  }
  function applyLearnPage(P) {
    LEARN_P = P || null;
    if (!P) return;
    var h = P.hero || {};
    var kick = document.querySelector('.hub-kicker-badge span:last-child');
    if (kick && h.kicker) kick.textContent = h.kicker;
    var title = document.querySelector('.hub-hero-title');
    if (title && (h.title || h.accent)) {
      title.innerHTML = (h.title || '') + ' <span class="gradient-text">' + (h.accent || '') + '</span>';
    }
    var sub = document.querySelector('.hub-hero-sub');
    if (sub && h.sub) sub.textContent = h.sub;
    if (search && h.searchPh) search.setAttribute('placeholder', h.searchPh);
    var bt = document.querySelector('.badge-top .badge-text strong');
    var bts = document.querySelector('.badge-top .badge-text small');
    var bb = document.querySelector('.badge-bottom span:last-child');
    if (bt && h.badgeTop) bt.textContent = h.badgeTop;
    if (bts && h.badgeTopSub) bts.textContent = h.badgeTopSub;
    if (bb && h.badgeBottom) bb.textContent = h.badgeBottom;
    if (P.topics && P.topics.length) TOPICS = P.topics;
    var ft = document.getElementById('hubFeatTitle');
    var fi = document.getElementById('hubFeatIco');
    var pt = document.getElementById('hubPopTitle');
    var pi = document.getElementById('hubPopIco');
    if (ft && P.featured && P.featured.title) ft.textContent = P.featured.title;
    if (P.featured) setIco(fi, P.featured.icon);
    if (pt && P.popular && P.popular.title) pt.textContent = P.popular.title;
    if (P.popular) setIco(pi, P.popular.icon);
    var track = document.getElementById('hubBannerTrack');
    if (track && P.banners && P.banners.length) {
      track.innerHTML = P.banners.map(function (b, i) {
        return '<div class="hub-banner-slide' + (i === 0 ? ' is-on' : '') + '"><img src="' + (b.img || '') + '" alt=""></div>';
      }).join('');
    }
    initHubBanner();
  }
  var hubBannerTimer = null;
  function initHubBanner() {
    var track = document.getElementById('hubBannerTrack');
    if (!track) return;
    var slides = track.querySelectorAll('.hub-banner-slide');
    if (hubBannerTimer) { clearInterval(hubBannerTimer); hubBannerTimer = null; }
    var i = 0;
    function show(n) {
      if (!slides.length) return;
      slides[i].classList.remove('is-on');
      i = (n + slides.length) % slides.length;
      slides[i].classList.add('is-on');
    }
    function tick() { show(i + 1); }
    function restart() {
      if (hubBannerTimer) clearInterval(hubBannerTimer);
      var sec = LEARN_P && LEARN_P.hero && LEARN_P.hero.bannerSec != null ? Number(LEARN_P.hero.bannerSec) : 4.8;
      if (!isFinite(sec) || sec < 1) sec = 4.8;
      if (sec > 30) sec = 30;
      hubBannerTimer = slides.length > 1 ? setInterval(tick, Math.round(sec * 1000)) : null;
    }
    var prev = document.getElementById('hubBanPrev');
    var next = document.getElementById('hubBanNext');
    if (prev) prev.onclick = function () { show(i - 1); restart(); };
    if (next) next.onclick = function () { show(i + 1); restart(); };
    if (slides.length < 2) return;
    restart();
  }

  var TOPIC_ICONS = {};
  function topicIcon(t) {
    if (TOPIC_ICONS[t]) {
      return '<span class="cat-ico-box" aria-hidden="true"><span class="cat-ico-mask" style="--ico-url:url(\'' + String(TOPIC_ICONS[t]).replace(/'/g, "\\'") + '\')"></span></span>';
    }
    var d = '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>';
    if (t.indexOf('همه') !== -1) d = '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>';
    else if (t.indexOf('غذا') !== -1 || t.indexOf('تغذیه') !== -1) d = '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-3.8 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>';
    else if (t.indexOf('دارو') !== -1 || t.indexOf('درمان') !== -1) d = '<path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/>';
    else if (t.indexOf('بهداشت') !== -1 || t.indexOf('قفس') !== -1) d = '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>';
    else if (t.indexOf('پر') !== -1 || t.indexOf('لک') !== -1) d = '<path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/><line x1="16" y1="8" x2="2" y2="22"/><line x1="17.5" y1="15" x2="9" y2="15"/>';
    else if (t.indexOf('رفتار') !== -1 || t.indexOf('تربیت') !== -1) d = '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>';
    else if (t.indexOf('خرید') !== -1) d = '<path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>';
    return '<span class="cat-ico-box" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg></span>';
  }

  function renderTopicChips() {
    topicChips.innerHTML = TOPICS.map(function (t) {
      return '<button type="button" class="hub-chip' + (t === selectedTopic ? ' is-on' : '') + '" data-topic="' + t + '">' + topicIcon(t) + '<span>' + t + '</span></button>';
    }).join('');

    Array.prototype.forEach.call(topicChips.querySelectorAll('.hub-chip'), function (btn) {
      btn.addEventListener('click', function () {
        selectedTopic = btn.getAttribute('data-topic');
        currentPage = 1;
        paint();
      });
    });
  }

  function getProcessedItems() {
    var result = ITEMS.filter(function (it) {
      if (kind !== 'all' && it.kind !== kind) return false;
      if (selectedBirdType !== 'all' && it.birdType !== selectedBirdType) return false;
      if (selectedBreed !== 'all') {
        var brs = it.breeds && it.breeds.length ? it.breeds : (it.breed ? [it.breed] : []);
        if (brs.indexOf(selectedBreed) === -1) return false;
      }
      if (selectedTopic !== 'همه موضوعات') {
        var cats = it.cats && it.cats.length ? it.cats : (it.topic ? [it.topic] : []);
        if (cats.indexOf(selectedTopic) === -1) return false;
      }
      if (q) {
        var query = q.toLowerCase();
        var matchTitle = it.title.toLowerCase().indexOf(query) !== -1;
        var matchTopic = it.topic.toLowerCase().indexOf(query) !== -1;
        var matchBreed = it.breed.toLowerCase().indexOf(query) !== -1;
        if (!matchTitle && !matchTopic && !matchBreed) return false;
      }
      return true;
    });

    if (sortBy === 'saved') {
      var saved = loadSavedSlugs();
      result = result.filter(function (it) { return saved.indexOf(it.slug) !== -1; });
    }

    if (sortBy === 'oldest') {
      result.sort(function (a, b) { return a.timestamp - b.timestamp; });
    } else if (sortBy === 'popular') {
      result.sort(function (a, b) { return b.views - a.views; });
    } else {
      result.sort(function (a, b) { return b.timestamp - a.timestamp; });
    }

    return result;
  }

  function card(it, index) {
    var isMini = it.kind === 'mini';
    var badge = isMini ? '<span class="hub-badge mini">مینی‌دوره</span>' : '<span class="hub-badge">مقاله</span>';
    var goText = isMini ? 'مشاهده مینی‌دوره' : 'مطالعه مقاله';
    var delay = (index % ITEMS_PER_PAGE) * 0.04;

    return '<a class="hub-card" href="' + hrefOf(it) + '" style="animation-delay: ' + delay + 's">' +
      '<div class="thumb">' +
        '<img src="' + it.img + '" alt="' + it.title + '" loading="lazy">' +
        badge +
      '</div>' +
      '<div class="body">' +
        '<div class="card-meta-top">' +
          '<span class="category-tag">' + it.topic + '</span>' +
          (it.date ? '<span class="publish-date"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>' + it.date + '</span>' : '') +
        '</div>' +
        '<h3 class="card-title">' + it.title + '</h3>' +
        '<div class="card-footer">' +
          '<span class="card-link-text">' + goText + '</span>' +
          '<svg class="arrow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="15 18 9 12 15 6"/></svg>' +
        '</div>' +
      '</div>' +
    '</a>';
  }

  function sidebarItem(it) {
    return '<a class="sidebar-item" href="' + hrefOf(it) + '">' +
      '<div class="side-thumb"><img src="' + it.img + '" alt="' + it.title + '"></div>' +
      '<div class="side-info">' +
        '<span class="side-tag">' + it.topic + '</span>' +
        '<h4>' + it.title + '</h4>' +
        '<span class="side-date">' + it.date + '</span>' +
      '</div>' +
    '</a>';
  }

  function resolveSideItems(custom, fallback) {
    if (!custom || !custom.length) return fallback;
    return custom.map(function (row) {
      var hit = ITEMS.find(function (it) {
        return String(it.slug) === String(row.slug) || String(it.id) === String(row.id) || String(it.id) === String(row.slug);
      });
      return hit || {
        kind: row.kind || 'article',
        slug: row.slug,
        title: row.title,
        img: row.img,
        topic: row.topic || '',
        date: row.date || ''
      };
    });
  }
  function renderSidebars() {
    var autoFeat = ITEMS.filter(function (i) { return i.featured; }).slice(0, 4);
    var autoPop = ITEMS.slice().sort(function (a, b) { return b.views - a.views; }).slice(0, 4);
    var featured = resolveSideItems(LEARN_P && LEARN_P.featured && LEARN_P.featured.items, autoFeat);
    var popular = resolveSideItems(LEARN_P && LEARN_P.popular && LEARN_P.popular.items, autoPop);
    if (featuredListEl) featuredListEl.innerHTML = featured.map(sidebarItem).join('');
    if (popularListEl) popularListEl.innerHTML = popular.map(sidebarItem).join('');
  }

  function renderPagination(totalItems) {
    var totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);
    if (!window.tootiPager) return;
    window.tootiPager.render(paginationEl, currentPage, totalPages, function (n) {
      currentPage = n;
      paint();
      var bar = document.querySelector('.hub-filter-bar');
      if (bar) bar.scrollIntoView({ behavior: 'smooth' });
    });
  }

  function paint() {
    renderTopicChips();
    var allItems = getProcessedItems();

    var start = (currentPage - 1) * ITEMS_PER_PAGE;
    var end = start + ITEMS_PER_PAGE;
    var currentList = allItems.slice(start, end);

    grid.innerHTML = currentList.map(card).join('');
    empty.hidden = allItems.length > 0;

    renderPagination(allItems.length);
    renderSidebars();
  }

  var hubMobKind = document.getElementById('hubMobKind');
  function setKind(next, scroll) {
    kind = next || 'all';
    if (hubMobKind) hubMobKind.value = kind;
    Array.prototype.forEach.call(document.querySelectorAll('.hub-tab'), function (t) {
      var on = t.getAttribute('data-kind') === kind;
      t.classList.toggle('is-on', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    currentPage = 1;
    if (scroll) {
      var bar = document.querySelector('.hub-filter-bar');
      if (bar) bar.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
  Array.prototype.forEach.call(document.querySelectorAll('.hub-tab'), function (tab) {
    tab.addEventListener('click', function () {
      setKind(tab.getAttribute('data-kind'), false);
      paint();
    });
  });
  if (hubMobKind) {
    hubMobKind.addEventListener('change', function () {
      setKind(hubMobKind.value, false);
      paint();
    });
  }

  /* Custom sleek pill dropdowns on Mobile & Tablet (<= 1024px) */
  var customDropdownRefreshers = [];
  (function initMobilePillDropdowns() {
    var wraps = document.querySelectorAll('.hub-dropdowns-group .custom-select');
    if (!wraps.length) return;

    function closeAll(except) {
      Array.prototype.forEach.call(wraps, function (w) {
        if (w !== except) w.classList.remove('is-dd-open');
      });
    }

    Array.prototype.forEach.call(wraps, function (wrap) {
      var sel = wrap.querySelector('select');
      if (!sel) return;

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'hub-dd-btn';
      btn.setAttribute('aria-haspopup', 'listbox');
      btn.setAttribute('aria-expanded', 'false');
      btn.innerHTML = '<span class="hub-dd-lbl"></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>';

      var menu = document.createElement('div');
      menu.className = 'hub-dd-menu';
      menu.setAttribute('role', 'listbox');

      wrap.appendChild(btn);
      wrap.appendChild(menu);

      function syncMenu() {
        var opts = Array.prototype.slice.call(sel.options || []);
        var curOpt = opts[sel.selectedIndex] || opts[0];
        var lblEl = btn.querySelector('.hub-dd-lbl');
        if (lblEl) lblEl.textContent = curOpt ? curOpt.textContent : '';
        menu.innerHTML = '';
        opts.forEach(function (opt) {
          var item = document.createElement('button');
          item.type = 'button';
          item.className = 'hub-dd-opt' + (opt.value === sel.value ? ' is-selected' : '');
          item.setAttribute('role', 'option');
          item.textContent = opt.textContent;
          item.addEventListener('click', function (e) {
            e.stopPropagation();
            sel.value = opt.value;
            sel.dispatchEvent(new Event('change', { bubbles: true }));
            syncMenu();
            wrap.classList.remove('is-dd-open');
            btn.setAttribute('aria-expanded', 'false');
          });
          menu.appendChild(item);
        });
      }

      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var willOpen = !wrap.classList.contains('is-dd-open');
        closeAll(wrap);
        wrap.classList.toggle('is-dd-open', willOpen);
        btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      });

      sel.addEventListener('change', syncMenu);
      customDropdownRefreshers.push(syncMenu);
      syncMenu();
    });

    document.addEventListener('click', function () {
      closeAll(null);
      Array.prototype.forEach.call(wraps, function (w) {
        var b = w.querySelector('.hub-dd-btn');
        if (b) b.setAttribute('aria-expanded', 'false');
      });
    });
  })();

  function refreshCustomDropdowns() {
    customDropdownRefreshers.forEach(function (fn) { try { fn(); } catch (e) {} });
  }

  birdTypeSelect.addEventListener('change', function () {
    selectedBirdType = birdTypeSelect.value;
    var grp = birdTypeSelect.closest('.hub-dropdowns-group');
    if (grp) grp.classList.toggle('is-has-bird', selectedBirdType !== 'all');
    updateBreedOptions();
    refreshCustomDropdowns();
    refreshCustomDropdowns();
    currentPage = 1;
    paint();
  });

  birdBreedSelect.addEventListener('change', function () {
    selectedBreed = birdBreedSelect.value;
    currentPage = 1;
    paint();
  });

  sortSelect.addEventListener('change', function () {
    sortBy = sortSelect.value;
    currentPage = 1;
    paint();
  });

  if (search) {
    search.addEventListener('input', function () {
      q = search.value.trim();
      currentPage = 1;
      paint();
    });
  }
  if (btnSearch) {
    btnSearch.addEventListener('click', function () {
      q = search.value.trim();
      currentPage = 1;
      paint();
    });
  }

  Promise.all([
    fetch('data/articles.json', { cache: 'no-store' }).then(function (r) { return r.json(); }),
    fetch('data/mini-courses.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).catch(function () { return { courses: [] }; })
  ]).then(function (pair) {
    var art = pair[0] || {};
    var mini = pair[1] || {};
    SPECIES_BREEDS = art.breeds || SPECIES_BREEDS;
    TOPICS = art.topics || TOPICS;
    var arts = (art.articles || []).map(function (a) {
      return {
        id: a.id,
        kind: 'article',
        slug: a.slug,
        title: a.title,
        birdType: a.birdType || 'all',
        breed: a.breed || '',
        topic: a.topic || a.cat || '',
        date: a.date,
        timestamp: a.timestamp || 0,
        views: a.views || 0,
        featured: !!a.featured,
        img: a.img
      };
    });
    try {
      var savedA = JSON.parse(localStorage.getItem('tooti-admin-articles') || '[]') || [];
      savedA.forEach(function (sc) {
        var found = arts.filter(function (x) { return String(x.id) === String(sc.id) || x.slug === sc.slug; })[0];
        var mapped = {
          id: sc.id,
          kind: 'article',
          slug: sc.slug,
          title: sc.title,
          topic: (sc.cats && sc.cats[0]) || sc.cat || sc.topic || '',
          cats: sc.cats || (sc.cat ? [sc.cat] : []),
          birdType: sc.birdType || 'all',
          breed: sc.breed || '',
          breeds: sc.breeds || [],
          date: sc.date,
          timestamp: sc.created ? Math.floor(sc.created / 1000) : 0,
          views: sc.views || 0,
          img: sc.cardImg || sc.img || sc.thumb
        };
        if (found) Object.assign(found, mapped);
        else arts.push(mapped);
      });
    } catch (e) {}
    var minis = (mini.courses || []).map(function (c, i) {
      return {
        id: 'm' + (c.id || i),
        kind: 'mini',
        slug: c.id,
        title: c.name,
        birdType: c.cat || 'all',
        breed: '',
        topic: 'مینی‌دوره رایگان',
        date: '',
        timestamp: 0,
        views: c.students || 0,
        featured: i < 2,
        img: c.img
      };
    });
    ITEMS = arts.concat(minis);
    var page = null;
    try { page = JSON.parse(localStorage.getItem('tooti-articles-page') || 'null'); } catch (e) { page = null; }
    applyLearnPage(page);
    if (page && Array.isArray(page.topics) && page.topics.length) TOPICS = page.topics;
    if (page && page.topicIcons && typeof page.topicIcons === 'object') TOPIC_ICONS = page.topicIcons;
    if (page && Array.isArray(page.birds) && page.birds.length) {
      SPECIES_BREEDS = {};
      if (birdTypeSelect) {
        birdTypeSelect.innerHTML = page.birds.map(function (b) {
          SPECIES_BREEDS[b.id] = b.breeds || ['همه نژادها'];
          var lbl = (b.id === 'all' && window.innerWidth <= 1024) ? 'دسته‌بندی' : b.label;
          return '<option value="' + b.id + '">' + lbl + '</option>';
        }).join('');
      } else {
        page.birds.forEach(function (b) { SPECIES_BREEDS[b.id] = b.breeds || ['همه نژادها']; });
      }
    }
    if (!page) initHubBanner();
    updateBreedOptions();
    refreshCustomDropdowns();
    try {
      var k = (new URLSearchParams(location.search).get('kind') || '').toLowerCase();
      if (k === 'mini' || k === 'article' || k === 'all') setKind(k, k !== 'all');
    } catch (e) {}
    paint();
  }).catch(function () {
    if (empty) empty.hidden = false;
  });
})();