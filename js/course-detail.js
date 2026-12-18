(function () {
  'use strict';

  var root = document.getElementById('cdRoot');
  if (!root) return;

  function fa(n) {
    return String(n).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; });
  }
  function safeRich(html, fallback) {
    if (!html) {
      var plain = document.createElement('div');
      plain.textContent = fallback || '';
      return plain.innerHTML.replace(/\n/g, '<br>');
    }
    var box = document.createElement('div');
    box.innerHTML = html;
    var allowed = { P:1, BR:1, B:1, STRONG:1, I:1, EM:1, U:1, H2:1, H3:1, H4:1, UL:1, OL:1, LI:1, A:1, FONT:1, DIV:1, SPAN:1 };
    Array.prototype.slice.call(box.querySelectorAll('*')).forEach(function (node) {
      if (!allowed[node.tagName]) {
        node.replaceWith(document.createTextNode(node.textContent || ''));
        return;
      }
      Array.prototype.slice.call(node.attributes).forEach(function (a) {
        var name = a.name.toLowerCase();
        var ok = (node.tagName === 'A' && name === 'href') ||
          (node.tagName === 'FONT' && name === 'size') || name === 'align';
        if (!ok) node.removeAttribute(a.name);
      });
      if (node.tagName === 'A') {
        var href = node.getAttribute('href') || '';
        if (!/^(https?:|mailto:|tel:|#)/i.test(href)) node.removeAttribute('href');
        else { node.setAttribute('target', '_blank'); node.setAttribute('rel', 'noopener'); }
      }
    });
    return box.innerHTML;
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
  function levelLabel() {
    return 'عمومی';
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

  function chaptersOf(course) {
    return (course && course.chapters && course.chapters.length) ? course.chapters : [];
  }

  function render(data, course) {
    var chaps = chaptersOf(course);
    var oldPrice = course.old || 0;

    var bundlePrice = course.price;
    var saveAmount = Math.max(0, oldPrice - bundlePrice);

    var learns = (course.learn && course.learn.length) ? course.learn : learnFor(course);
    var levelTxt = levelLabel(data.levels, course.level);

    var galleryImages = (course.gallery && course.gallery.length) ? course.gallery.slice() : [
      course.img,
      'assets/images/gal-1.jpg',
      'assets/images/gal-2.jpg',
      'assets/images/gal-3.jpg',
      'assets/images/gal-4.jpg',
      'assets/images/gal-5.jpg',
      'assets/images/hero.jpg',
      'assets/images/cat-parrots.jpg'
    ].filter(function (src, i, arr) { return arr.indexOf(src) === i; });

    var related = data.courses.filter(function (x) { return x.id !== course.id && x.cat === course.cat; }).slice(0, 4);
    if (related.length < 4) {
      data.courses.forEach(function (x) {
        if (related.length >= 4 || x.id === course.id) return;
        if (related.indexOf(x) === -1) related.push(x);
      });
    }

    document.title = course.name + ' | طوطی نی نی';

    var videoSrc = (course.bannerType === 'video' && course.banner) ? course.banner : (course.video || 'https://www.w3schools.com/html/mov_bbb.mp4');
    var posterSrc = course.thumb || course.img || '';

    root.innerHTML =
      '<nav class="cd-crumb" aria-label="مسیر">' +
        '<a href="index.html">خانه</a><span class="sep">/</span>' +
        '<a href="course.html">دوره‌ها</a><span class="sep">/</span>' +
        '<span>' + course.name + '</span>' +
      '</nav>' +
      '<div class="cd-layout">' +
        '<div class="cd-main">' +
          '<div class="cd-media-container">' +
            '<video class="cd-video" controls poster="' + posterSrc + '" preload="metadata">' +
              '<source src="' + videoSrc + '" type="video/mp4">' +
              'مرورگر شما از پخش ویدیو پشتیبانی نمی‌کند.' +
            '</video>' +
            (course.badge ? '<span class="cd-badge">' + course.badge + '</span>' : '') +
          '</div>' +

          '<h1 class="cd-title">' + course.name + '</h1>' +
          '<p class="cd-lead">' + (course.desc || '') + '</p>' +
          '<div class="cd-meta">' +
            (Array.isArray(course.metaSpecs) && course.metaSpecs.length
              ? course.metaSpecs.filter(function (sp) { return sp && sp.enabled !== false; }).map(function (sp) {
                  var ic = sp.icon || 'book';
                  var META_SVGS = {
                    book: svgBook(),
                    clock: svgClock(),
                    user: svgUser(),
                    star: svgStar(),
                    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>',
                    award: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg>',
                    video: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>',
                    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
                    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>'
                  };
                  var icoHtml = (ic.indexOf('data:') === 0 || ic.indexOf('http') === 0 || ic.indexOf('assets/') === 0)
                    ? '<img src="' + ic + '" alt="" style="width:20px;height:20px;object-fit:contain">'
                    : (META_SVGS[ic] || svgBook());
                  return '<span class="cd-chip">' + icoHtml + (sp.text || '') + '</span>';
                }).join('')
              : (
                  '<span class="cd-chip">' + svgUser() + fa(course.students) + ' هنرجو</span>' +
                  '<span class="cd-chip">' + svgBook() + fa(course.sessions) + ' جلسه</span>' +
                  '<span class="cd-chip">' + svgClock() + fa(course.hours) + ' ساعت</span>' +
                  '<span class="cd-chip">' + catLabel(data.categories, course.cat) + '</span>' +
                  '<span class="cd-chip">' + levelTxt + '</span>'
                )) +
          '</div>' +
          
          '<section class="cd-section cd-about">' +
            '<h2>' + svgBook() + 'درباره این دوره آموزشی</h2>' +
            ((course.about && course.about.length) ? (function () {
              var html = '', i = 0, blocks = course.about;
              function voiceHtml(src, uid) {
                return '<div class="art-voice"><div class="voice-note" data-vn="' + uid + '">' +
                  '<button class="voice-play" type="button" data-vn-play="' + uid + '">' +
                  '<svg class="ic-play" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>' +
                  '<svg class="ic-pause" viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor"/></svg></button>' +
                  '<div class="voice-wave" data-vn-wave="' + uid + '"><div class="voice-wave-track" data-vn-bars="' + uid + '"></div>' +
                  '<div class="voice-wave-played"><div class="voice-wave-track" data-vn-played="' + uid + '"></div></div></div>' +
                  '<span class="voice-time" data-vn-time="' + uid + '">۰:۰۰</span></div>' +
                  '<audio data-vn-audio="' + uid + '" src="' + src + '" preload="metadata"></audio></div>';
              }
              function imgBox(b) {
                var w = b.width || 100;
                var img = '<img class="cd-inline-img" src="' + b.src + '" alt="" style="max-height:none">';
                if (b.href) img = '<a href="' + b.href + '" target="_blank" rel="noopener noreferrer">' + img + '</a>';
                return '<div class="cd-inline-img-box" style="width:' + w + '%;max-width:100%">' + img +
                  (b.caption ? '<span class="cd-inline-caption">' + b.caption + '</span>' : '') + '</div>';
              }
              while (i < blocks.length) {
                var b = blocks[i];
                if (b.type === 'image' && b.src && b.layout === 'row') {
                  html += '<div class="cd-about-row">';
                  while (i < blocks.length && blocks[i].type === 'image' && blocks[i].layout === 'row' && blocks[i].src) {
                    html += imgBox(blocks[i]); i++;
                  }
                  html += '</div>';
                  continue;
                }
                if (b.type === 'image' && b.src) html += imgBox(b);
                else if (b.type === 'audio' && b.src) html += voiceHtml(b.src, 'cdv' + i);
                else html += '<div class="cd-rich">' + safeRich(b.html, b.text || '') + '</div>';
                i++;
              }
              return html;
            })() : (
            '<p>در دوره آموزشی «' + course.name + '»، تمامی اصول علمی، عملی و تجربی از صفر تا صد گردآوری شده است.</p>')) +

            '<div class="cd-gallery-block">' +
              '<div class="cd-gallery-title">' + svgGallery() + ' گالری تصاویر دوره</div>' +
              '<div class="carousel">' +
                '<button class="car-arrow car-prev" id="galPrev" type="button" aria-label="تصاویر قبلی">' +
                  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>' +
                '</button>' +
                '<div class="gallery-strip" id="galStrip" tabindex="0">' +
                  galleryImages.map(function (src, i) {
                    return '<button class="gallery-item" type="button" data-index="' + i + '" aria-label="باز کردن تصویر ' + fa(i + 1) + ' در گالری">' +
                      '<img src="' + src + '" alt="تصویر گالری ' + fa(i + 1) + '" width="640" height="800" loading="lazy">' +
                    '</button>';
                  }).join('') +
                '</div>' +
                '<button class="car-arrow car-next" id="galNext" type="button" aria-label="تصاویر بعدی">' +
                  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>' +
                '</button>' +
              '</div>' +
            '</div>' +

            '<p>این دوره دارای پشتیبانی مستقیم استاد بوده و به تمام سوالات شما در طول مسیر پاسخ داده خواهد شد.</p>' +
          '</section>' +

          '<section class="cd-section">' +
            '<h2>' + svgCheck() + 'آنچه در پایان این دوره یاد می‌گیرید</h2>' +
            '<ul class="cd-learn">' + learns.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>' +
          '</section>' +

          '<section class="cd-section cd-chapters-sec is-outline">' +
            '<h2>' + svgLayers() + 'سرفصل‌های دوره' + '</h2>' +
            '<div class="cd-accordion-group">' +
              chaps.map(function (ch, idx) {
                var isOpen = idx === 0;
                return '<div class="cd-acc-item' + (isOpen ? ' active' : '') + '">' +
                  '<div class="cd-acc-head">' +
                    '<button type="button" class="cd-acc-toggle" aria-expanded="' + (isOpen ? 'true' : 'false') + '">' +
                      '<span class="cd-acc-title">' + ch.title + '</span>' +
                      '<span class="cd-acc-side">' +
                        '<small class="cd-acc-count">' + fa(ch.lessons.length) + ' جلسه</small>' +
                        '<span class="cd-acc-chevron">' + svgChevron() + '</span>' +
                      '</span>' +
                    '</button>' +
                  '</div>' +
                  '<div class="cd-acc-collapse"' + (isOpen ? '' : ' style="max-height: 0px;"') + '>' +
                    '<div class="cd-acc-body">' +
                      '<ul class="cd-lesson-list">' +
                        ch.lessons.map(function (les, lIdx) {
                          var title = typeof les === 'string' ? les : (les.title || '');
                          var about = typeof les === 'string' ? '' : (les.about || '');
                          return '<li>' +
                            '<span class="cd-lesson-num">' + fa(lIdx + 1) + '</span>' +
                            '<span class="cd-lesson-text">' + title + (about ? '<small style="display:block;opacity:.75">' + about + '</small>' : '') + '</span>' +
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
              (course.teacherObj && course.teacherObj.img
                ? '<img class="cd-avatar" src="' + course.teacherObj.img + '" alt="" style="object-fit:cover">'
                : '<div class="cd-avatar">' + ((course.teacherObj && course.teacherObj.name) || course.teacher || 'ح').charAt(0) + '</div>') +
              '<div><h3>' + ((course.teacherObj && course.teacherObj.name) || course.teacher || 'مهندس حسینی') + '</h3>' +
              '<p>' + ((course.teacherObj && course.teacherObj.bio) || 'مدرس آکادمی طوطی نی نی، متخصص رفتارشناسی، تغذیه و تکثیر پرندگان زینتی با رویکرد تجربی و علمی.') + '</p></div>' +
            '</div>' +
          '</section>' +

          '<!-- بخش دوره‌های مرتبط دقیقاً هم‌عرض با دایو مدرس -->' +
          '<section class="cd-section cd-related-inner">' +
            '<h2>' + svgBook() + 'دوره‌های مرتبط پیشنهادی</h2>' +
            '<div class="cd-rel-grid">' +
              related.map(function (r) {
                return '<article class="cd-rel">' +
                  '<a class="cd-rel-media" href="course-detail.html?id=' + encodeURIComponent(r.id) + '">' +
                    '<img src="' + r.img + '" alt="' + r.name + '">' +
                  '</a>' +
                  '<div class="cd-rel-body">' +
                    '<h3><a href="course-detail.html?id=' + encodeURIComponent(r.id) + '">' + r.name + '</a></h3>' +
                    '<span class="cd-rel-price">' + money(r.price) + '</span>' +
                    '<a class="cd-rel-btn" href="course-detail.html?id=' + encodeURIComponent(r.id) + '">مشاهده دوره</a>' +
                  '</div>' +
                '</article>';
              }).join('') +
            '</div>' +
          '</section>' +
        '</div>' +

        '<aside class="cd-sidebar">' +
          '<!-- باکس خرید دوره -->' +
          '<div class="cd-buy">' +
            '<div class="cd-buy-thumb">' +
              (saveAmount > 0 ? '<span class="cd-off">' + fa(Math.round(saveAmount / oldPrice * 100)) + '٪ تخفیف</span>' : '') +
              '<img src="' + course.img + '" alt="' + course.name + '">' +
            '</div>' +

            '<div class="cd-price-block">' +
              '<div class="cd-price-row">' +
                (bundlePrice <= 0
                  ? '<span class="cd-now">رایگان</span>' + ((course.old && course.old > 0) ? '<span class="cd-old">' + money(course.old) + '</span>' : '')
                  : '<span class="cd-now">' + money(bundlePrice) + '</span>' + (saveAmount > 0 ? '<span class="cd-old">' + money(oldPrice) + '</span>' : '')) +
              '</div>' +
            '</div>' +

            '<button type="button" class="cd-buy-btn cd-buy-btn-vip" id="cdAdd">' +
              svgGradCap() + '<span>' + (bundlePrice <= 0 ? 'ثبت‌نام رایگان' : 'ثبت‌نام در دوره') + '</span>' +
            '</button>' +
            
            '<a class="cd-ghost cd-ghost-sm" href="course.html">← بازگشت به فهرست دوره‌ها</a>' +
            
            '<ul class="cd-inc">' +
              '<li>' + svgLife() + 'دسترسی همیشگی و مادام‌العمر</li>' +
              '<li>' + svgPlay() + fa(course.sessions) + ' جلسه ویدیویی کامل</li>' +
              '<li>' + svgChat() + 'پشتیبانی تخصصی مدرس</li>' +
              '<li>' + svgGradCap() + 'سطح دوره: <strong>' + levelTxt + '</strong></li>' +
            '</ul>' +
          '</div>' +

          '<div class="cr-support-banner">' +
            '<div class="support-icon" aria-hidden="true">' + svgChat() + '</div>' +
            '<h4>نیاز به راهنمایی داری؟</h4>' +
            '<p>برای دریافت مشاوره رایگان انتخاب مسیر آموزشی با کارشناس در ارتباط باش.</p>' +
            '<a href="contact.html" class="support-btn">دریافت مشاوره رایگان ←</a>' +
          '</div>' +
        '</aside>' +
      '</div>' +
      '<div class="cd-sticky-bar" id="cdStickyBar">' +
        '<div class="cd-sticky-price">' +
          '<span>هزینه دوره</span>' +
          '<div class="cd-sticky-nums">' +
            '<strong>' + (bundlePrice <= 0 ? 'رایگان' : money(bundlePrice)) + '</strong>' +
            (saveAmount > 0 ? '<del class="cd-sticky-old">' + money(oldPrice) + '</del>' : '') +
          '</div>' +
        '</div>' +
        '<button type="button" class="cd-sticky-btn" id="cdStickyBtn">' +
          svgGradCap() + '<span>' + (bundlePrice <= 0 ? 'ثبت‌نام رایگان' : 'ثبت‌نام در دوره') + '</span>' +
        '</button>' +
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
    var stickyBtn = document.getElementById('cdStickyBtn');
    if (stickyBtn && addBtn) {
      stickyBtn.addEventListener('click', function () { addBtn.click(); });
    }
    if (addBtn) {
      addBtn.addEventListener('click', function () {
        var payload = {
          id: course.id,
          name: course.name,
          price: bundlePrice,
          old: oldPrice,
          save: saveAmount,
          img: course.img,
          kind: 'course',
          qty: 1
        };
        if (typeof window.tootiEnrollOrCart === 'function') window.tootiEnrollOrCart(payload);
        else if (typeof window.tootiCartAdd === 'function') window.tootiCartAdd(payload);
      });
    }


    initCourseGallery();
    initGalStrip();
  }

  function initGalStrip() {
    var track = document.getElementById('galStrip');
    var prev = document.getElementById('galPrev');
    var next = document.getElementById('galNext');
    if (!track || !prev || !next) return;
    var inner = track.querySelector(':scope > .car-inner');
    if (!inner) {
      inner = document.createElement('div');
      inner.className = 'car-inner';
      while (track.firstChild) inner.appendChild(track.firstChild);
      track.appendChild(inner);
    }
    var rtl = getComputedStyle(track).direction === 'rtl';
    var pos = 0;
    function maxPos() { return Math.max(0, inner.scrollWidth - track.clientWidth); }
    function apply(smooth) {
      var max = maxPos();
      pos = Math.max(0, Math.min(max, pos));
      inner.style.transition = smooth ? 'transform .35s cubic-bezier(.2,.7,.3,1)' : 'none';
      inner.style.transform = 'translate3d(' + (rtl ? pos : -pos) + 'px,0,0)';
      prev.disabled = pos <= 2;
      next.disabled = pos >= max - 2;
    }
    function step() {
      var first = inner.children[0];
      if (!first) return 220;
      var gap = parseFloat(getComputedStyle(inner).columnGap || getComputedStyle(inner).gap) || 16;
      return first.getBoundingClientRect().width + gap;
    }
    prev.addEventListener('click', function () { pos -= step(); apply(true); });
    next.addEventListener('click', function () { pos += step(); apply(true); });
    window.addEventListener('resize', function () { apply(false); });
    apply(false);
  }

  function initCourseGallery() {
    var lightbox = document.getElementById('lightbox');
    var lbImg = document.getElementById('lbImg');
    var lbVideo = document.getElementById('lbVideo');
    var lbWrap = document.getElementById('lbZoomWrap');
    var lbCounter = document.getElementById('lbCounter');
    var lbThumbs = document.getElementById('lbThumbs');
    var lbRange = document.getElementById('lbZoomRange');
    var lbZoomInBtn = document.getElementById('lbZoomIn');
    var lbZoomOutBtn = document.getElementById('lbZoomOut');
    var items = Array.prototype.slice.call(document.querySelectorAll('.gallery-item'));
    if (!lightbox || !items.length || !lbImg || !lbWrap) return;

    var n = items.length;
    var current = 0;
    var zoom = 1;
    var pan = { x: 0, y: 0 };
    var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    lbThumbs.innerHTML = '';
    items.forEach(function (item, i) {
      var thumb = document.createElement('button');
      thumb.type = 'button';
      thumb.className = 'lb-thumb' + (i === 0 ? ' active' : '');
      thumb.setAttribute('aria-label', 'نمایش تصویر ' + fa(i + 1));
      var img = item.querySelector('img').cloneNode(true);
      img.removeAttribute('loading');
      thumb.appendChild(img);
      thumb.addEventListener('click', function () { goTo(i); });
      lbThumbs.appendChild(thumb);
    });
    var thumbs = Array.prototype.slice.call(lbThumbs.querySelectorAll('.lb-thumb'));

    function clampPan() {
      var wrapRect = lbWrap.getBoundingClientRect();
      var scaledW = (lbImg.offsetWidth || wrapRect.width) * zoom;
      var scaledH = (lbImg.offsetHeight || wrapRect.height) * zoom;
      var maxX = Math.max(0, (scaledW - wrapRect.width) / 2);
      var maxY = Math.max(0, (scaledH - wrapRect.height) / 2);
      pan.x = Math.max(-maxX, Math.min(maxX, pan.x));
      pan.y = Math.max(-maxY, Math.min(maxY, pan.y));
      lbImg.style.transform = 'translate(' + pan.x + 'px,' + pan.y + 'px) scale(' + zoom + ')';
    }
    function setZoom(z) {
      zoom = Math.max(1, Math.min(3, z));
      lbRange.value = zoom;
      lbImg.classList.toggle('zoomed', zoom > 1.01);
      if (zoom <= 1.01) { pan.x = 0; pan.y = 0; }
      clampPan();
    }
    function centerThumb() {
      var active = thumbs[current];
      if (!active) return;
      var left = active.offsetLeft - (lbThumbs.clientWidth - active.offsetWidth) / 2;
      lbThumbs.scrollTo({ left: left, behavior: (typeof prefersReducedMotion !== 'undefined' && prefersReducedMotion) ? 'auto' : 'smooth' });
    }
    function goTo(i) {
      current = (i + n) % n;
      var item = items[current];
      var img = item.querySelector('img');
      var src = item.getAttribute('data-media') || (img ? img.src : '');
      if (lbVideo) {
        lbVideo.hidden = true;
        lbVideo.pause();
        lbVideo.removeAttribute('src');
      }
      lbImg.hidden = false;
      lbImg.classList.remove('swap');
      void lbImg.offsetWidth;
      lbImg.src = src;
      lbImg.alt = img ? img.alt : '';
      lbImg.classList.add('swap');
      lbCounter.textContent = fa(current + 1) + ' / ' + fa(n);
      if (lbZoomInBtn) lbZoomInBtn.disabled = false;
      if (lbZoomOutBtn) lbZoomOutBtn.disabled = false;
      lbRange.disabled = false;
      setZoom(1);
      thumbs.forEach(function (t, idx) { t.classList.toggle('active', idx === current); });
      requestAnimationFrame(centerThumb);
    }
    function openLightbox(i) {
      goTo(i);
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
      requestAnimationFrame(function () { lightbox.classList.add('open'); });
      if (window.tnBack) window.tnBack.push('courseLightbox', function () { closeLightbox(true); });
    }
    function closeLightbox(fromBack) {
      if (fromBack !== true && window.tnBack) window.tnBack.pop('courseLightbox');
      lightbox.classList.remove('open');
      document.body.style.overflow = '';
      setTimeout(function () { lightbox.hidden = true; }, 250);
    }

    items.forEach(function (item, i) {
      item.addEventListener('click', function () { openLightbox(i); });
    });
    document.getElementById('lbClose').addEventListener('click', closeLightbox);var noCloseUntil = 0;
    lightbox.addEventListener('click', function (e) {
      if (e.target.closest('#lbVideo, .lb-txtnav, .lb-controls, .lb-thumbs, .lb-close, .lb-zoom-btn, .lb-range')) return;
      if (Date.now() < noCloseUntil) return; // تازه پن/درگ شده؛ نبند
      if (!lbImg.hidden) {
        var r = lbImg.getBoundingClientRect();
        var w = lbWrap.getBoundingClientRect();
        var x = e.clientX, y = e.clientY;
        if (x >= Math.max(r.left, w.left) && x <= Math.min(r.right, w.right) &&
            y >= Math.max(r.top, w.top) && y <= Math.min(r.bottom, w.bottom)) return; // داخل عکس
      }
      closeLightbox();
    });
    document.getElementById('lbPrev').addEventListener('click', function () { goTo(current - 1); });
    document.getElementById('lbNext').addEventListener('click', function () { goTo(current + 1); });
    lbWrap.addEventListener('wheel', function (e) {
      e.preventDefault();
      setZoom(zoom + (e.deltaY < 0 ? 0.18 : -0.18));
    }, { passive: false });
    lbZoomInBtn.addEventListener('click', function () { setZoom(zoom + 0.25); });
    lbZoomOutBtn.addEventListener('click', function () { setZoom(zoom - 0.25); });
    lbRange.addEventListener('input', function () { setZoom(parseFloat(lbRange.value)); });
    lbWrap.addEventListener('dblclick', function () { setZoom(zoom > 1.05 ? 1 : 2); });

    var panning = false, lastX = 0, lastY = 0;
    lbWrap.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'touch' || zoom <= 1.01) return;
      panning = true; lastX = e.clientX; lastY = e.clientY;
      lbImg.classList.add('panning');
      try { lbWrap.setPointerCapture(e.pointerId); } catch (_) {}
    });
    lbWrap.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch' || !panning) return;
      pan.x += e.clientX - lastX; pan.y += e.clientY - lastY;
      lastX = e.clientX; lastY = e.clientY; clampPan();
    });
    function endPan() {
      if (panning) noCloseUntil = Date.now() + 350; panning = false; lbImg.classList.remove('panning'); }
    lbWrap.addEventListener('pointerup', endPan);
    lbWrap.addEventListener('pointercancel', endPan);

    var tPanning = false, tStartX = 0, tStartY = 0, tMoved = false, lastTap = 0, lastTapX = 0, lastTapY = 0;
    var pinching = false, pinchDist = 0, pinchZoom = 1;
    function touchDist(ts) {
      return Math.hypot(ts[0].clientX - ts[1].clientX, ts[0].clientY - ts[1].clientY);
    }
    lbWrap.addEventListener('touchstart', function (e) {
      if (lbImg.hidden) { tPanning = false; pinching = false; return; }
      if (e.touches.length === 2) {
        pinching = true; tPanning = false; tMoved = true;
        pinchDist = touchDist(e.touches); pinchZoom = zoom;
        return;
      }
      if (e.touches.length !== 1 || pinching) { tPanning = false; return; }
      var t = e.touches[0];
      tStartX = t.clientX; tStartY = t.clientY; tMoved = false;
      if (zoom > 1.01) { tPanning = true; lbImg.classList.add('panning'); }
    }, { passive: true });
    lbWrap.addEventListener('touchmove', function (e) {
      if (lbImg.hidden) return;
      if (pinching && e.touches.length === 2) {
        e.preventDefault();
        var d = touchDist(e.touches);
        if (pinchDist > 8) { tMoved = true; setZoom(pinchZoom * (d / pinchDist)); }
        return;
      }
      if (!tPanning || e.touches.length !== 1 || zoom <= 1.01) return;
      e.preventDefault();
      var t = e.touches[0], dx = t.clientX - tStartX, dy = t.clientY - tStartY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) tMoved = true;
      pan.x += dx; pan.y += dy; tStartX = t.clientX; tStartY = t.clientY;
      clampPan();
    }, { passive: false });
    lbWrap.addEventListener('touchend', function (e) {
      if (pinching) {
        if (e.touches.length < 2) { pinching = false; noCloseUntil = Date.now() + 350; }
        return;
      }
      if (tPanning) {
        if (tMoved) noCloseUntil = Date.now() + 350;
        tPanning = false; lbImg.classList.remove('panning');
      }
      if (lbImg.hidden || tMoved || e.changedTouches.length !== 1) return;
      var t = e.changedTouches[0], now = Date.now();
      if (now - lastTap < 320 && Math.hypot(t.clientX - lastTapX, t.clientY - lastTapY) < 36) {
        e.preventDefault(); lastTap = 0; noCloseUntil = now + 350;
        setZoom(zoom > 1.05 ? 1 : 2);
      } else {
        lastTap = now; lastTapX = t.clientX; lastTapY = t.clientY;
      }
    }, { passive: false });
    lbWrap.addEventListener('touchcancel', function () {
      tPanning = false; lbImg.classList.remove('panning');
    }, { passive: true });
    lbImg.addEventListener('dragstart', function (e) { e.preventDefault(); });
    document.addEventListener('keydown', function (e) {
      if (lightbox.hidden) return;
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowLeft') goTo(current - 1);
      else if (e.key === 'ArrowRight') goTo(current + 1);
      else if (e.key === '+' || e.key === '=') setZoom(zoom + 0.25);
      else if (e.key === '-') setZoom(zoom - 0.25);
    });
  }

  fetch('data/courses.json', { cache: 'no-store' })
    .then(function (r) { if (!r.ok) throw new Error('load'); return r.json(); })
    .then(function (data) {
      var id = idFromUrl();
      var course = (data.courses || []).find(function (c) { return String(c.id) === String(id); });
      try {
        var saved = JSON.parse(localStorage.getItem('tooti-admin-courses') || '[]') || [];
        var extra = saved.filter(function (c) { return String(c.id) === String(id); })[0];
        if (extra) {
          course = Object.assign({}, course || {}, extra);
          course.name = extra.title || course.name;
          course.desc = extra.subtitle || extra.desc || course.desc;
          course.img = extra.cardImg || extra.img || extra.thumb || course.img;
          course.sessions = extra.lessons || extra.sessions || course.sessions;
        }
      } catch (e) {}
      if (!course) {
        root.innerHTML = '<div class="cd-empty"><h2>دوره پیدا نشد</h2><p>از <a href="course.html">فهرست دوره‌ها</a> دوباره انتخاب کن.</p></div>';
        return;
      }
      render(data, course);
      (function bindCdVoices() {
        var heights = [28, 52, 36, 70, 44, 88, 40, 62, 30, 78, 48, 92, 34, 66, 42, 80];
        root.querySelectorAll('[data-vn-audio]').forEach(function (audio) {
          var uid = audio.getAttribute('data-vn-audio');
          var playBtn = root.querySelector('[data-vn-play="' + uid + '"]');
          var wrapWave = root.querySelector('[data-vn-wave="' + uid + '"]');
          var wave = root.querySelector('[data-vn-bars="' + uid + '"]');
          var playedInner = root.querySelector('[data-vn-played="' + uid + '"]');
          var time = root.querySelector('[data-vn-time="' + uid + '"]');
          if (!playBtn || !wrapWave || !wave) return;
          function makeBars(target) {
            target.innerHTML = '';
            for (var n = 0; n < 56; n++) {
              var bar = document.createElement('i');
              bar.style.setProperty('--h', heights[n % heights.length] + '%');
              target.appendChild(bar);
            }
          }
          makeBars(wave);
          if (playedInner) makeBars(playedInner);
          function fmt(s) {
            s = Math.max(0, Math.floor(s || 0));
            var m = Math.floor(s / 60), r = s % 60;
            return String(m).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }) + ':' +
              String(r).padStart(2, '0').replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; });
          }
          function tick() {
            var d = audio.duration, c = audio.currentTime || 0;
            var p = (!d || !isFinite(d)) ? 0 : Math.min(1, c / d) * 100;
            wrapWave.style.setProperty('--p', p + '%');
            if (time) time.textContent = fmt(audio.paused && c < 0.1 ? (d || 0) : c);
          }
          playBtn.addEventListener('click', function () {
            if (audio.paused) { var p = audio.play(); if (p && p.catch) p.catch(function () {}); }
            else audio.pause();
          });
          audio.addEventListener('play', function () { playBtn.classList.add('is-playing'); });
          audio.addEventListener('pause', function () { playBtn.classList.remove('is-playing'); });
          audio.addEventListener('timeupdate', tick);
          audio.addEventListener('loadedmetadata', tick);
          tick();
        });
      })();
    })
    .catch(function () {
      root.innerHTML = '<div class="cd-empty"><h2>بارگذاری نشد</h2><p>برای دیدن جزئیات دوره، سایت را با سرور محلی باز کن.</p></div>';
    });
})();