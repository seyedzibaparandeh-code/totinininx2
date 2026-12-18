(function () {
  'use strict';
  var CART_KEY = 'tooti-cart-items';
  var COUPON_KEY = 'tooti-cart-coupon';
  var ORDER_KEY = 'tooti-cart-order';
  var INFO_KEY = 'tooti-checkout-info';
  var CARD_NO = '6037997588123344';
  var MONTHS = ['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];
  var WEEK = ['ش','ی','د','س','چ','پ','ج'];
  var CODES = {
    TOOTI10: { kind: 'pct', value: 10, label: '۱۰٪ تخفیف' },
    TOOTI50: { kind: 'fix', value: 50000, label: '۵۰٬۰۰۰ تومان تخفیف' }
  };

  var IRAN = {
    "آذربایجان شرقی": ["تبریز","مراغه","مرند","اهر","شبستر","سراب","بناب","میانه","عجب‌شیر","آذرشهر","اسکو","هشترود","بستان‌آباد","جلفا","کلیبر","هریس","ملکان","خداآفرین","چاراویماق","ورزقان"],
    "آذربایجان غربی": ["ارومیه","خوی","مهاباد","بوکان","میاندوآب","سلماس","پیرانشهر","نقده","تکاب","ماکو","سردشت","شاهین‌دژ","اشنویه","چالدران","پلدشت","شوط","چایپاره","باروق"],
    "اردبیل": ["اردبیل","پارس‌آباد","مشگین‌شهر","خلخال","گرمی","بیله‌سوار","نمین","نیر","کوثر","سرعین","اصلاندوز","انگوت"],
    "اصفهان": ["اصفهان","کاشان","خمینی‌شهر","نجف‌آباد","شاهین‌شهر","فلاورجان","مبارکه","زرین‌شهر","لنجان","گلپایگان","نطنز","نائین","اردستان","خوانسار","سمیرم","شهرضا","دهاقان","فریدن","فریدون‌شهر","چادگان","بوئین و میاندشت","خور و بیابانک","آران و بیدگل","تیران و کرون","برخوار"],
    "البرز": ["کرج","فردیس","نظرآباد","هشتگرد","محمدشهر","ماهدشت","اشتهارد","طالقان","چهارباغ","گرمدره","کمال‌شهر","مشکین‌دشت"],
    "ایلام": ["ایلام","دهلران","آبدانان","ایوان","مهران","دره‌شهر","سرابله","بدره","چرداول","ملکشاهی","هلیلان"],
    "بوشهر": ["بوشهر","برازجان","گناوه","کنگان","عسلویه","خورموج","جم","دیر","دیلم","اهرم","سیراف","آبپخش","سعدآباد","کاکی","ریز","بندر دیر"],
    "تهران": ["تهران","اسلامشهر","شهریار","قدس","ملارد","رباط‌کریم","پاکدشت","ورامین","قرچک","پردیس","دماوند","فیروزکوه","پیشوا","ری","لواسان","فشم","بومهن","رودهن","آبعلی","حسن‌آباد","باقرشهر","چهاردانگه","گلستان","نسیم‌شهر","اندیشه","پرند","صالح‌آباد","کهریزک","شاهدشهر","صباشهر","وحیدیه"],
    "چهارمحال و بختیاری": ["شهرکرد","بروجن","فارسان","لردگان","کیان","سامان","بن","اردل","کوهرنگ","خانمیرزا","گندمان","شلمزار","نافچ"],
    "خراسان جنوبی": ["بیرجند","قائن","طبس","فردوس","نهبندان","سربیشه","بشرویه","خوسف","درمیان","زیرکوه","سرایان","آیسک"],
    "خراسان رضوی": ["مشهد","نیشابور","سبزوار","تربت‌حیدریه","کاشمر","قوچان","تربت‌جام","تایباد","چناران","سرخس","گناباد","خواف","درگز","فریمان","بردسکن","رشتخوار","خلیل‌آباد","مه ولات","زاوه","فیروزه","جغتای","خوشاب","باخرز","طرقبه","شاندیز","گلبهار","بینالود"],
    "خراسان شمالی": ["بجنورد","شیروان","اسفراین","آشخانه","فاروج","جاجرم","گرمه","راز و جرگلان","پیش‌قلعه"],
    "خوزستان": ["اهواز","آبادان","خرمشهر","دزفول","اندیمشک","ماهشهر","بهبهان","شوشتر","ایذه","شوش","رامهرمز","مسجدسلیمان","شادگان","بندر امام خمینی","امیدیه","هندیجان","لالی","گتوند","رامشیر","هفتکل","باوی","کارون","حمیدیه","آغاجاری","باغ‌ملک"],
    "زنجان": ["زنجان","ابهر","خدابنده","خرمدره","قیدار","ماه‌نشان","ایجرود","سلطانیه","دندی","آب‌بر"],
    "سمنان": ["سمنان","شاهرود","دامغان","گرمسار","مهدی‌شهر","ایوانکی","آرادان","میامی","سرخه","بسطام","شهمیرزاد"],
    "سیستان و بلوچستان": ["زاهدان","زابل","چابهار","ایرانشهر","خاش","سراوان","کنارک","نیک‌شهر","سرباز","میرجاوه","دلگان","مهرستان","قصرقند","فنوج","سیب و سوران","راسک","هیرمند","نیمروز","زهک","گلشن","بمپور"],
    "فارس": ["شیراز","مرودشت","جهرم","کازرون","لار","فسا","داراب","نی‌ریز","آباده","فیروزآباد","اقلید","لامرد","ممسنی","کوار","خرامه","سروستان","زرین‌دشت","استهبان","گراش","خنج","قیر و کارزین","بوانات","پاسارگاد","رستم","فراشبند","ارسنجان","بیضا","کوهچنار"],
    "قزوین": ["قزوین","الوند","تاکستان","آبیک","محمدیه","بوئین‌زهرا","آوج","اسفرورین","شال","دانسفهان","اقبالیه","محمودآباد نمونه"],
    "قم": ["قم","جعفریه","کهک","دستجرد","سلفچگان","قنوات"],
    "کردستان": ["سنندج","سقز","مریوان","بانه","قروه","کامیاران","بیجار","دیواندره","دهگلان","سروآباد","کانی‌دینار"],
    "کرمان": ["کرمان","سیرجان","رفسنجان","جیرفت","بم","زرند","کهنوج","شهربابک","بردسیر","بافت","عنبرآباد","راور","منوجان","قلعه‌گنج","فهرج","نرماشیر","ارزوئیه","رابر","انار","فاریاب","گلباف","ماهان","چترود"],
    "کرمانشاه": ["کرمانشاه","اسلام‌آباد غرب","سنقر","کنگاور","هرسین","جوانرود","پاوه","سرپل ذهاب","گیلانغرب","صحنه","روانسر","ثلاث باباجانی","قصر شیرین","دالاهو","نودشه"],
    "کهگیلویه و بویراحمد": ["یاسوج","دوگنبدان","دهدشت","لیکک","چرام","باشت","لنده","سی‌سخت","پاتاوه","دیشموک"],
    "گلستان": ["گرگان","گنبد کاووس","علی‌آباد کتول","بندرترکمن","آق‌قلا","کردکوی","مینودشت","کلاله","آزادشهر","رامیان","گالیکش","گمیشان","مراوه‌تپه","بندر گز","فاضل‌آباد"],
    "گیلان": ["رشت","بندرانزلی","لاهیجان","لنگرود","آستارا","رودسر","فومن","صومعه‌سرا","تالش","آستانه اشرفیه","رودبار","سیاهکل","ماسال","شفت","املش","رضوانشهر","منجیل","رودبار","کلاچای","چابکسر","هشتپر","اسالم"],
    "لرستان": ["خرم‌آباد","بروجرد","دورود","الیگودرز","کوهدشت","نورآباد","ازنا","الشتر","پلدختر","معمولان","چگنی","رومشکان","بیرانشهر"],
    "مازندران": ["ساری","بابل","آمل","قائم‌شهر","تنکابن","چالوس","بابلسر","بهشهر","نکا","نوشهر","رامسر","فریدونکنار","جویبار","محمودآباد","نور","عباس‌آباد","سوادکوه","گلوگاه","سیمرغ","کلاردشت","کیاسر","پل سفید","شیرگاه","ایزدشهر","رویان","سلمان‌شهر"],
    "مرکزی": ["اراک","ساوه","خمین","محلات","دلیجان","شازند","تفرش","آشتیان","کمیجان","فراهان","خنداب","میلاجرد","پرندک","مامونیه"],
    "هرمزگان": ["بندرعباس","میناب","قشم","کیش","بندر لنگه","حاجی‌آباد","رودان","بستک","پارسیان","خمیر","جاسک","سیریک","بشاگرد","فین","کنگ","هرمز","سوزا","درگهان"],
    "همدان": ["همدان","ملایر","نهاوند","تویسرکان","کبودرآهنگ","رزن","اسدآباد","بهار","فامنین","قروه درجزین","لالجین","مریانج","جورقان"],
    "یزد": ["یزد","میبد","اردکان","مهریز","بافق","ابرکوه","تفت","اشکذر","هرات","بهاباد","زارچ","ندوشن"]
  };
  var calY = 1404, calM = 1, calOpen = false, calSel = null;

  function $(id) { return document.getElementById(id); }
  function toEn(s) {
    return String(s == null ? '' : s)
      .replace(/[۰-۹]/g, function (d) { return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)); })
      .replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); });
  }
  function faNum(n) {
    return String(n).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; });
  }
  function faMoney(n) {
    return (Number(n) || 0).toLocaleString('fa-IR') + ' تومان';
  }
  function esc(t) {
    return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function toast(msg) {
    var el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast.t);
    toast.t = setTimeout(function () { el.classList.remove('show'); }, 2400);
  }
  function readJson(key, fallback) {
    try {
      var v = JSON.parse(localStorage.getItem(key) || 'null');
      return v == null ? fallback : v;
    } catch (e) { return fallback; }
  }
  function writeJson(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }
  function loadItems() {
    var list = readJson(CART_KEY, []);
    if (!Array.isArray(list)) list = [];
    return list.filter(function (it) { return it && it.name; }).map(function (it) {
      return Object.assign({}, it, {
        qty: Math.max(1, Math.floor(Number(toEn(it.qty)) || 1)),
        price: Math.max(0, Number(it.price) || 0),
        old: Math.max(0, Number(it.old) || 0)
      });
    });
  }
  function saveItems(items) {
    writeJson(CART_KEY, items);
    try {
      localStorage.setItem('tooti-cart', String(items.reduce(function (s, it) { return s + it.qty; }, 0)));
    } catch (e) {}
    document.dispatchEvent(new CustomEvent('tooti-cart-changed'));
  }
  function maxQty(it) {
    var settings = window.tootiCartSettings || { maxQty: 99, courseMaxQty: 1 };
    if (it && /course/.test(it.kind || '')) return 1;
    var n = Number(it && it.maxQty);
    if (!Number.isFinite(n) || n < 1) n = Number(settings.maxQty) || 99;
    return Math.max(1, Math.floor(n));
  }
  function offPct(it) {
    if (!(it.old > it.price)) return 0;
    return Math.max(1, Math.round((it.old - it.price) / it.old * 100));
  }
  function lineSave(it) {
    var unit = it.old > it.price ? it.old - it.price : Number(it.save) || 0;
    return Math.max(0, unit) * it.qty;
  }
  function orderNo() {
    var id = localStorage.getItem(ORDER_KEY);
    if (id) return id;
    id = 'TN-' + String(Date.now()).slice(-8);
    try { localStorage.setItem(ORDER_KEY, id); } catch (e) {}
    return id;
  }
  function evalCoupon(gross, code, items) {
    var clean = String(code || '').trim().toUpperCase();
    if (!clean || gross <= 0) return { off: 0, ok: false, msg: '' };
    items = items || [];
    try {
      var usedMap = JSON.parse(localStorage.getItem('tooti-used-coupons') || '{}') || {};
      var sessU = null;
      try { sessU = JSON.parse(localStorage.getItem('tooti-session') || 'null'); } catch (eSu) {}
      var uKeys = [];
      if (sessU && sessU.phone) uKeys.push(sessU.phone);
      if (sessU && sessU.email) uKeys.push(sessU.email);
      var ckPh = $('ckPhone') ? String($('ckPhone').value || '').trim() : '';
      if (ckPh) uKeys.push(ckPh);
      for (var uk = 0; uk < uKeys.length; uk++) {
        if (usedMap[uKeys[uk] + ':' + clean]) {
          return { off: 0, ok: false, msg: 'شما قبلاً از این کد تخفیف استفاده کرده‌اید' };
        }
      }
    } catch (eU) {}
    try {
      var list = JSON.parse(localStorage.getItem('tooti-discounts') || '[]');
      if (Array.isArray(list)) {
        var found = list.filter(function (c) {
          return c && c.active !== false && c.rewardType !== 'wallet' && String(c.code || '').trim().toUpperCase() === clean;
        })[0];
        if (found) {
          if (found.minCartEnabled && gross < (Number(found.minCartAmount) || 0)) {
            return { off: 0, ok: false, msg: 'حداقل مبلغ خرید برای این کد ' + faMoney(found.minCartAmount) + ' است' };
          }
          if (found.userScope === 'specific') {
            var sess = null;
            try { sess = JSON.parse(localStorage.getItem('tooti-session') || 'null'); } catch (eS) {}
            var who = sess ? (sess.phone || sess.email || '') : '';
            var uList = Array.isArray(found.targetUsers) ? found.targetUsers : [];
            if (!who || uList.indexOf(who) === -1) {
              return { off: 0, ok: false, msg: 'این کد تخفیف فقط برای کاربران مشخص فعال است' };
            }
          }
          var base = gross;
          if (found.itemScope === 'cats') {
            var cats = Array.isArray(found.targetCats) ? found.targetCats : [];
            base = items.reduce(function (s, it) {
              var prefix = (it.type === 'دوره' || it.kind === 'course') ? 'course:' : 'shop:';
              var match = cats.indexOf(prefix + (it.cat || '')) !== -1 || cats.indexOf(String(it.cat || '')) !== -1;
              return s + (match ? it.price * it.qty : 0);
            }, 0);
            if (base <= 0) return { off: 0, ok: false, msg: 'این کد شامل دسته‌بندی کالاهای سبد شما نمی‌شود' };
          } else if (found.itemScope === 'items') {
            var tItems = Array.isArray(found.targetItems) ? found.targetItems : [];
            base = items.reduce(function (s, it) {
              var prefix = (it.type === 'دوره' || it.kind === 'course') ? 'c:' : 'p:';
              var match = tItems.indexOf(prefix + it.id) !== -1 || tItems.indexOf(String(it.id)) !== -1;
              return s + (match ? it.price * it.qty : 0);
            }, 0);
            if (base <= 0) return { off: 0, ok: false, msg: 'این کد شامل کالاهای انتخابی سبد شما نمی‌شود' };
          }
          var off = Math.round(base * (Number(found.percent) || 0) / 100);
          return { off: off, ok: off > 0, msg: 'تخفیف ' + faNum(found.percent || 0) + '٪ اعمال شد' };
        }
      }
    } catch (e) {}
    var rule = CODES[clean];
    if (!rule) return { off: 0, ok: false, msg: 'کد تخفیف معتبر نیست' };
    var offVal = rule.kind === 'pct' ? Math.round(gross * rule.value / 100) : Math.min(gross, rule.value);
    return { off: offVal, ok: offVal > 0, msg: rule.label + ' اعمال شد' };
  }
  function couponOff(gross, code) {
    return evalCoupon(gross, code, loadItems()).off;
  }

  function div(a, b) { return Math.floor(a / b); }
  function jalaliToGregorian(jy, jm, jd) {
    var gy = jy <= 979 ? 621 : 1600;
    jy -= jy <= 979 ? 0 : 979;
    var days = 365 * jy + div(jy, 33) * 8 + div((jy % 33 + 3), 4);
    for (var i = 0; i < jm - 1; ++i) days += i < 6 ? 31 : 30;
    days += jd - 1;
    var gDays = days + (jy <= 979 ? 79 : 365 * 979 + div(979, 33) * 8 + 2);
    gy += 400 * div(gDays, 146097);
    gDays %= 146097;
    var leap = true;
    if (gDays >= 36525) {
      gDays--;
      gy += 100 * div(gDays, 36524);
      gDays %= 36524;
      if (gDays >= 365) gDays++;
      else leap = false;
    }
    gy += 4 * div(gDays, 1461);
    gDays %= 1461;
    if (gDays >= 366) {
      leap = false;
      gDays--;
      gy += div(gDays, 365);
      gDays %= 365;
    }
    var gd = gDays + 1;
    var sal = [0, 31, (leap ? 29 : 28), 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    var gm = 0;
    for (gm = 1; gm <= 12 && gd > sal[gm]; gm++) gd -= sal[gm];
    return { gy: gy, gm: gm, gd: gd };
  }
  function gregorianToJalali(gy, gm, gd) {
    var gDays = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
    var gy2 = gm > 2 ? gy + 1 : gy;
    var days = 355666 + (365 * gy) + div(gy2 + 3, 4) - div(gy2 + 99, 100) + div(gy2 + 399, 400) + gd + gDays[gm - 1];
    var jy = -1595 + 33 * div(days, 12053);
    days %= 12053;
    jy += 4 * div(days, 1461);
    days %= 1461;
    if (days > 365) {
      jy += div(days - 1, 365);
      days = (days - 1) % 365;
    }
    var jm, jd;
    if (days < 186) { jm = 1 + div(days, 31); jd = 1 + (days % 31); }
    else { jm = 7 + div(days - 186, 30); jd = 1 + ((days - 186) % 30); }
    return { jy: jy, jm: jm, jd: jd };
  }
  function todayJ() {
    var n = new Date();
    return gregorianToJalali(n.getFullYear(), n.getMonth() + 1, n.getDate());
  }
  function monthLen(jy, jm) {
    if (jm <= 6) return 31;
    if (jm <= 11) return 30;
    var g = jalaliToGregorian(jy + 1, 1, 1);
    var p = jalaliToGregorian(jy, 1, 1);
    var diff = (Date.UTC(g.gy, g.gm - 1, g.gd) - Date.UTC(p.gy, p.gm - 1, p.gd)) / 86400000;
    return diff === 366 ? 30 : 29;
  }
  function fmtJ(j) {
    return faNum(j.jy) + '/' + faNum(String(j.jm).padStart(2, '0')) + '/' + faNum(String(j.jd).padStart(2, '0'));
  }
  function firstWeekday(jy, jm) {
    var g = jalaliToGregorian(jy, jm, 1);
    var d = new Date(g.gy, g.gm - 1, g.gd).getDay();
    return (d + 1) % 7;
  }
  function parseJDate(s) {
    var p = toEn(s || '').split(/[^\d]+/).filter(Boolean);
    if (p.length < 3) return null;
    var jy = Number(p[0]), jm = Number(p[1]), jd = Number(p[2]);
    if (!jy || !jm || !jd) return null;
    return { jy: jy, jm: jm, jd: jd };
  }
  function paintCal() {
    var box = $('ckCal');
    if (!box) return;
    var t = todayJ();
    var html = '<div class="ck-cal-head"><button type="button" data-cal="pm" aria-label="ماه قبل">‹</button><span>' +
      MONTHS[calM - 1] + ' ' + faNum(calY) + '</span><button type="button" data-cal="nm" aria-label="ماه بعد">›</button></div>';
    html += '<div class="ck-cal-grid">';
    WEEK.forEach(function (w) { html += '<b>' + w + '</b>'; });
    var skip = firstWeekday(calY, calM);
    var len = monthLen(calY, calM);
    var i;
    for (i = 0; i < skip; i++) html += '<button type="button" disabled></button>';
    for (i = 1; i <= len; i++) {
      var cls = [];
      if (t.jy === calY && t.jm === calM && t.jd === i) cls.push('is-today');
      if (calSel && calSel.jy === calY && calSel.jm === calM && calSel.jd === i) cls.push('is-on');
      html += '<button type="button" data-day="' + i + '"' + (cls.length ? ' class="' + cls.join(' ') + '"' : '') + '>' + faNum(i) + '</button>';
    }
    html += '</div>';
    box.innerHTML = html;
  }
  function openCal() {
    var t = todayJ();
    calSel = parseJDate($('ckPayDate') && $('ckPayDate').value);
    if (calSel) { calY = calSel.jy; calM = calSel.jm; }
    else { calY = t.jy; calM = t.jm; }
    calOpen = true;
    paintCal();
    var box = $('ckCal');
    if (box) box.hidden = false;
  }
  function closeCal() {
    calOpen = false;
    var box = $('ckCal');
    if (box) box.hidden = true;
  }

  function setPane(name, fromBack) {
    var order = ['cart', 'info', 'pay'];
    var idx = order.indexOf(name);
    if (fromBack !== true && window.tnBack) {
      if (name === 'cart') {
        window.tnBack.pop('cart-step-3');
        window.tnBack.pop('cart-step-2');
      } else if (name === 'info') {
        window.tnBack.pop('cart-step-3');
        if (!window.tnBack.has('cart-step-2')) {
          window.tnBack.push('cart-step-2', function () { setPane('cart', true); });
        }
      } else if (name === 'pay') {
        if (!window.tnBack.has('cart-step-2')) {
          window.tnBack.push('cart-step-2', function () { setPane('cart', true); });
        }
        window.tnBack.push('cart-step-3', function () { setPane('info', true); });
      }
    }
    document.querySelectorAll('.ck-step').forEach(function (t) {
      var i = order.indexOf(t.dataset.pane);
      t.classList.toggle('is-on', t.dataset.pane === name);
      t.classList.toggle('is-done', i >= 0 && i < idx);
    });
    document.querySelectorAll('.ck-pane').forEach(function (p) {
      var on = p.id === 'pane-' + name;
      p.classList.toggle('is-on', on);
      p.hidden = !on;
    });
    if ($('ckNext')) {
      $('ckNext').hidden = false;
      $('ckNext').classList.toggle('is-ghost', name === 'pay');
      $('ckNext').disabled = name === 'pay';
    }
    if ($('ckPrev')) {
      $('ckPrev').hidden = false;
      var pTxt = $('ckPrevTxt');
      if (pTxt) pTxt.textContent = name === 'cart' ? 'بازگشت به فروشگاه' : 'مرحله قبل';
      else $('ckPrev').textContent = name === 'cart' ? 'بازگشت به فروشگاه' : 'مرحله قبل';
    }
  }

  function fillCities(prov, selected) {
    var city = $('ckCity');
    if (!city) return;
    var list = IRAN[prov] || [];
    city.disabled = !list.length;
    city.innerHTML = list.length
      ? '<option value="">انتخاب شهر</option>' + list.map(function (c) {
          return '<option value="' + c + '"' + (c === selected ? ' selected' : '') + '>' + c + '</option>';
        }).join('')
      : '<option value="">ابتدا استان را انتخاب کنید</option>';
  }

  function fillProvinces(selected) {
    var el = $('ckProv');
    if (!el) return;
    var names = Object.keys(IRAN);
    el.innerHTML = '<option value="">انتخاب استان</option>' + names.map(function (p) {
      return '<option value="' + p + '"' + (p === selected ? ' selected' : '') + '>' + p + '</option>';
    }).join('');
  }

  function markReq() {
    var ok = true;
    ['ckName','ckPhone','ckProv','ckCity','ckPostal','ckStreet'].forEach(function (id) {
      var inp = $(id);
      var lab = document.querySelector('label[data-req="' + id + '"]');
      var empty = !inp || !String(inp.value || '').trim();
      if (lab) lab.classList.toggle('is-bad', empty);
      if (empty) ok = false;
    });
    return ok;
  }

  function infoOk() {
    var info = readJson(INFO_KEY, {}) || {};
    return !!(info.name && info.phone && info.province && info.city && info.postal && info.street);
  }

  function persistInfo() {
    writeJson(INFO_KEY, {
      name: ($('ckName') && $('ckName').value.trim()) || '',
      phone: ($('ckPhone') && $('ckPhone').value.trim()) || '',
      email: '',
      province: ($('ckProv') && $('ckProv').value.trim()) || '',
      city: ($('ckCity') && $('ckCity').value.trim()) || '',
      street: ($('ckStreet') && $('ckStreet').value.trim()) || '',
      postal: ($('ckPostal') && $('ckPostal').value.trim()) || '',
      payNote: ($('ckPayNote') && $('ckPayNote').value.trim()) || '',
      payDate: ($('ckPayDate') && $('ckPayDate').value) || '',
      payWay: ($('ckWayCard') && $('ckWayCard').checked) ? 'card' : 'online',
      shipId: selectedShipId || ''
    });
  }

  function fillUser() {
    var sess = readJson('tooti-session', null);
    var users = readJson('tooti-users', {}) || {};
    var u = {};
    if (sess && sess.phone) u = users[sess.phone] || users[sess.email] || {};
    if (!u.first && users['zipaparandeh@gmail.com'] && sess && (sess.email === 'zipaparandeh@gmail.com' || sess.phone === 'zipaparandeh@gmail.com' || sess.phone === '09121234567')) {
      u = users['zipaparandeh@gmail.com'];
    }
    var info = readJson(INFO_KEY, {}) || {};
    var name = info.name || [u.first, u.last].filter(Boolean).join(' ') || (sess && sess.name) || '';
    var phone = info.phone || u.phone || (sess && sess.phone && String(sess.phone).indexOf('@') < 0 ? sess.phone : '') || '';
    var email = info.email || u.email || (sess && sess.email) || '';
    var line = '';
    if (u.addresses && u.addresses[0]) line = u.addresses[0].line || '';
    if ($('ckName')) $('ckName').value = name;
    if ($('ckPhone')) $('ckPhone').value = phone;

    fillProvinces(info.province || '');
    fillCities(info.province || '', info.city || '');
    if ($('ckStreet')) $('ckStreet').value = info.street || line;
    if ($('ckPostal')) $('ckPostal').value = info.postal || '';
    if ($('ckPayNote')) $('ckPayNote').value = info.payNote || '';
    if ($('ckPayDate') && info.payDate) $('ckPayDate').value = info.payDate;
  }

  var selectedShipId = '';

  function getDefaultShippingMethods() {
    return [
      {
        id: 'tipax',
        title: 'شرکت تیپاکس',
        mode: 'postpaid',
        cost: 0,
        maxCart: 0,
        desc: 'هزینه ارسال پس‌کرایه می‌شود و شما موقع دریافت بسته پرداخت می‌کنید.',
        enabled: true
      },
      {
        id: 'pishtaz',
        title: 'پست پیشتاز',
        mode: 'fixed',
        cost: 180000,
        maxCart: 2000000,
        desc: 'هزینه پست پیشتاز به سراسر کشور ۱۸۰٬۰۰۰ تومان است.',
        enabled: true
      },
      {
        id: 'chapar',
        title: 'باربری (چاپار)',
        mode: 'postpaid',
        cost: 0,
        maxCart: 0,
        desc: 'هزینه ارسال پس‌کرایه می‌شود و شما موقع دریافت بسته پرداخت می‌کنید.',
        enabled: true
      }
    ];
  }

  function loadShippingMethods() {
    try {
      var raw = JSON.parse(localStorage.getItem('tooti-shipping-settings') || 'null');
      if (Array.isArray(raw) && raw.length) {
        var en = raw.filter(function (m) { return m && m.enabled !== false; });
        if (en.length) return en;
      }
    } catch (e) {}
    return getDefaultShippingMethods();
  }

  function isShipEligible(m, gross) {
    if (!m || m.enabled === false) return false;
    var lim = Number(m.maxCart) || 0;
    return !(lim > 0 && gross > lim);
  }

  function getActiveShipMethod(gross) {
    if (!selectedShipId) return null;
    var list = loadShippingMethods();
    var chosen = list.find(function (m) { return m.id === selectedShipId && isShipEligible(m, gross); });
    if (!chosen) {
      selectedShipId = '';
      return null;
    }
    return chosen;
  }

  function loadFreeShipMin() {
    try {
      var v = localStorage.getItem('tooti-shipping-free-min');
      if (v !== null && v !== '') return Math.max(0, Number(v) || 0);
    } catch (e) {}
    return 7000000;
  }

  function loadFreeShipMsg() {
    try {
      var s = localStorage.getItem('tooti-shipping-free-msg');
      if (s !== null && s.trim() !== '') return s.trim();
    } catch (e) {}
    return 'به پاس تشکر از خریدتون، سفارش شما رایگان ارسال میشه خدمتتون';
  }

  function getShipCost(m) {
    if (!m || m.mode !== 'fixed') return 0;
    return Math.max(0, Number(m.cost) || 0);
  }

  function renderShipping(gross, isFreeShip) {
    var sec = $('ckShipSection');
    var boxes = $('ckShipBoxes');
    var note = $('ckShipNote');
    if (!sec || !boxes) return null;
    var list = loadShippingMethods();
    var active = isFreeShip ? null : getActiveShipMethod(gross);
    boxes.innerHTML = list.map(function (m) {
      var ok = !isFreeShip && isShipEligible(m, gross);
      var on = active && active.id === m.id && ok;
      var cost = getShipCost(m);
      var tag = (!isFreeShip && !ok)
        ? ('سقف ' + faMoney(m.maxCart))
        : (cost > 0 ? faMoney(cost) : 'پس‌کرایه');
      return '<button type="button" class="ck-ship-box' + (on ? ' is-on' : '') + (!ok ? ' is-disabled' : '') + '"' +
        ' data-ship="' + esc(m.id) + '" role="radio" aria-checked="' + (on ? 'true' : 'false') + '"' +
        (!ok ? ' disabled' : '') + '>' +
        '<strong>' + esc(m.title) + '</strong>' +
        '<small>' + tag + '</small>' +
      '</button>';
    }).join('');
    if (note) {
      note.classList.toggle('is-free', !!isFreeShip);
      if (isFreeShip) {
        note.hidden = false;
        note.textContent = loadFreeShipMsg();
      } else if (active) {
        note.hidden = false;
        var txt = active.desc || (getShipCost(active) > 0
          ? ('هزینه ' + active.title + ' به سراسر کشور ' + faMoney(getShipCost(active)) + ' است.')
          : 'هزینه ارسال پس‌کرایه می‌شود و شما موقع دریافت بسته پرداخت می‌کنید.');
        note.textContent = txt;
      } else {
        note.hidden = true;
      }
    }
    return active;
  }

  function loadPayConfig() {
    var def = {
      onlineEnabled: true,
      cardEnabled: true,
      installmentEnabled: true,
      installmentMarkupPct: 30,
      installmentMonths: 4,
      installmentMinCart: 1500000,
      installmentScope: 'all',
      installmentItems: [],
      snappPay: { enabled: true },
      digiPay: { enabled: true }
    };
    try {
      var raw = JSON.parse(localStorage.getItem('tooti-payment-config') || 'null');
      if (raw && typeof raw === 'object') {
        def = Object.assign(def, raw);
        def.snappPay = Object.assign({ enabled: true }, raw.snappPay || {});
        def.digiPay = Object.assign({ enabled: true }, raw.digiPay || {});
      }
    } catch (e) {}
    return def;
  }

  function getPayProviders(cfg) {
    var defPct = cfg && cfg.installmentMarkupPct != null ? Number(cfg.installmentMarkupPct) : 30;
    var defM = (cfg && Number(cfg.installmentMonths)) || 4;
    if (cfg && Array.isArray(cfg.installmentProviders) && cfg.installmentProviders.length) {
      return cfg.installmentProviders.map(function (p, i) {
        return Object.assign({ id: p.id || ('prov-' + i), name: 'سرویس اقساطی', enabled: true, markupPct: defPct, months: defM }, p);
      });
    }
    return [
      Object.assign({ id: 'snapppay', name: 'اسنپ‌پی (SnappPay)', enabled: true, markupPct: defPct, months: defM }, (cfg && cfg.snappPay) || {}),
      Object.assign({ id: 'digipay', name: 'دیجی‌پی (DigiPay)', enabled: true, markupPct: defPct, months: defM }, (cfg && cfg.digiPay) || {})
    ];
  }

  function isInstallmentEligible(items, cfg) {
    if (!cfg || !cfg.installmentEnabled || !items || !items.length) return false;
    var provs = getPayProviders(cfg);
    if (!provs.some(function (p) { return p.enabled !== false; })) return false;
    if (cfg.installmentScope !== 'selected') return true;
    var list = Array.isArray(cfg.installmentItems) ? cfg.installmentItems : [];
    return items.every(function (it) {
      var prefix = (it.type === 'دوره' || it.kind === 'course') ? 'c:' : 'p:';
      return list.indexOf(prefix + it.id) !== -1 || list.indexOf(String(it.id)) !== -1;
    });
  }

  function getSelectedPayWay() {
    if ($('ckWayCard') && $('ckWayCard').checked) return 'card';
    return 'online';
  }

  function getSelectedOnlineGate() {
    var checked = document.querySelector('input[name="ckGate"]:checked');
    if (checked && !checked.disabled) return checked.value || 'bank';
    return 'bank';
  }

  function setPayWay(way) {
    var card = way === 'card';
    if ($('ckWayOnline')) $('ckWayOnline').checked = !card;
    if ($('ckWayCard')) $('ckWayCard').checked = card;
    document.querySelectorAll('.ck-way').forEach(function (el) {
      el.classList.toggle('is-on', el.querySelector('input').value === way);
    });
    if ($('ckOnlineBox')) $('ckOnlineBox').hidden = card;
    if ($('ckCardBox')) $('ckCardBox').hidden = !card;
    persistInfo();
    render();
  }

  function getWalletInfo() {
    var who = '';
    try {
      var s = JSON.parse(localStorage.getItem('tooti-session') || 'null');
      if (s) who = s.phone || s.email || '';
    } catch (e) {}
    var bal = 0;
    if (who) {
      try {
        var w = JSON.parse(localStorage.getItem('tooti-wallet') || '{}') || {};
        bal = Math.max(0, Number(w[who]) || 0);
      } catch (e2) {}
    }
    return { who: who, balance: bal };
  }

  function evalWalletSplit(afterCoupon, items, wallet) {
    var wRule = null;
    try {
      var wRules = JSON.parse(localStorage.getItem('tooti-wallet-rules') || '{}') || {};
      if (wallet.who && wRules[wallet.who]) wRule = wRules[wallet.who];
    } catch (eWr) {}
    var restrictedGift = wRule
      ? Math.min(wallet.balance, wRule.giftAmount != null ? Math.max(0, Number(wRule.giftAmount) || 0) : wallet.balance)
      : 0;
    var freeCash = Math.max(0, wallet.balance - restrictedGift);
    var giftMaxForCart = restrictedGift;
    var wBlockedMsg = '';
    if (wRule && restrictedGift > 0) {
      if (wRule.minCartEnabled && afterCoupon < (Number(wRule.minCartAmount) || 0)) {
        giftMaxForCart = 0;
        wBlockedMsg = 'حداقل سبد برای استفاده از هدیه: ' + Number(wRule.minCartAmount).toLocaleString('en-US') + ' تومان';
      } else if (wRule.itemScope === 'cats') {
        var wCats = Array.isArray(wRule.targetCats) ? wRule.targetCats : [];
        var catSum = items.reduce(function (s, it) {
          var prefix = (it.type === 'دوره' || it.kind === 'course') ? 'course:' : 'shop:';
          var match = wCats.indexOf(prefix + (it.cat || '')) !== -1 || wCats.indexOf(String(it.cat || '')) !== -1;
          return s + (match ? it.price * it.qty : 0);
        }, 0);
        giftMaxForCart = Math.min(restrictedGift, catSum);
        if (giftMaxForCart <= 0) wBlockedMsg = 'هدیه شامل دسته‌بندی کالاهای سبد شما نمی‌شود';
      } else if (wRule.itemScope === 'items') {
        var wItems = Array.isArray(wRule.targetItems) ? wRule.targetItems : [];
        var itemSum = items.reduce(function (s, it) {
          var prefix = (it.type === 'دوره' || it.kind === 'course') ? 'c:' : 'p:';
          var match = wItems.indexOf(prefix + it.id) !== -1 || wItems.indexOf(String(it.id)) !== -1;
          return s + (match ? it.price * it.qty : 0);
        }, 0);
        giftMaxForCart = Math.min(restrictedGift, itemSum);
        if (giftMaxForCart <= 0) wBlockedMsg = 'هدیه شامل کالاهای انتخابی سبد شما نمی‌شود';
      }
    }
    return {
      restrictedGift: restrictedGift,
      freeCash: freeCash,
      wAllowedMax: Math.min(afterCoupon, freeCash + giftMaxForCart),
      wBlockedMsg: wBlockedMsg
    };
  }

  function getTopupAmount() {
    try {
      var raw = new URLSearchParams(location.search).get('topup');
      var n = Math.floor(Number(raw) || 0);
      return (isFinite(n) && n >= 1000) ? n : 0;
    } catch (e) { return 0; }
  }

  function render() {
    var topupAmt = getTopupAmount();
    if (topupAmt > 0) {
      var stepbar = document.querySelector('.ck-stepbar');
      if (stepbar) { stepbar.hidden = true; stepbar.style.display = 'none'; }
      var stepsBar = document.querySelector('.ck-steps');
      if (stepsBar) { stepsBar.hidden = true; stepsBar.style.display = 'none'; }
      var couponBox = document.querySelector('.ck-coupon');
      if (couponBox) { couponBox.hidden = true; couponBox.style.display = 'none'; }
      if ($('ckWalletBox')) { $('ckWalletBox').hidden = true; $('ckWalletBox').style.display = 'none'; }
      if ($('ckInstRow')) $('ckInstRow').hidden = true;
      if ($('ckSaveRow')) $('ckSaveRow').hidden = true;
      if ($('ckWalletRow')) $('ckWalletRow').hidden = true;
      if ($('ckOrderNo')) $('ckOrderNo').textContent = 'شارژ کیف پول';
      if ($('ckGross')) $('ckGross').textContent = faMoney(topupAmt);
      if ($('ckFinal')) $('ckFinal').textContent = faMoney(topupAmt);
      var payBtn = $('ckPay');
      if (payBtn) {
        payBtn.disabled = false;
        payBtn.textContent = 'پرداخت و شارژ کیف پول';
      }
      setPane('pay');
      return;
    }
    var items = loadItems();
    var list = $('ckList');
    var empty = $('ckEmpty');
    if (!list) return;
    if (!items.length) {
      list.innerHTML = '';
      if (empty) empty.hidden = false;
    } else {
      if (empty) empty.hidden = true;
      list.innerHTML = items.map(function (it, i) {
        var pct = offPct(it);
        var oldHtml = it.old > it.price ? '<span class="ck-line-old">' + faMoney(it.old) + '</span>' : '';
        var cap = maxQty(it);
        return '<div class="ck-line" role="listitem">' +
          '<div class="ck-line-media">' +
            (pct ? '<span class="ck-line-off">' + faNum(pct) + '٪</span>' : '') +
            '<img src="' + esc(it.img || 'assets/images/cart-placeholder.svg') + '" alt="">' +
          '</div>' +
          '<div>' +
            '<p class="ck-line-name">' + esc(it.name) + '</p>' +
            '<div class="ck-line-price">' + faMoney(it.price) + oldHtml + '</div>' +
          '</div>' +
          '<div class="ck-line-act">' +
            '<div class="ck-qty">' +
              '<button type="button" data-act="plus" data-i="' + i + '" aria-label="افزایش"' + (it.qty >= cap ? ' disabled' : '') + '>+</button>' +
              '<b>' + faNum(it.qty) + '</b>' +
              '<button type="button" data-act="minus" data-i="' + i + '" aria-label="کاهش">−</button>' +
            '</div>' +
            '<button type="button" class="ck-rm" data-act="rm" data-i="' + i + '" aria-label="حذف محصول">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>' +
              '<span>حذف</span>' +
            '</button>' +
          '</div>' +
        '</div>';
      }).join('');
    }
    var gross = items.reduce(function (s, it) { return s + it.price * it.qty; }, 0);
    var saved = items.reduce(function (s, it) { return s + lineSave(it); }, 0);
    var code = (localStorage.getItem(COUPON_KEY) || '').toUpperCase();
    var cRes = evalCoupon(gross, code, items);
    var extra = cRes.off;
    var afterCoupon = Math.max(0, gross - extra);
    var wallet = getWalletInfo();
    var wBox = $('ckWalletBox');
    var wBal = $('ckWalletBal');
    var wChk = $('ckUseWallet');
    var wRow = $('ckWalletRow');
    var wOff = $('ckWalletOff');
    if (wBox) wBox.hidden = !(wallet.who && wallet.balance > 0 && items.length > 0);
    var wSplit = evalWalletSplit(afterCoupon, items, wallet);
    var freeCash = wSplit.freeCash;
    var wAllowedMax = wSplit.wAllowedMax;
    var wBlockedMsg = wSplit.wBlockedMsg;
    if (wBal) {
      if (wBlockedMsg && freeCash > 0) {
        wBal.textContent = 'موجودی نقدی قابل استفاده: ' + Number(freeCash).toLocaleString('en-US') + ' تومان (' + wBlockedMsg + ')';
      } else if (wBlockedMsg) {
        wBal.textContent = wBlockedMsg;
      } else {
        wBal.textContent = 'موجودی: ' + Number(wallet.balance).toLocaleString('en-US') + ' تومان';
      }
    }
    if (wChk && wAllowedMax <= 0 && wBlockedMsg) { wChk.checked = false; wChk.disabled = true; }
    else if (wChk) { wChk.disabled = false; }
    var walletUsed = (wChk && wChk.checked && wallet.who && wAllowedMax > 0 && items.length > 0)
      ? wAllowedMax
      : 0;
    if (wRow) wRow.hidden = walletUsed <= 0;
    if (wOff) wOff.textContent = '− ' + faMoney(walletUsed);
    var freeMin = loadFreeShipMin();
    var isFreeShip = items.length > 0 && freeMin > 0 && gross >= freeMin;
    var activeShip = renderShipping(gross, isFreeShip);
    var freeInfoEl = $('ckShipFreeInfo');
    if (freeInfoEl) {
      freeInfoEl.hidden = !(freeMin > 0 && !isFreeShip);
      if (freeMin > 0 && !isFreeShip) {
        freeInfoEl.innerHTML = '★ ارسال <b class="ck-free-word">رایگان</b> برای خرید بالای <span dir="ltr">' + Number(freeMin).toLocaleString('en-US') + '</span> تومان';
      }
    }
    var shipCost = (items.length > 0 && !isFreeShip) ? getShipCost(activeShip) : 0;
    if ($('ckShipRow')) $('ckShipRow').hidden = items.length === 0;
    if ($('ckShipChange')) $('ckShipChange').hidden = isFreeShip;
    if ($('ckShipAmt')) {
      if (isFreeShip) {
        $('ckShipAmt').textContent = 'رایگان';
      } else if (activeShip) {
        var shortTitle = String(activeShip.title || '').replace(/^شرکت\s+/, '');
        $('ckShipAmt').textContent = shipCost > 0
          ? (faMoney(shipCost) + ' (' + shortTitle + ')')
          : ('پس‌کرایه (' + shortTitle + ')');
      } else {
        $('ckShipAmt').textContent = 'انتخاب نشده';
      }
    }
    var finalAmt = Math.max(0, afterCoupon - walletUsed) + shipCost;
    var payCfg = loadPayConfig();
    var minInstCart = Math.max(0, Number(payCfg.installmentMinCart != null ? payCfg.installmentMinCart : 1500000) || 0);
    var belowInstMin = minInstCart > 0 && gross < minInstCart;
    var instOk = isInstallmentEligible(items, payCfg) && !belowInstMin;
    var minMsgEl = $('ckInstMinMsg');
    if (minMsgEl) {
      var showMinMsg = payCfg.installmentEnabled && items.length > 0 && belowInstMin;
      minMsgEl.hidden = !showMinMsg;
      if (showMinMsg) {
        minMsgEl.innerHTML = 'حداقل خرید برای استفاده از خدمات قسطی <span dir="ltr">' + Number(minInstCart).toLocaleString('en-US') + '</span> تومان است.';
      }
    }
    var grid = $('ckInstGrid');
    var providers = getPayProviders(payCfg).filter(function (p) { return p.enabled !== false; });
    var curGate = getSelectedOnlineGate();
    if (grid) {
      grid.querySelectorAll('.ck-inst-dyn').forEach(function (n) { n.remove(); });
      if (payCfg.installmentEnabled) {
        providers.forEach(function (p) {
          var lbl = document.createElement('label');
          lbl.className = 'ck-gate ck-inst-dyn' + (!instOk ? ' is-disabled' : '') + (instOk && curGate === p.id ? ' is-on' : '');
          if (p.id === 'snapppay') lbl.id = 'ckGateSnappLabel';
          else if (p.id === 'digipay') lbl.id = 'ckGateDigiLabel';
          var inpId = p.id === 'snapppay' ? 'ckGateSnapp' : (p.id === 'digipay' ? 'ckGateDigi' : ('ckGate_' + p.id));
          var icoCls = p.id === 'snapppay' ? ' is-snapp' : (p.id === 'digipay' ? ' is-digi' : '');
          var icoSvg = p.id === 'snapppay'
            ? '<svg viewBox="0 0 32 32" fill="none"><path d="M21.8 9.2c-1.5-1.2-3.6-1.7-5.9-1.7-4.1 0-6.9 2.1-6.9 5.2 0 3.2 2.4 4.5 6.1 5.3 2.7.6 3.7 1.2 3.7 2.4 0 1.4-1.4 2.2-3.4 2.2-2.1 0-3.8-.7-5.2-1.9l-2.1 3.1c1.7 1.4 4.2 2.2 7.1 2.2 4.6 0 7.5-2.1 7.5-5.6 0-3.1-2.1-4.6-6.2-5.4-2.6-.5-3.6-1.1-3.6-2.3 0-1.2 1.2-2 3-2 1.7 0 3.2.5 4.4 1.4l1.5-2.9z" fill="#fff"/></svg>'
            : (p.id === 'digipay'
              ? '<svg viewBox="0 0 32 32" fill="none"><rect x="5" y="8" width="22" height="16" rx="4" stroke="#fff" stroke-width="2.4"/><path d="M5 13h22" stroke="#fff" stroke-width="2.2"/><circle cx="21" cy="19" r="2" fill="#fff"/><path d="M10 19h5" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>'
              : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>');
          var monthsP = Math.max(2, Number(p.months) || 4);
          var subTxt = 'پرداخت در ' + faNum(monthsP) + ' قسط ماهانه';
          lbl.innerHTML =
            '<input type="radio" name="ckGate" id="' + esc(inpId) + '" value="' + esc(p.id) + '"' + (instOk && curGate === p.id ? ' checked' : '') + (!instOk ? ' disabled' : '') + '>' +
            '<span class="ck-gate-ico' + icoCls + '" aria-hidden="true">' + icoSvg + '</span>' +
            '<span><strong>' + esc(p.name) + '</strong><small>' + subTxt + '</small></span>' +
            '<i class="ck-radio"></i>';
          grid.appendChild(lbl);
        });
      }
      if (!instOk || !providers.some(function (p) { return p.id === curGate; })) {
        if ($('ckGateBank')) $('ckGateBank').checked = true;
      }
      grid.querySelectorAll('.ck-gate').forEach(function (g) {
        var r = g.querySelector('input[type="radio"]');
        g.classList.toggle('is-on', !!(r && r.checked && !r.disabled));
      });
    }
    var onlineGate = getSelectedOnlineGate();
    var selProv = providers.find(function (p) { return p.id === onlineGate; }) || null;
    var isInstWay = getSelectedPayWay() === 'online' && !!selProv && instOk;
    var pct = selProv ? Math.max(0, Number(selProv.markupPct) || 0) : 0;
    var months = selProv ? Math.max(2, Number(selProv.months) || 4) : 4;
    var instFee = isInstWay ? Math.round(finalAmt * (pct / 100)) : 0;
    var grandFinal = finalAmt + instFee;
    if ($('ckInstRow')) $('ckInstRow').hidden = !isInstWay;
    if ($('ckInstFeeLbl')) $('ckInstFeeLbl').textContent = 'تفاوت پرداخت اقساطی';
    if ($('ckInstFee')) $('ckInstFee').textContent = '+ ' + faMoney(instFee);
    if ($('ckInstSummary')) {
      $('ckInstSummary').hidden = !isInstWay;
      $('ckInstSummary').textContent = isInstWay
        ? (faNum(months) + ' قسط ماهیانه ' + faMoney(Math.round(grandFinal / months)))
        : '';
    }
    if ($('ckOrderNo')) $('ckOrderNo').textContent = faNum(orderNo());
    if ($('ckGross')) $('ckGross').textContent = faMoney(gross + saved);
    var saveRow = $('ckSaveRow');
    if (saveRow) {
      saveRow.hidden = (saved + extra) <= 0;
      if ($('ckSave')) $('ckSave').textContent = faMoney(saved + extra);
    }
    if ($('ckFinal')) $('ckFinal').textContent = faMoney(grandFinal);
    if ($('ckStickyFinal')) $('ckStickyFinal').textContent = faMoney(grandFinal);
    var msg = $('ckCouponMsg');
    var inp = $('ckCoupon');
    if (inp && code && !inp.value) inp.value = code;
    if (msg) {
      if (code && cRes.ok) {
        msg.hidden = false;
        msg.className = '';
        msg.textContent = cRes.msg || 'کد اعمال شد';
      } else if (code) {
        msg.hidden = false;
        msg.className = 'is-bad';
        msg.textContent = cRes.msg || 'کد تخفیف معتبر نیست';
      } else {
        msg.hidden = true;
      }
    }
    var pay = $('ckPay');
    if (pay) pay.disabled = items.length === 0;
    var sBtn = $('ckStickyBtn');
    if (sBtn) sBtn.disabled = items.length === 0;
  }

  function validateInfoAndShip() {
    var okInfo = markReq();
    var grossNow = loadItems().reduce(function (s, it) { return s + it.price * it.qty; }, 0);
    var freeMinNow = loadFreeShipMin();
    var isFreeNow = freeMinNow > 0 && grossNow >= freeMinNow;
    var okShip = isFreeNow || !!getActiveShipMethod(grossNow);
    if (!okInfo || !okShip) {
      toast(!okInfo ? 'ابتدا مشخصات و آدرس را کامل کنید' : 'لطفاً یکی از روش‌های ارسال را انتخاب کنید');
      setPane('info');
      if (!okShip) {
        if ($('ckShipSection')) {
          $('ckShipSection').classList.add('is-err');
          try { $('ckShipSection').scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (eSc) {}
        }
        if ($('ckShipErr')) $('ckShipErr').hidden = false;
      }
      return false;
    }
    return true;
  }

  function boot() {
    if (!$('ckList')) return;
    fillUser();
    render();
    setPayWay('online');
    document.querySelectorAll('.ck-step').forEach(function (btn) {
      btn.addEventListener('click', function () {
        persistInfo();
        if (btn.dataset.pane === 'pay' && !validateInfoAndShip()) return;
        setPane(btn.dataset.pane);
      });
    });
    if ($('ckNext')) {
      $('ckNext').addEventListener('click', function () {
        persistInfo();
        var on = document.querySelector('.ck-step.is-on');
        var cur = on ? on.dataset.pane : 'cart';
        if (cur === 'cart') setPane('info');
        else if (cur === 'info') {
          if (!validateInfoAndShip()) return;
          setPane('pay');
        }
      });
    }
    if ($('ckPrev')) {
      $('ckPrev').addEventListener('click', function () {
        var on = document.querySelector('.ck-step.is-on');
        var cur = on ? on.dataset.pane : 'cart';
        if (cur === 'pay') setPane('info');
        else if (cur === 'info') setPane('cart');
        else if (cur === 'cart') location.href = 'shop.html';
      });
    }
    if ($('ckShipChange')) {
      $('ckShipChange').addEventListener('click', function () {
        setPane('info');
        var sec = $('ckShipSection');
        if (sec) {
          try { sec.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {}
        }
      });
    }
    if ($('ckProv')) {
      $('ckProv').addEventListener('change', function () {
        fillCities(this.value, '');
        persistInfo();
        var lab = document.querySelector('label[data-req="ckProv"]');
        if (lab) lab.classList.toggle('is-bad', !this.value);
      });
    }
    if ($('ckCity')) {
      $('ckCity').addEventListener('change', function () {
        persistInfo();
        var lab = document.querySelector('label[data-req="ckCity"]');
        if (lab) lab.classList.toggle('is-bad', !this.value);
      });
    }
    $('ckList').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-act]');
      if (!btn) return;
      var items = loadItems();
      var i = Number(btn.dataset.i);
      var it = items[i];
      if (!it) return;
      if (btn.dataset.act === 'plus') it.qty = Math.min(maxQty(it), it.qty + 1);
      else if (btn.dataset.act === 'minus') {
        it.qty -= 1;
        if (it.qty <= 0) items.splice(i, 1);
      } else if (btn.dataset.act === 'rm') items.splice(i, 1);
      saveItems(items);
      render();
    });
    ['ckName','ckPhone','ckStreet','ckPostal','ckPayNote'].forEach(function (id) {
      var el = $(id);
      if (!el) return;
      el.addEventListener('input', persistInfo);
      el.addEventListener('blur', function () {
        persistInfo();
        var lab = document.querySelector('label[data-req="' + id + '"]');
        if (lab) lab.classList.toggle('is-bad', !String(el.value || '').trim());
      });
    });
    if ($('ckUseWallet')) {
      $('ckUseWallet').addEventListener('change', render);
    }
    if ($('ckCouponBtn')) {
      $('ckCouponBtn').addEventListener('click', function () {
        var raw = String(($('ckCoupon') && $('ckCoupon').value) || '').trim().toUpperCase();
        try { localStorage.setItem(COUPON_KEY, raw); } catch (e) {}
        if (!raw) toast('کد تخفیف پاک شد');
        else if (CODES[raw]) toast('کد تخفیف اعمال شد');
        else toast('کد تخفیف معتبر نیست');
        render();
      });
    }
    document.querySelectorAll('input[name="ckPayWay"]').forEach(function (r) {
      r.addEventListener('change', function () { setPayWay(r.value); });
    });
    if ($('ckInstGrid')) {
      $('ckInstGrid').addEventListener('change', function (e) {
        if (e.target && e.target.name === 'ckGate') {
          render();
        }
      });
    }
    if ($('ckCopyCard')) {
      $('ckCopyCard').addEventListener('click', function () {
        var ok = false;
        try { navigator.clipboard.writeText(CARD_NO); ok = true; } catch (e) {}
        if (!ok) {
          var ta = document.createElement('textarea');
          ta.value = CARD_NO;
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand('copy'); } catch (e2) {}
          ta.remove();
        }
        toast('شماره کارت کپی شد');
      });
    }
    if ($('ckReceipt')) {
      $('ckReceipt').addEventListener('change', function () {
        var f = this.files && this.files[0];
        if ($('ckReceiptName')) $('ckReceiptName').textContent = f ? f.name : 'JPG یا PNG';
      });
    }
    function onCalClick(e) {
      e.preventDefault();
      e.stopPropagation();
      var b = e.target.closest('button');
      if (!b || b.disabled) return;
      if (b.dataset.cal === 'pm') {
        calM -= 1;
        if (calM < 1) { calM = 12; calY -= 1; }
        paintCal();
        return;
      }
      if (b.dataset.cal === 'nm') {
        calM += 1;
        if (calM > 12) { calM = 1; calY += 1; }
        paintCal();
        return;
      }
      if (b.getAttribute('data-day')) {
        calSel = { jy: calY, jm: calM, jd: Number(b.getAttribute('data-day')) };
        if ($('ckPayDate')) $('ckPayDate').value = fmtJ(calSel);
        persistInfo();
        paintCal();
        closeCal();
      }
    }
    if ($('ckPayDate')) {
      $('ckPayDate').addEventListener('click', function (e) { e.stopPropagation(); openCal(); });
    }
    if ($('ckPayDateBtn')) {
      $('ckPayDateBtn').addEventListener('click', function (e) { e.stopPropagation(); openCal(); });
    }
    if ($('ckCal')) {
      $('ckCal').addEventListener('click', onCalClick);
    }
    document.addEventListener('click', function (e) {
      if (!calOpen) return;
      if (e.target.closest('#ckCal, .ck-date-wrap')) return;
      closeCal();
    });
    if ($('ckShipBoxes')) {
      $('ckShipBoxes').addEventListener('click', function (e) {
        var btn = e.target.closest('.ck-ship-box[data-ship]');
        if (!btn || btn.disabled) return;
        selectedShipId = btn.dataset.ship;
        if ($('ckShipSection')) $('ckShipSection').classList.remove('is-err');
        if ($('ckShipErr')) $('ckShipErr').hidden = true;
        persistInfo();
        render();
      });
    }
    if ($('ckStickyBtn')) {
      $('ckStickyBtn').addEventListener('click', function () {
        if ($('ckPay')) $('ckPay').click();
      });
    }
    if ($('ckPay')) {
      $('ckPay').addEventListener('click', function () {
        var topupAmtNow = getTopupAmount();
        if (topupAmtNow > 0) {
          if (!$('ckRules') || !$('ckRules').checked) {
            toast('قوانین و مقررات را بپذیرید');
            setPane('pay');
            return;
          }
          var wTop = getWalletInfo();
          if (!wTop.who) {
            toast('ابتدا وارد حساب کاربری خود شوید');
            return;
          }
          var cardTop = $('ckWayCard') && $('ckWayCard').checked;
          if (cardTop) {
            if (!$('ckPayDate') || !$('ckPayDate').value) {
              toast('تاریخ پرداخت را انتخاب کنید');
              setPane('pay');
              openCal();
              return;
            }
            if (!$('ckReceipt') || !$('ckReceipt').files || !$('ckReceipt').files[0]) {
              toast('فیش واریز را آپلود کنید');
              setPane('pay');
              return;
            }
          }
          try {
            var sessTop = JSON.parse(localStorage.getItem('tooti-session') || '{}') || {};
            var wMapTop = JSON.parse(localStorage.getItem('tooti-wallet') || '{}') || {};
            var curBal = Number(wMapTop[wTop.who]) || 0;
            try {
              var wrTop = JSON.parse(localStorage.getItem('tooti-wallet-rules') || '{}') || {};
              if (wrTop[wTop.who] && wrTop[wTop.who].giftAmount == null) {
                wrTop[wTop.who].giftAmount = curBal;
                localStorage.setItem('tooti-wallet-rules', JSON.stringify(wrTop));
              }
            } catch (eWT) {}
            var nextBal = curBal + topupAmtNow;
            [wTop.who, sessTop.phone, sessTop.email].forEach(function (k) {
              if (k) wMapTop[k] = nextBal;
            });
            localStorage.setItem('tooti-wallet', JSON.stringify(wMapTop));
            var wLogsTop = JSON.parse(localStorage.getItem('tooti-wallet-log') || '[]') || [];
            wLogsTop.unshift({
              who: wTop.who,
              amount: topupAmtNow,
              title: cardTop ? 'افزایش موجودی کیف پول (کارت به کارت)' : 'افزایش موجودی کیف پول (درگاه پرداخت)',
              at: Date.now()
            });
            localStorage.setItem('tooti-wallet-log', JSON.stringify(wLogsTop));
          } catch (eTop) {}
          if (typeof window.tootiPushNotif === 'function') {
            window.tootiPushNotif({
              title: 'کیف پول شما شارژ شد',
              body: 'مبلغ ' + faMoney(topupAmtNow) + ' به موجودی کیف پول شما اضافه شد.'
            });
          }
          toast('پرداخت موفق! موجودی کیف پول افزایش یافت');
          setTimeout(function () { location.href = 'account.html#wallet'; }, 600);
          return;
        }
        persistInfo();
        if (!loadItems().length) { toast('سبد خرید خالی است'); return; }
        if (!validateInfoAndShip()) return;
        if (!$('ckRules') || !$('ckRules').checked) {
          toast('قوانین و مقررات را بپذیرید');
          setPane('pay');
          return;
        }
        var grossNow = loadItems().reduce(function (s, it) { return s + it.price * it.qty; }, 0);
        var codeNow = (localStorage.getItem(COUPON_KEY) || '').toUpperCase();
        var afterCouponNow = Math.max(0, grossNow - couponOff(grossNow, codeNow));
        var wInfo = getWalletInfo();
        var wSplitNow = evalWalletSplit(afterCouponNow, loadItems(), wInfo);
        var wChkNow = $('ckUseWallet');
        var walletUsedNow = (wChkNow && wChkNow.checked && wInfo.who && wSplitNow.wAllowedMax > 0)
          ? wSplitNow.wAllowedMax
          : 0;
        var shipNow = getActiveShipMethod(grossNow);
        var freeMinNow = loadFreeShipMin();
        var shipCostNow = (freeMinNow > 0 && grossNow >= freeMinNow) ? 0 : getShipCost(shipNow);
        var finalNow = Math.max(0, afterCouponNow - walletUsedNow) + shipCostNow;
        var payCfgNow = loadPayConfig();
        var payWayNow = getSelectedPayWay();
        var onlineGateNow = getSelectedOnlineGate();
        var minInstNow = Math.max(0, Number(payCfgNow.installmentMinCart != null ? payCfgNow.installmentMinCart : 1500000) || 0);
        var provsNow = getPayProviders(payCfgNow).filter(function (p) { return p.enabled !== false; });
        var selProvNow = provsNow.find(function (p) { return p.id === onlineGateNow; }) || null;
        var inst = payWayNow === 'online' && !!selProvNow && isInstallmentEligible(loadItems(), payCfgNow) && !(minInstNow > 0 && grossNow < minInstNow);
        var instPctNow = inst && selProvNow ? Math.max(0, Number(selProvNow.markupPct) || 0) : 0;
        var instFeeNow = inst ? Math.round(finalNow * (instPctNow / 100)) : 0;
        var grandFinalNow = finalNow + instFeeNow;
        var paidFullByWallet = grandFinalNow === 0 && walletUsedNow > 0;
        var card = payWayNow === 'card';
        var instProv = selProvNow ? (selProvNow.name + ' (اقساطی)') : 'اقساطی';
        if (!paidFullByWallet) {
          if (card) {
            if (!$('ckPayDate') || !$('ckPayDate').value) {
              toast('تاریخ پرداخت را انتخاب کنید');
              setPane('pay');
              openCal();
              return;
            }
            if (!$('ckReceipt') || !$('ckReceipt').files || !$('ckReceipt').files[0]) {
              toast('فیش واریز را آپلود کنید');
              setPane('pay');
              return;
            }
          } else if (!inst && !payCfgNow.merchantId) {
            toast('سفارش با درگاه آزمایشی ثبت شد');
          }
        }
        try {
          var ov = JSON.parse(localStorage.getItem('tooti-admin-shop') || 'null');
          if (ov && ov.products) {
            loadItems().forEach(function (it) {
              if (it.type && it.type !== 'محصول' && it.kind && it.kind !== 'product') return;
              var p = ov.products.find(function (x) { return String(x.id) === String(it.id) || x.name === it.name; });
              if (!p) return;
              var q = Number(p.qty);
              if (!isFinite(q)) q = p.stock === false ? 0 : 20;
              p.qty = Math.max(0, q - (it.qty || 1));
              p.oos = p.qty <= 0;
              p.stock = p.qty > 0;
            });
            localStorage.setItem('tooti-admin-shop', JSON.stringify(ov));
          }
        } catch (err) {}
        try {
          var oid = String(orderNo());
          var orders = [];
          try { orders = JSON.parse(localStorage.getItem('tooti-orders') || '[]') || []; } catch (e2) { orders = []; }
          var sess = {};
          try { sess = JSON.parse(localStorage.getItem('tooti-session') || '{}') || {}; } catch (eS) { sess = {}; }
          var infoData = {};
          try { infoData = JSON.parse(localStorage.getItem('tooti-ck-info') || '{}') || {}; } catch (eInf) { infoData = {}; }
          orders.unshift({
            id: oid,
            status: 'review',
            adminRead: false,
            ship: (freeMinNow > 0 && grossNow >= freeMinNow) ? 'ارسال رایگان' : ((shipNow && shipNow.title) || 'تیپاکس'),
            shipMethod: (freeMinNow > 0 && grossNow >= freeMinNow) ? 'free' : ((shipNow && shipNow.id) || ''),
            shipCost: shipCostNow,
            shipMode: (freeMinNow > 0 && grossNow >= freeMinNow) ? 'free' : ((shipNow && shipNow.mode) || 'postpaid'),
            at: Date.now(),
            name: infoData.name || '',
            phone: infoData.phone || sess.phone || '',
            user: sess.phone || sess.email || infoData.phone || '',
            email: sess.email || '',
            province: infoData.prov || '',
            city: infoData.city || '',
            postal: infoData.postal || '',
            street: infoData.street || '',
            total: grandFinalNow,
            gross: grossNow,
            couponCode: codeNow || '',
            installmentPct: inst ? instPctNow : 0,
            installmentMarkup: inst ? instFeeNow : 0,
            payWay: inst ? instProv : (card ? 'کارت به کارت' : 'پرداخت آنلاین'),
            walletUsed: walletUsedNow,
            note: ($('ckPayNote') && $('ckPayNote').value.trim()) || '',
            items: loadItems().map(function (it) {
              var isC = it.kind === 'course' || it.type === 'دوره';
              return { name: it.name, qty: it.qty, id: it.id, kind: isC ? 'course' : 'product', img: it.img || it.thumb || '', price: it.price || 0, old: it.old || it.price || 0 };
            })
          });
          localStorage.setItem('tooti-orders', JSON.stringify(orders));
          if (codeNow && couponOff(grossNow, codeNow) > 0) {
            try {
              var usedC = JSON.parse(localStorage.getItem('tooti-used-coupons') || '{}') || {};
              if (wInfo.who) usedC[wInfo.who + ':' + codeNow] = Date.now();
              if (infoData.phone) usedC[infoData.phone + ':' + codeNow] = Date.now();
              localStorage.setItem('tooti-used-coupons', JSON.stringify(usedC));
              localStorage.removeItem(COUPON_KEY);
            } catch (eUC) {}
          }
          if (walletUsedNow > 0 && wInfo.who) {
            try {
              var wMap = JSON.parse(localStorage.getItem('tooti-wallet') || '{}') || {};
              wMap[wInfo.who] = Math.max(0, (Number(wMap[wInfo.who]) || 0) - walletUsedNow);
              localStorage.setItem('tooti-wallet', JSON.stringify(wMap));
              var wLogs = JSON.parse(localStorage.getItem('tooti-wallet-log') || '[]') || [];
              wLogs.unshift({ who: wInfo.who, amount: -walletUsedNow, title: 'خرید سفارش ' + oid, at: Date.now() });
              localStorage.setItem('tooti-wallet-log', JSON.stringify(wLogs));
              try {
                var wRulesNow = JSON.parse(localStorage.getItem('tooti-wallet-rules') || '{}') || {};
                var rNow = wRulesNow[wInfo.who];
                if (rNow) {
                  var rGift = rNow.giftAmount != null ? Math.max(0, Number(rNow.giftAmount) || 0) : (Number(wMap[wInfo.who]) + walletUsedNow);
                  var prevBal = Number(wMap[wInfo.who]) + walletUsedNow;
                  var prevFree = Math.max(0, prevBal - rGift);
                  var giftUsed = Math.max(0, walletUsedNow - prevFree);
                  if (giftUsed > 0) {
                    rNow.giftAmount = Math.max(0, rGift - giftUsed);
                    if (rNow.giftAmount <= 0) delete wRulesNow[wInfo.who];
                    localStorage.setItem('tooti-wallet-rules', JSON.stringify(wRulesNow));
                  }
                }
              } catch (eWR) {}
            } catch (eW) {}
          }
          if (wChkNow) wChkNow.checked = false;
          localStorage.removeItem('tooti-cart-items');
          localStorage.removeItem('tooti-cart');
          localStorage.removeItem('tooti-order-no');
          document.dispatchEvent(new Event('tooti-cart-changed'));
        } catch (e3) {}
        if (typeof window.tootiPushNotif === 'function') {
          window.tootiPushNotif({
            title: 'سفارش شما ثبت شد',
            body: 'در حال بررسی است. وضعیت از طریق همین بخش به‌روزرسانی می‌شود.'
          });
        }
        toast('فیش دریافت شد؛ سفارش در انتظار تأیید است');
        setPane('cart');
        render();
      });
    }
    document.addEventListener('tooti-cart-changed', function () {
      if (document.activeElement && document.activeElement.closest && document.activeElement.closest('.ck-page')) return;
      render();
    });
    try {
      var go = new URLSearchParams(location.search).get('go');
      if (go === 'pay') {
        persistInfo();
        if (!infoOk()) {
          toast('ابتدا مشخصات رو پر کنید');
          setPane('info');
          markReq();
        } else setPane('pay');
      }
    } catch (e) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
