(function () {
  'use strict';

  var DATA = { categories: [], levels: [], courses: [] };
  var cat = 'all';
  var level = 'all';
  var sort = 'popular';
  var q = '';
  var onlySale = false;
  var maxPrice = 2000000;
  var currentPage = 1;
  var PER = 9;

  // المان‌های DOM
  var catsEl = document.getElementById('crCats');
  var levelEl = document.getElementById('crLevel');
  var sortEl = document.getElementById('crSort');
  var saleEl = document.getElementById('crSale');
  var searchEl = document.getElementById('crSearch');
  var priceEl = document.getElementById('crPrice');
  var priceLabel = document.getElementById('crPriceLabel');
  var resetEl = document.getElementById('crReset');
  var grid = document.getElementById('crGrid');
  var empty = document.getElementById('crEmpty');
  var countEl = document.getElementById('crCount');
  var pagerEl = document.getElementById('crPager');
  var heroForm = document.getElementById('crHeroSearch');

  // تبدیل اعداد به فارسی
  function fa(n) {
    return String(n).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; });
  }

  // فرمت تومان
  function money(n) {
    try {
      return Number(n).toLocaleString('fa-IR') + ' تومان';
    } catch (e) {
      return n + ' تومان';
    }
  }

  function catLabel(id) {
    var c = DATA.categories.find(function (x) { return x.id === id; });
    return c ? c.label : id;
  }

  // فیلتر کردن هوشمند
  function getFilteredCourses() {
    var list = DATA.courses.filter(function (c) {
      if (cat !== 'all' && c.cat !== cat) return false;
      if (level !== 'all' && c.level !== level) return false;
      if (onlySale && !(c.old > c.price)) return false;
      if (c.price > maxPrice) return false;
      if (q) {
        var hay = (c.name + ' ' + c.desc + ' ' + c.teacher + ' ' + catLabel(c.cat)).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    // مرتب‌سازی
    if (sort === 'cheap') list.sort(function (a, b) { return a.price - b.price; });
    else if (sort === 'pricey') list.sort(function (a, b) { return b.price - a.price; });
    else if (sort === 'sale') list.sort(function (a, b) { return ((b.old || b.price) - b.price) - ((a.old || a.price) - a.price); });
    else if (sort === 'newest') list = list.slice().reverse();
    else list.sort(function (a, b) { return b.students - a.students; });

    return list;
  }

  // رندر کارت مدرن
  function renderCard(c) {
    var hasSale = c.old && c.old > c.price;
    var discountPercent = hasSale ? Math.round(((c.old - c.price) / c.old) * 100) : 0;
    
    var badgeHTML = '';
    if (c.badge) {
      badgeHTML = '<span class="cr-badge-chip">' + c.badge + '</span>';
    } else if (hasSale) {
      badgeHTML = '<span class="cr-badge-chip sale">' + fa(discountPercent) + '٪ تخفیف</span>';
    }

    var href = 'course-detail.html?id=' + encodeURIComponent(c.id);
    var isFree = !c.price || c.price === 0 || discountPercent === 100;
    var hrsNum = Number(c.hours || 0);
    var durText = hrsNum > 0
      ? (hrsNum < 1 ? (fa(Math.round(hrsNum * 60)) + ' دقیقه') : (fa(hrsNum) + ' ساعت'))
      : '';
    return '<article class="cr-course-card">' +
      '<a class="cr-card-thumb" href="' + href + '">' +
        '<img src="' + c.img + '" alt="' + c.name + '" loading="lazy">' +
        badgeHTML +
      '</a>' +
      '<div class="cr-card-body">' +
        '<h3><a href="' + href + '">' + c.name + '</a></h3>' +
        '<p class="cr-card-sub">' + (c.desc || '') + '</p>' +
        '<div class="cr-meta-row">' +
          '<div class="cr-card-meta">' +
            '<span class="cr-meta-tag">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>' +
              fa(c.sessions) + ' جلسه</span>' +
            (durText ? '<span class="cr-meta-tag cr-meta-time">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>' +
              durText + '</span>' : '') +
            '<span class="cr-meta-tag cr-meta-teacher">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>' +
              'مهندس حسینی</span>' +
          '</div>' +
          '<div class="cr-card-rating">' +
            '<span class="stars">★ ' + fa(c.rating) + '</span>' +
            '<span class="students">(' + fa(c.students) + ' هنرجو)</span>' +
          '</div>' +
        '</div>' +
        '<div class="cr-card-pricing">' +
          (isFree
            ? '<span class="cr-price-now cr-price-free">رایگان</span>' + ((c.old && c.old > 0) ? '<span class="cr-price-old">' + money(c.old) + '</span>' : '')
            : '<span class="cr-price-now">' + money(c.price) + '</span>' + (hasSale ? '<span class="cr-price-old">' + money(c.old) + '</span>' : '')) +
        '</div>' +
        '<div class="cr-card-actions">' +
          '<button type="button" class="btn-card-add" data-id="' + c.id + '">' + (isFree ? 'ثبت‌نام رایگان' : 'ثبت‌نام دوره') + '</button>' +
          '<a class="btn-card-view" href="' + href + '">اطلاعات کامل</a>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function showToast(msg) {
    var toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(function () {
      toast.classList.remove('show');
    }, 3200);
  }

  function paint() {
    var list = getFilteredCourses();
    var totalPages = Math.max(1, Math.ceil(list.length / PER));
    if (currentPage > totalPages) currentPage = totalPages;

    var start = (currentPage - 1) * PER;
    var pageItems = list.slice(start, start + PER);

    grid.innerHTML = pageItems.map(renderCard).join('');
    empty.hidden = list.length > 0;

    var from = list.length ? start + 1 : 0;
    var to = start + pageItems.length;
    countEl.textContent = list.length
      ? 'نمایش ' + fa(from) + ' تا ' + fa(to) + ' از ' + fa(list.length) + ' دوره تخصصی'
      : 'دوره‌ای یافت نشد';

    var listEl = document.getElementById('crCourseIndex');
    var listCount = document.getElementById('crListCount');
    if (listCount) listCount.textContent = '(' + fa(DATA.courses.length) + ' دوره)';
    if (listEl) {
      listEl.innerHTML = DATA.courses.map(function (c) {
        return '<li><a href="course-detail.html?id=' + encodeURIComponent(c.id) + '">' + c.name + '</a></li>';
      }).join('');
    }
    
    var stat = document.getElementById('crStatN');
    if (stat) stat.textContent = fa(DATA.courses.length) + '+';

    if (window.tootiPager && typeof window.tootiPager.render === 'function') {
      window.tootiPager.render(pagerEl, currentPage, totalPages, function (n) {
        currentPage = n;
        paint();
        grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }

  var CAT_ICONS = {
    all: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    parrot: '<path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/><line x1="16" y1="8" x2="2" y2="22"/><line x1="17.5" y1="15" x2="9" y2="15"/>',
    canary: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    pheasant: '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/>',
    water: '<path d="M2 12c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/><path d="M2 17c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/><path d="M12 3l3 4a3 3 0 1 1-6 0l3-4z"/>',
    care: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>'
  };
  function catIcon(c) {
    if (c && c.icon) {
      return '<span class="cat-ico-box" aria-hidden="true"><span class="cat-ico-mask" style="--ico-url:url(\'' + String(c.icon).replace(/'/g, "\\'") + '\')"></span></span>';
    }
    var id = c && c.id ? c.id : c;
    var d = CAT_ICONS[id] || '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>';
    return '<span class="cat-ico-box" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg></span>';
  }

  function renderChrome() {
    // دسته‌بندی‌ها
    catsEl.innerHTML = DATA.categories.map(function (c) {
      return '<button type="button" class="cr-cat-chip' + (c.id === cat ? ' is-active' : '') + '" data-cat="' + c.id + '">' + catIcon(c) + '<span>' + c.label + '</span></button>';
    }).join('');

    // سطح‌ها
    if (levelEl) {
      levelEl.innerHTML = DATA.levels.map(function (l) {
        return '<option value="' + l.id + '"' + (l.id === level ? ' selected' : '') + '>' + l.label + '</option>';
      }).join('');
    }
  }

  // رویداد افزودن و جزئیات
  grid.addEventListener('click', function (e) {
    var addBtn = e.target.closest('.btn-card-add');
    var viewBtn = e.target.closest('.btn-card-view');
    var id = addBtn ? addBtn.getAttribute('data-id') : (viewBtn ? viewBtn.getAttribute('data-id') : '');
    var course = DATA.courses.find(function (x) { return x.id === id; });

    if (addBtn && course) {
      var payload = {
        id: course.id,
        name: course.name,
        price: course.price,
        old: course.old || 0,
        save: Math.max(0, (course.old || 0) - course.price),
        img: course.img,
        kind: 'course',
        qty: 1
      };
      if (typeof window.tootiEnrollOrCart === 'function') window.tootiEnrollOrCart(payload);
      else if (typeof window.tootiCartAdd === 'function') window.tootiCartAdd(payload);
    }

    if (viewBtn && course) {
      showToast(course.desc + ' — مدرس: ' + course.teacher);
    }
  });

  // فیلتر دسته‌ها
  catsEl.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-cat]');
    if (!btn) return;
    cat = btn.getAttribute('data-cat');
    Array.prototype.forEach.call(catsEl.querySelectorAll('.cr-cat-chip'), function (b) {
      b.classList.toggle('is-active', b === btn);
    });
    currentPage = 1;
    paint();
  });

  if (levelEl) levelEl.addEventListener('change', function () { level = levelEl.value; currentPage = 1; paint(); });
  if (sortEl) sortEl.addEventListener('change', function () { sort = sortEl.value; currentPage = 1; paint(); });
  if (saleEl) saleEl.addEventListener('change', function () { onlySale = saleEl.checked; currentPage = 1; paint(); });
  
  var liveEl = document.getElementById('crSearchLive');

  function hideLive() {
    if (!liveEl) return;
    liveEl.hidden = true;
    liveEl.innerHTML = '';
  }

  function renderLive(raw) {
    if (!liveEl) return;
    var query = (raw || '').trim();
    if (!query) { hideLive(); return; }
    var qn = query.toLowerCase();
    var matches = DATA.courses.filter(function (c) {
      var hay = (c.name + ' ' + (c.desc || '') + ' ' + (c.teacher || '') + ' ' + catLabel(c.cat)).toLowerCase();
      return hay.indexOf(qn) !== -1;
    }).slice(0, 6);

    liveEl.hidden = false;
    var html = '<div class="search-results-head"><span>پیش‌نمایش برای <strong>«' + query + '»</strong> — ' + fa(matches.length) + ' مورد</span></div>';
    if (!matches.length) {
      html += '<p class="sr-empty">دوره‌ای با این عبارت پیدا نشد</p>';
    } else {
      html += '<ul class="sr-list">' + matches.map(function (c) {
        return '<li><button type="button" class="sr-item" data-q="' + query.replace(/"/g, '') + '">' +
          '<span class="sr-type">دوره</span><strong>' + c.name + '</strong></button></li>';
      }).join('') + '</ul>';
    }
    liveEl.innerHTML = html;
  }

  function applySearch(term) {
    if (searchEl) searchEl.value = term;
    q = (term || '').trim().toLowerCase();
    currentPage = 1;
    hideLive();
    paint();
    if (grid) grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  if (searchEl) {
    searchEl.addEventListener('input', function () {
      renderLive(searchEl.value);
    });
    searchEl.addEventListener('focus', function () {
      if (searchEl.value.trim()) renderLive(searchEl.value);
    });
  }

  document.addEventListener('click', function (e) {
    var wrap = document.querySelector('.cr-search-wrap');
    if (!wrap || !liveEl || liveEl.hidden) return;
    if (!wrap.contains(e.target)) hideLive();
  });

  if (liveEl) {
    liveEl.addEventListener('click', function (e) {
      var item = e.target.closest('.sr-item');
      if (!item) return;
      e.preventDefault();
      applySearch(searchEl ? searchEl.value : (item.getAttribute('data-q') || ''));
    });
  }

  if (heroForm) {
    heroForm.addEventListener('submit', function (e) {
      e.preventDefault();
      applySearch(searchEl ? searchEl.value : '');
    });
  }

  if (priceEl) {
    priceEl.addEventListener('input', function () {
      maxPrice = parseInt(priceEl.value, 10) || 2000000;
      currentPage = 1;
      paint();
    });
  }

  if (resetEl) {
    resetEl.addEventListener('click', function () {
      cat = 'all'; level = 'all'; sort = 'popular'; q = ''; onlySale = false; maxPrice = 2000000; currentPage = 1;
      if (searchEl) searchEl.value = '';
      hideLive();
      if (sortEl) sortEl.value = 'popular';
      if (saleEl) saleEl.checked = false;
      if (priceEl) priceEl.value = '2000000';
      if (levelEl) levelEl.value = 'all';
      Array.prototype.forEach.call(catsEl.querySelectorAll('.cr-cat-chip'), function (b) {
        b.classList.toggle('is-active', b.getAttribute('data-cat') === 'all');
      });
      paint();
    });
  }

  // راه‌اندازی اسلایدر هیرو
  function initHeroSlider() {
    var slides = document.querySelectorAll('.cr-slide');
    var dotsContainer = document.getElementById('sliderDots');
    var prevBtn = document.getElementById('sliderPrev');
    var nextBtn = document.getElementById('sliderNext');
    if (!slides.length) return;

    var currentSlide = 0;
    var autoPlayTimer;

    // ایجاد دات‌ها
    dotsContainer.innerHTML = '';
    slides.forEach(function (_, i) {
      var d = document.createElement('div');
      d.className = 'cr-dot' + (i === 0 ? ' active' : '');
      d.addEventListener('click', function () { goToSlide(i); });
      dotsContainer.appendChild(d);
    });

    function goToSlide(idx) {
      slides[currentSlide].classList.remove('active');
      dotsContainer.children[currentSlide].classList.remove('active');
      currentSlide = (idx + slides.length) % slides.length;
      slides[currentSlide].classList.add('active');
      dotsContainer.children[currentSlide].classList.add('active');
      resetAutoPlay();
    }

    if (nextBtn) nextBtn.addEventListener('click', function () { goToSlide(currentSlide + 1); });
    if (prevBtn) prevBtn.addEventListener('click', function () { goToSlide(currentSlide - 1); });

    function resetAutoPlay() {
      clearInterval(autoPlayTimer);
      autoPlayTimer = setInterval(function () {
        goToSlide(currentSlide + 1);
      }, 5000);
    }
    resetAutoPlay();
  }

  // دریافت داده‌ها
  function applyCoursePage(P) {
    if (!P) return;
    var h = P.hero || {};
    var badge = document.querySelector('.cr-badge-vip');
    if (badge && h.kicker) {
      var spark = badge.querySelector('.sparkle');
      badge.textContent = '';
      if (spark) badge.appendChild(spark);
      badge.appendChild(document.createTextNode(' ' + h.kicker));
    }
    var titleEl = document.querySelector('.cr-hero-title');
    if (titleEl && (h.title || h.accent)) {
      titleEl.innerHTML = (h.title || '') + ' <br><span class="cr-gradient-text">' + (h.accent || '') + '</span>';
    }
    var descEl = document.querySelector('.cr-hero-desc');
    if (descEl && h.desc) descEl.textContent = h.desc;
    if (searchEl && h.searchPh) searchEl.setAttribute('placeholder', h.searchPh);

    var row = document.querySelector('.cr-stats-row');
    var mode = h.colorMode === 'gradient' ? 'gradient' : 'solid';
    var c1 = h.iconColor || '#6ee7b7';
    var c2 = h.iconColor2 || '#34d399';
    var v1 = h.valueColor || '#34d399';
    var v2 = h.valueColor2 || '#6ee7b7';
    var icoFill = mode === 'gradient' ? ('linear-gradient(135deg, ' + c1 + ', ' + c2 + ')') : c1;
    if (row) {
      row.style.color = c1;
      row.style.setProperty('--cr-ico-fill', icoFill);
      if (mode === 'gradient') {
        row.style.setProperty('--cr-stat-val', 'transparent');
        row.style.setProperty('--cr-stat-val-bg', 'linear-gradient(135deg, ' + v1 + ', ' + v2 + ')');
      } else {
        row.style.setProperty('--cr-stat-val', v1);
        row.style.setProperty('--cr-stat-val-bg', 'none');
      }
    }
    function tintUploaded(imgEl, src) {
      var im = new Image();
      im.onload = function () {
        var w = Math.max(im.naturalWidth || 64, 16);
        var ht = Math.max(im.naturalHeight || 64, 16);
        var cnv = document.createElement('canvas');
        cnv.width = w;
        cnv.height = ht;
        var ctx = cnv.getContext('2d');
        ctx.drawImage(im, 0, 0, w, ht);
        ctx.globalCompositeOperation = 'source-in';
        if (mode === 'gradient') {
          var g = ctx.createLinearGradient(0, 0, w, ht);
          g.addColorStop(0, c1);
          g.addColorStop(1, c2);
          ctx.fillStyle = g;
        } else ctx.fillStyle = c1;
        ctx.fillRect(0, 0, w, ht);
        imgEl.src = cnv.toDataURL('image/png');
      };
      im.onerror = function () { imgEl.src = src; };
      im.src = src;
    }
    function paintSvg(host, src) {
      function finish(xml) {
        var fill = mode === 'gradient' ? 'url(#crIcoG)' : c1;
        var defs = mode === 'gradient'
          ? '<defs><linearGradient id="crIcoG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient></defs>'
          : '';
        xml = xml.replace(/<\?xml[^>]*>/i, '');
        xml = xml.replace(/fill="(?!none)[^"]*"/gi, 'fill="' + fill + '"');
        xml = xml.replace(/stroke="(?!none)[^"]*"/gi, 'stroke="' + fill + '"');
        xml = xml.replace(/<svg\b([^>]*)>/i, function (m, attrs) {
          if (!/\bfill=/i.test(attrs)) attrs += ' fill="' + fill + '"';
          if (!/\bstroke=/i.test(attrs)) attrs += ' stroke="' + fill + '"';
          return '<svg' + attrs + '>' + defs;
        });
        host.innerHTML = xml;
        var svg = host.querySelector('svg');
        if (svg) { svg.setAttribute('width', '18'); svg.setAttribute('height', '18'); }
      }
      if (/^data:image\/svg\+xml;base64,/i.test(src)) {
        try { finish(decodeURIComponent(escape(atob(src.split(',')[1])))); } catch (e) { finish(atob(src.split(',')[1])); }
        return;
      }
      if (/^data:image\/svg\+xml/i.test(src)) {
        finish(decodeURIComponent(src.split(',').slice(1).join(',') || ''));
        return;
      }
      var img = document.createElement('img');
      img.alt = '';
      host.innerHTML = '';
      host.appendChild(img);
      tintUploaded(img, src);
    }
    if (row && h.stats && h.stats.length) {
      row.innerHTML = h.stats.map(function (st, i) {
        var ico = st.icon
          ? '<span class="cr-stat-up"></span>'
          : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/></svg>';
        var sep = i ? '<div class="cr-stat-sep"></div>' : '';
        return sep + '<div class="cr-stat-item"><span class="cr-stat-ico" aria-hidden="true">' + ico + '</span><strong>' + (st.value || '') + '</strong><span>' + (st.label || '') + '</span></div>';
      }).join('');
      var items = row.querySelectorAll('.cr-stat-item');
      h.stats.forEach(function (st, i) {
        var host = items[i] && items[i].querySelector('.cr-stat-up');
        if (host && st.icon) paintSvg(host, st.icon);
      });
      if (mode === 'gradient') {
        row.querySelectorAll('.cr-stat-item strong').forEach(function (s) { s.classList.add('is-grad'); });
        var defSvg = row.querySelectorAll('.cr-stat-ico > svg');
        defSvg.forEach(function (svg) {
          svg.setAttribute('stroke', 'url(#crIcoG)');
        });
        if (defSvg.length && !row.querySelector('#crIcoG')) {
          var gsvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
          gsvg.setAttribute('width', '0'); gsvg.setAttribute('height', '0');
          gsvg.innerHTML = '<defs><linearGradient id="crIcoG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient></defs>';
          row.insertBefore(gsvg, row.firstChild);
        }
      }
    }

    if (P.slides && P.slides.length) {
      var track = document.getElementById('crSliderTrack');
      if (track) {
        track.innerHTML = P.slides.map(function (sl, i) {
          var href = sl.courseId ? ('course-detail.html?id=' + encodeURIComponent(sl.courseId)) : '#crGrid';
          var color = sl.badgeColor || '#dc2626';
          return '<div class="cr-slide' + (i === 0 ? ' active' : '') + '"><div class="cr-slide-card">' +
            (sl.badge ? '<span class="cr-slide-tag" style="background:' + color + '">' + sl.badge + '</span>' : '') +
            '<img src="' + (sl.img || '') + '" alt="" class="cr-slide-img">' +
            '<div class="cr-slide-overlay"><h3>' + (sl.title || '') + '</h3>' +
            (sl.sub ? '<p>' + sl.sub + '</p>' : '') +
            '<div class="cr-slide-footer"><span class="cr-slide-price">' + money(sl.price || 0) + '</span>' +
            '<a href="' + href + '" class="cr-slide-link">مشاهده دوره</a></div></div></div></div>';
        }).join('');
      }
    }

    if (P.categories && P.categories.length) DATA.categories = P.categories;
    if (P.listOrder && P.listOrder.length) {
      DATA.courses.sort(function (a, b) {
        var ia = P.listOrder.indexOf(String(a.id));
        var ib = P.listOrder.indexOf(String(b.id));
        if (ia < 0) ia = 9999;
        if (ib < 0) ib = 9999;
        return ia - ib;
      });
    }
  }

  fetch('data/courses.json', { cache: 'no-store' })
    .then(function (r) { if (!r.ok) throw new Error('data load err'); return r.json(); })
    .then(function (json) {
      DATA = json;
      try {
        var savedC = JSON.parse(localStorage.getItem('tooti-admin-courses') || '[]') || [];
        savedC.forEach(function (sc) {
          var found = (DATA.courses || []).find(function (c) { return String(c.id) === String(sc.id); });
          var mapped = {
            id: sc.id,
            name: sc.title || sc.name,
            desc: sc.subtitle || sc.desc || '',
            img: sc.cardImg || sc.img || sc.thumb,
            price: sc.price || 0,
            old: sc.old || 0,
            students: sc.students || 0,
            sessions: sc.lessons || sc.sessions || 0,
            hours: sc.hours || 0,
            rating: sc.rating || 4.8,
            teacher: (sc.teacherObj && sc.teacherObj.name) || sc.teacher || '',
            cat: sc.cat,
            level: sc.level,
            badge: sc.badge
          };
          if (found) Object.assign(found, mapped);
          else DATA.courses.push(mapped);
        });
      } catch (e) {}
      var P = null;
      try { P = JSON.parse(localStorage.getItem('tooti-course-page') || 'null'); } catch (e) { P = null; }
      applyCoursePage(P);
      renderChrome();
      paint();
      initHeroSlider();
    })
    .catch(function () {
      if (empty) {
        empty.hidden = false;
        empty.querySelector('h3').textContent = 'خطا در بارگذاری دوره‌ها';
        empty.querySelector('p').textContent = 'لطفاً اطمینان حاصل کنید که فایل courses.json در مسیر data قرار دارد.';
      }
    });
})();