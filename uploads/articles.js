(function () {
  'use strict';

  var SPECIES_BREEDS = {
    all: ['همه نژادها'],
    parrot: ['همه نژادها', 'گرینچیک', 'ملنگو', 'عروس هلندی', 'کاسکو', 'کاکادو', 'برزیلی'],
    canary: ['همه نژادها', 'قناری رسمی', 'فینچ زبرا', 'گلدین'],
    poultry: ['مرغ و خروس'],
    waterfowl: ['اردک و قو', 'غاز'],
    pheasant: ['قرقاول آمریکایی', 'قرقاول لیدی', 'طاووس']
  };

  var TOPICS = [
    'همه موضوعات',
    'غذا و تغذیه',
    'دارو و درمان',
    'بهداشت و قفس',
    'پرریزی و لک',
    'رفتارشناسی و تربیت',
    'راهنمای خرید'
  ];

  var ITEMS = [
    { id: 1, kind: 'article', slug: 'kharid-tooti', title: 'راهنمای کامل خرید اولین طوطی؛ کدام نژاد مناسب شماست؟', birdType: 'parrot', breed: 'ملنگو', topic: 'راهنمای خرید', date: '۱۴۰۵/۰۵/۱۲', timestamp: 1786524800, views: 3200, featured: true, img: 'assets/images/cat-parrots.jpg' },
    { id: 2, kind: 'article', slug: 'taghzie-eshtebah', title: '۱۰ اشتباه رایج در تغذیه و خوراک روزانه پرندگان خانگی', birdType: 'parrot', breed: 'گرینچیک', topic: 'غذا و تغذیه', date: '۱۴۰۵/۰۵/۰۵', timestamp: 1785920000, views: 4800, featured: true, img: 'assets/images/prod-millet.jpg' },
    { id: 3, kind: 'article', slug: 'ahli-orouse', title: 'چگونه عروس هلندی را کاملاً اهلی و دستی کنیم؟', birdType: 'parrot', breed: 'عروس هلندی', topic: 'رفتارشناسی و تربیت', date: '۱۴۰۵/۰۴/۲۸', timestamp: 1785228800, views: 5600, featured: true, img: 'assets/images/hero.jpg' },
    { id: 4, kind: 'article', slug: 'negahdari-ghargavol', title: 'اصول بهداشت، ضدعفونی و ساخت جایگاه قفس قرقاول در باغ', birdType: 'pheasant', breed: 'قرقاول آمریکایی', topic: 'بهداشت و قفس', date: '۱۴۰۵/۰۴/۲۱', timestamp: 1784624000, views: 1200, featured: false, img: 'assets/images/art-pheasant.jpg' },
    { id: 5, kind: 'article', slug: 'canary-avaz', title: 'علت توقف آوازخوانی قناری در دوران پرریزی (تولک) و راه درمان', birdType: 'canary', breed: 'قناری رسمی', topic: 'پرریزی و لک', date: '۱۴۰۵/۰۴/۱۴', timestamp: 1784019200, views: 2900, featured: false, img: 'assets/images/art-canary.jpg' },
    { id: 6, kind: 'article', slug: 'ghafas-tamiz', title: 'چک‌لیست استریل و نظافت اصولی قفس پرنده برای پیشگیری از بیماری‌ها', birdType: 'canary', breed: 'فینچ زبرا', topic: 'بهداشت و قفس', date: '۱۴۰۵/۰۴/۰۷', timestamp: 1783414400, views: 1800, featured: false, img: 'assets/images/art-cage.jpg' },
    { id: 7, kind: 'mini', slug: 'start-tooti', title: 'مینی‌دوره: تربیت، زبان بدن و رفع گاز گرفتن در کاسکو و کاکادو', birdType: 'parrot', breed: 'کاسکو', topic: 'رفتارشناسی و تربیت', date: '۱۴۰۵/۰۳/۳۰', timestamp: 1782723200, views: 7200, featured: true, img: 'assets/images/hero.jpg' },
    { id: 8, kind: 'mini', slug: 'canary-feed', title: 'مینی‌دوره: ویتامین‌تراپی و داروهای تقویتی تخم‌گذاری قناری', birdType: 'canary', breed: 'قناری رسمی', topic: 'دارو و درمان', date: '۱۴۰۵/۰۳/۲۲', timestamp: 1782032000, views: 3100, featured: false, img: 'assets/images/course-canary.jpg' },
    { id: 9, kind: 'mini', slug: 'cage-hygiene', title: 'مینی‌دوره تصویری: چیدمان صحیح قفس، نشیمنگاه و پارک بازی', birdType: 'parrot', breed: 'برزیلی', topic: 'بهداشت و قفس', date: '۱۴۰۵/۰۳/۱۵', timestamp: 1781427200, views: 2400, featured: false, img: 'assets/images/art-cage.jpg' },
    { id: 10, kind: 'mini', slug: 'orouse-bond', title: 'مینی‌دوره: هفته اول ورود جوجه سرلاکی و جیره غذایی استاندارد', birdType: 'parrot', breed: 'عروس هلندی', topic: 'غذا و تغذیه', date: '۱۴۰۵/۰۳/۰۸', timestamp: 1780822400, views: 6100, featured: false, img: 'assets/images/cat-parrots.jpg' },
    { id: 11, kind: 'mini', slug: 'water-birds', title: 'مینی‌دوره: تغذیه طبیعی و مکمل‌های آبزیان در فصول سرد', birdType: 'waterfowl', breed: 'اردک و قو', topic: 'غذا و تغذیه', date: '۱۴۰۵/۰۳/۰۱', timestamp: 1780217600, views: 950, featured: false, img: 'assets/images/course-duck.jpg' },
    { id: 12, kind: 'mini', slug: 'pheasant-intro', title: 'مینی‌دوره کوتاه: درمان بیماری‌های تنفسی و داروهای قرقاول', birdType: 'pheasant', breed: 'قرقاول لیدی', topic: 'دارو و درمان', date: '۱۴۰۵/۰۲/۲۴', timestamp: 1779612800, views: 1400, featured: false, img: 'assets/images/art-pheasant.jpg' },
    { id: 13, kind: 'article', slug: 'par-rizi-tooti', title: 'راهنمای مراقبت از پرهای طوطی و جلوگیری از پرکنی عصبی', birdType: 'parrot', breed: 'کاسکو', topic: 'پرریزی و لک', date: '۱۴۰۵/۰۲/۱۵', timestamp: 1779008000, views: 4100, featured: true, img: 'assets/images/cat-parrots.jpg' },
    { id: 14, kind: 'article', slug: 'morgh-khoroos-feed', title: 'جیره غذایی اصولی مرغ و خروس‌های زینتی و تخم‌گذار', birdType: 'poultry', breed: 'مرغ و خروس', topic: 'غذا و تغذیه', date: '۱۴۰۵/۰۲/۰۲', timestamp: 1778403200, views: 2200, featured: false, img: 'assets/images/prod-millet.jpg' }
  ];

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

  function fa(n) {
    return String(n).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; });
  }

  function hrefOf(it) {
    return 'article.html?slug=' + it.slug;
  }

  function updateBreedOptions() {
    var breeds = SPECIES_BREEDS[selectedBirdType] || ['همه نژادها'];
    birdBreedSelect.innerHTML = breeds.map(function (b) {
      var val = (b === 'همه نژادها' || b === 'مرغ و خروس') ? 'all' : b;
      return '<option value="' + val + '">' + b + '</option>';
    }).join('');
    selectedBreed = 'all';
  }

  function renderTopicChips() {
    topicChips.innerHTML = TOPICS.map(function (t) {
      return '<button type="button" class="hub-chip' + (t === selectedTopic ? ' is-on' : '') + '" data-topic="' + t + '">' + t + '</button>';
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
      if (selectedBreed !== 'all' && it.breed !== selectedBreed) return false;
      if (selectedTopic !== 'همه موضوعات' && it.topic !== selectedTopic) return false;
      if (q) {
        var query = q.toLowerCase();
        var matchTitle = it.title.toLowerCase().indexOf(query) !== -1;
        var matchTopic = it.topic.toLowerCase().indexOf(query) !== -1;
        var matchBreed = it.breed.toLowerCase().indexOf(query) !== -1;
        if (!matchTitle && !matchTopic && !matchBreed) return false;
      }
      return true;
    });

    if (sortBy === 'newest') {
      result.sort(function (a, b) { return b.timestamp - a.timestamp; });
    } else if (sortBy === 'oldest') {
      result.sort(function (a, b) { return a.timestamp - b.timestamp; });
    } else if (sortBy === 'popular') {
      result.sort(function (a, b) { return b.views - a.views; });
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
          '<span class="publish-date"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>' + it.date + '</span>' +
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

  function renderSidebars() {
    var featured = ITEMS.filter(function(i){ return i.featured; }).slice(0, 4);
    var popular = ITEMS.slice().sort(function(a,b){ return b.views - a.views; }).slice(0, 4);

    if (featuredListEl) featuredListEl.innerHTML = featured.map(sidebarItem).join('');
    if (popularListEl) popularListEl.innerHTML = popular.map(sidebarItem).join('');
  }

  function renderPagination(totalItems) {
    var totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);
    if (totalPages <= 1) {
      paginationEl.innerHTML = '';
      return;
    }

    var html = '';
    for (var i = 1; i <= totalPages; i++) {
      html += '<button type="button" class="page-btn' + (i === currentPage ? ' is-active' : '') + '" data-page="' + i + '">' + fa(i) + '</button>';
    }
    paginationEl.innerHTML = html;

    Array.prototype.forEach.call(paginationEl.querySelectorAll('.page-btn'), function (btn) {
      btn.addEventListener('click', function () {
        currentPage = parseInt(btn.getAttribute('data-page'), 10);
        paint();
        document.querySelector('.hub-filter-bar').scrollIntoView({ behavior: 'smooth' });
      });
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

  Array.prototype.forEach.call(document.querySelectorAll('.hub-tab'), function (tab) {
    tab.addEventListener('click', function () {
      kind = tab.getAttribute('data-kind');
      Array.prototype.forEach.call(document.querySelectorAll('.hub-tab'), function (t) {
        var on = t === tab;
        t.classList.toggle('is-on', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      currentPage = 1;
      paint();
    });
  });

  birdTypeSelect.addEventListener('change', function () {
    selectedBirdType = birdTypeSelect.value;
    updateBreedOptions();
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

  updateBreedOptions();
  paint();
})();