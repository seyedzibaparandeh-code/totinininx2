(function () {
  'use strict';

  var root = document.getElementById('cdRoot');
  if (!root) return;

  function fa(n) {
    return String(n).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; });
  }
  function money(n) {
    try { return Number(n).toLocaleString('fa-IR') + ' تومان'; }
    catch (e) { return n + ' تومان'; }
  }
  function idFromUrl() {
    var q = new URLSearchParams(location.search);
    return q.get('id') || '';
  }
  function catLabel(cats, id) {
    var c = (cats || []).find(function (x) { return x.id === id; });
    return c ? c.label : id;
  }
  function levelLabel(levels, id) {
    var c = (levels || []).find(function (x) { return x.id === id; });
    return c ? c.label : (id === 'pro' ? 'تخصصی' : 'عمومی');
  }

  function ico(d) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>';
  }

  function svgGradCap() {
    return ico('<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>');
  }
  function svgBook() { return ico('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>'); }
  function svgUser() { return ico('<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>'); }
  function svgStar() { return ico('<polygon points="12 2 15 9 22 9 17 14 18.5 21 12 17.5 5.5 21 7 14 2 9 9 9"/>'); }
  function svgClock() { return ico('<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>'); }
  function svgCheck() { return ico('<polyline points="20 6 9 17 4 12"/>'); }
  function svgPlay() { return ico('<polygon points="5 3 19 12 5 21 5 3"/>'); }
  function svgLife() { return ico('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>'); }
  function svgChat() { return ico('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>'); }
  function svgLayers() { return ico('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>'); }
  function svgCart() { return ico('<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>'); }
  function svgChevron() { return ico('<polyline points="6 9 12 15 18 9"></polyline>'); }
  function svgGallery() { return ico('<rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>'); }
  function svgPhone() { return ico('<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>'); }
  function svgHeadset() { return ico('<path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/>'); }
  function svgSend() { return ico('<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>'); }

  function learnFor(c) {
    var map = {
      parrot: ['تشخیص نیازهای روزانه طوطی', 'کاهش استرس و گاز گرفتن', 'برنامه تغذیه متعادل', 'غنی‌سازی محیط قفس', 'ارتباط و زبان بدن', 'پیشگیری از بیماری‌های رایج'],
      canary: ['انتخاب جفت مناسب', 'تقویت آواز', 'جیره دوره تخم', 'قفس و نشیمن استاندارد', 'بهداشت پر و پا', 'مدیریت نور و دما'],
      pheasant: ['طراحی جایگاه و فضا', 'تغذیه رشد و تولید', 'مراقبت از پر', 'جوجه‌کشی اصولی', 'پیشگیری بیماری گله', 'آشنایی با بازار فروش'],
      water: ['استخر و آب سالم', 'جیره اردک و غاز', 'بهداشت پا و پر', 'جوجه‌آوری خانگی', 'مدیریت فصل سرما', 'تغذیه بدون چاقی'],
      care: ['برنامه نظافت هفتگی', 'ضدعفونی ایمن', 'چیدمان قفس', 'تشخیص کمبود ویتامین', 'ثبت وضعیت پرنده', 'چک‌لیست خرید تجهیزات']
    };
    return map[c.cat] || map.care;
  }

  function getChapters(basePrice) {
    var unit = Math.round((basePrice * 1.25) / 3 / 1000) * 1000;
    return [
      {
        id: 1,
        title: 'فصل اول: اصول پایه، رفتارشناسی و جایگاه',
        price: unit,
        lessons: [
          'معرفی دوره، شناخت گونه‌ها و ویژگی‌های فیزیولوژیک',
          'طراحی و استانداردسازی محیط زندگی و قفس',
          'زبان بدن، تشخیص استرس و نشانه‌های بالینی اولیه',
          'تمرین عملی: ایجاد حس امنیت و کاهش رفتارهای تهاجمی'
        ]
      },
      {
        id: 2,
        title: 'فصل دوم: تغذیه تخصصی، جیره‌نویسی و مکمل‌ها',
        price: unit,
        lessons: [
          'پلت‌ها، دانه‌ها و سبزیجات ضروری و غیرمجاز',
          'فرمولاسیون نرم‌خور و تغذیه دوره‌های ویژه',
          'مدیریت وزن، پیشگیری از کبد چرب و مشکلات گوارشی',
          'غنی‌سازی محیطی با متدهای تشویقی و پازل غذایی'
        ]
      },
      {
        id: 3,
        title: 'فصل سوم: بهداشت، تکثیر و مدیریت جوجه‌ها',
        price: unit,
        lessons: [
          'پروتکل‌های بهداشتی، ضدعفونی و چکاپ دوره‌ای',
          'اصول جفت‌اندازی و شرایط نوری و دمایی تکثیر',
          'مراقبت از تخم، انکوباسیون و تغذیه سرلاکی جوجه‌ها',
          'جمع‌بندی نهایی، پرسش و پاسخ و رفع خطاهای پرتکرار'
        ]
      }
    ];
  }

  function render(data, course) {
    var chaps = getChapters(course.price);

    var sumOfChaptersPrice = chaps.reduce(function (acc, item) {
      return acc + item.price;
    }, 0);

    var bundlePrice = course.price;
    var saveAmount = Math.max(0, sumOfChaptersPrice - bundlePrice);

    var learns = learnFor(course);
    var levelTxt = levelLabel(data.levels, course.level);

    var galleryImages = [
      'https://images.unsplash.com/photo-1552728089-57bdde30beb3?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1522858547137-f1dcec554f55?auto=format&fit=crop&w=900&q=80'
    ];

    var related = data.courses.filter(function (x) { return x.id !== course.id && x.cat === course.cat; }).slice(0, 3);
    if (related.length < 3) {
      data.courses.forEach(function (x) {
        if (related.length >= 3 || x.id === course.id) return;
        if (related.indexOf(x) === -1) related.push(x);
      });
    }

    document.title = course.name + ' | طوطی نی نی';

    var videoSrc = course.video || 'https://www.w3schools.com/html/mov_bbb.mp4';

    root.innerHTML =
      '<nav class="cd-crumb" aria-label="مسیر">' +
        '<a href="index.html">خانه</a><span class="sep">/</span>' +
        '<a href="course.html">دوره‌ها</a><span class="sep">/</span>' +
        '<span>' + course.name + '</span>' +
      '</nav>' +
      '<div class="cd-layout">' +
        '<div class="cd-main">' +
          '<div class="cd-media-container">' +
            '<video class="cd-video" controls poster="' + course.img + '" preload="metadata">' +
              '<source src="' + videoSrc + '" type="video/mp4">' +
              'مرورگر شما از پخش ویدیو پشتیبانی نمی‌کند.' +
            '</video>' +
            (course.badge ? '<span class="cd-badge">' + course.badge + '</span>' : '') +
          '</div>' +

          '<h1 class="cd-title">' + course.name + '</h1>' +
          '<p class="cd-lead">' + (course.desc || '') + '</p>' +
          '<div class="cd-meta">' +
            '<span class="cd-chip">' + svgStar() + fa(course.rating) + ' امتیاز</span>' +
            '<span class="cd-chip">' + svgUser() + fa(course.students) + ' هنرجو</span>' +
            '<span class="cd-chip">' + svgBook() + fa(course.sessions) + ' جلسه</span>' +
            '<span class="cd-chip">' + svgClock() + fa(course.hours) + ' ساعت</span>' +
            '<span class="cd-chip">' + catLabel(data.categories, course.cat) + '</span>' +
            '<span class="cd-chip">' + levelTxt + '</span>' +
          '</div>' +
          
          '<section class="cd-section cd-about">' +
            '<h2>' + svgBook() + 'درباره این دوره آموزشی</h2>' +
            '<p>در دوره آموزشی «' + course.name + '»، تمامی اصول علمی، عملی و تجربی از صفر تا صد گردآوری شده است. مباحث به‌گونه‌ای سرفصل‌بندی شده‌اند که هم برای دارندگان پرنده خانگی و هم برای علاقه‌مندان به پرورش و تکثیر نیمه‌حرفه‌ای و حرفه‌ای بیشترین بازدهی را داشته باشد.</p>' +
            
            '<div class="cd-inline-img-box">' +
              '<img class="cd-inline-img" src="' + course.img + '" alt="محیط دوره">' +
              '<span class="cd-inline-caption">نمایی از محیط عملی و سرفصل‌های آموزشی آکادمی</span>' +
            '</div>' +

            '<p>پس از بررسی مقدمات بالا، می‌توانید بخش‌های عملیاتی، چک‌لیست‌های تجهیزات و نحوه اجرای دقیق هر جلسه را در کارگاه‌ها دنبال کنید. تصاویر زیر گوشه‌ای از کارگاه‌ها و موارد تدریس شده در طول جلسات هستند:</p>' +

            '<div class="cd-gallery-block">' +
              '<div class="cd-gallery-title">' + svgGallery() + ' گالری تصاویر دوره (برای مشاهده بزرگ‌تر کلیک کنید)</div>' +
              '<div class="cd-gallery-grid">' +
                galleryImages.map(function(src, i) {
                  return '<div class="cd-gallery-card" data-fullsrc="' + src + '">' +
                    '<img src="' + src + '" alt="تصویر گالری شماره ' + (i+1) + '">' +
                    '<div class="cd-gallery-hover"><span>مشاهده بزرگ‌تر</span></div>' +
                  '</div>';
                }).join('') +
              '</div>' +
            '</div>' +

            '<p>این دوره دارای پشتیبانی مستقیم استاد بوده و به تمام سوالات شما در طول مسیر پاسخ داده خواهد شد.</p>' +
          '</section>' +

          '<section class="cd-section">' +
            '<h2>' + svgCheck() + 'آنچه در پایان این دوره یاد می‌گیرید</h2>' +
            '<ul class="cd-learn">' + learns.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>' +
          '</section>' +

          '<section class="cd-section cd-chapters-sec">' +
            '<h2>' + svgLayers() + 'سرفصل‌ها و جلسات دوره (امکان خرید مجزا)</h2>' +
            '<div class="cd-accordion-group">' +
              chaps.map(function (ch, idx) {
                var isOpen = idx === 0;
                return '<div class="cd-acc-item' + (isOpen ? ' active' : '') + '">' +
                  '<div class="cd-acc-head">' +
                    '<button type="button" class="cd-acc-toggle" aria-expanded="' + (isOpen ? 'true' : 'false') + '">' +
                      '<span class="cd-acc-title">' + ch.title + ' <small class="cd-acc-count">(' + fa(ch.lessons.length) + ' جلسه)</small></span>' +
                      '<span class="cd-acc-chevron">' + svgChevron() + '</span>' +
                    '</button>' +
                    '<div class="cd-acc-buy-action">' +
                      '<div class="cd-acc-price-tag">' +
                        '<span class="cd-acc-price-label">قیمت این فصل:</span>' +
                        '<strong class="cd-acc-price-val">' + money(ch.price) + '</strong>' +
                      '</div>' +
                      '<button type="button" class="cd-btn-chap-buy" data-chap="' + ch.id + '" data-price="' + ch.price + '" data-title="' + ch.title + '">' +
                        svgCart() + ' خرید فصل' +
                      '</button>' +
                    '</div>' +
                  '</div>' +
                  '<div class="cd-acc-collapse"' + (isOpen ? '' : ' style="max-height: 0px;"') + '>' +
                    '<div class="cd-acc-body">' +
                      '<ul class="cd-lesson-list">' +
                        ch.lessons.map(function (les, lIdx) {
                          return '<li>' +
                            '<span class="cd-lesson-num">' + fa(lIdx + 1) + '</span>' +
                            '<span class="cd-lesson-text">' + les + '</span>' +
                            '<span class="cd-lesson-type">' + svgPlay() + ' جلسه ویدیویی</span>' +
                          '</li>';
                        }).join('') +
                      '</ul>' +
                    '</div>' +
                  '</div>' +
                '</div>';
              }).join('') +
            '</div>' +
          '</section>' +

          '<section class="cd-section">' +
            '<h2>' + svgUser() + 'مدرس دوره</h2>' +
            '<div class="cd-teacher">' +
              '<div class="cd-avatar">ح</div>' +
              '<div><h3>مهندس حسینی</h3><p>مدرس آکادمی طوطی نی نی، متخصص رفتارشناسی، تغذیه و تکثیر پرندگان زینتی با رویکرد تجربی و علمی.</p></div>' +
            '</div>' +
          '</section>' +

          '<!-- بخش دوره‌های مرتبط دقیقاً هم‌عرض با دایو مدرس -->' +
          '<section class="cd-section cd-related-inner">' +
            '<h2>' + svgBook() + 'دوره‌های مرتبط پیشنهادی</h2>' +
            '<div class="cd-rel-grid">' +
              related.map(function (r) {
                return '<a class="cd-rel" href="course-detail.html?id=' + r.id + '">' +
                  '<img src="' + r.img + '" alt="' + r.name + '">' +
                  '<div class="cd-rel-body">' +
                    '<h3>' + r.name + '</h3>' +
                    '<span class="cd-rel-price">' + money(r.price) + '</span>' +
                  '</div>' +
                '</a>';
              }).join('') +
            '</div>' +
          '</section>' +
        '</div>' +

        '<aside class="cd-sidebar">' +
          '<!-- باکس خرید دوره -->' +
          '<div class="cd-buy">' +
            '<div class="cd-buy-thumb">' +
              '<img src="' + course.img + '" alt="' + course.name + '">' +
              '<div class="cd-play-badge">' + svgPlay() + ' پیش‌نمایش دوره</div>' +
            '</div>' +
            
            '<div class="cd-price-block">' +
              '<div class="cd-price-row">' +
                '<span class="cd-now">' + money(bundlePrice) + '</span>' +
                '<span class="cd-old">' + money(sumOfChaptersPrice) + '</span>' +
              '</div>' +
            '</div>' +

            (saveAmount > 0 ? '<div class="cd-save">صرفه‌جویی در خرید کامل: ' + money(saveAmount) + '</div>' : '') +
            
            '<button type="button" class="cd-buy-btn cd-buy-btn-vip" id="cdAdd">' +
              svgGradCap() + '<span>ثبت‌نام کامل در دوره (به‌صرفه)</span>' +
            '</button>' +
            
            '<a class="cd-ghost cd-ghost-sm" href="course.html">← بازگشت به فهرست دوره‌ها</a>' +
            
            '<ul class="cd-inc">' +
              '<li>' + svgLife() + 'دسترسی همیشگی و مادام‌العمر</li>' +
              '<li>' + svgPlay() + fa(course.sessions) + ' جلسه ویدیویی کامل</li>' +
              '<li>' + svgChat() + 'پشتیبانی تخصصی مدرس</li>' +
              '<li>' + svgGradCap() + 'سطح دوره: <strong>' + levelTxt + '</strong></li>' +
            '</ul>' +
          '</div>' +

          '<!-- باکس پشتیبانی و مشاوره زیر باکس قیمت -->' +
          '<div class="cd-support-card">' +
            '<div class="cd-support-header">' +
              '<span class="cd-support-ico">' + svgHeadset() + '</span>' +
              '<div>' +
                '<h4>نیاز به مشاوره یا راهنمایی دارید؟</h4>' +
                '<p>پشتیبانان آکادمی آماده پاسخگویی به شما هستند.</p>' +
              '</div>' +
            '</div>' +
            '<div class="cd-support-actions">' +
              '<a href="https://t.me/totininii" target="_blank" rel="noopener noreferrer" class="cd-sup-btn cd-sup-tg">' +
                svgSend() + ' پشتیبانی در تلگرام' +
              '</a>' +
              '<a href="tel:09120000000" class="cd-sup-btn cd-sup-call">' +
                svgPhone() + ' تماس تلفنی مشاوره' +
              '</a>' +
            '</div>' +
          '</div>' +
        '</aside>' +
      '</div>';

    // آکاردئون‌ها
    var accItems = root.querySelectorAll('.cd-acc-item');
    accItems.forEach(function (item) {
      var toggleBtn = item.querySelector('.cd-acc-toggle');
      var collapse = item.querySelector('.cd-acc-collapse');

      if (item.classList.contains('active')) {
        collapse.style.maxHeight = collapse.scrollHeight + 'px';
      }

      toggleBtn.addEventListener('click', function () {
        var isOpen = item.classList.contains('active');
        if (isOpen) {
          collapse.style.maxHeight = '0px';
          item.classList.remove('active');
          toggleBtn.setAttribute('aria-expanded', 'false');
        } else {
          collapse.style.maxHeight = collapse.scrollHeight + 'px';
          item.classList.add('active');
          toggleBtn.setAttribute('aria-expanded', 'true');
        }
      });
    });

    // ثبت‌نام کل دوره
    var addBtn = document.getElementById('cdAdd');
    if (addBtn) {
      addBtn.addEventListener('click', function () {
        if (typeof window.tootiCartAdd === 'function') {
          window.tootiCartAdd({
            name: course.name,
            price: bundlePrice,
            old: sumOfChaptersPrice,
            save: saveAmount,
            img: course.img,
            qty: 1
          });
        }
      });
    }

    // ثبت‌نام تک‌فصل
    var chapButtons = root.querySelectorAll('.cd-btn-chap-buy');
    chapButtons.forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var chapTitle = btn.getAttribute('data-title');
        var chapPrice = Number(btn.getAttribute('data-price'));
        if (typeof window.tootiCartAdd === 'function') {
          window.tootiCartAdd({
            name: course.name + ' (' + chapTitle + ')',
            price: chapPrice,
            old: 0,
            save: 0,
            img: course.img,
            qty: 1
          });
        }
      });
    });

    // مودال لایت‌باکس
    var lightbox = document.getElementById('cdLightbox');
    var lightboxImg = document.getElementById('cdLightboxImg');
    var lightboxClose = document.getElementById('cdLightboxClose');

    var galleryCards = root.querySelectorAll('.cd-gallery-card');
    galleryCards.forEach(function (card) {
      card.addEventListener('click', function () {
        var src = card.getAttribute('data-fullsrc');
        if (lightbox && lightboxImg) {
          lightboxImg.src = src;
          lightbox.classList.add('active');
        }
      });
    });

    if (lightboxClose) {
      lightboxClose.addEventListener('click', function () {
        lightbox.classList.remove('active');
      });
    }
    if (lightbox) {
      lightbox.addEventListener('click', function (e) {
        if (e.target === lightbox) lightbox.classList.remove('active');
      });
    }
  }

  fetch('data/courses.json', { cache: 'no-store' })
    .then(function (r) { if (!r.ok) throw new Error('load'); return r.json(); })
    .then(function (data) {
      var id = idFromUrl();
      var course = (data.courses || []).find(function (c) { return c.id === id; });
      if (!course) {
        root.innerHTML = '<div class="cd-empty"><h2>دوره پیدا نشد</h2><p>از <a href="course.html">فهرست دوره‌ها</a> دوباره انتخاب کن.</p></div>';
        return;
      }
      render(data, course);
    })
    .catch(function () {
      root.innerHTML = '<div class="cd-empty"><h2>بارگذاری نشد</h2><p>برای دیدن جزئیات دوره، سایت را با سرور محلی باز کن.</p></div>';
    });
})();