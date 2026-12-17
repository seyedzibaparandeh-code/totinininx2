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

    return '<article class="cr-course-card">' +
      '<div class="cr-card-thumb">' +
        '<img src="' + c.img + '" alt="' + c.name + '" loading="lazy">' +
        badgeHTML +
      '</div>' +
      '<div class="cr-card-body">' +
        '<h3>' + c.name + '</h3>' +
        '<div class="cr-card-meta">' +
          '<span class="cr-meta-tag">📚 ' + fa(c.sessions) + ' جلسه</span>' +
          '<span class="cr-meta-tag">⏱️ ' + fa(c.hours) + ' ساعت</span>' +
          '<span class="cr-meta-tag">👤 ' + c.teacher + '</span>' +
        '</div>' +
        '<div class="cr-card-rating">' +
          '<span class="stars">★ ' + fa(c.rating) + '</span>' +
          '<span class="students">(' + fa(c.students) + ' هنرجو)</span>' +
        '</div>' +
        '<div class="cr-card-pricing">' +
          '<span class="cr-price-now">' + money(c.price) + '</span>' +
          (hasSale ? '<span class="cr-price-old">' + money(c.old) + '</span>' : '') +
        '</div>' +
        '<div class="cr-card-actions">' +
          '<button type="button" class="btn-card-add" data-id="' + c.id + '">ثبت‌نام دوره</button>' +
          '<button type="button" class="btn-card-view" data-id="' + c.id + '">اطلاعات کامل</button>' +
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

    if (priceLabel) priceLabel.textContent = money(maxPrice);
    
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

  function renderChrome() {
    // دسته‌بندی‌ها
    catsEl.innerHTML = DATA.categories.map(function (c) {
      return '<button type="button" class="cr-cat-chip' + (c.id === cat ? ' is-active' : '') + '" data-cat="' + c.id + '">' + c.label + '</button>';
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
      if (typeof window.tootiCartAdd === 'function') {
        window.tootiCartAdd({
          name: course.name,
          price: course.price,
          old: course.old || 0,
          save: Math.max(0, (course.old || 0) - course.price),
          img: course.img,
          qty: 1
        });
      }
      showToast('دوره «' + course.name + '» به سبد خرید افزوده شد.');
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
  
  if (searchEl) {
    searchEl.addEventListener('input', function () {
      q = searchEl.value.trim().toLowerCase();
      currentPage = 1;
      paint();
    });
  }

  if (heroForm) {
    heroForm.addEventListener('submit', function (e) {
      e.preventDefault();
      q = searchEl.value.trim().toLowerCase();
      currentPage = 1;
      paint();
      grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
  fetch('data/courses.json', { cache: 'no-store' })
    .then(function (r) { if (!r.ok) throw new Error('data load err'); return r.json(); })
    .then(function (json) {
      DATA = json;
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