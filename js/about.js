/* صفحه درباره ما — پیاده‌سازی سبک با React 18 (پشتیبانی از مسیر سال‌به‌سال و گالری تصاویر) */
(function () {
  'use strict';

  var DEFAULT_ABOUT = {
    kicker: 'آکادمی و مجموعه تخصصی طوطی نی نی',
    name: 'مهندس حسینی',
    role: 'کارشناس تکثیر، تغذیه و پرورش پرندگان زینتی',
    bio: 'بیش از یک دهه تجربه میدانی در جوجه‌کشی، تغذیه علمی و تربیت طوطی‌سانان؛ از سالن تکثیر استاندارد تا آموزش آنلاین و همراهی همیشگی کنار هنرجوها و پرنده‌دوستان.',
    avatar: 'assets/images/hosseini.jpg',
    badge: 'همراه تخصصی پرورش‌دهندگان از ۱۳۹۴ تا امروز',
    stats: [
      { num: '+۱۲', label: 'سال تجربه میدانی' },
      { num: '+۴۸۰', label: 'هنرجوی فعال' },
      { num: '+۱۵۰۰', label: 'مشتری راضی' }
    ],
    timeline: [
      {
        year: '۱۳۹۸',
        tag: 'نقطه شروع',
        title: 'شروع از سالن خانگی و ثبت داده‌های علمی',
        desc: 'آغاز کار با چند جفت قناری و عروس هلندی، ثبت دقیق تغذیه، جوجه‌آوری و بهداشت قفس به‌عنوان پایه تجربه عملی.',
        img: 'assets/images/gal-1.jpg'
      },
      {
        year: '۱۳۹۹',
        tag: 'دانش و پژوهش',
        title: 'تلفیق علوم دامی و تغذیه تخصصی',
        desc: 'تدوین فرمول‌های تغذیه متناسب با سن و نژاد طوطی‌سانان و کارآموزی در واحدهای حرفه‌ای تکثیر.',
        img: ''
      },
      {
        year: '۱۴۰۰',
        tag: 'توسعه سالن',
        title: 'راه‌اندازی سالن استاندارد با کنترل دما و رطوبت',
        desc: 'تجهیز سالن پرورش با سیستم تهویه، نورپردازی استاندارد و ثبت رکورد جوجه‌آوری پایدار برای قرقاول و طوطی‌سانان.',
        img: 'assets/images/gal-2.jpg'
      },
      {
        year: '۱۴۰۱',
        tag: 'آکادمی آنلاین',
        title: 'تأسیس آکادمی آموزشی طوطی نی نی',
        desc: 'انتشار اولین دوره‌های ویدیویی نگهداری و سخنگویی طوطی همراه با پشتیبانی مستقیم و پرسش‌وپاسخ هنرجوها.',
        img: ''
      },
      {
        year: '۱۴۰۲',
        tag: 'فروشگاه تخصصی',
        title: 'راه‌اندازی فروشگاه محصولات اصل و مکمل‌ها',
        desc: 'تأمین مستقیم پلت، دانه‌های تازه، ویتامین‌ها و اسباب‌بازی‌های ایمن با ضمانت سلامت و ارسال سریع.',
        img: 'assets/images/gal-3.jpg'
      },
      {
        year: '۱۴۰۳',
        tag: 'گسترش خدمات',
        title: 'بیش از ۴۸۰ هنرجو و مقالات رایگان هفتگی',
        desc: 'انتشار ده‌ها مقاله کاربردی رایگان و راه‌اندازی مشاوره تخصصی برای راه‌اندازی سالن‌های پرورش خانگی.',
        img: 'assets/images/gal-4.jpg'
      },
      {
        year: '۱۴۰۴ - ۱۴۰۵',
        tag: 'چشم‌انداز جدید',
        title: 'پلتفرم یکپارچه آموزش، فروشگاه و پشتیبانی آنلاین',
        desc: 'ارتقای کامل پنل کاربری، کیف پول هوشمند، دوره‌های پیشرفته و پشتیبانی لحظه‌ای برای تمام دوستداران پرندگان.',
        img: 'assets/images/gal-5.jpg'
      }
    ],
    gallery: [
      { id: 'g0', src: 'assets/images/hosseini.jpg', title: 'مهندس حسینی در مجموعه', cat: 'مجموعه و سالن' },
      { id: 'g1', src: 'assets/images/gal-1.jpg', title: 'بخش پرورش طوطی‌سانان', cat: 'پرندگان' },
      { id: 'g2', src: 'assets/images/gal-2.jpg', title: 'تجهیزات استاندارد سالن', cat: 'مجموعه و سالن' },
      { id: 'g3', src: 'assets/images/gal-3.jpg', title: 'کارگاه تغذیه و مکمل‌ها', cat: 'دوره‌ها' },
      { id: 'g4', src: 'assets/images/gal-4.jpg', title: 'نمونه جوجه‌های سالن', cat: 'پرندگان' },
      { id: 'g5', src: 'assets/images/gal-5.jpg', title: 'ثبت دوره‌های آموزشی جدید', cat: 'دوره‌ها' }
    ]
  };

  function loadAboutData() {
    try {
      var raw = JSON.parse(localStorage.getItem('tooti-about-data') || 'null');
      if (raw && typeof raw === 'object') {
        return {
          kicker: raw.kicker || DEFAULT_ABOUT.kicker,
          name: raw.name || DEFAULT_ABOUT.name,
          role: raw.role || DEFAULT_ABOUT.role,
          bio: raw.bio || DEFAULT_ABOUT.bio,
          avatar: raw.avatar || DEFAULT_ABOUT.avatar,
          badge: raw.badge || DEFAULT_ABOUT.badge,
          stats: Array.isArray(raw.stats) && raw.stats.length ? raw.stats : DEFAULT_ABOUT.stats,
          timeline: Array.isArray(raw.timeline) && raw.timeline.length ? raw.timeline : DEFAULT_ABOUT.timeline,
          gallery: Array.isArray(raw.gallery) && raw.gallery.length ? raw.gallery : DEFAULT_ABOUT.gallery
        };
      }
    } catch (e) {}
    return DEFAULT_ABOUT;
  }

  function AboutApp() {
    var data = loadAboutData();
    var yearState = React.useState('all');
    var activeYear = yearState[0];
    var setActiveYear = yearState[1];

    var catState = React.useState('همه');
    var activeCat = catState[0];
    var setActiveCat = catState[1];

    var lbState = React.useState(-1);
    var lbIdx = lbState[0];
    var setLbIdx = lbState[1];

    var h = React.createElement;

    var years = data.timeline.map(function (t) { return t.year; });
    var visibleTimeline = activeYear === 'all'
      ? data.timeline
      : data.timeline.filter(function (t) { return t.year === activeYear; });

    var cats = ['همه'];
    data.gallery.forEach(function (g) {
      if (g.cat && cats.indexOf(g.cat) === -1) cats.push(g.cat);
    });
    var visibleGallery = activeCat === 'همه'
      ? data.gallery
      : data.gallery.filter(function (g) { return g.cat === activeCat; });

    React.useEffect(function () {
      if (lbIdx < 0) return;
      function onKey(e) {
        if (e.key === 'Escape') setLbIdx(-1);
        else if (e.key === 'ArrowLeft') setLbIdx(function (i) { return (i + 1) % visibleGallery.length; });
        else if (e.key === 'ArrowRight') setLbIdx(function (i) { return (i - 1 + visibleGallery.length) % visibleGallery.length; });
      }
      window.addEventListener('keydown', onKey);
      return function () { window.removeEventListener('keydown', onKey); };
    }, [lbIdx, visibleGallery.length]);

    return h('div', { className: 'ab-wrap' },
      // ۱) هیرو درباره ما
      h('section', { className: 'ab-hero' },
        h('div', { className: 'ab-hero-grid' },
          h('div', { className: 'ab-hero-copy' },
            h('span', { className: 'ab-kicker' }, '🦜 ' + data.kicker),
            h('h1', null, data.name),
            h('p', { className: 'ab-role' }, data.role),
            h('p', { className: 'ab-lead' }, data.bio),
            h('div', { className: 'ab-stats' },
              data.stats.map(function (st, idx) {
                return h('div', { className: 'ab-stat', key: idx },
                  h('strong', null, st.num),
                  h('span', null, st.label)
                );
              })
            )
          ),
          h('div', { className: 'ab-portrait' },
            h('img', { src: data.avatar, alt: data.name }),
            h('div', { className: 'ab-portrait-badge' }, data.badge)
          )
        )
      ),

      // ۲) مسیر کاری سال‌به‌سال
      h('section', { id: 'abTimelineSec' },
        h('div', { className: 'ab-sec-head' },
          h('div', null,
            h('small', null, 'مسیر کاری ما'),
            h('h2', null, 'هر سال بر طوطی نی نی چه گذشت؟')
          )
        ),
        h('div', { className: 'ab-year-tabs', role: 'tablist', 'aria-label': 'فیلتر سال' },
          h('button', {
            type: 'button',
            className: 'ab-year-pill' + (activeYear === 'all' ? ' is-on' : ''),
            onClick: function () { setActiveYear('all'); }
          }, 'همه سال‌ها'),
          years.map(function (yr) {
            return h('button', {
              key: yr,
              type: 'button',
              className: 'ab-year-pill' + (activeYear === yr ? ' is-on' : ''),
              onClick: function () { setActiveYear(yr); }
            }, yr);
          })
        ),
        h('div', { className: 'ab-tl-grid' },
          visibleTimeline.map(function (item, idx) {
            return h('article', { className: 'ab-tl-card', key: item.year + '-' + idx },
              h('div', { className: 'ab-tl-top' },
                h('span', { className: 'ab-tl-year' }, item.year),
                item.tag ? h('span', { className: 'ab-tl-tag' }, item.tag) : null
              ),
              item.img ? h('img', { className: 'ab-tl-img', src: item.img, alt: item.title, loading: 'lazy' }) : null,
              h('h3', null, item.title),
              h('p', null, item.desc)
            );
          })
        )
      ),

      // ۳) گالری تصاویر
      h('section', { id: 'abGallerySec' },
        h('div', { className: 'ab-sec-head' },
          h('div', null,
            h('small', null, 'آکادمی و مجموعه از نزدیک'),
            h('h2', null, 'گالری تصاویر')
          ),
          h('div', { className: 'ab-year-tabs', style: { marginBottom: 0 } },
            cats.map(function (c) {
              return h('button', {
                key: c,
                type: 'button',
                className: 'ab-year-pill' + (activeCat === c ? ' is-on' : ''),
                onClick: function () { setActiveCat(c); setLbIdx(-1); }
              }, c);
            })
          )
        ),
        h('div', { className: 'ab-gal-grid' },
          visibleGallery.map(function (g, idx) {
            return h('button', {
              key: g.id || idx,
              type: 'button',
              className: 'ab-gal-card',
              onClick: function () { setLbIdx(idx); },
              'aria-label': g.title || 'تصویر گالری'
            },
              h('img', { src: g.src, alt: g.title || 'گالری', loading: 'lazy' }),
              h('div', { className: 'ab-gal-cap' },
                h('strong', null, g.title || 'تصویر مجموعه'),
                g.cat ? h('small', null, g.cat) : null
              )
            );
          })
        )
      ),

      // لایت‌باکس تصویر
      (lbIdx >= 0 && visibleGallery[lbIdx]) ? h('div', {
        className: 'ab-lb',
        role: 'dialog',
        'aria-modal': 'true',
        onClick: function (e) { if (e.target.classList.contains('ab-lb')) setLbIdx(-1); }
      },
        h('div', { className: 'ab-lb-box' },
          h('button', { type: 'button', className: 'ab-lb-close', onClick: function () { setLbIdx(-1); }, 'aria-label': 'بستن' }, '✕'),
          h('div', { className: 'ab-lb-stage' },
            h('img', { src: visibleGallery[lbIdx].src, alt: visibleGallery[lbIdx].title || '' })
          ),
          h('div', { className: 'ab-lb-foot' },
            h('strong', null, visibleGallery[lbIdx].title || ''),
            h('div', { className: 'ab-lb-nav' },
              h('button', {
                type: 'button',
                className: 'ab-lb-btn',
                onClick: function () { setLbIdx((lbIdx - 1 + visibleGallery.length) % visibleGallery.length); }
              }, '→ قبلی'),
              h('button', {
                type: 'button',
                className: 'ab-lb-btn',
                onClick: function () { setLbIdx((lbIdx + 1) % visibleGallery.length); }
              }, 'بعدی ←')
            )
          )
        )
      ) : null
    );
  }

  function mountCustomHtml(rootEl) {
    try {
      var custom = JSON.parse(localStorage.getItem('tooti-about-custom') || 'null');
      if (!custom || !custom.enabled || !custom.html || !String(custom.html).trim()) return false;
      var rawHtml = String(custom.html);
      var isFullDoc = /<\s*(?:!doctype|html|head|body)\b/i.test(rawHtml);
      var docHtml = isFullDoc
        ? rawHtml
        : ('<!DOCTYPE html><html lang="fa" dir="rtl"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;font-family:Vazirmatn,sans-serif;}</style></head><body>' + rawHtml + '</body></html>');
      rootEl.innerHTML = '';
      var frame = document.createElement('iframe');
      frame.id = 'abCustomFrame';
      frame.title = 'درباره ما';
      frame.style.cssText = 'width:100%;border:0;display:block;min-height:70vh;background:transparent;';
      frame.srcdoc = docHtml;
      frame.addEventListener('load', function () {
        try {
          var doc = frame.contentDocument || (frame.contentWindow && frame.contentWindow.document);
          if (!doc) return;
          var syncH = function () {
            var h = Math.max(
              doc.documentElement ? doc.documentElement.scrollHeight : 0,
              doc.body ? doc.body.scrollHeight : 0,
              520
            );
            frame.style.height = h + 'px';
          };
          syncH();
          setTimeout(syncH, 250);
          setTimeout(syncH, 900);
        } catch (e2) {}
      });
      rootEl.appendChild(frame);
      return true;
    } catch (e) {
      return false;
    }
  }

  function mount() {
    var rootEl = document.getElementById('aboutRoot');
    if (!rootEl) return;
    if (mountCustomHtml(rootEl)) return;
    if (window.React && window.ReactDOM && typeof window.ReactDOM.createRoot === 'function') {
      window.ReactDOM.createRoot(rootEl).render(window.React.createElement(AboutApp));
    } else if (window.React && window.ReactDOM && typeof window.ReactDOM.render === 'function') {
      window.ReactDOM.render(window.React.createElement(AboutApp), rootEl);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
