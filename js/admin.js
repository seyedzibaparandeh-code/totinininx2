(() => {
  'use strict';

  const CREDENTIALS = {
    email: 'admin@zibaparandeh.com',
    pass: 'admin123',
    alts: ['zibaparandeh@admin.com', 'admin@zibaparandeh.com']
  };

  const toFaNum = (n) => Number(n).toLocaleString('fa-IR');

  window.tootiAdminSetOrderStatus = function (orderId, status, shipLabel) {
    var orders = [];
    try { orders = JSON.parse(localStorage.getItem('tooti-orders') || '[]') || []; } catch (e) { orders = []; }
    var o = orders.find(function (x) { return String(x.id) === String(orderId); });
    if (!o) {
      o = { id: String(orderId), status: status, ship: shipLabel || 'تیپاکس', at: Date.now(), items: [] };
      orders.unshift(o);
    } else {
      o.status = status;
      if (shipLabel) o.ship = shipLabel;
    }
    try { localStorage.setItem('tooti-orders', JSON.stringify(orders)); } catch (e) {}
    var n = null;
    if (status === 'preparing' || status === 'آماده\u200cسازی' || status === 'در حال آماده\u200cسازی') {
      n = { title: 'سفارش در حال آماده\u200cسازی است', body: 'سفارش شماره ' + String(orderId) + ' در حال آماده\u200cسازی است.' };
    } else if (status === 'shipped' || status === 'ارسال شده' || status === 'ارسال\u200cشده') {
      n = {
        title: 'سفارش شماره ' + String(orderId) + ' ارسال شده',
        body: '',
        sub: (o.ship || shipLabel || 'تیپاکس') + ' به آدرس ثبت\u200cشده'
      };
    }
    if (n && typeof window.tootiPushNotif === 'function') window.tootiPushNotif(n);
    else if (n) {
      var list = [];
      try { list = JSON.parse(localStorage.getItem('tooti-site-notifs') || '[]') || []; } catch (e2) { list = []; }
      list.unshift({ id: Date.now(), title: n.title, body: n.body || '', sub: n.sub || '', date: '', read: false });
      try { localStorage.setItem('tooti-site-notifs', JSON.stringify(list)); } catch (e3) {}
    }
  };

  function makeThumb(emoji, c1, c2) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs>
      <rect width="320" height="200" fill="url(#g)"/>
      <circle cx="270" cy="40" r="60" fill="rgba(255,255,255,0.16)"/>
      <circle cx="45" cy="170" r="50" fill="rgba(255,255,255,0.12)"/>
      <text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" font-size="66">${emoji}</text>
    </svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }

  function makeSquareThumb(emoji, c1, c2) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs>
      <rect width="96" height="96" rx="20" fill="url(#g)"/>
      <text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" font-size="40">${emoji}</text>
    </svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }

  const CAT_LABELS = {
    food: 'تغذیه و خوراک',
    medicine: 'مکمل غذایی',
    med: 'مکمل غذایی',
    toy: 'اسباب‌بازی و سرگرمی',
    gear: 'قفس و لوازم',
    bird: 'فروش پرنده',
    pack: 'پک ویژه'
  };

  // ==========================================
  // داده‌های کامل پنل (قابل ویرایش، کپی و حذف)
  // ==========================================
  const DB = {
    // ۲۲ محصول برای نمایش کامل ۵ ردیف ۴تایی (۲۰ تا در صفحه ۱ + صفحه ۲)
    products: [
      { id: 1, title: 'پلت میوه‌ای ورسله لاگا (وزنی ۱ کیلویی)', cat: 'food', price: 450000, views: 3940, sold: 148, thumb: makeThumb('🥜', '#dcfce7', '#86efac') },
      { id: 2, title: 'مکمل ویتامینه Torpil Bom 505 پرندگان', cat: 'medicine', price: 380000, views: 3120, sold: 129, thumb: makeThumb('🧪', '#fef3c7', '#fcd34d') },
      { id: 3, title: 'سرلاک دست‌ساز ویژه جوجه‌طوطی A19', cat: 'food', price: 490000, views: 2490, sold: 112, thumb: makeThumb('🥣', '#e7f6ee', '#a7e4c2') },
      { id: 4, title: 'استند بازی چوبی چندطبقه طوطی', cat: 'toy', price: 700000, views: 2760, sold: 103, thumb: makeThumb('🪵', '#ffedd5', '#fdba74') },
      { id: 5, title: 'مخلوط دانه ویژه گرینچیک و عروس هلندی', cat: 'food', price: 280000, views: 2210, sold: 94, thumb: makeThumb('🌾', '#fef9c3', '#fde047') },
      { id: 6, title: 'قطره پروبیوتیک تقویت سیستم گوارش', cat: 'medicine', price: 290000, views: 2080, sold: 88, thumb: makeThumb('💧', '#e0f2fe', '#7dd3fc') },
      { id: 7, title: 'تاب چوبی طبیعی با زنگوله استیل ضدزنگ', cat: 'toy', price: 220000, views: 1940, sold: 82, thumb: makeThumb('🔔', '#fef3c7', '#fde68a') },
      { id: 8, title: 'تشویقی ارزن خوشه‌ای ارگانیک (بسته ۵۰۰ گرم)', cat: 'food', price: 190000, views: 1850, sold: 76, thumb: makeThumb('🌿', '#ecfdf5', '#6ee7b7') },
      { id: 9, title: 'کلسیم مایع ویژه دوران تخم‌گذاری', cat: 'medicine', price: 320000, views: 1790, sold: 73, thumb: makeThumb('🦴', '#f3e8ff', '#d8b4fe') },
      { id: 10, title: 'نردبان کنفی و چوبی جویدنی ۷ پله', cat: 'toy', price: 200000, views: 1640, sold: 68, thumb: makeThumb('🪜', '#e7f6ee', '#a7e4c2') },
      { id: 11, title: 'غذای تخم‌مرغی مقوی دوران لک پرندگان', cat: 'food', price: 320000, views: 1590, sold: 61, thumb: makeThumb('🥚', '#fff7ed', '#fed7aa') },
      { id: 12, title: 'اسپری ضدکنه و شپش گیاهی بدون عوارض', cat: 'medicine', price: 280000, views: 1470, sold: 59, thumb: makeThumb('🧴', '#dcfce7', '#6ee7b7') },
      { id: 13, title: 'توپ هوش و غذایابی شفاف آکریلیک', cat: 'toy', price: 280000, views: 1390, sold: 54, thumb: makeThumb('🧩', '#e0e7ff', '#a5b4fc') },
      { id: 14, title: 'پودر الکترولیت رفع استرس گرمایی و جابه‌جایی', cat: 'medicine', price: 270000, views: 1310, sold: 47, thumb: makeThumb('⚡', '#fee2e2', '#fca5a5') },
      { id: 15, title: 'چوب نشیمنگاه طبیعی سنگ پا ناخن‌گیر', cat: 'toy', price: 210000, views: 1240, sold: 45, thumb: makeThumb('🌳', '#dcfce7', '#86efac') },
      { id: 16, title: 'دانه کینوا و چیا غنی‌شده مخصوص طوطی‌سانان', cat: 'food', price: 340000, views: 1180, sold: 42, thumb: makeThumb('🫘', '#ecfdf5', '#a7f3d0') },
      { id: 17, title: 'قطره مولتی‌ویتامین AD3E نطفه‌سازی', cat: 'medicine', price: 360000, views: 1120, sold: 39, thumb: makeThumb('🧬', '#fef3c7', '#fbbf24') },
      { id: 18, title: 'طناب بازی نخی مارپیچ آویز قفس', cat: 'toy', price: 245000, views: 1050, sold: 36, thumb: makeThumb('🧶', '#fce7f3', '#f9a8d4') },
      { id: 19, title: 'میوه خشک طبیعی بدون شکر (سیب، انبه، پاپایا)', cat: 'food', price: 295000, views: 980, sold: 33, thumb: makeThumb('🥭', '#ffedd5', '#fb923c') },
      { id: 20, title: 'آینه و زنگوله ایمن مخصوص عروس هلندی', cat: 'toy', price: 165000, views: 910, sold: 29, thumb: makeThumb('🪞', '#e0f2fe', '#93c5fd') },
      { id: 21, title: 'مکمل هویج و رنگدانه طبیعی پرها', cat: 'medicine', price: 310000, views: 870, sold: 26, thumb: makeThumb('🥕', '#ffedd5', '#fdba74') },
      { id: 22, title: 'پلت سبزیجات و جلبک اسپیرولینا (۵۰۰ گرم)', cat: 'food', price: 375000, views: 820, sold: 24, thumb: makeThumb('🥦', '#dcfce7', '#4ade80') }
    ],

    // دوره‌های آموزشی
    courses: [
      { id: 101, title: 'دوره جامع پرورش و تکثیر حرفه‌ای طوطی‌سانان', price: 1300000, students: 96, views: 6910, lessons: 34, thumb: makeThumb('🎓', '#0b2e1f', '#196a40') },
      { id: 102, title: 'مینی‌دوره دستی‌سازی و سخنگو کردن گرینچیک', price: 580000, students: 84, views: 5420, lessons: 14, thumb: makeThumb('🦜', '#196a40', '#28a363') },
      { id: 103, title: 'آموزش سرلاک‌دهی اصولی و نجات جوجه‌ها', price: 550000, students: 71, views: 4380, lessons: 12, thumb: makeThumb('🍼', '#15803d', '#4ade80') },
      { id: 104, title: 'اصول تغذیه، جیره‌نویسی و مکمل‌دهی علمی', price: 740000, students: 58, views: 3890, lessons: 18, thumb: makeThumb('🥗', '#0f766e', '#2dd4bf') },
      { id: 105, title: 'شناخت بیماری‌های رایج و کمک‌های اولیه پرندگان', price: 720000, students: 49, views: 3410, lessons: 20, thumb: makeThumb('🩺', '#166534', '#34d399') },
      { id: 106, title: 'مدیریت سالن پرورش، تهویه و نورپردازی استاندارد', price: 960000, students: 41, views: 2790, lessons: 22, thumb: makeThumb('🏡', '#14532d', '#22c55e') },
      { id: 107, title: 'درمان رفتاری پرکنی و جیغ زدن در طوطی‌ها', price: 490000, students: 37, views: 2540, lessons: 10, thumb: makeThumb('🧠', '#065f46', '#10b981') },
      { id: 108, title: 'راهنمای خرید و انتخاب جفت مولد سالم', price: 420000, students: 31, views: 2110, lessons: 9, thumb: makeThumb('💚', '#115e59', '#14b8a6') }
    ],

    // مقالات
    articles: [
      { id: 201, title: 'راهنمای کامل تغذیه گرینچیک و عروس هلندی در چهار فصل', cat: 'تغذیه', date: '۱۴۰۵/۰۹/۱۲', views: 8430, thumb: makeThumb('📖', '#ecfdf5', '#a7f3d0') },
      { id: 202, title: 'علت پرکنی در طوطی‌ها و روش‌های قطعی درمان آن', cat: 'رفتارشناسی', date: '۱۴۰۵/۰۹/۰۸', views: 4180, thumb: makeThumb('🦜', '#e0f2fe', '#bae6fd') },
      { id: 203, title: 'جدول دمای مناسب دستگاه جوجه‌کشی برای انواع طوطی', cat: 'پرورش', date: '۱۴۰۵/۰۹/۰۳', views: 3690, thumb: makeThumb('🌡️', '#fef3c7', '#fde68a') },
      { id: 204, title: '۷ نشانه پنهان بیماری در پرندگان زینتی که باید بشناسید', cat: 'درمان', date: '۱۴۰۵/۰۸/۲۷', views: 3250, thumb: makeThumb('🩺', '#fee2e2', '#fca5a5') },
      { id: 205, title: 'چگونه قفس استاندارد و ایمن برای طوطی انتخاب کنیم؟', cat: 'قفس و نگهداری', date: '۱۴۰۵/۰۸/۲۰', views: 2840, thumb: makeThumb('🏠', '#e7f6ee', '#bce8d0') },
      { id: 206, title: 'مراقبت‌های حیاتی دوران پرریزی و لک رفتن پرنده', cat: 'بهداشت', date: '۱۴۰۵/۰۸/۱۴', views: 2490, thumb: makeThumb('🪶', '#f3e8ff', '#d8b4fe') },
      { id: 207, title: 'معرفی میوه‌ها و سبزیجات مجاز و ممنوعه برای طوطی‌ها', cat: 'تغذیه', date: '۱۴۰۵/۰۸/۰۵', views: 2170, thumb: makeThumb('🍎', '#ffedd5', '#fdba74') },
      { id: 208, title: 'آموزش گام‌به‌گام حمام دادن و ضدعفونی قفس پرنده', cat: 'بهداشت', date: '۱۴۰۵/۰۷/۲۸', views: 1930, thumb: makeThumb('🚿', '#e0f2fe', '#7dd3fc') }
    ],

    // کاربران (با تاریخ عددی برای مرتب‌سازی دقیق جدیدترین / قدیمی‌ترین)
    users: [
      { id: 301, name: 'امیرحسین مرادی', phone: '09123458821', email: 'amir.moradi@gmail.com', joined: '۱۴۰۵/۰۹/۱۵', ts: 20261206, coursesBought: 6, shippedOrders: 14, totalSpent: '۱۲,۸۵۰,۰۰۰' },
      { id: 302, name: 'سارا کاظمی', phone: '09198741102', email: 'sara.kazemi@gmail.com', joined: '۱۴۰۵/۰۹/۱۳', ts: 20261204, coursesBought: 5, shippedOrders: 9, totalSpent: '۹,۴۲۰,۰۰۰' },
      { id: 303, name: 'محمدرضا شریفی', phone: '09356129940', email: 'm.sharifi@yahoo.com', joined: '۱۴۰۵/۰۹/۱۰', ts: 20261201, coursesBought: 2, shippedOrders: 19, totalSpent: '۱۶,۷۰۰,۰۰۰' },
      { id: 304, name: 'نگار رضایی', phone: '09127765432', email: 'negar.rz@gmail.com', joined: '۱۴۰۵/۰۹/۰۶', ts: 20261127, coursesBought: 7, shippedOrders: 6, totalSpent: '۱۱,۳۰۰,۰۰۰' },
      { id: 305, name: 'علی‌اصغر نادری', phone: '09154420091', email: 'ali.naderi@gmail.com', joined: '۱۴۰۵/۰۸/۲۹', ts: 20261120, coursesBought: 4, shippedOrders: 16, totalSpent: '۱۴,۹۸۰,۰۰۰' },
      { id: 306, name: 'فاطمه احمدی', phone: '09125548901', email: 'f.ahmadi@gmail.com', joined: '۱۴۰۵/۰۸/۲۲', ts: 20261113, coursesBought: 5, shippedOrders: 11, totalSpent: '۱۰,۶۵۰,۰۰۰' },
      { id: 307, name: 'حسین کریمی', phone: '09361123409', email: 'h.karimi@gmail.com', joined: '۱۴۰۵/۰۸/۱۴', ts: 20261105, coursesBought: 1, shippedOrders: 15, totalSpent: '۱۱,۲۰۰,۰۰۰' },
      { id: 308, name: 'مریم بهرامی', phone: '09102298765', email: 'maryam.b@gmail.com', joined: '۱۴۰۵/۰۸/۰۳', ts: 20261025, coursesBought: 4, shippedOrders: 7, totalSpent: '۷,۸۹۰,۰۰۰' },
      { id: 309, name: 'پویا جلالی', phone: '09129087612', email: 'pouya.jalali@gmail.com', joined: '۱۴۰۵/۰۷/۱۹', ts: 20261011, coursesBought: 3, shippedOrders: 12, totalSpent: '۸,۹۵۰,۰۰۰' },
      { id: 310, name: 'زهرا حسینی', phone: '09193345120', email: 'zahra.h@gmail.com', joined: '۱۴۰۵/۰۷/۰۸', ts: 20260930, coursesBought: 2, shippedOrders: 5, totalSpent: '۴,۶۲۰,۰۰۰' },
      { id: 311, name: 'مهدی صادقی', phone: '09126619082', email: 'mehdi.sadeghi@gmail.com', joined: '۱۴۰۵/۰۶/۲۵', ts: 20260916, coursesBought: 1, shippedOrders: 8, totalSpent: '۵,۴۰۰,۰۰۰' },
      { id: 312, name: 'الهام موسوی', phone: '09378821145', email: 'elham.m@gmail.com', joined: '۱۴۰۵/۰۶/۱۲', ts: 20260903, coursesBought: 3, shippedOrders: 4, totalSpent: '۴,۱۲۰,۰۰۰' }
    ]
  };

  // داده‌های آمار نمودارها و بازدید
  const ANALYTICS = {
    traffic: {
      kpis: [
        { label: 'بازدید کل سایت', value: '۴۸,۹۲۰', unit: 'بازدید', trend: '+۱۴.۲٪', sub: 'نسبت به ماه گذشته', icon: 'eye' },
        { label: 'بازدید ۲۴ ساعت اخیر', value: '۲,۳۴۰', unit: 'بازدید', trend: '+۸.۶٪', sub: 'اوج بازدید ساعت ۲۱', icon: 'pulse' },
        { label: 'کاربران یکتا', value: '۱۶,۴۱۰', unit: 'نفر', trend: '+۱۱.۴٪', sub: '۶۴٪ کاربران جدید', icon: 'users' },
        { label: 'میانگین زمان حضور', value: '۴:۱۸', unit: 'دقیقه', trend: '+۶.۱٪', sub: 'نرخ پرش ۲۸٪', icon: 'clock' }
      ],
      charts: {
        '24h': { labels: ['۰۰:۰۰', '۰۴:۰۰', '۰۸:۰۰', '۱۲:۰۰', '۱۶:۰۰', '۲۰:۰۰', '۲۳:۵۹'], values: [140, 95, 260, 410, 490, 620, 325], unit: 'بازدید' },
        '7d': { labels: ['شنبه', 'یک‌شنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه'], values: [1820, 2150, 1980, 2490, 2760, 3120, 2640], unit: 'بازدید' },
        '30d': { labels: ['هفته ۱', 'هفته ۲', 'هفته ۳', 'هفته ۴'], values: [10400, 11850, 12900, 13770], unit: 'بازدید' }
      },
      topPages: [
        { title: 'صفحه اصلی فروشگاه طوطی نی‌نی', meta: '/index.html', views: '۱۴,۸۲۰', thumb: makeSquareThumb('🏠', '#e7f6ee', '#bce8d0') },
        { title: 'راهنمای کامل تغذیه گرینچیک و عروس هلندی', meta: '/articles/nutrition', views: '۸,۴۳۰', thumb: makeSquareThumb('📖', '#ecfdf5', '#a7f3d0') },
        { title: 'دوره جامع پرورش و تکثیر طوطی‌سانان', meta: '/courses/breeding', views: '۶,۹۱۰', thumb: makeSquareThumb('🎓', '#f0fdf4', '#bbf7d0') },
        { title: 'فروشگاه مکمل‌ها و داروهای پرندگان', meta: '/shop/medicine', views: '۵,۲۴۰', thumb: makeSquareThumb('💊', '#fef3c7', '#fde68a') },
        { title: 'تشخیص و درمان پرکنی در طوطی‌ها', meta: '/articles/plucking', views: '۴,۱۸۰', thumb: makeSquareThumb('🦜', '#e0f2fe', '#bae6fd') }
      ]
    },
    store: {
      salesSummary: [
        { label: 'فروش ۲۴ ساعت اخیر', value: '۱۸,۴۵۰,۰۰۰', unit: 'تومان', trend: '+۱۲.۴٪', sub: '۲۳ سفارش ثبت‌شده', icon: 'bolt' },
        { label: 'فروش ۷ روز اخیر', value: '۱۱۴,۸۰۰,۰۰۰', unit: 'تومان', trend: '+۱۹.۸٪', sub: '۱۴۲ سفارش موفق', icon: 'calendar' },
        { label: 'فروش ۳۰ روز اخیر', value: '۴۶۲,۳۰۰,۰۰۰', unit: 'تومان', trend: '+۲۴.۱٪', sub: '۵۸۶ سفارش تکمیل‌شده', icon: 'wallet' }
      ],
      charts: {
        '24h': { labels: ['۰۰:۰۰', '۰۴:۰۰', '۰۸:۰۰', '۱۲:۰۰', '۱۶:۰۰', '۲۰:۰۰', '۲۳:۵۹'], values: [1.2, 0.4, 1.8, 3.4, 4.1, 5.2, 2.35], unit: 'میلیون تومان' },
        '7d': { labels: ['شنبه', 'یک‌شنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه'], values: [14.2, 16.5, 13.8, 17.9, 19.4, 21.6, 11.4], unit: 'میلیون تومان' },
        '30d': { labels: ['هفته ۱', 'هفته ۲', 'هفته ۳', 'هفته ۴'], values: [98.5, 112.4, 121.8, 129.6], unit: 'میلیون تومان' }
      }
    },
    users: {
      charts: {
        '24h': { labels: ['۰۰:۰۰', '۰۴:۰۰', '۰۸:۰۰', '۱۲:۰۰', '۱۶:۰۰', '۲۰:۰۰', '۲۳:۵۹'], values: [3, 1, 6, 11, 14, 19, 8], unit: 'کاربر جدید' },
        '7d': { labels: ['شنبه', 'یک‌شنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه'], values: [42, 56, 48, 63, 71, 84, 59], unit: 'کاربر جدید' },
        '30d': { labels: ['هفته ۱', 'هفته ۲', 'هفته ۳', 'هفته ۴'], values: [310, 365, 412, 468], unit: 'کاربر جدید' }
      }
    }
  };

  // آیکون‌های سبک SVG
  const ICONS = {
    eye: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>`,
    pulse: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`,
    users: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    clock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>`,
    bolt: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
    calendar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
    wallet: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/></svg>`,
    truck: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="1" y="3" width="15" height="13" rx="2"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>`,
    grad: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>`,
    trafficDock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>`,
    storeDock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`,
    edit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`,
    copy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
    trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`,
    plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
    search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`
  };

  // وضعیت فعلی برنامه
  const state = {
    view: 'dash',
    statsTab: 'traffic',      // 'traffic' | 'store' | 'users'
    trafficRange: '7d',
    storeRange: '7d',
    usersRange: '7d',
    storeProductCat: 'all',

    // فیلتر و صفحه‌بندی بخش محصولات (۴ تا در هر ردیف × ۵ ردیف = ۲۰ محصول در هر صفحه)
    prodCat: 'all',
    prodSearch: '',
    prodPage: 1,
    prodSort: 'sold-desc',
    prodStatus: 'all',
    prodLayout: 'list',
    invLayout: 'list',
    prodBulkDel: false,
    prodPanel: 'list',
    invCat: 'all',
    invPage: 1,
    bulkCat: 'all',
    bulkPage: 1,
    bulkChecked: null,
    bulkDir: 'up',
    bulkKind: 'percent',
    bulkVal: 10,
    bulkSearch: '',
    invSearch: '',
    invPicked: {},
    qtyBulkCat: 'all',
    qtyBulkPage: 1,
    qtyBulkChecked: null,
    qtyBulkVal: 10,
    qtyBulkSearch: '',
    prodPicked: {},

    // دوره‌ها
    courseSearch: '',

    // مقالات
    artSearch: '',
    artPage: 1,
    artLayout: 'grid',
    artSort: 'new',
    artEditId: null,

    // کاربران
    userSort: 'newest',       // 'newest' | 'oldest'
    userSearch: '',
    lastAcc: '',
    sitePage: '',
    courseLayout: 'grid',
    courseSort: 'new',
    courseEditId: null
  };

  const el = {
    login: document.getElementById('adLogin'),
    loginForm: document.getElementById('adLoginForm'),
    email: document.getElementById('adEmail'),
    pass: document.getElementById('adPass'),
    passToggle: document.getElementById('passToggle'),
    remember: document.getElementById('adRemember'),
    loginErr: document.getElementById('adLoginErr'),
    app: document.getElementById('adApp'),
    side: document.getElementById('adSide'),
    scrim: document.getElementById('adScrim'),
    burger: document.getElementById('adBurger'),
    out: document.getElementById('adOut'),
    title: document.getElementById('adTitle'),
    sub: document.getElementById('adSub'),
    stage: document.getElementById('adStage'),
    whoMail: document.getElementById('adWhoMail'),
    modal: document.getElementById('adModal'),
    modalTitle: document.getElementById('modalTitle'),
    modalBody: document.getElementById('modalBody'),
    modalClose: document.getElementById('modalClose'),
    toastWrap: document.getElementById('toastWrap')
  };

  function showToast(msg, opts) {
    opts = opts || {};
    const ms = opts.ms || (opts.undo ? 5000 : 2600);
    const t = document.createElement('div');
    t.className = 'toast' + (opts.undo ? ' has-undo' : '');
    t.innerHTML = `<span class="t-dot"></span><span class="toast-msg">${msg}</span>` +
      (opts.undo ? `<button type="button" class="toast-undo-btn" aria-label="بازگردانی">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>
        بازگردانی
      </button>` : '') +
      `<span class="toast-bar" style="animation-duration:${ms}ms"></span>`;
    el.toastWrap.appendChild(t);
    const extras = el.toastWrap.querySelectorAll('.toast');
    extras.forEach((node, i) => {
      if (extras.length - i > 3) node.remove();
    });
    let closed = false;
    const hide = () => {
      if (closed) return;
      closed = true;
      t.style.opacity = '0';
      t.style.transform = 'translateY(8px)';
      t.style.transition = 'all 0.25s ease';
      setTimeout(() => t.remove(), 260);
    };
    if (opts.undo) {
      t.querySelector('.toast-undo-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        if (closed) return;
        opts.undo();
        hide();
      });
    }
    setTimeout(hide, ms);
  }

  function openModal(title, bodyHTML, wide) {
    el.modalTitle.textContent = title;
    el.modalBody.innerHTML = bodyHTML;
    const dlg = el.modal.querySelector('.modal-dialog');
    if (dlg) dlg.classList.toggle('is-wide', !!wide);
    el.modal.hidden = false;
  }

  function closeModal() {
    el.modal.hidden = true;
    el.modalBody.innerHTML = '';
  }

  const pv = document.getElementById('adPreview');
  const pvBody = document.getElementById('pvBody');
  const pvClose = document.getElementById('pvClose');
  const FEAT_MAP = {
    food: ['فرمولاسیون متعادل و مناسب تغذیه روزانه', 'بسته‌بندی تازه با تاریخ مصرف مشخص', 'مناسب طوطی‌سانان و پرندگان زینتی', 'ارسال سریع با بسته‌بندی ایمن'],
    medicine: ['ضمانت اصالت کالا', 'مشاوره رایگان قبل از مصرف', 'تاریخ انقضای معتبر', 'مناسب دوره نقاهت و تقویت'],
    med: ['ضمانت اصالت کالا', 'مشاوره رایگان قبل از مصرف', 'تاریخ انقضای معتبر', 'مناسب دوره نقاهت و تقویت'],
    toy: ['جنس ایمن و بدون رنگ سمی', 'کمک به کاهش کسالت و پرکنی', 'قابل شست‌وشو و بادوام', 'غنی‌سازی محیط قفس'],
    gear: ['نصب ساده در خانه', 'جنس مقاوم و قابل شست‌وشو', 'طراحی مناسب تهویه و بهداشت', 'سازگار با قفس استاندارد'],
    bird: ['مشاوره انتخاب نژاد', 'راهنمای هفته‌های اول نگهداری', 'پشتیبانی پس از خرید', 'بررسی سلامت پیش از تحویل'],
    pack: ['صرفه‌جویی نسبت به خرید تکی', 'ترکیب هماهنگ اقلام ضروری', 'مناسب شروع نگهداری', 'ارسال یکجا و سریع']
  };
  function previewFeats(p) {
    if (p.feats && p.feats.length) return p.feats;
    return FEAT_MAP[p.cat] || FEAT_MAP.gear;
  }
  function previewGals(p) {
    const g = (p.gallery && p.gallery.length) ? p.gallery.slice() : [];
    if (p.thumb && g.indexOf(p.thumb) < 0) g.unshift(p.thumb);
    return g.length ? g : [p.thumb || ''];
  }
  function openProductPreview(item) {
    if (!pv || !item) return;
    const sale = item.old > item.price;
    const gals = previewGals(item);
    const current = item.thumb || gals[0];
    const tick = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>';
    const oos = item.oos || prodQty(item) <= 0;
    pvBody.innerHTML = `
      <div class="pv-grid">
        <div class="pv-visual">
          <div class="pv-stage">
            <button type="button" class="pv-nav" data-pv-dir="-1" aria-label="قبل">‹</button>
            <div class="pv-main"><img id="pvMain" src="${esc(current)}" alt=""></div>
            <button type="button" class="pv-nav" data-pv-dir="1" aria-label="بعد">›</button>
          </div>
          <div class="pv-thumbs">${gals.map((src) => `<button type="button" class="${src === current ? 'is-on' : ''}" data-pv-src="${esc(src)}"><img src="${esc(src)}" alt=""></button>`).join('')}</div>
        </div>
        <aside class="pv-buy">
          <span class="pv-kicker">${esc((item.cats || [item.cat]).map((c) => CAT_LABELS[c] || c).join(' · '))}</span>
          <h2>${esc(item.title)}</h2>
          <p class="pv-desc">${esc(item.desc || 'این محصول از اقلام منتخب فروشگاه است.')}</p>
          <ul class="pv-feats">${previewFeats(item).map((t) => `<li>${tick}${esc(t)}</li>`).join('')}</ul>
          <div class="pv-deal">
            ${sale ? `<span class="pv-off">٪${toFaNum(Math.round((item.old - item.price) / item.old * 100))} تخفیف</span>` : ''}
            <div class="pv-price"><strong>${toFaNum(item.price)} تومان</strong>${sale ? `<del>${toFaNum(item.old)} تومان</del>` : ''}</div>
            <div class="pv-meta">${oos ? 'ناموجود' : 'موجودی: ' + toFaNum(prodQty(item))}</div>
          </div>
        </aside>
      </div>
    `;
    pvBody.dataset.gals = gals.join('|');
    function showSrc(src) {
      const img = document.getElementById('pvMain');
      if (!img || !src) return;
      img.src = src;
      pvBody.querySelectorAll('.pv-thumbs button').forEach((b) => b.classList.toggle('is-on', b.getAttribute('data-pv-src') === src));
    }
    pvBody.querySelectorAll('[data-pv-src]').forEach((b) => b.addEventListener('click', () => showSrc(b.getAttribute('data-pv-src'))));
    pvBody.querySelectorAll('[data-pv-dir]').forEach((b) => {
      b.addEventListener('click', () => {
        const arr = (pvBody.dataset.gals || '').split('|').filter(Boolean);
        const img = document.getElementById('pvMain');
        if (!img || !arr.length) return;
        let i = arr.indexOf(img.getAttribute('src'));
        if (i < 0) i = 0;
        showSrc(arr[(i + Number(b.getAttribute('data-pv-dir')) + arr.length) % arr.length]);
      });
    });
    pv.hidden = false;
  }
  function closePreview() {
    if (pv) pv.hidden = true;
    if (pvBody) pvBody.innerHTML = '';
  }
  if (pvClose) pvClose.addEventListener('click', closePreview);
  if (pv) {
    let pvDown = false;
    pv.addEventListener('mousedown', (e) => { pvDown = e.target === pv; });
    pv.addEventListener('click', (e) => { if (e.target === pv && pvDown) closePreview(); });
  }

  el.modalClose.addEventListener('click', closeModal);
  let modalDownOnBackdrop = false;
  el.modal.addEventListener('mousedown', (e) => {
    modalDownOnBackdrop = e.target === el.modal;
  });
  el.modal.addEventListener('click', (e) => {
    if (e.target === el.modal && modalDownOnBackdrop) closeModal();
  });

  // ورود و خروج
  function openApp(email) {
    el.login.hidden = true;
    el.app.hidden = false;
    el.whoMail.textContent = email;
    renderView();
  }

  function logout() {
    localStorage.removeItem('tn_admin_session');
    sessionStorage.removeItem('tn_admin_session');
    el.app.hidden = true;
    el.login.hidden = false;
    el.pass.value = '';
    el.loginErr.hidden = true;
  }

  el.loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const emailVal = el.email.value.trim().toLowerCase();
    const passVal = el.pass.value;
    if ((CREDENTIALS.alts || [CREDENTIALS.email]).includes(emailVal) && passVal === CREDENTIALS.pass) {
      el.loginErr.hidden = true;
      const store = el.remember.checked ? localStorage : sessionStorage;
      store.setItem('tn_admin_session', emailVal);
      openApp(emailVal);
    } else {
      el.loginErr.hidden = false;
    }
  });

  el.passToggle.addEventListener('click', () => {
    el.pass.type = el.pass.type === 'password' ? 'text' : 'password';
  });

  el.out.addEventListener('click', logout);

  // منوی موبایل
  function closeMenu() {
    el.side.classList.remove('is-open');
    el.scrim.hidden = true;
  }
  el.burger.addEventListener('click', () => {
    el.side.classList.toggle('is-open');
    el.scrim.hidden = !el.side.classList.contains('is-open');
  });
  el.scrim.addEventListener('click', closeMenu);

  // سایدبار
  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.nav-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      state.view = btn.dataset.view;
      closeMenu();
      renderView();
    });
  });

  // ==========================================
  // نمودار SVG تعاملی
  // ==========================================
  function buildChartHTML(chartData, gradId) {
    const W = 720, H = 240;
    const pad = { top: 24, right: 24, bottom: 34, left: 48 };
    const innerW = W - pad.left - pad.right;
    const innerH = H - pad.top - pad.bottom;

    const vals = chartData.values;
    const maxVal = Math.max(...vals) * 1.15;
    const stepX = innerW / Math.max(vals.length - 1, 1);

    const pts = vals.map((v, i) => ({
      x: pad.left + i * stepX,
      y: pad.top + innerH - (v / maxVal) * innerH,
      v,
      label: chartData.labels[i]
    }));

    let linePath = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i], p1 = pts[i + 1];
      const cx = (p0.x + p1.x) / 2;
      linePath += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
    }

    const areaPath = `${linePath} L ${pts[pts.length - 1].x} ${pad.top + innerH} L ${pts[0].x} ${pad.top + innerH} Z`;

    const gridLines = [0, 0.25, 0.5, 0.75, 1].map((t) => {
      const y = pad.top + innerH - t * innerH;
      const val = Math.round(maxVal * t * 10) / 10;
      return `
        <line x1="${pad.left}" y1="${y}" x2="${W - pad.right}" y2="${y}" class="chart-grid-line"/>
        <text x="${pad.left - 10}" y="${y + 4}" text-anchor="end" class="chart-axis-text">${toFaNum(val)}</text>
      `;
    }).join('');

    const xLabels = pts.map((p) =>
      `<text x="${p.x}" y="${H - 8}" text-anchor="middle" class="chart-axis-text">${p.label}</text>`
    ).join('');

    const dots = pts.map((p) =>
      `<circle cx="${p.x}" cy="${p.y}" r="4.5" class="chart-dot"
        data-label="${p.label}" data-val="${toFaNum(p.v)} ${chartData.unit}"
        data-px="${(p.x / W) * 100}" data-py="${(p.y / H) * 100}"/>`
    ).join('');

    return `
      <div class="chart-box">
        <div class="chart-tooltip" id="chartTooltip"></div>
        <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" class="chart-svg">
          <defs>
            <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#1f824e" stop-opacity="0.26"/>
              <stop offset="100%" stop-color="#1f824e" stop-opacity="0.01"/>
            </linearGradient>
          </defs>
          ${gridLines}
          <path d="${areaPath}" fill="url(#${gradId})"/>
          <path d="${linePath}" fill="none" stroke="#196a40" stroke-width="3" stroke-linecap="round"/>
          ${xLabels}
          ${dots}
        </svg>
      </div>
    `;
  }

  function bindChartTooltip() {
    const tooltip = document.getElementById('chartTooltip');
    if (!tooltip) return;
    el.stage.querySelectorAll('.chart-dot').forEach((dot) => {
      dot.addEventListener('mouseenter', () => {
        tooltip.innerHTML = `<span>${dot.dataset.label}</span><strong>${dot.dataset.val}</strong>`;
        tooltip.style.left = `${dot.dataset.px}%`;
        tooltip.style.top = `${dot.dataset.py}%`;
        tooltip.style.opacity = '1';
      });
      dot.addEventListener('mouseleave', () => {
        tooltip.style.opacity = '0';
      });
    });
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;');
  }
  function productHref(p) {
    return 'shop.html?id=' + encodeURIComponent(p.id);
  }
  function courseHref(c) {
    return 'course-detail.html?id=' + encodeURIComponent(c.id);
  }
  function articleHref(a) {
    const slug = a.slug || a.id;
    return 'article.html?slug=' + encodeURIComponent(slug);
  }
  function rankRow(idx, p, statStrong, statLabel) {
    return `
      <a class="rank-item" href="${esc(p.href)}" target="_blank" rel="noopener">
        <span class="rank-num">${toFaNum(idx + 1)}</span>
        ${p.thumb ? `<img class="rank-thumb" src="${esc(p.thumb)}" alt="">` : ''}
        <div class="rank-info">
          <p class="rank-title">${esc(p.title)}</p>
          <div class="rank-meta"><span dir="ltr">${esc(p.meta || '')}</span></div>
        </div>
        <div class="rank-stat"><strong>${statStrong}</strong><span>${statLabel}</span></div>
      </a>
    `;
  }
  function buildTopPages() {
    const pages = [
      { title: 'صفحه اصلی', href: 'index.html', meta: 'index.html', views: 14820, thumb: makeSquareThumb('🏠', '#e7f6ee', '#bce8d0') },
      { title: 'فروشگاه', href: 'shop.html', meta: 'shop.html', views: 9240, thumb: makeSquareThumb('🛒', '#fef3c7', '#fde68a') },
      { title: 'مقالات', href: 'articles.html', meta: 'articles.html', views: 6100, thumb: makeSquareThumb('📰', '#ecfdf5', '#a7f3d0') },
      { title: 'دوره‌های آموزشی', href: 'course.html', meta: 'course.html', views: 5400, thumb: makeSquareThumb('🎓', '#f0fdf4', '#bbf7d0') }
    ];
    DB.articles.forEach((a) => {
      pages.push({ title: a.title, href: articleHref(a), meta: articleHref(a), views: a.views || 0, thumb: a.thumb });
    });
    DB.products.forEach((p) => {
      pages.push({ title: p.title, href: productHref(p), meta: productHref(p), views: p.views || 0, thumb: p.thumb });
    });
    DB.courses.forEach((c) => {
      pages.push({ title: c.title, href: courseHref(c), meta: courseHref(c), views: c.views || 0, thumb: c.thumb });
    });
    return pages.sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 5);
  }
  function findProd(id) {
    const s = String(id);
    return DB.products.find((x) => String(x.id) === s);
  }
  const SHOP_KEY = 'tooti-admin-shop';
  function shopCatId(c) {
    return c === 'medicine' ? 'med' : c;
  }
  function persistShop() {
    var baseCats = [
      { id: 'food', label: 'تغذیه و خوراک' },
      { id: 'med', label: 'مکمل غذایی' },
      { id: 'toy', label: 'اسباب‌بازی و سرگرمی' },
      { id: 'gear', label: 'قفس و لوازم جانبی' },
      { id: 'bird', label: 'فروش پرنده' },
      { id: 'pack', label: 'پک ویژه' }
    ];
    var seenCat = {};
    var catList = [];
    baseCats.concat(DB.catList || []).forEach(function (c) {
      if (!c || !c.id || c.id === 'all') return;
      var cid = shopCatId(c.id);
      if (seenCat[cid]) return;
      seenCat[cid] = true;
      catList.push({
        id: cid,
        label: (baseCats.find(function (b) { return b.id === cid; }) || {}).label || c.label || CAT_LABELS[c.id] || cid,
        icon: c.icon || ''
      });
    });
    const payload = {
      categories: [{ id: 'all', label: 'همه محصولات' }].concat(catList),
      products: DB.products.map((p) => ({
        id: String(p.id),
        created: Number(p.created) || 0,
        name: p.title,
        cat: shopCatId(p.cat),
        cats: (p.cats && p.cats.length ? p.cats : [p.cat]).map(shopCatId),
        bird: p.bird || 'general',
        price: p.price || 0,
        old: p.old || 0,
        img: p.thumb || p.img || '',
        thumb: p.thumb || p.img || '',
        gallery: p.gallery && p.gallery.length ? p.gallery : [p.thumb || p.img].filter(Boolean),
        desc: p.desc || '',
        feats: p.feats && p.feats.length ? p.feats : [],
        rating: p.rating || 4.8,
        reviews: p.reviews || 0,
        stock: p.stock !== false,
        badge: p.badge || '',
        views: p.views || 0,
        sold: Number(p.sold) || 0,
        qty: prodQty(p),
        oos: !!p.oos || prodQty(p) <= 0,
        stock: !p.oos && prodQty(p) > 0,
        draft: !!p.draft,
        deal: !!p.deal,
        dealOrder: Number(p.dealOrder) || 0,
        variants: Array.isArray(p.variants) ? p.variants : []
      }))
    };
    try { localStorage.setItem(SHOP_KEY, JSON.stringify(payload)); } catch (e) {}
  }

  const LANDING_KEY = 'tooti-landing';
  function defaultLanding() {
    return {
      hero: {
        kicker: '🦜 طوطی نی نی؛ مرجع آموزش و فروشگاه پرنده‌ها',
        title: 'سلام! امروز برای پرنده‌ات دنبال چی می‌گردی؟',
        desc: 'اسم پرنده، دوره یا محصولت رو بنویس تا برات پیداش کنیم 😉',
        placeholder: 'مثلاً: غذای عروس هلندی، قفس، سخن‌گویی…',
        btn: 'جستجو کن',
        suggestLabel: 'پیشنهاد ما:',
        tags: ['غذای طوطی', 'آموزش سخن‌گویی', 'قفس', 'نگهداری قرقاول']
      },
      quick: {
        kicker: 'دسترسی سریع',
        title: 'دنبال چی می‌گردی؟',
        items: [
          { id: 'q1', title: 'غذا', link: 'shop.html', img: 'assets/images/prod-pellet.jpg' },
          { id: 'q2', title: 'مکمل غذایی', link: 'shop.html', img: 'assets/images/prod-vitamin.jpg' },
          { id: 'q3', title: 'اسباب‌بازی', link: 'shop.html', img: 'assets/images/prod-toy.jpg' },
          { id: 'q4', title: 'آموزش', link: 'course.html', img: 'assets/images/hero.jpg' },
          { id: 'q5', title: 'لوازم', link: 'shop.html', img: 'assets/images/prod-cage.jpg' },
          { id: 'q6', title: 'فروش پرنده', link: 'shop.html', img: 'assets/images/cat-parrots.jpg' },
          { id: 'q7', title: 'قناری', link: 'shop.html', img: 'assets/images/cat-canary.jpg' },
          { id: 'q8', title: 'کبوتر', link: 'shop.html', img: 'assets/images/cat-dove.jpg' }
        ]
      },
      deals: {
        title: 'شگفت‌انگیز طوطی نی نی',
        sub: 'با خرید پک می‌تونید تو هزینه‌هاتون صرفه‌جویی کنید و خرید به‌صرفه‌تری داشته باشید.',
        side: 'تخفیف‌های ویژه',
        hours: 12
      },
      arts: {
        kicker: 'آموزش رایگان',
        icon: 'book',
        title: 'جدیدترین مقاله‌ها و آموزش‌های رایگان',
        sub: 'بدون ثبت‌نام و کاملاً رایگان؛ هر هفته یک مقاله کاربردی جدید برای پرنده‌دارها منتشر می‌شود.',
        items: []
      },
      courses: {
        kicker: 'دوره‌های آموزشی',
        icon: 'grad',
        title: 'حرفه‌ای شو؛ با دوره‌های تخصصی',
        sub: 'دوره‌های آنلاین با پشتیبانی مدرس و دسترسی مادام‌العمر — از نگهداری طوطی تا پرورش قرقاول.',
        items: []
      },
      shop: {
        kicker: 'فروشگاه',
        icon: 'bag',
        title: 'محصولات پرفروش پرنده‌دارها',
        sub: 'غذا، اسباب‌بازی، قفس و مکمل‌های اصل و باکیفیت — با ضمانت اصالت و ارسال سریع.',
        items: []
      },
      about: {
        kicker: 'درباره طوطی نی نی',
        icon: 'shield',
        title: 'چرا طوطی نی نی؟',
        sub: 'ما باور داریم هر پرنده‌ای شایسته بهترین زندگی است؛ برای همین آموزش، محصول و پشتیبانی را یک‌جا کنار هم آوردیم.',
        items: [
          { icon: 'truck', title: 'ارسال سریع و مطمئن', text: 'سفارش‌ها حداکثر تا ۴۸ ساعت کاری ارسال می‌شوند؛ تهران تحویل ۲۴ ساعته.' },
          { icon: 'shield', title: 'ضمانت اصالت کالا', text: 'همه محصولات دارای ضمانت اصالت و کیفیت هستند؛ خیالتان راحت باشد.' },
          { icon: 'headset', title: 'مشاوره رایگان', text: 'کارشناسان ما قبل و بعد از خرید، برای انتخاب و نگهداری کنار شما هستند.' },
          { icon: 'card', title: 'پرداخت امن', text: 'درگاه پرداخت مطمئن با پشتیبانی از همه کارت‌های عضو شتاب.' }
        ]
      },
      reviews: {
        kicker: 'رضایت شما',
        icon: 'chat',
        title: 'نظرات شما عزیزان',
        sub: 'نتیجه گرفتن شما اعتبار ماست؛ نظرات و رضایت مشتریان و هنرجوهای خوب طوطی نی نی',
        items: [
          { id: 'g1', img: 'assets/images/gal-1.jpg' },
          { id: 'g2', img: 'assets/images/gal-2.jpg' },
          { id: 'g3', img: 'assets/images/gal-3.jpg' },
          { id: 'g4', img: 'assets/images/gal-4.jpg' },
          { id: 'g5', img: 'assets/images/gal-5.jpg' }
        ]
      },
      layout: ['home', 'categories', 'deals', 'articles', 'courses', 'shop', 'about', 'gallerySec', 'faq', 'socials'],
      colors: {
        primary: '#2D6A4F',
        accent: '#E8823C',
        darkAccent: '#7ED4A4',
        lightBg: '#FAF6EE',
        darkBg: '#12201A'
      },
      faq: {
        kicker: 'سؤالات متداول',
        icon: 'help',
        title: 'سؤالی داری؟ اینجا جوابش هست',
        items: [
          { q: 'آیا مقالات و آموزش‌ها واقعاً رایگان هستند؟', a: 'بله! همه مقاله‌ها و آموزش‌های پایه سایت کاملاً رایگان هستند و بدون نیاز به ثبت‌نام در دسترس همه قرار دارند. هر هفته هم یک مقاله جدید منتشر می‌شود.' },
          { q: 'سفارش‌ها چند روزه ارسال می‌شوند؟', a: 'سفارش‌های تهران معمولاً تا ۲۴ ساعت و سفارش‌های شهرستان تا ۴۸ تا ۷۲ ساعت کاری ارسال می‌شوند. کد پیگیری هم بلافاصله بعد از ارسال برایتان پیامک می‌شود.' },
          { q: 'آیا برای پرنده‌های خاص مشاوره هم دارید؟', a: 'بله، مشاوره رایگان از طریق چت و تماس تلفنی در دسترس است. کارشناسان ما در زمینه طوطی‌سانان، ماکیان و پرندگان آبزی پاسخگوی سؤالات شما هستند.' },
          { q: 'دوره‌ها آنلاین هستند یا حضوری؟', a: 'همه دوره‌ها آنلاین و ویدیویی هستند؛ بعد از خرید، دسترسی مادام‌العمر دارید و می‌توانید از پشتیبانی و جلسه پرسش‌وپاسخ مدرس استفاده کنید.' },
          { q: 'امکان مرجوعی محصول وجود دارد؟', a: 'بله، تا ۷ روز بعد از دریافت سفارش، در صورت سالم بودن بسته‌بندی و استفاده نشدن از محصول، امکان مرجوعی وجود دارد.' }
        ]
      },
      socials: {
        title: 'با طوطی نی نی در ارتباط باش',
        sub: 'کانال و پیج رسمی؛ آموزش، تخفیف و اخبار پرنده‌ها همین‌جا منتشر می‌شود.',
        items: [
          {
            id: 'insta',
            enabled: true,
            title: 'پیج اینستاگرام',
            handle: '@tootinini',
            desc: 'آموزش روزانه و پشت‌صحنه فروشگاه',
            link: 'https://instagram.com/tootinini',
            icon: 'instagram',
            style: 'insta'
          },
          {
            id: 'tg',
            enabled: true,
            title: 'کانال تلگرام',
            handle: 't.me/tootinini',
            desc: 'مقاله رایگان و خبر تخفیف‌ها',
            link: 'https://t.me/tootinini',
            icon: 'telegram',
            style: 'tg'
          }
        ]
      }
    };
  }
  function loadLanding() {
    var d = defaultLanding();
    try {
      var s = JSON.parse(localStorage.getItem(LANDING_KEY) || 'null');
      if (s) {
        if (s.hero) Object.assign(d.hero, s.hero);
        if (s.quick) {
          d.quick.kicker = s.quick.kicker || d.quick.kicker;
          d.quick.title = s.quick.title || d.quick.title;
          if (Array.isArray(s.quick.items) && s.quick.items.length) d.quick.items = s.quick.items;
        }
        if (s.deals) Object.assign(d.deals, s.deals);
        if (s.colors) Object.assign(d.colors, s.colors);
        if (Array.isArray(s.layout) && s.layout.length) d.layout = s.layout;
        ['arts', 'courses', 'shop', 'about', 'reviews', 'faq', 'socials'].forEach(function (k) {
          if (!s[k]) return;
          d[k].kicker = s[k].kicker || d[k].kicker;
          d[k].title = s[k].title || d[k].title;
          if (s[k].icon != null) d[k].icon = s[k].icon;
          if (s[k].sub != null) d[k].sub = s[k].sub;
          if (Array.isArray(s[k].items)) d[k].items = s[k].items;
        });
      }
    } catch (e) {}
    return d;
  }
  function saveLanding(L) {
    try {
      const copy = JSON.parse(JSON.stringify(L, function (k, v) {
        if (k === '_url') return undefined;
        return v;
      }));
      if (copy.reviews && Array.isArray(copy.reviews.items)) {
        copy.reviews.items = copy.reviews.items.map(function (it) {
          var src = it.src || it.img || '';
          if (src.indexOf('data:') === 0) src = 'idb:' + it.id;
          return { id: it.id, type: it.type || 'image', src: src };
        });
      }
      localStorage.setItem(LANDING_KEY, JSON.stringify(copy));
      return true;
    } catch (e) {
      return false;
    }
  }
  const COURSE_PAGE_KEY = 'tooti-course-page';
  function defaultCoursePage() {
    return {
      hero: {
        kicker: 'آکادمی تخصصی طوطی نی نی',
        title: 'یادگیری اصولی و حرفه‌ای',
        accent: 'پرورش و نگهداری پرندگان',
        desc: 'مجموعه کامل دوره‌های ویدیویی، رفتارشناسی، تغذیه و تکثیر با تدریس اساتید و کارشناسان ارشد، دسترسی همیشگی و پشتیبانی فنی.',
        searchPh: 'جستجوی دوره (مثال: کاسکو، اهلی کردن، تغذیه...)',
        colorMode: 'solid',
        iconColor: '#6ee7b7',
        iconColor2: '#34d399',
        valueColor: '#34d399',
        valueColor2: '#6ee7b7',
        stats: [
          { id: 's1', icon: '', value: '۱۲+', label: 'دوره فعال' },
          { id: 's2', icon: '', value: '۱۵۰۰+', label: 'دانشجو' },
          { id: 's3', icon: '', value: '۱۰۰٪', label: 'پشتیبانی آنلاین' }
        ]
      },
      slides: [
        { id: 'sl1', courseId: 'tooti-home', title: 'دوره جامع مسترکلاس طوطی‌سانان', price: 890000, badge: 'پرفروش‌ترین دوره', badgeColor: '#dc2626', img: 'assets/images/cat-parrots.jpg', sub: 'رفتارشناسی، رفع ناهنجاری‌ها و تغذیه تخصصی' },
        { id: 'sl2', courseId: '', title: 'صفر تا صد پرورش و تکثیر قرقاول', price: 1490000, badge: 'دوره تخصصی', badgeColor: '#10b981', img: 'assets/images/cat-poultry.jpg', sub: 'تجهیز سالن، انکوباسیون و بازاریابی تضمینی' }
      ],
      categories: [
        { id: 'all', label: 'همه دوره‌ها' },
        { id: 'parrot', label: 'طوطی‌سانان' },
        { id: 'canary', label: 'قناری و فنچ' },
        { id: 'pheasant', label: 'قرقاول و طاووس' },
        { id: 'water', label: 'پرندگان آبزی' },
        { id: 'care', label: 'نگهداری عمومی' }
      ],
      listOrder: []
    };
  }
  function loadCoursePage() {
    const d = defaultCoursePage();
    try {
      const s = JSON.parse(localStorage.getItem(COURSE_PAGE_KEY) || 'null');
      if (!s) return d;
      if (s.hero) Object.assign(d.hero, s.hero);
      if (Array.isArray(s.hero && s.hero.stats)) d.hero.stats = s.hero.stats;
      if (Array.isArray(s.slides)) d.slides = s.slides;
      if (Array.isArray(s.categories) && s.categories.length) d.categories = s.categories;
      if (Array.isArray(s.listOrder)) d.listOrder = s.listOrder;
    } catch (e) {}
    return d;
  }
  function saveCoursePage(P) {
    try {
      localStorage.setItem(COURSE_PAGE_KEY, JSON.stringify(P));
      return true;
    } catch (e) {
      return false;
    }
  }
  const MINI_PAGE_KEY = 'tooti-mini-page';
  function defaultMiniPage() {
    const d = defaultCoursePage();
    d.hero.kicker = 'مینی‌دوره‌های رایگان طوطی نی نی';
    d.hero.title = 'شروع سریع با';
    d.hero.accent = 'مینی‌دوره‌های رایگان';
    d.hero.desc = 'جلسات کوتاه و کاربردی برای نگهداری روزمره پرنده؛ ثبت‌نام رایگان است و بعد از ثبت‌نام در پنل کاربری در دسترس خواهد بود.';
    d.hero.searchPh = 'جستجوی مینی‌دوره (مثال: قفس، قناری، عروس...)';
    d.hero.stats = [
      { id: 's1', icon: '', value: '۶+', label: 'مینی‌دوره رایگان' },
      { id: 's2', icon: '', value: '۱۵۰۰+', label: 'دانشجو' },
      { id: 's3', icon: '', value: '۱۰۰٪', label: 'پشتیبانی آنلاین' }
    ];
    d.slides = [
      { id: 'sl1', courseId: 'mini-start', title: 'شروع نگهداری طوطی', price: 0, badge: 'پرفروش‌ترین دوره', badgeColor: '#dc2626', img: 'assets/images/cat-parrots.jpg', sub: 'چک‌لیست هفته اول ورود پرنده به خانه' },
      { id: 'sl2', courseId: '', title: 'بهداشت قفس قدم‌به‌قدم', price: 0, badge: 'رایگان', badgeColor: '#10b981', img: 'assets/images/cat-poultry.jpg', sub: 'برنامه کوتاه نظافت و ضدعفونی ایمن' }
    ];
    d.categories = [
      { id: 'all', label: 'همه مینی‌دوره‌ها' },
      { id: 'parrot', label: 'طوطی‌سانان' },
      { id: 'canary', label: 'قناری و فنچ' },
      { id: 'care', label: 'نگهداری عمومی' }
    ];
    return d;
  }
  function loadMiniPage() {
    const d = defaultMiniPage();
    try {
      const s = JSON.parse(localStorage.getItem(MINI_PAGE_KEY) || 'null');
      if (!s) return d;
      if (s.hero) Object.assign(d.hero, s.hero);
      if (Array.isArray(s.hero && s.hero.stats)) d.hero.stats = s.hero.stats;
      if (Array.isArray(s.slides)) d.slides = s.slides;
      if (Array.isArray(s.categories) && s.categories.length) d.categories = s.categories;
      if (Array.isArray(s.listOrder)) d.listOrder = s.listOrder;
    } catch (e) {}
    return d;
  }
  function saveMiniPage(P) {
    try { localStorage.setItem(MINI_PAGE_KEY, JSON.stringify(P)); return true; } catch (e) { return false; }
  }
  const CONTACT_PAGE_KEY = 'tooti-contact-page';
  function defaultContactPage() {
    return {
      hero: {
        badge: 'پشتیبانی فعال و پاسخگویی سریع',
        title: 'کنار شماییم؛ با عشق و تخصص 🦜',
        sub: 'سوالی درباره نگهداری، دوره‌های آموزشی یا سفارش‌ها دارید؟ پیام بگذارید تا با کمال میل راهنماییتان کنیم.',
        colorMode: 'solid',
        iconColor: '#fef08a',
        iconColor2: '#fbbf24',
        valueColor: '#ffffff',
        valueColor2: '#fef08a',
        stats: [
          { id: 's1', icon: '', title: 'پاسخ فوری', sub: 'معمولاً کمتر از ۲ ساعت' },
          { id: 's2', icon: '', title: 'مشاوره مستقیم', sub: 'واتساپ، تلگرام و اینستاگرام' }
        ]
      },
      form: {
        title: 'فرم ارتباط مستقیم',
        sub: 'موضوع را انتخاب کرده و پیام خود را برای ما ارسال کنید:'
      },
      topics: [
        { id: 't1', label: 'مشاوره پرنده', value: 'مشاوره تخصصی پرنده' },
        { id: 't2', label: 'دوره‌های VIP', value: 'دوره‌ها و آموزش‌های VIP' },
        { id: 't3', label: 'سفارش و ارسال', value: 'سفارش، خرید و ارسال' },
        { id: 't4', label: 'سایر موضوعات', value: 'انتقاد، پیشنهاد و سایر' }
      ],
      channels: {
        title: 'کانال‌ها و شبکه‌های ما',
        sub: 'در فضای مجازی با طوطی نی نی همراه باشید و از آموزش‌ها لذت ببرید:',
        instagram: { on: true, title: 'پیج اینستاگرام طوطی نی نی', sub: 'آموزش‌های ویدیویی، لایو و استوری‌ها', href: 'https://instagram.com/tootinini', tag: 'عضویت' },
        telegram: { on: true, title: 'کانال رسمی تلگرام', sub: 'اطلاع‌رسانی دوره‌ها، تخفیف‌ها و مقالات', href: 'https://t.me/tootinini', tag: 'ورود به کانال' },
        phoneLabel: 'تماس مستقیم و واتساپ (کلیک برای کپی)',
        phone: '۰۹۱۲-۰۰۰-۰۰۰۰',
        emailLabel: 'پست الکترونیک رسمی',
        email: 'info@tootinini.ir',
        hours: 'شنبه تا پنج‌شنبه از ساعت ۹:۰۰ صبح تا ۱۸:۰۰ عصر در خدمت شما هستیم.'
      }
    };
  }
  function loadContactPage() {
    const d = defaultContactPage();
    try {
      const s = JSON.parse(localStorage.getItem(CONTACT_PAGE_KEY) || 'null');
      if (!s) return d;
      if (s.hero) {
        Object.assign(d.hero, s.hero);
        if (Array.isArray(s.hero.stats)) d.hero.stats = s.hero.stats;
      }
      if (s.form) Object.assign(d.form, s.form);
      if (Array.isArray(s.topics) && s.topics.length) d.topics = s.topics;
      d.topicIcons = (s.topicIcons && typeof s.topicIcons === 'object') ? Object.assign({}, s.topicIcons) : {};
      if (s.channels) {
        Object.assign(d.channels, s.channels);
        if (s.channels.instagram) Object.assign(d.channels.instagram, s.channels.instagram);
        if (s.channels.telegram) Object.assign(d.channels.telegram, s.channels.telegram);
      }
    } catch (e) {}
    return d;
  }
  function saveContactPage(P) {
    try { localStorage.setItem(CONTACT_PAGE_KEY, JSON.stringify(P)); return true; } catch (e) { return false; }
  }
  const SHOP_PAGE_KEY = 'tooti-shop-page';
  function defaultShopPage() {
    return {
      slides: [
        { id: 's1', img: 'assets/images/hero.jpg', badge: 'پیشنهاد شگفت‌انگیز هفته', title: 'تغذیه اصولی؛ راز شادابی طوطی‌ها', text: 'تخفیف ویژه انواع سرلاک‌های پریمیوم وارداتی و پلت‌های ارگانیک با تاریخ انقضای معتبر.', btn: 'مشاهده خوراک و مکمل‌ها ←', href: 'shop.html?cat=food', o1: '#07241a', a1: 0.9, o2: '#0c4630', a2: 0.58, o3: '#105a3c', a3: 0.12, cta1: '#3dce7a', cta2: '#1b7a54' },
        { id: 's2', img: 'assets/images/prod-toy.jpg', badge: 'سرگرمی امن', title: 'اسباب‌بازی جویدنی و غنی‌سازی محیط', text: 'کاهش کسالت و پرکنی با تاب، نردبان و جعبه جستجوی غذا.', btn: 'مشاهده اسباب‌بازی‌ها ←', href: 'shop.html?cat=toy', o1: '#07241a', a1: 0.9, o2: '#0c4630', a2: 0.58, o3: '#105a3c', a3: 0.12, cta1: '#3dce7a', cta2: '#1b7a54' },
        { id: 's3', img: 'assets/images/prod-vitamin.jpg', badge: 'بهداشت و درمان', title: 'مکمل غذایی اصل با ضمانت', text: 'ویتامین، کلسیم و اسپری ضدکنه برای روزهای حساس پرنده.', btn: 'مشاهده مکمل غذایی ←', href: 'shop.html?cat=med', o1: '#07241a', a1: 0.9, o2: '#0c4630', a2: 0.58, o3: '#105a3c', a3: 0.12, cta1: '#3dce7a', cta2: '#1b7a54' }
      ],
      categories: [
        { id: 'all', label: 'همه محصولات' },
        { id: 'food', label: 'تغذیه و خوراک' },
        { id: 'med', label: 'مکمل غذایی' },
        { id: 'toy', label: 'اسباب‌بازی و سرگرمی' },
        { id: 'gear', label: 'قفس و لوازم جانبی' },
        { id: 'bird', label: 'فروش پرنده' },
        { id: 'pack', label: 'پک ویژه' }
      ],
      dropShadow: true,
      dropColor: '#0f4c3a',
      dropAlpha: 0.14
    };
  }
  function loadShopPage() {
    const d = defaultShopPage();
    try {
      const s = JSON.parse(localStorage.getItem(SHOP_PAGE_KEY) || 'null');
      if (!s) return d;
      if (Array.isArray(s.slides) && s.slides.length) d.slides = s.slides;
      if (Array.isArray(s.categories) && s.categories.length) d.categories = s.categories;
      if (s.dropShadow != null) d.dropShadow = !!s.dropShadow;
      if (s.dropColor) d.dropColor = s.dropColor;
      if (s.dropAlpha != null) d.dropAlpha = Number(s.dropAlpha);
    } catch (e) {}
    return d;
  }
  function saveShopPage(P) {
    try { localStorage.setItem(SHOP_PAGE_KEY, JSON.stringify(P)); return true; } catch (e) { return false; }
  }
  const LEARN_PAGE_KEY = 'tooti-articles-page';
  function defaultLearnPage() {
    return {
      hero: {
        kicker: 'دانشنامه جامع و آکادمی تخصصی طوطی نی‌نی',
        title: 'آموزش‌های کاربردی و',
        accent: 'مینی‌دوره‌ها',
        sub: 'راهنمای علمی و تجربی برای پرورش، سلامت، رفتارشناسی و تغذیه اصولی انواع نژادهای پرنده.',
        searchPh: 'جستجو در مقالات، مینی‌دوره‌ها، نژادها و موضوعات...',
        badgeTop: 'آموزش‌های رایگان',
        badgeTopSub: 'مبتدی تا پیشرفته',
        badgeBottom: 'بیش از ۱۰۰+ ساعت آموزش ویدیویی',
        bannerSec: 4.8
      },
      banners: [
        { id: 'b1', img: 'assets/images/hero.jpg' },
        { id: 'b2', img: 'assets/images/cat-parrots.jpg' },
        { id: 'b3', img: 'assets/images/prod-vitamin.jpg' }
      ],
      topics: ['همه موضوعات', 'غذا و تغذیه', 'دارو و درمان', 'بهداشت و قفس', 'پرریزی و لک', 'رفتارشناسی و تربیت', 'راهنمای خرید'],
      birds: [
        { id: 'all', label: 'همه پرنده‌ها', breeds: ['همه نژادها'] },
        { id: 'parrot', label: 'طوطی‌سانان', breeds: ['همه نژادها', 'گرینچیک', 'ملنگو', 'عروس هلندی', 'کاسکو', 'کاکادو', 'برزیلی'] },
        { id: 'canary', label: 'قناری و فنچ', breeds: ['همه نژادها', 'قناری رسمی', 'فینچ زبرا', 'گلدین'] },
        { id: 'poultry', label: 'مرغ و خروس', breeds: ['همه نژادها', 'مرغ و خروس'] },
        { id: 'waterfowl', label: 'آبزی', breeds: ['همه نژادها', 'اردک و قو', 'غاز'] },
        { id: 'pheasant', label: 'قرقاول و طاووس', breeds: ['همه نژادها', 'قرقاول آمریکایی', 'قرقاول لیدی', 'طاووس'] }
      ],
      featured: { title: 'پیشنهادی سایت', icon: '🔥', items: [] },
      popular: { title: 'محبوب‌ترین آموزش‌ها', icon: '⭐', items: [] }
    };
  }
  function loadLearnPage() {
    const d = defaultLearnPage();
    try {
      const s = JSON.parse(localStorage.getItem(LEARN_PAGE_KEY) || 'null');
      if (!s) return d;
      if (s.hero) Object.assign(d.hero, s.hero);
      if (Array.isArray(s.banners) && s.banners.length) d.banners = s.banners;
      if (Array.isArray(s.topics) && s.topics.length) d.topics = s.topics;
      d.topicIcons = (s.topicIcons && typeof s.topicIcons === 'object') ? Object.assign({}, s.topicIcons) : {};
      if (Array.isArray(s.birds) && s.birds.length) d.birds = s.birds;
      if (s.featured) {
        Object.assign(d.featured, s.featured);
        if (Array.isArray(s.featured.items)) d.featured.items = s.featured.items;
      }
      if (s.popular) {
        Object.assign(d.popular, s.popular);
        if (Array.isArray(s.popular.items)) d.popular.items = s.popular.items;
      }
    } catch (e) {}
    return d;
  }
  function saveLearnPage(P) {
    try { localStorage.setItem(LEARN_PAGE_KEY, JSON.stringify(P)); return true; } catch (e) { return false; }
  }
  function persistArtTax(patch) {
    state.artTax = state.artTax || {};
    if (patch.topics) state.artTax.topics = patch.topics.slice();
    if (patch.topicIcons) state.artTax.topicIcons = Object.assign({}, patch.topicIcons);
    if (patch.birds) state.artTax.birds = JSON.parse(JSON.stringify(patch.birds));
    const stored = loadLearnPage();
    if (state.artTax.topics) stored.topics = state.artTax.topics;
    if (state.artTax.topicIcons) stored.topicIcons = state.artTax.topicIcons;
    if (state.artTax.birds) stored.birds = state.artTax.birds;
    saveLearnPage(stored);
    if (state.learnDraft) {
      if (stored.topics) state.learnDraft.topics = stored.topics.slice();
      if (stored.topicIcons) state.learnDraft.topicIcons = Object.assign({}, stored.topicIcons);
      if (stored.birds) state.learnDraft.birds = JSON.parse(JSON.stringify(stored.birds));
    }
  }
  function artTopicList() {
    const src = (state.artTax && state.artTax.topics) || loadLearnPage().topics || [];
    const t = src.filter(function (x) { return x && x !== 'همه موضوعات'; });
    return t.length ? t : ['تغذیه', 'مقاله'];
  }
  function artBirdList() {
    if (state.artTax && Array.isArray(state.artTax.birds) && state.artTax.birds.length) return state.artTax.birds;
    return loadLearnPage().birds || [];
  }
  function mediaDb() {
    return new Promise(function (resolve, reject) {
      var req = indexedDB.open('tooti-media', 1);
      req.onupgradeneeded = function () {
        if (!req.result.objectStoreNames.contains('files')) req.result.createObjectStore('files');
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
  }
  function mediaPut(id, blob) {
    return mediaDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction('files', 'readwrite');
        tx.objectStore('files').put(blob, id);
        tx.oncomplete = function () { resolve(); };
        tx.onerror = function () { reject(tx.error); };
      });
    });
  }
  function mediaGet(id) {
    return mediaDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction('files', 'readonly');
        var r = tx.objectStore('files').get(id);
        r.onsuccess = function () { resolve(r.result || null); };
        r.onerror = function () { reject(r.error); };
      });
    });
  }
  function fillIdbMedia(root) {
    (root || document).querySelectorAll('[data-idb]').forEach(function (node) {
      var id = node.getAttribute('data-idb');
      if (!id) return;
      mediaGet(id).then(function (blob) {
        if (!blob) return;
        node.src = URL.createObjectURL(blob);
      }).catch(function () {});
    });
  }
  const TRASH_KEY = 'tooti-admin-trash';
  DB.trash = [];
  function persistTrash() {
    try { localStorage.setItem(TRASH_KEY, JSON.stringify(DB.trash || [])); } catch (e) {}
  }
  function toTrash(kind, item) {
    if (!item) return;
    DB.trash = DB.trash || [];
    DB.trash.unshift({ kind: kind, item: JSON.parse(JSON.stringify(item)), at: Date.now() });
    persistTrash();
  }
  function restoreTrashItems(kind, ids) {
    const want = {};
    (ids || []).forEach((id) => { want[String(id)] = true; });
    const rest = [];
    (DB.trash || []).forEach((row) => {
      const id = row && row.item ? String(row.item.id) : '';
      if (row.kind === kind && want[id]) {
        if (kind === 'product') DB.products.unshift(row.item);
        else if (kind === 'course') DB.courses.unshift(row.item);
        else if (kind === 'article') DB.articles.unshift(row.item);
      } else rest.push(row);
    });
    DB.trash = rest;
    persistTrash();
    if (kind === 'product') persistShop();
    if (kind === 'course') persistCourses();
    if (kind === 'article') persistArticles();
  }
  function kindFa(k) {
    return { product: 'محصول', course: 'دوره', article: 'مقاله', user: 'کاربر' }[k] || k;
  }
  function ensureCat(id, label) {
    if (!id) return;
    CAT_LABELS[id] = label || CAT_LABELS[id] || id;
    DB.catList = DB.catList || [];
    if (!DB.catList.some((c) => c.id === id)) DB.catList.push({ id: id, label: CAT_LABELS[id] });
  }

  // ==========================================
  // ۱. پیشخوان و آمار (بازدید | فروشگاه | کاربران)
  // ==========================================
  function renderTrafficHTML() {
    const d = ANALYTICS.traffic;
    const range = state.trafficRange;

    const kpis = d.kpis.map((k) => `
      <div class="kpi-card">
        <div class="kpi-top">
          <span class="kpi-label">${k.label}</span>
          <div class="kpi-icon">${ICONS[k.icon]}</div>
        </div>
        <div class="kpi-value">${k.value}<small>${k.unit}</small></div>
        <div class="kpi-foot"><span>${k.sub}</span><span class="trend-badge">${k.trend}</span></div>
      </div>
    `).join('');

    const pagesList = buildTopPages().map((p, idx) => rankRow(idx, p, toFaNum(p.views), 'بازدید')).join('');

    const topViewedProds = [...DB.products].sort((a, b) => b.views - a.views).slice(0, 5);
    const prodList = topViewedProds.map((p, idx) => rankRow(idx, {
      href: productHref(p),
      thumb: p.thumb,
      title: p.title,
      meta: CAT_LABELS[p.cat] || p.cat || ''
    }, toFaNum(p.views), 'بازدید')).join('');

    return `
      <div class="kpi-grid cols-4">${kpis}</div>
      <div class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">نمودار روند بازدید سایت</h2>
            <p class="card-desc">نمایش دقیق ترافیک ورودی کاربران در بازه انتخابی</p>
          </div>
          <div class="seg-tabs" data-range-group="traffic">
            <button type="button" class="seg-btn ${range === '24h' ? 'is-active' : ''}" data-range="24h">۲۴ ساعت</button>
            <button type="button" class="seg-btn ${range === '7d' ? 'is-active' : ''}" data-range="7d">۷ روز</button>
            <button type="button" class="seg-btn ${range === '30d' ? 'is-active' : ''}" data-range="30d">ماهانه</button>
          </div>
        </div>
        ${buildChartHTML(d.charts[range], 'trafficGrad')}
      </div>
      <div class="split-grid">
        <div class="card">
          <div class="card-head"><div><h2 class="card-title">پربازدیدترین صفحات</h2><p class="card-desc">۵ صفحه برتر سایت بر اساس تعداد بازدید</p></div></div>
          <div class="rank-list">${pagesList}</div>
        </div>
        <div class="card">
          <div class="card-head"><div><h2 class="card-title">پربازدیدترین محصولات</h2><p class="card-desc">۵ محصولی که بیشترین توجه کاربران را جلب کرده‌اند</p></div></div>
          <div class="rank-list">${prodList}</div>
        </div>
      </div>
    `;
  }

  function renderStoreHTML() {
    const d = ANALYTICS.store;
    const range = state.storeRange;

    const summaryCards = d.salesSummary.map((k) => `
      <div class="kpi-card">
        <div class="kpi-top">
          <span class="kpi-label">${k.label}</span>
          <div class="kpi-icon">${ICONS[k.icon]}</div>
        </div>
        <div class="kpi-value">${k.value}<small>${k.unit}</small></div>
        <div class="kpi-foot"><span>${k.sub}</span><span class="trend-badge">${k.trend}</span></div>
      </div>
    `).join('');

    const filteredProducts = DB.products
      .filter((p) => state.storeProductCat === 'all' || p.cat === state.storeProductCat)
      .sort((a, b) => b.sold - a.sold)
      .slice(0, 5);

    const productsList = filteredProducts.map((p, idx) => rankRow(idx, {
      href: productHref(p),
      thumb: p.thumb,
      title: p.title,
      meta: (CAT_LABELS[p.cat] || '') + ' · ' + toFaNum(p.price * p.sold) + ' تومان'
    }, toFaNum(p.sold) + ' عدد', 'تعداد فروش')).join('');

    const topCourses = [...DB.courses].sort((a, b) => b.students - a.students).slice(0, 5);
    const coursesList = topCourses.map((c, idx) => rankRow(idx, {
      href: courseHref(c),
      thumb: c.thumb,
      title: c.title,
      meta: toFaNum(c.price * c.students) + ' تومان'
    }, toFaNum(c.students) + ' ثبت‌نام', 'فروش کل')).join('');

    return `
      <div class="kpi-grid">${summaryCards}</div>
      <div class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">نمودار درآمد فروشگاه</h2>
            <p class="card-desc">روند فروش کل (محصولات + دوره‌ها) بر حسب میلیون تومان</p>
          </div>
          <div class="seg-tabs" data-range-group="store">
            <button type="button" class="seg-btn ${range === '24h' ? 'is-active' : ''}" data-range="24h">۲۴ ساعت</button>
            <button type="button" class="seg-btn ${range === '7d' ? 'is-active' : ''}" data-range="7d">۷ روز</button>
            <button type="button" class="seg-btn ${range === '30d' ? 'is-active' : ''}" data-range="30d">ماهانه</button>
          </div>
        </div>
        ${buildChartHTML(d.charts[range], 'storeGrad')}
      </div>
      <div class="split-grid">
        <div class="card">
          <div class="card-head"><div><h2 class="card-title">پرفروش‌ترین محصولات</h2><p class="card-desc">اولویت مرتب‌سازی بر اساس بیشترین تعداد فروش</p></div></div>
          <div class="cat-filter-bar">
            <button type="button" class="cat-chip ${state.storeProductCat === 'all' ? 'is-active' : ''}" data-store-cat="all">همه (کلی)</button>
            <button type="button" class="cat-chip ${state.storeProductCat === 'food' ? 'is-active' : ''}" data-store-cat="food">غذا</button>
            <button type="button" class="cat-chip ${state.storeProductCat === 'medicine' ? 'is-active' : ''}" data-store-cat="medicine">مکمل غذایی</button>
            <button type="button" class="cat-chip ${state.storeProductCat === 'toy' ? 'is-active' : ''}" data-store-cat="toy">اسباب‌بازی</button>
          </div>
          <div class="rank-list">${productsList}</div>
        </div>
        <div class="card">
          <div class="card-head"><div><h2 class="card-title">پرفروش‌ترین دوره‌ها</h2><p class="card-desc">۵ دوره برتر بر اساس تعداد شرکت‌کننده</p></div></div>
          <div class="rank-list">${coursesList}</div>
        </div>
      </div>
    `;
  }

  // تب جدید: آمار کاربران (مجموع کاربران، بیشترین خرید دوره، بیشترین خرید محصول ارسال‌شده)
  function renderUsersStatsHTML() {
    const range = state.usersRange;
    const totalCourseOrders = DB.users.reduce((s, u) => s + u.coursesBought, 0);
    const totalShipped = DB.users.reduce((s, u) => s + u.shippedOrders, 0);

    const topCourseBuyers = [...DB.users].sort((a, b) => b.coursesBought - a.coursesBought).slice(0, 5);
    const topProductBuyers = [...DB.users].sort((a, b) => b.shippedOrders - a.shippedOrders).slice(0, 5);

    const courseBuyersList = topCourseBuyers.map((u, idx) => `
      <div class="rank-item">
        <span class="rank-num">${toFaNum(idx + 1)}</span>
        <div class="user-avatar-sm">${u.name.charAt(0)}</div>
        <div class="rank-info">
          <p class="rank-title">${u.name}</p>
          <div class="rank-meta"><span dir="ltr">${u.phone}</span><span>عضویت: ${u.joined}</span></div>
        </div>
        <div class="rank-stat">
          <strong>${toFaNum(u.coursesBought)} دوره</strong>
          <span>خریداری‌شده</span>
        </div>
      </div>
    `).join('');

    const productBuyersList = topProductBuyers.map((u, idx) => `
      <div class="rank-item">
        <span class="rank-num">${toFaNum(idx + 1)}</span>
        <div class="user-avatar-sm">${u.name.charAt(0)}</div>
        <div class="rank-info">
          <p class="rank-title">${u.name}</p>
          <div class="rank-meta"><span dir="ltr">${u.phone}</span><span>جمع خرید: ${u.totalSpent} ت</span></div>
        </div>
        <div class="rank-stat">
          <strong>${toFaNum(u.shippedOrders)} سفارش</strong>
          <span>ارسال‌شده</span>
        </div>
      </div>
    `).join('');

    return `
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">مجموع کاربران ثبت‌نام‌شده</span>
            <div class="kpi-icon">${ICONS.users}</div>
          </div>
          <div class="kpi-value">۳,۸۴۲<small>کاربر</small></div>
          <div class="kpi-foot"><span>${toFaNum(DB.users.length)} کاربر فعال در نمونه</span><span class="trend-badge">+۱۸.۳٪</span></div>
        </div>

        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">کل دوره‌های خریداری‌شده</span>
            <div class="kpi-icon">${ICONS.grad}</div>
          </div>
          <div class="kpi-value">${toFaNum(totalCourseOrders + 640)}<small>ثبت‌نام</small></div>
          <div class="kpi-foot"><span>توسط کاربران عضو سایت</span><span class="trend-badge">+۱۵.۱٪</span></div>
        </div>

        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">سفارشات محصول ارسال‌شده</span>
            <div class="kpi-icon">${ICONS.truck}</div>
          </div>
          <div class="kpi-value">${toFaNum(totalShipped + 1120)}<small>سفارش</small></div>
          <div class="kpi-foot"><span>تحویل و ارسال موفق</span><span class="trend-badge">+۲۱.۶٪</span></div>
        </div>
      </div>

      <div class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">نمودار رشد ثبت‌نام کاربران</h2>
            <p class="card-desc">تعداد کاربران جدید عضو شده در سایت بر اساس بازه زمانی</p>
          </div>
          <div class="seg-tabs" data-range-group="users">
            <button type="button" class="seg-btn ${range === '24h' ? 'is-active' : ''}" data-range="24h">۲۴ ساعت</button>
            <button type="button" class="seg-btn ${range === '7d' ? 'is-active' : ''}" data-range="7d">۷ روز</button>
            <button type="button" class="seg-btn ${range === '30d' ? 'is-active' : ''}" data-range="30d">ماهانه</button>
          </div>
        </div>
        ${buildChartHTML(ANALYTICS.users.charts[range], 'usersGrad')}
      </div>

      <div class="split-grid">
        <div class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">بیشترین خرید دوره</h2>
              <p class="card-desc">۵ کاربر برتر با بیشترین تعداد دوره خریداری‌شده</p>
            </div>
          </div>
          <div class="rank-list">${courseBuyersList}</div>
        </div>

        <div class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">بیشترین خرید محصول (ارسال‌شده)</h2>
              <p class="card-desc">۵ کاربر وفادار با بیشترین سفارش ارسال‌شده</p>
            </div>
          </div>
          <div class="rank-list">${productBuyersList}</div>
        </div>
      </div>
    `;
  }

  function renderDashboard() {
    const tab = state.statsTab;
    const headerMap = {
      traffic: ['آمار بازدید سایت', 'تحلیل ترافیک، صفحات پربازدید و محصولات محبوب کاربران'],
      store: ['آمار فروش فروشگاه', 'گزارش فروش ۲۴ ساعته، هفتگی، ماهانه و تفکیک دسته‌بندی محصولات'],
      users: ['آمار کاربران', 'مجموع کاربران، بیشترین خرید دوره و بیشترین سفارشات ارسال‌شده']
    };
    el.title.textContent = headerMap[tab][0];
    el.sub.textContent = headerMap[tab][1];

    const bodyHTML = tab === 'traffic'
      ? renderTrafficHTML()
      : tab === 'store'
        ? renderStoreHTML()
        : renderUsersStatsHTML();

    el.stage.innerHTML = `
      <div class="analytics-layout">
        <div class="analytics-body">${bodyHTML}</div>

        <aside class="stats-dock" aria-label="تغییر نوع آمار">
          <span class="dock-title">نوع آمار</span>
          <button type="button" class="dock-btn ${tab === 'traffic' ? 'is-active' : ''}" data-stat-tab="traffic" title="آمار بازدید سایت">
            ${ICONS.trafficDock}
            <span>بازدید</span>
          </button>
          <button type="button" class="dock-btn ${tab === 'store' ? 'is-active' : ''}" data-stat-tab="store" title="آمار فروش فروشگاه">
            ${ICONS.storeDock}
            <span>فروشگاه</span>
          </button>
          <button type="button" class="dock-btn ${tab === 'users' ? 'is-active' : ''}" data-stat-tab="users" title="آمار کاربران">
            ${ICONS.users}
            <span>کاربران</span>
          </button>
        </aside>
      </div>
    `;

    el.stage.querySelectorAll('[data-stat-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.statsTab = btn.dataset.statTab;
        renderDashboard();
      });
    });

    el.stage.querySelectorAll('.seg-tabs').forEach((group) => {
      const target = group.dataset.rangeGroup;
      group.querySelectorAll('.seg-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (target === 'traffic') state.trafficRange = btn.dataset.range;
          else if (target === 'store') state.storeRange = btn.dataset.range;
          else state.usersRange = btn.dataset.range;
          renderDashboard();
        });
      });
    });

    el.stage.querySelectorAll('[data-store-cat]').forEach((chip) => {
      chip.addEventListener('click', () => {
        state.storeProductCat = chip.dataset.storeCat;
        renderDashboard();
      });
    });

    bindChartTooltip();
  }

  function prodQty(p) {
    if (p.oos) return 0;
    const n = Number(p.qty);
    if (Number.isFinite(n)) return Math.max(0, n);
    return p.stock === false ? 0 : 20;
  }
  function catBar(active, attr) {
    const list = (DB.catList && DB.catList.length) ? DB.catList : [
      { id: 'food', label: 'تغذیه و خوراک' },
      { id: 'medicine', label: 'مکمل غذایی' },
      { id: 'toy', label: 'اسباب‌بازی و سرگرمی' }
    ];
    return `<div class="cat-filter-bar" style="margin:0">
      <button type="button" class="cat-chip ${active === 'all' ? 'is-active' : ''}" ${attr}="all">همه</button>
      ${list.map((c) => `<button type="button" class="cat-chip ${active === c.id ? 'is-active' : ''}" ${attr}="${esc(c.id)}">${esc(c.label)}</button>`).join('')}
    </div>`;
  }
  function filterByCat(cat) {
    return DB.products.filter((p) => {
      if (cat === 'all') return true;
      const cats = p.cats && p.cats.length ? p.cats : [p.cat];
      return cats.includes(cat) || p.cat === cat;
    });
  }
  function sortPickedFirst(list, map) {
    return list.slice().sort((a, b) => {
      const ac = map && map[String(a.id)] ? 1 : 0;
      const bc = map && map[String(b.id)] ? 1 : 0;
      return bc - ac;
    });
  }
  function bumpRow(id, on, preserveOrder) {
    const row = el.stage.querySelector('[data-row="' + String(id).replace(/"/g, '') + '"]');
    if (!row || !row.parentElement) return;
    if (on && !preserveOrder) row.parentElement.insertBefore(row, row.parentElement.firstChild);
    const box = row.querySelector('input[type="checkbox"]');
    if (box) box.checked = !!on;
  }
  function attachLiveSearch(inputId, map, preserveOrder, withCheck) {
    const input = document.getElementById(inputId);
    if (!input || !map) return;
    const wrap = input.closest('.search-box') || input.parentElement;
    wrap.classList.add('live-wrap');
    let drop = wrap.querySelector('.live-drop');
    if (!drop) {
      drop = document.createElement('div');
      drop.className = 'live-drop';
      drop.hidden = true;
      wrap.appendChild(drop);
    }
    const paint = () => {
      const q = input.value.trim().toLowerCase();
      if (!q) { drop.hidden = true; drop.innerHTML = ''; return; }
      const hits = DB.products.filter((p) => (p.title || '').toLowerCase().includes(q)).slice(0, 25);
      drop.hidden = false;
      drop.innerHTML = hits.length ? hits.map((p) => `
        <div class="live-row" data-lid="${esc(String(p.id))}">
          ${withCheck ? `<input type="checkbox" data-lid="${esc(String(p.id))}" ${map[String(p.id)] ? 'checked' : ''}>` : ''}
          <img src="${esc(p.thumb)}" alt="">
          <span class="live-name">${esc(p.title)}</span>
          <span class="live-acts">
            <button type="button" class="live-ico live-edit" data-ledit="${esc(String(p.id))}" title="ویرایش">${ICONS.edit}</button>
            <button type="button" class="live-ico live-del" data-ldel="${esc(String(p.id))}" title="حذف">${ICONS.trash}</button>
          </span>
        </div>`).join('') : '<div class="live-empty">موردی پیدا نشد</div>';
      if (withCheck) {
        drop.querySelectorAll('input[data-lid]').forEach((ch) => {
          ch.addEventListener('change', (e) => {
            e.stopPropagation();
            const id = ch.getAttribute('data-lid');
            map[String(id)] = ch.checked;
            bumpRow(id, ch.checked, preserveOrder);
          });
        });
      }
      drop.querySelectorAll('.live-row').forEach((row) => {
        row.addEventListener('click', (e) => {
          if (e.target.closest('.live-ico, input')) return;
          const item = findProd(row.getAttribute('data-lid'));
          drop.hidden = true;
          if (item) openProductPreview(item);
        });
      });
      drop.querySelectorAll('[data-ledit]').forEach((b) => {
        b.addEventListener('click', (e) => {
          e.stopPropagation();
          const item = findProd(b.getAttribute('data-ledit'));
          drop.hidden = true;
          if (item) openProductModal(item);
        });
      });
      drop.querySelectorAll('[data-ldel]').forEach((b) => {
        b.addEventListener('click', (e) => {
          e.stopPropagation();
          const id = String(b.getAttribute('data-ldel'));
          const item = findProd(id);
          if (!item) return;
          toTrash('product', item);
          DB.products = DB.products.filter((x) => String(x.id) !== id);
          persistShop();
          drop.hidden = true;
          renderProducts();
          showToast('«' + (item.title || 'محصول') + '» حذف شد', {
            ms: 5000,
            undo: () => {
              restoreTrashItems('product', [id]);
              showToast('موارد بازگردانی شد');
              renderProducts();
            }
          });
        });
      });
    };
    input.addEventListener('input', paint);
    input.addEventListener('focus', paint);
    input.addEventListener('keydown', (e) => { e.stopPropagation(); });
  }
  document.addEventListener('mousedown', (e) => {
    document.querySelectorAll('.live-drop').forEach((d) => {
      if (d.parentElement && !d.parentElement.contains(e.target)) d.hidden = true;
    });
  });
  let prodPaint = false;
  let prodPaintOn = true;
  document.addEventListener('mouseup', () => { prodPaint = false; });
  function searchField(id) {
    return `<div class="search-box live-wrap">${ICONS.search}<input type="text" id="${id}" placeholder="جستجوی محصول..." autocomplete="off"><div class="live-drop" hidden></div></div>`;
  }
  function pagesHTML(page, total, attr) {
    if (total <= 1) return '';
    return `<div class="pagination">
      <button type="button" class="page-btn" ${attr}="${page - 1}" ${page === 1 ? 'disabled' : ''}>قبلی</button>
      ${Array.from({ length: total }, (_, i) => `<button type="button" class="page-btn ${page === i + 1 ? 'is-active' : ''}" ${attr}="${i + 1}">${toFaNum(i + 1)}</button>`).join('')}
      <button type="button" class="page-btn" ${attr}="${page + 1}" ${page === total ? 'disabled' : ''}>بعدی</button>
    </div>`;
  }
  function viewToggleHTML(layout) {
    const isGrid = layout === 'grid';
    return `<div class="view-toggle" role="group" aria-label="حالت نمایش">
      <button type="button" class="${!isGrid ? 'is-on' : ''}" data-layout="list" title="نمایش افقی">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>
      </button>
      <button type="button" class="${isGrid ? 'is-on' : ''}" data-layout="grid" title="نمایش گرید">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>
      </button>
    </div>`;
  }
  function qtyStepper(id, val) {
    return `<div class="qty-step">
      <button type="button" data-qminus="${esc(String(id))}">−</button>
      <input type="number" min="0" data-qinp="${esc(String(id))}" value="${val}">
      <button type="button" data-qplus="${esc(String(id))}">+</button>
    </div>`;
  }

  function renderStockPanel() {
    el.title.textContent = 'موجودی انبار';
    el.sub.textContent = 'فقط تعداد موجودی را تغییر دهید و ذخیره کنید تا در فروشگاه اعمال شود';
    const per = 30;
    const list = sortPickedFirst(filterByCat(state.invCat), state.invPicked || {});
    const totalPages = Math.max(1, Math.ceil(list.length / per));
    if (state.invPage > totalPages) state.invPage = totalPages;
    const start = (state.invPage - 1) * per;
    const pageItems = list.slice(start, start + per);
    if (!state.invDraft) state.invDraft = {};
    pageItems.forEach((p) => {
      const k = String(p.id);
      if (state.invDraft[k] == null) state.invDraft[k] = prodQty(p);
    });
    el.stage.innerHTML = `
      <div class="section-toolbar stock-toolbar">
        <button type="button" class="btn-ghost" id="invBack">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><path d="M15 18l-6-6 6-6"/></svg>
          بازگشت به محصولات
        </button>
        <div class="stock-mid">
          <button type="button" class="tool-hero is-alt" id="invQtyBulk">افزایش موجودی دسته جمعی</button>
          <button type="button" class="btn-primary" id="invSave">ذخیره موجودی</button>
        </div>
        <div class="stock-end">
          ${searchField('invSearch')}${catBar(state.invCat, 'data-inv-cat')}
          ${viewToggleHTML(state.invLayout)}
        </div>
      </div>
      <div class="stock-list${state.invLayout === 'grid' ? ' is-grid' : ''}">${pageItems.map((p) => `
        <div class="stock-row" data-row="${esc(String(p.id))}">
          <img src="${esc(p.thumb)}" alt="" data-preview="${esc(String(p.id))}">
          <strong class="pv-hit" data-preview="${esc(String(p.id))}">${esc(p.title)}</strong>
          ${qtyStepper(p.id, state.invDraft[String(p.id)])}
          <button type="button" class="oos-btn ${(state.invDraft[String(p.id)] || 0) <= 0 ? 'is-on' : ''}" data-oos="${esc(String(p.id))}">ناموجود</button>
        </div>
      `).join('')}</div>
      ${pagesHTML(state.invPage, totalPages, 'data-inv-page')}
    `;
    el.stage.querySelectorAll('[data-layout]').forEach((b) => {
      b.addEventListener('click', () => {
        state.invLayout = b.getAttribute('data-layout') === 'grid' ? 'grid' : 'list';
        renderStockPanel();
      });
    });
    el.stage.querySelectorAll('[data-inv-cat]').forEach((b) => {
      b.addEventListener('click', () => { state.invCat = b.getAttribute('data-inv-cat'); state.invPage = 1; renderStockPanel(); });
    });
    el.stage.querySelectorAll('[data-inv-page]').forEach((b) => {
      b.addEventListener('click', () => {
        const pg = Number(b.getAttribute('data-inv-page'));
        if (pg >= 1 && pg <= totalPages) { state.invPage = pg; renderStockPanel(); }
      });
    });
    function setQ(id, n) {
      state.invDraft[String(id)] = Math.max(0, Math.floor(Number(n) || 0));
      renderStockPanel();
    }
    el.stage.querySelectorAll('[data-qminus]').forEach((b) => {
      b.addEventListener('click', () => setQ(b.getAttribute('data-qminus'), (state.invDraft[b.getAttribute('data-qminus')] || 0) - 1));
    });
    el.stage.querySelectorAll('[data-qplus]').forEach((b) => {
      b.addEventListener('click', () => setQ(b.getAttribute('data-qplus'), (state.invDraft[b.getAttribute('data-qplus')] || 0) + 1));
    });
    el.stage.querySelectorAll('[data-qinp]').forEach((inp) => {
      inp.addEventListener('change', () => setQ(inp.getAttribute('data-qinp'), inp.value));
    });
    el.stage.querySelectorAll('[data-oos]').forEach((b) => {
      b.addEventListener('click', () => setQ(b.getAttribute('data-oos'), 0));
    });
    el.stage.querySelectorAll('[data-preview]').forEach((n) => {
      n.addEventListener('click', () => {
        const item = findProd(n.getAttribute('data-preview'));
        if (item) openProductPreview(item);
      });
    });
    if (!state.invPicked) state.invPicked = {};
    attachLiveSearch('invSearch', state.invPicked, false, true);
    document.getElementById('invQtyBulk').addEventListener('click', () => {
      state.prodPanel = 'qtybulk';
      state.qtyBulkChecked = null;
      state.qtyBulkPage = 1;
      renderQtyBulkPanel();
    });
    document.getElementById('invBack').addEventListener('click', () => { state.prodPanel = 'list'; renderProducts(); });
    document.getElementById('invSave').addEventListener('click', () => {
      Object.keys(state.invDraft).forEach((id) => {
        const p = findProd(id);
        if (!p) return;
        p.qty = state.invDraft[id];
        p.oos = p.qty <= 0;
        p.stock = p.qty > 0;
      });
      persistShop();
      showToast('موجودی انبار در فروشگاه به‌روز شد');
    });
  }

  function renderBulkPanel() {
    el.title.textContent = 'تغییر قیمت دسته‌جمعی';
    el.sub.textContent = 'افزایش یا کاهش قیمت محصولات انتخاب‌شده؛ دوره‌ها شامل نمی‌شوند';
    const per = 30;
    const list = sortPickedFirst(filterByCat(state.bulkCat), state.bulkChecked || {});
    if (!state.bulkChecked) {
      state.bulkChecked = {};
      list.forEach((p) => { state.bulkChecked[String(p.id)] = true; });
    }
    const totalPages = Math.max(1, Math.ceil(list.length / per));
    if (state.bulkPage > totalPages) state.bulkPage = totalPages;
    const start = (state.bulkPage - 1) * per;
    const pageItems = list.slice(start, start + per);
    const selCount = list.filter((p) => state.bulkChecked[String(p.id)]).length;
    const allOn = list.length > 0 && selCount === list.length;
    el.stage.innerHTML = `
      <div class="section-toolbar stock-toolbar">
        <button type="button" class="btn-ghost" id="bulkBack">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><path d="M15 18l-6-6 6-6"/></svg>
          بازگشت به محصولات
        </button>
        <div class="stock-mid">
          <button type="button" class="btn-primary" id="bulkApply">اعمال روی ${toFaNum(selCount)} مورد</button>
        </div>
        <div class="stock-end">${searchField('bulkSearch')}${catBar(state.bulkCat, 'data-bk-cat')}</div>
      </div>
      <div class="bulk-bar">
        <label class="bulk-all">
          <input type="checkbox" id="bulkAll" ${allOn ? 'checked' : ''}>
          انتخاب همه
        </label>
        <label>نوع
          <select id="bulkDir" class="sort-select">
            <option value="up" ${state.bulkDir === 'up' ? 'selected' : ''}>افزایش قیمت</option>
            <option value="down" ${state.bulkDir === 'down' ? 'selected' : ''}>کاهش قیمت</option>
          </select>
        </label>
        <label>محاسبه
          <select id="bulkKind" class="sort-select">
            <option value="percent" ${state.bulkKind === 'percent' ? 'selected' : ''}>درصدی</option>
            <option value="amount" ${state.bulkKind === 'amount' ? 'selected' : ''}>مبلغی (تومان)</option>
          </select>
        </label>
        <label>مقدار
          <input type="number" class="form-control" id="bulkVal" min="0" value="${state.bulkVal}">
        </label>
      </div>
      <div class="stock-list">${pageItems.map((p) => `
        <div class="stock-row" data-row="${esc(String(p.id))}">
          <input type="checkbox" data-bk-id="${esc(String(p.id))}" ${state.bulkChecked[String(p.id)] ? 'checked' : ''}>
          <img src="${esc(p.thumb)}" alt="" data-preview="${esc(String(p.id))}">
          <strong class="pv-hit" data-preview="${esc(String(p.id))}">${esc(p.title)}</strong>
          <span>موجودی: ${toFaNum(prodQty(p))}</span>
          <span class="media-price">${toFaNum(p.price)} تومان</span>
        </div>
      `).join('')}</div>
      ${pagesHTML(state.bulkPage, totalPages, 'data-bk-page')}
    `;
    attachLiveSearch('bulkSearch', state.bulkChecked, false, true);
    document.getElementById('bulkAll').addEventListener('change', (e) => {
      const on = e.target.checked;
      list.forEach((p) => { state.bulkChecked[String(p.id)] = on; });
      renderBulkPanel();
    });
    document.getElementById('bulkDir').addEventListener('change', (e) => { state.bulkDir = e.target.value; });
    document.getElementById('bulkKind').addEventListener('change', (e) => { state.bulkKind = e.target.value; });
    document.getElementById('bulkVal').addEventListener('input', (e) => { state.bulkVal = Number(e.target.value) || 0; });
    el.stage.querySelectorAll('[data-bk-cat]').forEach((b) => {
      b.addEventListener('click', () => {
        state.bulkCat = b.getAttribute('data-bk-cat');
        state.bulkPage = 1;
        state.bulkChecked = {};
        filterByCat(state.bulkCat).forEach((p) => { state.bulkChecked[String(p.id)] = true; });
        renderBulkPanel();
      });
    });
    el.stage.querySelectorAll('[data-bk-page]').forEach((b) => {
      b.addEventListener('click', () => {
        const pg = Number(b.getAttribute('data-bk-page'));
        if (pg >= 1 && pg <= totalPages) { state.bulkPage = pg; renderBulkPanel(); }
      });
    });
    el.stage.querySelectorAll('[data-bk-id]').forEach((c) => {
      c.addEventListener('change', () => {
        const id = c.getAttribute('data-bk-id');
        state.bulkChecked[id] = c.checked;
        bumpRow(id, c.checked);
      });
    });
    el.stage.querySelectorAll('[data-preview]').forEach((n) => {
      n.addEventListener('click', () => {
        const item = findProd(n.getAttribute('data-preview'));
        if (item) openProductPreview(item);
      });
    });
    document.getElementById('bulkBack').addEventListener('click', () => { state.prodPanel = 'list'; renderProducts(); });
    document.getElementById('bulkApply').addEventListener('click', () => {
      const v = Math.max(0, Number(state.bulkVal) || 0);
      const ids = Object.keys(state.bulkChecked).filter((id) => state.bulkChecked[id]);
      ids.forEach((id) => {
        const p = findProd(id);
        if (!p) return;
        let price = p.price || 0;
        let old = p.old || 0;
        if (state.bulkKind === 'percent') {
          const f = v / 100;
          if (state.bulkDir === 'up') { price = Math.round(price * (1 + f)); if (old) old = Math.round(old * (1 + f)); }
          else { price = Math.max(0, Math.round(price * (1 - f))); if (old) old = Math.max(0, Math.round(old * (1 - f))); }
        } else {
          if (state.bulkDir === 'up') { price += v; if (old) old += v; }
          else { price = Math.max(0, price - v); if (old) old = Math.max(0, old - v); }
        }
        p.price = price;
        if (p.old) p.old = old;
      });
      persistShop();
      showToast('قیمت محصولات انتخاب‌شده به‌روز شد');
      renderBulkPanel();
    });
  }

  function renderQtyBulkPanel() {
    el.title.textContent = 'افزایش موجودی دسته جمعی';
    el.sub.textContent = 'عدد را وارد کنید تا به موجودی محصولات تیک‌خورده اضافه شود';
    const per = 30;
    const list = sortPickedFirst(filterByCat(state.qtyBulkCat), state.qtyBulkChecked || {});
    if (!state.qtyBulkChecked) {
      state.qtyBulkChecked = {};
      filterByCat(state.qtyBulkCat).forEach((p) => { state.qtyBulkChecked[String(p.id)] = true; });
    }
    const totalPages = Math.max(1, Math.ceil(list.length / per));
    if (state.qtyBulkPage > totalPages) state.qtyBulkPage = totalPages;
    const start = (state.qtyBulkPage - 1) * per;
    const pageItems = list.slice(start, start + per);
    const selCount = DB.products.filter((p) => state.qtyBulkChecked[String(p.id)]).length;
    const visSel = list.filter((p) => state.qtyBulkChecked[String(p.id)]).length;
    const allOn = list.length > 0 && visSel === list.length;
    el.stage.innerHTML = `
      <div class="section-toolbar stock-toolbar">
        <button type="button" class="btn-ghost" id="qbBack">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><path d="M15 18l-6-6 6-6"/></svg>
          بازگشت به موجودی
        </button>
        <div class="stock-mid">
          <button type="button" class="btn-primary" id="qbApply">اعمال روی ${toFaNum(selCount)} مورد</button>
        </div>
        <div class="stock-end">${searchField('qtySearch')}${catBar(state.qtyBulkCat, 'data-qb-cat')}</div>
      </div>
      <div class="bulk-bar">
        <label class="bulk-all">
          <input type="checkbox" id="qbAll" ${allOn ? 'checked' : ''}>
          انتخاب همه
        </label>
        <label>مقدار افزایش موجودی
          <input type="number" class="form-control" id="qbVal" min="0" value="${state.qtyBulkVal}">
        </label>
      </div>
      <div class="stock-list">${pageItems.map((p) => `
        <div class="stock-row" data-row="${esc(String(p.id))}">
          <input type="checkbox" data-qb-id="${esc(String(p.id))}" ${state.qtyBulkChecked[String(p.id)] ? 'checked' : ''}>
          <img src="${esc(p.thumb)}" alt="" data-preview="${esc(String(p.id))}">
          <strong class="pv-hit" data-preview="${esc(String(p.id))}">${esc(p.title)}</strong>
          <span>موجودی فعلی: ${toFaNum(prodQty(p))}</span>
        </div>
      `).join('')}</div>
      ${pagesHTML(state.qtyBulkPage, totalPages, 'data-qb-page')}
    `;
    attachLiveSearch('qtySearch', state.qtyBulkChecked, false, true);
    document.getElementById('qbAll').addEventListener('change', (e) => {
      const on = e.target.checked;
      list.forEach((p) => { state.qtyBulkChecked[String(p.id)] = on; });
      renderQtyBulkPanel();
    });
    document.getElementById('qbVal').addEventListener('input', (e) => { state.qtyBulkVal = Number(e.target.value) || 0; });
    el.stage.querySelectorAll('[data-qb-cat]').forEach((b) => {
      b.addEventListener('click', () => {
        state.qtyBulkCat = b.getAttribute('data-qb-cat');
        state.qtyBulkPage = 1;
        state.qtyBulkChecked = {};
        filterByCat(state.qtyBulkCat).forEach((p) => { state.qtyBulkChecked[String(p.id)] = true; });
        renderQtyBulkPanel();
      });
    });
    el.stage.querySelectorAll('[data-qb-page]').forEach((b) => {
      b.addEventListener('click', () => {
        const pg = Number(b.getAttribute('data-qb-page'));
        if (pg >= 1 && pg <= totalPages) { state.qtyBulkPage = pg; renderQtyBulkPanel(); }
      });
    });
    el.stage.querySelectorAll('[data-qb-id]').forEach((c) => {
      c.addEventListener('change', () => {
        const id = c.getAttribute('data-qb-id');
        state.qtyBulkChecked[id] = c.checked;
        bumpRow(id, c.checked);
      });
    });
    el.stage.querySelectorAll('[data-preview]').forEach((n) => {
      n.addEventListener('click', () => {
        const item = findProd(n.getAttribute('data-preview'));
        if (item) openProductPreview(item);
      });
    });
    document.getElementById('qbBack').addEventListener('click', () => { state.prodPanel = 'stock'; renderStockPanel(); });
    document.getElementById('qbApply').addEventListener('click', () => {
      const add = Math.max(0, Math.floor(Number(state.qtyBulkVal) || 0));
      DB.products.forEach((p) => {
        if (!state.qtyBulkChecked[String(p.id)]) return;
        p.qty = prodQty(p) + add;
        p.oos = p.qty <= 0;
        p.stock = p.qty > 0;
      });
      persistShop();
      showToast('موجودی محصولات انتخاب‌شده افزایش یافت');
      renderQtyBulkPanel();
    });
  }

  // ==========================================
  // ۲. مدیریت محصولات (۴ ستون × ۵ ردیف = ۲۰ محصول در هر صفحه)
  // ==========================================
  function renderProducts() {
    if (state.prodPanel === 'stock') return renderStockPanel();
    if (state.prodPanel === 'bulk') return renderBulkPanel();
    if (state.prodPanel === 'qtybulk') return renderQtyBulkPanel();
    el.title.textContent = 'مدیریت محصولات';
    el.sub.textContent = 'آمار محصولات، وضعیت موجودی و فهرست رتبه‌بندی‌شده بر اساس تعداد فروش';

    const perPage = 20;
    const allCount = DB.products.length;
    const draftCount = DB.products.filter((p) => p.draft).length;
    const outCount = DB.products.filter((p) => prodQty(p) <= 0).length;
    const bestCount = DB.products.reduce((max, p) => Math.max(max, Number(p.sold) || 0), 0);
    let filtered;
    if (state.prodStatus === 'draft') filtered = DB.products.filter((p) => p.draft);
    else if (state.prodStatus === 'oos') filtered = DB.products.filter((p) => prodQty(p) <= 0);
    else if (state.prodStatus === 'best' || state.prodStatus === 'all') filtered = filterByCat(state.prodCat);
    else filtered = DB.products.slice();
    if (state.prodSort === 'deal' && state.prodStatus !== 'best') {
      filtered = filtered.filter((p) => p.deal);
    }

    const sortMode = state.prodStatus === 'best' ? 'sold-desc' : state.prodSort;
    filtered.sort((a, b) => {
      if (state.prodStatus !== 'all' && state.prodStatus !== 'best') {
        const ac = state.prodPicked && state.prodPicked[String(a.id)] ? 1 : 0;
        const bc = state.prodPicked && state.prodPicked[String(b.id)] ? 1 : 0;
        if (bc !== ac) return bc - ac;
      }
      if (sortMode === 'sold-desc') {
        const soldDiff = (Number(b.sold) || 0) - (Number(a.sold) || 0);
        if (soldDiff) return soldDiff;
      }
      if (sortMode === 'old') return (a.created || 0) - (b.created || 0);
      if (sortMode === 'price-desc') return (b.price || 0) - (a.price || 0);
      if (sortMode === 'price-asc') return (a.price || 0) - (b.price || 0);
      return (b.created || 0) - (a.created || 0);
    });

    const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
    if (state.prodPage > totalPages) state.prodPage = totalPages;
    const start = (state.prodPage - 1) * perPage;
    const pageItems = filtered.slice(start, start + perPage);

    const isGrid = state.prodLayout === 'grid';
    const cardsHTML = pageItems.map((p, i) => {
      const qty = prodQty(p);
      const id = esc(String(p.id));
      return `
      <article class="media-card${isGrid ? '' : ' product-rank-row'}${p.draft ? ' is-draft' : ''}${state.prodBulkDel && state.prodPicked && state.prodPicked[String(p.id)] ? ' is-picked' : ''}" data-preview="${id}" data-row="${id}">
        ${state.prodBulkDel ? `<label class="card-pick"><input type="checkbox" data-pick="${id}" ${state.prodPicked && state.prodPicked[String(p.id)] ? 'checked' : ''}></label>` : ''}
        <div class="media-thumb-wrap">
          <img src="${esc(p.thumb || '')}" alt="${esc(p.title || '')}">
          ${p.deal ? '<span class="deal-badge">شگفت‌انگیز</span>' : ''}
        </div>
        <div class="media-body">
          <h3 class="media-title pv-hit" title="${esc(p.title || '')}">${esc(p.title || '')}</h3>
          <div class="media-sub">
            <span class="media-price">${toFaNum(p.price)} تومان</span>
            <span class="prod-sale-count">${toFaNum(p.sold || 0)} فروش</span>
            <span class="${qty <= 0 ? 'prod-stock-oos' : 'prod-stock-ok'}">${qty <= 0 ? 'ناموجود' : 'موجودی: ' + toFaNum(qty)}</span>
          </div>
        </div>
        <div class="media-actions">
          <button type="button" class="act-label-btn" data-prod-edit="${id}">${ICONS.edit} ویرایش</button>
          <div class="act-group">
            <button type="button" class="act-btn is-copy" data-prod-copy="${id}" title="کپی کردن محصول">${ICONS.copy}</button>
            <button type="button" class="act-btn is-del" data-prod-del="${id}" title="حذف محصول">${ICONS.trash}</button>
          </div>
        </div>
      </article>`;
    }).join('');

    const paginationHTML = totalPages > 1 ? `
      <div class="pagination">
        <button type="button" class="page-btn" data-p-page="${state.prodPage - 1}" ${state.prodPage === 1 ? 'disabled' : ''}>قبلی</button>
        ${Array.from({ length: totalPages }, (_, i) => `
          <button type="button" class="page-btn ${state.prodPage === i + 1 ? 'is-active' : ''}" data-p-page="${i + 1}">${toFaNum(i + 1)}</button>
        `).join('')}
        <button type="button" class="page-btn" data-p-page="${state.prodPage + 1}" ${state.prodPage === totalPages ? 'disabled' : ''}>بعدی</button>
      </div>
    ` : '';

    const listTitle = state.prodStatus === 'draft' ? 'محصولات پیش‌نویس'
      : state.prodStatus === 'oos' ? 'محصولات ناموجود'
      : state.prodStatus === 'best' ? (state.prodCat === 'all' ? 'پرفروش‌ترین محصولات' : 'پرفروش‌ترین‌های «' + (CAT_LABELS[state.prodCat] || state.prodCat) + '»')
      : state.prodSort === 'deal' ? 'شگفت‌انگیزها'
      : 'همه محصولات';
    const listNote = sortMode === 'sold-desc' ? 'مرتب‌شده بر اساس تعداد فروش، از بیشترین به کمترین' : '';

    el.stage.innerHTML = `
      <div class="section-toolbar">
        <div class="toolbar-right">
          ${state.prodStatus === 'all' || state.prodStatus === 'best' ? catBar(state.prodCat, 'data-p-cat') : ''}
        </div>
        <div class="toolbar-left">
          <button type="button" class="tool-hero" id="btnInv"><span>📦</span> لیست موجودی انبار</button>
          <button type="button" class="tool-hero is-alt" id="btnBulk"><span>💹</span> افزایش دسته جمعی قیمت</button>
          <button type="button" class="btn-primary" id="btnAddProduct">${ICONS.plus} محصول جدید</button>
        </div>
      </div>

      <div class="prod-stats">
        <button type="button" class="prod-stat-card ${state.prodStatus === 'all' ? 'is-active' : ''}" data-p-st="all">
          <span class="prod-stat-icon is-total">📦</span><span class="prod-stat-label">کل محصولات</span><strong class="prod-stat-value">${toFaNum(allCount)}</strong>
        </button>
        <button type="button" class="prod-stat-card ${state.prodStatus === 'oos' ? 'is-active' : ''}" data-p-st="oos">
          <span class="prod-stat-icon is-oos">🚫</span><span class="prod-stat-label">ناموجودها</span><strong class="prod-stat-value">${toFaNum(outCount)}</strong>
        </button>
        <button type="button" class="prod-stat-card ${state.prodStatus === 'draft' ? 'is-active' : ''}" data-p-st="draft">
          <span class="prod-stat-icon is-draft">📝</span><span class="prod-stat-label">پیش‌نویس‌ها</span><strong class="prod-stat-value">${toFaNum(draftCount)}</strong>
        </button>
        <button type="button" class="prod-stat-card ${state.prodStatus === 'best' ? 'is-active' : ''}" data-p-st="best">
          <span class="prod-stat-icon is-best">🏆</span><span class="prod-stat-label">بیشترین فروش</span><strong class="prod-stat-value">${toFaNum(bestCount)}</strong>
        </button>
      </div>

      <div class="prod-list-heading">
        <div class="prod-list-title">
          <h2>${esc(listTitle)}</h2>
          <span>${toFaNum(filtered.length)} محصول</span>
        </div>
        <div class="prod-list-search">${searchField('prodSearchInput')}</div>
        ${state.prodBulkDel ? `<label class="bulk-all prod-select-all"><input type="checkbox" id="prodSelAll"> انتخاب همه</label>
          <button type="button" class="btn-primary" id="prodDelPicked">حذف انتخاب‌شده‌ها</button>` : ''}
        <div class="prod-list-controls">
          <button type="button" class="icon-tool ${state.prodBulkDel ? 'is-on' : ''}" id="btnBulkDel" title="${state.prodBulkDel ? 'انصراف از حذف چندتایی' : 'حذف چندتایی'}">
            ${ICONS.trash}
          </button>
          ${state.prodStatus !== 'best' ? `<select class="sort-select" id="prodSort" aria-label="مرتب‌سازی محصولات">
            <option value="sold-desc" ${state.prodSort === 'sold-desc' ? 'selected' : ''}>بیشترین فروش</option>
            <option value="deal" ${state.prodSort === 'deal' ? 'selected' : ''}>شگفت‌انگیزها</option>
            <option value="new" ${state.prodSort === 'new' ? 'selected' : ''}>جدیدترین</option>
            <option value="old" ${state.prodSort === 'old' ? 'selected' : ''}>قدیمی‌ترین</option>
            <option value="price-desc" ${state.prodSort === 'price-desc' ? 'selected' : ''}>گران‌ترین</option>
            <option value="price-asc" ${state.prodSort === 'price-asc' ? 'selected' : ''}>ارزان‌ترین</option>
          </select>` : ''}
          <div class="view-toggle" role="group" aria-label="حالت نمایش">
            <button type="button" class="${!isGrid ? 'is-on' : ''}" data-layout="list" title="نمایش افقی">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>
            </button>
            <button type="button" class="${isGrid ? 'is-on' : ''}" data-layout="grid" title="نمایش گرید">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>
            </button>
          </div>
        </div>
        ${listNote ? `<small>${listNote}</small>` : ''}
      </div>
      ${pageItems.length ? `<div class="${isGrid ? 'cards-grid-4' : 'product-list-stack'}${state.prodBulkDel ? ' is-selecting' : ''}">${cardsHTML}</div>` : `<div class="placeholder-box"><div class="ph-ico">📦</div><h2>محصولی یافت نشد</h2><p>موردی در این بخش پیدا نشد.</p></div>`}
      ${paginationHTML}
    `;

    if (!state.prodPicked) state.prodPicked = {};
    attachLiveSearch('prodSearchInput', state.prodPicked, state.prodStatus === 'all' || state.prodStatus === 'best', !!state.prodBulkDel);

    const sortSelect = document.getElementById('prodSort');
    if (sortSelect) sortSelect.addEventListener('change', (e) => {
      state.prodSort = e.target.value;
      state.prodPage = 1;
      renderProducts();
    });

    el.stage.querySelectorAll('[data-p-st]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.prodStatus = btn.getAttribute('data-p-st');
        state.prodCat = 'all';
        state.prodSort = 'sold-desc';
        state.prodPage = 1;
        renderProducts();
      });
    });
    el.stage.querySelectorAll('[data-layout]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.prodLayout = btn.getAttribute('data-layout') === 'grid' ? 'grid' : 'list';
        renderProducts();
      });
    });
    el.stage.querySelectorAll('[data-p-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.prodCat = btn.dataset.pCat;
        state.prodPage = 1;
        renderProducts();
      });
    });

    el.stage.querySelectorAll('[data-p-page]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pg = Number(btn.dataset.pPage);
        if (pg >= 1 && pg <= totalPages) {
          state.prodPage = pg;
          renderProducts();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    });

    if (!state.prodPicked) state.prodPicked = {};
    el.stage.querySelectorAll('[data-pick]').forEach((c) => {
      c.addEventListener('click', (e) => e.stopPropagation());
      c.addEventListener('change', () => {
        const id = String(c.getAttribute('data-pick'));
        state.prodPicked[id] = c.checked;
        const row = el.stage.querySelector('[data-row="' + id + '"]');
        if (row) row.classList.toggle('is-picked', !!c.checked);
      });
    });
    el.stage.querySelectorAll('[data-preview]').forEach((n) => {
      n.addEventListener('click', (e) => {
        if (state.prodBulkDel) return;
        if (e.target.closest('.media-actions, .card-pick')) return;
        const item = findProd(n.getAttribute('data-preview'));
        if (item) openProductPreview(item);
      });
    });
    if (state.prodBulkDel) {
      const listEl = el.stage.querySelector('.product-list-stack, .cards-grid-4');
      const setPick = (card, val) => {
        if (!card) return;
        const id = String(card.getAttribute('data-row'));
        state.prodPicked[id] = val;
        card.classList.toggle('is-picked', val);
        const inp = card.querySelector('[data-pick]');
        if (inp) inp.checked = val;
      };
      if (listEl) {
        listEl.addEventListener('mousedown', (e) => {
          if (e.button !== 0) return;
          if (e.target.closest('.media-actions')) return;
          const card = e.target.closest('[data-row]');
          if (!card) return;
          e.preventDefault();
          prodPaint = true;
          const id = String(card.getAttribute('data-row'));
          prodPaintOn = !state.prodPicked[id];
          setPick(card, prodPaintOn);
        });
        listEl.addEventListener('mouseover', (e) => {
          if (!prodPaint) return;
          const card = e.target.closest('[data-row]');
          if (card) setPick(card, prodPaintOn);
        });
      }
    }
    document.getElementById('btnInv').addEventListener('click', () => {
      state.prodPanel = 'stock';
      state.invDraft = {};
      state.invPage = 1;
      renderStockPanel();
    });
    const _qtyBulkGone = document.getElementById('btnQtyBulk');
    if (_qtyBulkGone) _qtyBulkGone.addEventListener('click', () => {
      state.prodPanel = 'qtybulk';
      state.qtyBulkCat = 'all';
      state.qtyBulkPage = 1;
      state.qtyBulkChecked = null;
      renderQtyBulkPanel();
    });
    document.getElementById('btnBulk').addEventListener('click', () => {
      state.prodPanel = 'bulk';
      state.bulkCat = 'all';
      state.bulkPage = 1;
      state.bulkChecked = null;
      renderBulkPanel();
    });
    document.getElementById('btnAddProduct').addEventListener('click', () => openProductModal(null));
    document.getElementById('btnBulkDel').addEventListener('click', () => {
      state.prodBulkDel = !state.prodBulkDel;
      if (!state.prodBulkDel) state.prodPicked = {};
      renderProducts();
    });
    const selAll = document.getElementById('prodSelAll');
    if (selAll) {
      const ids = pageItems.map((p) => String(p.id));
      selAll.checked = ids.length > 0 && ids.every((id) => state.prodPicked[id]);
      selAll.addEventListener('change', () => {
        ids.forEach((id) => { state.prodPicked[id] = selAll.checked; });
        renderProducts();
      });
    }
    const delPicked = document.getElementById('prodDelPicked');
    if (delPicked) delPicked.addEventListener('click', () => {
      const ids = Object.keys(state.prodPicked).filter((id) => state.prodPicked[id]);
      if (!ids.length) { showToast('محصولی انتخاب نشده'); return; }
      const names = ids.map((id) => { const it = findProd(id); return it && it.title; }).filter(Boolean);
      ids.forEach((id) => {
        const item = findProd(id);
        toTrash('product', item);
        DB.products = DB.products.filter((x) => String(x.id) !== String(id));
      });
      persistShop();
      state.prodPicked = {};
      state.prodBulkDel = false;
      renderProducts();
      const delMsg = names.length === 1 ? '«' + names[0] + '» حذف شد'
        : names.length === 2 ? '«' + names[0] + '» و «' + names[1] + '» حذف شد'
        : '«' + names[0] + '» و ' + toFaNum(names.length - 1) + ' مورد دیگر حذف شد';
      showToast(delMsg, {
        ms: 5000,
        undo: () => {
          restoreTrashItems('product', ids);
          showToast('موارد بازگردانی شد');
          renderProducts();
        }
      });
    });

    el.stage.querySelectorAll('[data-prod-edit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = findProd(btn.dataset.prodEdit);
        if (item) openProductModal(item);
      });
    });

    el.stage.querySelectorAll('[data-prod-copy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const orig = findProd(btn.dataset.prodCopy);
        if (!orig) return;
        let copy;
        try { copy = JSON.parse(JSON.stringify(orig)); } catch (err) {
          copy = Object.assign({}, orig, { gallery: (orig.gallery || []).slice(), cats: (orig.cats || []).slice() });
        }
        copy.id = String(orig.id) + '-copy-' + Date.now();
        copy.created = Date.now();
        DB.products.unshift(copy);
        persistShop();
        state.prodPage = 1;
        state.prodSort = 'new';
        showToast('کارت محصول کپی شد');
        renderProducts();
      });
    });

    el.stage.querySelectorAll('[data-prod-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = String(btn.dataset.prodDel);
        const item = findProd(id);
        toTrash('product', item);
        DB.products = DB.products.filter((x) => String(x.id) !== id);
        persistShop();
        renderProducts();
        showToast('«' + ((item && item.title) || 'محصول') + '» حذف شد', {
          ms: 5000,
          undo: () => {
            restoreTrashItems('product', [id]);
            showToast('موارد بازگردانی شد');
            renderProducts();
          }
        });
      });
    });
  }

  function openProductModal(item) {
    const isEdit = Boolean(item);
    const cats = isEdit ? [...(item.cats && item.cats.length ? item.cats : [item.cat].filter(Boolean))] : [];
    const gallery = isEdit ? [...(item.gallery && item.gallery.length ? item.gallery : [item.thumb].filter(Boolean))] : [];
    const feats = isEdit && item.feats && item.feats.length ? item.feats.slice() : [''];
    const variants = (isEdit && Array.isArray(item.variants))
      ? item.variants.map((v) => Object.assign({ amount: '', unit: 'گرم', customUnit: '', price: 0, stock: Number(item.qty != null ? item.qty : 10) }, v))
      : [];
    let cover = isEdit ? (item.thumb || gallery[0] || '') : '';
    const orig = isEdit ? (item.old > item.price ? item.old : item.price) : 0;
    const hasOff = isEdit && item.old > item.price;
    const offAmt = hasOff ? item.old - item.price : 0;
    const offPct = hasOff && item.old ? Math.round((offAmt / item.old) * 100) : 0;

    const catSrc = (DB.catList && DB.catList.length)
      ? DB.catList
      : ['food', 'medicine', 'toy', 'gear', 'bird', 'pack'].map((k) => ({ id: k, label: CAT_LABELS[k] }));
    const catOptions = catSrc.map((c) => `<option value="${esc(c.id)}">${esc(c.label)}</option>`).join('');

    openModal(isEdit ? 'ویرایش محصول' : 'افزودن محصول جدید', `
      <form id="prodForm">
        <div class="field">
          <label>عنوان محصول</label>
          <input type="text" class="form-control" name="title" value="${isEdit ? esc(item.title) : ''}" required>
        </div>
        <div class="field">
          <label>توضیحات</label>
          <textarea class="form-control" name="desc" rows="3">${isEdit ? esc(item.desc || '') : ''}</textarea>
        </div>
        <div class="field">
          <label>ویژگی‌ها (هر مورد یک تیک در صفحه محصول)</label>
          <div id="featList"></div>
          <button type="button" class="btn-ghost" id="featAdd" style="margin-top:8px">${ICONS.plus} افزودن مورد</button>
        </div>
        <div class="field">
          <label>دسته‌بندی‌ها (چندتایی)</label>
          <div class="tag-row" id="catTags"></div>
          <div class="modal-grid-2">
            <select class="form-control" id="catPick">${catOptions}</select>
            <button type="button" class="btn-ghost" id="catAdd">افزودن دسته</button>
          </div>
          <div class="modal-grid-2" style="margin-top:8px">
            <input type="text" class="form-control" id="catCustom" placeholder="دسته سفارشی...">
            <button type="button" class="btn-ghost" id="catAddCustom">افزودن سفارشی</button>
          </div>
        </div>
        <div class="modal-grid-3">
          <div class="field">
            <label>قیمت اصلی (تومان)</label>
            <input type="number" class="form-control" id="priceOrig" value="${orig || (isEdit ? item.price : 0)}" min="0">
          </div>
          <div class="field">
            <label>نوع تخفیف</label>
            <select class="form-control" id="discType">
              <option value="none" ${!hasOff ? 'selected' : ''}>بدون تخفیف</option>
              <option value="percent" ${hasOff ? 'selected' : ''}>درصدی</option>
              <option value="amount">مبلغی</option>
            </select>
          </div>
          <div class="field">
            <label>میزان تخفیف</label>
            <input type="number" class="form-control" id="discVal" value="${hasOff ? offPct : 0}" min="0">
          </div>
        </div>
        <p class="disc-hint" id="discHint"></p>
        <div class="field" style="padding:12px;border:1px dashed var(--border);border-radius:12px;background:var(--bg)">
          <label class="checkbox-wrap" style="margin-bottom:${variants.length ? '10px' : '0'}">
            <input type="checkbox" id="prodMulti" ${variants.length ? 'checked' : ''}>
            <span>محصول چند قیمتی (وزن / بسته‌بندی مختلف)</span>
          </label>
          <div id="varWrap" ${variants.length ? '' : 'hidden'}>
            <div id="varList" style="display:grid;gap:8px;margin-bottom:8px"></div>
            <button type="button" class="btn-ghost" id="varAdd">${ICONS.plus} افزودن گزینه قیمت</button>
          </div>
        </div>
        <div class="field">
          <label>گالری تصاویر — تصویر اول همان تصویر اصلی است</label>
          <div class="gal-admin" id="galAdmin"></div>
        </div>
        <div class="field">
          <label>وضعیت نمایش</label>
          <div class="pub-row">
            <label class="bulk-all"><input type="radio" name="prodPub" value="live" ${!(isEdit && item.draft) ? 'checked' : ''}> منتشر شده (در سایت)</label>
            <label class="bulk-all"><input type="radio" name="prodPub" value="draft" ${isEdit && item.draft ? 'checked' : ''}> پیش‌نویس (فقط پنل ادمین)</label>
          </div>
        </div>
        <div class="field">
          <label>موجودی انبار</label>
          <label class="checkbox-wrap" style="margin-bottom:8px">
            <input type="checkbox" id="prodOos" ${isEdit && (item.oos || item.stock === false) ? 'checked' : ''}>
            ناموجود
          </label>
          <div id="qtyWrap">${qtyStepper('edit', isEdit ? prodQty(item) : 0)}</div>
        </div>
        <div class="field">
          <label class="checkbox-wrap">
            <input type="checkbox" id="prodDeal" ${isEdit && item.deal ? 'checked' : ''}>
            افزودن به شگفت‌انگیز
          </label>
        </div>
        <p class="disc-hint">بازدید این محصول: <strong>${toFaNum(isEdit ? (item.views || 0) : 0)}</strong> — فقط نمایش است و ویرایش نمی‌شود.</p>
        <div class="modal-foot">
          <button type="button" class="btn-ghost" id="mCancel">انصراف</button>
          <button type="submit" class="btn-primary">${isEdit ? 'ذخیره تغییرات' : 'افزودن محصول'}</button>
        </div>
      </form>
    `, true);

    function paintFeats() {
      document.getElementById('featList').innerHTML = feats.map((t, i) => `
        <div class="feat-row">
          <span class="feat-tick">✓</span>
          <input type="text" class="form-control" data-feat="${i}" value="${esc(t)}" placeholder="متن ویژگی...">
          <button type="button" class="act-btn is-del" data-feat-del="${i}" title="حذف">×</button>
        </div>
      `).join('');
      document.querySelectorAll('#featList [data-feat]').forEach((inp) => {
        inp.addEventListener('input', () => { feats[Number(inp.dataset.feat)] = inp.value; });
      });
      document.querySelectorAll('#featList [data-feat-del]').forEach((b) => {
        b.addEventListener('click', () => {
          feats.splice(Number(b.dataset.featDel), 1);
          if (!feats.length) feats.push('');
          paintFeats();
        });
      });
    }
    function paintCats() {
      document.getElementById('catTags').innerHTML = cats.map((c, i) => `
        <span class="tag-chip">${esc(CAT_LABELS[c] || c)} <button type="button" data-rm="${i}" aria-label="حذف">×</button></span>
      `).join('') || '<span style="color:var(--text-muted);font-size:13px">هنوز دسته‌ای نیست</span>';
      document.querySelectorAll('#catTags [data-rm]').forEach((b) => {
        b.addEventListener('click', () => { cats.splice(Number(b.dataset.rm), 1); paintCats(); });
      });
    }
    function paintGal() {
      document.getElementById('galAdmin').innerHTML = gallery.map((src, i) => `
        <div class="gal-item ${src === cover ? 'is-cover' : ''}">
          <img src="${esc(src)}" alt="">
          <div class="gal-acts">
            <button type="button" data-cover="${i}">اصلی</button>
            <button type="button" data-gdel="${i}">حذف</button>
          </div>
        </div>
      `).join('') + `
        <label class="gal-add">
          <input type="file" id="galFiles" accept="image/*" multiple>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.5"/><path d="m21 15-4.2-4.2a1 1 0 0 0-1.4 0L8 18"/></svg>
          <span>افزودن عکس</span>
        </label>`;
      document.querySelectorAll('#galAdmin [data-cover]').forEach((b) => {
        b.addEventListener('click', () => { cover = gallery[Number(b.dataset.cover)]; paintGal(); });
      });
      document.querySelectorAll('#galAdmin [data-gdel]').forEach((b) => {
        b.addEventListener('click', () => {
          const i = Number(b.dataset.gdel);
          const gone = gallery.splice(i, 1)[0];
          if (cover === gone) cover = gallery[0] || '';
          paintGal();
        });
      });
      const galInp = document.getElementById('galFiles');
      if (galInp) galInp.addEventListener('change', (e) => {
        Array.from(e.target.files || []).forEach((file) => {
          const r = new FileReader();
          r.onload = () => {
            gallery.push(r.result);
            if (!cover) cover = r.result;
            paintGal();
          };
          r.readAsDataURL(file);
        });
      });
    }
    function calcPrice() {
      const o = Number(document.getElementById('priceOrig').value) || 0;
      const t = document.getElementById('discType').value;
      let v = Number(document.getElementById('discVal').value) || 0;
      let final = o;
      let hint = 'بدون تخفیف — قیمت نهایی ' + toFaNum(o) + ' تومان';
      if (t === 'percent') {
        v = Math.min(100, Math.max(0, v));
        final = Math.round(o * (1 - v / 100));
        hint = '٪' + toFaNum(v) + ' تخفیف → قیمت نهایی ' + toFaNum(final) + ' تومان (صرفه‌جویی ' + toFaNum(o - final) + ')';
      } else if (t === 'amount') {
        v = Math.min(o, Math.max(0, v));
        final = Math.max(0, o - v);
        const pct = o ? Math.round((v / o) * 100) : 0;
        hint = toFaNum(v) + ' تومان تخفیف (٪' + toFaNum(pct) + ') → قیمت نهایی ' + toFaNum(final) + ' تومان';
      }
      document.getElementById('discHint').textContent = hint;
      return { old: t === 'none' ? 0 : o, price: t === 'none' ? o : final };
    }
    paintCats();
    paintGal();
    paintFeats();
    calcPrice();
    document.getElementById('featAdd').addEventListener('click', () => {
      feats.push('');
      paintFeats();
    });
    const qInp = document.querySelector('[data-qinp="edit"]');
    document.querySelector('[data-qminus="edit"]').addEventListener('click', () => {
      qInp.value = Math.max(0, (Number(qInp.value) || 0) - 1);
    });
    document.querySelector('[data-qplus="edit"]').addEventListener('click', () => {
      qInp.value = Math.max(0, (Number(qInp.value) || 0) + 1);
    });
    document.getElementById('prodOos').addEventListener('change', () => {
      document.getElementById('qtyWrap').style.opacity = document.getElementById('prodOos').checked ? 0.45 : 1;
    });
    if (document.getElementById('prodOos').checked) document.getElementById('qtyWrap').style.opacity = '0.45';
    function paintVars() {
      const wrap = document.getElementById('varWrap');
      const listEl = document.getElementById('varList');
      const chk = document.getElementById('prodMulti');
      if (!wrap || !listEl || !chk) return;
      wrap.hidden = !chk.checked;
      if (!chk.checked) return;
      if (!variants.length) variants.push({ amount: '', unit: 'گرم', customUnit: '', price: 0, stock: 10 });
      listEl.innerHTML = variants.map((v, i) => `
        <div class="adm-var-row" data-vidx="${i}" style="display:grid;grid-template-columns:1fr 1fr ${v.unit === 'دلخواه' ? '1fr ' : ''}1fr 0.8fr auto;gap:8px;align-items:center">
          <input type="text" class="form-control js-v-amt" value="${esc(v.amount || '')}" placeholder="مقدار (مثلاً ۲۰۰)">
          <select class="form-control js-v-unit">
            <option value="گرم" ${v.unit === 'گرم' ? 'selected' : ''}>گرم</option>
            <option value="کیلوگرم" ${v.unit === 'کیلوگرم' ? 'selected' : ''}>کیلوگرم</option>
            <option value="بسته" ${v.unit === 'بسته' ? 'selected' : ''}>بسته</option>
            <option value="دلخواه" ${v.unit === 'دلخواه' ? 'selected' : ''}>دلخواه</option>
          </select>
          ${v.unit === 'دلخواه' ? `<input type="text" class="form-control js-v-cust" value="${esc(v.customUnit || '')}" placeholder="نام واحد...">` : ''}
          <input type="number" min="0" class="form-control js-v-price" value="${Number(v.price) || 0}" placeholder="قیمت (تومان)">
          <input type="number" min="0" class="form-control js-v-stock" value="${v.stock != null ? Number(v.stock) : 10}" placeholder="موجودی" title="موجودی این گزینه">
          <button type="button" class="act-btn is-del js-v-del" title="حذف">×</button>
        </div>
      `).join('');
      listEl.querySelectorAll('.adm-var-row').forEach((row) => {
        const idx = Number(row.dataset.vidx);
        const amt = row.querySelector('.js-v-amt');
        const unit = row.querySelector('.js-v-unit');
        const cust = row.querySelector('.js-v-cust');
        const price = row.querySelector('.js-v-price');
        const stockInp = row.querySelector('.js-v-stock');
        const del = row.querySelector('.js-v-del');
        if (amt) amt.addEventListener('input', () => { variants[idx].amount = amt.value; });
        if (unit) unit.addEventListener('change', () => { variants[idx].unit = unit.value; paintVars(); });
        if (cust) cust.addEventListener('input', () => { variants[idx].customUnit = cust.value; });
        if (price) price.addEventListener('input', () => { variants[idx].price = Math.max(0, Number(price.value) || 0); });
        if (stockInp) stockInp.addEventListener('input', () => { variants[idx].stock = Math.max(0, Math.floor(Number(stockInp.value) || 0)); });
        if (del) del.addEventListener('click', () => {
          variants.splice(idx, 1);
          paintVars();
        });
      });
    }
    const multiChk = document.getElementById('prodMulti');
    if (multiChk) multiChk.addEventListener('change', paintVars);
    const varAddBtn = document.getElementById('varAdd');
    if (varAddBtn) varAddBtn.addEventListener('click', () => {
      variants.push({ amount: '', unit: 'گرم', customUnit: '', price: 0, stock: 10 });
      paintVars();
    });
    paintVars();
    function addCatToProduct(id, label) {
      if (!id) return;
      ensureCat(id, label || CAT_LABELS[id] || id);
      if (!cats.includes(id)) cats.push(id);
      paintCats();
    }
    document.getElementById('catAdd').addEventListener('click', () => {
      const v = document.getElementById('catPick').value;
      addCatToProduct(v, CAT_LABELS[v]);
    });
    function addCustomCat() {
      const v = document.getElementById('catCustom').value.trim();
      if (!v) return;
      const exist = (DB.catList || []).find((c) => c.label === v || c.id === v);
      if (exist) addCatToProduct(exist.id, exist.label);
      else addCatToProduct('cat-' + Date.now(), v);
      document.getElementById('catCustom').value = '';
    }
    document.getElementById('catAddCustom').addEventListener('click', addCustomCat);
    document.getElementById('catCustom').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); addCustomCat(); }
    });

    ['priceOrig', 'discType', 'discVal'].forEach((id) => {
      document.getElementById(id).addEventListener('input', calcPrice);
      document.getElementById(id).addEventListener('change', calcPrice);
    });
    document.getElementById('discType').addEventListener('change', () => {
      const t = document.getElementById('discType').value;
      document.getElementById('discVal').value = t === 'percent' ? (hasOff ? offPct : 10) : (t === 'amount' ? offAmt : 0);
      calcPrice();
    });

    document.getElementById('mCancel').addEventListener('click', closeModal);
    document.getElementById('prodForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const pr = calcPrice();
      const multiOn = !!(document.getElementById('prodMulti') && document.getElementById('prodMulti').checked);
      const cleanVars = multiOn
        ? variants.map((v) => {
            const u = v.unit === 'دلخواه' ? String(v.customUnit || '').trim() : String(v.unit || '').trim();
            const a = String(v.amount || '').trim();
            const pVal = Math.max(0, Number(v.price) || 0);
            return {
              amount: a,
              unit: v.unit || 'گرم',
              customUnit: v.customUnit || '',
              label: [a, u].filter(Boolean).join(' ') || 'گزینه',
              price: pVal,
              stock: Math.max(0, Math.floor(Number(v.stock != null ? v.stock : 10) || 0))
            };
          }).filter((v) => v.price > 0)
        : [];
      const minVarPrice = cleanVars.length ? Math.min.apply(null, cleanVars.map((v) => v.price)) : pr.price;
      const sumVarStock = cleanVars.length ? cleanVars.reduce((s, v) => s + (Number(v.stock) || 0), 0) : 0;
      const data = {
        title: String(fd.get('title') || '').trim(),
        desc: String(fd.get('desc') || '').trim(),
        feats: feats.map((t) => String(t || '').trim()).filter(Boolean),
        oos: document.getElementById('prodOos').checked || (cleanVars.length > 0 && sumVarStock <= 0),
        qty: document.getElementById('prodOos').checked ? 0 : (cleanVars.length ? sumVarStock : Math.max(0, Math.floor(Number(document.querySelector('[data-qinp="edit"]').value) || 0))),
        cats: cats.slice(),
        cat: cats[0] || 'food',
        price: cleanVars.length ? minVarPrice : pr.price,
        old: cleanVars.length ? 0 : pr.old,
        variants: cleanVars,
        gallery: gallery.slice(),
        thumb: cover || gallery[0] || makeThumb('🦜', '#dcfce7', '#86efac'),
        draft: !!(document.querySelector('input[name="prodPub"]:checked') && document.querySelector('input[name="prodPub"]:checked').value === 'draft'),
        deal: !!(document.getElementById('prodDeal') && document.getElementById('prodDeal').checked)
      };
      data.stock = !data.oos && data.qty > 0;
      if (data.deal) {
        const maxO = DB.products.reduce((m, p) => Math.max(m, Number(p.dealOrder) || 0), 0);
        data.dealOrder = (isEdit && item.deal) ? (item.dealOrder || maxO) : maxO + 1;
      } else data.dealOrder = 0;
      (data.cats || []).forEach((c) => ensureCat(c, CAT_LABELS[c] || c));
      if (isEdit) {
        Object.assign(item, data);
        showToast('تغییرات محصول ذخیره شد');
      } else {
        DB.products.unshift({
          id: 'p-' + Date.now(),
          created: Date.now(),
          views: 0,
          sold: 0,
          ...data
        });
        showToast('محصول جدید اضافه شد');
      }
      persistShop();
      closeModal();
      renderProducts();
    });
  }

  // ==========================================
  // ۳. مدیریت دوره‌ها (لیست کارتی ۴تایی قابل ویرایش، کپی و حذف)
  // ==========================================
  function persistCourses() {
    try { localStorage.setItem('tooti-admin-courses', JSON.stringify(DB.courses)); return true; }
    catch (e) { return false; }
  }
  function overlaySavedCourses() {
    try {
      const saved = JSON.parse(localStorage.getItem('tooti-admin-courses') || 'null');
      if (!Array.isArray(saved) || !saved.length) return;
      const by = {};
      DB.courses.forEach(function (c) { by[String(c.id)] = c; });
      saved.forEach(function (c) {
        if (!c || c.id == null) return;
        const id = String(c.id);
        if (by[id]) Object.assign(by[id], c);
        else { DB.courses.push(c); by[id] = c; }
      });
    } catch (e) {}
  }
  function ensureCourse(c) {
    if (!c) return c;
    if (!c.subtitle) c.subtitle = c.desc || '';
    if (!c.bannerType) c.bannerType = 'image';
    if (!c.cardImg) c.cardImg = c.img || c.thumb || c.banner || '';
    if (!c.banner) c.banner = c.cardImg || c.img || c.thumb || '';
    if (!c.thumb) c.thumb = c.cardImg || c.img || c.banner || '';
    if (!c.img) c.img = c.cardImg || c.thumb || c.banner;
    if (!Array.isArray(c.about)) {
      c.about = [];
      if (c.desc) c.about.push({ id: 'ab1', type: 'text', text: c.desc });
    }
    if (!Array.isArray(c.gallery)) c.gallery = c.img ? [c.img] : [];
    if (!Array.isArray(c.learn)) c.learn = [];
    if (!Array.isArray(c.chapters)) c.chapters = [];
    c.chapters.forEach(function (ch, i) {
      if (!ch.id) ch.id = 'ch' + i;
      if (!Array.isArray(ch.lessons)) ch.lessons = [];
      ch.lessons = ch.lessons.map(function (les, j) {
        if (typeof les === 'string') return { id: 'l' + i + '-' + j, title: les, about: '' };
        if (!les.id) les.id = 'l' + i + '-' + j;
        if (les.about == null) les.about = '';
        return les;
      });
    });
    if (!c.teacherObj) {
      c.teacherObj = {
        title: 'مدرس دوره',
        name: c.teacher || 'مهندس حسینی',
        bio: 'مدرس آکادمی طوطی نی نی، متخصص رفتارشناسی، تغذیه و تکثیر پرندگان زینتی.',
        img: ''
      };
    }
    if (!Array.isArray(c.feats) || !c.feats.length) {
      c.feats = [
        { text: 'دسترسی همیشگی به محتوای دوره', icon: '' },
        { text: 'پشتیبانی و پاسخگویی', icon: '' },
        { text: 'آپدیت رایگان سرفصل‌ها', icon: '' }
      ];
    }
    if (c.old == null) c.old = 0;
    if (!c.discType) {
      c.discType = (c.old > c.price) ? 'percent' : 'none';
      c.discVal = (c.old > c.price && c.old) ? Math.round((1 - c.price / c.old) * 100) : 0;
    }
    if (c.hours == null) c.hours = c.lessons || 0;
    if (c.rating == null) c.rating = 4.8;
    if (!c.kind) c.kind = 'course';
    return c;
  }
  function findCourse(id) {
    return (DB.courses || []).find(function (x) { return String(x.id) === String(id); });
  }
  function applyCourseDisc(c) {
    var orig = Number(c.old) || Number(c.price) || 0;
    if (c.discType === 'percent') {
      var p = Math.min(100, Math.max(0, Number(c.discVal) || 0));
      c.old = orig || c.price;
      c.price = Math.round((c.old || 0) * (1 - p / 100));
    } else if (c.discType === 'amount') {
      var a = Math.max(0, Number(c.discVal) || 0);
      c.old = orig || c.price;
      c.price = Math.max(0, (c.old || 0) - a);
    }
  }
  function readFileAsUrl(file, cb) {
    const r = new FileReader();
    r.onload = function () { cb(r.result); };
    r.readAsDataURL(file);
  }

  function renderCourses() {
    if (state.courseEditId) return renderCourseEditor(state.courseEditId);
    el.title.textContent = 'دوره‌های آموزشی';
    el.sub.textContent = 'لیست دوره‌ها — گرید یا ردیفی، جستجو، مرتب‌سازی، ویرایش و کپی';
    (DB.courses || []).forEach(ensureCourse);
    const q = (state.courseSearch || '').trim().toLowerCase();
    let list = (DB.courses || []).filter(function (c) {
      return !q || String(c.title || '').toLowerCase().indexOf(q) !== -1;
    });
    const sort = state.courseSort || 'new';
    list.sort(function (a, b) {
      if (sort === 'old') return (a.created || 0) - (b.created || 0);
      if (sort === 'price-desc') return (b.price || 0) - (a.price || 0);
      if (sort === 'price-asc') return (a.price || 0) - (b.price || 0);
      if (sort === 'title') return String(a.title || '').localeCompare(String(b.title || ''), 'fa');
      return (b.created || 0) - (a.created || 0);
    });
    const isGrid = state.courseLayout !== 'list';
    const cards = list.map(function (c) {
      const id = esc(String(c.id));
      return '<article class="media-card' + (isGrid ? '' : ' product-rank-row') + '">' +
        '<div class="media-thumb-wrap"><img src="' + esc(c.thumb || c.img || '') + '" alt="">' +
        '<span class="thumb-badge">' + toFaNum(c.lessons || 0) + ' جلسه</span></div>' +
        '<div class="media-body"><h3 class="media-title">' + esc(c.title) + '</h3>' +
        '<div class="media-sub"><span class="media-price">' + toFaNum(c.price || 0) + ' تومان</span>' +
        '<span>' + toFaNum(c.students || 0) + ' هنرجو</span></div></div>' +
        '<div class="media-actions">' +
        '<button type="button" class="act-label-btn" data-course-edit="' + id + '">' + ICONS.edit + ' ویرایش</button>' +
        '<div class="act-group">' +
        '<button type="button" class="act-btn is-copy" data-course-copy="' + id + '" title="کپی">' + ICONS.copy + '</button>' +
        '<button type="button" class="act-btn is-del" data-course-del="' + id + '" title="حذف">' + ICONS.trash + '</button>' +
        '</div></div></article>';
    }).join('');
    el.stage.innerHTML =
      '<div class="section-toolbar"><div class="toolbar-right">' +
      '<div class="search-box">' + ICONS.search +
      '<input type="text" id="courseSearchInput" placeholder="جستجوی عنوان دوره..." value="' + esc(state.courseSearch || '') + '"></div>' +
      '<select class="form-control" id="courseSort" style="max-width:180px">' +
      '<option value="new"' + (sort === 'new' ? ' selected' : '') + '>جدیدترین</option>' +
      '<option value="old"' + (sort === 'old' ? ' selected' : '') + '>قدیمی‌ترین</option>' +
      '<option value="price-desc"' + (sort === 'price-desc' ? ' selected' : '') + '>گران‌ترین</option>' +
      '<option value="price-asc"' + (sort === 'price-asc' ? ' selected' : '') + '>ارزان‌ترین</option>' +
      '<option value="title"' + (sort === 'title' ? ' selected' : '') + '>عنوان</option></select></div>' +
      '<div class="toolbar-left">' + viewToggleHTML(isGrid ? 'grid' : 'list') +
      '<span class="count-badge">مجموع: ' + toFaNum(list.length) + ' دوره</span>' +
      '<button type="button" class="btn-primary" id="btnAddCourse">' + ICONS.plus + ' دوره جدید</button></div></div>' +
      (list.length ? '<div class="' + (isGrid ? 'cards-grid-4' : 'stock-list') + '">' + cards + '</div>' :
        '<div class="placeholder-box"><div class="ph-ico">🎓</div><h2>دوره‌ای نیست</h2></div>');
    const si = document.getElementById('courseSearchInput');
    if (si) {
      si.addEventListener('input', function (e) { state.courseSearch = e.target.value; renderCourses(); });
      try { si.focus(); si.setSelectionRange(si.value.length, si.value.length); } catch (e) {}
    }
    document.getElementById('courseSort').addEventListener('change', function (e) { state.courseSort = e.target.value; renderCourses(); });
    el.stage.querySelectorAll('[data-layout]').forEach(function (b) {
      b.addEventListener('click', function () { state.courseLayout = b.getAttribute('data-layout'); renderCourses(); });
    });
    document.getElementById('btnAddCourse').addEventListener('click', function () {
      const id = 'c' + Date.now();
      DB.courses.unshift(ensureCourse({
        id: id, title: 'دوره جدید', subtitle: '', price: 0, old: 0, lessons: 0, hours: 0,
        students: 0, views: 0, rating: 5, kind: 'course', created: Date.now(),
        thumb: makeThumb('🎓', '#0b2e1f', '#196a40')
      }));
      persistCourses();
      state.courseEditId = id;
      renderCourses();
    });
    el.stage.querySelectorAll('[data-course-edit]').forEach(function (b) {
      b.addEventListener('click', function () { state.courseEditId = b.getAttribute('data-course-edit'); renderCourses(); });
    });
    el.stage.querySelectorAll('[data-course-copy]').forEach(function (b) {
      b.addEventListener('click', function () {
        const orig = findCourse(b.getAttribute('data-course-copy'));
        if (!orig) return;
        const copy = JSON.parse(JSON.stringify(orig));
        copy.id = 'c' + Date.now();
        copy.title = (orig.title || '') + ' (کپی)';
        copy.students = 0; copy.views = 0; copy.created = Date.now();
        DB.courses.splice(DB.courses.indexOf(orig) + 1, 0, copy);
        persistCourses();
        showToast('دوره کپی شد');
        renderCourses();
      });
    });
    el.stage.querySelectorAll('[data-course-del]').forEach(function (b) {
      b.addEventListener('click', function () {
        const id = b.getAttribute('data-course-del');
        const item = findCourse(id);
        toTrash('course', item);
        DB.courses = DB.courses.filter(function (x) { return String(x.id) !== String(id); });
        persistCourses();
        renderCourses();
        showToast('«' + ((item && item.title) || 'دوره') + '» حذف شد', {
          ms: 5000,
          undo: function () {
            restoreTrashItems('course', [id]);
            showToast('موارد بازگردانی شد');
            renderCourses();
          }
        });
      });
    });
  }

  function renderCourseEditor(id) {
    if (id === 'new' || id === true) id = state.courseEditId;
    let item = findCourse(id);
    if (!item) { state.courseEditId = null; return renderCourses(); }
    ensureCourse(item);
    el.title.textContent = 'ویرایش دوره';
    el.sub.textContent = item.title || '';
    const C = item;
    function harvest() {
      const g = function (i) { return document.getElementById(i); };
      if (g('ceTitle')) C.title = g('ceTitle').value;
      if (g('ceSub')) C.subtitle = g('ceSub').value;
      if (g('ceKind')) C.kind = g('ceKind').value;
      if (g('ceLicense')) C.license = g('ceLicense').value.trim();
      if (g('ceLink')) C.link = g('ceLink').value.trim();
      if (g('ceBanType')) C.bannerType = g('ceBanType').value;
      if (g('ceStudents')) C.students = Number(g('ceStudents').value) || 0;
      if (g('ceRating')) C.rating = Number(g('ceRating').value) || 0;
      if (g('ceLessons')) C.lessons = Number(g('ceLessons').value) || 0;
      if (g('ceHours')) C.hours = Number(g('ceHours').value) || 0;
      if (Array.isArray(C.metaSpecs)) {
        C.metaSpecs.forEach(function (sp, i) {
          const on = el.stage.querySelector('[data-ms-on="' + i + '"]');
          const t = el.stage.querySelector('[data-ms-t="' + i + '"]');
          if (on) sp.enabled = !!on.checked;
          if (t) sp.text = t.value;
        });
      }
      if (g('ceOrig')) C.old = Number(g('ceOrig').value) || 0;
      if (g('ceFinal')) C.price = Number(g('ceFinal').value) || 0;
      if (g('ceDiscType')) C.discType = g('ceDiscType').value;
      if (g('ceDiscVal')) C.discVal = Number(g('ceDiscVal').value) || 0;
      (C.about || []).forEach(function (b, i) {
        const t = el.stage.querySelector('[data-ab-text="' + i + '"]');
        const cap = el.stage.querySelector('[data-ab-cap="' + i + '"]');
        const w = el.stage.querySelector('[data-ab-w="' + i + '"]');
        const lay = el.stage.querySelector('[data-ab-lay="' + i + '"]');
        if (t) {
          b.html = t.innerHTML;
          b.text = t.textContent || '';
        }
        if (cap) b.caption = cap.value;
        if (w) b.width = Number(w.value) || 100;
        if (lay) b.layout = lay.value;
        const href = el.stage.querySelector('[data-ab-href="' + i + '"]');
        if (href) b.href = href.value.trim();
      });
      (C.learn || []).forEach(function (x, i) {
        const inp = el.stage.querySelector('[data-ln="' + i + '"]');
        if (inp) C.learn[i] = inp.value;
      });
      (C.chapters || []).forEach(function (ch, i) {
        const t = el.stage.querySelector('[data-ch-t="' + i + '"]');
        if (t) ch.title = t.value;
        (ch.lessons || []).forEach(function (les, j) {
          const lt = el.stage.querySelector('[data-ls-t="' + i + '-' + j + '"]');
          const la = el.stage.querySelector('[data-ls-a="' + i + '-' + j + '"]');
          if (lt) les.title = lt.value;
          if (la) les.about = la.value;
        });
      });
      if (g('ceTTitle')) C.teacherObj.title = g('ceTTitle').value;
      if (g('ceTName')) C.teacherObj.name = g('ceTName').value;
      if (g('ceTBio')) C.teacherObj.bio = g('ceTBio').value;
      C.teacher = C.teacherObj.name;
      (C.feats || []).forEach(function (f, i) {
        const t = el.stage.querySelector('[data-ft="' + i + '"]');
        if (t) f.text = t.value;
      });
      C.desc = C.subtitle || C.desc;
      C.img = C.cardImg || C.thumb || C.banner;
      if (!C.thumbCustom && C.cardImg) C.thumb = C.cardImg;
      if (!C.bannerCustom && C.cardImg && C.bannerType !== 'video') C.banner = C.cardImg;
    }
    function rerender() {
      harvest();
      renderCourseEditor(C.id);
      if (state.courseScrollY != null) {
        const y = state.courseScrollY;
        state.courseScrollY = null;
        requestAnimationFrame(function () { window.scrollTo(0, y); });
      }
    }
    function keepY() { state.courseScrollY = window.scrollY || 0; }
    function swap(arr, i, j) {
      if (i < 0 || j < 0 || i >= arr.length || j >= arr.length) return;
      const t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    function voiceNoteMarkup(src, uid) {
      if (!src) return '';
      return '<div class="art-voice"><div class="voice-note" data-vn="' + uid + '">' +
        '<button class="voice-play" type="button" data-vn-play="' + uid + '" aria-label="پخش">' +
        '<svg class="ic-play" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>' +
        '<svg class="ic-pause" viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor"/></svg></button>' +
        '<div class="voice-wave" data-vn-wave="' + uid + '" aria-hidden="true"><div class="voice-wave-track" data-vn-bars="' + uid + '"></div>' +
        '<div class="voice-wave-played"><div class="voice-wave-track" data-vn-played="' + uid + '"></div></div></div>' +
        '<span class="voice-time" data-vn-time="' + uid + '">۰:۰۰</span></div>' +
        '<audio data-vn-audio="' + uid + '" src="' + esc(src) + '" preload="metadata"></audio></div>';
    }
    function richTextEditor(b, i) {
      var value = b.html != null ? b.html : esc(b.text || '').replace(/\n/g, '<br>');
      var ic = {
        bold: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4h7.2c2.7 0 4.8 1.7 4.8 4.1 0 1.6-.9 3-2.4 3.6 1.9.5 3.2 2.1 3.2 4.1C19.8 18.4 17.4 20 14.4 20H7V4zm3.1 6.4h3.5c1.2 0 1.9-.7 1.9-1.6s-.7-1.6-1.9-1.6H10.1v3.2zm0 6.4h4c1.3 0 2.1-.7 2.1-1.8s-.8-1.8-2.1-1.8h-4v3.6z"/></svg>',
        italic: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M10 4h9v2.2h-3.1l-3.6 11.6H16V20H5v-2.2h3.2L11.8 6.2H10V4z"/></svg>',
        under: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 3h3.2v9.2c0 2.4 1.5 3.9 3.8 3.9s3.8-1.5 3.8-3.9V3H20v9.3c0 4.2-2.9 7-7 7s-7-2.8-7-7V3zM5 20.5h14V22H5v-1.5z"/></svg>',
        right: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 5h16v2H4V5zm4 4h12v2H8V9zm-4 4h16v2H4v-2zm4 4h12v2H8v-2z"/></svg>',
        center: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 5h16v2H4V5zm3 4h10v2H7V9zm-3 4h16v2H4v-2zm3 4h10v2H7v-2z"/></svg>',
        left: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 5h16v2H4V5zm0 4h12v2H4V9zm0 4h16v2H4v-2zm0 4h12v2H4v-2z"/></svg>',
        ul: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 6h13v2H8V6zm0 5h13v2H8v-2zm0 5h13v2H8v-2zM4.5 7.5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm0 5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm0 5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z"/></svg>',
        ol: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 6h13v2H8V6zm0 5h13v2H8v-2zm0 5h13v2H8v-2zM3 5.2h3v.1L4.2 7.8H6V9H3V7.9l1.8-2.5H3V5.2zm.1 5.3H6v1.2H4.4v.4H6V13H3.1v-1.2h1.5v-.4H3.1v-1zM3 15.2h3V16H4.2c.9.3 1.8.7 1.8 1.7 0 1.1-.9 1.6-2.2 1.6H3v-1.1h1.5c.5 0 .8-.2.8-.5s-.3-.5-.9-.5H3v-2.2z"/></svg>',
        link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13a5 5 0 0 0 7.54.54l1.42-1.42a5 5 0 0 0-7.07-7.07L10.7 6.3"/><path d="M14 11a5 5 0 0 0-7.54-.54L5.04 11.9a5 5 0 0 0 7.07 7.07l1.61-1.61"/></svg>',
        clear: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3.3 6.7 6.6 3.4 21 17.8l-3.3 3.3-2.5-2.5H4v-2h8.1L3.3 6.7zM9.2 15.2 7 13l-3 3h6.4l-1.2-.8z"/></svg>',
        minus: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 11h14v2H5z"/></svg>',
        plus: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z"/></svg>',
        quote: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7.17 17c.51 0 .98-.29 1.2-.74l1.42-2.84c.14-.28.21-.58.21-.89V8c0-.55-.45-1-1-1H5c-.55 0-1 .45-1 1v4c0 .55.45 1 1 1h2l-1.03 2.06c-.45.89.2 1.94 1.2 1.94zm10 0c.51 0 .98-.29 1.2-.74l1.42-2.84c.14-.28.21-.58.21-.89V8c0-.55-.45-1-1-1h-4c-.55 0-1 .45-1 1v4c0 .55.45 1 1 1h2l-1.03 2.06c-.45.89.2 1.94 1.2 1.94z"/></svg>'
      };
      return '<div class="ce-rich" data-rich-wrap="' + i + '">' +
        '<div class="ce-rich-toolbar" role="toolbar" aria-label="ابزار ویرایش متن">' +
          '<select data-rich-block="' + i + '" title="سبک پاراگراف"><option value="p">متن</option><option value="h2">تیتر ۱</option><option value="h3">تیتر ۲</option><option value="h4">تیتر ۳</option><option value="blockquote">باکس نکته سبز</option></select>' +
          '<span class="ce-rich-size">' +
            '<button type="button" data-rich-pt="-2" title="کوچک‌تر (۲ پوینت)">' + ic.minus + '</button>' +
            '<span class="ce-rich-pt" data-rich-ptval="' + i + '">۱۲ pt</span>' +
            '<button type="button" data-rich-pt="2" title="بزرگ‌تر (۲ پوینت)">' + ic.plus + '</button>' +
          '</span>' +
          '<span class="ce-rich-sep"></span>' +
          '<button type="button" class="ce-ico" data-rich-cmd="bold" title="ضخیم">' + ic.bold + '</button>' +
          '<button type="button" class="ce-ico" data-rich-cmd="italic" title="کج">' + ic.italic + '</button>' +
          '<button type="button" class="ce-ico" data-rich-cmd="underline" title="زیرخط">' + ic.under + '</button>' +
          '<span class="ce-rich-sep"></span>' +
          '<button type="button" class="ce-ico" data-rich-cmd="justifyRight" title="راست‌چین">' + ic.right + '</button>' +
          '<button type="button" class="ce-ico" data-rich-cmd="justifyCenter" title="وسط‌چین">' + ic.center + '</button>' +
          '<button type="button" class="ce-ico" data-rich-cmd="justifyLeft" title="چپ‌چین">' + ic.left + '</button>' +
          '<button type="button" class="ce-ico" data-rich-cmd="insertUnorderedList" title="فهرست">' + ic.ul + '</button>' +
          '<button type="button" class="ce-ico" data-rich-cmd="insertOrderedList" title="فهرست شماره‌ای">' + ic.ol + '</button>' +
          '<button type="button" class="ce-ico" data-rich-link="' + i + '" title="لینک">' + ic.link + '</button>' +
          '<button type="button" class="ce-ico ce-quote-btn" data-rich-quote="' + i + '" title="باکس نکته سبز">' + ic.quote + '</button>' +
          '<button type="button" class="ce-ico" data-rich-cmd="removeFormat" title="پاک‌کردن قالب">' + ic.clear + '</button>' +
        '</div>' +
        '<div class="ce-rich-editor" data-ab-text="' + i + '" contenteditable="true" dir="rtl" data-placeholder="متن توضیحات را اینجا بنویسید…">' + value + '</div>' +
      '</div>';
    }
    const aboutHtml = (C.about || []).map(function (b, i) {
      var body = '';
      if (b.type === 'text') body = richTextEditor(b, i);
      else if (b.type === 'image') {
        var w = b.width || 100;
        var lay = b.layout || 'stack';
        body = (b.src ? '<img src="' + esc(b.src) + '" alt="" style="width:' + w + '%;max-height:220px;object-fit:cover;border-radius:12px">' : '') +
          '<label class="btn-ghost q-file">عکس<input type="file" accept="image/*" data-ab-img="' + i + '" hidden></label>' +
          '<div class="modal-grid-2"><div class="field"><label>عرض</label><select class="form-control" data-ab-w="' + i + '">' +
          [25, 33, 50, 66, 75, 100].map(function (n) { return '<option value="' + n + '"' + (Number(w) === n ? ' selected' : '') + '>' + n + '٪</option>'; }).join('') +
          '</select></div><div class="field"><label>چیدمان</label><select class="form-control" data-ab-lay="' + i + '">' +
          '<option value="stack"' + (lay !== 'row' ? ' selected' : '') + '>زیر هم</option>' +
          '<option value="row"' + (lay === 'row' ? ' selected' : '') + '>کنار هم</option></select></div></div>' +
          '<input class="form-control" data-ab-cap="' + i + '" placeholder="زیرنویس" value="' + esc(b.caption || '') + '">' +
          '<input class="form-control" data-ab-href="' + i + '" dir="ltr" placeholder="لینک کلیک (اختیاری) https://…" value="' + esc(b.href || '') + '">';
      } else body = voiceNoteMarkup(b.src, 'ab' + i) +
        '<label class="btn-ghost q-file">آپلود ویس<input type="file" accept="audio/*" data-ab-aud="' + i + '" hidden></label>';
      return '<div class="q-row" style="grid-template-columns:minmax(0,1fr) auto;align-items:start"><div class="q-fields"><small>' + (b.type === 'text' ? 'متن' : b.type === 'image' ? 'عکس' : 'ویس') + '</small>' + body + '</div>' +
        '<div class="act-group"><button type="button" class="act-btn" data-ab-up="' + i + '">↑</button>' +
        '<button type="button" class="act-btn" data-ab-dn="' + i + '">↓</button>' +
        '<button type="button" class="act-btn is-del" data-ab-rm="' + i + '">×</button></div></div>';
    }).join('') || '<p class="disc-hint">بلوکی نیست — متن، عکس یا ویس اضافه کنید</p>';
    const galHtml = (C.gallery || []).map(function (src, i) {
      return '<div class="q-row"><img src="' + esc(src) + '" alt=""><div class="q-fields"><strong>تصویر ' + (i + 1) + '</strong></div>' +
        '<div class="act-group"><button type="button" class="act-btn" data-g-up="' + i + '">↑</button>' +
        '<button type="button" class="act-btn" data-g-dn="' + i + '">↓</button>' +
        '<button type="button" class="act-btn is-del" data-g-rm="' + i + '">×</button></div></div>';
    }).join('') || '<p class="disc-hint">گالری خالی است</p>';
    const learnHtml = (C.learn || []).map(function (t, i) {
      return '<div class="q-row" style="grid-template-columns:minmax(0,1fr) auto"><div class="q-fields"><input class="form-control" data-ln="' + i + '" value="' + esc(t) + '"></div>' +
        '<div class="act-group"><button type="button" class="act-btn" data-ln-up="' + i + '">↑</button>' +
        '<button type="button" class="act-btn" data-ln-dn="' + i + '">↓</button>' +
        '<button type="button" class="act-btn is-del" data-ln-rm="' + i + '">×</button></div></div>';
    }).join('');
    const chHtml = (C.chapters || []).map(function (ch, i) {
      const les = (ch.lessons || []).map(function (les, j) {
        return '<div class="q-row" style="grid-template-columns:minmax(0,1fr) auto;margin-right:12px"><div class="q-fields">' +
          '<input class="form-control" data-ls-t="' + i + '-' + j + '" value="' + esc(les.title || '') + '" placeholder="عنوان جلسه">' +
          '<input class="form-control" data-ls-a="' + i + '-' + j + '" value="' + esc(les.about || '') + '" placeholder="این جلسه درباره چیست؟">' +
          '</div><div class="act-group"><button type="button" class="act-btn is-del" data-ls-rm="' + i + '-' + j + '">×</button></div></div>';
      }).join('');
      return '<div class="up-card" style="margin-bottom:10px"><div class="q-row" style="grid-template-columns:minmax(0,1fr) auto">' +
        '<input class="form-control" data-ch-t="' + i + '" value="' + esc(ch.title || '') + '" placeholder="عنوان فصل">' +
        '<div class="act-group"><button type="button" class="act-btn" data-ch-up="' + i + '">↑</button>' +
        '<button type="button" class="act-btn" data-ch-dn="' + i + '">↓</button>' +
        '<button type="button" class="act-btn is-del" data-ch-rm="' + i + '">×</button></div></div>' +
        les + '<button type="button" class="btn-ghost" data-ls-add="' + i + '" style="margin-top:8px">' + ICONS.plus + ' جلسه</button></div>';
    }).join('') || '<p class="disc-hint">فصلی نیست</p>';
    const featHtml = (C.feats || []).map(function (f, i) {
      const prev = f.icon ? '<img src="' + esc(f.icon) + '" alt="" style="width:28px;height:28px;object-fit:contain">' : '<span class="disc-hint">پیش‌فرض</span>';
      return '<div class="q-row"><div style="width:36px">' + prev + '</div><div class="q-fields">' +
        '<input class="form-control" data-ft="' + i + '" value="' + esc(f.text || '') + '">' +
        '<label class="btn-ghost q-file">آیکون<input type="file" accept=".svg,.webp,image/*" data-ft-ico="' + i + '" hidden></label></div>' +
        '<button type="button" class="act-btn is-del" data-ft-rm="' + i + '">×</button></div>';
    }).join('');
    if (!state.accCe) state.accCe = { banner: true, title: false, about: false, gal: false, learn: false, ch: false, teacher: false, price: false, feat: false, meta: false };
    const chev = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"></polyline></svg>';
    function acc(id, title, body) {
      return '<div class="acc-item ' + (state.accCe[id] ? 'is-open' : '') + '">' +
        '<div class="acc-head-row"><button type="button" class="acc-head" data-ce-acc="' + id + '"><span>' + title + '</span>' + chev + '</button></div>' +
        '<div class="acc-body">' + body + '</div></div>';
    }
    const isMini = C.kind === 'mini';
    const bannerSrc = C.banner || C.cardImg || C.img || '';
    const thumbSrc = C.thumb || C.cardImg || C.img || '';
    const banPrev = C.bannerType === 'video' && C.banner
      ? '<video src="' + esc(C.banner) + '" style="width:100%;max-height:200px;border-radius:14px" controls></video>'
      : (bannerSrc ? '<img src="' + esc(bannerSrc) + '" alt="" style="width:100%;max-height:200px;object-fit:cover;border-radius:14px">' : '<p class="disc-hint">بنر نیست — از عکس کارت استفاده می‌شود</p>');
    el.stage.innerHTML = '<div class="up-page ce-wrap">' +
      '<div class="section-toolbar"><button type="button" class="btn-ghost" id="ceBack">بازگشت به لیست</button>' +
      '<button type="button" class="btn-primary" id="ceSave">ذخیره دوره</button></div>' +
      acc('banner', 'بنر و تامنیل', '<div class="ce-media-grid"><div>' +
        '<p class="disc-hint">بنر صفحه جزئیات (عکس یا ویدیو)' + (C.bannerCustom ? ' — فایل جدا' : ' — از عکس کارت') + '</p>' + banPrev +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">' +
        '<label class="btn-ghost q-file">آپلود بنر<input type="file" id="ceBanFile" accept="image/*,video/*" hidden></label>' +
        (C.bannerCustom ? '<button type="button" class="btn-ghost" id="ceBanReset">حذف بنر جدا</button>' : '') +
        '</div>' +
        '<select class="form-control" id="ceBanType" style="margin-top:8px"><option value="image"' + (C.bannerType !== 'video' ? ' selected' : '') + '>عکس</option>' +
        '<option value="video"' + (C.bannerType === 'video' ? ' selected' : '') + '>ویدیو</option></select></div>' +
        '<div><p class="disc-hint">تامنیل کوچک کارت خرید' + (C.thumbCustom ? ' — فایل جدا' : ' — از عکس کارت') + '</p>' +
        (thumbSrc ? '<img src="' + esc(thumbSrc) + '" alt="" style="width:88px;height:88px;object-fit:cover;border-radius:12px">' : '') +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">' +
        '<label class="btn-ghost q-file">تامنیل کوچک<input type="file" id="ceThumb" accept="image/*" hidden></label>' +
        (C.thumbCustom ? '<button type="button" class="btn-ghost" id="ceThumbReset">حذف تامنیل جدا</button>' : '') +
        '</div></div>' +
        '<div><p class="disc-hint">عکس کارت دوره (لیست صفحه دوره‌ها — عریض ۱۶:۸.۵)</p>' +
        (C.cardImg ? '<img src="' + esc(C.cardImg) + '" alt="" style="width:100%;aspect-ratio:16/8.5;object-fit:cover;border-radius:12px">' : '') +
        '<label class="btn-ghost q-file">عکس کارت دوره<input type="file" id="ceCardImg" accept="image/*" hidden></label></div></div>') +
      acc('title', 'تیتر، نوع و دسترسی', '<div class="field"><label>تیتر</label><input class="form-control" id="ceTitle" value="' + esc(C.title || '') + '"></div>' +
        '<div class="field"><label>زیرعنوان</label><textarea class="form-control" id="ceSub" rows="2">' + esc(C.subtitle || '') + '</textarea></div>' +
        '<div class="field"><label>نوع دوره</label><select class="form-control" id="ceKind">' +
        '<option value="course"' + (!isMini ? ' selected' : '') + '>دوره آموزشی (لایسنس)</option>' +
        '<option value="mini"' + (isMini ? ' selected' : '') + '>مینی‌دوره / رایگان</option></select></div>' +
        '<div class="field" id="ceLicWrap"' + (isMini ? ' hidden' : '') + '><label>کد لایسنس</label><input class="form-control" id="ceLicense" dir="ltr" value="' + esc(C.license || '') + '" placeholder="مثلاً LIC-XXXX"></div>' +
        '<div class="field" id="ceLinkWrap"' + (isMini ? '' : ' hidden') + '><label>لینک دوره رایگان</label><input class="form-control" id="ceLink" dir="ltr" value="' + esc(C.link || '') + '" placeholder="https://…"></div>') +
      acc('about', 'توضیحات درباره دوره', '<div class="q-list">' + aboutHtml + '</div><div class="ce-addrow">' +
        '<button type="button" class="btn-ghost" id="ceAddTxt">' + ICONS.plus + ' متن</button>' +
        '<button type="button" class="btn-ghost" id="ceAddImg">' + ICONS.plus + ' عکس</button>' +
        '<button type="button" class="btn-ghost" id="ceAddAud">' + ICONS.plus + ' ویس</button></div>') +
      acc('gal', 'گالری تصاویر دوره', '<div class="q-list">' + galHtml + '</div>' +
        '<label class="btn-ghost q-file" style="margin-top:10px">' + ICONS.plus + ' افزودن عکس<input type="file" id="ceGalAdd" accept="image/*" hidden></label>') +
      acc('learn', 'آنچه در این دوره یاد می‌گیرید', '<div class="q-list">' + learnHtml + '</div>' +
        '<button type="button" class="btn-ghost" id="ceAddLearn" style="margin-top:8px">' + ICONS.plus + ' مورد جدید</button>') +
      acc('ch', 'سرفصل‌ها', chHtml + '<button type="button" class="btn-ghost" id="ceAddCh" style="margin-top:8px">' + ICONS.plus + ' فصل جدید</button>') +
      acc('teacher', 'مدرس دوره', '<div class="modal-grid-2">' +
        (C.teacherObj.img ? '<img src="' + esc(C.teacherObj.img) + '" alt="" style="width:88px;height:88px;object-fit:cover;border-radius:50%">' : '<div class="up-ava">ح</div>') +
        '<div><label class="btn-ghost q-file">عکس مدرس<input type="file" id="ceTImg" accept="image/*" hidden></label></div></div>' +
        '<div class="field"><label>تیتر</label><input class="form-control" id="ceTTitle" value="' + esc(C.teacherObj.title || '') + '"></div>' +
        '<div class="field"><label>نام</label><input class="form-control" id="ceTName" value="' + esc(C.teacherObj.name || '') + '"></div>' +
        '<div class="field"><label>توضیحات</label><textarea class="form-control" id="ceTBio" rows="3">' + esc(C.teacherObj.bio || '') + '</textarea></div>') +
      acc('price', 'قیمت و تخفیف', '<div class="modal-grid-2">' +
        '<div class="field"><label>قیمت اصلی (تومان)</label><input class="form-control" id="ceOrig" type="number" min="0" value="' + esc(String(C.old || C.price || 0)) + '"></div>' +
        '<div class="field"><label>قیمت نهایی / بعد از تخفیف</label><input class="form-control" id="ceFinal" type="number" min="0" value="' + esc(String(C.price || 0)) + '"></div></div>' +
        '<div class="modal-grid-2"><div class="field"><label>نوع تخفیف</label><select class="form-control" id="ceDiscType">' +
        '<option value="none"' + (C.discType === 'none' ? ' selected' : '') + '>بدون تخفیف</option>' +
        '<option value="percent"' + (C.discType === 'percent' ? ' selected' : '') + '>درصدی</option>' +
        '<option value="amount"' + (C.discType === 'amount' ? ' selected' : '') + '>مبلغی</option></select></div>' +
        '<div class="field"><label>میزان تخفیف</label><input class="form-control" id="ceDiscVal" type="number" min="0" value="' + esc(String(C.discVal || 0)) + '"></div></div>' +
        '<p class="disc-hint" id="cePriceHint">با تغییر قیمت اصلی یا نهایی، طرف دیگر از روی تخفیف حساب می‌شود.</p>') +
      acc('feat', 'ویژگی‌های دوره', '<div class="q-list">' + featHtml + '</div>' +
        '<button type="button" class="btn-primary" id="ceAddFeat" style="margin-top:12px">' + ICONS.plus + ' افزودن ویژگی</button>') +
      acc('meta', 'مشخصات ریز و آیکون‌های بالای دوره', '<div class="modal-grid-2">' +
        '<div class="field"><label>تعداد هنرجو</label><input class="form-control" id="ceStudents" type="number" value="' + esc(String(C.students || 0)) + '"></div>' +
        '<div class="field"><label>تعداد جلسه</label><input class="form-control" id="ceLessons" type="number" value="' + esc(String(C.lessons || 0)) + '"></div>' +
        '<div class="field"><label>ساعت</label><input class="form-control" id="ceHours" type="number" value="' + esc(String(C.hours || 0)) + '"></div></div>' +
        (function () {
          const META_ICONS = {
            user: { label: 'هنرجو / کاربر', svg: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>' },
            book: { label: 'جلسه / کتاب', svg: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>' },
            clock: { label: 'ساعت / زمان', svg: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>' },
            shield: { label: 'ضمانت / پشتیبانی', svg: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>' },
            award: { label: 'مدرک / گواهینامه', svg: '<circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/>' },
            video: { label: 'ویدئو', svg: '<polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/>' },
            chat: { label: 'پرسش و پاسخ', svg: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>' },
            check: { label: 'تیک', svg: '<polyline points="20 6 9 17 4 12"/>' },
            star: { label: 'ستاره', svg: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>' }
          };
          if (!Array.isArray(C.metaSpecs)) {
            C.metaSpecs = [
              { enabled: true, icon: 'user', text: toFaNum(C.students || 0) + ' هنرجو' },
              { enabled: true, icon: 'book', text: toFaNum(C.lessons || 0) + ' جلسه' },
              { enabled: true, icon: 'clock', text: toFaNum(C.hours || 0) + ' ساعت' },
              { enabled: true, icon: 'shield', text: 'پشتیبانی دائمی' }
            ];
          }
          function msPrev(ic) {
            if (ic && (ic.indexOf('data:') === 0 || ic.indexOf('http') === 0 || ic.indexOf('assets/') === 0)) {
              return '<img src="' + esc(ic) + '" alt="" style="width:22px;height:22px;object-fit:contain">';
            }
            const d = (META_ICONS[ic] && META_ICONS[ic].svg) || META_ICONS.book.svg;
            return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:20px;height:20px;color:#2d6a4f">' + d + '</svg>';
          }
          const rows = C.metaSpecs.map(function (sp, i) {
            const ic = sp.icon || 'book';
            const isCust = ic.indexOf('data:') === 0 || ic.indexOf('http') === 0 || ic.indexOf('assets/') === 0;
            const opts = Object.keys(META_ICONS).map(function (k) {
              return '<option value="' + k + '"' + (ic === k ? ' selected' : '') + '>' + META_ICONS[k].label + '</option>';
            }).join('') + (isCust ? '<option value="custom" selected>آیکون آپلودی</option>' : '');
            return '<div class="q-row" style="grid-template-columns:auto 1fr auto auto auto auto;gap:8px;align-items:center">' +
              '<label style="display:inline-flex;align-items:center;gap:4px;font-weight:700;cursor:pointer"><input type="checkbox" data-ms-on="' + i + '"' + (sp.enabled !== false ? ' checked' : '') + '> فعال</label>' +
              '<input class="form-control" data-ms-t="' + i + '" value="' + esc(sp.text || '') + '" placeholder="مثلاً ۲۴ جلسه">' +
              '<span data-ms-ico-prev="' + i + '" style="width:36px;height:36px;border-radius:10px;background:#e3f0e6;display:grid;place-items:center">' + msPrev(ic) + '</span>' +
              '<select class="form-control" style="width:auto" data-ms-ico-sel="' + i + '">' + opts + '</select>' +
              '<label class="btn-ghost q-file" style="margin:0">آپلود<input type="file" accept="image/*,.svg" data-ms-ico-file="' + i + '" hidden></label>' +
              '<button type="button" class="act-btn is-del" data-ms-rm="' + i + '">×</button>' +
            '</div>';
          }).join('');
          return '<div style="margin-top:14px;border-top:1px dashed var(--border);padding-top:12px">' +
            '<label style="display:block;font-weight:800;margin-bottom:8px">آیکون‌ها و مشخصات بالای صفحه دوره</label>' +
            '<div class="q-list">' + rows + '</div>' +
            '<button type="button" class="btn-ghost" id="ceAddSpec" style="margin-top:10px">' + ICONS.plus + ' افزودن مشخصه</button>' +
          '</div>';
        })()) +
      '</div>';

    document.getElementById('ceBack').addEventListener('click', function () { harvest(); persistCourses(); state.courseEditId = null; renderCourses(); });
    document.getElementById('ceSave').addEventListener('click', function () { harvest(); persistCourses(); showToast('دوره ذخیره شد'); });
    el.stage.querySelectorAll('[data-ce-acc]').forEach(function (b) {
      b.addEventListener('click', function () {
        const id = b.getAttribute('data-ce-acc');
        state.accCe[id] = !state.accCe[id];
        const item = b.closest('.acc-item');
        if (item) item.classList.toggle('is-open', !!state.accCe[id]);
      });
    });
    const kindSel = document.getElementById('ceKind');
    function paintKind() {
      const mini = kindSel && kindSel.value === 'mini';
      const lw = document.getElementById('ceLicWrap');
      const kw = document.getElementById('ceLinkWrap');
      if (lw) lw.hidden = !!mini;
      if (kw) kw.hidden = !mini;
    }
    if (kindSel) kindSel.addEventListener('change', paintKind);
    function syncPrice(from) {
      const origEl = document.getElementById('ceOrig');
      const finEl = document.getElementById('ceFinal');
      const typeEl = document.getElementById('ceDiscType');
      const valEl = document.getElementById('ceDiscVal');
      if (!origEl || !finEl) return;
      var orig = Number(origEl.value) || 0;
      var fin = Number(finEl.value) || 0;
      var t = typeEl ? typeEl.value : 'none';
      var v = Number(valEl && valEl.value) || 0;
      if (t === 'none') {
        if (from === 'orig') finEl.value = String(orig);
        else if (from === 'final') origEl.value = String(fin);
        C.old = Number(origEl.value) || 0; C.price = Number(finEl.value) || 0; C.discType = t; C.discVal = 0;
        return;
      }
      if (t === 'percent') {
        v = Math.min(100, Math.max(0, v));
        if (valEl) valEl.value = String(v);
        if (from === 'final') {
          if (v >= 100) { origEl.value = String(fin); finEl.value = '0'; }
          else origEl.value = String(Math.round(fin / (1 - v / 100)));
        } else {
          finEl.value = String(Math.round(orig * (1 - v / 100)));
        }
      } else {
        if (from === 'final') origEl.value = String(fin + v);
        else finEl.value = String(Math.max(0, orig - v));
      }
      C.old = Number(origEl.value) || 0;
      C.price = Number(finEl.value) || 0;
      C.discType = t;
      C.discVal = v;
    }
    document.getElementById('ceOrig').addEventListener('input', function () { syncPrice('orig'); });
    document.getElementById('ceFinal').addEventListener('input', function () { syncPrice('final'); });
    document.getElementById('ceDiscVal').addEventListener('input', function () { syncPrice('disc'); });
    document.getElementById('ceDiscType').addEventListener('change', function () { syncPrice('disc'); });
    document.getElementById('ceBanFile').addEventListener('change', function (e) {
      const f = e.target.files && e.target.files[0]; if (!f) return;
      harvest(); keepY();
      C.bannerType = f.type.indexOf('video') === 0 ? 'video' : 'image';
      readFileAsUrl(f, function (src) { C.banner = src; C.bannerCustom = true; if (!C.thumbCustom && C.bannerType === 'image' && !C.thumb) C.thumb = src; rerender(); });
    });
    document.getElementById('ceThumb').addEventListener('change', function (e) {
      const f = e.target.files && e.target.files[0]; if (!f) return;
      harvest(); keepY(); readFileAsUrl(f, function (src) { C.thumb = src; C.thumbCustom = true; rerender(); });
    });
    const banReset = document.getElementById('ceBanReset');
    if (banReset) banReset.addEventListener('click', function () {
      harvest(); keepY();
      C.bannerCustom = false;
      C.bannerType = 'image';
      C.banner = C.cardImg || C.img || '';
      rerender();
    });
    const thumbReset = document.getElementById('ceThumbReset');
    if (thumbReset) thumbReset.addEventListener('click', function () {
      harvest(); keepY();
      C.thumbCustom = false;
      C.thumb = C.cardImg || C.img || '';
      rerender();
    });
    document.getElementById('ceCardImg').addEventListener('change', function (e) {
      const f = e.target.files && e.target.files[0]; if (!f) return;
      harvest(); keepY(); readFileAsUrl(f, function (src) {
        C.cardImg = src; C.img = src;
        if (!C.thumbCustom) C.thumb = src;
        if (!C.bannerCustom && C.bannerType !== 'video') C.banner = src;
        rerender();
      });
    });
    document.getElementById('ceTImg').addEventListener('change', function (e) {
      const f = e.target.files && e.target.files[0]; if (!f) return;
      harvest(); keepY(); readFileAsUrl(f, function (src) { C.teacherObj.img = src; rerender(); });
    });
    el.stage.querySelectorAll('[data-rich-wrap]').forEach(function (wrap) {
      const editor = wrap.querySelector('.ce-rich-editor');
      var savedRange = null;
      function remember() {
        const sel = window.getSelection && window.getSelection();
        if (sel && sel.rangeCount && editor.contains(sel.anchorNode)) savedRange = sel.getRangeAt(0).cloneRange();
      }
      function restore() {
        editor.focus();
        if (savedRange && window.getSelection) {
          const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(savedRange);
        }
      }
      editor.addEventListener('keyup', remember);
      editor.addEventListener('mouseup', remember);
      editor.addEventListener('input', remember);
      wrap.querySelectorAll('[data-rich-cmd]').forEach(function (btn) {
        btn.addEventListener('mousedown', function (e) { e.preventDefault(); });
        btn.addEventListener('click', function () {
          restore(); document.execCommand(btn.getAttribute('data-rich-cmd'), false, null); remember();
        });
      });
      const block = wrap.querySelector('[data-rich-block]');
      if (block) block.addEventListener('change', function () {
        restore(); document.execCommand('formatBlock', false, block.value); remember(); block.selectedIndex = 0;
      });
      const quoteBtn = wrap.querySelector('[data-rich-quote]');
      if (quoteBtn) {
        quoteBtn.addEventListener('mousedown', function (e) { e.preventDefault(); });
        quoteBtn.addEventListener('click', function () {
          restore();
          const sel = window.getSelection && window.getSelection();
          const node = sel && sel.anchorNode ? (sel.anchorNode.nodeType === 3 ? sel.anchorNode.parentElement : sel.anchorNode) : null;
          const inQuote = node && node.closest && node.closest('blockquote') && editor.contains(node.closest('blockquote'));
          if (!editor.textContent.trim()) {
            editor.innerHTML = '<blockquote>نکته مهم را اینجا بنویسید…</blockquote>';
          } else {
            document.execCommand('formatBlock', false, inQuote ? 'p' : 'blockquote');
          }
          remember();
        });
      }
      const ptLabel = wrap.querySelector('[data-rich-ptval]');
      function nodePt(node) {
        if (!node) return 12;
        if (node.nodeType === 3) node = node.parentElement;
        if (!node || !node.closest) return 12;
        var px = parseFloat(window.getComputedStyle(node).fontSize) || 16;
        return Math.max(8, Math.round((px * 72) / 96));
      }
      function showPt() {
        if (!ptLabel) return;
        var n = 12;
        if (savedRange) n = nodePt(savedRange.startContainer);
        else n = nodePt(editor);
        n = n % 2 ? n + 1 : n;
        ptLabel.textContent = String(n).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }) + ' pt';
        ptLabel.dataset.pt = String(n);
      }
      function applyPt(delta) {
        restore();
        var cur = Number((ptLabel && ptLabel.dataset.pt) || nodePt(savedRange && savedRange.startContainer)) || 12;
        var next = Math.max(8, Math.min(72, cur + delta));
        if (next % 2) next += delta > 0 ? 1 : -1;
        document.execCommand('fontSize', false, '7');
        var made = [];
        Array.prototype.slice.call(editor.querySelectorAll('font[size="7"]')).forEach(function (el) {
          var span = document.createElement('span');
          span.style.fontSize = next + 'pt';
          span.setAttribute('data-ce-pt', String(next));
          while (el.firstChild) span.appendChild(el.firstChild);
          el.parentNode.replaceChild(span, el);
          made.push(span);
        });
        var sel = window.getSelection();
        if (made.length && sel) {
          var range = document.createRange();
          range.setStartBefore(made[0]);
          range.setEndAfter(made[made.length - 1]);
          sel.removeAllRanges();
          sel.addRange(range);
          savedRange = range.cloneRange();
        } else {
          remember();
        }
        if (ptLabel) {
          ptLabel.dataset.pt = String(next);
          ptLabel.textContent = String(next).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }) + ' pt';
        }
      }
      wrap.querySelectorAll('[data-rich-pt]').forEach(function (btn) {
        btn.addEventListener('mousedown', function (e) { e.preventDefault(); });
        btn.addEventListener('click', function () { applyPt(Number(btn.getAttribute('data-rich-pt'))); });
      });
      editor.addEventListener('mouseup', showPt);
      editor.addEventListener('keyup', showPt);
      showPt();
      const link = wrap.querySelector('[data-rich-link]');
      if (link) {
        link.addEventListener('mousedown', function (e) { e.preventDefault(); });
        link.addEventListener('click', function () {
          const url = prompt('آدرس لینک را وارد کنید:', 'https://');
          if (!url) return;
          restore(); document.execCommand('createLink', false, url); remember();
        });
      }
    });
    document.getElementById('ceAddTxt').addEventListener('click', function () { harvest(); keepY(); C.about.push({ id: 'ab' + Date.now(), type: 'text', text: '', html: '' }); rerender(); });
    document.getElementById('ceAddImg').addEventListener('click', function () { harvest(); keepY(); C.about.push({ id: 'ab' + Date.now(), type: 'image', src: '', caption: '' }); rerender(); });
    document.getElementById('ceAddAud').addEventListener('click', function () { harvest(); keepY(); C.about.push({ id: 'ab' + Date.now(), type: 'audio', src: '' }); rerender(); });
    el.stage.querySelectorAll('[data-ab-up]').forEach(function (b) { b.addEventListener('click', function () { harvest(); keepY(); swap(C.about, Number(b.dataset.abUp), Number(b.dataset.abUp) - 1); rerender(); }); });
    el.stage.querySelectorAll('[data-ab-dn]').forEach(function (b) { b.addEventListener('click', function () { harvest(); keepY(); swap(C.about, Number(b.dataset.abDn), Number(b.dataset.abDn) + 1); rerender(); }); });
    el.stage.querySelectorAll('[data-ab-rm]').forEach(function (b) { b.addEventListener('click', function () { harvest(); keepY(); C.about.splice(Number(b.dataset.abRm), 1); rerender(); }); });
    el.stage.querySelectorAll('[data-ab-img]').forEach(function (inp) {
      inp.addEventListener('change', function () {
        const f = inp.files && inp.files[0]; if (!f) return;
        harvest(); keepY();
        readFileAsUrl(f, function (src) { C.about[Number(inp.getAttribute('data-ab-img'))].src = src; rerender(); });
      });
    });
    el.stage.querySelectorAll('[data-ab-aud]').forEach(function (inp) {
      inp.addEventListener('change', function () {
        const f = inp.files && inp.files[0]; if (!f) return;
        harvest(); keepY();
        readFileAsUrl(f, function (src) { C.about[Number(inp.getAttribute('data-ab-aud'))].src = src; rerender(); });
      });
    });
    document.getElementById('ceGalAdd').addEventListener('change', function (e) {
      const f = e.target.files && e.target.files[0]; if (!f) return;
      harvest(); keepY(); readFileAsUrl(f, function (src) { C.gallery.push(src); rerender(); });
    });
    el.stage.querySelectorAll('[data-g-up]').forEach(function (b) { b.addEventListener('click', function () { harvest(); keepY(); swap(C.gallery, Number(b.dataset.gUp), Number(b.dataset.gUp) - 1); rerender(); }); });
    el.stage.querySelectorAll('[data-g-dn]').forEach(function (b) { b.addEventListener('click', function () { harvest(); keepY(); swap(C.gallery, Number(b.dataset.gDn), Number(b.dataset.gDn) + 1); rerender(); }); });
    el.stage.querySelectorAll('[data-g-rm]').forEach(function (b) { b.addEventListener('click', function () { harvest(); keepY(); C.gallery.splice(Number(b.dataset.gRm), 1); rerender(); }); });
    document.getElementById('ceAddLearn').addEventListener('click', function () { harvest(); keepY(); C.learn.push('مورد جدید'); rerender(); });
    el.stage.querySelectorAll('[data-ln-up]').forEach(function (b) { b.addEventListener('click', function () { harvest(); keepY(); swap(C.learn, Number(b.dataset.lnUp), Number(b.dataset.lnUp) - 1); rerender(); }); });
    el.stage.querySelectorAll('[data-ln-dn]').forEach(function (b) { b.addEventListener('click', function () { harvest(); keepY(); swap(C.learn, Number(b.dataset.lnDn), Number(b.dataset.lnDn) + 1); rerender(); }); });
    el.stage.querySelectorAll('[data-ln-rm]').forEach(function (b) { b.addEventListener('click', function () { harvest(); keepY(); C.learn.splice(Number(b.dataset.lnRm), 1); rerender(); }); });
    document.getElementById('ceAddCh').addEventListener('click', function () { harvest(); keepY(); C.chapters.push({ id: 'ch' + Date.now(), title: 'فصل جدید', lessons: [] }); rerender(); });
    el.stage.querySelectorAll('[data-ch-up]').forEach(function (b) { b.addEventListener('click', function () { harvest(); keepY(); swap(C.chapters, Number(b.dataset.chUp), Number(b.dataset.chUp) - 1); rerender(); }); });
    el.stage.querySelectorAll('[data-ch-dn]').forEach(function (b) { b.addEventListener('click', function () { harvest(); keepY(); swap(C.chapters, Number(b.dataset.chDn), Number(b.dataset.chDn) + 1); rerender(); }); });
    el.stage.querySelectorAll('[data-ch-rm]').forEach(function (b) { b.addEventListener('click', function () { harvest(); keepY(); C.chapters.splice(Number(b.dataset.chRm), 1); rerender(); }); });
    el.stage.querySelectorAll('[data-ls-add]').forEach(function (b) {
      b.addEventListener('click', function () { harvest(); keepY(); C.chapters[Number(b.dataset.lsAdd)].lessons.push({ id: 'l' + Date.now(), title: 'جلسه جدید', about: '' }); rerender(); });
    });
    el.stage.querySelectorAll('[data-ls-rm]').forEach(function (b) {
      b.addEventListener('click', function () {
        harvest(); keepY();
        const p = b.getAttribute('data-ls-rm').split('-');
        C.chapters[Number(p[0])].lessons.splice(Number(p[1]), 1);
        rerender();
      });
    });
    document.getElementById('ceAddFeat').addEventListener('click', function () { harvest(); keepY(); C.feats.push({ text: 'ویژگی جدید', icon: '' }); rerender(); });
    el.stage.querySelectorAll('[data-ft-rm]').forEach(function (b) { b.addEventListener('click', function () { harvest(); keepY(); C.feats.splice(Number(b.dataset.ftRm), 1); rerender(); }); });
    el.stage.querySelectorAll('[data-ft-ico]').forEach(function (inp) {
      inp.addEventListener('change', function () {
        const f = inp.files && inp.files[0]; if (!f) return;
        harvest(); keepY();
        readFileAsUrl(f, function (src) { C.feats[Number(inp.getAttribute('data-ft-ico'))].icon = src; rerender(); });
      });
    });
    document.getElementById('ceAddSpec') && document.getElementById('ceAddSpec').addEventListener('click', function () {
      harvest(); keepY();
      if (!Array.isArray(C.metaSpecs)) C.metaSpecs = [];
      C.metaSpecs.push({ enabled: true, icon: 'book', text: 'مشخصه جدید' });
      rerender();
    });
    el.stage.querySelectorAll('[data-ms-rm]').forEach(function (b) {
      b.addEventListener('click', function () { harvest(); keepY(); C.metaSpecs.splice(Number(b.dataset.msRm), 1); rerender(); });
    });
    el.stage.querySelectorAll('[data-ms-ico-sel]').forEach(function (sel) {
      sel.addEventListener('change', function () {
        const idx = Number(sel.getAttribute('data-ms-ico-sel'));
        if (sel.value === 'custom' || !C.metaSpecs[idx]) return;
        harvest(); keepY();
        C.metaSpecs[idx].icon = sel.value;
        rerender();
      });
    });
    el.stage.querySelectorAll('[data-ms-ico-file]').forEach(function (inp) {
      inp.addEventListener('change', function () {
        const f = inp.files && inp.files[0]; if (!f) return;
        const idx = Number(inp.getAttribute('data-ms-ico-file'));
        harvest(); keepY();
        readFileAsUrl(f, function (src) { C.metaSpecs[idx].icon = src; rerender(); });
      });
    });
    (function initVoices() {
      var heights = [28, 52, 36, 70, 44, 88, 40, 62, 30, 78, 48, 92, 34, 66, 42, 80];
      el.stage.querySelectorAll('[data-vn-audio]').forEach(function (audio) {
        var uid = audio.getAttribute('data-vn-audio');
        var playBtn = el.stage.querySelector('[data-vn-play="' + uid + '"]');
        var wrapWave = el.stage.querySelector('[data-vn-wave="' + uid + '"]');
        var wave = el.stage.querySelector('[data-vn-bars="' + uid + '"]');
        var playedInner = el.stage.querySelector('[data-vn-played="' + uid + '"]');
        var time = el.stage.querySelector('[data-vn-time="' + uid + '"]');
        if (!playBtn || !wrapWave || !wave) return;
        function makeBars(target) {
          target.innerHTML = '';
          for (var n = 0; n < 48; n++) {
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
  }

  // ==========================================
  // ۴. بخش کاربران (تعداد کل + لیست زیر هم + مرتب‌سازی جدیدترین/قدیمی‌ترین)
  // ==========================================
  function loadSiteUsersMap() {
    try { return JSON.parse(localStorage.getItem('tooti-users') || '{}') || {}; } catch (e) { return {}; }
  }
  function saveSiteUsersMap(m) {
    try { localStorage.setItem('tooti-users', JSON.stringify(m)); } catch (e) {}
  }
  function loadAllOrders() {
    try { return JSON.parse(localStorage.getItem('tooti-orders') || '[]') || []; } catch (e) { return []; }
  }
  function loadAllTickets() {
    try { return JSON.parse(localStorage.getItem('tooti-tickets') || '[]') || []; } catch (e) { return []; }
  }
  function ticketsForUser(u) {
    const stored = loadAllTickets().filter(function (t) {
      return (u.phone && (t.phone === u.phone || t.user === u.phone)) ||
        (u.email && (t.email === u.email || t.user === u.email)) ||
        t.user === u.key;
    });
    const own = u.tickets || [];
    const seen = {};
    return stored.concat(own).filter(function (t) {
      const id = String(t.id || t.at || t.title);
      if (seen[id]) return false;
      seen[id] = true;
      return true;
    }).sort(function (a, b) { return (b.at || 0) - (a.at || 0); });
  }
  function orderStatusFa(s) {
    const map = {
      review: 'در صف بررسی',
      confirmed: 'تایید سفارش',
      preparing: 'در حال آماده سازی',
      shipped: 'ارسال شده',
      current: 'در صف بررسی',
      done: 'تحویل شده',
      cancel: 'لغو شده'
    };
    return map[s] || s || '—';
  }
  function faDate(ts) {
    if (!ts) return '—';
    try { return new Date(ts).toLocaleDateString('fa-IR'); } catch (e) { return '—'; }
  }
  function isFreeMini(c) {
    if (!c) return false;
    return c.kind === 'mini' || c.kind === 'free' || c.access === 'mini' || c.access === 'free' || c.free === true || Number(c.price) === 0 && c.kind === 'mini';
  }
  function isLicenseCourse(c) {
    if (!c) return false;
    return !isFreeMini(c);
  }
  function genLicense() {
    return 'LIC-' + Date.now().toString(36).toUpperCase() + '-' + Math.floor(1000 + Math.random() * 9000);
  }
  function toman(n) {
    return toFaNum(Math.round(Number(n) || 0)) + ' تومان';
  }
  function findShopProduct(it) {
    if (!it) return null;
    return (DB.products || []).find(function (x) {
      return (it.id && String(x.id) === String(it.id)) || x.title === it.name || x.title === it.title;
    }) || null;
  }
  function itemPrices(it) {
    var price = it.price != null ? Number(it.price) : NaN;
    var old = it.old != null ? Number(it.old) : NaN;
    if (!isFinite(price) || price < 0) {
      var p = findShopProduct(it);
      if (p) { price = p.price || 0; old = p.old || 0; }
      else price = 0;
    }
    if (!isFinite(old) || old < price) old = price;
    var qty = Number(it.qty) || 1;
    var disc = Math.max(0, (old - price) * qty);
    return { price: price, old: old, qty: qty, disc: disc, line: price * qty, lineOld: old * qty };
  }
  function seedDemoUserExtras() {
    const u = DB.users[0];
    if (!u) return;
    if (u._seeded) {
      (u.orders || []).forEach(function (o) {
        (o.items || []).forEach(function (it) {
          if (it.price == null) {
            var pr = itemPrices(it);
            it.price = pr.price; it.old = pr.old;
          }
        });
      });
      return;
    }
    u._seeded = true;
    u.addresses = [
      { title: 'خانه', line: 'تهران، پونک، خیابان میرزابابایی، پلاک ۱۲' },
      { title: 'محل کار', line: 'کرج، مهرویلا، بلوار یادگار، واحد ۳' }
    ];
    u.courses = [
      { id: 'talk', title: 'آموزش سخن‌گویی طوطی', img: 'assets/images/cat-parrots.jpg', access: 'panel' },
      { id: 'tooti-home', title: 'مسترکلاس طوطی‌سانان', img: 'assets/images/hero.jpg', access: 'license', license: 'LIC-HSN-48219' }
    ];
    u.tickets = [
      { id: 1, type: 'ticket', topic: 'سفارش و ارسال', title: 'تأخیر پیک', body: 'سفارش دیروز هنوز به دستم نرسیده. لطفاً پیگیری کنید.', at: Date.now() - 86400000 * 2 },
      { id: 2, type: 'contact', topic: 'مشاوره پرنده', title: 'فرم تماس', body: 'قناری‌ام کمتر آواز می‌خونه؛ تغذیه را چطور تنظیم کنم؟', at: Date.now() - 3600000 * 20 }
    ];
    u.orders = [
      {
        id: '10241', status: 'shipped', at: Date.now() - 86400000 * 3,
        items: [
          { name: 'پلت روزانه طوطی', qty: 2, img: 'assets/images/prod-vitamin.jpg', price: 185000, old: 220000 },
          { name: 'اسباب‌بازی جویدنی', qty: 1, img: 'assets/images/prod-toy.jpg', price: 65000, old: 65000 }
        ]
      },
      {
        id: '10255', status: 'review', at: Date.now() - 3600000 * 8,
        items: [{ name: 'سرلاک پریمیوم', qty: 1, img: 'assets/images/prod-millet.jpg', price: 210000, old: 250000 }]
      }
    ];
  }
  function collectAdminUsers() {
    const map = loadSiteUsersMap();
    const keys = Object.keys(map);
    const orders = loadAllOrders();
    if (!keys.length) {
      seedDemoUserExtras();
      return DB.users.map(function (u) {
        return Object.assign({}, u, {
          key: 'demo:' + u.id,
          live: false,
          courses: u.courses || [],
          orders: u.orders || [],
          addresses: u.addresses || [],
          tickets: u.tickets || [],
          coursesBought: (u.courses && u.courses.length) || u.coursesBought || 0,
          shippedOrders: (u.orders && u.orders.length) || u.shippedOrders || 0
        });
      });
    }
    if (keys.length && !map[keys[0]]._sampleSeed) {
      const k0 = keys[0];
      map[k0]._sampleSeed = true;
      map[k0].courses = map[k0].courses && map[k0].courses.length ? map[k0].courses : [
        { id: 'talk', title: 'آموزش سخن‌گویی طوطی', img: 'assets/images/cat-parrots.jpg', access: 'panel' },
        { id: 'tooti-home', title: 'مسترکلاس طوطی‌سانان', img: 'assets/images/hero.jpg', access: 'license', license: 'LIC-HSN-48219' }
      ];
      map[k0].addresses = map[k0].addresses && map[k0].addresses.length ? map[k0].addresses : [
        { title: 'خانه', line: 'تهران، پونک، خیابان میرزابابایی، پلاک ۱۲' }
      ];
      saveSiteUsersMap(map);
      const sampleOrders = loadAllOrders();
      if (!sampleOrders.some(function (o) { return o.user === k0 || o.phone === (map[k0].phone || k0); })) {
        sampleOrders.unshift({
          id: '10241', status: 'shipped', at: Date.now() - 86400000 * 3,
          user: k0, phone: map[k0].phone || k0,
          items: [
            { name: 'پلت روزانه طوطی', qty: 2, img: 'assets/images/prod-vitamin.jpg', price: 185000, old: 220000 },
            { name: 'اسباب‌بازی جویدنی', qty: 1, img: 'assets/images/prod-toy.jpg', price: 65000, old: 65000 }
          ]
        });
        try { localStorage.setItem('tooti-orders', JSON.stringify(sampleOrders)); } catch (e) {}
      }
    }
    return keys.map(function (k) {
      const rec = map[k] || {};
      const name = [rec.first, rec.last].filter(Boolean).join(' ') || k;
      const phone = rec.phone || (/^09\d{9}$/.test(k) ? k : '');
      const email = rec.email || (String(k).indexOf('@') >= 0 ? k : '');
      const courses = Array.isArray(rec.courses) ? rec.courses : [];
      const uOrders = orders.filter(function (o) {
        return (phone && (o.phone === phone || o.user === phone)) || o.user === k || (email && o.email === email);
      });
      return {
        key: k,
        live: true,
        name: name,
        first: rec.first || '',
        last: rec.last || '',
        phone: phone,
        email: email,
        joined: rec.joined || faDate(rec.ts),
        ts: rec.ts || 0,
        coursesBought: courses.length,
        shippedOrders: uOrders.length,
        courses: courses,
        orders: uOrders,
        addresses: rec.addresses || [],
        tickets: ticketsForUser({ key: k, phone: phone, email: email, tickets: rec.tickets || [] })
      };
    });
  }
  function findAdminUser(key) {
    return collectAdminUsers().filter(function (u) { return String(u.key) === String(key); })[0];
  }
  function pushUserNotif(to, title, body) {
    var list = [];
    try { list = JSON.parse(localStorage.getItem('tooti-site-notifs') || '[]') || []; } catch (e) { list = []; }
    list.unshift({ id: Date.now(), title: title, body: body || '', sub: '', date: faDate(Date.now()), read: false, to: to || '' });
    try { localStorage.setItem('tooti-site-notifs', JSON.stringify(list)); } catch (e) {}
  }

  function patchLiveUser(key, fn) {
    const map = loadSiteUsersMap();
    map[key] = fn(map[key] || {});
    saveSiteUsersMap(map);
  }
  function patchDemoUser(key, fn) {
    const d = DB.users.find(function (x) { return 'demo:' + x.id === key; });
    if (d) fn(d);
  }
  function openUserView(key) {
    state.userKey = String(key);
    state.userSub = 'profile';
    state.userInvIdx = null;
    renderUsers();
  }
  function backUserList() {
    state.userKey = '';
    state.userSub = '';
    state.userInvIdx = null;
    renderUsers();
  }
  function stayUser() {
    state.userSub = 'profile';
    state.userInvIdx = null;
    renderUsers();
  }
  function getUserWalletKeys(u) {
    const keys = [];
    if (u.key) keys.push(String(u.key));
    if (u.phone && keys.indexOf(String(u.phone)) === -1) keys.push(String(u.phone));
    if (u.email && keys.indexOf(String(u.email)) === -1) keys.push(String(u.email));
    return keys;
  }
  function getUserWallet(u) {
    try {
      const w = JSON.parse(localStorage.getItem('tooti-wallet') || '{}') || {};
      const keys = getUserWalletKeys(u);
      for (let i = 0; i < keys.length; i++) {
        if (w[keys[i]] != null) return Math.max(0, Number(w[keys[i]]) || 0);
      }
    } catch (e) {}
    return 0;
  }
  function setUserWallet(u, nextBal, reason) {
    const cleanBal = Math.max(0, Math.round(Number(nextBal) || 0));
    const prevBal = getUserWallet(u);
    try {
      const w = JSON.parse(localStorage.getItem('tooti-wallet') || '{}') || {};
      const keys = getUserWalletKeys(u);
      const primary = u.phone || u.email || u.key;
      keys.forEach(function (k) { w[k] = cleanBal; });
      if (primary) w[primary] = cleanBal;
      localStorage.setItem('tooti-wallet', JSON.stringify(w));
      const diff = cleanBal - prevBal;
      if (diff !== 0) {
        const logs = JSON.parse(localStorage.getItem('tooti-wallet-log') || '[]') || [];
        logs.unshift({
          who: primary || '',
          amount: diff,
          title: reason || (diff > 0 ? 'شارژ توسط مدیر' : 'کسر توسط مدیر'),
          at: Date.now()
        });
        localStorage.setItem('tooti-wallet-log', JSON.stringify(logs));
      }
    } catch (e) {}
    return cleanBal;
  }

  function renderUserProfile() {
    const key = state.userKey;
    const u = findAdminUser(key);
    if (!u) { backUserList(); return; }
    el.title.textContent = u.name || 'کاربر';
    el.sub.textContent = 'خلاصه حساب، دوره‌ها، سفارش‌ها و آدرس‌ها';
    if (state.userSub === 'invoice') return renderUserInvoice(u, key);
    if (state.userSub === 'editAccount') return renderUserEditAccount(u, key);
    if (state.userSub === 'editCourse') return renderUserEditCourse(u, key);
    if (state.userSub === 'editOrder') return renderUserEditOrder(u, key);
    if (state.userSub === 'editAddr') return renderUserEditAddr(u, key);
    if (state.userSub === 'msg') return renderUserMsg(u, key);

    const courses = u.courses || [];
    const ords = u.orders || [];
    const ads = u.addresses || [];
    const coursesHtml = courses.length ? courses.map(function (c, i) {
      const img = c.img || c.thumb || '';
      const lic = isLicenseCourse(c) || c.license;
      return '<div class="up-row"><img class="up-thumb" src="' + esc(img) + '" alt="">' +
        '<div><strong>' + esc(c.title || c.name || c.id) + '</strong>' +
        (c.link ? '<small>لینک: ' + esc(c.link) + '</small>' : (c.license ? '<small>لایسنس: ' + esc(c.license) + '</small>' : '<small>' + (lic ? 'دوره لایسنس' : 'مینی/رایگان') + '</small>')) +
        '</div><div class="up-pills"><span class="up-pill' + (lic ? ' is-lic' : '') + '">' + (lic ? 'لایسنس' : 'پنل') + '</span>' +
        '<button type="button" class="act-btn is-edit" data-ed-c="' + i + '" title="ویرایش">' + ICONS.edit + '</button></div></div>';
    }).join('') : '<p class="disc-hint">هیچ دوره‌ای شرکت نکرده.</p>';
    const ordersHtml = ords.length ? ords.map(function (o, i) {
      const thumbs = (o.items || []).map(function (it) {
        return it.img ? '<img src="' + esc(it.img) + '" alt="">' : '';
      }).join('');
      const items = (o.items || []).map(function (it) { return (it.name || '') + (it.qty ? ' ×' + it.qty : ''); }).join('، ');
      return '<div class="up-row" style="grid-template-columns:minmax(0,1fr) auto"><div>' +
        '<strong>#' + esc(o.id) + '</strong> <span class="up-pill">' + esc(orderStatusFa(o.status)) + '</span>' +
        '<small>' + esc(faDate(o.at)) + (items ? ' · ' + items : '') + '</small>' +
        '<div class="user-order-items">' + thumbs + '</div></div>' +
        '<div class="up-pills">' +
        '<button type="button" class="act-btn is-view" data-inv="' + i + '" title="فاکتور">' + ICONS.eye + '</button>' +
        '<button type="button" class="act-btn is-edit" data-ed-o="' + i + '" title="ویرایش">' + ICONS.edit + '</button></div></div>';
    }).join('') : '<p class="disc-hint">سفارشی ثبت نشده.</p>';
    const tks = ticketsForUser(u);
    const ticketsHtml = tks.length ? tks.map(function (t) {
      const kind = t.type === 'contact' ? 'پیام تماس' : 'تیکت';
      return '<div class="up-msg"><div class="up-msg-top"><span class="up-pill' + (t.type === 'contact' ? ' is-lic' : '') + '">' + kind + '</span>' +
        '<small>' + esc(faDate(t.at)) + '</small></div>' +
        '<strong>' + esc(t.title || 'بدون عنوان') + '</strong>' +
        (t.topic ? '<small>موضوع: ' + esc(t.topic) + '</small>' : '') +
        '<p>' + esc(t.body || '') + '</p></div>';
    }).join('') : '<p class="disc-hint">تیکت یا پیامی ثبت نشده.</p>';
    const addrHtml = ads.length ? ads.map(function (a, i) {
      return '<div class="up-row" style="grid-template-columns:minmax(0,1fr) auto"><div><strong>' + esc(a.title || 'آدرس') + '</strong><small>' + esc(a.line || '') + '</small></div>' +
        '<button type="button" class="act-btn is-edit" data-ed-a="' + i + '" title="ویرایش">' + ICONS.edit + '</button></div>';
    }).join('') : '<p class="disc-hint">آدرس ذخیره‌شده‌ای نیست.</p>';

    const uWallet = getUserWallet(u);
    el.stage.innerHTML = '<div class="up-page">' +
      '<div class="section-toolbar"><button type="button" class="btn-ghost" id="upBack">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><path d="M15 18l-6-6 6-6"/></svg> بازگشت به کاربران</button></div>' +
      '<div class="up-hero"><div class="up-ava">' + esc((u.name || 'ک').charAt(0)) + '</div>' +
      '<div><h2>' + esc(u.name) + '</h2><p dir="ltr">' + esc(u.email || '—') + ' · ' + esc(u.phone || '—') + '</p></div>' +
      '<div class="up-hero-acts">' +
      '<button type="button" class="btn-ghost" id="upMsg">پیام</button>' +
      '<button type="button" class="btn-primary" id="upEditAcc">ویرایش حساب</button></div></div>' +
      '<div class="up-meta"><div><small>عضویت</small><strong>' + esc(u.joined || '—') + '</strong></div>' +
      '<div><small>دوره</small><strong>' + toFaNum(courses.length) + '</strong></div>' +
      '<div><small>سفارش</small><strong>' + toFaNum(ords.length) + '</strong></div>' +
      '<div><small>کیف پول</small><strong id="upWalletMeta" dir="ltr">' + Number(uWallet).toLocaleString('en-US') + ' تومان</strong></div></div>' +
      '<div class="up-card" style="margin-bottom:14px">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap">' +
          '<div><h3 style="margin:0 0 4px">مدیریت کیف پول کاربر</h3><p class="disc-hint" style="margin:0">موجودی فعلی: <strong id="upWalletCur" dir="ltr">' + Number(uWallet).toLocaleString('en-US') + ' تومان</strong></p></div>' +
          '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
            '<input class="form-control" type="number" min="0" step="1000" id="upWalletDelta" value="50000" style="width:150px" placeholder="مبلغ (تومان)">' +
            '<button type="button" class="btn-primary" id="upWAdd">+ افزایش</button>' +
            '<button type="button" class="btn-ghost" id="upWSub">− کاهش</button>' +
            '<button type="button" class="btn-ghost" style="color:#c1121f" id="upWReset">ریست (۰)</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="up-grid"><div class="up-card"><h3>آدرس‌ها</h3>' + addrHtml + '</div>' +
      '<div class="up-card"><h3>افزودن دوره به پنل</h3>' +
      '<p class="disc-hint">آموزشی = لایسنس خودکار · مینی/رایگان = لینک</p>' +
      '<input class="form-control" id="uAddCourse" placeholder="جستجوی دوره آموزشی یا مینی‌دوره…">' +
      '<div class="ld-pick" id="uAddPick"></div>' +
      '<div id="uLinkWrap" hidden style="margin-top:10px"><label>لینک دوره رایگان</label>' +
      '<input class="form-control" id="uFreeLink" placeholder="https://…">' +
      '<button type="button" class="btn-primary" id="uLinkAdd" style="margin-top:8px">افزودن با لینک</button></div></div></div>' +
      '<div class="up-card"><h3>دوره‌ها</h3>' + coursesHtml + '</div>' +
      '<div class="up-card"><h3>سفارش‌ها</h3>' + ordersHtml + '</div>' +
      '<div class="up-card"><h3>تیکت و پیام‌ها</h3>' + ticketsHtml + '</div></div>';

    document.getElementById('upBack').addEventListener('click', backUserList);
    document.getElementById('upEditAcc').addEventListener('click', function () { state.userSub = 'editAccount'; renderUsers(); });
    document.getElementById('upWAdd') && document.getElementById('upWAdd').addEventListener('click', function () {
      const amt = Math.max(0, Number(document.getElementById('upWalletDelta').value) || 0);
      if (!amt) return;
      setUserWallet(u, getUserWallet(u) + amt, 'افزایش موجودی توسط مدیر');
      showToast('موجودی کیف پول افزایش یافت');
      renderUserProfile();
    });
    document.getElementById('upWSub') && document.getElementById('upWSub').addEventListener('click', function () {
      const amt = Math.max(0, Number(document.getElementById('upWalletDelta').value) || 0);
      if (!amt) return;
      setUserWallet(u, Math.max(0, getUserWallet(u) - amt), 'کاهش موجودی توسط مدیر');
      showToast('موجودی کیف پول کاهش یافت');
      renderUserProfile();
    });
    document.getElementById('upWReset') && document.getElementById('upWReset').addEventListener('click', function () {
      setUserWallet(u, 0, 'ریست کیف پول توسط مدیر');
      showToast('موجودی کیف پول صفر (ریست) شد');
      renderUserProfile();
    });
    document.getElementById('upMsg').addEventListener('click', function () { state.userSub = 'msg'; renderUsers(); });
    el.stage.querySelectorAll('[data-ed-c]').forEach(function (b) {
      b.addEventListener('click', function () { state.userSub = 'editCourse'; state.userInvIdx = Number(b.getAttribute('data-ed-c')); renderUsers(); });
    });
    el.stage.querySelectorAll('[data-ed-o]').forEach(function (b) {
      b.addEventListener('click', function () { state.userSub = 'editOrder'; state.userInvIdx = Number(b.getAttribute('data-ed-o')); renderUsers(); });
    });
    el.stage.querySelectorAll('[data-inv]').forEach(function (b) {
      b.addEventListener('click', function () { state.userSub = 'invoice'; state.userInvIdx = Number(b.getAttribute('data-inv')); renderUsers(); });
    });
    el.stage.querySelectorAll('[data-ed-a]').forEach(function (b) {
      b.addEventListener('click', function () { state.userSub = 'editAddr'; state.userInvIdx = Number(b.getAttribute('data-ed-a')); renderUsers(); });
    });
    const inp = document.getElementById('uAddCourse');
    const pick = document.getElementById('uAddPick');
    const linkWrap = document.getElementById('uLinkWrap');
    let picked = null;
    function coursePool() {
      const paid = (DB.courses || []).map(function (c) { return Object.assign({}, c, { title: c.title }); });
      const minis = (DB.minis || []).map(function (c) {
        return { id: c.id, title: c.title || c.name, thumb: c.thumb || c.img, kind: 'mini', free: true };
      });
      return paid.concat(minis);
    }
    function paintPick() {
      const s = (inp.value || '').trim().toLowerCase();
      if (!s) { pick.innerHTML = ''; return; }
      const rows = coursePool().filter(function (c) {
        return String(c.title).toLowerCase().indexOf(s) !== -1;
      }).slice(0, 8);
      pick.innerHTML = rows.map(function (c) {
        const tag = isFreeMini(c) ? 'مینی/رایگان' : 'آموزشی · لایسنس';
        return '<button type="button" class="ld-hit" data-addc="' + esc(String(c.id)) + '"><img src="' + esc(c.thumb || '') + '" alt=""><span>' + esc(c.title) + ' · ' + tag + '</span></button>';
      }).join('') || '<p class="disc-hint">دوره‌ای نیست</p>';
      pick.querySelectorAll('[data-addc]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const c = coursePool().find(function (x) { return String(x.id) === btn.getAttribute('data-addc'); });
          if (!c) return;
          picked = c;
          inp.value = c.title;
          pick.innerHTML = '';
          if (isFreeMini(c)) linkWrap.hidden = false;
          else addCourseNow(c, { license: genLicense() });
        });
      });
    }
    function addCourseNow(c, extra) {
      extra = extra || {};
      if (isFreeMini(c) && !String(extra.link || '').trim()) { showToast('لینک دوره رایگان را وارد کنید'); return; }
      const row = {
        id: c.id,
        title: c.title,
        img: c.thumb || c.img || '',
        kind: isFreeMini(c) ? 'mini' : 'course',
        access: isFreeMini(c) ? 'free' : 'license',
        license: extra.license || '',
        link: extra.link || ''
      };
      if (u.live) {
        patchLiveUser(key, function (rec) {
          rec.courses = rec.courses || [];
          if (!rec.courses.some(function (x) { return String(x.id) === String(c.id); })) rec.courses.push(row);
          return rec;
        });
      } else {
        patchDemoUser(key, function (d) {
          d.courses = d.courses || [];
          if (!d.courses.some(function (x) { return String(x.id) === String(c.id); })) d.courses.push(row);
        });
      }
      showToast(isFreeMini(c) ? 'مینی‌دوره با لینک اضافه شد' : 'دوره با لایسنس اضافه شد');
      stayUser();
    }
    if (inp) inp.addEventListener('input', paintPick);
    const linkInp = document.getElementById('uFreeLink');
    const linkAdd = document.getElementById('uLinkAdd');
    if (linkAdd) linkAdd.addEventListener('click', function () { if (picked) addCourseNow(picked, { link: linkInp && linkInp.value }); });
  }
  function renderUserInvoice(u, key) {
    const o = (u.orders || [])[state.userInvIdx];
    if (!o) { stayUser(); return; }
    let sumOld = 0, sumPay = 0, sumDisc = 0;
    const rows = (o.items || []).map(function (it, i) {
      const pr = itemPrices(it);
      sumOld += pr.lineOld; sumPay += pr.line; sumDisc += pr.disc;
      const discCell = pr.disc ? toman(pr.disc) : '—';
      return '<tr class="up-inv-hit" data-inv-item="' + i + '" tabindex="0">' +
        '<td>' + (it.img ? '<img src="' + esc(it.img) + '" alt="">' : '') + '</td><td><strong>' + esc(it.name || 'کالا') + '</strong>' +
        (pr.old > pr.price ? '<br><small style="text-decoration:line-through;opacity:.6">' + toman(pr.old) + '</small>' : '') + '</td>' +
        '<td>' + toFaNum(pr.qty) + '</td><td>' + toman(pr.price) + '</td><td>' + discCell + '</td><td>' + toman(pr.line) + '</td></tr>';
    }).join('') || '<tr><td colspan="6">آیتمی نیست</td></tr>';
    el.stage.innerHTML = '<div class="up-page up-inv">' +
      '<div class="section-toolbar"><button type="button" class="btn-ghost" id="upBackP">بازگشت به وضعیت</button></div>' +
      '<div class="up-card"><div class="up-inv-head"><div><h3>فاکتور سفارش #' + esc(o.id) + '</h3>' +
      '<p class="disc-hint">' + esc(faDate(o.at)) + ' · ' + esc(orderStatusFa(o.status)) + '</p></div></div>' +
      '<table class="up-inv-table"><thead><tr><th></th><th>کالا</th><th>تعداد</th><th>قیمت</th><th>تخفیف</th><th>جمع</th></tr></thead><tbody>' + rows + '</tbody>' +
      '<tfoot><tr><td colspan="5">جمع بدون تخفیف</td><td>' + toman(sumOld) + '</td></tr>' +
      '<tr><td colspan="5">تخفیف</td><td>' + toman(sumDisc) + '</td></tr>' +
      '<tr><td colspan="5"><strong>مبلغ قابل پرداخت</strong></td><td><strong>' + toman(sumPay) + '</strong></td></tr></tfoot></table></div></div>';
    document.getElementById('upBackP').addEventListener('click', stayUser);
    el.stage.querySelectorAll('[data-inv-item]').forEach(function (tr) {
      tr.addEventListener('click', function () {
        const it = (o.items || [])[Number(tr.getAttribute('data-inv-item'))];
        if (!it) return;
        const p = findShopProduct(it);
        const pr = itemPrices(it);
        openProductPreview(p || {
          title: it.name || 'کالا',
          price: pr.price,
          old: pr.old,
          thumb: it.img || '',
          gallery: it.img ? [it.img] : [],
          desc: '',
          cat: 'gear',
          cats: ['gear'],
          qty: 1,
          oos: false
        });
      });
    });
  }
  function renderUserEditAccount(u, key) {
    const parts = (u.name || '').split(' ');
    const first = u.first || parts[0] || '';
    const last = u.last || parts.slice(1).join(' ') || '';
    const curWallet = getUserWallet(u);
    el.stage.innerHTML = '<div class="up-page" style="max-width:560px"><div class="section-toolbar"><button type="button" class="btn-ghost" id="upBackP">بازگشت</button></div>' +
      '<div class="up-card"><h3>ویرایش حساب</h3><form id="uEditForm">' +
      '<div class="modal-grid-2"><div class="field"><label>نام</label><input class="form-control" name="first" value="' + esc(first) + '" required></div>' +
      '<div class="field"><label>نام خانوادگی</label><input class="form-control" name="last" value="' + esc(last) + '"></div></div>' +
      '<div class="field"><label>ایمیل</label><input class="form-control" name="email" value="' + esc(u.email || '') + '"></div>' +
      '<div class="field"><label>شماره تماس</label><input class="form-control" name="phone" dir="ltr" value="' + esc(u.phone || '') + '"></div>' +
      '<div class="field"><label>موجودی کیف پول (تومان)</label><div style="display:flex;gap:8px;align-items:center">' +
        '<input class="form-control" name="wallet" id="uEditWallet" type="number" min="0" step="1000" value="' + esc(String(curWallet)) + '">' +
        '<button type="button" class="btn-ghost" style="color:#c1121f;flex-shrink:0" id="uWZero">ریست (۰)</button>' +
      '</div></div>' +
      '<div class="field"><label>رمز عبور جدید (خالی = بدون تغییر)</label><input class="form-control" name="pass" type="password" autocomplete="new-password"></div>' +
      '<div class="modal-foot"><button type="submit" class="btn-primary">ذخیره</button></div></form></div></div>';
    document.getElementById('uWZero') && document.getElementById('uWZero').addEventListener('click', function () {
      const inp = document.getElementById('uEditWallet');
      if (inp) inp.value = '0';
    });
    document.getElementById('upBackP').addEventListener('click', stayUser);
    document.getElementById('uEditForm').addEventListener('submit', function (e) {
      e.preventDefault();
      const fd = new FormData(e.target);
      const firstN = String(fd.get('first') || '').trim();
      const lastN = String(fd.get('last') || '').trim();
      const email = String(fd.get('email') || '').trim();
      const phone = String(fd.get('phone') || '').replace(/\D/g, '');
      const pass = String(fd.get('pass') || '');
      const nextWallet = Math.max(0, Number(fd.get('wallet')) || 0);
      setUserWallet(u, nextWallet, 'ویرایش موجودی در حساب کاربری');
      if (u.live) {
        const map = loadSiteUsersMap();
        const rec = map[u.key] || {};
        rec.first = firstN; rec.last = lastN; rec.email = email;
        if (phone) rec.phone = phone;
        if (pass) rec.pass = pass;
        let nk = u.key;
        if (phone && phone !== u.key && /^09\d{9}$/.test(phone)) nk = phone;
        if (nk !== u.key) { delete map[u.key]; state.userKey = nk; }
        map[nk] = rec;
        saveSiteUsersMap(map);
      } else {
        patchDemoUser(key, function (d) { d.name = [firstN, lastN].filter(Boolean).join(' '); d.email = email; d.phone = phone || d.phone; });
      }
      showToast('ذخیره شد');
      stayUser();
    });
  }
  function renderUserEditCourse(u, key) {
    const c = (u.courses || [])[state.userInvIdx];
    if (!c) { stayUser(); return; }
    el.stage.innerHTML = '<div class="up-page" style="max-width:560px"><div class="section-toolbar"><button type="button" class="btn-ghost" id="upBackP">بازگشت</button></div>' +
      '<div class="up-card"><h3>ویرایش دوره</h3><form id="uCForm">' +
      '<div class="field"><label>عنوان</label><input class="form-control" name="title" value="' + esc(c.title || c.name || '') + '"></div>' +
      (isFreeMini(c)
        ? '<div class="field"><label>لینک دوره رایگان</label><input class="form-control" name="link" value="' + esc(c.link || '') + '"></div>'
        : '<div class="field"><label>کد لایسنس</label><input class="form-control" name="license" value="' + esc(c.license || '') + '"></div>') +
      '<div class="modal-foot"><button type="button" class="btn-ghost" id="uCDel">حذف از پنل</button><button type="submit" class="btn-primary">ذخیره</button></div></form></div></div>';
    document.getElementById('upBackP').addEventListener('click', stayUser);
    document.getElementById('uCForm').addEventListener('submit', function (e) {
      e.preventDefault();
      const fd = new FormData(e.target);
      c.title = String(fd.get('title') || c.title);
      if (isFreeMini(c)) c.link = String(fd.get('link') || '');
      else c.license = String(fd.get('license') || '');
      if (u.live) patchLiveUser(key, function (rec) { rec.courses[state.userInvIdx] = c; return rec; });
      showToast('ذخیره شد'); stayUser();
    });
    document.getElementById('uCDel').addEventListener('click', function () {
      if (u.live) patchLiveUser(key, function (rec) { rec.courses.splice(state.userInvIdx, 1); return rec; });
      else patchDemoUser(key, function (d) { d.courses.splice(state.userInvIdx, 1); });
      stayUser();
    });
  }
  function renderUserEditOrder(u, key) {
    const o = (u.orders || [])[state.userInvIdx];
    if (!o) { stayUser(); return; }
    el.stage.innerHTML = '<div class="up-page" style="max-width:560px"><div class="section-toolbar"><button type="button" class="btn-ghost" id="upBackP">بازگشت</button></div>' +
      '<div class="up-card"><h3>ویرایش سفارش #' + esc(o.id) + '</h3><form id="uOForm"><div class="field"><label>وضعیت</label>' +
      '<select class="form-control" name="status">' +
      ['review','preparing','shipped','done','cancel'].map(function (s) {
        return '<option value="' + s + '"' + (o.status === s ? ' selected' : '') + '>' + orderStatusFa(s) + '</option>';
      }).join('') + '</select></div><div class="modal-foot"><button type="submit" class="btn-primary">ذخیره</button></div></form></div></div>';
    document.getElementById('upBackP').addEventListener('click', stayUser);
    document.getElementById('uOForm').addEventListener('submit', function (e) {
      e.preventDefault();
      o.status = new FormData(e.target).get('status');
      if (u.live) {
        const all = loadAllOrders();
        const hit = all.find(function (x) { return String(x.id) === String(o.id); });
        if (hit) hit.status = o.status;
        try { localStorage.setItem('tooti-orders', JSON.stringify(all)); } catch (err) {}
      }
      showToast('ذخیره شد'); stayUser();
    });
  }
  function renderUserEditAddr(u, key) {
    const a = (u.addresses || [])[state.userInvIdx] || { title: '', line: '' };
    el.stage.innerHTML = '<div class="up-page" style="max-width:560px"><div class="section-toolbar"><button type="button" class="btn-ghost" id="upBackP">بازگشت</button></div>' +
      '<div class="up-card"><h3>ویرایش آدرس</h3><form id="uAForm">' +
      '<div class="field"><label>عنوان</label><input class="form-control" name="title" value="' + esc(a.title || '') + '"></div>' +
      '<div class="field"><label>آدرس</label><textarea class="form-control" name="line" rows="3">' + esc(a.line || '') + '</textarea></div>' +
      '<div class="modal-foot"><button type="submit" class="btn-primary">ذخیره</button></div></form></div></div>';
    document.getElementById('upBackP').addEventListener('click', stayUser);
    document.getElementById('uAForm').addEventListener('submit', function (e) {
      e.preventDefault();
      const fd = new FormData(e.target);
      a.title = String(fd.get('title') || ''); a.line = String(fd.get('line') || '');
      if (u.live) patchLiveUser(key, function (rec) { rec.addresses = rec.addresses || []; rec.addresses[state.userInvIdx] = a; return rec; });
      else patchDemoUser(key, function (d) { d.addresses = d.addresses || []; d.addresses[state.userInvIdx] = a; });
      showToast('ذخیره شد'); stayUser();
    });
  }
  function renderUserMsg(u, key) {
    el.stage.innerHTML = '<div class="up-page" style="max-width:560px"><div class="section-toolbar"><button type="button" class="btn-ghost" id="upBackP">بازگشت</button></div>' +
      '<div class="up-card"><h3>پیام به ' + esc(u.name) + '</h3><form id="uMsgForm">' +
      '<div class="field"><label>عنوان</label><input class="form-control" name="title" required></div>' +
      '<div class="field"><label>متن</label><textarea class="form-control" name="body" rows="3"></textarea></div>' +
      '<div class="modal-foot"><button type="submit" class="btn-primary">ارسال به اعلان</button></div></form></div></div>';
    document.getElementById('upBackP').addEventListener('click', stayUser);
    document.getElementById('uMsgForm').addEventListener('submit', function (e) {
      e.preventDefault();
      const fd = new FormData(e.target);
      pushUserNotif(u.phone || u.key, String(fd.get('title') || '').trim(), String(fd.get('body') || '').trim());
      showToast('اعلان ثبت شد'); stayUser();
    });
  }

  function renderUsers() {
    if (state.userKey) return renderUserProfile();
    el.title.textContent = 'مدیریت کاربران';
    el.sub.textContent = 'مشاهده، ویرایش و پیام به کاربران';

    const q = state.userSearch.trim().toLowerCase();
    const all = collectAdminUsers();
    const list = all
      .filter((u) => !q || (u.name || '').toLowerCase().includes(q) || String(u.phone || '').includes(q) || String(u.email || '').toLowerCase().includes(q))
      .sort((a, b) => (state.userSort === 'newest' ? (b.ts || 0) - (a.ts || 0) : (a.ts || 0) - (b.ts || 0)));

    const rowsHTML = list.map((u) => `
      <div class="user-row">
        <div class="user-cell-main">
          <div class="user-avatar-sm">${esc((u.name || 'ک').charAt(0))}</div>
          <div>
            <strong>${esc(u.name)}</strong>
            <span>${esc(u.email || '—')}</span>
          </div>
        </div>
        <div class="user-stat-col">
          <strong dir="ltr" style="text-align:right">${esc(u.phone || '—')}</strong>
          <small>شماره تماس</small>
        </div>
        <div class="user-stat-col">
          <strong>${toFaNum(u.coursesBought)} دوره</strong>
          <small>خرید دوره</small>
        </div>
        <div class="user-stat-col">
          <strong>${toFaNum(u.shippedOrders)} سفارش</strong>
          <small>سفارش‌ها</small>
        </div>
        <div class="user-stat-col">
          <strong>${esc(u.joined || '—')}</strong>
          <small>تاریخ عضویت</small>
        </div>
        <div class="user-acts">
          <button type="button" class="act-btn is-view" data-u-view="${esc(u.key)}" title="مشاهده">${ICONS.eye}</button>
        </div>
      </div>
    `).join('');

    el.stage.innerHTML = `
      <div class="section-toolbar">
        <div class="toolbar-right">
          <span class="count-badge">تعداد کل کاربران: ${toFaNum(all.length)} نفر</span>
          <div class="search-box">
            ${ICONS.search}
            <input type="text" id="userSearchInput" placeholder="جستجوی نام، موبایل یا ایمیل..." value="${state.userSearch}">
          </div>
        </div>
        <div class="toolbar-left">
          <div class="seg-tabs">
            <button type="button" class="seg-btn ${state.userSort === 'newest' ? 'is-active' : ''}" data-u-sort="newest">جدیدترین</button>
            <button type="button" class="seg-btn ${state.userSort === 'oldest' ? 'is-active' : ''}" data-u-sort="oldest">قدیمی‌ترین</button>
          </div>
        </div>
      </div>

      ${list.length ? `
        <div class="users-list-head">
          <span>نام و ایمیل کاربر</span>
          <span>شماره تماس</span>
          <span>خرید دوره</span>
          <span>سفارش‌ها</span>
          <span>تاریخ عضویت</span>
          <span></span>
        </div>
        <div class="users-list">${rowsHTML}</div>
      ` : `<div class="placeholder-box"><div class="ph-ico">👤</div><h2>کاربری یافت نشد</h2><p>عبارت جستجو را بررسی کنید.</p></div>`}
    `;

    document.getElementById('userSearchInput').addEventListener('input', (e) => {
      state.userSearch = e.target.value;
      renderUsers();
    });

    el.stage.querySelectorAll('[data-u-sort]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.userSort = btn.dataset.uSort;
        renderUsers();
      });
    });
    el.stage.querySelectorAll('[data-u-view]').forEach(function (b) {
      b.addEventListener('click', function () { openUserView(b.getAttribute('data-u-view')); });
    });
  }

  // ==========================================
  // ۵. بخش مقالات (کارت‌های ۴تایی مشابه محصولات با حذف، کپی و ویرایش)
  // ==========================================
  function persistArticles() {
    try { localStorage.setItem('tooti-admin-articles', JSON.stringify(DB.articles)); return true; }
    catch (e) { return false; }
  }
  function overlaySavedArticles() {
    try {
      const saved = JSON.parse(localStorage.getItem('tooti-admin-articles') || 'null');
      if (!Array.isArray(saved) || !saved.length) return;
      const by = {};
      (DB.articles || []).forEach(function (a) { by[String(a.id)] = a; });
      saved.forEach(function (a) {
        if (!a || a.id == null) return;
        const id = String(a.id);
        if (by[id]) Object.assign(by[id], a);
        else { DB.articles.push(a); by[id] = a; }
      });
    } catch (e) {}
  }
  function ensureArticle(a) {
    if (!a) return a;
    if (!a.slug) a.slug = 'art-' + a.id;
    if (!Array.isArray(a.cats) || !a.cats.length) a.cats = a.cat ? [a.cat] : (a.topic ? [a.topic] : []);
    if (!a.cat) a.cat = a.cats[0] || 'مقاله';
    if (!a.topic) a.topic = a.cat;
    if (!a.birdType) a.birdType = 'all';
    if (!Array.isArray(a.breeds)) a.breeds = a.breed ? [a.breed] : [];
    if (!a.author) a.author = 'مهندس حسینی';
    if (!a.cardImg) a.cardImg = a.thumb || a.img || '';
    if (!a.banner) a.banner = a.cardImg || a.img || '';
    if (!a.thumb) a.thumb = a.cardImg || a.img || '';
    if (!a.img) a.img = a.banner || a.cardImg || a.thumb || '';
    if (a.html == null) a.html = '';
    if (!a.photoSingle) a.photoSingle = '';
    if (!Array.isArray(a.photoPair)) a.photoPair = ['', ''];
    if (!Array.isArray(a.gallery)) a.gallery = [];
    if (a.voice == null) a.voice = '';
    if (a.video == null) a.video = '';
    if (a.videoPoster == null) a.videoPoster = a.img || '';
    if (a.views == null) a.views = 0;
    if (!a.created) a.created = Date.now();
    if (!Array.isArray(a.blocks)) {
      a.blocks = [];
      if (a.html) a.blocks.push({ type: 'text', html: a.html });
      else a.blocks.push({ type: 'text', html: '<p></p>' });
      if (a.photoSingle) a.blocks.push({ type: 'image', src: a.photoSingle, href: a.photoSingleHref || '', width: 100, layout: 'stack' });
      if (a.photoPair && (a.photoPair[0] || a.photoPair[1])) {
        a.blocks.push({ type: 'image', src: a.photoPair[0] || '', href: (a.photoPairHref && a.photoPairHref[0]) || '', width: 50, layout: 'row' });
        if (a.photoPair[1]) a.blocks.push({ type: 'image', src: a.photoPair[1], href: (a.photoPairHref && a.photoPairHref[1]) || '', width: 50, layout: 'row' });
      }
      if (a.gallery && a.gallery.length) a.blocks.push({ type: 'gallery', items: a.gallery.slice() });
      if (a.voice) a.blocks.push({ type: 'audio', src: a.voice });
      if (a.video) a.blocks.push({ type: 'video', src: a.video, poster: a.videoPoster || '' });
    }
    (a.blocks || []).forEach(function (b) {
      if (b.type === 'image' && !Array.isArray(b.items)) {
        b.items = b.src ? [{ src: b.src, href: b.href || '' }] : [];
      }
    });
    return a;
  }
  function findArticle(id) {
    return (DB.articles || []).find(function (x) { return String(x.id) === String(id); });
  }

  function renderArticles() {
    if (state.artEditId) return renderArticleEditor(state.artEditId);
    el.title.textContent = 'مدیریت مقالات';
    el.sub.textContent = 'لیست مقالات — گرید یا ردیفی، جستجو، مرتب‌سازی، ویرایش و کپی';
    (DB.articles || []).forEach(ensureArticle);
    const q = (state.artSearch || '').trim().toLowerCase();
    let list = (DB.articles || []).filter(function (a) {
      return !q || String(a.title || '').toLowerCase().indexOf(q) !== -1 || String(a.cat || '').toLowerCase().indexOf(q) !== -1;
    });
    const sort = state.artSort || 'new';
    list.sort(function (a, b) {
      if (sort === 'old') return (a.created || 0) - (b.created || 0);
      if (sort === 'views') return (b.views || 0) - (a.views || 0);
      if (sort === 'title') return String(a.title || '').localeCompare(String(b.title || ''), 'fa');
      return (b.created || 0) - (a.created || 0);
    });
    const isGrid = state.artLayout !== 'list';
    const cards = list.map(function (a) {
      const id = esc(String(a.id));
      return '<article class="media-card' + (isGrid ? '' : ' product-rank-row') + '">' +
        '<div class="media-thumb-wrap"><img src="' + esc(a.cardImg || a.thumb || a.img || '') + '" alt="">' +
        '<span class="thumb-badge">' + esc(a.cat || '') + '</span>' +
        '<span class="thumb-views">' + ICONS.eye + ' ' + toFaNum(a.views || 0) + '</span></div>' +
        '<div class="media-body"><h3 class="media-title">' + esc(a.title) + '</h3>' +
        '<div class="media-sub"><span>' + esc(a.date || '') + '</span></div></div>' +
        '<div class="media-actions">' +
        '<button type="button" class="act-label-btn" data-art-edit="' + id + '">' + ICONS.edit + ' ویرایش</button>' +
        '<div class="act-group">' +
        '<button type="button" class="act-btn is-copy" data-art-copy="' + id + '" title="کپی">' + ICONS.copy + '</button>' +
        '<button type="button" class="act-btn is-del" data-art-del="' + id + '" title="حذف">' + ICONS.trash + '</button>' +
        '</div></div></article>';
    }).join('');
    el.stage.innerHTML =
      '<div class="section-toolbar"><div class="toolbar-right">' +
      '<div class="search-box">' + ICONS.search +
      '<input type="text" id="artSearchInput" placeholder="جستجوی عنوان یا دسته..." value="' + esc(state.artSearch || '') + '"></div>' +
      '<select class="form-control" id="artSort" style="max-width:180px">' +
      '<option value="new"' + (sort === 'new' ? ' selected' : '') + '>جدیدترین</option>' +
      '<option value="old"' + (sort === 'old' ? ' selected' : '') + '>قدیمی‌ترین</option>' +
      '<option value="views"' + (sort === 'views' ? ' selected' : '') + '>پربازدید</option>' +
      '<option value="title"' + (sort === 'title' ? ' selected' : '') + '>عنوان</option></select></div>' +
      '<div class="toolbar-left">' + viewToggleHTML(isGrid ? 'grid' : 'list') +
      '<span class="count-badge">مجموع: ' + toFaNum(list.length) + ' مقاله</span>' +
      '<button type="button" class="btn-primary" id="btnAddArticle">' + ICONS.plus + ' مقاله جدید</button></div></div>' +
      (function () {
        var topics = (state.artTax && state.artTax.topics) || loadLearnPage().topics || [];
        var topicIcons = (state.artTax && state.artTax.topicIcons) || loadLearnPage().topicIcons || {};
        if (!topics.length) topics = ['همه موضوعات'];
        var birds = artBirdList();
        var chev = '<svg class="cat-dd-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><polyline points="6 9 12 15 18 9"/></svg>';
        var rows = topics.map(function (t, i) {
          var ico = topicIcons[t];
          var icoPrev = ico
            ? '<img src="' + esc(ico) + '" alt="" style="width:24px;height:24px;object-fit:contain;border-radius:6px">'
            : '<span style="font-size:10px;color:var(--text-muted)">پیش‌فرض</span>';
          return '<div class="q-row" style="grid-template-columns:38px minmax(0,1fr) auto">' +
            '<div style="width:36px;height:36px;border-radius:10px;background:#e8f4ee;display:grid;place-items:center">' + icoPrev + '</div>' +
            '<div style="display:flex;align-items:center;gap:6px;min-width:0">' +
              '<input class="form-control" data-ac-lab="' + i + '" value="' + esc(t) + '"' + (t === 'همه موضوعات' ? ' readonly' : '') + '>' +
              '<label class="btn-ghost q-file" style="flex-shrink:0;margin:0">آیکون<input type="file" accept=".svg,.png,.webp,.jpg,image/*" data-ac-ico="' + i + '" hidden></label>' +
              (ico ? '<button type="button" class="act-btn is-del" title="حذف آیکون" data-ac-ico-rm="' + i + '">×</button>' : '') +
            '</div>' +
            '<div class="act-group"><button type="button" class="act-btn" data-ac-up="' + i + '"' + (i === 0 ? ' disabled' : '') + '>↑</button>' +
            '<button type="button" class="act-btn" data-ac-dn="' + i + '"' + (i === topics.length - 1 ? ' disabled' : '') + '>↓</button>' +
            '<button type="button" class="act-btn is-del" data-ac-rm="' + i + '"' + (t === 'همه موضوعات' ? ' disabled' : '') + '>×</button></div></div>';
        }).join('');
        var allBreeds = [];
        birds.forEach(function (b) {
          (b.breeds || []).forEach(function (br) {
            if (br && br !== 'همه نژادها' && allBreeds.indexOf(br) === -1) allBreeds.push(br);
          });
        });
        var birdRows = birds.filter(function (b) { return b.id !== 'all'; }).map(function (b, i) {
          var realI = birds.indexOf(b);
          var brs = (b.breeds || []).filter(function (x) { return x !== 'همه نژادها'; });
          var open = state.artBreedOpen === b.id;
          var chips = brs.map(function (br, j) {
            return '<span class="tag-chip">' + esc(br) + ' <button type="button" data-br-x="' + realI + '-' + j + '">×</button></span>';
          }).join('') || '<span class="disc-hint">نژاد: همه</span>';
          var opts = allBreeds.filter(function (br) { return brs.indexOf(br) === -1; }).map(function (br) {
            return '<option value="' + esc(br) + '">' + esc(br) + '</option>';
          }).join('');
          return '<div class="bird-row">' +
            '<div class="q-row" style="grid-template-columns:minmax(0,1fr) auto"><div class="q-fields">' +
            '<input class="form-control" data-bd-lab="' + realI + '" value="' + esc(b.label || '') + '"></div>' +
            '<div class="act-group"><button type="button" class="act-btn" data-bd-up="' + realI + '">↑</button>' +
            '<button type="button" class="act-btn" data-bd-dn="' + realI + '">↓</button>' +
            '<button type="button" class="act-btn is-del" data-bd-rm="' + realI + '">×</button></div></div>' +
            '<div class="tag-row" style="margin:4px 0">' + chips + '</div>' +
            '<button type="button" class="btn-ghost cat-dd-btn" data-br-tog="' + esc(b.id) + '" style="height:28px;font-size:12px">' + ICONS.plus + ' افزودن نژاد' + chev + '</button>' +
            (open ? '<div class="cat-dd-panel" style="display:block;margin-top:6px">' +
              '<div class="modal-grid-2"><select class="form-control" data-br-pick="' + realI + '"><option value="">نژاد قبلی…</option>' + opts + '</select>' +
              '<button type="button" class="btn-ghost" data-br-use="' + realI + '">انتخاب</button></div>' +
              '<div class="modal-grid-2" style="margin-top:6px"><input class="form-control" data-br-new="' + realI + '" placeholder="نژاد جدید">' +
              '<button type="button" class="btn-ghost" data-br-addnew="' + realI + '">افزودن</button></div></div>' : '') +
            '</div>';
        }).join('');
        return '<div class="art-tax-bar">' +
          '<div class="cat-dd' + (state.artCatOpen ? ' is-open' : '') + '">' +
          '<button type="button" class="btn-ghost cat-dd-btn" id="artCatToggle">دسته‌بندی موضوعات' +
          '<span class="count-badge">' + toFaNum(Math.max(topics.length - 1, 0)) + '</span>' + chev + '</button>' +
          '<div class="cat-dd-panel"><div class="q-list">' + rows + '</div>' +
          '<button type="button" class="btn-ghost" id="artAddCat" style="margin-top:8px">' + ICONS.plus + ' افزودن دسته</button></div></div>' +
          '<div class="cat-dd' + (state.artBirdOpen ? ' is-open' : '') + '">' +
          '<button type="button" class="btn-ghost cat-dd-btn" id="artBirdToggle">نوع پرنده' +
          '<span class="count-badge">' + toFaNum(birds.filter(function (b) { return b.id !== 'all'; }).length) + '</span>' + chev + '</button>' +
          '<div class="cat-dd-panel"><div class="q-list">' + birdRows + '</div>' +
          '<button type="button" class="btn-ghost" id="artAddBird" style="margin-top:8px">' + ICONS.plus + ' افزودن نوع پرنده</button></div></div>' +
          '</div>';
      })() +
      (list.length ? '<div class="' + (isGrid ? 'cards-grid-4' : 'stock-list') + '">' + cards + '</div>' :
        '<div class="placeholder-box"><div class="ph-ico">📝</div><h2>مقاله‌ای نیست</h2></div>');
    const si = document.getElementById('artSearchInput');
    if (si) si.addEventListener('input', function (e) { state.artSearch = e.target.value; renderArticles(); });
    function bindTaxToggle(id, key) {
      const btn = document.getElementById(id);
      if (!btn) return;
      btn.addEventListener('click', function () {
        state[key] = !state[key];
        const box = btn.closest('.cat-dd');
        if (box) box.classList.toggle('is-open', !!state[key]);
      });
    }
    bindTaxToggle('artCatToggle', 'artCatOpen');
    bindTaxToggle('artBirdToggle', 'artBirdOpen');
    function harvestArtCats() {
      var inputs = el.stage.querySelectorAll('[data-ac-lab]');
      var oldTopics = ((state.artTax && state.artTax.topics) || loadLearnPage().topics || []).slice();
      var topicIcons = Object.assign({}, (state.artTax && state.artTax.topicIcons) || loadLearnPage().topicIcons || {});
      var topics = [];
      if (inputs.length) {
        inputs.forEach(function (inp, idx) {
          var next = inp.value.trim() || 'دسته';
          var prev = oldTopics[idx];
          if (prev && next !== prev && topicIcons[prev]) {
            topicIcons[next] = topicIcons[prev];
            delete topicIcons[prev];
          }
          topics.push(next);
        });
      } else topics = oldTopics;
      persistArtTax({ topics: topics, topicIcons: topicIcons });
      return topics;
    }
    function harvestBirds() {
      var birds = JSON.parse(JSON.stringify(artBirdList()));
      birds.forEach(function (b, i) {
        var inp = el.stage.querySelector('[data-bd-lab="' + i + '"]');
        if (inp) b.label = inp.value.trim() || b.label;
      });
      persistArtTax({ birds: birds });
      return birds;
    }
    function swapArr(arr, i, j) {
      if (i < 0 || j < 0 || i >= arr.length || j >= arr.length) return arr;
      var x = arr[i]; arr[i] = arr[j]; arr[j] = x;
      return arr;
    }
    el.stage.querySelectorAll('[data-ac-up]').forEach(function (b) {
      b.addEventListener('click', function () { persistArtTax({ topics: swapArr(harvestArtCats(), Number(b.dataset.acUp), Number(b.dataset.acUp) - 1) }); state.artCatOpen = true; renderArticles(); });
    });
    el.stage.querySelectorAll('[data-ac-dn]').forEach(function (b) {
      b.addEventListener('click', function () { persistArtTax({ topics: swapArr(harvestArtCats(), Number(b.dataset.acDn), Number(b.dataset.acDn) + 1) }); state.artCatOpen = true; renderArticles(); });
    });
    el.stage.querySelectorAll('[data-ac-rm]').forEach(function (b) {
      b.addEventListener('click', function () {
        var t = harvestArtCats(); t.splice(Number(b.dataset.acRm), 1);
        persistArtTax({ topics: t }); state.artCatOpen = true; renderArticles();
      });
    });
    el.stage.querySelectorAll('[data-ac-lab]').forEach(function (inp) {
      inp.addEventListener('change', function () { harvestArtCats(); });
    });
    document.getElementById('artAddCat') && document.getElementById('artAddCat').addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      var t = harvestArtCats();
      t.push('دسته جدید');
      persistArtTax({ topics: t });
      state.artCatOpen = true;
      renderArticles();
    });
    el.stage.querySelectorAll('[data-ac-ico]').forEach(function (inp) {
      inp.addEventListener('change', function () {
        var f = inp.files && inp.files[0]; if (!f) return;
        var topics = harvestArtCats();
        var key = topics[Number(inp.getAttribute('data-ac-ico'))];
        var topicIcons = Object.assign({}, (state.artTax && state.artTax.topicIcons) || loadLearnPage().topicIcons || {});
        readFileAsUrl(f, function (src) {
          if (key) topicIcons[key] = src;
          persistArtTax({ topics: topics, topicIcons: topicIcons });
          state.artCatOpen = true;
          renderArticles();
        });
      });
    });
    el.stage.querySelectorAll('[data-ac-ico-rm]').forEach(function (b) {
      b.addEventListener('click', function () {
        var topics = harvestArtCats();
        var key = topics[Number(b.getAttribute('data-ac-ico-rm'))];
        var topicIcons = Object.assign({}, (state.artTax && state.artTax.topicIcons) || loadLearnPage().topicIcons || {});
        if (key) delete topicIcons[key];
        persistArtTax({ topics: topics, topicIcons: topicIcons });
        state.artCatOpen = true;
        renderArticles();
      });
    });
    document.getElementById('artAddBird') && document.getElementById('artAddBird').addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      var birds = harvestBirds();
      birds.push({ id: 'b' + Date.now(), label: 'پرنده جدید', breeds: ['همه نژادها'] });
      persistArtTax({ birds: birds });
      state.artBirdOpen = true;
      renderArticles();
    });
    el.stage.querySelectorAll('[data-bd-up]').forEach(function (b) {
      b.addEventListener('click', function () { persistArtTax({ birds: swapArr(harvestBirds(), Number(b.dataset.bdUp), Number(b.dataset.bdUp) - 1) }); state.artBirdOpen = true; renderArticles(); });
    });
    el.stage.querySelectorAll('[data-bd-dn]').forEach(function (b) {
      b.addEventListener('click', function () { persistArtTax({ birds: swapArr(harvestBirds(), Number(b.dataset.bdDn), Number(b.dataset.bdDn) + 1) }); state.artBirdOpen = true; renderArticles(); });
    });
    el.stage.querySelectorAll('[data-bd-rm]').forEach(function (b) {
      b.addEventListener('click', function () {
        var birds = harvestBirds(); birds.splice(Number(b.dataset.bdRm), 1);
        persistArtTax({ birds: birds }); state.artBirdOpen = true; renderArticles();
      });
    });
    el.stage.querySelectorAll('[data-bd-lab]').forEach(function (inp) {
      inp.addEventListener('change', function () { harvestBirds(); });
    });
    el.stage.querySelectorAll('[data-br-tog]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        harvestBirds();
        var id = b.getAttribute('data-br-tog');
        state.artBreedOpen = state.artBreedOpen === id ? null : id;
        state.artBirdOpen = true;
        renderArticles();
      });
    });
    el.stage.querySelectorAll('[data-br-use]').forEach(function (b) {
      b.addEventListener('click', function () {
        var i = Number(b.getAttribute('data-br-use'));
        var sel = el.stage.querySelector('[data-br-pick="' + i + '"]');
        var v = sel && sel.value;
        if (!v) return;
        var birds = harvestBirds();
        birds[i].breeds = birds[i].breeds || ['همه نژادها'];
        if (birds[i].breeds.indexOf(v) === -1) birds[i].breeds.push(v);
        persistArtTax({ birds: birds });
        state.artBirdOpen = true;
        renderArticles();
      });
    });
    el.stage.querySelectorAll('[data-br-addnew]').forEach(function (b) {
      b.addEventListener('click', function () {
        var i = Number(b.getAttribute('data-br-addnew'));
        var inp = el.stage.querySelector('[data-br-new="' + i + '"]');
        var v = (inp && inp.value || '').trim();
        if (!v) return;
        var birds = harvestBirds();
        birds[i].breeds = birds[i].breeds || ['همه نژادها'];
        if (birds[i].breeds.indexOf(v) === -1) birds[i].breeds.push(v);
        persistArtTax({ birds: birds });
        state.artBirdOpen = true;
        renderArticles();
      });
    });
    el.stage.querySelectorAll('[data-br-x]').forEach(function (b) {
      b.addEventListener('click', function () {
        var p = b.getAttribute('data-br-x').split('-');
        var birds = harvestBirds();
        var list = (birds[Number(p[0])].breeds || []).filter(function (x) { return x !== 'همه نژادها'; });
        list.splice(Number(p[1]), 1);
        birds[Number(p[0])].breeds = ['همه نژادها'].concat(list);
        persistArtTax({ birds: birds });
        state.artBirdOpen = true;
        renderArticles();
      });
    });
    const so = document.getElementById('artSort');
    if (so) so.addEventListener('change', function () { state.artSort = so.value; renderArticles(); });
    el.stage.querySelectorAll('[data-layout]').forEach(function (b) {
      b.addEventListener('click', function () { state.artLayout = b.getAttribute('data-layout'); renderArticles(); });
    });
    document.getElementById('btnAddArticle').addEventListener('click', function () {
      const n = ensureArticle({
        id: Date.now(),
        title: 'مقاله جدید',
        slug: 'art-' + Date.now(),
        cat: 'مقاله',
        date: '',
        html: '<p></p>',
        created: Date.now()
      });
      DB.articles.unshift(n);
      persistArticles();
      state.artEditId = n.id;
      renderArticleEditor(n.id);
    });
    el.stage.querySelectorAll('[data-art-edit]').forEach(function (b) {
      b.addEventListener('click', function () { state.artEditId = b.getAttribute('data-art-edit'); renderArticleEditor(state.artEditId); });
    });
    el.stage.querySelectorAll('[data-art-copy]').forEach(function (b) {
      b.addEventListener('click', function () {
        const orig = findArticle(b.getAttribute('data-art-copy'));
        if (!orig) return;
        const copy = JSON.parse(JSON.stringify(orig));
        copy.id = Date.now();
        copy.slug = (orig.slug || 'art') + '-copy-' + copy.id;
        copy.title = (orig.title || '') + ' (کپی)';
        copy.views = 0;
        copy.created = Date.now();
        DB.articles.splice(DB.articles.indexOf(orig) + 1, 0, copy);
        persistArticles();
        showToast('مقاله کپی شد');
        renderArticles();
      });
    });
    el.stage.querySelectorAll('[data-art-del]').forEach(function (b) {
      b.addEventListener('click', function () {
        const id = b.getAttribute('data-art-del');
        const item = findArticle(id);
        toTrash('article', item);
        DB.articles = DB.articles.filter(function (x) { return String(x.id) !== String(id); });
        persistArticles();
        renderArticles();
        showToast('«' + ((item && item.title) || 'مقاله') + '» حذف شد', {
          ms: 5000,
          undo: function () {
            restoreTrashItems('article', [id]);
            showToast('موارد بازگردانی شد');
            renderArticles();
          }
        });
      });
    });
  }

  function renderArticleEditor(id) {
    let A = findArticle(id);
    if (!A) { state.artEditId = null; return renderArticles(); }
    ensureArticle(A);
    el.title.textContent = 'ویرایش مقاله';
    el.sub.textContent = A.title || '';
    if (!state.accArt) state.accArt = { hero: true, meta: false, content: true };
    const chev = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"></polyline></svg>';
    function acc(k, title, body) {
      return '<div class="acc-item ' + (state.accArt[k] ? 'is-open' : '') + '">' +
        '<div class="acc-head-row"><button type="button" class="acc-head" data-ae-acc="' + k + '"><span>' + title + '</span>' + chev + '</button></div>' +
        '<div class="acc-body">' + body + '</div></div>';
    }
    function harvest() {
      const g = function (i) { return document.getElementById(i); };
      if (g('aeTitle')) A.title = g('aeTitle').value;
      if (g('aeSlug')) A.slug = g('aeSlug').value.trim() || A.slug;
      A.cats = [];
      el.stage.querySelectorAll('[data-art-cat]').forEach(function (x) { A.cats.push(x.getAttribute('data-art-cat')); });
      A.cat = A.cats[0] || A.cat || '';
      A.topic = A.cat;
      if (g('aeBird')) A.birdType = g('aeBird').value;
      A.breeds = [];
      el.stage.querySelectorAll('[data-art-breed]:checked').forEach(function (x) { A.breeds.push(x.value); });
      A.breed = A.breeds[0] || '';
      if (g('aeDate')) A.date = g('aeDate').value;
      if (g('aeAuthor')) A.author = g('aeAuthor').value;
      if (g('aeAlt')) A.alt = g('aeAlt').value;
      if (g('aeViews')) A.views = Number(g('aeViews').value) || 0;
      if (g('aeRead')) A.read = g('aeRead').value;
      (A.blocks || []).forEach(function (b, i) {
        const ed = el.stage.querySelector('[data-ab-text="' + i + '"]');
        if (ed) b.html = ed.innerHTML;
        const lay = el.stage.querySelector('[data-ab-lay="' + i + '"]');
        if (lay) b.layout = lay.value;
        if (b.type === 'image') {
          (b.items || []).forEach(function (it, j) {
            const h = el.stage.querySelector('[data-ab-href="' + i + '-' + j + '"]');
            if (h) it.href = h.value.trim();
          });
        }
      });
      A.html = (A.blocks || []).filter(function (b) { return b.type === 'text'; }).map(function (b) { return b.html || ''; }).join('');
      if (!A.bannerCustom && A.cardImg) A.banner = A.cardImg;
      A.thumb = A.cardImg || A.thumb;
      A.img = A.banner || A.cardImg || A.img;
    }
    function keepY() { state.artScrollY = window.scrollY || 0; }
    function rerender() {
      harvest();
      renderArticleEditor(A.id);
      if (state.artScrollY != null) {
        const y = state.artScrollY; state.artScrollY = null;
        requestAnimationFrame(function () { window.scrollTo(0, y); });
      }
    }
    function swap(arr, i, j) {
      if (i < 0 || j < 0 || i >= arr.length || j >= arr.length) return;
      const t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    function richAt(i, html) {
      var ic = {
        bold: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4h7.2c2.7 0 4.8 1.7 4.8 4.1 0 1.6-.9 3-2.4 3.6 1.9.5 3.2 2.1 3.2 4.1C19.8 18.4 17.4 20 14.4 20H7V4zm3.1 6.4h3.5c1.2 0 1.9-.7 1.9-1.6s-.7-1.6-1.9-1.6H10.1v3.2zm0 6.4h4c1.3 0 2.1-.7 2.1-1.8s-.8-1.8-2.1-1.8h-4v3.6z"/></svg>',
        italic: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M10 4h9v2.2h-3.1l-3.6 11.6H16V20H5v-2.2h3.2L11.8 6.2H10V4z"/></svg>',
        under: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 3h3.2v9.2c0 2.4 1.5 3.9 3.8 3.9s3.8-1.5 3.8-3.9V3H20v9.3c0 4.2-2.9 7-7 7s-7-2.8-7-7V3zM5 20.5h14V22H5v-1.5z"/></svg>',
        right: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 5h16v2H4V5zm4 4h12v2H8V9zm-4 4h16v2H4v-2zm4 4h12v2H8v-2z"/></svg>',
        center: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 5h16v2H4V5zm3 4h10v2H7V9zm-3 4h16v2H4v-2zm3 4h10v2H7v-2z"/></svg>',
        left: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 5h16v2H4V5zm0 4h12v2H4V9zm0 4h16v2H4v-2zm0 4h12v2H4v-2z"/></svg>',
        ul: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 6h13v2H8V6zm0 5h13v2H8v-2zm0 5h13v2H8v-2zM4.5 7.5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm0 5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm0 5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z"/></svg>',
        ol: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 6h13v2H8V6zm0 5h13v2H8v-2zm0 5h13v2H8v-2z"/></svg>',
        link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13a5 5 0 0 0 7.54.54l1.42-1.42a5 5 0 0 0-7.07-7.07L10.7 6.3"/><path d="M14 11a5 5 0 0 0-7.54-.54L5.04 11.9a5 5 0 0 0 7.07 7.07l1.61-1.61"/></svg>',
        clear: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3.3 6.7 6.6 3.4 21 17.8l-3.3 3.3-2.5-2.5H4v-2h8.1L3.3 6.7z"/></svg>',
        minus: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 11h14v2H5z"/></svg>',
        plus: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z"/></svg>',
        quote: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7.17 17c.51 0 .98-.29 1.2-.74l1.42-2.84c.14-.28.21-.58.21-.89V8c0-.55-.45-1-1-1H5c-.55 0-1 .45-1 1v4c0 .55.45 1 1 1h2l-1.03 2.06c-.45.89.2 1.94 1.2 1.94zm10 0c.51 0 .98-.29 1.2-.74l1.42-2.84c.14-.28.21-.58.21-.89V8c0-.55-.45-1-1-1h-4c-.55 0-1 .45-1 1v4c0 .55.45 1 1 1h2l-1.03 2.06c-.45.89.2 1.94 1.2 1.94z"/></svg>'
      };
      return '<div class="ce-rich" data-rich-wrap="' + i + '"><div class="ce-rich-toolbar">' +
        '<select data-rich-block="' + i + '"><option value="p">متن</option><option value="h2">تیتر ۱</option><option value="h3">تیتر ۲</option><option value="h4">تیتر ۳</option><option value="blockquote">باکس نکته سبز</option></select>' +
        '<span class="ce-rich-size"><button type="button" data-rich-pt="-2">' + ic.minus + '</button>' +
        '<span class="ce-rich-pt" data-rich-ptval="' + i + '">۱۲ pt</span>' +
        '<button type="button" data-rich-pt="2">' + ic.plus + '</button></span>' +
        '<span class="ce-rich-sep"></span>' +
        '<button type="button" class="ce-ico" data-rich-cmd="bold">' + ic.bold + '</button>' +
        '<button type="button" class="ce-ico" data-rich-cmd="italic">' + ic.italic + '</button>' +
        '<button type="button" class="ce-ico" data-rich-cmd="underline">' + ic.under + '</button>' +
        '<button type="button" class="ce-ico" data-rich-cmd="justifyRight">' + ic.right + '</button>' +
        '<button type="button" class="ce-ico" data-rich-cmd="justifyCenter">' + ic.center + '</button>' +
        '<button type="button" class="ce-ico" data-rich-cmd="justifyLeft">' + ic.left + '</button>' +
        '<button type="button" class="ce-ico" data-rich-cmd="insertUnorderedList">' + ic.ul + '</button>' +
        '<button type="button" class="ce-ico" data-rich-cmd="insertOrderedList">' + ic.ol + '</button>' +
        '<button type="button" class="ce-ico" data-rich-link="' + i + '">' + ic.link + '</button>' +
        '<button type="button" class="ce-ico ce-quote-btn" data-rich-quote="' + i + '" title="باکس نکته سبز">' + ic.quote + '</button>' +
        '<button type="button" class="ce-ico" data-rich-cmd="removeFormat">' + ic.clear + '</button></div>' +
        '<div class="ce-rich-editor" data-ab-text="' + i + '" contenteditable="true" dir="rtl">' + (html || '') + '</div></div>';
    }
    function voiceNoteMarkup(src, uid) {
      if (!src) return '<p class="disc-hint">ویسی آپلود کنید</p>';
      return '<div class="art-voice"><div class="voice-note" data-vn="' + uid + '">' +
        '<button class="voice-play" type="button" data-vn-play="' + uid + '">' +
        '<svg class="ic-play" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>' +
        '<svg class="ic-pause" viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor"/></svg></button>' +
        '<div class="voice-wave" data-vn-wave="' + uid + '"><div class="voice-wave-track" data-vn-bars="' + uid + '"></div>' +
        '<div class="voice-wave-played"><div class="voice-wave-track" data-vn-played="' + uid + '"></div></div></div>' +
        '<span class="voice-time" data-vn-time="' + uid + '">۰:۰۰</span></div>' +
        '<audio data-vn-audio="' + uid + '" src="' + esc(src) + '" preload="metadata"></audio></div>';
    }
    const typeFa = { text: 'متن', image: 'عکس', gallery: 'گالری', audio: 'ویس', video: 'ویدیو' };
    const blocksHtml = (A.blocks || []).map(function (b, i) {
      var inner = '';
      if (b.type === 'text') inner = richAt(i, b.html);
      else if (b.type === 'image') {
        var pics = b.items || [];
        var row = b.layout === 'row';
        inner = '<div class="ae-pics ' + (row ? 'is-row' : 'is-stack') + '">' +
          (pics.map(function (it, j) {
            return '<div class="ae-pic">' +
              (it.src ? '<img src="' + esc(it.src) + '" alt="">' : '') +
              '<input class="form-control" data-ab-href="' + i + '-' + j + '" dir="ltr" placeholder="لینک کلیک" value="' + esc(it.href || '') + '">' +
              '<button type="button" class="act-btn is-del" data-pic-rm="' + i + '-' + j + '">×</button></div>';
          }).join('') || '<p class="disc-hint">عکسی نیست — چند فایل با هم انتخاب کن</p>') +
          '</div>' +
          '<div class="field"><label>چیدمان</label><select class="form-control" data-ab-lay="' + i + '">' +
          '<option value="stack"' + (!row ? ' selected' : '') + '>زیر هم</option>' +
          '<option value="row"' + (row ? ' selected' : '') + '>کنار هم (خودکار)</option></select></div>' +
          '<label class="btn-ghost q-file">افزودن عکس (چندتایی)<input type="file" accept="image/*" multiple data-bk-img="' + i + '" hidden></label>';
      } else if (b.type === 'gallery') {
        inner = ((b.items || []).map(function (src, gi) {
          return '<div class="q-row"><img src="' + esc(src) + '" alt=""><div class="q-fields">تصویر ' + (gi + 1) + '</div>' +
            '<button type="button" class="act-btn is-del" data-gi-rm="' + i + '-' + gi + '">×</button></div>';
        }).join('') || '<p class="disc-hint">عکسی نیست</p>') +
          '<label class="btn-ghost q-file" style="margin-top:8px">افزودن عکس گالری<input type="file" accept="image/*" data-bk-gal="' + i + '" hidden></label>';
      } else if (b.type === 'audio') {
        inner = voiceNoteMarkup(b.src, 'ab' + i) +
          '<label class="btn-ghost q-file">آپلود ویس<input type="file" accept="audio/*" data-bk-aud="' + i + '" hidden></label>';
      } else if (b.type === 'video') {
        inner = (b.src ? '<video src="' + esc(b.src) + '" controls style="width:100%;max-height:200px;border-radius:12px" poster="' + esc(b.poster || '') + '"></video>' : '<p class="disc-hint">ویدیو نیست</p>') +
          '<label class="btn-ghost q-file">آپلود ویدیو<input type="file" accept="video/*" data-bk-vid="' + i + '" hidden></label>' +
          '<label class="btn-ghost q-file">پوستر<input type="file" accept="image/*" data-bk-poster="' + i + '" hidden></label>';
      }
      return '<div class="q-row" style="grid-template-columns:minmax(0,1fr) auto;align-items:start"><div class="q-fields"><small>' + (typeFa[b.type] || b.type) + '</small>' + inner + '</div>' +
        '<div class="act-group"><button type="button" class="act-btn" data-bk-up="' + i + '">↑</button>' +
        '<button type="button" class="act-btn" data-bk-dn="' + i + '">↓</button>' +
        '<button type="button" class="act-btn is-del" data-bk-rm="' + i + '">×</button></div></div>';
    }).join('') || '<p class="disc-hint">بلوکی نیست — از دکمه‌های زیر اضافه کنید</p>';

    el.stage.innerHTML = '<div class="up-page ce-wrap">' +
      '<div class="section-toolbar"><button type="button" class="btn-ghost" id="aeBack">بازگشت به لیست</button>' +
      '<button type="button" class="btn-primary" id="aeSave">ذخیره مقاله</button></div>' +
      acc('hero', 'عکس کارت و بنر', '<div class="ce-media-grid" style="grid-template-columns:1fr 1fr">' +
        '<div><p class="disc-hint">عکس کارت مقاله (لیست صفحه مقالات)</p>' +
        (A.cardImg ? '<img src="' + esc(A.cardImg) + '" alt="" style="width:100%;aspect-ratio:16/8.5;object-fit:cover;border-radius:14px">' : '<p class="disc-hint">عکس کارت نیست</p>') +
        '<label class="btn-ghost q-file" style="margin-top:8px">آپلود عکس کارت<input type="file" id="aeCard" accept="image/*" hidden></label></div>' +
        '<div><p class="disc-hint">بنر بالای صفحه مقاله' + (A.bannerCustom ? ' — فایل جدا' : ' — از عکس کارت') + '</p>' +
        ((A.banner || A.cardImg) ? '<img src="' + esc(A.banner || A.cardImg) + '" alt="" style="width:100%;max-height:220px;object-fit:cover;border-radius:14px">' : '<p class="disc-hint">بنر نیست</p>') +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">' +
        '<label class="btn-ghost q-file">آپلود بنر جدا<input type="file" id="aeHero" accept="image/*" hidden></label>' +
        (A.bannerCustom ? '<button type="button" class="btn-ghost" id="aeBanReset">حذف بنر جدا</button>' : '') +
        '</div></div></div>' +
        '<div class="field" style="margin-top:10px"><label>متن جایگزین</label><input class="form-control" id="aeAlt" value="' + esc(A.alt || '') + '"></div>') +
      acc('meta', 'عنوان و مشخصات', (function () {
        var topics = artTopicList();
        var birds = artBirdList();
        var picked = A.cats && A.cats.length ? A.cats : (A.cat ? [A.cat] : []);
        var tags = picked.map(function (c) {
          return '<span class="tag-chip" data-art-cat="' + esc(c) + '">' + esc(c) + ' <button type="button" data-cat-x="' + esc(c) + '">×</button></span>';
        }).join('') || '<span class="disc-hint">دسته‌ای انتخاب نشده</span>';
        var catOpts = topics.map(function (t) { return '<option value="' + esc(t) + '">' + esc(t) + '</option>'; }).join('');
        var birdOpts = birds.map(function (b) {
          return '<option value="' + esc(b.id) + '"' + (A.birdType === b.id ? ' selected' : '') + '>' + esc(b.label) + '</option>';
        }).join('');
        var bird = birds.filter(function (b) { return b.id === A.birdType; })[0] || birds[0] || { breeds: [] };
        var breedBoxes = (bird.breeds || []).filter(function (x) { return x !== 'همه نژادها'; }).map(function (br) {
          var on = (A.breeds || []).indexOf(br) !== -1 || A.breed === br;
          return '<label class="chk-pill"><input type="checkbox" data-art-breed value="' + esc(br) + '"' + (on ? ' checked' : '') + '> ' + esc(br) + '</label>';
        }).join('') || '<span class="disc-hint">نژادی برای این پرنده نیست</span>';
        return '<div class="field"><label>عنوان</label><input class="form-control" id="aeTitle" value="' + esc(A.title || '') + '"></div>' +
          '<div class="field"><label>اسلاگ آدرس</label><input class="form-control" id="aeSlug" dir="ltr" value="' + esc(A.slug || '') + '"></div>' +
          '<div class="field"><label>دسته‌بندی موضوعی (چندتایی)</label><div class="tag-row" id="aeCatTags">' + tags + '</div>' +
          '<div class="modal-grid-2"><select class="form-control" id="aeCatPick">' + catOpts + '</select>' +
          '<button type="button" class="btn-ghost" id="aeCatAddBtn">افزودن دسته</button></div>' +
          '<div class="modal-grid-2" style="margin-top:8px"><input class="form-control" id="aeCatNew" placeholder="دسته جدید…">' +
          '<button type="button" class="btn-ghost" id="aeCatNewBtn">افزودن</button></div></div>' +
          '<div class="field"><label>نوع پرنده</label><select class="form-control" id="aeBird">' + birdOpts + '</select></div>' +
          '<div class="field"><label>نژاد مرتبط (چندتایی)</label><div class="tag-row" id="aeBreedBox">' + breedBoxes + '</div>' +
          '<div class="modal-grid-2" style="margin-top:8px"><input class="form-control" id="aeBreedNew" placeholder="نژاد جدید…">' +
          '<button type="button" class="btn-ghost" id="aeBreedNewBtn">افزودن نژاد</button></div></div>' +
          '<div class="modal-grid-2"><div class="field"><label>تاریخ</label><input class="form-control" id="aeDate" value="' + esc(A.date || '') + '"></div>' +
          '<div class="field"><label>نویسنده</label><input class="form-control" id="aeAuthor" value="' + esc(A.author || '') + '"></div></div>' +
          '<div class="modal-grid-2"><div class="field"><label>بازدید</label><input class="form-control" id="aeViews" type="number" value="' + esc(String(A.views || 0)) + '"></div>' +
          '<div class="field"><label>زمان مطالعه</label><input class="form-control" id="aeRead" value="' + esc(A.read || '') + '"></div></div>';
      })()) +
      acc('content', 'محتوای مقاله', '<div class="q-list">' + blocksHtml + '</div>' +
        '<div class="ce-addrow">' +
        '<button type="button" class="btn-ghost" id="aeAddTxt">' + ICONS.plus + ' متن</button>' +
        '<button type="button" class="btn-ghost" id="aeAddImg">' + ICONS.plus + ' عکس</button>' +
        '<button type="button" class="btn-ghost" id="aeAddGal">' + ICONS.plus + ' گالری</button>' +
        '<button type="button" class="btn-ghost" id="aeAddAud">' + ICONS.plus + ' ویس</button>' +
        '<button type="button" class="btn-ghost" id="aeAddVid">' + ICONS.plus + ' ویدیو</button></div>') +
      '</div>';

    document.getElementById('aeBack').addEventListener('click', function () { harvest(); persistArticles(); state.artEditId = null; renderArticles(); });
    document.getElementById('aeSave').addEventListener('click', function () { harvest(); persistArticles(); showToast('مقاله ذخیره شد'); });
    document.getElementById('aeCatAddBtn') && document.getElementById('aeCatAddBtn').addEventListener('click', function () {
      harvest();
      var v = (document.getElementById('aeCatPick') || {}).value;
      if (v && (A.cats || []).indexOf(v) === -1) A.cats.push(v);
      keepY(); rerender();
    });
    document.getElementById('aeCatNewBtn') && document.getElementById('aeCatNewBtn').addEventListener('click', function () {
      harvest();
      var v = (document.getElementById('aeCatNew') || {}).value;
      v = (v || '').trim();
      if (!v) return;
      var topics = loadLearnPage().topics || [];
      if (topics.indexOf(v) === -1) {
        if (topics.indexOf('همه موضوعات') === -1) topics.unshift('همه موضوعات');
        topics.push(v);
        persistArtTax({ topics: topics });
      }
      A.cats = A.cats || [];
      if (A.cats.indexOf(v) === -1) A.cats.push(v);
      keepY(); rerender();
    });
    el.stage.querySelectorAll('[data-cat-x]').forEach(function (b) {
      b.addEventListener('click', function () {
        harvest();
        A.cats = (A.cats || []).filter(function (c) { return c !== b.getAttribute('data-cat-x'); });
        keepY(); rerender();
      });
    });
    document.getElementById('aeBird') && document.getElementById('aeBird').addEventListener('change', function () {
      harvest(); keepY(); rerender();
    });
    document.getElementById('aeBreedNewBtn') && document.getElementById('aeBreedNewBtn').addEventListener('click', function () {
      harvest();
      var v = ((document.getElementById('aeBreedNew') || {}).value || '').trim();
      if (!v) return;
      var birds = JSON.parse(JSON.stringify(artBirdList()));
      var bird = birds.filter(function (x) { return x.id === A.birdType; })[0];
      if (!bird) { bird = { id: A.birdType || ('b' + Date.now()), label: A.birdType, breeds: ['همه نژادها'] }; birds.push(bird); }
      if (bird.breeds.indexOf(v) === -1) bird.breeds.push(v);
      persistArtTax({ birds: birds });
      A.breeds = A.breeds || [];
      if (A.breeds.indexOf(v) === -1) A.breeds.push(v);
      keepY(); rerender();
    });
    el.stage.querySelectorAll('[data-ae-acc]').forEach(function (b) {
      b.addEventListener('click', function () {
        const k = b.getAttribute('data-ae-acc');
        state.accArt[k] = !state.accArt[k];
        const item = b.closest('.acc-item');
        if (item) item.classList.toggle('is-open', !!state.accArt[k]);
      });
    });
    document.getElementById('aeCard').addEventListener('change', function (e) {
      const f = e.target.files && e.target.files[0]; if (!f) return;
      harvest(); keepY(); readFileAsUrl(f, function (src) {
        A.cardImg = src; A.thumb = src;
        if (!A.bannerCustom) { A.banner = src; A.img = src; }
        rerender();
      });
    });
    document.getElementById('aeHero').addEventListener('change', function (e) {
      const f = e.target.files && e.target.files[0]; if (!f) return;
      harvest(); keepY(); readFileAsUrl(f, function (src) { A.banner = src; A.img = src; A.bannerCustom = true; rerender(); });
    });
    const aeBanReset = document.getElementById('aeBanReset');
    if (aeBanReset) aeBanReset.addEventListener('click', function () {
      harvest(); keepY();
      A.bannerCustom = false;
      A.banner = A.cardImg || '';
      A.img = A.banner;
      rerender();
    });
    function addBlk(blk) { harvest(); keepY(); A.blocks.push(blk); rerender(); }
    el.stage.querySelectorAll('[data-ab-lay]').forEach(function (sel) {
      sel.addEventListener('change', function () { harvest(); keepY(); rerender(); });
    });
    document.getElementById('aeAddTxt').addEventListener('click', function () { addBlk({ type: 'text', html: '<p></p>' }); });
    document.getElementById('aeAddImg').addEventListener('click', function () { addBlk({ type: 'image', items: [], layout: 'row' }); });
    document.getElementById('aeAddGal').addEventListener('click', function () { addBlk({ type: 'gallery', items: [] }); });
    document.getElementById('aeAddAud').addEventListener('click', function () { addBlk({ type: 'audio', src: '' }); });
    document.getElementById('aeAddVid').addEventListener('click', function () { addBlk({ type: 'video', src: '', poster: '' }); });
    el.stage.querySelectorAll('[data-bk-up]').forEach(function (b) {
      b.addEventListener('click', function () { harvest(); keepY(); swap(A.blocks, Number(b.dataset.bkUp), Number(b.dataset.bkUp) - 1); rerender(); });
    });
    el.stage.querySelectorAll('[data-bk-dn]').forEach(function (b) {
      b.addEventListener('click', function () { harvest(); keepY(); swap(A.blocks, Number(b.dataset.bkDn), Number(b.dataset.bkDn) + 1); rerender(); });
    });
    el.stage.querySelectorAll('[data-bk-rm]').forEach(function (b) {
      b.addEventListener('click', function () {
        harvest(); keepY();
        var idx = Number(b.dataset.bkRm);
        var saved = A.blocks.splice(idx, 1)[0];
        rerender();
        showToast('بخش حذف شد', {
          ms: 5000,
          undo: function () {
            A.blocks.splice(idx, 0, saved);
            renderArticleEditor(A.id);
          }
        });
      });
    });
    function fileOn(sel, fn) {
      el.stage.querySelectorAll(sel).forEach(function (inp) {
        inp.addEventListener('change', function () {
          const f = inp.files && inp.files[0]; if (!f) return;
          harvest(); keepY(); readFileAsUrl(f, fn.bind(null, inp));
        });
      });
    }
    el.stage.querySelectorAll('[data-bk-img]').forEach(function (inp) {
      inp.addEventListener('change', function () {
        const files = inp.files; if (!files || !files.length) return;
        harvest(); keepY();
        var blk = A.blocks[Number(inp.getAttribute('data-bk-img'))];
        blk.items = blk.items || [];
        var left = files.length;
        Array.prototype.forEach.call(files, function (f) {
          readFileAsUrl(f, function (src) {
            blk.items.push({ src: src, href: '' });
            if (--left === 0) rerender();
          });
        });
      });
    });
    fileOn('[data-bk-gal]', function (inp, src) {
      var b = A.blocks[Number(inp.getAttribute('data-bk-gal'))];
      b.items = b.items || []; b.items.push(src); rerender();
    });
    fileOn('[data-bk-aud]', function (inp, src) { A.blocks[Number(inp.getAttribute('data-bk-aud'))].src = src; rerender(); });
    fileOn('[data-bk-vid]', function (inp, src) { A.blocks[Number(inp.getAttribute('data-bk-vid'))].src = src; rerender(); });
    fileOn('[data-bk-poster]', function (inp, src) { A.blocks[Number(inp.getAttribute('data-bk-poster'))].poster = src; rerender(); });
    el.stage.querySelectorAll('[data-gi-rm]').forEach(function (b) {
      b.addEventListener('click', function () {
        harvest(); keepY();
        var p = b.getAttribute('data-gi-rm').split('-');
        var arr = A.blocks[Number(p[0])].items;
        var saved = arr.splice(Number(p[1]), 1)[0];
        var bi = Number(p[0]), ji = Number(p[1]);
        rerender();
        showToast('عکس حذف شد', {
          ms: 5000,
          undo: function () {
            A.blocks[bi].items.splice(ji, 0, saved);
            renderArticleEditor(A.id);
          }
        });
      });
    });
    el.stage.querySelectorAll('[data-pic-rm]').forEach(function (b) {
      b.addEventListener('click', function () {
        harvest(); keepY();
        var p = b.getAttribute('data-pic-rm').split('-');
        var arr = A.blocks[Number(p[0])].items;
        var saved = arr.splice(Number(p[1]), 1)[0];
        var bi = Number(p[0]), ji = Number(p[1]);
        rerender();
        showToast('عکس حذف شد', {
          ms: 5000,
          undo: function () {
            A.blocks[bi].items.splice(ji, 0, saved);
            renderArticleEditor(A.id);
          }
        });
      });
    });
    el.stage.querySelectorAll('[data-rich-wrap]').forEach(function (wrap) {
      const editor = wrap.querySelector('.ce-rich-editor');
      var savedRange = null;
      function remember() {
        const sel = window.getSelection && window.getSelection();
        if (sel && sel.rangeCount && editor.contains(sel.anchorNode)) savedRange = sel.getRangeAt(0).cloneRange();
      }
      function restore() {
        editor.focus();
        if (savedRange && window.getSelection) {
          const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(savedRange);
        }
      }
      editor.addEventListener('keyup', remember);
      editor.addEventListener('mouseup', remember);
      wrap.querySelectorAll('[data-rich-cmd]').forEach(function (btn) {
        btn.addEventListener('mousedown', function (e) { e.preventDefault(); });
        btn.addEventListener('click', function () {
          restore(); document.execCommand(btn.getAttribute('data-rich-cmd'), false, null); remember();
        });
      });
      const block = wrap.querySelector('[data-rich-block]');
      if (block) block.addEventListener('change', function () {
        restore(); document.execCommand('formatBlock', false, block.value); remember();
      });
      const quoteBtn = wrap.querySelector('[data-rich-quote]');
      if (quoteBtn) {
        quoteBtn.addEventListener('mousedown', function (e) { e.preventDefault(); });
        quoteBtn.addEventListener('click', function () {
          restore();
          const sel = window.getSelection && window.getSelection();
          const node = sel && sel.anchorNode ? (sel.anchorNode.nodeType === 3 ? sel.anchorNode.parentElement : sel.anchorNode) : null;
          const inQuote = node && node.closest && node.closest('blockquote') && editor.contains(node.closest('blockquote'));
          if (!editor.textContent.trim()) {
            editor.innerHTML = '<blockquote>نکته مهم را اینجا بنویسید…</blockquote>';
          } else {
            document.execCommand('formatBlock', false, inQuote ? 'p' : 'blockquote');
          }
          remember();
        });
      }
      const ptLabel = wrap.querySelector('[data-rich-ptval]');
      function nodePt(node) {
        if (!node) return 12;
        if (node.nodeType === 3) node = node.parentElement;
        if (!node || !node.closest) return 12;
        var px = parseFloat(window.getComputedStyle(node).fontSize) || 16;
        return Math.max(8, Math.round((px * 72) / 96));
      }
      function applyPt(delta) {
        restore();
        var cur = Number((ptLabel && ptLabel.dataset.pt) || nodePt(savedRange && savedRange.startContainer)) || 12;
        var next = Math.max(8, Math.min(72, cur + delta));
        if (next % 2) next += delta > 0 ? 1 : -1;
        document.execCommand('fontSize', false, '7');
        var made = [];
        Array.prototype.slice.call(editor.querySelectorAll('font[size="7"]')).forEach(function (el) {
          var span = document.createElement('span');
          span.style.fontSize = next + 'pt';
          while (el.firstChild) span.appendChild(el.firstChild);
          el.parentNode.replaceChild(span, el);
          made.push(span);
        });
        var sel = window.getSelection();
        if (made.length && sel) {
          var range = document.createRange();
          range.setStartBefore(made[0]);
          range.setEndAfter(made[made.length - 1]);
          sel.removeAllRanges(); sel.addRange(range);
          savedRange = range.cloneRange();
        }
        if (ptLabel) {
          ptLabel.dataset.pt = String(next);
          ptLabel.textContent = String(next).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }) + ' pt';
        }
      }
      wrap.querySelectorAll('[data-rich-pt]').forEach(function (btn) {
        btn.addEventListener('mousedown', function (e) { e.preventDefault(); });
        btn.addEventListener('click', function () { applyPt(Number(btn.getAttribute('data-rich-pt'))); });
      });
      const link = wrap.querySelector('[data-rich-link]');
      if (link) {
        link.addEventListener('mousedown', function (e) { e.preventDefault(); });
        link.addEventListener('click', function () {
          const url = prompt('آدرس لینک:', 'https://');
          if (!url) return;
          restore(); document.execCommand('createLink', false, url); remember();
        });
      }
    });
    (function initVoices() {
      var heights = [28, 52, 36, 70, 44, 88, 40, 62];
      el.stage.querySelectorAll('[data-vn-audio]').forEach(function (audio) {
        var uid = audio.getAttribute('data-vn-audio');
        var playBtn = el.stage.querySelector('[data-vn-play="' + uid + '"]');
        var wrapWave = el.stage.querySelector('[data-vn-wave="' + uid + '"]');
        var wave = el.stage.querySelector('[data-vn-bars="' + uid + '"]');
        var playedInner = el.stage.querySelector('[data-vn-played="' + uid + '"]');
        var time = el.stage.querySelector('[data-vn-time="' + uid + '"]');
        if (!playBtn || !wrapWave || !wave) return;
        function makeBars(target) {
          target.innerHTML = '';
          for (var n = 0; n < 40; n++) {
            var bar = document.createElement('i');
            bar.style.setProperty('--h', heights[n % heights.length] + '%');
            target.appendChild(bar);
          }
        }
        makeBars(wave);
        if (playedInner) makeBars(playedInner);
        playBtn.addEventListener('click', function () {
          if (audio.paused) { var p = audio.play(); if (p && p.catch) p.catch(function () {}); }
          else audio.pause();
        });
        audio.addEventListener('play', function () { playBtn.classList.add('is-playing'); });
        audio.addEventListener('pause', function () { playBtn.classList.remove('is-playing'); });
      });
    })();
  }

  // ==========================================
  // مسیریابی نماها
  // ==========================================
  function renderTrash() {
    el.title.textContent = 'سطل زباله';
    el.sub.textContent = 'موارد حذف‌شده اینجا می‌مانند تا بازیابی یا برای همیشه پاک شوند';
    const list = DB.trash || [];
    el.stage.innerHTML = `
      <div class="section-toolbar">
        <span class="count-badge">مجموع: ${toFaNum(list.length)} مورد</span>
        ${list.length ? '<button type="button" class="btn-ghost" id="trashEmpty">خالی کردن سطل</button>' : ''}
      </div>
      ${list.length ? `<div class="rank-list">${list.map((t, i) => `
        <div class="rank-item">
          <span class="rank-num">${toFaNum(i + 1)}</span>
          ${t.item && t.item.thumb ? `<img class="rank-thumb" src="${esc(t.item.thumb)}" alt="">` : ''}
          <div class="rank-info">
            <p class="rank-title">${esc((t.item && (t.item.title || t.item.name)) || 'بدون عنوان')}</p>
            <div class="rank-meta"><span>${kindFa(t.kind)}</span></div>
          </div>
          <div class="act-group">
            <button type="button" class="act-label-btn" data-tr-rest="${i}">بازیابی</button>
            <button type="button" class="act-btn is-del" data-tr-gone="${i}" title="حذف دائمی">${ICONS.trash}</button>
          </div>
        </div>
      `).join('')}</div>` : `<div class="placeholder-box"><div class="ph-ico">🌿</div><h2>سطل خالی است</h2><p>چیزی حذف نشده.</p></div>`}
    `;
    const emptyBtn = document.getElementById('trashEmpty');
    if (emptyBtn) emptyBtn.addEventListener('click', () => {
      DB.trash = [];
      persistTrash();
      showToast('سطل خالی شد');
      renderTrash();
    });
    el.stage.querySelectorAll('[data-tr-rest]').forEach((b) => {
      b.addEventListener('click', () => {
        const i = Number(b.dataset.trRest);
        const row = DB.trash[i];
        if (!row) return;
        if (row.kind === 'product') { DB.products.unshift(row.item); persistShop(); }
        else if (row.kind === 'course') DB.courses.unshift(row.item);
        else if (row.kind === 'article') DB.articles.unshift(row.item);
        DB.trash.splice(i, 1);
        persistTrash();
        showToast('بازیابی شد');
        renderTrash();
      });
    });
    el.stage.querySelectorAll('[data-tr-gone]').forEach((b) => {
      b.addEventListener('click', () => {
        const i = Number(b.dataset.trGone);
        DB.trash.splice(i, 1);
        persistTrash();
        showToast('برای همیشه حذف شد');
        renderTrash();
      });
    });
  }

  if (!state.acc) state.acc = { layout: true, hero: false, quick: false, deals: false, arts: false, courses: false, shop: false, about: false, reviews: false, faq: false };
  if (!state.sitePage) state.sitePage = '';

  const SITE_PAGES = [
    { id: 'landing', title: 'صفحه اصلی', file: 'index.html', desc: 'لندینگ: هیرو، دسترسی سریع، شگفت‌انگیز، دوره‌ها و…' },
    { id: 'courses', title: 'دوره‌ها', file: 'course.html', desc: 'آکادمی و فهرست دوره‌های تخصصی' },
    { id: 'shop', title: 'فروشگاه', file: 'shop.html', desc: 'کاتالوگ محصولات، فیلتر و جزئیات کالا' },
    { id: 'learn', title: 'آموزش رایگان', file: 'articles.html', desc: 'مقالات و آموزش‌های رایگان' },
    { id: 'minis', title: 'مینی‌دوره‌ها', file: 'articles.html?kind=mini', desc: 'فیلتر مینی‌دوره در آموزش رایگان' },
    { id: 'contact', title: 'تماس با ما', file: 'contact.html', desc: 'فرم تماس و راه‌های ارتباطی' },
    { id: 'about', title: 'درباره ما', file: 'about.html', desc: 'معرفی طوطی نی‌نی' },
    { id: 'account', title: 'صفحه کاربر', file: 'account.html', desc: 'پنل کاربری، کیف پول، سفارش‌ها و دوره‌ها' }
  ];

  function pageBackBar() {
    return `<div class="section-toolbar stock-toolbar">
      <button type="button" class="btn-ghost" id="sitePageBack">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><path d="M15 18l-6-6 6-6"/></svg>
        بازگشت به صفحات
      </button>
    </div>`;
  }
  function bindPageBack() {
    const b = document.getElementById('sitePageBack');
    if (b) b.addEventListener('click', () => { state.sitePage = ''; state.lastAcc = ''; renderSitePages(); });
  }

  function renderAboutPage() {
    el.title.textContent = 'مدیریت صفحه درباره ما';
    el.sub.textContent = 'ویرایش معرفی، مسیر کاری سال‌به‌سال و گالری تصاویر';
    let data = {
      kicker: 'آکادمی و مجموعه تخصصی طوطی نی نی',
      name: 'مهندس حسینی',
      role: 'کارشناس تکثیر، تغذیه و پرورش پرندگان زینتی',
      bio: 'بیش از یک دهه تجربه میدانی در جوجه‌کشی، تغذیه علمی و تربیت طوطی‌سانان؛ از سالن تکثیر استاندارد تا آموزش آنلاین و همراهی همیشگی کنار هنرجوها و پرنده‌دوستان.',
      avatar: 'assets/images/hosseini.jpg',
      badge: 'همراه تخصصی پرورش‌دهندگان از ۱۳۹۴ تا امروز',
      timeline: [
        { year: '۱۳۹۸', tag: 'نقطه شروع', title: 'شروع از سالن خانگی و ثبت داده‌های علمی', desc: 'آغاز کار با چند جفت قناری و عروس هلندی، ثبت دقیق تغذیه، جوجه‌آوری و بهداشت قفس به‌عنوان پایه تجربه عملی.', img: 'assets/images/gal-1.jpg' },
        { year: '۱۳۹۹', tag: 'دانش و پژوهش', title: 'تلفیق علوم دامی و تغذیه تخصصی', desc: 'تدوین فرمول‌های تغذیه متناسب با سن و نژاد طوطی‌سانان و کارآموزی در واحدهای حرفه‌ای تکثیر.', img: '' },
        { year: '۱۴۰۰', tag: 'توسعه سالن', title: 'راه‌اندازی سالن استاندارد با کنترل دما و رطوبت', desc: 'تجهیز سالن پرورش با سیستم تهویه، نورپردازی استاندارد و ثبت رکورد جوجه‌آوری پایدار برای قرقاول و طوطی‌سانان.', img: 'assets/images/gal-2.jpg' },
        { year: '۱۴۰۱', tag: 'آکادمی آنلاین', title: 'تأسیس آکادمی آموزشی طوطی نی نی', desc: 'انتشار اولین دوره‌های ویدیویی نگهداری و سخنگویی طوطی همراه با پشتیبانی مستقیم و پرسش‌وپاسخ هنرجوها.', img: '' },
        { year: '۱۴۰۲', tag: 'فروشگاه تخصصی', title: 'راه‌اندازی فروشگاه محصولات اصل و مکمل‌ها', desc: 'تأمین مستقیم پلت، دانه‌های تازه، ویتامین‌ها و اسباب‌بازی‌های ایمن با ضمانت سلامت و ارسال سریع.', img: 'assets/images/gal-3.jpg' },
        { year: '۱۴۰۳', tag: 'گسترش خدمات', title: 'بیش از ۴۸۰ هنرجو و مقالات رایگان هفتگی', desc: 'انتشار ده‌ها مقاله کاربردی رایگان و راه‌اندازی مشاوره تخصصی برای راه‌اندازی سالن‌های پرورش خانگی.', img: 'assets/images/gal-4.jpg' },
        { year: '۱۴۰۴ - ۱۴۰۵', tag: 'چشم‌انداز جدید', title: 'پلتفرم یکپارچه آموزش، فروشگاه و پشتیبانی آنلاین', desc: 'ارتقای کامل پنل کاربری، کیف پول هوشمند، دوره‌های پیشرفته و پشتیبانی لحظه‌ای برای تمام دوستداران پرندگان.', img: 'assets/images/gal-5.jpg' }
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
    try {
      const raw = JSON.parse(localStorage.getItem('tooti-about-data') || 'null');
      if (raw && typeof raw === 'object') data = Object.assign(data, raw);
    } catch (e) {}
    if (!Array.isArray(data.timeline)) data.timeline = [];
    if (!Array.isArray(data.gallery)) data.gallery = [];

    const saveAbout = function () {
      try { localStorage.setItem('tooti-about-data', JSON.stringify(data)); } catch (e) {}
    };
    const harvestAbout = function () {
      const g = function (id) { const x = document.getElementById(id); return x ? x.value.trim() : ''; };
      data.kicker = g('abEdKicker') || data.kicker;
      data.name = g('abEdName') || data.name;
      data.role = g('abEdRole') || data.role;
      data.bio = g('abEdBio') || data.bio;
      data.badge = g('abEdBadge') || data.badge;
      data.avatar = g('abEdAvatar') || data.avatar;
      const tl = [];
      el.stage.querySelectorAll('[data-ab-tl]').forEach(function (row) {
        const idx = row.getAttribute('data-ab-tl');
        const gv = function (cls) { const inp = row.querySelector('[' + cls + ']'); return inp ? inp.value.trim() : ''; };
        tl.push({
          year: gv('data-tl-year'),
          tag: gv('data-tl-tag'),
          title: gv('data-tl-title'),
          desc: gv('data-tl-desc'),
          img: gv('data-tl-img')
        });
      });
      if (tl.length || el.stage.querySelector('#abTlWrap')) data.timeline = tl;
      const gal = [];
      el.stage.querySelectorAll('[data-ab-gal]').forEach(function (row, idx) {
        const gv = function (cls) { const inp = row.querySelector('[' + cls + ']'); return inp ? inp.value.trim() : ''; };
        const src = gv('data-gal-src');
        if (src) gal.push({ id: 'g' + idx, src: src, title: gv('data-gal-title'), cat: gv('data-gal-cat') || 'مجموعه و سالن' });
      });
      if (gal.length || el.stage.querySelector('#abGalWrap')) data.gallery = gal;
    };

    let customCfg = { enabled: false, html: '', fileName: '' };
    try {
      const rawC = JSON.parse(localStorage.getItem('tooti-about-custom') || 'null');
      if (rawC && typeof rawC === 'object') customCfg = Object.assign(customCfg, rawC);
    } catch (e) {}

    el.stage.innerHTML =
      '<div class="up-page" style="max-width:880px">' +
        '<div class="section-toolbar" style="margin-bottom:14px">' +
          '<button type="button" class="btn-ghost" id="sitePageBack">← بازگشت به صفحات سایت</button>' +
          '<button type="button" class="btn-primary" id="abSaveAll">ذخیره تغییرات درباره ما</button>' +
        '</div>' +
        '<div class="up-card" style="margin-bottom:16px;border:1.5px solid var(--green-600)">' +
          '<h3 style="margin:0 0 6px">آپلود فایل HTML اختصاصی برای صفحه درباره ما</h3>' +
          '<p class="disc-hint" style="margin:0 0 12px">هر زمان فایل HTML دلخواه خودتان را ساختید، اینجا آپلود یا پیست کنید تا در صفحه «درباره ما» نمایش داده شود.</p>' +
          '<label style="display:flex;align-items:center;gap:8px;margin-bottom:12px;cursor:pointer;font-weight:700">' +
            '<input type="checkbox" id="abCustomEn"' + (customCfg.enabled ? ' checked' : '') + '>' +
            '<span>نمایش HTML اختصاصی آپلودشده در صفحه درباره ما</span>' +
          '</label>' +
          '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:10px">' +
            '<input type="file" id="abCustomFile" accept=".html,.htm,text/html">' +
            (customCfg.fileName ? '<span class="up-pill" dir="ltr">' + esc(customCfg.fileName) + '</span>' : '') +
          '</div>' +
          '<div class="field"><label>کد HTML اختصاصی</label>' +
            '<textarea class="form-control" id="abCustomHtml" rows="6" dir="ltr" placeholder="<!DOCTYPE html>... یا کد HTML خودتان را اینجا پیست کنید">' + esc(customCfg.html || '') + '</textarea>' +
          '</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
            '<button type="button" class="btn-primary" id="abSaveCustom">ذخیره و فعال‌سازی HTML اختصاصی</button>' +
            '<button type="button" class="btn-ghost" id="abClearCustom" style="color:#c1121f">حذف HTML اختصاصی</button>' +
          '</div>' +
        '</div>' +
        '<div class="up-card" style="margin-bottom:16px">' +
          '<h3 style="margin:0 0 12px">بخش معرفی (هیرو)</h3>' +
          '<div class="modal-grid-2">' +
            '<div class="field"><label>نام</label><input class="form-control" id="abEdName" value="' + esc(data.name) + '"></div>' +
            '<div class="field"><label>عنوان نقش</label><input class="form-control" id="abEdRole" value="' + esc(data.role) + '"></div>' +
          '</div>' +
          '<div class="modal-grid-2">' +
            '<div class="field"><label>برچسب بالا</label><input class="form-control" id="abEdKicker" value="' + esc(data.kicker) + '"></div>' +
            '<div class="field"><label>نوشته روی تصویر</label><input class="form-control" id="abEdBadge" value="' + esc(data.badge) + '"></div>' +
          '</div>' +
          '<div class="field"><label>معرفی کوتاه</label><textarea class="form-control" rows="2" id="abEdBio">' + esc(data.bio) + '</textarea></div>' +
          '<div class="field"><label>آدرس تصویر اصلی</label><div style="display:flex;gap:8px;align-items:center">' +
            '<input class="form-control" id="abEdAvatar" dir="ltr" value="' + esc(data.avatar) + '">' +
            '<input type="file" id="abEdAvatarFile" accept="image/*" style="max-width:190px">' +
          '</div></div>' +
        '</div>' +
        '<div class="up-card" style="margin-bottom:16px">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">' +
            '<h3 style="margin:0">مسیر کاری سال‌به‌سال</h3>' +
            '<button type="button" class="btn-ghost" id="abAddTl">+ افزودن سال جدید</button>' +
          '</div>' +
          '<div id="abTlWrap">' + data.timeline.map(function (it, idx) {
            return '<div class="up-card" style="padding:12px;margin-bottom:10px;background:var(--bg)" data-ab-tl="' + idx + '">' +
              '<div class="modal-grid-2" style="margin-bottom:8px">' +
                '<input class="form-control" data-tl-year value="' + esc(it.year || '') + '" placeholder="سال (مثلاً ۱۴۰۵)">' +
                '<input class="form-control" data-tl-tag value="' + esc(it.tag || '') + '" placeholder="برچسب (مثلاً توسعه)">' +
              '</div>' +
              '<input class="form-control" data-tl-title value="' + esc(it.title || '') + '" placeholder="عنوان این سال" style="margin-bottom:8px">' +
              '<textarea class="form-control" rows="2" data-tl-desc placeholder="توضیحات..." style="margin-bottom:8px">' + esc(it.desc || '') + '</textarea>' +
              '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">' +
                '<input class="form-control" data-tl-img dir="ltr" value="' + esc(it.img || '') + '" placeholder="آدرس تصویر (اختیاری)" style="flex:1">' +
                '<button type="button" class="btn-ghost" data-tl-del="' + idx + '" style="color:#c1121f">حذف</button>' +
              '</div>' +
            '</div>';
          }).join('') + '</div>' +
        '</div>' +
        '<div class="up-card">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">' +
            '<h3 style="margin:0">گالری تصاویر</h3>' +
            '<button type="button" class="btn-ghost" id="abAddGal">+ افزودن عکس به گالری</button>' +
          '</div>' +
          '<div id="abGalWrap">' + data.gallery.map(function (g, idx) {
            return '<div class="up-card" style="padding:12px;margin-bottom:10px;background:var(--bg)" data-ab-gal="' + idx + '">' +
              '<div class="modal-grid-2" style="margin-bottom:8px">' +
                '<input class="form-control" data-gal-title value="' + esc(g.title || '') + '" placeholder="عنوان تصویر">' +
                '<input class="form-control" data-gal-cat value="' + esc(g.cat || '') + '" placeholder="دسته‌بندی (مثلاً پرندگان)">' +
              '</div>' +
              '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">' +
                '<input class="form-control" data-gal-src dir="ltr" value="' + esc(g.src || '') + '" placeholder="آدرس تصویر" style="flex:1">' +
                '<input type="file" data-gal-file="' + idx + '" accept="image/*" style="max-width:190px">' +
                '<button type="button" class="btn-ghost" data-gal-del="' + idx + '" style="color:#c1121f">حذف</button>' +
              '</div>' +
            '</div>';
          }).join('') + '</div>' +
        '</div>' +
      '</div>';

    bindPageBack();
    const customFileInp = document.getElementById('abCustomFile');
    if (customFileInp) {
      customFileInp.addEventListener('change', function (e) {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        const reader = new FileReader();
        reader.onload = function () {
          const ta = document.getElementById('abCustomHtml');
          const en = document.getElementById('abCustomEn');
          if (ta) ta.value = String(reader.result || '');
          if (en) en.checked = true;
          customCfg.fileName = f.name;
          showToast('فایل ' + f.name + ' بارگذاری شد؛ برای اعمال دکمه ذخیره را بزنید');
        };
        reader.readAsText(f, 'UTF-8');
      });
    }
    const saveCustomBtn = document.getElementById('abSaveCustom');
    if (saveCustomBtn) {
      saveCustomBtn.addEventListener('click', function () {
        const html = (document.getElementById('abCustomHtml') && document.getElementById('abCustomHtml').value) || '';
        const en = !!(document.getElementById('abCustomEn') && document.getElementById('abCustomEn').checked);
        customCfg = { enabled: en && !!html.trim(), html: html, fileName: customCfg.fileName || '' };
        try { localStorage.setItem('tooti-about-custom', JSON.stringify(customCfg)); } catch (e) {}
        showToast(customCfg.enabled ? 'HTML اختصاصی صفحه درباره ما فعال شد' : 'ذخیره شد');
      });
    }
    const clearCustomBtn = document.getElementById('abClearCustom');
    if (clearCustomBtn) {
      clearCustomBtn.addEventListener('click', function () {
        customCfg = { enabled: false, html: '', fileName: '' };
        try { localStorage.removeItem('tooti-about-custom'); } catch (e) {}
        showToast('HTML اختصاصی حذف شد');
        renderAboutPage();
      });
    }
    document.getElementById('abEdAvatarFile').addEventListener('change', function (e) {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      readFileAsUrl(f, function (src) { document.getElementById('abEdAvatar').value = src; });
    });
    el.stage.querySelectorAll('[data-gal-file]').forEach(function (inp) {
      inp.addEventListener('change', function (e) {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        const row = inp.closest('[data-ab-gal]');
        readFileAsUrl(f, function (src) {
          const sInp = row && row.querySelector('[data-gal-src]');
          if (sInp) sInp.value = src;
        });
      });
    });
    document.getElementById('abAddTl').addEventListener('click', function () {
      harvestAbout();
      data.timeline.push({ year: '۱۴۰۵', tag: 'رویداد جدید', title: 'عنوان جدید', desc: '', img: '' });
      saveAbout();
      renderAboutPage();
    });
    document.getElementById('abAddGal').addEventListener('click', function () {
      harvestAbout();
      data.gallery.push({ id: 'g' + Date.now(), src: 'assets/images/gal-1.jpg', title: 'تصویر جدید', cat: 'مجموعه و سالن' });
      saveAbout();
      renderAboutPage();
    });
    el.stage.querySelectorAll('[data-tl-del]').forEach(function (b) {
      b.addEventListener('click', function () {
        harvestAbout();
        data.timeline.splice(Number(b.getAttribute('data-tl-del')), 1);
        saveAbout();
        renderAboutPage();
      });
    });
    el.stage.querySelectorAll('[data-gal-del]').forEach(function (b) {
      b.addEventListener('click', function () {
        harvestAbout();
        data.gallery.splice(Number(b.getAttribute('data-gal-del')), 1);
        saveAbout();
        renderAboutPage();
      });
    });
    document.getElementById('abSaveAll').addEventListener('click', function () {
      harvestAbout();
      saveAbout();
      showToast('تغییرات صفحه درباره ما ذخیره شد');
    });
  }

  function renderSitePages() {
    if (state.sitePage === 'landing') return renderLanding();
    if (state.sitePage === 'courses') return renderCoursePage('course');
    if (state.sitePage === 'minis') return renderCoursePage('mini');
    if (state.sitePage === 'shop') return renderShopPage();
    if (state.sitePage === 'learn') return renderLearnPage();
    if (state.sitePage === 'contact') return renderContactPage();
    if (state.sitePage === 'account') return renderAccountPage();
    if (state.sitePage === 'about') return renderAboutPage();
    if (state.sitePage) return renderOtherSitePage(state.sitePage);
    el.title.textContent = 'مدیریت صفحات سایت';
    el.sub.textContent = 'صفحه‌ای از منوی سایت را انتخاب کنید';
    el.stage.innerHTML = `<div class="page-pick-grid">${SITE_PAGES.map((p) => `
      <button type="button" class="page-pick-card" data-site-page="${p.id}">
        <strong>${p.title}</strong>
        <span>${p.file}</span>
        <p>${p.desc}</p>
      </button>`).join('')}</div>`;
    el.stage.querySelectorAll('[data-site-page]').forEach((b) => {
      b.addEventListener('click', () => {
        state.sitePage = b.getAttribute('data-site-page');
        renderSitePages();
      });
    });
  }

  function pageAccShell(openMap, togAttr) {
    const chev = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>';
    return function (id, title, body) {
      return '<div class="acc-item ' + (openMap[id] ? 'is-open' : '') + '"><div class="acc-head-row">' +
        '<button type="button" class="btn-primary acc-save" data-acc-save="' + id + '">ذخیره</button>' +
        '<button type="button" class="acc-head" data-acc-tog="' + id + '"><span>' + title + '</span>' + chev + '</button></div>' +
        '<div class="acc-body">' + body + '</div></div>';
    };
  }
  function bindAccToggles(mapKey) {
    el.stage.querySelectorAll('[data-acc-tog]').forEach(function (b) {
      b.addEventListener('click', function () {
        const id = b.getAttribute('data-acc-tog');
        state[mapKey][id] = !state[mapKey][id];
        const item = b.closest('.acc-item');
        if (item) item.classList.toggle('is-open', !!state[mapKey][id]);
      });
    });
  }
  function swapArr(arr, i, j) {
    if (i < 0 || j < 0 || i >= arr.length || j >= arr.length) return;
    const t = arr[i]; arr[i] = arr[j]; arr[j] = t;
  }

  function renderCoursePage(kind) {
    const isMini = kind === 'mini';
    const loadP = isMini ? loadMiniPage : loadCoursePage;
    const saveP = isMini ? saveMiniPage : saveCoursePage;
    const draftK = isMini ? 'miniDraft' : 'courseDraft';
    const accK = isMini ? 'accMini' : 'accCourse';
    el.title.textContent = isMini ? 'تنظیمات مینی‌دوره‌ها' : 'تنظیمات صفحه دوره‌ها';
    el.sub.textContent = 'هیرو، اسلاید و دسته‌بندی — ذخیره هر بخش جدا';
    if (!state[draftK]) state[draftK] = loadP();
    const P = state[draftK];
    if (!state[accK]) state[accK] = { chHero: true, chSlides: false, chCats: false };
    const acc = pageAccShell(state[accK]);
    function persist(key) {
      const stored = loadP();
      if (key === 'chHero') stored.hero = JSON.parse(JSON.stringify(P.hero));
      if (key === 'chSlides') stored.slides = JSON.parse(JSON.stringify(P.slides));
      if (key === 'chCats') stored.categories = JSON.parse(JSON.stringify(P.categories));
      if (!saveP(stored)) { showToast('ذخیره نشد'); return; }
      showToast(isMini ? 'ذخیره شد — روی مینی‌دوره‌ها اعمال می‌شود' : 'ذخیره شد — روی صفحه دوره‌ها اعمال می‌شود');
    }
    function harvestHero() {
      const g = function (i) { return document.getElementById(i); };
      if (g('chKick')) P.hero.kicker = g('chKick').value;
      if (g('chTitle')) P.hero.title = g('chTitle').value;
      if (g('chAccent')) P.hero.accent = g('chAccent').value;
      if (g('chDesc')) P.hero.desc = g('chDesc').value;
      if (g('chPh')) P.hero.searchPh = g('chPh').value;
      (P.hero.stats || []).forEach(function (s, i) {
        const v = el.stage.querySelector('[data-st-v="' + i + '"]');
        const l = el.stage.querySelector('[data-st-l="' + i + '"]');
        if (v) s.value = v.value;
        if (l) s.label = l.value;
      });
    }
    function harvestSlides() {
      (P.slides || []).forEach(function (s, i) {
        const t = el.stage.querySelector('[data-sl-t="' + i + '"]');
        const sub = el.stage.querySelector('[data-sl-s="' + i + '"]');
        const p = el.stage.querySelector('[data-sl-p="' + i + '"]');
        const b = el.stage.querySelector('[data-sl-b="' + i + '"]');
        if (t) s.title = t.value;
        if (sub) s.sub = sub.value;
        if (p) s.price = Number(p.value) || 0;
        if (b) s.badge = b.value;
      });
    }
    function harvestCats() {
      (P.categories || []).forEach(function (c, i) {
        const inp = el.stage.querySelector('[data-cc-lab="' + i + '"]');
        if (inp) c.label = inp.value.trim() || c.label;
      });
    }
    const statRows = (P.hero.stats || []).map(function (s, i) {
      return '<div class="modal-grid-2"><input class="form-control" data-st-v="' + i + '" value="' + esc(s.value || '') + '">' +
        '<input class="form-control" data-st-l="' + i + '" value="' + esc(s.label || '') + '"></div>';
    }).join('');
    const slideRows = (P.slides || []).map(function (s, i) {
      return '<div class="q-row"><img src="' + esc(s.img || '') + '" alt=""><div class="q-fields">' +
        '<input class="form-control" data-sl-t="' + i + '" value="' + esc(s.title || '') + '" placeholder="تیتر">' +
        '<input class="form-control" data-sl-s="' + i + '" value="' + esc(s.sub || '') + '" placeholder="زیرعنوان">' +
        '<input class="form-control" data-sl-b="' + i + '" value="' + esc(s.badge || '') + '" placeholder="بج">' +
        '<input class="form-control" data-sl-p="' + i + '" type="number" value="' + esc(String(s.price || 0)) + '">' +
        '<label class="btn-ghost q-file">عکس<input type="file" accept="image/*" data-sl-img="' + i + '" hidden></label></div>' +
        '<div class="act-group"><button type="button" class="act-btn" data-sl-up="' + i + '">↑</button>' +
        '<button type="button" class="act-btn" data-sl-dn="' + i + '">↓</button>' +
        '<button type="button" class="act-btn is-del" data-sl-rm="' + i + '">×</button></div></div>';
    }).join('');
    const catRows = (P.categories || []).map(function (c, i) {
      const icoPrev = c.icon
        ? '<img src="' + esc(c.icon) + '" alt="" style="width:26px;height:26px;object-fit:contain;border-radius:6px">'
        : '<span style="font-size:11px;color:var(--text-muted)">پیش‌فرض</span>';
      return '<div class="q-row" style="grid-template-columns:40px minmax(0,1fr) auto">' +
        '<div style="width:38px;height:38px;border-radius:10px;background:#e8f4ee;display:grid;place-items:center">' + icoPrev + '</div>' +
        '<div style="display:flex;align-items:center;gap:8px;min-width:0">' +
          '<input class="form-control" data-cc-lab="' + i + '" value="' + esc(c.label) + '">' +
          '<label class="btn-ghost q-file" style="flex-shrink:0;margin:0">آیکون<input type="file" accept=".svg,.png,.webp,.jpg,image/*" data-cc-ico="' + i + '" hidden></label>' +
          (c.icon ? '<button type="button" class="act-btn is-del" title="حذف آیکون" data-cc-ico-rm="' + i + '">×</button>' : '') +
        '</div>' +
        '<div class="act-group"><button type="button" class="act-btn" data-cc-up="' + i + '">↑</button>' +
        '<button type="button" class="act-btn" data-cc-dn="' + i + '">↓</button>' +
        '<button type="button" class="act-btn is-del" data-cc-rm="' + i + '"' + (c.id === 'all' ? ' disabled' : '') + '>×</button></div></div>';
    }).join('');
    el.stage.innerHTML = pageBackBar() +
      acc('chHero', 'هیرو', '<div class="field"><label>خط کوچک</label><input class="form-control" id="chKick" value="' + esc(P.hero.kicker || '') + '"></div>' +
        '<div class="field"><label>تیتر</label><input class="form-control" id="chTitle" value="' + esc(P.hero.title || '') + '"></div>' +
        '<div class="field"><label>کلمه رنگی</label><input class="form-control" id="chAccent" value="' + esc(P.hero.accent || '') + '"></div>' +
        '<div class="field"><label>توضیح</label><textarea class="form-control" id="chDesc" rows="2">' + esc(P.hero.desc || '') + '</textarea></div>' +
        '<div class="field"><label>متن جستجو</label><input class="form-control" id="chPh" value="' + esc(P.hero.searchPh || '') + '"></div>' +
        '<h3 class="ld-h">آمار</h3>' + statRows) +
      acc('chSlides', 'اسلایدر بنر', '<div class="q-list">' + slideRows + '</div>' +
        '<label class="btn-ghost q-file" style="margin-top:8px">' + ICONS.plus + ' اسلاید<input type="file" id="chAddSl" accept="image/*" hidden></label>') +
      acc('chCats', 'دسته‌بندی', '<div class="q-list">' + catRows + '</div>' +
        '<button type="button" class="btn-ghost" id="chAddCat" style="margin-top:8px">' + ICONS.plus + ' افزودن دسته</button>');
    bindPageBack();
    bindAccToggles(accK);
    el.stage.querySelectorAll('[data-acc-save]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        const id = b.getAttribute('data-acc-save');
        if (id === 'chHero') harvestHero();
        if (id === 'chSlides') harvestSlides();
        if (id === 'chCats') harvestCats();
        persist(id);
      });
    });
    function rerender(keep) { state[accK][keep] = true; renderCoursePage(kind); }
    el.stage.querySelectorAll('[data-sl-img]').forEach(function (inp) {
      inp.addEventListener('change', function () {
        const f = inp.files && inp.files[0]; if (!f) return;
        harvestSlides(); readFileAsUrl(f, function (src) { P.slides[Number(inp.getAttribute('data-sl-img'))].img = src; rerender('chSlides'); });
      });
    });
    el.stage.querySelectorAll('[data-sl-up]').forEach(function (b) {
      b.addEventListener('click', function () { harvestSlides(); swapArr(P.slides, Number(b.dataset.slUp), Number(b.dataset.slUp) - 1); rerender('chSlides'); });
    });
    el.stage.querySelectorAll('[data-sl-dn]').forEach(function (b) {
      b.addEventListener('click', function () { harvestSlides(); swapArr(P.slides, Number(b.dataset.slDn), Number(b.dataset.slDn) + 1); rerender('chSlides'); });
    });
    el.stage.querySelectorAll('[data-sl-rm]').forEach(function (b) {
      b.addEventListener('click', function () { harvestSlides(); P.slides.splice(Number(b.dataset.slRm), 1); rerender('chSlides'); });
    });
    document.getElementById('chAddSl') && document.getElementById('chAddSl').addEventListener('change', function (e) {
      const f = e.target.files && e.target.files[0]; if (!f) return;
      harvestSlides(); readFileAsUrl(f, function (src) { P.slides.push({ id: 'sl' + Date.now(), title: 'اسلاید', sub: '', price: 0, badge: '', img: src }); rerender('chSlides'); });
    });
    el.stage.querySelectorAll('[data-cc-up]').forEach(function (b) {
      b.addEventListener('click', function () { harvestCats(); swapArr(P.categories, Number(b.dataset.ccUp), Number(b.dataset.ccUp) - 1); rerender('chCats'); });
    });
    el.stage.querySelectorAll('[data-cc-dn]').forEach(function (b) {
      b.addEventListener('click', function () { harvestCats(); swapArr(P.categories, Number(b.dataset.ccDn), Number(b.dataset.ccDn) + 1); rerender('chCats'); });
    });
    el.stage.querySelectorAll('[data-cc-ico]').forEach(function (inp) {
      inp.addEventListener('change', function () {
        const f = inp.files && inp.files[0]; if (!f) return;
        harvestCats();
        readFileAsUrl(f, function (src) { P.categories[Number(inp.getAttribute('data-cc-ico'))].icon = src; rerender('chCats'); });
      });
    });
    el.stage.querySelectorAll('[data-cc-ico-rm]').forEach(function (b) {
      b.addEventListener('click', function () {
        harvestCats();
        delete P.categories[Number(b.getAttribute('data-cc-ico-rm'))].icon;
        rerender('chCats');
      });
    });
    el.stage.querySelectorAll('[data-cc-rm]').forEach(function (b) {
      b.addEventListener('click', function () { harvestCats(); P.categories.splice(Number(b.dataset.ccRm), 1); rerender('chCats'); });
    });
    document.getElementById('chAddCat') && document.getElementById('chAddCat').addEventListener('click', function () {
      harvestCats(); P.categories.push({ id: 'c' + Date.now(), label: 'دسته جدید' }); rerender('chCats');
    });
  }

  function renderShopPage() {
    el.title.textContent = 'تنظیمات فروشگاه';
    el.sub.textContent = 'اسلایدر و دسته‌بندی — ذخیره هر بخش جدا';
    if (!state.shopDraft) state.shopDraft = loadShopPage();
    const P = state.shopDraft;
    if (!state.accShop) state.accShop = { shSlides: true, shCats: false };
    const acc = pageAccShell(state.accShop);
    function persist(key) {
      const stored = loadShopPage();
      if (key === 'shSlides') {
        stored.slides = JSON.parse(JSON.stringify(P.slides));
        stored.dropShadow = P.dropShadow; stored.dropColor = P.dropColor; stored.dropAlpha = P.dropAlpha;
      }
      if (key === 'shCats') stored.categories = JSON.parse(JSON.stringify(P.categories));
      if (!saveShopPage(stored)) { showToast('ذخیره نشد'); return; }
      showToast('ذخیره شد — روی فروشگاه اعمال می‌شود');
    }
    function harvestSlides() {
      (P.slides || []).forEach(function (s, i) {
        ['badge', 'title', 'text', 'btn', 'href'].forEach(function (k) {
          const n = el.stage.querySelector('[data-ss-' + k + '="' + i + '"]');
          if (n) s[k] = n.value;
        });
      });
      const sh = document.getElementById('shDrop');
      if (sh) P.dropShadow = sh.checked;
    }
    function harvestCats() {
      (P.categories || []).forEach(function (c, i) {
        const n = el.stage.querySelector('[data-sc-lab="' + i + '"]');
        if (n) c.label = n.value.trim() || c.label;
      });
    }
    const slideRows = (P.slides || []).map(function (s, i) {
      return '<div class="q-row"><img src="' + esc(s.img || '') + '" alt=""><div class="q-fields">' +
        '<input class="form-control" data-ss-badge="' + i + '" value="' + esc(s.badge || '') + '" placeholder="بج">' +
        '<input class="form-control" data-ss-title="' + i + '" value="' + esc(s.title || '') + '" placeholder="تیتر">' +
        '<textarea class="form-control" data-ss-text="' + i + '" rows="2">' + esc(s.text || '') + '</textarea>' +
        '<input class="form-control" data-ss-btn="' + i + '" value="' + esc(s.btn || '') + '">' +
        '<input class="form-control" data-ss-href="' + i + '" value="' + esc(s.href || '') + '">' +
        '<label class="btn-ghost q-file">عکس<input type="file" accept="image/*" data-ss-img="' + i + '" hidden></label></div>' +
        '<div class="act-group"><button type="button" class="act-btn" data-ss-up="' + i + '">↑</button>' +
        '<button type="button" class="act-btn" data-ss-dn="' + i + '">↓</button>' +
        '<button type="button" class="act-btn is-del" data-ss-rm="' + i + '">×</button></div></div>';
    }).join('');
    const catRows = (P.categories || []).map(function (c, i) {
      const icoPrev = c.icon
        ? '<img src="' + esc(c.icon) + '" alt="" style="width:26px;height:26px;object-fit:contain;border-radius:6px">'
        : '<span style="font-size:11px;color:var(--text-muted)">پیش‌فرض</span>';
      return '<div class="q-row" style="grid-template-columns:40px minmax(0,1fr) auto">' +
        '<div style="width:38px;height:38px;border-radius:10px;background:#e8f4ee;display:grid;place-items:center">' + icoPrev + '</div>' +
        '<div style="display:flex;align-items:center;gap:8px;min-width:0">' +
          '<input class="form-control" data-sc-lab="' + i + '" value="' + esc(c.label) + '">' +
          '<label class="btn-ghost q-file" style="flex-shrink:0;margin:0">آیکون<input type="file" accept=".svg,.png,.webp,.jpg,image/*" data-sc-ico="' + i + '" hidden></label>' +
          (c.icon ? '<button type="button" class="act-btn is-del" title="حذف آیکون" data-sc-ico-rm="' + i + '">×</button>' : '') +
        '</div>' +
        '<div class="act-group"><button type="button" class="act-btn" data-sc-up="' + i + '">↑</button>' +
        '<button type="button" class="act-btn" data-sc-dn="' + i + '">↓</button>' +
        '<button type="button" class="act-btn is-del" data-sc-rm="' + i + '"' + (c.id === 'all' ? ' disabled' : '') + '>×</button></div></div>';
    }).join('');
    el.stage.innerHTML = pageBackBar() +
      acc('shSlides', 'اسلایدر', '<div class="q-list">' + slideRows + '</div>' +
        '<label class="bulk-all" style="margin:10px 0"><input type="checkbox" id="shDrop"' + (P.dropShadow ? ' checked' : '') + '> سایه زیر اسلاید</label>' +
        '<label class="btn-ghost q-file">' + ICONS.plus + ' اسلاید<input type="file" id="shAddSl" accept="image/*" hidden></label>') +
      acc('shCats', 'دسته‌بندی‌ها', '<div class="q-list">' + catRows + '</div>' +
        '<button type="button" class="btn-ghost" id="shAddCat" style="margin-top:8px">' + ICONS.plus + ' افزودن دسته</button>');
    bindPageBack();
    bindAccToggles('accShop');
    el.stage.querySelectorAll('[data-acc-save]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        const id = b.getAttribute('data-acc-save');
        if (id === 'shSlides') harvestSlides();
        if (id === 'shCats') harvestCats();
        persist(id);
      });
    });
    function rerender(keep) { state.accShop[keep] = true; renderShopPage(); }
    el.stage.querySelectorAll('[data-ss-img]').forEach(function (inp) {
      inp.addEventListener('change', function () {
        const f = inp.files && inp.files[0]; if (!f) return;
        harvestSlides(); readFileAsUrl(f, function (src) { P.slides[Number(inp.getAttribute('data-ss-img'))].img = src; rerender('shSlides'); });
      });
    });
    el.stage.querySelectorAll('[data-ss-up]').forEach(function (b) {
      b.addEventListener('click', function () { harvestSlides(); swapArr(P.slides, Number(b.dataset.ssUp), Number(b.dataset.ssUp) - 1); rerender('shSlides'); });
    });
    el.stage.querySelectorAll('[data-ss-dn]').forEach(function (b) {
      b.addEventListener('click', function () { harvestSlides(); swapArr(P.slides, Number(b.dataset.ssDn), Number(b.dataset.ssDn) + 1); rerender('shSlides'); });
    });
    el.stage.querySelectorAll('[data-ss-rm]').forEach(function (b) {
      b.addEventListener('click', function () { harvestSlides(); P.slides.splice(Number(b.dataset.ssRm), 1); rerender('shSlides'); });
    });
    document.getElementById('shAddSl') && document.getElementById('shAddSl').addEventListener('change', function (e) {
      const f = e.target.files && e.target.files[0]; if (!f) return;
      harvestSlides(); readFileAsUrl(f, function (src) { P.slides.push({ id: 's' + Date.now(), img: src, badge: '', title: 'اسلاید', text: '', btn: 'مشاهده', href: 'shop.html' }); rerender('shSlides'); });
    });
    el.stage.querySelectorAll('[data-sc-up]').forEach(function (b) {
      b.addEventListener('click', function () { harvestCats(); swapArr(P.categories, Number(b.dataset.scUp), Number(b.dataset.scUp) - 1); rerender('shCats'); });
    });
    el.stage.querySelectorAll('[data-sc-dn]').forEach(function (b) {
      b.addEventListener('click', function () { harvestCats(); swapArr(P.categories, Number(b.dataset.scDn), Number(b.dataset.scDn) + 1); rerender('shCats'); });
    });
    el.stage.querySelectorAll('[data-sc-rm]').forEach(function (b) {
      b.addEventListener('click', function () { harvestCats(); P.categories.splice(Number(b.dataset.scRm), 1); rerender('shCats'); });
    });
    document.getElementById('shAddCat') && document.getElementById('shAddCat').addEventListener('click', function () {
      harvestCats(); P.categories.push({ id: 'c' + Date.now(), label: 'دسته جدید' }); rerender('shCats');
    });
    el.stage.querySelectorAll('[data-sc-ico]').forEach(function (inp) {
      inp.addEventListener('change', function () {
        const f = inp.files && inp.files[0]; if (!f) return;
        harvestCats();
        readFileAsUrl(f, function (src) { P.categories[Number(inp.getAttribute('data-sc-ico'))].icon = src; rerender('shCats'); });
      });
    });
    el.stage.querySelectorAll('[data-sc-ico-rm]').forEach(function (b) {
      b.addEventListener('click', function () {
        harvestCats();
        delete P.categories[Number(b.getAttribute('data-sc-ico-rm'))].icon;
        rerender('shCats');
      });
    });
  }

  function renderContactPage() {
    el.title.textContent = 'تنظیمات تماس با ما';
    el.sub.textContent = 'هیرو، فرم و کانال‌ها';
    if (!state.contactDraft) state.contactDraft = loadContactPage();
    const P = state.contactDraft;
    if (!state.accContact) state.accContact = { ctHero: true, ctForm: false, ctCh: false };
    const acc = pageAccShell(state.accContact);
    function persist(key) {
      const stored = loadContactPage();
      if (key === 'ctHero') stored.hero = JSON.parse(JSON.stringify(P.hero));
      if (key === 'ctForm') { stored.form = JSON.parse(JSON.stringify(P.form)); stored.topics = JSON.parse(JSON.stringify(P.topics)); }
      if (key === 'ctCh') stored.channels = JSON.parse(JSON.stringify(P.channels));
      if (!saveContactPage(stored)) { showToast('ذخیره نشد'); return; }
      showToast('ذخیره شد — روی صفحه تماس اعمال می‌شود');
    }
    function harvestHero() {
      const g = function (i) { return document.getElementById(i); };
      if (g('ctBadge')) P.hero.badge = g('ctBadge').value;
      if (g('ctTitle')) P.hero.title = g('ctTitle').value;
      if (g('ctSub')) P.hero.sub = g('ctSub').value;
      (P.hero.stats || []).forEach(function (s, i) {
        const t = el.stage.querySelector('[data-cs-t="' + i + '"]');
        const u = el.stage.querySelector('[data-cs-s="' + i + '"]');
        if (t) s.title = t.value;
        if (u) s.sub = u.value;
      });
    }
    function harvestForm() {
      const g = function (i) { return document.getElementById(i); };
      if (g('ctFTitle')) P.form.title = g('ctFTitle').value;
      if (g('ctFSub')) P.form.sub = g('ctFSub').value;
      (P.topics || []).forEach(function (tp, i) {
        const l = el.stage.querySelector('[data-ctp-l="' + i + '"]');
        const v = el.stage.querySelector('[data-ctp-v="' + i + '"]');
        if (l) tp.label = l.value;
        if (v) tp.value = v.value;
      });
    }
    function harvestCh() {
      const g = function (i) { return document.getElementById(i); };
      ['title', 'sub', 'phone', 'phoneLabel', 'email', 'emailLabel', 'hours'].forEach(function (k) {
        const n = g('ctC' + k);
        if (n) P.channels[k] = n.value;
      });
      if (g('ctIgTitle')) P.channels.instagram.title = g('ctIgTitle').value;
      if (g('ctIgHref')) P.channels.instagram.href = g('ctIgHref').value;
      if (g('ctTgTitle')) P.channels.telegram.title = g('ctTgTitle').value;
      if (g('ctTgHref')) P.channels.telegram.href = g('ctTgHref').value;
    }
    const stats = (P.hero.stats || []).map(function (s, i) {
      return '<div class="modal-grid-2"><input class="form-control" data-cs-t="' + i + '" value="' + esc(s.title || '') + '">' +
        '<input class="form-control" data-cs-s="' + i + '" value="' + esc(s.sub || '') + '"></div>';
    }).join('');
    const topicRows = (P.topics || []).map(function (t, i) {
      const icoPrev = t.icon
        ? '<img src="' + esc(t.icon) + '" alt="" style="width:26px;height:26px;object-fit:contain;border-radius:6px">'
        : '<span style="font-size:11px;color:var(--text-muted)">پیش‌فرض</span>';
      return '<div class="q-row" style="grid-template-columns:40px 1fr 1fr auto">' +
        '<div style="width:38px;height:38px;border-radius:10px;background:#e8f4ee;display:grid;place-items:center">' + icoPrev + '</div>' +
        '<input class="form-control" data-ctp-l="' + i + '" value="' + esc(t.label) + '">' +
        '<div style="display:flex;align-items:center;gap:8px;min-width:0">' +
          '<input class="form-control" data-ctp-v="' + i + '" value="' + esc(t.value) + '">' +
          '<label class="btn-ghost q-file" style="flex-shrink:0;margin:0">آیکون<input type="file" accept=".svg,.png,.webp,.jpg,image/*" data-ctp-ico="' + i + '" hidden></label>' +
          (t.icon ? '<button type="button" class="act-btn is-del" title="حذف آیکون" data-ctp-ico-rm="' + i + '">×</button>' : '') +
        '</div>' +
        '<div class="act-group"><button type="button" class="act-btn" data-ctp-up="' + i + '">↑</button>' +
        '<button type="button" class="act-btn" data-ctp-dn="' + i + '">↓</button>' +
        '<button type="button" class="act-btn is-del" data-ctp-rm="' + i + '">×</button></div></div>';
    }).join('');
    el.stage.innerHTML = pageBackBar() +
      acc('ctHero', 'هیرو', '<div class="field"><label>بج</label><input class="form-control" id="ctBadge" value="' + esc(P.hero.badge || '') + '"></div>' +
        '<div class="field"><label>تیتر</label><input class="form-control" id="ctTitle" value="' + esc(P.hero.title || '') + '"></div>' +
        '<div class="field"><label>توضیح</label><textarea class="form-control" id="ctSub" rows="2">' + esc(P.hero.sub || '') + '</textarea></div>' + stats) +
      acc('ctForm', 'فرم و موضوعات', '<div class="field"><label>تیتر فرم</label><input class="form-control" id="ctFTitle" value="' + esc(P.form.title || '') + '"></div>' +
        '<div class="field"><label>توضیح</label><input class="form-control" id="ctFSub" value="' + esc(P.form.sub || '') + '"></div>' +
        '<div class="q-list">' + topicRows + '</div>' +
        '<button type="button" class="btn-ghost" id="ctAddTp" style="margin-top:8px">' + ICONS.plus + ' موضوع</button>') +
      acc('ctCh', 'کانال‌ها', '<div class="field"><label>تیتر</label><input class="form-control" id="ctCtitle" value="' + esc(P.channels.title || '') + '"></div>' +
        '<div class="field"><label>توضیح</label><input class="form-control" id="ctCsub" value="' + esc(P.channels.sub || '') + '"></div>' +
        '<div class="field"><label>اینستاگرام</label><input class="form-control" id="ctIgTitle" value="' + esc(P.channels.instagram.title || '') + '">' +
        '<input class="form-control" id="ctIgHref" dir="ltr" value="' + esc(P.channels.instagram.href || '') + '"></div>' +
        '<div class="field"><label>تلگرام</label><input class="form-control" id="ctTgTitle" value="' + esc(P.channels.telegram.title || '') + '">' +
        '<input class="form-control" id="ctTgHref" dir="ltr" value="' + esc(P.channels.telegram.href || '') + '"></div>' +
        '<div class="field"><label>تلفن</label><input class="form-control" id="ctCphoneLabel" value="' + esc(P.channels.phoneLabel || '') + '">' +
        '<input class="form-control" id="ctCphone" value="' + esc(P.channels.phone || '') + '"></div>' +
        '<div class="field"><label>ایمیل</label><input class="form-control" id="ctCemailLabel" value="' + esc(P.channels.emailLabel || '') + '">' +
        '<input class="form-control" id="ctCemail" value="' + esc(P.channels.email || '') + '"></div>' +
        '<div class="field"><label>ساعت</label><input class="form-control" id="ctChours" value="' + esc(P.channels.hours || '') + '"></div>');
    bindPageBack();
    bindAccToggles('accContact');
    el.stage.querySelectorAll('[data-acc-save]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        const id = b.getAttribute('data-acc-save');
        if (id === 'ctHero') harvestHero();
        if (id === 'ctForm') harvestForm();
        if (id === 'ctCh') harvestCh();
        persist(id);
      });
    });
    function rerender(keep) { state.accContact[keep] = true; renderContactPage(); }
    el.stage.querySelectorAll('[data-ctp-up]').forEach(function (b) {
      b.addEventListener('click', function () { harvestForm(); swapArr(P.topics, Number(b.dataset.ctpUp), Number(b.dataset.ctpUp) - 1); rerender('ctForm'); });
    });
    el.stage.querySelectorAll('[data-ctp-dn]').forEach(function (b) {
      b.addEventListener('click', function () { harvestForm(); swapArr(P.topics, Number(b.dataset.ctpDn), Number(b.dataset.ctpDn) + 1); rerender('ctForm'); });
    });
    el.stage.querySelectorAll('[data-ctp-rm]').forEach(function (b) {
      b.addEventListener('click', function () { harvestForm(); P.topics.splice(Number(b.dataset.ctpRm), 1); rerender('ctForm'); });
    });
    document.getElementById('ctAddTp') && document.getElementById('ctAddTp').addEventListener('click', function () {
      harvestForm(); P.topics.push({ id: 't' + Date.now(), label: 'موضوع جدید', value: 'موضوع جدید' }); rerender('ctForm');
    });
    el.stage.querySelectorAll('[data-ctp-ico]').forEach(function (inp) {
      inp.addEventListener('change', function () {
        const f = inp.files && inp.files[0]; if (!f) return;
        harvestForm();
        readFileAsUrl(f, function (src) { P.topics[Number(inp.getAttribute('data-ctp-ico'))].icon = src; rerender('ctForm'); });
      });
    });
    el.stage.querySelectorAll('[data-ctp-ico-rm]').forEach(function (b) {
      b.addEventListener('click', function () {
        harvestForm();
        delete P.topics[Number(b.getAttribute('data-ctp-ico-rm'))].icon;
        rerender('ctForm');
      });
    });
  }

  function renderLanding() {
    el.title.textContent = 'صفحه اصلی';
    el.sub.textContent = 'هر بخش تا ذخیره اعمال نشود';
    if (!state.landDraft) state.landDraft = loadLanding();
    const L = state.landDraft;
    if (!state.acc) state.acc = { layout: true, colors: false, hero: false, quick: false, deals: false, arts: false, courses: false, shop: false, about: false, reviews: false, faq: false, socials: false };
    const acc = pageAccShell(state.acc);
    const names = { home: 'هیرو', categories: 'دسترسی سریع', deals: 'شگفت‌انگیز', articles: 'مقالات رایگان', courses: 'دوره‌ها', shop: 'فروشگاه', about: 'درباره', gallerySec: 'گالری نظرات', faq: 'سؤالات', socials: 'شبکه‌ها' };
    const SEC_ICONS = {
      book: { label: 'مقاله / کتاب', svg: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>' },
      grad: { label: 'دوره / کلاه فارغ‌التحصیلی', svg: '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>' },
      bag: { label: 'فروشگاه / سبد خرید', svg: '<path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>' },
      shield: { label: 'سپر اعتماد / ضمانت', svg: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>' },
      chat: { label: 'گفتگو / نظرات', svg: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>' },
      help: { label: 'علامت سؤال', svg: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>' },
      star: { label: 'ستاره ویژه', svg: '<polygon points="12 2 15 9 22 9 17 14 18.5 21 12 17.5 5.5 21 7 14 2 9 9 9"/>' },
      heart: { label: 'قلب', svg: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>' },
      leaf: { label: 'برگ / طبیعت', svg: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-3.8 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>' },
      gift: { label: 'هدیه / تخفیف', svg: '<polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/>' },
      truck: { label: 'ارسال سریع', svg: '<path d="M1 3h15v13H1z"/><path d="M16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>' },
      sparkles: { label: 'درخشش', svg: '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/>' }
    };
    function secIconPreview(ic) {
      if (!ic || ic === 'none') return '<span style="font-size:11px;color:var(--text-muted)">حذف‌شده</span>';
      if (ic.indexOf('data:') === 0 || ic.indexOf('http') === 0 || ic.indexOf('assets/') === 0) {
        return '<img src="' + esc(ic) + '" alt="" style="width:28px;height:28px;object-fit:contain;border-radius:6px">';
      }
      const d = (SEC_ICONS[ic] && SEC_ICONS[ic].svg) || SEC_ICONS.star.svg;
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:22px;height:22px;color:#2d6a4f">' + d + '</svg>';
    }
    function persistSection(key) {
      const stored = loadLanding();
      const map = { hero: 'hero', quick: 'quick', deals: 'deals', arts: 'arts', courses: 'courses', shop: 'shop', about: 'about', reviews: 'reviews', faq: 'faq', socials: 'socials', layout: 'layout', colors: 'colors' };
      if (key === 'layout') stored.layout = L.layout.slice();
      else if (map[key]) stored[map[key]] = JSON.parse(JSON.stringify(L[map[key]]));
      if (!saveLanding(stored)) { showToast('ذخیره نشد'); return; }
      showToast('ذخیره شد — روی سایت اعمال می‌شود');
    }
    function headFields(pre, block, secKey) {
      let icoHtml = '';
      if (secKey) {
        const curIco = block.icon || 'star';
        const opts = '<option value="none"' + (curIco === 'none' ? ' selected' : '') + '>بدون آیکون</option>' +
          Object.keys(SEC_ICONS).map(function (k) {
            return '<option value="' + k + '"' + (curIco === k ? ' selected' : '') + '>' + SEC_ICONS[k].label + '</option>';
          }).join('') +
          (curIco.indexOf('data:') === 0 ? '<option value="custom" selected>آیکون آپلودی سفارشی</option>' : '');
        icoHtml = '<div class="field"><label>آیکون بخش</label>' +
          '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">' +
            '<div data-sec-ico-prev="' + secKey + '" style="width:44px;height:44px;border-radius:12px;background:#e3f0e6;display:grid;place-items:center;flex-shrink:0">' + secIconPreview(curIco) + '</div>' +
            '<select class="form-control" style="width:auto;min-width:170px" data-sec-ico-sel="' + secKey + '">' + opts + '</select>' +
            '<label class="btn-ghost" style="cursor:pointer;margin:0">آپلود آیکون<input type="file" accept=".svg,.png,.webp,.jpg,image/*" data-sec-ico-file="' + secKey + '" hidden></label>' +
            '<button type="button" class="btn-ghost" style="color:#c1121f" data-sec-ico-del="' + secKey + '">حذف آیکون</button>' +
          '</div></div>';
      }
      return icoHtml +
        '<div class="field"><label>تیتر</label><input class="form-control" id="' + pre + 'Title" value="' + esc(block.title || '') + '"></div>' +
        '<div class="field"><label>توضیح</label><textarea class="form-control" id="' + pre + 'Sub" rows="2">' + esc(block.sub || '') + '</textarea></div>';
    }
    function takeHead(pre, block) {
      const g = function (i) { return document.getElementById(i); };
      if (g(pre + 'Kick')) block.kicker = g(pre + 'Kick').value;
      if (g(pre + 'Title')) block.title = g(pre + 'Title').value;
      if (g(pre + 'Sub')) block.sub = g(pre + 'Sub').value;
    }
    const lay = (L.layout || []).map(function (id, i) {
      return '<div class="q-row" style="grid-template-columns:minmax(0,1fr) auto"><strong>' + (names[id] || id) + '</strong>' +
        '<div class="act-group"><button type="button" class="act-btn" data-ly-up="' + i + '">↑</button>' +
        '<button type="button" class="act-btn" data-ly-dn="' + i + '">↓</button></div></div>';
    }).join('');
    const qRows = (L.quick.items || []).map(function (it, i) {
      return '<div class="q-row"><img src="' + esc(it.img || '') + '" alt=""><div class="q-fields">' +
        '<input class="form-control" data-q-t="' + i + '" value="' + esc(it.title || '') + '">' +
        '<input class="form-control" data-q-l="' + i + '" value="' + esc(it.link || '') + '">' +
        '<label class="btn-ghost q-file">عکس<input type="file" accept="image/*" data-q-img="' + i + '" hidden></label></div>' +
        '<div class="act-group"><button type="button" class="act-btn" data-q-up="' + i + '">↑</button>' +
        '<button type="button" class="act-btn" data-q-dn="' + i + '">↓</button>' +
        '<button type="button" class="act-btn is-del" data-q-rm="' + i + '">×</button></div></div>';
    }).join('');
    const faqRows = (L.faq.items || []).map(function (it, i) {
      return '<div class="up-card" style="margin-bottom:8px"><input class="form-control" data-fq-q="' + i + '" value="' + esc(it.q || '') + '">' +
        '<textarea class="form-control" data-fq-a="' + i + '" rows="2">' + esc(it.a || '') + '</textarea>' +
        '<div class="act-group"><button type="button" class="act-btn" data-fq-up="' + i + '">↑</button>' +
        '<button type="button" class="act-btn" data-fq-dn="' + i + '">↓</button>' +
        '<button type="button" class="act-btn is-del" data-fq-rm="' + i + '">×</button></div></div>';
    }).join('');
    const aboutRows = (L.about.items || []).map(function (it, i) {
      return '<div class="up-card" style="margin-bottom:8px"><input class="form-control" data-ab-t="' + i + '" value="' + esc(it.title || '') + '">' +
        '<textarea class="form-control" data-ab-x="' + i + '" rows="2">' + esc(it.text || '') + '</textarea></div>';
    }).join('');
    const galRows = (L.reviews.items || []).map(function (it, i) {
      return '<div class="q-row"><img src="' + esc(it.img || it.src || '') + '" alt=""><div class="q-fields">آیتم ' + (i + 1) + '</div>' +
        '<button type="button" class="act-btn is-del" data-rv-rm="' + i + '">×</button></div>';
    }).join('');
    const SOCIAL_ICONS = {
      instagram: { label: 'اینستاگرام', svg: '<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>' },
      telegram: { label: 'تلگرام', svg: '<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>' },
      whatsapp: { label: 'واتساپ', svg: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>' },
      youtube: { label: 'یوتیوب', svg: '<path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"/><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"/>' },
      aparat: { label: 'آپارات', svg: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="8.5" r="1.5"/><circle cx="15.5" cy="12" r="1.5"/><circle cx="12" cy="15.5" r="1.5"/><circle cx="8.5" cy="12" r="1.5"/>' },
      eitaa: { label: 'ایتا / پیام‌رسان', svg: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>' },
      bale: { label: 'بله', svg: '<path d="M4 4h16v12H7l-3 3V4z"/><path d="m9 10 2 2 4-4"/>' },
      rubika: { label: 'روبیکا', svg: '<polygon points="12 2 19 7 19 17 12 22 5 17 5 7 12 2"/>' },
      x: { label: 'ایکس / توییتر', svg: '<path d="M4 4l16 16M20 4L4 20"/>' },
      linkedin: { label: 'لینکدین', svg: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>' },
      phone: { label: 'تماس تلفنی', svg: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>' },
      mail: { label: 'ایمیل', svg: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>' },
      globe: { label: 'وب‌سایت / لینک', svg: '<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>' }
    };
    function socIconPreview(ic) {
      if (ic && (ic.indexOf('data:') === 0 || ic.indexOf('http') === 0 || ic.indexOf('assets/') === 0)) {
        return '<img src="' + esc(ic) + '" alt="" style="width:26px;height:26px;object-fit:contain;border-radius:6px">';
      }
      const d = (SOCIAL_ICONS[ic] && SOCIAL_ICONS[ic].svg) || SOCIAL_ICONS.globe.svg;
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" style="width:22px;height:22px;color:#2d6a4f">' + d + '</svg>';
    }
    if (!L.socials) L.socials = defaultLanding().socials;
    const socRows = (L.socials.items || []).map(function (it, i) {
      const curIc = it.icon || 'globe';
      const isCust = curIc.indexOf('data:') === 0 || curIc.indexOf('http') === 0 || curIc.indexOf('assets/') === 0;
      const icOpts = Object.keys(SOCIAL_ICONS).map(function (k) {
        return '<option value="' + k + '"' + (curIc === k ? ' selected' : '') + '>' + SOCIAL_ICONS[k].label + '</option>';
      }).join('') + (isCust ? '<option value="custom" selected>آیکون آپلودی سفارشی</option>' : '');
      return '<div class="up-card" style="margin-bottom:10px;padding:12px">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;flex-wrap:wrap">' +
          '<label style="display:inline-flex;align-items:center;gap:6px;font-weight:700;cursor:pointer"><input type="checkbox" data-soc-on="' + i + '"' + (it.enabled !== false ? ' checked' : '') + '> فعال در سایت</label>' +
          '<div class="act-group">' +
            '<button type="button" class="act-btn" data-soc-up="' + i + '">↑</button>' +
            '<button type="button" class="act-btn" data-soc-dn="' + i + '">↓</button>' +
            '<button type="button" class="act-btn is-del" data-soc-rm="' + i + '">×</button>' +
          '</div>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px;margin-bottom:8px">' +
          '<input class="form-control" data-soc-t="' + i + '" placeholder="عنوان (مثلاً پیج اینستاگرام)" value="' + esc(it.title || '') + '">' +
          '<input class="form-control" data-soc-h="' + i + '" dir="ltr" placeholder="آیدی (مثلاً @tootinini)" value="' + esc(it.handle || '') + '">' +
          '<input class="form-control" data-soc-l="' + i + '" dir="ltr" placeholder="لینک کامل (https://...)" value="' + esc(it.link || '') + '">' +
        '</div>' +
        '<input class="form-control" style="margin-bottom:8px" data-soc-d="' + i + '" placeholder="توضیح کوتاه" value="' + esc(it.desc || '') + '">' +
        '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
          '<div data-soc-ico-prev="' + i + '" style="width:40px;height:40px;border-radius:10px;background:#e3f0e6;display:grid;place-items:center;flex-shrink:0">' + socIconPreview(curIc) + '</div>' +
          '<select class="form-control" style="width:auto;min-width:160px" data-soc-ico-sel="' + i + '">' + icOpts + '</select>' +
          '<label class="btn-ghost" style="cursor:pointer;margin:0">آپلود آیکون<input type="file" accept=".svg,.png,.webp,.jpg,image/*" data-soc-ico-file="' + i + '" hidden></label>' +
        '</div>' +
      '</div>';
    }).join('');
    const cols = L.colors || defaultLanding().colors;
    const colorFields = '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:10px;margin-bottom:10px">' +
      '<label style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 12px;border:1px solid var(--border);border-radius:10px"><span>رنگ اصلی (روشن)</span><input type="color" id="ldColPrimary" value="' + esc(cols.primary || '#2D6A4F') + '"></label>' +
      '<label style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 12px;border:1px solid var(--border);border-radius:10px"><span>رنگ تاکیدی (نارنجی)</span><input type="color" id="ldColAccent" value="' + esc(cols.accent || '#E8823C') + '"></label>' +
      '<label style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 12px;border:1px solid var(--border);border-radius:10px"><span>رنگ اصلی (دارک)</span><input type="color" id="ldColDarkAccent" value="' + esc(cols.darkAccent || '#7ED4A4') + '"></label>' +
      '<label style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 12px;border:1px solid var(--border);border-radius:10px"><span>پس‌زمینه تم روشن</span><input type="color" id="ldColLightBg" value="' + esc(cols.lightBg || '#FAF6EE') + '"></label>' +
      '<label style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 12px;border:1px solid var(--border);border-radius:10px"><span>پس‌زمینه تم تاریک</span><input type="color" id="ldColDarkBg" value="' + esc(cols.darkBg || '#12201A') + '"></label>' +
      '</div><button type="button" class="btn-ghost" id="ldResetColors">بازگردانی رنگ‌های پیش‌فرض</button>';
    el.stage.innerHTML = pageBackBar() +
      acc('layout', 'چیدمان کلی', '<div class="q-list">' + lay + '</div>') +
      acc('colors', 'رنگ‌های پیش‌فرض سایت', colorFields) +
      acc('hero', 'هیرو', '<div class="field"><label>خط کوچک</label><input class="form-control" id="lhKick" value="' + esc(L.hero.kicker || '') + '"></div>' +
        '<div class="field"><label>تیتر</label><input class="form-control" id="lhTitle" value="' + esc(L.hero.title || '') + '"></div>' +
        '<div class="field"><label>توضیح</label><textarea class="form-control" id="lhDesc" rows="2">' + esc(L.hero.desc || '') + '</textarea></div>' +
        '<div class="field"><label>متن دکمه</label><input class="form-control" id="lhBtn" value="' + esc(L.hero.btn || '') + '"></div>' +
        '<div class="field"><label>متن جستجو</label><input class="form-control" id="lhPh" value="' + esc(L.hero.placeholder || '') + '"></div>') +
      acc('quick', 'دسترسی سریع', headFields('lq', L.quick) + '<div class="q-list">' + qRows + '</div>' +
        '<button type="button" class="btn-ghost" id="lqAdd" style="margin-top:8px">' + ICONS.plus + ' مورد</button>') +
      acc('deals', 'شگفت‌انگیز', '<div class="field"><label>تیتر</label><input class="form-control" id="ldTitle" value="' + esc(L.deals.title || '') + '"></div>' +
        '<div class="field"><label>توضیح</label><input class="form-control" id="ldSub" value="' + esc(L.deals.sub || '') + '"></div>' +
        '<div class="field"><label>ساعت تایمر</label><input class="form-control" id="ldHours" type="number" value="' + esc(String(L.deals.hours || 12)) + '"></div>') +
      acc('arts', 'مقالات', headFields('la', L.arts, 'arts')) +
      acc('courses', 'دوره‌ها', headFields('lc', L.courses, 'courses')) +
      acc('shop', 'فروشگاه لندینگ', headFields('ls', L.shop, 'shop')) +
      acc('about', 'درباره', headFields('lab', L.about, 'about') + aboutRows) +
      acc('reviews', 'گالری نظرات', headFields('lr', L.reviews, 'reviews') + '<div class="q-list">' + galRows + '</div>' +
        '<label class="btn-ghost q-file">' + ICONS.plus + ' عکس/ویدیو<input type="file" id="lrAdd" accept="image/*,video/*" hidden></label>') +
      acc('faq', 'سؤالات متداول', headFields('lf', L.faq, 'faq') + faqRows +
        '<button type="button" class="btn-ghost" id="lfAdd" style="margin-top:8px">' + ICONS.plus + ' سؤال</button>') +
      acc('socials', 'شبکه‌های اجتماعی', headFields('lsoc', L.socials) + socRows +
        '<button type="button" class="btn-ghost" id="lsocAdd" style="margin-top:8px">' + ICONS.plus + ' افزودن شبکه اجتماعی</button>');
    bindPageBack();
    bindAccToggles('acc');
    el.stage.querySelectorAll('[data-acc-save]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        const id = b.getAttribute('data-acc-save');
        const g = function (i) { return document.getElementById(i); };
        if (id === 'hero') {
          if (g('lhKick')) L.hero.kicker = g('lhKick').value;
          if (g('lhTitle')) L.hero.title = g('lhTitle').value;
          if (g('lhDesc')) L.hero.desc = g('lhDesc').value;
          if (g('lhBtn')) L.hero.btn = g('lhBtn').value;
          if (g('lhPh')) L.hero.placeholder = g('lhPh').value;
          persistSection('hero');
        }
        if (id === 'quick') {
          takeHead('lq', L.quick);
          (L.quick.items || []).forEach(function (it, i) {
            const t = el.stage.querySelector('[data-q-t="' + i + '"]');
            const l = el.stage.querySelector('[data-q-l="' + i + '"]');
            if (t) it.title = t.value;
            if (l) it.link = l.value;
          });
          persistSection('quick');
        }
        if (id === 'deals') {
          if (g('ldTitle')) L.deals.title = g('ldTitle').value;
          if (g('ldSub')) L.deals.sub = g('ldSub').value;
          if (g('ldHours')) L.deals.hours = Math.max(1, Number(g('ldHours').value) || 12);
          persistSection('deals');
        }
        if (id === 'arts') { takeHead('la', L.arts); persistSection('arts'); }
        if (id === 'courses') { takeHead('lc', L.courses); persistSection('courses'); }
        if (id === 'shop') { takeHead('ls', L.shop); persistSection('shop'); }
        if (id === 'about') {
          takeHead('lab', L.about);
          (L.about.items || []).forEach(function (it, i) {
            const t = el.stage.querySelector('[data-ab-t="' + i + '"]');
            const x = el.stage.querySelector('[data-ab-x="' + i + '"]');
            if (t) it.title = t.value;
            if (x) it.text = x.value;
          });
          persistSection('about');
        }
        if (id === 'reviews') { takeHead('lr', L.reviews); persistSection('reviews'); }
        if (id === 'faq') {
          takeHead('lf', L.faq);
          (L.faq.items || []).forEach(function (it, i) {
            const q = el.stage.querySelector('[data-fq-q="' + i + '"]');
            const a = el.stage.querySelector('[data-fq-a="' + i + '"]');
            if (q) it.q = q.value;
            if (a) it.a = a.value;
          });
          persistSection('faq');
        }
        if (id === 'socials') {
          takeHead('lsoc', L.socials);
          (L.socials.items || []).forEach(function (it, i) {
            const on = el.stage.querySelector('[data-soc-on="' + i + '"]');
            const t = el.stage.querySelector('[data-soc-t="' + i + '"]');
            const h = el.stage.querySelector('[data-soc-h="' + i + '"]');
            const l = el.stage.querySelector('[data-soc-l="' + i + '"]');
            const d = el.stage.querySelector('[data-soc-d="' + i + '"]');
            if (on) it.enabled = !!on.checked;
            if (t) it.title = t.value;
            if (h) it.handle = h.value;
            if (l) it.link = l.value;
            if (d) it.desc = d.value;
          });
          persistSection('socials');
        }
        if (id === 'layout') persistSection('layout');
        if (id === 'colors') {
          L.colors = {
            primary: g('ldColPrimary').value,
            accent: g('ldColAccent').value,
            darkAccent: g('ldColDarkAccent').value,
            lightBg: g('ldColLightBg').value,
            darkBg: g('ldColDarkBg').value
          };
          persistSection('colors');
        }
      });
    });
    function rerender(keep) { state.acc[keep] = true; renderLanding(); }
    el.stage.querySelectorAll('[data-ly-up]').forEach(function (b) {
      b.addEventListener('click', function () { swapArr(L.layout, Number(b.dataset.lyUp), Number(b.dataset.lyUp) - 1); rerender('layout'); });
    });
    el.stage.querySelectorAll('[data-ly-dn]').forEach(function (b) {
      b.addEventListener('click', function () { swapArr(L.layout, Number(b.dataset.lyDn), Number(b.dataset.lyDn) + 1); rerender('layout'); });
    });
    el.stage.querySelectorAll('[data-q-up]').forEach(function (b) {
      b.addEventListener('click', function () { swapArr(L.quick.items, Number(b.dataset.qUp), Number(b.dataset.qUp) - 1); rerender('quick'); });
    });
    el.stage.querySelectorAll('[data-q-dn]').forEach(function (b) {
      b.addEventListener('click', function () { swapArr(L.quick.items, Number(b.dataset.qDn), Number(b.dataset.qDn) + 1); rerender('quick'); });
    });
    el.stage.querySelectorAll('[data-q-rm]').forEach(function (b) {
      b.addEventListener('click', function () { L.quick.items.splice(Number(b.dataset.qRm), 1); rerender('quick'); });
    });
    document.getElementById('lqAdd') && document.getElementById('lqAdd').addEventListener('click', function () {
      L.quick.items.push({ id: 'q' + Date.now(), title: 'عنوان', link: 'shop.html', img: 'assets/images/prod-pellet.jpg' });
      rerender('quick');
    });
    el.stage.querySelectorAll('[data-q-img]').forEach(function (inp) {
      inp.addEventListener('change', function () {
        const f = inp.files && inp.files[0]; if (!f) return;
        readFileAsUrl(f, function (src) { L.quick.items[Number(inp.getAttribute('data-q-img'))].img = src; rerender('quick'); });
      });
    });
    el.stage.querySelectorAll('[data-fq-up]').forEach(function (b) {
      b.addEventListener('click', function () { swapArr(L.faq.items, Number(b.dataset.fqUp), Number(b.dataset.fqUp) - 1); rerender('faq'); });
    });
    el.stage.querySelectorAll('[data-fq-dn]').forEach(function (b) {
      b.addEventListener('click', function () { swapArr(L.faq.items, Number(b.dataset.fqDn), Number(b.dataset.fqDn) + 1); rerender('faq'); });
    });
    el.stage.querySelectorAll('[data-fq-rm]').forEach(function (b) {
      b.addEventListener('click', function () { L.faq.items.splice(Number(b.dataset.fqRm), 1); rerender('faq'); });
    });
    document.getElementById('lfAdd') && document.getElementById('lfAdd').addEventListener('click', function () {
      L.faq.items.push({ q: 'سؤال جدید؟', a: 'پاسخ' }); rerender('faq');
    });
    el.stage.querySelectorAll('[data-soc-on]').forEach(function (cb) {
      cb.addEventListener('change', function () { L.socials.items[Number(cb.dataset.socOn)].enabled = !!cb.checked; });
    });
    el.stage.querySelectorAll('[data-soc-up]').forEach(function (b) {
      b.addEventListener('click', function () { swapArr(L.socials.items, Number(b.dataset.socUp), Number(b.dataset.socUp) - 1); rerender('socials'); });
    });
    el.stage.querySelectorAll('[data-soc-dn]').forEach(function (b) {
      b.addEventListener('click', function () { swapArr(L.socials.items, Number(b.dataset.socDn), Number(b.dataset.socDn) + 1); rerender('socials'); });
    });
    el.stage.querySelectorAll('[data-soc-rm]').forEach(function (b) {
      b.addEventListener('click', function () { L.socials.items.splice(Number(b.dataset.socRm), 1); rerender('socials'); });
    });
    document.getElementById('lsocAdd') && document.getElementById('lsocAdd').addEventListener('click', function () {
      L.socials.items.push({ id: 'soc' + Date.now(), enabled: true, title: 'شبکه جدید', handle: '@tootinini', desc: 'توضیح کوتاه', link: 'https://', icon: 'globe' });
      rerender('socials');
    });
    el.stage.querySelectorAll('[data-soc-ico-sel]').forEach(function (sel) {
      sel.addEventListener('change', function () {
        const idx = Number(sel.getAttribute('data-soc-ico-sel'));
        if (sel.value === 'custom' || !L.socials.items[idx]) return;
        L.socials.items[idx].icon = sel.value;
        const prev = el.stage.querySelector('[data-soc-ico-prev="' + idx + '"]');
        if (prev) prev.innerHTML = socIconPreview(sel.value);
      });
    });
    el.stage.querySelectorAll('[data-soc-ico-file]').forEach(function (inp) {
      inp.addEventListener('change', function () {
        const idx = Number(inp.getAttribute('data-soc-ico-file'));
        const f = inp.files && inp.files[0]; if (!f || !L.socials.items[idx]) return;
        readFileAsUrl(f, function (src) {
          L.socials.items[idx].icon = src;
          const prev = el.stage.querySelector('[data-soc-ico-prev="' + idx + '"]');
          if (prev) prev.innerHTML = socIconPreview(src);
          const sel = el.stage.querySelector('[data-soc-ico-sel="' + idx + '"]');
          if (sel && !sel.querySelector('option[value="custom"]')) {
            const opt = document.createElement('option');
            opt.value = 'custom';
            opt.textContent = 'آیکون آپلودی سفارشی';
            sel.appendChild(opt);
          }
          if (sel) sel.value = 'custom';
        });
      });
    });
    el.stage.querySelectorAll('[data-rv-rm]').forEach(function (b) {
      b.addEventListener('click', function () { L.reviews.items.splice(Number(b.dataset.rvRm), 1); rerender('reviews'); });
    });
    document.getElementById('lrAdd') && document.getElementById('lrAdd').addEventListener('change', function (e) {
      const f = e.target.files && e.target.files[0]; if (!f) return;
      readFileAsUrl(f, function (src) { L.reviews.items.push({ id: 'g' + Date.now(), img: src }); rerender('reviews'); });
    });
    el.stage.querySelectorAll('[data-sec-ico-sel]').forEach(function (sel) {
      sel.addEventListener('change', function () {
        const k = sel.getAttribute('data-sec-ico-sel');
        if (sel.value === 'custom') return;
        L[k].icon = sel.value;
        const prev = el.stage.querySelector('[data-sec-ico-prev="' + k + '"]');
        if (prev) prev.innerHTML = secIconPreview(L[k].icon);
      });
    });
    el.stage.querySelectorAll('[data-sec-ico-file]').forEach(function (inp) {
      inp.addEventListener('change', function () {
        const k = inp.getAttribute('data-sec-ico-file');
        const f = inp.files && inp.files[0]; if (!f) return;
        readFileAsUrl(f, function (src) {
          L[k].icon = src;
          const prev = el.stage.querySelector('[data-sec-ico-prev="' + k + '"]');
          if (prev) prev.innerHTML = secIconPreview(src);
          const sel = el.stage.querySelector('[data-sec-ico-sel="' + k + '"]');
          if (sel && !sel.querySelector('option[value="custom"]')) {
            const opt = document.createElement('option');
            opt.value = 'custom';
            opt.textContent = 'آیکون آپلودی سفارشی';
            sel.appendChild(opt);
          }
          if (sel) sel.value = 'custom';
        });
      });
    });
    el.stage.querySelectorAll('[data-sec-ico-del]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const k = btn.getAttribute('data-sec-ico-del');
        L[k].icon = 'none';
        const sel = el.stage.querySelector('[data-sec-ico-sel="' + k + '"]');
        if (sel) sel.value = 'none';
        const prev = el.stage.querySelector('[data-sec-ico-prev="' + k + '"]');
        if (prev) prev.innerHTML = secIconPreview('none');
      });
    });
    document.getElementById('ldResetColors') && document.getElementById('ldResetColors').addEventListener('click', function () {
      L.colors = Object.assign({}, defaultLanding().colors);
      rerender('colors');
      persistSection('colors');
    });
  }

  function renderOtherSitePage(id) {
    el.title.textContent = 'صفحه سایت';
    el.stage.innerHTML = pageBackBar() + '<div class="up-card"><p>' + esc(id) + '</p></div>';
    bindPageBack();
  }
  function renderLearnPage() {
    el.title.textContent = 'تنظیمات صفحه آموزش و مقالات';
    el.sub.textContent = 'موضوعات، نوع پرنده و نژادها';
    if (!state.learnDraft) state.learnDraft = loadLearnPage();
    const P = state.learnDraft;
    if (!Array.isArray(P.birds) || !P.birds.length) P.birds = loadLearnPage().birds;
    if (!state.accLearn) state.accLearn = { lnHero: false, lnTopics: true, lnSide: false };
    const open = state.accLearn;
    const chev = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>';
    function acc(id, title, body) {
      return '<div class="acc-item ' + (open[id] ? 'is-open' : '') + '"><div class="acc-head-row">' +
        '<button type="button" class="btn-primary acc-save" data-acc-save="' + id + '">ذخیره</button>' +
        '<button type="button" class="acc-head" data-acc-tog="' + id + '"><span>' + title + '</span>' + chev + '</button></div>' +
        '<div class="acc-body">' + body + '</div></div>';
    }
    P.topicIcons = P.topicIcons || {};
    function harvestTopics() {
      (P.topics || []).forEach(function (t, i) {
        const inp = el.stage.querySelector('[data-tp="' + i + '"]');
        if (inp) {
          const next = inp.value.trim() || t;
          if (next !== t && P.topicIcons[t]) {
            P.topicIcons[next] = P.topicIcons[t];
            delete P.topicIcons[t];
          }
          P.topics[i] = next;
        }
      });
      (P.birds || []).forEach(function (bird, i) {
        const lab = el.stage.querySelector('[data-bd-lab="' + i + '"]');
        if (lab) bird.label = lab.value.trim() || bird.label;
        bird.breeds = [];
        el.stage.querySelectorAll('[data-bd-br="' + i + '"]').forEach(function (inp) {
          if (inp.value.trim()) bird.breeds.push(inp.value.trim());
        });
        if (!bird.breeds.length) bird.breeds = ['همه نژادها'];
      });
    }
    const topicRows = (P.topics || []).map(function (t, i) {
      const ico = P.topicIcons[t];
      const icoPrev = ico
        ? '<img src="' + esc(ico) + '" alt="" style="width:26px;height:26px;object-fit:contain;border-radius:6px">'
        : '<span style="font-size:11px;color:var(--text-muted)">پیش‌فرض</span>';
      return '<div class="q-row" style="grid-template-columns:40px minmax(0,1fr) auto">' +
        '<div style="width:38px;height:38px;border-radius:10px;background:#e8f4ee;display:grid;place-items:center">' + icoPrev + '</div>' +
        '<div style="display:flex;align-items:center;gap:8px;min-width:0">' +
          '<input class="form-control" data-tp="' + i + '" value="' + esc(t) + '">' +
          '<label class="btn-ghost q-file" style="flex-shrink:0;margin:0">آیکون<input type="file" accept=".svg,.png,.webp,.jpg,image/*" data-tp-ico="' + i + '" hidden></label>' +
          (ico ? '<button type="button" class="act-btn is-del" title="حذف آیکون" data-tp-ico-rm="' + i + '">×</button>' : '') +
        '</div>' +
        '<div class="act-group"><button type="button" class="act-btn" data-tp-up="' + i + '">↑</button>' +
        '<button type="button" class="act-btn" data-tp-dn="' + i + '">↓</button>' +
        '<button type="button" class="act-btn is-del" data-tp-rm="' + i + '"' + (t === 'همه موضوعات' ? ' disabled' : '') + '>×</button></div></div>';
    }).join('');
    const birdHtml = (P.birds || []).map(function (bird, i) {
      const brs = (bird.breeds || []).map(function (br, j) {
        return '<div class="q-row" style="grid-template-columns:minmax(0,1fr) auto"><input class="form-control" data-bd-br="' + i + '" value="' + esc(br) + '">' +
          '<button type="button" class="act-btn is-del" data-br-rm="' + i + '-' + j + '">×</button></div>';
      }).join('');
      return '<div class="up-card" style="margin-bottom:10px"><div class="q-row" style="grid-template-columns:minmax(0,1fr) auto">' +
        '<input class="form-control" data-bd-lab="' + i + '" value="' + esc(bird.label || '') + '" placeholder="نام پرنده">' +
        '<div class="act-group"><button type="button" class="act-btn" data-bd-up="' + i + '">↑</button>' +
        '<button type="button" class="act-btn" data-bd-dn="' + i + '">↓</button>' +
        '<button type="button" class="act-btn is-del" data-bd-rm="' + i + '">×</button></div></div>' + brs +
        '<button type="button" class="btn-ghost" data-br-add="' + i + '" style="margin-top:8px">' + ICONS.plus + ' افزودن نژاد</button></div>';
    }).join('');
    el.stage.innerHTML = pageBackBar() +
      acc('lnTopics', 'موضوعات، پرنده و نژاد',
        '<h3 class="ld-h">موضوعات</h3><div class="q-list">' + topicRows + '</div>' +
        '<button type="button" class="btn-ghost" id="lnAddTopic" style="margin:10px 0">' + ICONS.plus + ' افزودن موضوع</button>' +
        '<h3 class="ld-h">نوع پرنده و نژادها</h3>' + birdHtml +
        '<button type="button" class="btn-ghost" id="lnAddBird" style="margin:10px 0">' + ICONS.plus + ' افزودن نوع پرنده</button>');
    bindPageBack();
    el.stage.querySelectorAll('[data-acc-tog]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.accLearn[b.dataset.accTog] = !state.accLearn[b.dataset.accTog];
        const item = b.closest('.acc-item');
        if (item) item.classList.toggle('is-open', !!state.accLearn[b.dataset.accTog]);
      });
    });
    el.stage.querySelectorAll('[data-acc-save]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        harvestTopics();
        persistArtTax({ topics: P.topics, topicIcons: P.topicIcons, birds: P.birds });
        showToast('ذخیره شد — روی صفحه آموزش اعمال می‌شود');
      });
    });
    function swap(arr, i, j) {
      if (i < 0 || j < 0 || i >= arr.length || j >= arr.length) return;
      const t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    function rerender() { harvestTopics(); state.accLearn.lnTopics = true; renderLearnPage(); }
    el.stage.querySelectorAll('[data-tp-up]').forEach(function (b) {
      b.addEventListener('click', function () { harvestTopics(); swap(P.topics, Number(b.dataset.tpUp), Number(b.dataset.tpUp) - 1); rerender(); });
    });
    el.stage.querySelectorAll('[data-tp-dn]').forEach(function (b) {
      b.addEventListener('click', function () { harvestTopics(); swap(P.topics, Number(b.dataset.tpDn), Number(b.dataset.tpDn) + 1); rerender(); });
    });
    el.stage.querySelectorAll('[data-tp-rm]').forEach(function (b) {
      b.addEventListener('click', function () { harvestTopics(); P.topics.splice(Number(b.dataset.tpRm), 1); rerender(); });
    });
    document.getElementById('lnAddTopic') && document.getElementById('lnAddTopic').addEventListener('click', function () {
      harvestTopics(); P.topics.push('موضوع جدید'); rerender();
    });
    el.stage.querySelectorAll('[data-tp-ico]').forEach(function (inp) {
      inp.addEventListener('change', function () {
        const f = inp.files && inp.files[0]; if (!f) return;
        harvestTopics();
        const key = P.topics[Number(inp.getAttribute('data-tp-ico'))];
        readFileAsUrl(f, function (src) { if (key) P.topicIcons[key] = src; rerender(); });
      });
    });
    el.stage.querySelectorAll('[data-tp-ico-rm]').forEach(function (b) {
      b.addEventListener('click', function () {
        harvestTopics();
        const key = P.topics[Number(b.getAttribute('data-tp-ico-rm'))];
        if (key) delete P.topicIcons[key];
        rerender();
      });
    });
    el.stage.querySelectorAll('[data-bd-up]').forEach(function (b) {
      b.addEventListener('click', function () { harvestTopics(); swap(P.birds, Number(b.dataset.bdUp), Number(b.dataset.bdUp) - 1); rerender(); });
    });
    el.stage.querySelectorAll('[data-bd-dn]').forEach(function (b) {
      b.addEventListener('click', function () { harvestTopics(); swap(P.birds, Number(b.dataset.bdDn), Number(b.dataset.bdDn) + 1); rerender(); });
    });
    el.stage.querySelectorAll('[data-bd-rm]').forEach(function (b) {
      b.addEventListener('click', function () { harvestTopics(); P.birds.splice(Number(b.dataset.bdRm), 1); rerender(); });
    });
    document.getElementById('lnAddBird') && document.getElementById('lnAddBird').addEventListener('click', function () {
      harvestTopics();
      P.birds.push({ id: 'b' + Date.now(), label: 'پرنده جدید', breeds: ['همه نژادها'] });
      rerender();
    });
    el.stage.querySelectorAll('[data-br-add]').forEach(function (b) {
      b.addEventListener('click', function () {
        harvestTopics();
        P.birds[Number(b.dataset.brAdd)].breeds.push('نژاد جدید');
        rerender();
      });
    });
    el.stage.querySelectorAll('[data-br-rm]').forEach(function (b) {
      b.addEventListener('click', function () {
        harvestTopics();
        var p = b.getAttribute('data-br-rm').split('-');
        P.birds[Number(p[0])].breeds.splice(Number(p[1]), 1);
        rerender();
      });
    });
  }

  const ACC_PAGE_KEY = 'tooti-account-page';
  function defaultAccountPage() {
    return {
      helloPrefix: 'سلام،',
      showWalletInSidebar: true,
      walletSideLabel: 'موجودی کیف پول:',
      showWalletTab: true,
      walletTabLabel: 'کیف پول',
      walletTitle: 'کیف پول من',
      walletDesc: 'موجودی هدایا و شارژهای کیف پول شما برای خرید دوره‌ها و محصولات فروشگاه قابل استفاده است.',
      defaultBalance: 0
    };
  }
  function loadAccountPage() {
    const d = defaultAccountPage();
    try {
      const s = JSON.parse(localStorage.getItem(ACC_PAGE_KEY) || 'null');
      if (s) Object.assign(d, s);
    } catch (e) {}
    return d;
  }
  function renderAccountPage() {
    el.title.textContent = 'تنظیمات صفحه کاربر';
    el.sub.textContent = 'مدیریت نمایش کیف پول و متون پنل کاربری';
    const P = loadAccountPage();
    el.stage.innerHTML = pageBackBar() +
      '<div class="up-card" style="margin-bottom:14px">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px">' +
          '<h3 class="ld-h" style="margin:0">تنظیمات پنل کاربر و کیف پول</h3>' +
          '<button type="button" class="btn-primary" id="acPageSave">ذخیره تنظیمات</button>' +
        '</div>' +
        '<div class="modal-grid-2">' +
          '<div class="field"><label>متن خوش‌آمدگویی کنار نام</label><input class="form-control" id="acPHello" value="' + esc(P.helloPrefix) + '"></div>' +
          '<div class="field"><label>برچسب موجودی زیر نام کاربر</label><input class="form-control" id="acPWLabel" value="' + esc(P.walletSideLabel) + '"></div>' +
          '<div class="field"><label>عنوان منوی کیف پول</label><input class="form-control" id="acPWTab" value="' + esc(P.walletTabLabel) + '"></div>' +
          '<div class="field"><label>تیتر صفحه کیف پول</label><input class="form-control" id="acPWTitle" value="' + esc(P.walletTitle) + '"></div>' +
        '</div>' +
        '<div class="field"><label>توضیح بخش کیف پول</label><textarea class="form-control" id="acPWDesc" rows="2">' + esc(P.walletDesc) + '</textarea></div>' +
        '<div class="field"><label>موجودی پیش‌فرض هدیه (تومان)</label><input class="form-control" type="number" id="acPDefBal" value="' + esc(String(P.defaultBalance || 0)) + '"></div>' +
        '<div style="display:flex;gap:18px;flex-wrap:wrap;margin-top:8px">' +
          '<label class="bulk-all"><input type="checkbox" id="acPShowSide"' + (P.showWalletInSidebar !== false ? ' checked' : '') + '> نمایش موجودی زیر نام کاربر</label>' +
          '<label class="bulk-all"><input type="checkbox" id="acPShowTab"' + (P.showWalletTab !== false ? ' checked' : '') + '> نمایش تب کیف پول در منوی کاربر</label>' +
        '</div>' +
      '</div>';
    bindPageBack();
    document.getElementById('acPSave').addEventListener('click', function () {
      const next = {
        helloPrefix: document.getElementById('acPHello').value.trim() || 'سلام،',
        walletSideLabel: document.getElementById('acPWLabel').value.trim() || 'موجودی کیف پول:',
        walletTabLabel: document.getElementById('acPWTab').value.trim() || 'کیف پول',
        walletTitle: document.getElementById('acPWTitle').value.trim() || 'کیف پول من',
        walletDesc: document.getElementById('acPWDesc').value.trim(),
        defaultBalance: Math.max(0, Number(document.getElementById('acPDefBal').value) || 0),
        showWalletInSidebar: document.getElementById('acPShowSide').checked,
        showWalletTab: document.getElementById('acPShowTab').checked
      };
      localStorage.setItem(ACC_PAGE_KEY, JSON.stringify(next));
      showToast('تنظیمات صفحه کاربر ذخیره شد');
    });
  }

  const DISC_KEY = 'tooti-discounts';
  const BPOP_KEY = 'tooti-banner-popups';
  const HBAN_KEY = 'tooti-header-banners';
  function defaultHeaderBanner() {
    return {
      id: 'hb_' + Date.now(),
      active: true,
      title: 'بنر هدر جدید',
      mode: 'image',
      img: '',
      link: 'shop.html',
      closable: true,
      closeMode: 'cooldown24',
      bgType: 'gradient',
      color1: '#ef4444',
      color2: '#f97316',
      gradAngle: 135,
      textColor: '#ffffff',
      text: '🎉 ارسال رایگان و تخفیف ویژه امروز در طوطی نی نی!',
      btnText: 'مشاهده',
      pages: ['all']
    };
  }
  function loadHeaderBanners() {
    try {
      const arr = JSON.parse(localStorage.getItem(HBAN_KEY) || 'null');
      if (Array.isArray(arr)) return arr;
      const legacy = JSON.parse(localStorage.getItem('tooti-header-banner') || 'null');
      if (legacy && typeof legacy === 'object') {
        const migrated = [Object.assign(defaultHeaderBanner(), legacy)];
        localStorage.setItem(HBAN_KEY, JSON.stringify(migrated));
        return migrated;
      }
    } catch (e) {}
    return [];
  }
  function saveHeaderBanners(arr) {
    try {
      localStorage.setItem(HBAN_KEY, JSON.stringify(arr));
      localStorage.removeItem('tooti-hban-closed');
      return true;
    } catch (e) { return false; }
  }
  function loadBannerPopups() {
    try {
      const arr = JSON.parse(localStorage.getItem(BPOP_KEY) || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }
  function saveBannerPopups(arr) {
    try {
      localStorage.setItem(BPOP_KEY, JSON.stringify(arr));
      localStorage.removeItem('tooti-disc-seen');
      return true;
    } catch (e) { return false; }
  }
  function defaultDiscounts() {
    return [{
      id: 'd_tooti15',
      active: true,
      rewardType: 'code',
      code: 'TOOTI15',
      percent: 15,
      walletAmount: 50000,
      modes: { topBar: true, popup: false, corner: false },
      showFreq: 'cooldown24',
      pages: ['all'],
      barText: '🎉 جشنواره تابستونه! <strong>۱۵٪ تخفیف</strong> کل فروشگاه با کد:',
      barBtnText: 'کپی کد',
      barHours: 36,
      barBg: '#E8823C',
      barColor: '#FFFFFF',
      delaySec: 3,
      title: 'هدیه اولین خرید شما',
      desc: 'این کد تخفیف را در سبد خرید وارد کنید و از تخفیف ویژه لذت ببرید.',
      bgColor: '#12261D',
      accentColor: '#E8823C',
      textColor: '#FFFFFF',
      codeColor: '#FFFFFF',
      btnTextColor: '#FFFFFF'
    }];
  }
  function loadDiscounts() {
    try {
      const raw = localStorage.getItem(DISC_KEY);
      if (raw !== null) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) return arr;
      }
    } catch (e) {}
    return defaultDiscounts();
  }
  function saveDiscounts(arr) {
    try {
      localStorage.setItem(DISC_KEY, JSON.stringify(arr));
      localStorage.removeItem('tooti-disc-seen');
      return true;
    } catch (e) { return false; }
  }
  function renderDiscounts() {
    el.title.textContent = 'مدیریت کدهای تخفیف و هدایا';
    el.sub.textContent = 'ساخت کد تخفیف یا شارژ کیف پول با ۳ حالت نمایش و محدودیت صفحه و ۲۴ ساعته';
    if (!state.discList) state.discList = loadDiscounts();
    const list = state.discList;
    const TARGET_PAGES = [
      { id: 'all', label: 'همه صفحات سایت' },
      { id: 'home', label: 'صفحه اصلی (لندینگ)' },
      { id: 'shop', label: 'فروشگاه (همه)' },
      { id: 'shop:food', label: 'فروشگاه — غذا و خوراک' },
      { id: 'shop:med', label: 'فروشگاه — مکمل غذایی' },
      { id: 'shop:toy', label: 'فروشگاه — اسباب‌بازی' },
      { id: 'shop:gear', label: 'فروشگاه — قفس و لوازم' },
      { id: 'shop:bird', label: 'فروشگاه — فروش پرنده' },
      { id: 'shop:pack', label: 'فروشگاه — پک ویژه' },
      { id: 'course', label: 'صفحه دوره‌ها' },
      { id: 'articles', label: 'مقالات و آموزش رایگان' },
      { id: 'cart', label: 'سبد خرید' }
    ];

    if (state.discEditIdx != null) {
      const idx = state.discEditIdx;
      const D = idx === -1 ? {
        id: 'd_' + Date.now(),
        active: true,
        rewardType: 'code',
        code: 'GIFT20',
        percent: 20,
        walletAmount: 50000,
        modes: { topBar: false, popup: true, corner: false },
        pages: ['all'],
        barText: '🎉 کد تخفیف ویژه! <strong>۲۰٪ تخفیف</strong> با کد:',
        barBtnText: 'کپی کد',
        barHours: 24,
        barBg: '#E8823C',
        barColor: '#FFFFFF',
        delaySec: 3,
        title: 'هدیه اولین خرید شما',
        desc: 'کد زیر را کپی کنید یا هدیه کیف پول خود را دریافت نمایید.',
        bgColor: '#12261D',
        accentColor: '#E8823C',
        textColor: '#FFFFFF',
        minCartEnabled: false,
        minCartAmount: 200000,
        userScope: 'all',
        targetUsers: [],
        itemScope: 'all',
        targetCats: [],
        targetItems: []
      } : JSON.parse(JSON.stringify(list[idx]));
      const modes = D.modes || {};
      const pages = Array.isArray(D.pages) ? D.pages : ['all'];
      const userScope = D.userScope || 'all';
      const targetUsers = Array.isArray(D.targetUsers) ? D.targetUsers : [];
      const itemScope = D.itemScope || 'all';
      const targetCats = Array.isArray(D.targetCats) ? D.targetCats : [];
      const targetItems = Array.isArray(D.targetItems) ? D.targetItems : [];

      let allUsers = [];
      try {
        const uMap = JSON.parse(localStorage.getItem('tooti-users') || '{}') || {};
        if (!uMap['seyed@zibaparandeh.com']) {
          uMap['seyed@zibaparandeh.com'] = { first: 'سید', last: 'کاربر', email: 'seyed@zibaparandeh.com', phone: '' };
        }
        allUsers = Object.keys(uMap).map(function (k) {
          const u = uMap[k] || {};
          const name = [u.first || '', u.last || ''].join(' ').trim() || u.name || k;
          return { key: k, label: name + (k !== name ? ' (' + k + ')' : '') };
        });
      } catch (e) {}
      if (!allUsers.length) allUsers = [{ key: 'seyed@zibaparandeh.com', label: 'سید کاربر (seyed@zibaparandeh.com)' }];

      const shopCats = (loadShopPage().categories || []).filter(function (c) { return c.id !== 'all'; }).map(function (c) {
        return { id: 'shop:' + c.id, label: 'فروشگاه: ' + c.label };
      });
      const courseCats = (loadCoursePage('course').categories || []).filter(function (c) { return c.id !== 'all'; }).map(function (c) {
        return { id: 'course:' + c.id, label: 'دوره: ' + c.label };
      });
      const allTargetCats = shopCats.concat(courseCats);

      const allCatalogItems = (DB.products || []).map(function (p) {
        return { key: 'p:' + p.id, name: p.title || p.name || '', cat: 'shop:' + (p.cat || 'food'), kind: 'محصول' };
      }).concat((DB.courses || []).map(function (c) {
        return { key: 'c:' + c.id, name: c.title || c.name || '', cat: 'course:' + (c.cat || 'parrot'), kind: 'دوره' };
      }));

      el.stage.innerHTML = '<div class="section-toolbar"><button type="button" class="btn-ghost" id="dcBack">بازگشت به لیست</button>' +
        '<button type="button" class="btn-primary" id="dcSave">ذخیره کد / هدیه</button></div>' +
        '<div class="up-card" style="margin-bottom:14px">' +
          '<h3 class="ld-h" style="margin:0 0 12px">نوع پاداش و وضعیت</h3>' +
          '<label class="bulk-all" style="margin-bottom:12px"><input type="checkbox" id="dcActive"' + (D.active !== false ? ' checked' : '') + '> فعال باشد</label>' +
          '<div class="modal-grid-2">' +
            '<div class="field"><label>نوع تخفیف / هدیه</label><select class="form-control" id="dcRewardType">' +
              '<option value="code"' + (D.rewardType !== 'wallet' ? ' selected' : '') + '>کد تخفیف (درصدی)</option>' +
              '<option value="wallet"' + (D.rewardType === 'wallet' ? ' selected' : '') + '>مبلغ شارژ کیف پول کاربر (تومان)</option>' +
            '</select></div>' +
            '<div class="field" id="dcCodeWrap"' + (D.rewardType === 'wallet' ? ' hidden' : '') + '><label>کد تخفیف</label><input class="form-control" dir="ltr" id="dcCode" value="' + esc(D.code || '') + '"></div>' +
            '<div class="field" id="dcPctWrap"' + (D.rewardType === 'wallet' ? ' hidden' : '') + '><label>درصد تخفیف</label><input class="form-control" type="number" min="1" max="100" id="dcPercent" value="' + esc(String(D.percent || 15)) + '"></div>' +
            '<div class="field" id="dcWalWrap"' + (D.rewardType !== 'wallet' ? ' hidden' : '') + '><label>مبلغ شارژ کیف پول (تومان)</label><input class="form-control" type="number" min="1000" step="1000" id="dcWalletAmt" value="' + esc(String(D.walletAmount || 50000)) + '"></div>' +
          '</div>' +
        '</div>' +
        '<div class="up-card" style="margin-bottom:14px">' +
          '<h3 class="ld-h" style="margin:0 0 10px">حالت‌های نمایش و تکرار (می‌توانید چند حالت را هم‌زمان تیک بزنید)</h3>' +
          '<div style="display:flex;gap:18px;flex-wrap:wrap;margin-bottom:12px">' +
            '<label class="bulk-all"><input type="checkbox" id="dcMTop"' + (modes.topBar ? ' checked' : '') + '> نوار بالای صفحه</label>' +
            '<label class="bulk-all"><input type="checkbox" id="dcMPop"' + (modes.popup ? ' checked' : '') + '> پاپ‌آپ گلس‌مورفیسم وسط صفحه</label>' +
            '<label class="bulk-all"><input type="checkbox" id="dcMCor"' + (modes.corner ? ' checked' : '') + '> کارت جمع‌وجور گوشه سایت</label>' +
          '</div>' +
          '<div class="field" style="max-width:340px;margin:0"><label>تکرار نمایش بعد از رفرش صفحه</label><select class="form-control" id="dcShowFreq">' +
            '<option value="cooldown24"' + (D.showFreq !== 'always' ? ' selected' : '') + '>فقط یک‌بار (تا ۲۴ ساعت بعد نمایش نده)</option>' +
            '<option value="always"' + (D.showFreq === 'always' ? ' selected' : '') + '>هر بار با رفرش شدن صفحه نمایش بده</option>' +
          '</select></div>' +
        '</div>' +
        '<div class="up-card" style="margin-bottom:14px">' +
          '<h3 class="ld-h" style="margin:0 0 10px">صفحات هدف (کجا نمایش داده شود؟)</h3>' +
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(195px,1fr));gap:8px">' +
            TARGET_PAGES.map(function (pg) {
              return '<label class="bulk-all" style="padding:8px 10px;border:1px solid var(--border);border-radius:10px">' +
                '<input type="checkbox" data-dc-pg="' + pg.id + '"' + (pages.indexOf(pg.id) !== -1 ? ' checked' : '') + '> ' + esc(pg.label) +
              '</label>';
            }).join('') +
          '</div>' +
        '</div>' +
        '<div class="up-card" style="margin-bottom:14px">' +
          '<h3 class="ld-h" style="margin:0 0 10px">شرایط اعمال کد تخفیف (حداقل خرید، کاربران، دسته‌ها و محصولات)</h3>' +
          '<div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px;padding:10px 12px;border:1px solid var(--border);border-radius:12px">' +
            '<label class="bulk-all" style="margin:0"><input type="checkbox" id="dcMinEnabled"' + (D.minCartEnabled ? ' checked' : '') + '> حداقل مبلغ سبد خرید اعمال شود</label>' +
            '<input class="form-control" type="number" min="0" step="10000" id="dcMinAmount" style="width:170px" value="' + esc(String(D.minCartAmount || 200000)) + '" placeholder="حداقل مبلغ (تومان)"' + (!D.minCartEnabled ? ' disabled' : '') + '>' +
          '</div>' +
          '<div class="modal-grid-2" style="margin-bottom:12px">' +
            '<div class="field"><label>محدوده کاربران</label><select class="form-control" id="dcUserScope">' +
              '<option value="all"' + (userScope === 'all' ? ' selected' : '') + '>عمومی (همه کاربران)</option>' +
              '<option value="specific"' + (userScope === 'specific' ? ' selected' : '') + '>کاربران مشخص</option>' +
            '</select></div>' +
            '<div class="field"><label>محدوده محصولات و دسته‌ها</label><select class="form-control" id="dcItemScope">' +
              '<option value="all"' + (itemScope === 'all' ? ' selected' : '') + '>همه محصولات و دوره‌ها</option>' +
              '<option value="cats"' + (itemScope === 'cats' ? ' selected' : '') + '>دسته‌بندی‌های مشخص (غذا، دارو، دوره‌ها…)</option>' +
              '<option value="items"' + (itemScope === 'items' ? ' selected' : '') + '>محصولات یا دوره‌های مشخص</option>' +
            '</select></div>' +
          '</div>' +
          '<div id="dcUserBox"' + (userScope !== 'specific' ? ' hidden' : '') + ' style="margin-bottom:12px;padding:12px;border:1px solid var(--border);border-radius:12px">' +
            '<input class="form-control" id="dcUserSearch" placeholder="جستجوی نام، موبایل یا ایمیل کاربر…" style="margin-bottom:8px">' +
            '<div id="dcUserList" style="max-height:160px;overflow:auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:6px">' +
              allUsers.map(function (u) {
                return '<label class="bulk-all" data-u-row="' + esc(u.label.toLowerCase()) + '" style="padding:6px 8px;border:1px solid var(--border);border-radius:8px;font-size:12.5px">' +
                  '<input type="checkbox" data-dc-u="' + esc(u.key) + '"' + (targetUsers.indexOf(u.key) !== -1 ? ' checked' : '') + '> ' + esc(u.label) +
                '</label>';
              }).join('') +
            '</div>' +
          '</div>' +
          '<div id="dcCatBox"' + (itemScope !== 'cats' ? ' hidden' : '') + ' style="margin-bottom:12px;padding:12px;border:1px solid var(--border);border-radius:12px">' +
            '<input class="form-control" id="dcCatSearch" placeholder="جستجوی دسته‌بندی (غذا، دارو، اسباب‌بازی، دوره…)" style="margin-bottom:8px">' +
            '<div id="dcCatList" style="max-height:170px;overflow:auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:6px">' +
              allTargetCats.map(function (c) {
                return '<label class="bulk-all" data-c-row="' + esc(c.label.toLowerCase()) + '" style="padding:6px 8px;border:1px solid var(--border);border-radius:8px;font-size:12.5px">' +
                  '<input type="checkbox" data-dc-cat="' + esc(c.id) + '"' + (targetCats.indexOf(c.id) !== -1 ? ' checked' : '') + '> ' + esc(c.label) +
                '</label>';
              }).join('') +
            '</div>' +
          '</div>' +
          '<div id="dcItemBox"' + (itemScope !== 'items' ? ' hidden' : '') + ' style="padding:12px;border:1px solid var(--border);border-radius:12px">' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px">' +
              '<input class="form-control" id="dcItemSearch" placeholder="جستجوی نام محصول یا دوره…" style="flex:1;min-width:180px">' +
              '<select class="form-control" id="dcItemCatFilter" style="width:auto;min-width:180px"><option value="all">همه دسته‌ها</option>' +
                allTargetCats.map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.label) + '</option>'; }).join('') +
              '</select>' +
              '<button type="button" class="btn-ghost" id="dcItemToggleCat">انتخاب / لغو همه این دسته</button>' +
            '</div>' +
            '<div id="dcItemList" style="max-height:210px;overflow:auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:6px">' +
              allCatalogItems.map(function (it) {
                return '<label class="bulk-all" data-i-row="' + esc(it.name.toLowerCase()) + '" data-i-cat="' + esc(it.cat) + '" style="padding:6px 8px;border:1px solid var(--border);border-radius:8px;font-size:12.5px">' +
                  '<input type="checkbox" data-dc-item="' + esc(it.key) + '"' + (targetItems.indexOf(it.key) !== -1 ? ' checked' : '') + '> ' +
                  '<span>' + esc(it.name) + ' <small style="opacity:.65">(' + esc(it.kind) + ')</small></span>' +
                '</label>';
              }).join('') +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="up-card" style="margin-bottom:14px">' +
          '<h3 class="ld-h" style="margin:0 0 12px">تنظیمات نوار بالای صفحه</h3>' +
          '<div class="modal-grid-2">' +
            '<div class="field"><label>متن نوار بالا</label><input class="form-control" id="dcBarText" value="' + esc(D.barText || '') + '"></div>' +
            '<div class="field"><label>متن دکمه</label><input class="form-control" id="dcBarBtn" value="' + esc(D.barBtnText || 'کپی کد') + '"></div>' +
            '<div class="field"><label>مدت تایمر (ساعت)</label><input class="form-control" type="number" min="1" id="dcBarHours" value="' + esc(String(D.barHours || 36)) + '"></div>' +
            '<div class="field"><label>رنگ‌های نوار بالا</label><div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">' +
              '<label style="display:inline-flex;align-items:center;gap:6px;font-size:12px"><span>پس‌زمینه:</span><input type="color" id="dcBarBg" value="' + esc(D.barBg || '#E8823C') + '"></label>' +
              '<label style="display:inline-flex;align-items:center;gap:6px;font-size:12px"><span>متن:</span><input type="color" id="dcBarCol" value="' + esc(D.barColor || '#FFFFFF') + '"></label>' +
            '</div></div>' +
          '</div>' +
        '</div>' +
        '<div class="up-card">' +
          '<h3 class="ld-h" style="margin:0 0 12px">تنظیمات پاپ‌آپ و کارت گوشه سایت (گلس‌مورفیسم)</h3>' +
          '<div class="modal-grid-2">' +
            '<div class="field"><label>تیتر بالا (مثلاً هدیه اولین خرید شما)</label><input class="form-control" id="dcTitle" value="' + esc(D.title || '') + '"></div>' +
            '<div class="field"><label>تأخیر نمایش پس از ورود (ثانیه)</label><input class="form-control" type="number" min="0" max="60" id="dcDelay" value="' + esc(String(D.delaySec != null ? D.delaySec : 3)) + '"></div>' +
          '</div>' +
          '<div class="field"><label>توضیح کوتاه زیر کد/هدیه</label><textarea class="form-control" id="dcDesc" rows="2">' + esc(D.desc || '') + '</textarea></div>' +
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px">' +
            '<label style="display:flex;align-items:center;justify-content:space-between;padding:9px 12px;border:1px solid var(--border);border-radius:10px"><span>پس‌زمینه باکس</span><input type="color" id="dcBgCol" value="' + esc(D.bgColor || '#12261D') + '"></label>' +
            '<label style="display:flex;align-items:center;justify-content:space-between;padding:9px 12px;border:1px solid var(--border);border-radius:10px"><span>تیتر و توضیح</span><input type="color" id="dcTxtCol" value="' + esc(D.textColor || '#FFFFFF') + '"></label>' +
            '<label style="display:flex;align-items:center;justify-content:space-between;padding:9px 12px;border:1px solid var(--border);border-radius:10px"><span>متن کد / مبلغ</span><input type="color" id="dcCodeCol" value="' + esc(D.codeColor || '#FFFFFF') + '"></label>' +
            '<label style="display:flex;align-items:center;justify-content:space-between;padding:9px 12px;border:1px solid var(--border);border-radius:10px"><span>رنگ دکمه و آیکون</span><input type="color" id="dcAccCol" value="' + esc(D.accentColor || '#E8823C') + '"></label>' +
            '<label style="display:flex;align-items:center;justify-content:space-between;padding:9px 12px;border:1px solid var(--border);border-radius:10px"><span>متن دکمه</span><input type="color" id="dcBtnTxtCol" value="' + esc(D.btnTextColor || '#FFFFFF') + '"></label>' +
          '</div>' +
        '</div>';

      document.getElementById('dcBack').addEventListener('click', function () { state.discEditIdx = null; renderDiscounts(); });
      document.getElementById('dcRewardType').addEventListener('change', function () {
        const isWal = this.value === 'wallet';
        document.getElementById('dcCodeWrap').hidden = isWal;
        document.getElementById('dcPctWrap').hidden = isWal;
        document.getElementById('dcWalWrap').hidden = !isWal;
      });
      document.getElementById('dcMinEnabled').addEventListener('change', function () {
        document.getElementById('dcMinAmount').disabled = !this.checked;
      });
      document.getElementById('dcUserScope').addEventListener('change', function () {
        document.getElementById('dcUserBox').hidden = this.value !== 'specific';
      });
      document.getElementById('dcItemScope').addEventListener('change', function () {
        document.getElementById('dcCatBox').hidden = this.value !== 'cats';
        document.getElementById('dcItemBox').hidden = this.value !== 'items';
      });
      document.getElementById('dcUserSearch').addEventListener('input', function () {
        const q = this.value.trim().toLowerCase();
        el.stage.querySelectorAll('#dcUserList [data-u-row]').forEach(function (r) {
          r.style.display = (!q || r.getAttribute('data-u-row').indexOf(q) !== -1) ? '' : 'none';
        });
      });
      document.getElementById('dcCatSearch').addEventListener('input', function () {
        const q = this.value.trim().toLowerCase();
        el.stage.querySelectorAll('#dcCatList [data-c-row]').forEach(function (r) {
          r.style.display = (!q || r.getAttribute('data-c-row').indexOf(q) !== -1) ? '' : 'none';
        });
      });
      function filterDcItems() {
        const q = document.getElementById('dcItemSearch').value.trim().toLowerCase();
        const cat = document.getElementById('dcItemCatFilter').value;
        el.stage.querySelectorAll('#dcItemList [data-i-row]').forEach(function (r) {
          const okQ = !q || r.getAttribute('data-i-row').indexOf(q) !== -1;
          const okC = cat === 'all' || r.getAttribute('data-i-cat') === cat;
          r.style.display = (okQ && okC) ? '' : 'none';
        });
      }
      document.getElementById('dcItemSearch').addEventListener('input', filterDcItems);
      document.getElementById('dcItemCatFilter').addEventListener('change', filterDcItems);
      document.getElementById('dcItemToggleCat').addEventListener('click', function () {
        const visibleCbs = Array.prototype.slice.call(el.stage.querySelectorAll('#dcItemList [data-i-row]'))
          .filter(function (r) { return r.style.display !== 'none'; })
          .map(function (r) { return r.querySelector('input'); })
          .filter(Boolean);
        const allChecked = visibleCbs.length && visibleCbs.every(function (cb) { return cb.checked; });
        visibleCbs.forEach(function (cb) { cb.checked = !allChecked; });
      });
      document.getElementById('dcSave').addEventListener('click', function () {
        const selPages = [];
        el.stage.querySelectorAll('[data-dc-pg]:checked').forEach(function (cb) { selPages.push(cb.getAttribute('data-dc-pg')); });
        if (!selPages.length) selPages.push('all');
        const selUsers = [];
        el.stage.querySelectorAll('[data-dc-u]:checked').forEach(function (cb) { selUsers.push(cb.getAttribute('data-dc-u')); });
        const selCats = [];
        el.stage.querySelectorAll('[data-dc-cat]:checked').forEach(function (cb) { selCats.push(cb.getAttribute('data-dc-cat')); });
        const selItems = [];
        el.stage.querySelectorAll('[data-dc-item]:checked').forEach(function (cb) { selItems.push(cb.getAttribute('data-dc-item')); });
        const next = {
          id: D.id,
          active: document.getElementById('dcActive').checked,
          rewardType: document.getElementById('dcRewardType').value,
          code: (document.getElementById('dcCode').value || 'TOOTI').trim().toUpperCase(),
          percent: Math.min(100, Math.max(1, Number(document.getElementById('dcPercent').value) || 15)),
          walletAmount: Math.max(1000, Number(document.getElementById('dcWalletAmt').value) || 50000),
          modes: {
            topBar: document.getElementById('dcMTop').checked,
            popup: document.getElementById('dcMPop').checked,
            corner: document.getElementById('dcMCor').checked
          },
          showFreq: document.getElementById('dcShowFreq').value,
          pages: selPages,
          minCartEnabled: document.getElementById('dcMinEnabled').checked,
          minCartAmount: Math.max(0, Number(document.getElementById('dcMinAmount').value) || 0),
          userScope: document.getElementById('dcUserScope').value,
          targetUsers: selUsers,
          itemScope: document.getElementById('dcItemScope').value,
          targetCats: selCats,
          targetItems: selItems,
          barText: document.getElementById('dcBarText').value,
          barBtnText: document.getElementById('dcBarBtn').value.trim() || 'کپی کد',
          barHours: Math.max(1, Number(document.getElementById('dcBarHours').value) || 36),
          barBg: document.getElementById('dcBarBg').value,
          barColor: document.getElementById('dcBarCol').value,
          title: document.getElementById('dcTitle').value.trim() || 'هدیه ویژه شما',
          delaySec: Math.max(0, Number(document.getElementById('dcDelay').value) || 0),
          desc: document.getElementById('dcDesc').value.trim(),
          bgColor: document.getElementById('dcBgCol').value,
          accentColor: document.getElementById('dcAccCol').value,
          textColor: document.getElementById('dcTxtCol').value,
          codeColor: document.getElementById('dcCodeCol').value,
          btnTextColor: document.getElementById('dcBtnTxtCol').value
        };
        if (idx === -1) list.unshift(next);
        else list[idx] = next;
        saveDiscounts(list);
        state.discEditIdx = null;
        showToast('کد تخفیف / هدیه ذخیره و فعال شد');
        renderDiscounts();
      });
      return;
    }

    if (state.discTab === 'headerBanner') {
      const hbList = loadHeaderBanners();
      if (state.hbEditIdx != null) {
        const hbIdx = state.hbEditIdx;
        const HB = hbIdx === -1 ? defaultHeaderBanner() : JSON.parse(JSON.stringify(hbList[hbIdx]));
        const hbPages = Array.isArray(HB.pages) ? HB.pages : ['all'];
        let hbPrevMode = 'desktop';

        function renderHbPreview() {
          const isMob = hbPrevMode === 'mobile';
          const frameW = isMob ? '320px' : '100%';
          const barH = isMob ? '42px' : '60px';
          const bgStyle = HB.bgType === 'solid'
            ? (HB.color1 || '#ef4444')
            : 'linear-gradient(' + (HB.gradAngle != null ? HB.gradAngle : 135) + 'deg, ' + (HB.color1 || '#ef4444') + ', ' + (HB.color2 || '#f97316') + ')';
          let inner = '';
          if (HB.mode === 'image') {
            inner = HB.img
              ? '<img src="' + esc(HB.img) + '" alt="" style="display:block;width:100%;height:auto;max-height:' + barH + ';object-fit:contain;margin:0 auto">'
              : '<div style="width:100%;height:' + barH + ';background:#e5e7eb;color:#475569;display:grid;place-items:center;font-size:' + (isMob ? '11.5px' : '13px') + ';font-weight:700">تصویر بنر هدر را آپلود کنید (' + (isMob ? 'موبایل' : 'ارتفاع ۶۰px دسکتاپ') + ')</div>';
          } else {
            inner = '<div style="width:100%;min-height:' + barH + ';padding:' + (isMob ? '6px 36px' : '8px 44px') + ';background:' + bgStyle + ';color:' + esc(HB.textColor || '#ffffff') + ';display:flex;align-items:center;justify-content:center;gap:' + (isMob ? '6px' : '12px') + ';text-align:center;font-size:' + (isMob ? '11.5px' : '14px') + ';font-weight:800;box-sizing:border-box">' +
              '<span>' + esc(HB.text || '') + '</span>' +
              (HB.btnText ? '<span style="padding:' + (isMob ? '2px 8px' : '4px 12px') + ';border-radius:999px;background:rgba(255,255,255,.22);font-size:' + (isMob ? '10.5px' : '12px') + ';white-space:nowrap">' + esc(HB.btnText) + '</span>' : '') +
            '</div>';
          }
          return '<div style="width:' + frameW + ';margin:0 auto;border-radius:' + (isMob ? '22px' : '14px') + ';overflow:hidden;border:' + (isMob ? '6px solid #1e293b' : '1px solid var(--border)') + ';background:#faf6ee">' +
            '<div style="position:relative;width:100%">' +
              inner +
              (HB.closeMode !== 'fixed' && HB.closable !== false ? '<span style="position:absolute;top:50%;left:' + (isMob ? '8px' : '14px') + ';transform:translateY(-50%);width:' + (isMob ? '20px' : '24px') + ';height:' + (isMob ? '20px' : '24px') + ';border-radius:50%;background:rgba(15,23,42,.55);color:#fff;display:grid;place-items:center;font-size:' + (isMob ? '11px' : '12px') + ';font-weight:800">✕</span>' : '') +
            '</div>' +
            '<div style="padding:' + (isMob ? '10px 12px' : '12px 20px') + ';background:#fff;border-bottom:1px solid #e2e8f0;display:flex;align-items:center;justify-content:space-between">' +
              '<div style="height:18px;width:90px;background:#2d6a4f;border-radius:6px"></div>' +
              '<div style="display:flex;gap:8px"><div style="height:14px;width:44px;background:#cbd5e1;border-radius:6px"></div><div style="height:14px;width:44px;background:#cbd5e1;border-radius:6px"></div></div>' +
            '</div>' +
            '<div style="height:' + (isMob ? '70px' : '90px') + ';padding:14px;display:grid;place-items:center;color:#64748b;font-size:12px">محتوای سایت زیر هدر</div>' +
          '</div>';
        }

        el.stage.innerHTML = '<div class="section-toolbar">' +
          '<button type="button" class="btn-ghost" id="hbBack">← بازگشت به لیست بنرهای هدر</button>' +
          '<button type="button" class="btn-primary" id="hbSave">ذخیره بنر هدر</button></div>' +
          '<div class="up-card" style="margin-bottom:14px">' +
            '<div class="modal-grid-2">' +
              '<div class="field"><label>عنوان بنر (فقط برای پنل مدیریت)</label><input class="form-control" id="hbTitle" value="' + esc(HB.title || '') + '"></div>' +
              '<div class="field"><label>وضعیت نمایش</label><label class="bulk-all" style="margin-top:6px"><input type="checkbox" id="hbActive"' + (HB.active !== false ? ' checked' : '') + '> بنر هدر فعال باشد</label></div>' +
              '<div class="field"><label>نوع بنر هدر</label><select class="form-control" id="hbMode">' +
                '<option value="image"' + (HB.mode !== 'color' ? ' selected' : '') + '>آپلود تصویر بنر (تمام‌عرض، بدون برش)</option>' +
                '<option value="color"' + (HB.mode === 'color' ? ' selected' : '') + '>رنگ / گرادینت + متن دلخواه</option>' +
              '</select></div>' +
              '<div class="field"><label>لینک کلیک روی بنر (اختیاری)</label><input class="form-control" dir="ltr" id="hbLink" value="' + esc(HB.link || '') + '" placeholder="https://... یا shop.html"></div>' +
            '</div>' +
            '<div class="field"><label>حالت نمایش و بستن بنر</label><select class="form-control" id="hbCloseMode">' +
              '<option value="cooldown24"' + ((HB.closeMode || (HB.closable === false ? 'fixed' : 'cooldown24')) === 'cooldown24' ? ' selected' : '') + '>قابل بستن — پس از بستن تا ۲۴ ساعت نمایش نده</option>' +
              '<option value="fixed"' + ((HB.closeMode || (HB.closable === false ? 'fixed' : 'cooldown24')) === 'fixed' ? ' selected' : '') + '>ثابت — بدون دکمه بستن (اجازه بستن ندهد)</option>' +
            '</select></div>' +
            '<div id="hbImgBox"' + (HB.mode === 'color' ? ' hidden' : '') + ' style="margin-top:10px;padding-top:10px;border-top:1px dashed var(--border)">' +
              '<div class="field"><label>آپلود تصویر بنر هدر (عرض کل صفحه، بدون برش)</label>' +
                '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">' +
                  '<label class="btn-ghost q-file" style="margin:0">انتخاب تصویر بنر<input type="file" id="hbFile" accept="image/*,.svg" hidden></label>' +
                  '<button type="button" class="btn-ghost" id="hbRm" style="color:#c1121f"' + (!HB.img ? ' hidden' : '') + '>حذف تصویر</button>' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<div id="hbColBox"' + (HB.mode !== 'color' ? ' hidden' : '') + ' style="margin-top:10px;padding-top:10px;border-top:1px dashed var(--border)">' +
              '<div class="modal-grid-2">' +
                '<div class="field"><label>متن بنر هدر</label><input class="form-control" id="hbText" value="' + esc(HB.text || '') + '"></div>' +
                '<div class="field"><label>متن دکمه کوتاه (اختیاری)</label><input class="form-control" id="hbBtnText" value="' + esc(HB.btnText || '') + '" placeholder="مثلاً مشاهده"></div>' +
                '<div class="field"><label>نوع پس‌زمینه</label><select class="form-control" id="hbBgType">' +
                  '<option value="gradient"' + (HB.bgType !== 'solid' ? ' selected' : '') + '>گرادینت دو رنگ</option>' +
                  '<option value="solid"' + (HB.bgType === 'solid' ? ' selected' : '') + '>تک‌رنگ ساده</option>' +
                '</select></div>' +
                '<div class="field"><label>زاویه گرادینت (درجه)</label><input class="form-control" type="number" min="0" max="360" id="hbAngle" value="' + esc(String(HB.gradAngle != null ? HB.gradAngle : 135)) + '"></div>' +
              '</div>' +
              '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px">' +
                '<label style="display:flex;align-items:center;justify-content:space-between;padding:9px 12px;border:1px solid var(--border);border-radius:10px"><span>رنگ اول</span><input type="color" id="hbCol1" value="' + esc(HB.color1 || '#ef4444') + '"></label>' +
                '<label id="hbCol2Wrap"' + (HB.bgType === 'solid' ? ' hidden' : '') + ' style="display:flex;align-items:center;justify-content:space-between;padding:9px 12px;border:1px solid var(--border);border-radius:10px"><span>رنگ دوم</span><input type="color" id="hbCol2" value="' + esc(HB.color2 || '#f97316') + '"></label>' +
                '<label style="display:flex;align-items:center;justify-content:space-between;padding:9px 12px;border:1px solid var(--border);border-radius:10px"><span>رنگ متن</span><input type="color" id="hbTxtCol" value="' + esc(HB.textColor || '#ffffff') + '"></label>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="up-card" style="margin-bottom:14px">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px">' +
              '<h3 class="ld-h" style="margin:0">پیش‌نمایش زنده بنر بالای هدر</h3>' +
              '<div class="act-group">' +
                '<button type="button" class="btn-primary" id="hbPrevDesk">دسکتاپ (۶۰px)</button>' +
                '<button type="button" class="btn-ghost" id="hbPrevMob">موبایل</button>' +
              '</div>' +
            '</div>' +
            '<div id="hbPreviewStage">' + renderHbPreview() + '</div>' +
          '</div>' +
          '<div class="up-card">' +
            '<h3 class="ld-h" style="margin:0 0 10px">صفحات هدف (در کدام صفحات نمایش داده شود؟)</h3>' +
            '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(195px,1fr));gap:8px">' +
              TARGET_PAGES.map(function (pg) {
                return '<label class="bulk-all" style="padding:8px 10px;border:1px solid var(--border);border-radius:10px">' +
                  '<input type="checkbox" data-hb-pg="' + pg.id + '"' + (hbPages.indexOf(pg.id) !== -1 ? ' checked' : '') + '> ' + esc(pg.label) +
                '</label>';
              }).join('') +
            '</div>' +
          '</div>';

        function refreshHbPreview() {
          const st = document.getElementById('hbPreviewStage');
          if (st) st.innerHTML = renderHbPreview();
        }
        document.getElementById('hbBack').addEventListener('click', function () { state.hbEditIdx = null; renderDiscounts(); });
        document.getElementById('hbPrevDesk').addEventListener('click', function () {
          hbPrevMode = 'desktop';
          this.className = 'btn-primary';
          document.getElementById('hbPrevMob').className = 'btn-ghost';
          refreshHbPreview();
        });
        document.getElementById('hbPrevMob').addEventListener('click', function () {
          hbPrevMode = 'mobile';
          this.className = 'btn-primary';
          document.getElementById('hbPrevDesk').className = 'btn-ghost';
          refreshHbPreview();
        });
        document.getElementById('hbMode').addEventListener('change', function () {
          HB.mode = this.value;
          document.getElementById('hbImgBox').hidden = HB.mode === 'color';
          document.getElementById('hbColBox').hidden = HB.mode !== 'color';
          refreshHbPreview();
        });
        document.getElementById('hbCloseMode').addEventListener('change', function () {
          HB.closeMode = this.value;
          HB.closable = this.value !== 'fixed';
          refreshHbPreview();
        });
        document.getElementById('hbFile').addEventListener('change', function (e) {
          const f = e.target.files && e.target.files[0]; if (!f) return;
          readFileAsUrl(f, function (src) {
            HB.img = src;
            document.getElementById('hbRm').hidden = false;
            refreshHbPreview();
          });
        });
        document.getElementById('hbRm').addEventListener('click', function () {
          HB.img = '';
          this.hidden = true;
          refreshHbPreview();
        });
        document.getElementById('hbBgType').addEventListener('change', function () {
          HB.bgType = this.value;
          document.getElementById('hbCol2Wrap').hidden = HB.bgType === 'solid';
          refreshHbPreview();
        });
        ['hbText', 'hbBtnText', 'hbAngle', 'hbCol1', 'hbCol2', 'hbTxtCol'].forEach(function (id) {
          const inp = document.getElementById(id);
          if (!inp) return;
          inp.addEventListener('input', function () {
            HB.text = document.getElementById('hbText').value;
            HB.btnText = document.getElementById('hbBtnText').value;
            HB.gradAngle = Number(document.getElementById('hbAngle').value) || 135;
            HB.color1 = document.getElementById('hbCol1').value;
            HB.color2 = document.getElementById('hbCol2').value;
            HB.textColor = document.getElementById('hbTxtCol').value;
            refreshHbPreview();
          });
        });
        document.getElementById('hbSave').addEventListener('click', function () {
          const selPages = [];
          el.stage.querySelectorAll('[data-hb-pg]:checked').forEach(function (cb) { selPages.push(cb.getAttribute('data-hb-pg')); });
          if (!selPages.length) selPages.push('all');
          const next = {
            id: HB.id,
            title: document.getElementById('hbTitle').value.trim() || 'بنر هدر',
            active: document.getElementById('hbActive').checked,
            closeMode: document.getElementById('hbCloseMode').value,
            closable: document.getElementById('hbCloseMode').value !== 'fixed',
            mode: document.getElementById('hbMode').value,
            img: HB.img || '',
            link: (document.getElementById('hbLink').value || '').trim(),
            text: document.getElementById('hbText').value,
            btnText: document.getElementById('hbBtnText').value.trim(),
            bgType: document.getElementById('hbBgType').value,
            gradAngle: Number(document.getElementById('hbAngle').value) || 135,
            color1: document.getElementById('hbCol1').value,
            color2: document.getElementById('hbCol2').value,
            textColor: document.getElementById('hbTxtCol').value,
            pages: selPages
          };
          if (next.active && next.mode === 'image' && !next.img) {
            showToast('لطفاً تصویر بنر هدر را آپلود کنید');
            return;
          }
          if (hbIdx === -1) hbList.unshift(next);
          else hbList[hbIdx] = next;
          saveHeaderBanners(hbList);
          state.hbEditIdx = null;
          showToast('بنر هدر ذخیره شد');
          renderDiscounts();
        });
        return;
      }

      const hbCards = hbList.map(function (b, i) {
        const pLabels = (b.pages || ['all']).map(function (pid) {
          const found = TARGET_PAGES.find(function (x) { return x.id === pid; });
          return found ? found.label : pid;
        }).join('، ');
        const bgPreview = b.bgType === 'solid'
          ? (b.color1 || '#ef4444')
          : 'linear-gradient(' + (b.gradAngle != null ? b.gradAngle : 135) + 'deg,' + (b.color1 || '#ef4444') + ',' + (b.color2 || '#f97316') + ')';
        const thumb = (b.mode === 'image' && b.img)
          ? '<img src="' + esc(b.img) + '" alt="" style="width:84px;height:40px;object-fit:contain;border-radius:8px;border:1px solid var(--border);background:#f8fafc">'
          : '<span style="width:84px;height:40px;border-radius:8px;background:' + bgPreview + ';display:grid;place-items:center;color:' + esc(b.textColor || '#fff') + ';font-size:11px;font-weight:800">متنی</span>';
        return '<div class="up-card" style="margin-bottom:12px;display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap">' +
          '<div style="display:flex;align-items:center;gap:12px">' + thumb +
            '<div>' +
              '<div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">' +
                '<strong>' + esc(b.title || 'بنر هدر') + '</strong>' +
                '<span class="count-badge" style="' + (b.active !== false ? 'background:#e3f0e6;color:#1b7a54' : 'background:#fee2e2;color:#b91c1c') + '">' + (b.active !== false ? 'فعال' : 'غیرفعال') + '</span>' +
              '</div>' +
              '<div style="font-size:12.5px;color:var(--text-muted)">صفحات: ' + esc(pLabels) + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="act-group">' +
            '<button type="button" class="btn-ghost" data-hb-tog="' + i + '">' + (b.active !== false ? 'غیرفعال' : 'فعال') + '</button>' +
            '<button type="button" class="btn-ghost" data-hb-edit="' + i + '">ویرایش</button>' +
            '<button type="button" class="act-btn is-del" data-hb-del="' + i + '">×</button>' +
          '</div>' +
        '</div>';
      }).join('');

      el.stage.innerHTML = '<div class="section-toolbar">' +
        '<div class="act-group">' +
          '<button type="button" class="btn-ghost" id="dcTabCodes">کدهای تخفیف و هدایا</button>' +
          '<button type="button" class="btn-ghost" id="dcTabBanners">بنر پاپ‌آپی</button>' +
          '<button type="button" class="btn-primary" id="dcTabHeaderBanner">بنر هدر</button>' +
        '</div>' +
        '<button type="button" class="btn-primary" id="hbAdd">' + ICONS.plus + ' افزودن بنر هدر</button></div>' +
        (hbCards || '<div class="placeholder-box"><h2>بنر هدری ثبت نشده است</h2><p>با دکمه «افزودن بنر هدر» می‌توانید برای صفحات مختلف بنرهای جداگانه تنظیم کنید.</p></div>');

      document.getElementById('dcTabCodes').addEventListener('click', function () { state.discTab = 'codes'; state.hbEditIdx = null; renderDiscounts(); });
      document.getElementById('dcTabBanners').addEventListener('click', function () { state.discTab = 'banners'; state.hbEditIdx = null; renderDiscounts(); });
      document.getElementById('hbAdd').addEventListener('click', function () { state.hbEditIdx = -1; renderDiscounts(); });
      el.stage.querySelectorAll('[data-hb-edit]').forEach(function (b) {
        b.addEventListener('click', function () { state.hbEditIdx = Number(b.getAttribute('data-hb-edit')); renderDiscounts(); });
      });
      el.stage.querySelectorAll('[data-hb-tog]').forEach(function (b) {
        b.addEventListener('click', function () {
          const idx = Number(b.getAttribute('data-hb-tog'));
          hbList[idx].active = hbList[idx].active === false;
          saveHeaderBanners(hbList);
          renderDiscounts();
        });
      });
      el.stage.querySelectorAll('[data-hb-del]').forEach(function (b) {
        b.addEventListener('click', function () {
          hbList.splice(Number(b.getAttribute('data-hb-del')), 1);
          saveHeaderBanners(hbList);
          renderDiscounts();
        });
      });
      return;
    }

    if (state.discTab === 'banners') {
      const bList = loadBannerPopups();
      if (state.bpopEditIdx != null) {
        const bIdx = state.bpopEditIdx;
        const B = bIdx === -1 ? {
          id: 'bp_' + Date.now(),
          active: true,
          title: 'بنر پاپ‌آپ جدید',
          img: '',
          link: '',
          delaySec: 2,
          backdropDark: 58,
          backdropBlur: 8,
          pages: ['all']
        } : JSON.parse(JSON.stringify(bList[bIdx]));
        const bPages = Array.isArray(B.pages) ? B.pages : ['all'];
        let prevMode = 'desktop';

        function renderPreviewHtml() {
          const isMob = prevMode === 'mobile';
          const dark = Math.min(95, Math.max(0, Number(B.backdropDark != null ? B.backdropDark : 58)));
          const blur = Math.min(24, Math.max(0, Number(B.backdropBlur != null ? B.backdropBlur : 8)));
          const frameW = isMob ? '300px' : '100%';
          const frameH = isMob ? '520px' : '360px';
          const imgEl = B.img
            ? '<img src="' + esc(B.img) + '" alt="" style="display:block;width:100%;height:auto;max-height:' + (isMob ? '330px' : '240px') + ';object-fit:contain;border-radius:16px">'
            : '<div style="width:' + (isMob ? '240px' : '340px') + ';height:160px;border-radius:16px;background:rgba(255,255,255,.14);border:1.5px dashed rgba(255,255,255,.45);display:grid;place-items:center;color:#fff;font-size:13px">تصویر بنر را آپلود کنید</div>';
          return '<div style="width:' + frameW + ';height:' + frameH + ';margin:0 auto;border-radius:' + (isMob ? '26px' : '16px') + ';overflow:hidden;border:' + (isMob ? '6px solid #1e293b' : '1px solid var(--border)') + ';position:relative;background:linear-gradient(135deg,#f8f5ee 0%,#dbece3 55%,#c2dfd0 100%)">' +
            '<div style="padding:18px;opacity:.7;pointer-events:none">' +
              '<div style="height:26px;width:45%;background:#2d6a4f;border-radius:8px;margin-bottom:12px"></div>' +
              '<div style="display:grid;grid-template-columns:repeat(' + (isMob ? '2' : '3') + ',1fr);gap:10px">' +
                '<div style="height:90px;background:#fff;border-radius:12px"></div>' +
                '<div style="height:90px;background:#fff;border-radius:12px"></div>' +
                (isMob ? '' : '<div style="height:90px;background:#fff;border-radius:12px"></div>') +
              '</div>' +
            '</div>' +
            '<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px;background:rgba(8,22,16,' + (dark / 100).toFixed(2) + ');backdrop-filter:blur(' + blur + 'px);-webkit-backdrop-filter:blur(' + blur + 'px)">' +
              '<div style="position:relative;max-width:' + (isMob ? '250px' : '420px') + ';border-radius:16px;overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,.45)">' +
                '<span style="position:absolute;top:8px;left:8px;width:28px;height:28px;border-radius:50%;background:rgba(15,23,42,.7);color:#fff;border:1px solid rgba(255,255,255,.35);display:grid;place-items:center;font-size:13px;font-weight:800">✕</span>' +
                imgEl +
              '</div>' +
              '<span style="margin-top:10px;color:#fff;font-size:13px;font-weight:800;cursor:default">بستن</span>' +
            '</div>' +
          '</div>';
        }

        el.stage.innerHTML = '<div class="section-toolbar">' +
          '<button type="button" class="btn-ghost" id="bpBack">← بازگشت به بنرهای پاپ‌آپی</button>' +
          '<button type="button" class="btn-primary" id="bpSave">ذخیره بنر پاپ‌آپی</button></div>' +
          '<div class="up-card" style="margin-bottom:14px">' +
            '<div class="modal-grid-2">' +
              '<div class="field"><label>عنوان بنر (فقط برای پنل مدیریت)</label><input class="form-control" id="bpTitle" value="' + esc(B.title || '') + '"></div>' +
              '<div class="field"><label>وضعیت نمایش</label><label class="bulk-all" style="margin-top:6px"><input type="checkbox" id="bpActive"' + (B.active !== false ? ' checked' : '') + '> بنر فعال باشد</label></div>' +
              '<div class="field"><label>لینک کلیک روی بنر (اختیاری)</label><input class="form-control" dir="ltr" id="bpLink" value="' + esc(B.link || '') + '" placeholder="https://... یا shop.html"></div>' +
              '<div class="field"><label>تأخیر نمایش پس از ورود به صفحه (ثانیه)</label><input class="form-control" type="number" min="0" max="60" id="bpDelay" value="' + esc(String(B.delaySec != null ? B.delaySec : 2)) + '"></div>' +
            '</div>' +
            '<div class="field"><label>آپلود تصویر بنر (عیناً در پاپ‌آپ نمایش داده می‌شود)</label>' +
              '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">' +
                '<label class="btn-ghost q-file" style="margin:0">انتخاب تصویر بنر<input type="file" id="bpFile" accept="image/*,.svg" hidden></label>' +
                '<button type="button" class="btn-ghost" id="bpRm" style="color:#c1121f"' + (!B.img ? ' hidden' : '') + '>حذف تصویر</button>' +
                '<small class="disc-hint" style="margin:0">اگر کاربر بنر را ببندد، تا ۲۴ ساعت در همان صفحه دوباره نمایش داده نمی‌شود.</small>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="up-card" style="margin-bottom:14px">' +
            '<h3 class="ld-h" style="margin:0 0 12px">تنظیم افکت پس‌زمینه (تیره شدن و مات شدن)</h3>' +
            '<div class="modal-grid-2">' +
              '<div class="field"><label>میزان تیره شدن پس‌زمینه: <strong id="bpDarkVal">' + toFaNum(B.backdropDark != null ? B.backdropDark : 58) + '٪</strong></label>' +
                '<input type="range" id="bpDark" min="0" max="90" step="2" value="' + esc(String(B.backdropDark != null ? B.backdropDark : 58)) + '" style="width:100%"></div>' +
              '<div class="field"><label>میزان مات شدن (Blur) پس‌زمینه: <strong id="bpBlurVal">' + toFaNum(B.backdropBlur != null ? B.backdropBlur : 8) + 'px</strong></label>' +
                '<input type="range" id="bpBlur" min="0" max="24" step="1" value="' + esc(String(B.backdropBlur != null ? B.backdropBlur : 8)) + '" style="width:100%"></div>' +
            '</div>' +
          '</div>' +
          '<div class="up-card" style="margin-bottom:14px">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px">' +
              '<h3 class="ld-h" style="margin:0">پیش‌نمایش زنده بنر پاپ‌آپی</h3>' +
              '<div class="act-group">' +
                '<button type="button" class="btn-primary" id="bpPrevDesk">دسکتاپ</button>' +
                '<button type="button" class="btn-ghost" id="bpPrevMob">موبایل</button>' +
              '</div>' +
            '</div>' +
            '<div id="bpPreviewStage">' + renderPreviewHtml() + '</div>' +
          '</div>' +
          '<div class="up-card">' +
            '<h3 class="ld-h" style="margin:0 0 10px">صفحات هدف (در کدام صفحات نمایش داده شود؟)</h3>' +
            '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(195px,1fr));gap:8px">' +
              TARGET_PAGES.map(function (pg) {
                return '<label class="bulk-all" style="padding:8px 10px;border:1px solid var(--border);border-radius:10px">' +
                  '<input type="checkbox" data-bp-pg="' + pg.id + '"' + (bPages.indexOf(pg.id) !== -1 ? ' checked' : '') + '> ' + esc(pg.label) +
                '</label>';
              }).join('') +
            '</div>' +
          '</div>';

        function refreshPreview() {
          const st = document.getElementById('bpPreviewStage');
          if (st) st.innerHTML = renderPreviewHtml();
        }
        document.getElementById('bpBack').addEventListener('click', function () { state.bpopEditIdx = null; renderDiscounts(); });
        document.getElementById('bpPrevDesk').addEventListener('click', function () {
          prevMode = 'desktop';
          this.className = 'btn-primary';
          document.getElementById('bpPrevMob').className = 'btn-ghost';
          refreshPreview();
        });
        document.getElementById('bpPrevMob').addEventListener('click', function () {
          prevMode = 'mobile';
          this.className = 'btn-primary';
          document.getElementById('bpPrevDesk').className = 'btn-ghost';
          refreshPreview();
        });
        document.getElementById('bpDark').addEventListener('input', function () {
          B.backdropDark = Number(this.value);
          document.getElementById('bpDarkVal').textContent = toFaNum(B.backdropDark) + '٪';
          refreshPreview();
        });
        document.getElementById('bpBlur').addEventListener('input', function () {
          B.backdropBlur = Number(this.value);
          document.getElementById('bpBlurVal').textContent = toFaNum(B.backdropBlur) + 'px';
          refreshPreview();
        });
        document.getElementById('bpFile').addEventListener('change', function (e) {
          const f = e.target.files && e.target.files[0]; if (!f) return;
          readFileAsUrl(f, function (src) {
            B.img = src;
            document.getElementById('bpRm').hidden = false;
            refreshPreview();
          });
        });
        document.getElementById('bpRm').addEventListener('click', function () {
          B.img = '';
          this.hidden = true;
          refreshPreview();
        });
        document.getElementById('bpSave').addEventListener('click', function () {
          if (!B.img) { showToast('لطفاً تصویر بنر را آپلود کنید'); return; }
          const selPages = [];
          el.stage.querySelectorAll('[data-bp-pg]:checked').forEach(function (cb) { selPages.push(cb.getAttribute('data-bp-pg')); });
          if (!selPages.length) selPages.push('all');
          const next = {
            id: B.id,
            active: document.getElementById('bpActive').checked,
            title: document.getElementById('bpTitle').value.trim() || 'بنر پاپ‌آپ',
            img: B.img,
            link: (document.getElementById('bpLink').value || '').trim(),
            delaySec: Math.max(0, Number(document.getElementById('bpDelay').value) || 0),
            backdropDark: Math.min(90, Math.max(0, Number(document.getElementById('bpDark').value) || 0)),
            backdropBlur: Math.min(24, Math.max(0, Number(document.getElementById('bpBlur').value) || 0)),
            pages: selPages
          };
          if (bIdx === -1) bList.unshift(next);
          else bList[bIdx] = next;
          saveBannerPopups(bList);
          state.bpopEditIdx = null;
          showToast('بنر پاپ‌آپی ذخیره شد');
          renderDiscounts();
        });
        return;
      }

      const bCards = bList.map(function (b, i) {
        const pLabels = (b.pages || ['all']).map(function (pid) {
          const found = TARGET_PAGES.find(function (x) { return x.id === pid; });
          return found ? found.label : pid;
        }).join('، ');
        return '<div class="up-card" style="margin-bottom:12px;display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap">' +
          '<div style="display:flex;align-items:center;gap:12px">' +
            (b.img ? '<img src="' + esc(b.img) + '" alt="" style="width:68px;height:46px;object-fit:cover;border-radius:10px;border:1px solid var(--border)">' : '') +
            '<div>' +
              '<div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">' +
                '<strong>' + esc(b.title || 'بنر پاپ‌آپ') + '</strong>' +
                '<span class="count-badge" style="' + (b.active !== false ? 'background:#e3f0e6;color:#1b7a54' : 'background:#fee2e2;color:#b91c1c') + '">' + (b.active !== false ? 'فعال' : 'غیرفعال') + '</span>' +
              '</div>' +
              '<div style="font-size:12.5px;color:var(--text-muted)">صفحات: ' + esc(pLabels) + ' | تاریکی: ' + toFaNum(b.backdropDark != null ? b.backdropDark : 58) + '٪ | ماتی: ' + toFaNum(b.backdropBlur != null ? b.backdropBlur : 8) + 'px</div>' +
            '</div>' +
          '</div>' +
          '<div class="act-group">' +
            '<button type="button" class="btn-ghost" data-bp-tog="' + i + '">' + (b.active !== false ? 'غیرفعال' : 'فعال') + '</button>' +
            '<button type="button" class="btn-ghost" data-bp-edit="' + i + '">ویرایش</button>' +
            '<button type="button" class="act-btn is-del" data-bp-del="' + i + '">×</button>' +
          '</div>' +
        '</div>';
      }).join('');

      el.stage.innerHTML = '<div class="section-toolbar">' +
        '<div class="act-group">' +
          '<button type="button" class="btn-ghost" id="dcTabCodes">کدهای تخفیف و هدایا</button>' +
          '<button type="button" class="btn-primary" id="dcTabBanners">بنر پاپ‌آپی</button>' +
          '<button type="button" class="btn-ghost" id="dcTabHeaderBanner">بنر هدر</button>' +
        '</div>' +
        '<button type="button" class="btn-primary" id="bpAdd">' + ICONS.plus + ' بنر پاپ‌آپی جدید</button></div>' +
        (bCards || '<div class="placeholder-box"><h2>بنر پاپ‌آپی ثبت نشده است</h2><p>با دکمه «بنر پاپ‌آپی جدید» بنر دلخواه خود را اضافه کنید.</p></div>');

      document.getElementById('dcTabCodes').addEventListener('click', function () { state.discTab = 'codes'; state.bpopEditIdx = null; renderDiscounts(); });
      document.getElementById('dcTabHeaderBanner').addEventListener('click', function () { state.discTab = 'headerBanner'; state.bpopEditIdx = null; renderDiscounts(); });
      document.getElementById('bpAdd').addEventListener('click', function () { state.bpopEditIdx = -1; renderDiscounts(); });
      el.stage.querySelectorAll('[data-bp-edit]').forEach(function (b) {
        b.addEventListener('click', function () { state.bpopEditIdx = Number(b.getAttribute('data-bp-edit')); renderDiscounts(); });
      });
      el.stage.querySelectorAll('[data-bp-tog]').forEach(function (b) {
        b.addEventListener('click', function () {
          const idx = Number(b.getAttribute('data-bp-tog'));
          bList[idx].active = bList[idx].active === false;
          saveBannerPopups(bList);
          renderDiscounts();
        });
      });
      el.stage.querySelectorAll('[data-bp-del]').forEach(function (b) {
        b.addEventListener('click', function () {
          bList.splice(Number(b.getAttribute('data-bp-del')), 1);
          saveBannerPopups(bList);
          renderDiscounts();
        });
      });
      return;
    }

    const cards = list.map(function (d, i) {
      const m = d.modes || {};
      const modeBadges = [
        m.topBar ? 'نوار بالا' : '',
        m.popup ? 'پاپ‌آپ' : '',
        m.corner ? 'گوشه سایت' : ''
      ].filter(Boolean).join(' · ') || 'بدون نمایش';
      const rewardTxt = d.rewardType === 'wallet'
        ? 'شارژ کیف پول: ' + toFaNum(d.walletAmount || 0) + ' تومان'
        : 'کد: ' + esc(d.code || '') + ' (' + toFaNum(d.percent || 0) + '٪)';
      return '<div class="up-card" style="margin-bottom:12px;display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap">' +
        '<div>' +
          '<div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">' +
            '<strong>' + esc(d.title || rewardTxt) + '</strong>' +
            '<span class="count-badge" style="' + (d.active !== false ? 'background:#e3f0e6;color:#1b7a54' : 'background:#fee2e2;color:#b91c1c') + '">' + (d.active !== false ? 'فعال' : 'غیرفعال') + '</span>' +
          '</div>' +
          '<div style="font-size:12.5px;color:var(--text-muted)">' + rewardTxt + ' | حالت‌ها: ' + modeBadges + '</div>' +
        '</div>' +
        '<div class="act-group">' +
          '<button type="button" class="btn-ghost" data-dc-tog="' + i + '">' + (d.active !== false ? 'غیرفعال' : 'فعال') + '</button>' +
          '<button type="button" class="btn-ghost" data-dc-edit="' + i + '">ویرایش</button>' +
          '<button type="button" class="act-btn is-del" data-dc-del="' + i + '">×</button>' +
        '</div>' +
      '</div>';
    }).join('');

    el.stage.innerHTML = '<div class="section-toolbar">' +
      '<div class="act-group">' +
        '<button type="button" class="btn-primary" id="dcTabCodes">کدهای تخفیف و هدایا</button>' +
        '<button type="button" class="btn-ghost" id="dcTabBanners">بنر پاپ‌آپی</button>' +
        '<button type="button" class="btn-ghost" id="dcTabHeaderBanner">بنر هدر</button>' +
      '</div>' +
      '<button type="button" class="btn-primary" id="dcAdd">' + ICONS.plus + ' کد تخفیف / هدیه جدید</button></div>' +
      (cards || '<div class="placeholder-box"><h2>کد تخفیفی ثبت نشده است</h2></div>');

    document.getElementById('dcTabBanners').addEventListener('click', function () { state.discTab = 'banners'; state.bpopEditIdx = null; renderDiscounts(); });
    document.getElementById('dcTabHeaderBanner').addEventListener('click', function () { state.discTab = 'headerBanner'; state.bpopEditIdx = null; renderDiscounts(); });

    document.getElementById('dcAdd').addEventListener('click', function () { state.discEditIdx = -1; renderDiscounts(); });
    el.stage.querySelectorAll('[data-dc-edit]').forEach(function (b) {
      b.addEventListener('click', function () { state.discEditIdx = Number(b.getAttribute('data-dc-edit')); renderDiscounts(); });
    });
    el.stage.querySelectorAll('[data-dc-tog]').forEach(function (b) {
      b.addEventListener('click', function () {
        const idx = Number(b.getAttribute('data-dc-tog'));
        list[idx].active = list[idx].active === false;
        saveDiscounts(list);
        renderDiscounts();
      });
    });
    el.stage.querySelectorAll('[data-dc-del]').forEach(function (b) {
      b.addEventListener('click', function () {
        list.splice(Number(b.getAttribute('data-dc-del')), 1);
        saveDiscounts(list);
        renderDiscounts();
      });
    });
  }
  function renderMenus() {
    el.title.textContent = 'منوها';
    el.stage.innerHTML = '<div class="placeholder-box"><h2>منو از مدیریت صفحات سایت تنظیم می‌شود</h2></div>';
  }
  const HF_KEY = 'tooti-hf';
  function defaultHF() {
    return {
      header: {
        brandName: 'طوطی نی نی',
        brandSub: 'دنیای پرنده‌ها',
        logoImg: '',
        showSearch: true,
        showTheme: true,
        showCart: true,
        loginLabel: 'ورود / ثبت‌نام',
        nav: [
          { label: 'صفحه اصلی', href: 'index.html' },
          { label: 'دوره‌ها', href: 'course.html' },
          { label: 'فروشگاه', href: 'shop.html' },
          { label: 'آموزش رایگان', href: 'articles.html' },
          { label: 'تماس با ما', href: 'contact.html' },
          { label: 'درباره ما', href: 'about.html' }
        ]
      },
      footer: {
        brandName: 'طوطی نی نی',
        brandSub: 'دنیای پرنده‌ها',
        logoImg: '',
        aboutText: 'مرجع آموزش، نگهداری و فروشگاه پرندگان؛ از طوطی‌سانان تا ماکیان و پرندگان آبزی. هدف ما پرنده‌های شادتر و سالم‌تر است. 🦜💚',
        socialIg: '#',
        socialTg: '#',
        socialWa: '#',
        socialMail: '#',
        quickTitle: 'دسترسی سریع',
        quickLinks: [
          { label: 'صفحه اصلی', href: 'index.html' },
          { label: 'دوره‌ها', href: 'course.html' },
          { label: 'فروشگاه', href: 'shop.html' },
          { label: 'آموزش رایگان', href: 'articles.html' },
          { label: 'تماس با ما', href: 'contact.html' },
          { label: 'درباره ما', href: 'about.html' }
        ],
        contactTitle: 'تماس با ما',
        address: 'تهران، خیابان پرندگان، پلاک ۱۲ (نمونه)',
        phone: '۰۲۱-۱۲۳۴۵۶۷۸ (نمونه)',
        email: 'info@tootinini.ir (نمونه)',
        hours: 'شنبه تا پنجشنبه، ۹ تا ۱۸',
        enamadShow: true,
        enamadTitle: 'نماد اعتماد',
        enamadImg: '',
        enamadHref: '',
        enamadHtml: '',
        copyText: '© ۱۴۰۵ طوطی نی نی — تمامی حقوق محفوظ است.',
        madeText: 'ساخته شده با 💚 برای پرنده‌ها'
      }
    };
  }
  function loadHF() {
    const d = defaultHF();
    try {
      const s = JSON.parse(localStorage.getItem(HF_KEY) || 'null');
      if (s) {
        if (s.header) {
          Object.assign(d.header, s.header);
          if (Array.isArray(s.header.nav)) d.header.nav = s.header.nav;
        }
        if (s.footer) {
          Object.assign(d.footer, s.footer);
          if (Array.isArray(s.footer.quickLinks)) d.footer.quickLinks = s.footer.quickLinks;
        }
      }
    } catch (e) {}
    return d;
  }
  function saveHF(HF) {
    try { localStorage.setItem(HF_KEY, JSON.stringify(HF)); return true; } catch (e) { return false; }
  }

  function renderHeader() {
    el.title.textContent = 'تنظیمات هدر و فوتر';
    el.sub.textContent = 'بخش مورد نظر را انتخاب کنید و تمام اجزای آن را ویرایش نمایید';
    if (!state.hfDraft) state.hfDraft = loadHF();
    const HF = state.hfDraft;
    const tab = state.hfTab || 'header';
    const H = HF.header;
    const F = HF.footer;

    const switchCards = '<div class="hf-switch-grid">' +
      '<button type="button" class="hf-switch-card' + (tab === 'header' ? ' is-active' : '') + '" data-hf-tab="header">' +
        '<span class="hf-switch-ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/></svg></span>' +
        '<strong>تنظیمات هدر</strong>' +
        '<small>نوار تخفیف، لوگو، دکمه‌ها و منوی اصلی</small>' +
      '</button>' +
      '<button type="button" class="hf-switch-card' + (tab === 'footer' ? ' is-active' : '') + '" data-hf-tab="footer">' +
        '<span class="hf-switch-ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="14" x2="21" y2="14"/></svg></span>' +
        '<strong>تنظیمات فوتر</strong>' +
        '<small>برند، دسترسی سریع، تماس، شبکه‌ها و اینماد</small>' +
      '</button>' +
    '</div>';

    let bodyHtml = '';
    if (tab === 'header') {
      const navRows = (H.nav || []).map(function (it, i) {
        return '<div class="q-row" style="grid-template-columns:1fr 1fr auto">' +
          '<input class="form-control" data-hnav-l="' + i + '" value="' + esc(it.label || '') + '" placeholder="عنوان منو">' +
          '<input class="form-control" dir="ltr" data-hnav-h="' + i + '" value="' + esc(it.href || '') + '" placeholder="لینک (مثلاً shop.html)">' +
          '<div class="act-group"><button type="button" class="act-btn" data-hnav-up="' + i + '">↑</button>' +
          '<button type="button" class="act-btn" data-hnav-dn="' + i + '">↓</button>' +
          '<button type="button" class="act-btn is-del" data-hnav-rm="' + i + '">×</button></div></div>';
      }).join('');
      const hLogoPrev = H.logoImg
        ? '<img src="' + esc(H.logoImg) + '" alt="" style="width:44px;height:44px;object-fit:contain;border-radius:10px;border:1px solid var(--border)">'
        : '<span style="font-size:12px;color:var(--text-muted)">لوگوی پیش‌فرض</span>';
      const hFavPrev = H.faviconImg
        ? '<img src="' + esc(H.faviconImg) + '" alt="" style="width:36px;height:36px;object-fit:contain;border-radius:8px;border:1px solid var(--border)">'
        : '<span style="font-size:12px;color:var(--text-muted)">آیکون پیش‌فرض</span>';
      bodyHtml = '<div class="up-card" style="margin-bottom:14px">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px">' +
          '<h3 class="ld-h" style="margin:0">برند، لوگو، فاوآیکون و دکمه‌های هدر</h3>' +
          '<div style="display:flex;gap:8px">' +
            '<button type="button" class="btn-ghost" id="hfReset">بازگردانی پیش‌فرض</button>' +
            '<button type="button" class="btn-primary" id="hfSaveHeader">ذخیره تنظیمات هدر</button>' +
          '</div>' +
        '</div>' +
        '<div class="modal-grid-2">' +
          '<div class="field"><label>نام سایت (عنوان تب مرورگر)</label><input class="form-control" id="hSiteTitle" value="' + esc(H.siteTitle || H.brandName || '') + '" placeholder="مثلاً طوطی نی نی"></div>' +
          '<div class="field"><label>نام برند در هدر</label><input class="form-control" id="hBrandName" value="' + esc(H.brandName || '') + '"></div>' +
          '<div class="field"><label>زیرعنوان برند</label><input class="form-control" id="hBrandSub" value="' + esc(H.brandSub || '') + '"></div>' +
          '<div class="field"><label>متن دکمه ورود/ثبت‌نام</label><input class="form-control" id="hLoginLabel" value="' + esc(H.loginLabel || '') + '"></div>' +
          '<div class="field"><label>لوگوی هدر</label><div style="display:flex;align-items:center;gap:10px">' + hLogoPrev +
            '<label class="btn-ghost q-file" style="margin:0">آپلود لوگو<input type="file" id="hLogoFile" accept="image/*,.svg" hidden></label>' +
            (H.logoImg ? '<button type="button" class="btn-ghost" style="color:#c1121f" id="hLogoRm">حذف</button>' : '') +
          '</div></div>' +
          '<div class="field"><label>فاوآیکون سایت (آیکون تب مرورگر)</label><div style="display:flex;align-items:center;gap:10px">' + hFavPrev +
            '<label class="btn-ghost q-file" style="margin:0">آپلود فاوآیکون<input type="file" id="hFavFile" accept="image/*,.svg,.ico" hidden></label>' +
            (H.faviconImg ? '<button type="button" class="btn-ghost" style="color:#c1121f" id="hFavRm">حذف</button>' : '') +
          '</div></div>' +
        '</div>' +
        '<div style="display:flex;gap:18px;flex-wrap:wrap;margin-top:10px">' +
          '<label class="bulk-all"><input type="checkbox" id="hShowSearch"' + (H.showSearch !== false ? ' checked' : '') + '> نمایش دکمه جستجو</label>' +
          '<label class="bulk-all"><input type="checkbox" id="hShowTheme"' + (H.showTheme !== false ? ' checked' : '') + '> نمایش دکمه تغییر تم</label>' +
          '<label class="bulk-all"><input type="checkbox" id="hShowCart"' + (H.showCart !== false ? ' checked' : '') + '> نمایش سبد خرید</label>' +
        '</div>' +
      '</div>' +
      '<div class="up-card">' +
        '<h3 class="ld-h" style="margin:0 0 12px">لینک‌های منوی اصلی هدر</h3>' +
        '<div class="q-list">' + navRows + '</div>' +
        '<button type="button" class="btn-ghost" id="hNavAdd" style="margin-top:10px">' + ICONS.plus + ' افزودن آیتم منو</button>' +
      '</div>';
    } else {
      const qRows = (F.quickLinks || []).map(function (it, i) {
        return '<div class="q-row" style="grid-template-columns:1fr 1fr auto">' +
          '<input class="form-control" data-fqlink-l="' + i + '" value="' + esc(it.label || '') + '" placeholder="عنوان لینک">' +
          '<input class="form-control" dir="ltr" data-fqlink-h="' + i + '" value="' + esc(it.href || '') + '" placeholder="آدرس لینک">' +
          '<div class="act-group"><button type="button" class="act-btn" data-fqlink-up="' + i + '">↑</button>' +
          '<button type="button" class="act-btn" data-fqlink-dn="' + i + '">↓</button>' +
          '<button type="button" class="act-btn is-del" data-fqlink-rm="' + i + '">×</button></div></div>';
      }).join('');
      const fLogoPrev = F.logoImg
        ? '<img src="' + esc(F.logoImg) + '" alt="" style="width:44px;height:44px;object-fit:contain;border-radius:10px;border:1px solid var(--border)">'
        : '<span style="font-size:12px;color:var(--text-muted)">لوگوی پیش‌فرض</span>';
      const enPrev = F.enamadImg
        ? '<img src="' + esc(F.enamadImg) + '" alt="" style="width:54px;height:54px;object-fit:contain;border-radius:10px;border:1px solid var(--border)">'
        : '<span style="font-size:12px;color:var(--text-muted)">جایگاه پیش‌فرض</span>';
      bodyHtml = '<div class="up-card" style="margin-bottom:14px">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px">' +
          '<h3 class="ld-h" style="margin:0">برند، درباره ما و شبکه‌های اجتماعی فوتر</h3>' +
          '<div style="display:flex;gap:8px">' +
            '<button type="button" class="btn-ghost" id="hfReset">بازگردانی پیش‌فرض</button>' +
            '<button type="button" class="btn-primary" id="hfSaveFooter">ذخیره تنظیمات فوتر</button>' +
          '</div>' +
        '</div>' +
        '<div class="modal-grid-2">' +
          '<div class="field"><label>نام برند فوتر</label><input class="form-control" id="fBrandName" value="' + esc(F.brandName || '') + '"></div>' +
          '<div class="field"><label>زیرعنوان برند فوتر</label><input class="form-control" id="fBrandSub" value="' + esc(F.brandSub || '') + '"></div>' +
        '</div>' +
        '<div class="field"><label>لوگوی فوتر</label><div style="display:flex;align-items:center;gap:10px">' + fLogoPrev +
          '<label class="btn-ghost q-file" style="margin:0">آپلود لوگو<input type="file" id="fLogoFile" accept="image/*,.svg" hidden></label>' +
          (F.logoImg ? '<button type="button" class="btn-ghost" style="color:#c1121f" id="fLogoRm">حذف</button>' : '') +
        '</div></div>' +
        '<div class="field"><label>متن معرفی کوتاه</label><textarea class="form-control" id="fAboutText" rows="2">' + esc(F.aboutText || '') + '</textarea></div>' +
        '<div class="modal-grid-2">' +
          '<div class="field"><label style="display:flex;justify-content:space-between;align-items:center"><span>لینک اینستاگرام</span><label style="display:inline-flex;align-items:center;gap:5px;font-weight:600;cursor:pointer"><input type="checkbox" id="fSocIgOn"' + (F.socialIgOn !== false ? ' checked' : '') + '> فعال</label></label><input class="form-control" dir="ltr" id="fSocIg" value="' + esc(F.socialIg || '') + '"></div>' +
          '<div class="field"><label style="display:flex;justify-content:space-between;align-items:center"><span>لینک تلگرام</span><label style="display:inline-flex;align-items:center;gap:5px;font-weight:600;cursor:pointer"><input type="checkbox" id="fSocTgOn"' + (F.socialTgOn !== false ? ' checked' : '') + '> فعال</label></label><input class="form-control" dir="ltr" id="fSocTg" value="' + esc(F.socialTg || '') + '"></div>' +
          '<div class="field"><label style="display:flex;justify-content:space-between;align-items:center"><span>لینک واتساپ</span><label style="display:inline-flex;align-items:center;gap:5px;font-weight:600;cursor:pointer"><input type="checkbox" id="fSocWaOn"' + (F.socialWaOn !== false ? ' checked' : '') + '> فعال</label></label><input class="form-control" dir="ltr" id="fSocWa" value="' + esc(F.socialWa || '') + '"></div>' +
          '<div class="field"><label style="display:flex;justify-content:space-between;align-items:center"><span>لینک ایمیل (mailto:)</span><label style="display:inline-flex;align-items:center;gap:5px;font-weight:600;cursor:pointer"><input type="checkbox" id="fSocMailOn"' + (F.socialMailOn !== false ? ' checked' : '') + '> فعال</label></label><input class="form-control" dir="ltr" id="fSocMail" value="' + esc(F.socialMailOn === false ? (F.socialMail || '') : (F.socialMail || '')) + '"></div>' +
        '</div>' +
      '</div>' +
      '<div class="up-card" style="margin-bottom:14px">' +
        '<h3 class="ld-h" style="margin:0 0 12px">ستون دسترسی سریع</h3>' +
        '<div class="field"><label>تیتر ستون</label><input class="form-control" id="fQuickTitle" value="' + esc(F.quickTitle || '') + '"></div>' +
        '<div class="q-list">' + qRows + '</div>' +
        '<button type="button" class="btn-ghost" id="fQuickAdd" style="margin-top:10px">' + ICONS.plus + ' افزودن لینک</button>' +
      '</div>' +
      '<div class="up-card" style="margin-bottom:14px">' +
        '<h3 class="ld-h" style="margin:0 0 12px">ستون تماس با ما</h3>' +
        '<div class="modal-grid-2">' +
          '<div class="field"><label>تیتر ستون</label><input class="form-control" id="fContactTitle" value="' + esc(F.contactTitle || '') + '"></div>' +
          '<div class="field"><label>آدرس</label><input class="form-control" id="fAddress" value="' + esc(F.address || '') + '"></div>' +
          '<div class="field"><label>تلفن</label><input class="form-control" id="fPhone" value="' + esc(F.phone || '') + '"></div>' +
          '<div class="field"><label>ایمیل</label><input class="form-control" id="fEmail" value="' + esc(F.email || '') + '"></div>' +
        '</div>' +
        '<div class="field"><label>ساعات کاری</label><input class="form-control" id="fHours" value="' + esc(F.hours || '') + '"></div>' +
      '</div>' +
      '<div class="up-card" style="margin-bottom:14px">' +
        '<h3 class="ld-h" style="margin:0 0 12px">بخش اینماد (سمت چپ فوتر)</h3>' +
        '<label class="bulk-all" style="margin-bottom:10px"><input type="checkbox" id="fEnamadShow"' + (F.enamadShow !== false ? ' checked' : '') + '> نمایش باکس اینماد در فوتر</label>' +
        '<div class="field"><label>کد HTML اینماد (کد دریافتی از enamad.ir را اینجا پیست کنید)</label>' +
          '<textarea class="form-control" dir="ltr" id="fEnamadHtml" rows="3" placeholder="<a referrerpolicy=\'origin\' target=\'_blank\' href=\'https://trustseal.enamad.ir/?id=...\'><img referrerpolicy=\'origin\' src=\'https://trustseal.enamad.ir/logo.aspx?id=...\' alt=\'\' style=\'cursor:pointer\' code=\'...\'></a>">' + esc(F.enamadHtml || '') + '</textarea>' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:8px">' +
            '<small class="disc-hint" style="margin:0">به‌محض قرار دادن کد و ذخیره، لوگوی اینماد در سمت چپ فوتر نمایش داده می‌شود.</small>' +
            (F.enamadHtml ? '<button type="button" class="btn-ghost" style="color:#c1121f" id="fEnamadHtmlRm">پاک کردن کد</button>' : '') +
          '</div>' +
        '</div>' +
        '<div class="modal-grid-2">' +
          '<div class="field"><label>تیتر باکس اینماد</label><input class="form-control" id="fEnamadTitle" value="' + esc(F.enamadTitle || '') + '"></div>' +
          '<div class="field"><label>لینک تأییدیه (در صورت آپلود دستی تصویر)</label><input class="form-control" dir="ltr" id="fEnamadHref" value="' + esc(F.enamadHref || '') + '" placeholder="https://trustseal.enamad.ir/..."></div>' +
        '</div>' +
        '<div class="field"><label>یا آپلود دستی تصویر لوگو (اختیاری)</label><div style="display:flex;align-items:center;gap:10px">' + enPrev +
          '<label class="btn-ghost q-file" style="margin:0">آپلود تصویر<input type="file" id="fEnamadFile" accept="image/*,.svg" hidden></label>' +
          (F.enamadImg ? '<button type="button" class="btn-ghost" style="color:#c1121f" id="fEnamadRm">حذف تصویر</button>' : '') +
        '</div></div>' +
      '</div>' +
      '<div class="up-card">' +
        '<h3 class="ld-h" style="margin:0 0 12px">نوار کپی‌رایت پایین فوتر</h3>' +
        '<div class="modal-grid-2">' +
          '<div class="field"><label>متن راست (کپی‌رایت)</label><input class="form-control" id="fCopyText" value="' + esc(F.copyText || '') + '"></div>' +
          '<div class="field"><label>متن چپ</label><input class="form-control" id="fMadeText" value="' + esc(F.madeText || '') + '"></div>' +
        '</div>' +
      '</div>';
    }

    el.stage.innerHTML = switchCards + bodyHtml;

    el.stage.querySelectorAll('[data-hf-tab]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.hfTab = b.getAttribute('data-hf-tab');
        renderHeader();
      });
    });

    function harvestHeader() {
      const g = function (i) { return document.getElementById(i); };
      if (g('hSiteTitle')) H.siteTitle = g('hSiteTitle').value.trim();
      if (g('hBrandName')) H.brandName = g('hBrandName').value.trim();
      if (g('hBrandSub')) H.brandSub = g('hBrandSub').value.trim();
      if (g('hLoginLabel')) H.loginLabel = g('hLoginLabel').value.trim();
      if (g('hShowSearch')) H.showSearch = g('hShowSearch').checked;
      if (g('hShowTheme')) H.showTheme = g('hShowTheme').checked;
      if (g('hShowCart')) H.showCart = g('hShowCart').checked;
      (H.nav || []).forEach(function (it, i) {
        const l = el.stage.querySelector('[data-hnav-l="' + i + '"]');
        const h = el.stage.querySelector('[data-hnav-h="' + i + '"]');
        if (l) it.label = l.value.trim() || it.label;
        if (h) it.href = h.value.trim() || '#';
      });
    }
    function harvestFooter() {
      const g = function (i) { return document.getElementById(i); };
      if (g('fBrandName')) F.brandName = g('fBrandName').value.trim();
      if (g('fBrandSub')) F.brandSub = g('fBrandSub').value.trim();
      if (g('fAboutText')) F.aboutText = g('fAboutText').value;
      if (g('fSocIg')) F.socialIg = g('fSocIg').value.trim() || '#';
      if (g('fSocTg')) F.socialTg = g('fSocTg').value.trim() || '#';
      if (g('fSocWa')) F.socialWa = g('fSocWa').value.trim() || '#';
      if (g('fSocMail')) F.socialMail = g('fSocMail').value.trim() || '#';
      if (g('fSocIgOn')) F.socialIgOn = !!g('fSocIgOn').checked;
      if (g('fSocTgOn')) F.socialTgOn = !!g('fSocTgOn').checked;
      if (g('fSocWaOn')) F.socialWaOn = !!g('fSocWaOn').checked;
      if (g('fSocMailOn')) F.socialMailOn = !!g('fSocMailOn').checked;
      if (g('fQuickTitle')) F.quickTitle = g('fQuickTitle').value.trim();
      (F.quickLinks || []).forEach(function (it, i) {
        const l = el.stage.querySelector('[data-fqlink-l="' + i + '"]');
        const h = el.stage.querySelector('[data-fqlink-h="' + i + '"]');
        if (l) it.label = l.value.trim() || it.label;
        if (h) it.href = h.value.trim() || '#';
      });
      if (g('fContactTitle')) F.contactTitle = g('fContactTitle').value.trim();
      if (g('fAddress')) F.address = g('fAddress').value.trim();
      if (g('fPhone')) F.phone = g('fPhone').value.trim();
      if (g('fEmail')) F.email = g('fEmail').value.trim();
      if (g('fHours')) F.hours = g('fHours').value.trim();
      if (g('fEnamadShow')) F.enamadShow = g('fEnamadShow').checked;
      if (g('fEnamadTitle')) F.enamadTitle = g('fEnamadTitle').value.trim();
      if (g('fEnamadHref')) F.enamadHref = g('fEnamadHref').value.trim();
      if (g('fEnamadHtml')) F.enamadHtml = g('fEnamadHtml').value.trim();
      if (g('fCopyText')) F.copyText = g('fCopyText').value;
      if (g('fMadeText')) F.madeText = g('fMadeText').value;
    }

    document.getElementById('hfReset') && document.getElementById('hfReset').addEventListener('click', function () {
      const def = defaultHF();
      if (tab === 'header') HF.header = def.header;
      else HF.footer = def.footer;
      saveHF(HF);
      renderHeader();
      showToast('تنظیمات به حالت پیش‌فرض بازگردانی شد');
    });

    if (tab === 'header') {
      document.getElementById('hfSaveHeader') && document.getElementById('hfSaveHeader').addEventListener('click', function () {
        harvestHeader();
        if (saveHF(HF)) showToast('تنظیمات هدر ذخیره شد');
      });
      document.getElementById('hLogoFile') && document.getElementById('hLogoFile').addEventListener('change', function (e) {
        const f = e.target.files && e.target.files[0]; if (!f) return;
        harvestHeader();
        readFileAsUrl(f, function (src) { H.logoImg = src; renderHeader(); });
      });
      document.getElementById('hLogoRm') && document.getElementById('hLogoRm').addEventListener('click', function () {
        harvestHeader(); H.logoImg = ''; renderHeader();
      });
      document.getElementById('hFavFile') && document.getElementById('hFavFile').addEventListener('change', function (e) {
        const f = e.target.files && e.target.files[0]; if (!f) return;
        harvestHeader();
        readFileAsUrl(f, function (src) { H.faviconImg = src; renderHeader(); });
      });
      document.getElementById('hFavRm') && document.getElementById('hFavRm').addEventListener('click', function () {
        harvestHeader(); H.faviconImg = ''; renderHeader();
      });
      el.stage.querySelectorAll('[data-hnav-up]').forEach(function (b) {
        b.addEventListener('click', function () { harvestHeader(); swapArr(H.nav, Number(b.dataset.hnavUp), Number(b.dataset.hnavUp) - 1); renderHeader(); });
      });
      el.stage.querySelectorAll('[data-hnav-dn]').forEach(function (b) {
        b.addEventListener('click', function () { harvestHeader(); swapArr(H.nav, Number(b.dataset.hnavDn), Number(b.dataset.hnavDn) + 1); renderHeader(); });
      });
      el.stage.querySelectorAll('[data-hnav-rm]').forEach(function (b) {
        b.addEventListener('click', function () { harvestHeader(); H.nav.splice(Number(b.dataset.hnavRm), 1); renderHeader(); });
      });
      document.getElementById('hNavAdd') && document.getElementById('hNavAdd').addEventListener('click', function () {
        harvestHeader(); H.nav.push({ label: 'لینک جدید', href: 'index.html' }); renderHeader();
      });
    } else {
      document.getElementById('hfSaveFooter') && document.getElementById('hfSaveFooter').addEventListener('click', function () {
        harvestFooter();
        if (saveHF(HF)) showToast('تنظیمات فوتر ذخیره شد');
      });
      document.getElementById('fLogoFile') && document.getElementById('fLogoFile').addEventListener('change', function (e) {
        const f = e.target.files && e.target.files[0]; if (!f) return;
        harvestFooter();
        readFileAsUrl(f, function (src) { F.logoImg = src; renderHeader(); });
      });
      document.getElementById('fLogoRm') && document.getElementById('fLogoRm').addEventListener('click', function () {
        harvestFooter(); F.logoImg = ''; renderHeader();
      });
      document.getElementById('fEnamadFile') && document.getElementById('fEnamadFile').addEventListener('change', function (e) {
        const f = e.target.files && e.target.files[0]; if (!f) return;
        harvestFooter();
        readFileAsUrl(f, function (src) { F.enamadImg = src; renderHeader(); });
      });
      document.getElementById('fEnamadRm') && document.getElementById('fEnamadRm').addEventListener('click', function () {
        harvestFooter(); F.enamadImg = ''; renderHeader();
      });
      document.getElementById('fEnamadHtmlRm') && document.getElementById('fEnamadHtmlRm').addEventListener('click', function () {
        harvestFooter(); F.enamadHtml = ''; saveHF(HF); renderHeader();
      });
      el.stage.querySelectorAll('[data-fqlink-up]').forEach(function (b) {
        b.addEventListener('click', function () { harvestFooter(); swapArr(F.quickLinks, Number(b.dataset.fqlinkUp), Number(b.dataset.fqlinkUp) - 1); renderHeader(); });
      });
      el.stage.querySelectorAll('[data-fqlink-dn]').forEach(function (b) {
        b.addEventListener('click', function () { harvestFooter(); swapArr(F.quickLinks, Number(b.dataset.fqlinkDn), Number(b.dataset.fqlinkDn) + 1); renderHeader(); });
      });
      el.stage.querySelectorAll('[data-fqlink-rm]').forEach(function (b) {
        b.addEventListener('click', function () { harvestFooter(); F.quickLinks.splice(Number(b.dataset.fqlinkRm), 1); renderHeader(); });
      });
      document.getElementById('fQuickAdd') && document.getElementById('fQuickAdd').addEventListener('click', function () {
        harvestFooter(); F.quickLinks.push({ label: 'لینک جدید', href: 'index.html' }); renderHeader();
      });
    }
  }
  function seedOrdersIfEmpty() {
    try {
      if (localStorage.getItem('tooti-orders-demo-v2')) return;
      let existing = [];
      try { existing = JSON.parse(localStorage.getItem('tooti-orders') || '[]') || []; } catch (e0) { existing = []; }
      if (!Array.isArray(existing)) existing = [];
      const demo = [
        {
          id: 'ORD-2052',
          status: 'review',
          adminRead: false,
          at: Date.now() - 300000,
          name: 'سید کاربر',
          phone: '09123456789',
          email: 'seyed@zibaparandeh.com',
          user: '09123456789',
          province: 'تهران',
          city: 'تهران',
          street: 'بلوار کشاورز، خیابان فلسطین، پلاک ۱۲، واحد ۴',
          postal: '1415511111',
          payWay: 'کارت به کارت',
          total: 1380000,
          items: [
            { id: 'talk', name: 'آموزش سخن‌گویی طوطی', kind: 'course', qty: 1, price: 890000, img: 'assets/images/cat-parrots.jpg', license: '' },
            { id: 1, name: 'غذای کامل طوطی (پلت)', kind: 'product', qty: 2, price: 185000, img: 'assets/images/prod-pellet.jpg' },
            { id: 7, name: 'اسباب‌بازی چوبی جویدنی', kind: 'product', qty: 1, price: 120000, img: 'assets/images/prod-toy.jpg' }
          ]
        },
        {
          id: 'ORD-2051',
          status: 'review',
          adminRead: false,
          at: Date.now() - 900000,
          name: 'سید کاربر',
          phone: '09123456789',
          email: 'seyed@zibaparandeh.com',
          user: '09123456789',
          payWay: 'پرداخت آنلاین',
          total: 890000,
          items: [
            { id: 'tooti-home', name: 'دوره جامع مسترکلاس طوطی‌سانان', kind: 'course', qty: 1, price: 890000, img: 'assets/images/hero.jpg', license: 'LIC-TOOTI-8942' }
          ]
        },
        {
          id: 'ORD-2053',
          status: 'preparing',
          adminRead: false,
          at: Date.now() - 3600000,
          name: 'سید کاربر',
          phone: '09123456789',
          email: 'seyed@zibaparandeh.com',
          user: '09123456789',
          province: 'تهران',
          city: 'تهران',
          street: 'خیابان ولیعصر، بالاتر از پارک ساعی، پلاک ۴۲',
          postal: '1415563111',
          payWay: 'پرداخت آنلاین',
          total: 335000,
          items: [
            { id: 2, name: 'ارزن مخصوص عروس هلندی', kind: 'product', qty: 2, price: 95000, img: 'assets/images/prod-millet.jpg' },
            { id: 4, name: 'مولتی‌ویتامین پرندگان', kind: 'product', qty: 1, price: 145000, img: 'assets/images/prod-vitamin.jpg' }
          ]
        },
        {
          id: 'ORD-2054',
          status: 'shipped',
          adminRead: true,
          ship: 'تیپاکس',
          trackCode: '248910004512',
          shipDate: '۱۴۰۵/۰۹/۲۲',
          at: Date.now() - 86400000,
          name: 'سید کاربر',
          phone: '09123456789',
          email: 'seyed@zibaparandeh.com',
          user: '09123456789',
          province: 'البرز',
          city: 'کرج',
          street: 'عظیمیه، بلوار شریعتی، کوچه نسترن، پلاک ۸',
          postal: '3155612345',
          payWay: 'پرداخت آنلاین',
          total: 98000,
          items: [
            { id: 5, name: 'شربت کلسیم و ویتامین D', kind: 'product', qty: 1, price: 98000, img: 'assets/images/prod-vitamin.jpg' }
          ]
        }
      ];
      const existingIds = {};
      existing.forEach(function (x) { if (x && x.id) existingIds[String(x.id)] = true; });
      const merged = demo.filter(function (d) { return !existingIds[String(d.id)]; }).concat(existing);
      localStorage.setItem('tooti-orders', JSON.stringify(merged));
      localStorage.setItem('tooti-orders-demo-v2', '1');
    } catch (e) {}
  }

  function isCourseOrderItem(it) {
    if (!it) return false;
    if (it.kind === 'course' || it.type === 'دوره' || it.type === 'course') return true;
    if (it.kind === 'product' || it.type === 'محصول') return false;
    return (DB.courses || []).some(function (c) {
      return (it.id != null && String(c.id) === String(it.id)) || (c.title && c.title === it.name);
    });
  }

  function classifyOrder(o) {
    const items = Array.isArray(o && o.items) ? o.items : [];
    if (!items.length) return 'shop';
    let hasCourse = false;
    let hasShop = false;
    items.forEach(function (it) {
      if (isCourseOrderItem(it)) hasCourse = true;
      else hasShop = true;
    });
    if (hasCourse && !hasShop) return 'courses';
    if (hasShop && !hasCourse) return 'shop';
    return 'mixed';
  }

  function orderPaidTotal(o) {
    if (o && Number(o.total) > 0) return Number(o.total);
    const items = Array.isArray(o && o.items) ? o.items : [];
    const sum = items.reduce(function (s, it) { return s + (Number(it.price) || 0) * (Number(it.qty) || 1); }, 0);
    return Math.max(0, sum - (Number(o && o.walletUsed) || 0));
  }

  function saveAllOrders(orders) {
    try { localStorage.setItem('tooti-orders', JSON.stringify(orders || [])); } catch (e) {}
    updateOrdersNavBadge();
  }

  function updateOrdersNavBadge() {
    seedOrdersIfEmpty();
    const badge = document.getElementById('navOrdersBadge');
    if (!badge) return;
    const orders = loadAllOrders();
    const unread = orders.filter(function (o) { return !o.adminRead; }).length;
    badge.textContent = toFaNum(unread);
    badge.hidden = unread <= 0;
  }

  function pushUserNotif(title, body, sub) {
    if (typeof window.tootiPushNotif === 'function') {
      window.tootiPushNotif({ title: title, body: body || '', sub: sub || '' });
      return;
    }
    try {
      const list = JSON.parse(localStorage.getItem('tooti-site-notifs') || '[]') || [];
      list.unshift({ id: Date.now(), title: title, body: body || '', sub: sub || '', date: '', read: false });
      localStorage.setItem('tooti-site-notifs', JSON.stringify(list));
    } catch (e) {}
  }

  function renderOrders() {
    seedOrdersIfEmpty();
    el.title.textContent = 'سفارشات';
    const orders = loadAllOrders();
    if (!state.ordFilter) state.ordFilter = 'all';
    if (state.ordSearch == null) state.ordSearch = '';
    if (!state.ordSort) state.ordSort = 'newest';

    if (state.ordOpenId) {
      const hit = orders.find(function (x) { return String(x.id) === String(state.ordOpenId); });
      if (hit) {
        if (!hit.adminRead) {
          hit.adminRead = true;
          saveAllOrders(orders);
        }
        return renderOrderDetail(hit, orders);
      }
      state.ordOpenId = null;
    }

    const unreadAll = orders.filter(function (o) { return !o.adminRead; }).length;
    const unreadCourses = orders.filter(function (o) { return !o.adminRead && classifyOrder(o) === 'courses'; }).length;
    const unreadShop = orders.filter(function (o) { return !o.adminRead && classifyOrder(o) === 'shop'; }).length;

    const orderItemCount = function (o) {
      return (o.items || []).reduce(function (s, it) { return s + Math.max(1, Number(it.qty) || 1); }, 0);
    };
    const orderGrandTotal = function (o) {
      return orderPaidTotal(o) + (Number(o.walletUsed) || 0);
    };
    const buildListHtml = function () {
      const q = String(state.ordSearch || '').trim().toLowerCase().replace(/^#/, '');
      const filtered = orders.filter(function (o) {
        if (state.ordFilter !== 'all' && classifyOrder(o) !== state.ordFilter) return false;
        if (!q) return true;
        const hay = [o.id, o.name, o.phone, o.user, o.email].filter(Boolean).join(' ').toLowerCase();
        return hay.indexOf(q) !== -1;
      }).slice();

      filtered.sort(function (a, b) {
        if (state.ordSort === 'oldest') return (a.at || 0) - (b.at || 0);
        if (state.ordSort === 'mostItems') return (orderItemCount(b) - orderItemCount(a)) || ((b.at || 0) - (a.at || 0));
        if (state.ordSort === 'expensive') return (orderGrandTotal(b) - orderGrandTotal(a)) || ((b.at || 0) - (a.at || 0));
        return (b.at || 0) - (a.at || 0);
      });

      const headHtml = '<div class="ord-list-head">' +
        '<span></span>' +
        '<span>سفارش و کاربر</span>' +
        '<span class="ord-head-c">نوع سفارش</span>' +
        '<span class="ord-head-c">تاریخ ثبت</span>' +
        '<span class="ord-head-c">مبلغ</span>' +
        '<span class="ord-head-c">وضعیت</span>' +
        '<span></span>' +
      '</div>';

      return filtered.length ? headHtml + filtered.map(function (o) {
        const kind = classifyOrder(o);
        const kindLbl = kind === 'courses' ? 'دوره' : (kind === 'mixed' ? 'ترکیبی (دوره + فروشگاه)' : 'فروشگاه');
        const unread = !o.adminRead;
        const dt = o.at ? new Date(o.at).toLocaleString('fa-IR', { dateStyle: 'short', timeStyle: 'short' }) : '—';
        const stCls = 'is-' + esc(o.status || 'review');
        return '<div class="ord-row' + (unread ? ' is-unread' : '') + '" data-ord-open="' + esc(o.id) + '">' +
          '<span class="' + (unread ? 'ord-unread-dot' : 'ord-read-dot') + '" title="' + (unread ? 'بررسی‌نشده' : 'بررسی‌شده') + '"></span>' +
          '<div style="min-width:0">' +
            '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">' +
              '<strong>#' + esc(o.id) + ' — ' + esc(o.name || o.phone || o.user || 'کاربر') + '</strong>' +
              (unread ? '<span class="ord-unread-tag" style="margin:0">جدید</span>' : '') +
            '</div>' +
            '<div style="font-size:12px;color:var(--text-muted);margin-top:4px" dir="rtl">' + esc(o.phone || o.email || '') + ' · ' + toFaNum(orderItemCount(o)) + ' قلم</div>' +
          '</div>' +
          '<div class="ord-col-type"><span class="up-pill">' + kindLbl + '</span></div>' +
          '<div class="ord-col-date" dir="ltr">' + esc(dt) + '</div>' +
          '<div class="ord-col-price">' + toman(orderGrandTotal(o)) + '</div>' +
          '<div class="ord-col-status"><span class="ord-pill ' + stCls + '">' + esc(orderStatusFa(o.status)) + '</span></div>' +
          '<button type="button" class="btn-ghost" style="padding:6px 12px;font-size:12px;width:100%">جزئیات</button>' +
        '</div>';
      }).join('') : '<div class="up-card"><p class="disc-hint" style="margin:0">سفارشی با این مشخصات یافت نشد.</p></div>';
    };

    const tile = function (key, title, sub, unread, svg) {
      const active = state.ordFilter === key ? ' is-active' : '';
      return '<button type="button" class="ord-tile' + active + '" data-ord-filter="' + key + '">' +
        (unread > 0 ? '<span class="ord-unread-badge">' + toFaNum(unread) + '</span>' : '') +
        '<span class="ord-tile-ico">' + svg + '</span>' +
        '<strong>' + title + '</strong>' +
        '<small>' + sub + '</small>' +
        '</button>';
    };

    el.stage.innerHTML =
      '<div class="ord-filter-tiles">' +
        tile('all', 'همه سفارشات', 'شامل دوره‌ها، فروشگاه و ترکیبی', unreadAll, '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>') +
        tile('courses', 'دوره‌ها', 'فقط سفارشات ثبت‌نام دوره', unreadCourses, '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>') +
        tile('shop', 'فروشگاه', 'فقط سفارشات فیزیکی فروشگاه', unreadShop, '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>') +
      '</div>' +
      '<div class="section-toolbar" style="margin-bottom:14px;gap:10px;flex-wrap:wrap">' +
        '<input type="search" class="form-control" id="ordSearchInp" value="' + esc(state.ordSearch) + '" placeholder="جستجو با نام کاربر، شماره سفارش یا شماره تماس..." style="flex:1;min-width:220px">' +
        '<select class="form-control" id="ordSortSel" style="width:auto;min-width:190px">' +
          '<option value="newest"' + (state.ordSort === 'newest' ? ' selected' : '') + '>جدیدترین</option>' +
          '<option value="oldest"' + (state.ordSort === 'oldest' ? ' selected' : '') + '>قدیمی‌ترین</option>' +
          '<option value="mostItems"' + (state.ordSort === 'mostItems' ? ' selected' : '') + '>بیشترین تعداد قلم</option>' +
          '<option value="expensive"' + (state.ordSort === 'expensive' ? ' selected' : '') + '>گران‌ترین سفارش</option>' +
        '</select>' +
      '</div>' +
      '<div class="ord-list" id="ordListWrap">' + buildListHtml() + '</div>';

    const bindRowClicks = function () {
      el.stage.querySelectorAll('[data-ord-open]').forEach(function (row) {
        row.addEventListener('click', function () {
          state.ordOpenId = row.getAttribute('data-ord-open');
          renderOrders();
        });
      });
    };
    const refreshList = function () {
      const wrap = document.getElementById('ordListWrap');
      if (wrap) { wrap.innerHTML = buildListHtml(); bindRowClicks(); }
    };

    el.stage.querySelectorAll('[data-ord-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.ordFilter = btn.getAttribute('data-ord-filter');
        renderOrders();
      });
    });
    const searchInp = document.getElementById('ordSearchInp');
    if (searchInp) {
      searchInp.addEventListener('input', function () {
        state.ordSearch = searchInp.value;
        refreshList();
      });
    }
    const sortSel = document.getElementById('ordSortSel');
    if (sortSel) {
      sortSel.addEventListener('change', function () {
        state.ordSort = sortSel.value;
        refreshList();
      });
    }
    bindRowClicks();
  }

  function renderOrderDetail(o, orders) {
    const kind = classifyOrder(o);
    const hasShop = kind === 'shop' || kind === 'mixed';
    const dt = o.at ? new Date(o.at).toLocaleString('fa-IR', { dateStyle: 'medium', timeStyle: 'short' }) : '—';
    const paidCash = orderPaidTotal(o);
    const walletUsed = Number(o.walletUsed) || 0;
    const totalPaid = paidCash + walletUsed;
    const items = Array.isArray(o.items) ? o.items : [];

    let totalItemDiscount = 0;
    const itemsHtml = items.map(function (it, idx) {
      const isCourse = isCourseOrderItem(it);
      const qty = Math.max(1, Number(it.qty) || 1);
      const catItem = isCourse
        ? (DB.courses || []).find(function (c) { return (it.id != null && String(c.id) === String(it.id)) || c.title === it.name; })
        : findShopProduct(it);
      const unitPrice = Number(it.price) || 0;
      const unitOld = Math.max(unitPrice, Number(it.old) || (catItem && Number(catItem.old)) || unitPrice);
      const hasItemOff = unitOld > unitPrice;
      const offPct = hasItemOff ? Math.round((unitOld - unitPrice) / unitOld * 100) : 0;
      const offTotal = hasItemOff ? (unitOld - unitPrice) * qty : 0;
      totalItemDiscount += offTotal;
      const lineTotal = unitPrice * qty;
      const itemHref = isCourse
        ? ('course-detail.html?id=' + encodeURIComponent(it.id || ''))
        : ('shop.html' + (it.id != null ? ('?id=' + encodeURIComponent(it.id)) : ''));
      const offBadgeHtml = hasItemOff
        ? '<span style="display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:999px;background:#dcfce7;color:#15803d;font-size:11px;font-weight:800">تخفیف ٪' + toFaNum(offPct) + ' (' + toman(offTotal) + ')</span>'
        : '<span style="display:inline-flex;align-items:center;padding:2px 8px;border-radius:999px;background:var(--surface);border:1px solid var(--border);color:var(--text-muted);font-size:11px;font-weight:700">بدون تخفیف</span>';
      let licHtml = '';
      if (isCourse) {
        if (it.license) {
          licHtml = '<div class="ord-lic-box"><span>لایسنس فعال‌شده:</span> <strong dir="ltr" style="color:var(--green-700)">' + esc(it.license) + '</strong></div>';
        } else {
          licHtml = '<div class="ord-lic-box">' +
            '<span style="color:#b45309;font-weight:700">لایسنس خودکار صادر نشده:</span>' +
            '<input class="form-control" id="ordLicInp-' + idx + '" dir="ltr" placeholder="کد لایسنس..." style="width:180px;padding:6px 10px">' +
            '<button type="button" class="btn-ghost" data-lic-gen="' + idx + '" style="padding:6px 10px;font-size:12px">تولید خودکار</button>' +
            '<button type="button" class="btn-primary" data-lic-save="' + idx + '" style="padding:6px 12px;font-size:12px">افزودن و فعال‌سازی</button>' +
          '</div>';
        }
      }
      return '<div class="ord-item-card" data-ord-card="' + idx + '" style="flex-direction:column;align-items:stretch">' +
        '<div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">' +
          '<a href="' + itemHref + '" class="ord-item-link" data-ord-item-idx="' + idx + '" title="مشاهده توضیحات و جزئیات">' +
            '<img src="' + esc(it.img || 'assets/images/hero.jpg') + '" alt="">' +
            '<div style="flex:1;min-width:0"><strong>' + esc(it.name || 'محصول') + '</strong>' +
              '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:4px">' +
                '<span style="font-size:12px;color:var(--text-muted)">' + (isCourse ? 'دوره آموزشی' : 'محصول فروشگاه') + '</span>' +
                offBadgeHtml +
              '</div>' +
            '</div>' +
          '</a>' +
          '<div style="display:flex;align-items:center;gap:6px">' +
            '<span style="font-size:12px;color:var(--text-muted)">تعداد:</span>' +
            '<input type="number" class="form-control" min="1" max="999" value="' + qty + '" data-ord-qty="' + idx + '" style="width:68px;padding:4px 8px;font-size:12.5px">' +
            '<button type="button" class="btn-ghost" data-ord-qty-save="' + idx + '" style="padding:4px 10px;font-size:11.5px">ثبت</button>' +
          '</div>' +
          '<div style="min-width:105px;text-align:left">' +
            (hasItemOff ? '<del style="display:block;font-size:11.5px;color:var(--text-muted)">' + toman(unitOld * qty) + '</del>' : '') +
            '<strong>' + toman(lineTotal) + '</strong>' +
          '</div>' +
        '</div>' +
        licHtml +
      '</div>';
    }).join('');

    const presetCos = ['تیپاکس', 'پست', 'باربری'];
    const curShipCo = o.ship || 'تیپاکس';
    const isCustomCo = presetCos.indexOf(curShipCo) === -1;

    const statusHtml = '<div class="up-card" style="margin-bottom:14px">' +
      '<h3 style="margin:0 0 12px">' + (hasShop ? 'تعیین وضعیت و ارسال سفارش' : 'وضعیت سفارش') + '</h3>' +
      '<div class="field"><label>وضعیت سفارش</label>' +
      '<select class="form-control" id="ordStatusSel">' +
        ['review', 'confirmed', 'preparing', 'shipped', 'done'].map(function (s) {
          return '<option value="' + s + '"' + ((o.status || 'review') === s ? ' selected' : '') + '>' + orderStatusFa(s) + '</option>';
        }).join('') +
        (o.status === 'cancel' ? '<option value="cancel" selected>لغو شده</option>' : '') +
      '</select></div>' +
      '<div id="ordShipFields"' + (o.status === 'shipped' || o.trackCode || o.shipDate ? '' : ' hidden') + '>' +
        '<div class="field"><label>کد پیگیری / بارنامه</label><input class="form-control" id="ordTrackCode" dir="ltr" value="' + esc(o.trackCode || '') + '" placeholder="مثلاً 248910004512"></div>' +
        '<div class="field"><label>شرکت ارسال‌کننده</label>' +
          '<select class="form-control" id="ordShipCoSel">' +
            presetCos.map(function (c) { return '<option value="' + c + '"' + (!isCustomCo && curShipCo === c ? ' selected' : '') + '>' + c + '</option>'; }).join('') +
            '<option value="__custom__"' + (isCustomCo ? ' selected' : '') + '>سایر (وارد کردن دستی)</option>' +
          '</select>' +
        '</div>' +
        '<div class="field" id="ordShipCoCustomWrap"' + (isCustomCo ? '' : ' hidden') + '><label>نام شرکت (دستی)</label><input class="form-control" id="ordShipCoCustom" value="' + esc(isCustomCo ? curShipCo : '') + '" placeholder="نام شرکت حمل‌ونقل"></div>' +
        '<div class="field"><label>تاریخ ارسال</label><input class="form-control" id="ordShipDate" value="' + esc(o.shipDate || new Date().toLocaleDateString('fa-IR')) + '" placeholder="مثلاً ۱۴۰۵/۰۹/۲۲"></div>' +
      '</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">' +
        '<button type="button" class="btn-primary" id="ordSaveStatus">ذخیره وضعیت</button>' +
        (o.status !== 'cancel' ? '<button type="button" class="btn-ghost" id="ordCancelBtn" style="color:#c1121f">لغو سفارش و بازگشت به کیف پول</button>' : '') +
      '</div>' +
    '</div>';

    const addrStr = [o.province, o.city, o.street].filter(Boolean).join('، ') || '—';
    el.stage.innerHTML =
      '<div class="section-toolbar">' +
        '<button type="button" class="btn-ghost" id="ordBackBtn" style="display:inline-flex;align-items:center;gap:7px;border:1.5px solid var(--border-strong);background:var(--surface);padding:8px 14px;font-weight:700">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" width="18" height="18"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>' +
          '<span>بازگشت به سفارشات</span>' +
        '</button>' +
        '<span class="ord-pill is-' + esc(o.status || 'review') + '">' + esc(orderStatusFa(o.status)) + '</span>' +
      '</div>' +
      '<div class="ord-detail-grid">' +
        '<div>' +
          '<div class="up-card" style="margin-bottom:14px">' +
            '<h3 style="margin:0 0 12px">صورتحساب سفارش #' + esc(o.id) + '</h3>' +
            itemsHtml +
            '<div style="border-top:1px dashed var(--border);padding-top:10px;margin-top:6px;display:flex;flex-direction:column;gap:6px;font-size:13.5px">' +
              (totalItemDiscount > 0 ? '<div style="display:flex;justify-content:space-between;color:#15803d"><span>جمع تخفیف محصولات</span><strong>' + toman(totalItemDiscount) + '</strong></div>' : '') +
              (o.couponCode ? '<div style="display:flex;justify-content:space-between"><span>کد تخفیف اعمال‌شده</span><strong dir="ltr">' + esc(o.couponCode) + '</strong></div>' : '') +
              (walletUsed > 0 ? '<div style="display:flex;justify-content:space-between"><span>پرداخت از کیف پول</span><strong>' + toman(walletUsed) + '</strong></div>' : '') +
              '<div style="display:flex;justify-content:space-between"><span>مبلغ کل پرداخت‌شده</span><strong style="font-size:15px;color:var(--green-700)">' + toman(totalPaid) + '</strong></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div>' +
          statusHtml +
          '<div class="up-card">' +
            '<h3 style="margin:0 0 10px">مشخصات خریدار و پرداخت</h3>' +
            '<div style="display:flex;flex-direction:column;gap:8px;font-size:13px">' +
              '<div><small style="color:var(--text-muted)">نام:</small> <strong>' + esc(o.name || '—') + '</strong></div>' +
              '<div><small style="color:var(--text-muted)">موبایل:</small> <strong dir="ltr">' + esc(o.phone || o.user || '—') + '</strong></div>' +
              '<div><small style="color:var(--text-muted)">ایمیل:</small> <strong dir="ltr">' + esc(o.email || '—') + '</strong></div>' +
              '<div><small style="color:var(--text-muted)">زمان واریز / ثبت:</small> <strong dir="ltr">' + esc(dt) + '</strong></div>' +
              '<div><small style="color:var(--text-muted)">روش پرداخت:</small> <strong>' + esc(o.payWay || 'پرداخت آنلاین') + '</strong></div>' +
              '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">' +
                '<div><small style="color:var(--text-muted)">آدرس:</small> <strong id="ordAddrView">' + esc(addrStr) + '</strong></div>' +
                '<button type="button" class="btn-ghost" id="ordToggleAddrEdit" style="padding:4px 10px;font-size:11.5px">ویرایش آدرس</button>' +
              '</div>' +
              '<div><small style="color:var(--text-muted)">کد پستی:</small> <strong dir="ltr" id="ordPostalView">' + esc(o.postal || '—') + '</strong></div>' +
              '<div id="ordAddrEditBox" hidden style="padding:10px;border:1px dashed var(--border-strong);border-radius:11px;display:flex;flex-direction:column;gap:8px;background:var(--bg)">' +
                '<div class="modal-grid-2">' +
                  '<div class="field" style="margin:0"><label>استان</label><input class="form-control" id="ordEditProv" value="' + esc(o.province || '') + '" placeholder="استان"></div>' +
                  '<div class="field" style="margin:0"><label>شهر</label><input class="form-control" id="ordEditCity" value="' + esc(o.city || '') + '" placeholder="شهر"></div>' +
                '</div>' +
                '<div class="field" style="margin:0"><label>آدرس کامل</label><input class="form-control" id="ordEditStreet" value="' + esc(o.street || '') + '" placeholder="خیابان، کوچه، پلاک..."></div>' +
                '<div class="field" style="margin:0"><label>کد پستی</label><input class="form-control" id="ordEditPostal" dir="ltr" value="' + esc(o.postal || '') + '" placeholder="کد پستی ۱۰ رقمی"></div>' +
                '<button type="button" class="btn-primary" id="ordSaveAddrBtn" style="align-self:flex-start;padding:6px 14px;font-size:12.5px">ذخیره آدرس</button>' +
              '</div>' +
              (o.note ? '<div><small style="color:var(--text-muted)">توضیحات:</small> <strong>' + esc(o.note) + '</strong></div>' : '') +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.getElementById('ordBackBtn').addEventListener('click', function () {
      state.ordOpenId = null;
      renderOrders();
    });

    el.stage.querySelectorAll('[data-ord-item-idx]').forEach(function (lnk) {
      lnk.addEventListener('click', function (e) {
        e.preventDefault();
        el.stage.querySelectorAll('.ord-item-card').forEach(function (c) { c.classList.remove('is-highlighted'); });
        const card = lnk.closest('.ord-item-card');
        if (card) card.classList.add('is-highlighted');
        const idx = Number(lnk.getAttribute('data-ord-item-idx'));
        const it = items[idx];
        if (!it) return;
        const isCourse = isCourseOrderItem(it);
        if (isCourse) {
          const cObj = (DB.courses || []).find(function (c) {
            return (it.id != null && String(c.id) === String(it.id)) || c.title === it.name;
          }) || {};
          const unitP = Number(it.price) || Number(cObj.price) || 0;
          const unitO = Math.max(unitP, Number(it.old) || Number(cObj.old) || unitP);
          const sale = unitO > unitP;
          const siteHref = 'course-detail.html?id=' + encodeURIComponent(it.id || '');
          if (pv && pvBody) {
            pvBody.innerHTML =
              '<div class="pv-grid">' +
                '<div class="pv-visual">' +
                  '<div class="pv-stage" style="grid-template-columns:1fr">' +
                    '<div class="pv-main"><img src="' + esc(cObj.img || it.img || 'assets/images/hero.jpg') + '" alt=""></div>' +
                  '</div>' +
                '</div>' +
                '<aside class="pv-buy">' +
                  '<span class="pv-kicker">دوره آموزشی</span>' +
                  '<h2>' + esc(cObj.title || it.name || 'دوره') + '</h2>' +
                  '<p class="pv-desc">' + esc(cObj.subtitle || cObj.desc || 'دوره تخصصی ویدیویی با پشتیبانی آنلاین.') + '</p>' +
                  '<div class="pv-deal">' +
                    (sale ? '<span class="pv-off">٪' + toFaNum(Math.round((unitO - unitP) / unitO * 100)) + ' تخفیف</span>' : '') +
                    '<div class="pv-price"><strong>' + toman(unitP) + '</strong>' + (sale ? '<del>' + toman(unitO) + '</del>' : '') + '</div>' +
                    (it.license ? '<div class="pv-meta" dir="ltr">لایسنس: ' + esc(it.license) + '</div>' : '') +
                  '</div>' +
                  '<a href="' + siteHref + '" target="_blank" rel="noopener" class="btn-primary" style="display:inline-flex;margin-top:14px;text-decoration:none">مشاهده صفحه دوره در سایت</a>' +
                '</aside>' +
              '</div>';
            pv.hidden = false;
          }
        } else {
          const rawProd = findShopProduct(it);
          const prod = rawProd
            ? Object.assign({}, rawProd, { thumb: rawProd.thumb || rawProd.img || it.img || 'assets/images/prod-pellet.jpg' })
            : {
                id: it.id,
                title: it.name || 'محصول',
                thumb: it.img || 'assets/images/prod-pellet.jpg',
                price: Number(it.price) || 0,
                old: Number(it.old) || Number(it.price) || 0,
                cat: 'food',
                desc: ''
              };
          openProductPreview(prod);
        }
      });
    });

    el.stage.querySelectorAll('[data-ord-qty-save]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const idx = Number(btn.getAttribute('data-ord-qty-save'));
        const inp = el.stage.querySelector('[data-ord-qty="' + idx + '"]');
        const nextQty = Math.max(1, Math.floor(Number(inp && inp.value) || 1));
        if (!o.items[idx]) return;
        o.items[idx].qty = nextQty;
        const sum = o.items.reduce(function (acc, it) { return acc + (Number(it.price) || 0) * Math.max(1, Number(it.qty) || 1); }, 0);
        o.total = Math.max(0, sum - (Number(o.walletUsed) || 0));
        saveAllOrders(orders);
        showToast('تعداد محصول و مبلغ فاکتور به‌روزرسانی شد');
        renderOrders();
      });
    });

    const toggleAddrBtn = document.getElementById('ordToggleAddrEdit');
    const addrEditBox = document.getElementById('ordAddrEditBox');
    if (toggleAddrBtn && addrEditBox) {
      addrEditBox.style.display = 'none';
      toggleAddrBtn.addEventListener('click', function () {
        const willShow = addrEditBox.hidden;
        addrEditBox.hidden = !willShow;
        addrEditBox.style.display = willShow ? 'flex' : 'none';
      });
    }
    const saveAddrBtn = document.getElementById('ordSaveAddrBtn');
    if (saveAddrBtn) {
      saveAddrBtn.addEventListener('click', function () {
        o.province = (document.getElementById('ordEditProv') && document.getElementById('ordEditProv').value.trim()) || '';
        o.city = (document.getElementById('ordEditCity') && document.getElementById('ordEditCity').value.trim()) || '';
        o.street = (document.getElementById('ordEditStreet') && document.getElementById('ordEditStreet').value.trim()) || '';
        o.postal = (document.getElementById('ordEditPostal') && document.getElementById('ordEditPostal').value.trim()) || '';
        saveAllOrders(orders);
        showToast('آدرس سفارش ذخیره شد');
        renderOrders();
      });
    }

    const stSel = document.getElementById('ordStatusSel');
    const shipFields = document.getElementById('ordShipFields');
    const shipCoSel = document.getElementById('ordShipCoSel');
    const shipCoWrap = document.getElementById('ordShipCoCustomWrap');
    if (stSel && shipFields) {
      stSel.addEventListener('change', function () {
        shipFields.hidden = stSel.value !== 'shipped' && !o.trackCode && !o.shipDate;
      });
    }
    if (shipCoSel && shipCoWrap) {
      shipCoSel.addEventListener('change', function () {
        shipCoWrap.hidden = shipCoSel.value !== '__custom__';
      });
    }

    el.stage.querySelectorAll('[data-lic-gen]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const idx = btn.getAttribute('data-lic-gen');
        const inp = document.getElementById('ordLicInp-' + idx);
        if (inp) inp.value = genLicense();
      });
    });

    el.stage.querySelectorAll('[data-lic-save]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const idx = Number(btn.getAttribute('data-lic-save'));
        const inp = document.getElementById('ordLicInp-' + idx);
        const code = inp ? inp.value.trim() : '';
        if (!code) { showToast('کد لایسنس را وارد یا تولید کنید'); return; }
        o.items[idx].license = code;
        saveAllOrders(orders);
        const uKey = o.phone || o.user || o.email;
        if (uKey) {
          patchLiveUser(uKey, function (rec) {
            rec.courses = rec.courses || [];
            const ex = rec.courses.find(function (c) { return String(c.id) === String(o.items[idx].id) || c.title === o.items[idx].name; });
            if (ex) ex.license = code;
            else rec.courses.push({ id: o.items[idx].id, title: o.items[idx].name, img: o.items[idx].img || 'assets/images/hero.jpg', access: 'license', license: code });
            return rec;
          });
        }
        pushUserNotif('لایسنس دوره فعال شد', 'لایسنس دوره «' + (o.items[idx].name || '') + '»: ' + code);
        showToast('لایسنس ثبت و برای کاربر فعال شد');
        renderOrders();
      });
    });

    const saveBtn = document.getElementById('ordSaveStatus');
    if (saveBtn) {
      saveBtn.addEventListener('click', function () {
        const nextStatus = stSel ? stSel.value : o.status;
        o.status = nextStatus;
        if (nextStatus === 'shipped' || (shipFields && !shipFields.hidden)) {
          const coVal = shipCoSel ? shipCoSel.value : 'تیپاکس';
          const customCo = document.getElementById('ordShipCoCustom') ? document.getElementById('ordShipCoCustom').value.trim() : '';
          o.ship = coVal === '__custom__' ? (customCo || 'سایر') : coVal;
          o.trackCode = document.getElementById('ordTrackCode') ? document.getElementById('ordTrackCode').value.trim() : '';
          o.shipDate = document.getElementById('ordShipDate') ? document.getElementById('ordShipDate').value.trim() : '';
        }
        saveAllOrders(orders);
        pushUserNotif('به‌روزرسانی سفارش #' + o.id, 'وضعیت سفارش به «' + orderStatusFa(o.status) + '» تغییر کرد.', o.trackCode ? 'کد پیگیری: ' + o.trackCode + ' (' + (o.ship || '') + ')' : '');
        showToast('وضعیت سفارش ذخیره شد');
        renderOrders();
      });
    }

    const cancelBtn = document.getElementById('ordCancelBtn');
    if (cancelBtn) {
      cancelBtn.addEventListener('click', function () {
        if (!window.confirm('آیا از لغو این سفارش و بازگشت مبلغ به کیف پول کاربر مطمئن هستید؟')) return;
        o.status = 'cancel';
        o.canceledAt = Date.now();
        if (!o.refunded && totalPaid > 0) {
          o.refunded = true;
          const uObj = { key: o.user || o.phone || o.email, phone: o.phone || '', email: o.email || '' };
          const curBal = getUserWallet(uObj);
          setUserWallet(uObj, curBal + totalPaid, 'بازگشت وجه لغو سفارش #' + o.id);
        }
        saveAllOrders(orders);
        pushUserNotif('سفارش #' + o.id + ' لغو شد', 'مبلغ سفارش به کیف پول شما بازگردانده شد.');
        showToast('سفارش لغو و مبلغ به کیف پول کاربر منتقل شد');
        renderOrders();
      });
    }
  }

  function renderLoaderSettings() {
    el.title.textContent = 'تنظیمات صفحه لودینگ و حالت ویرایش';
    let cfg = {
      enabled: true,
      title: 'طوطی نی نی',
      subtitle: 'در حال بارگذاری، لطفاً کمی صبر کنید...',
      durationMs: 420,
      pages: {},
      maintText: 'این صفحه در حال ویرایش و به‌روزرسانی است؛ لطفاً بعداً مراجعه کنید.'
    };
    try {
      const raw = JSON.parse(localStorage.getItem('tooti-loader') || 'null');
      if (raw && typeof raw === 'object') cfg = Object.assign(cfg, raw);
    } catch (e) {}
    if (!cfg.pages || typeof cfg.pages !== 'object') cfg.pages = {};

    const sitePages = [
      { key: 'index.html', label: 'صفحه اصلی (لندینگ)' },
      { key: 'course.html', label: 'دوره‌ها' },
      { key: 'shop.html', label: 'فروشگاه' },
      { key: 'articles.html', label: 'آموزش رایگان و مقالات' },
      { key: 'contact.html', label: 'تماس با ما' },
      { key: 'about.html', label: 'درباره ما' },
      { key: 'cart.html', label: 'سبد خرید' },
      { key: 'account.html', label: 'پنل کاربری' }
    ];

    el.stage.innerHTML =
      '<div class="up-page" style="max-width:760px">' +
        '<div class="up-card" style="margin-bottom:16px">' +
          '<h3 style="margin:0 0 12px">تنظیمات لودینگ اولیه سایت</h3>' +
          '<label style="display:flex;align-items:center;gap:8px;margin-bottom:12px;cursor:pointer;font-weight:700">' +
            '<input type="checkbox" id="ldEnabled"' + (cfg.enabled !== false ? ' checked' : '') + '>' +
            '<span>نمایش صفحه لودینگ هنگام باز شدن صفحات سایت</span>' +
          '</label>' +
          '<div class="modal-grid-2">' +
            '<div class="field"><label>عنوان لودینگ</label><input class="form-control" id="ldTitle" value="' + esc(cfg.title || '') + '"></div>' +
            '<div class="field"><label>تأخیر شروع لودینگ در اینترنت کند (میلی‌ثانیه)</label><input class="form-control" type="number" min="150" max="3000" step="50" id="ldDuration" value="' + esc(String(cfg.durationMs || 300)) + '"></div>' +
          '</div>' +
          '<div class="field"><label>متن لودینگ عادی</label><input class="form-control" id="ldSubtitle" value="' + esc(cfg.subtitle || '') + '"></div>' +
        '</div>' +
        '<div class="up-card">' +
          '<h3 style="margin:0 0 6px">صفحات در حال ویرایش (حالت لودینگ دائم)</h3>' +
          '<p class="disc-hint" style="margin:0 0 12px">تیک هر صفحه‌ای را بزنید، برای کاربران در حالت لودینگ/در حال ویرایش با متن دلخواه شما قفل می‌شود.</p>' +
          '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px;margin-bottom:14px">' +
            sitePages.map(function (pg) {
              const chk = cfg.pages[pg.key] ? ' checked' : '';
              return '<label style="display:flex;align-items:center;gap:8px;padding:10px 12px;border:1px solid var(--border);border-radius:12px;cursor:pointer;background:var(--bg)">' +
                '<input type="checkbox" data-ld-page="' + esc(pg.key) + '"' + chk + '>' +
                '<span style="font-size:13px;font-weight:700">' + esc(pg.label) + '</span>' +
              '</label>';
            }).join('') +
          '</div>' +
          '<div class="field"><label>متن دلخواه صفحات در حال ویرایش</label><textarea class="form-control" id="ldMaintText" rows="3" placeholder="متن دلخواه خود را بنویسید...">' + esc(cfg.maintText || '') + '</textarea></div>' +
          '<div class="modal-foot"><button type="button" class="btn-primary" id="ldSaveBtn">ثبت و ذخیره تنظیمات</button></div>' +
        '</div>' +
      '</div>';

    document.getElementById('ldSaveBtn').addEventListener('click', function () {
      const pagesMap = {};
      el.stage.querySelectorAll('[data-ld-page]').forEach(function (cb) {
        if (cb.checked) pagesMap[cb.getAttribute('data-ld-page')] = true;
      });
      const next = {
        enabled: !!(document.getElementById('ldEnabled') && document.getElementById('ldEnabled').checked),
        title: (document.getElementById('ldTitle') && document.getElementById('ldTitle').value.trim()) || 'طوطی نی نی',
        subtitle: (document.getElementById('ldSubtitle') && document.getElementById('ldSubtitle').value.trim()) || 'در حال بارگذاری...',
        durationMs: Math.max(100, Math.min(5000, Number(document.getElementById('ldDuration') && document.getElementById('ldDuration').value) || 420)),
        pages: pagesMap,
        maintText: (document.getElementById('ldMaintText') && document.getElementById('ldMaintText').value.trim()) || 'این صفحه در حال ویرایش و به‌روزرسانی است.'
      };
      try { localStorage.setItem('tooti-loader', JSON.stringify(next)); } catch (e) {}
      showToast('تنظیمات صفحه لودینگ ذخیره شد');
    });
  }

  function renderSmsSettings() {
    el.title.textContent = 'تنظیمات سامانه پیامکی (sms.ir)';
    let cfg = {
      enabled: false,
      provider: 'sms.ir',
      apiKey: '',
      lineNumber: '',
      otpTemplateId: '',
      orderTemplateId: '',
      paramName: 'CODE',
      sendOnOtp: true,
      sendOnOrder: true,
      sendOnStatus: true,
      rawPaste: ''
    };
    try {
      const raw = JSON.parse(localStorage.getItem('tooti-sms-config') || 'null');
      if (raw && typeof raw === 'object') cfg = Object.assign(cfg, raw);
    } catch (e) {}

    el.stage.innerHTML =
      '<div class="up-page" style="max-width:780px">' +
        '<div class="up-card" style="margin-bottom:16px;border-color:rgba(27,122,84,.35);background:linear-gradient(135deg,rgba(27,122,84,.06),var(--surface))">' +
          '<h3 style="margin:0 0 8px">راهنمای سریع فعال‌سازی ورود با کد یک‌بارمصرف (sms.ir)</h3>' +
          '<ol style="margin:0;padding-right:18px;font-size:13px;line-height:1.9">' +
            '<li><strong>کلید API:</strong> همان کلیدی که ساختید را در کادر <em>کلید دسترسی</em> پایین قرار دهید.</li>' +
            '<li><strong>ساخت قالب (پترن) در پنل sms.ir:</strong> در منوی پنل پیامکی به بخش <strong>ارسال سریع (Verify) ← قالب‌ها</strong> بروید و یک قالب جدید بسازید؛ مثلاً بنویسید: <code dir="ltr">کد ورود شما به طوطی نی نی: #CODE#</code></li>' +
            '<li><strong>شناسه قالب (Template ID):</strong> پس از تأیید قالب، عدد <strong>شناسه قالب</strong> را در کادر <em>شناسه قالب کد تایید</em> وارد کنید. (برای کد تایید نیازی به خرید خط اختصاصی نیست.)</li>' +
          '</ol>' +
        '</div>' +
        '<div class="up-card" style="margin-bottom:16px">' +
          '<h3 style="margin:0 0 6px">چسباندن سریع اطلاعات از sms.ir</h3>' +
          '<p class="disc-hint" style="margin:0 0 10px">کلید API، متن قالب (<code dir="ltr">#CODE#</code>) یا کد JSON دریافتی از <strong dir="ltr">https://sms.ir/</strong> را اینجا پیست کنید تا فیلدها خودکار پر شوند.</p>' +
          '<textarea class="form-control" id="smsQuickPaste" rows="3" dir="ltr" placeholder="کلید API یا کد نمونه sms.ir را اینجا پیست کنید...">' + esc(cfg.rawPaste || '') + '</textarea>' +
          '<div style="display:flex;gap:10px;margin-top:10px;align-items:center">' +
            '<button type="button" class="btn-ghost" id="smsParseBtn">تشخیص خودکار و پر کردن فیلدها</button>' +
            '<span class="disc-hint" id="smsParseMsg" style="margin:0"></span>' +
          '</div>' +
        '</div>' +
        '<div class="up-card">' +
          '<h3 style="margin:0 0 12px">تنظیمات اتصال به sms.ir</h3>' +
          '<label style="display:flex;align-items:center;gap:8px;margin-bottom:14px;cursor:pointer;font-weight:700">' +
            '<input type="checkbox" id="smsEnabled"' + (cfg.enabled ? ' checked' : '') + '>' +
            '<span>فعال‌سازی ارسال پیامک (آماده اتصال به PHP)</span>' +
          '</label>' +
          '<div class="modal-grid-2">' +
            '<div class="field"><label>کلید دسترسی (x-api-key)</label><input class="form-control" id="smsApiKey" dir="ltr" value="' + esc(cfg.apiKey || '') + '" placeholder="کلید دریافتی از sms.ir"></div>' +
            '<div class="field"><label>شناسه قالب کد تایید (templateId)</label><input class="form-control" id="smsOtpTpl" dir="ltr" value="' + esc(cfg.otpTemplateId || '') + '" placeholder="مثلاً 123456"></div>' +
          '</div>' +
          '<div class="modal-grid-2">' +
            '<div class="field"><label>نام متغیر داخل قالب (بدون #)</label><input class="form-control" id="smsParamName" dir="ltr" value="' + esc(cfg.paramName || 'CODE') + '" placeholder="CODE"></div>' +
            '<div class="field"><label>شناسه قالب سفارش (اختیاری)</label><input class="form-control" id="smsOrdTpl" dir="ltr" value="' + esc(cfg.orderTemplateId || '') + '" placeholder="مثلاً 100001"></div>' +
          '</div>' +
          '<div class="field"><label>شماره خط ارسال‌کننده (اختیاری — برای کد تایید نیاز نیست)</label><input class="form-control" id="smsLineNum" dir="ltr" value="' + esc(cfg.lineNumber || '') + '" placeholder="فقط برای پیامک تبلیغاتی/عادی"></div>' +
          '<div style="display:flex;gap:14px;flex-wrap:wrap;margin:12px 0">' +
            '<label style="display:flex;align-items:center;gap:6px;cursor:pointer"><input type="checkbox" id="smsOnOtp"' + (cfg.sendOnOtp !== false ? ' checked' : '') + '><span>ارسال کد تایید ورود/ثبت‌نام</span></label>' +
            '<label style="display:flex;align-items:center;gap:6px;cursor:pointer"><input type="checkbox" id="smsOnOrder"' + (cfg.sendOnOrder !== false ? ' checked' : '') + '><span>پیامک ثبت سفارش جدید</span></label>' +
            '<label style="display:flex;align-items:center;gap:6px;cursor:pointer"><input type="checkbox" id="smsOnStatus"' + (cfg.sendOnStatus !== false ? ' checked' : '') + '><span>پیامک تغییر وضعیت و کد پیگیری</span></label>' +
          '</div>' +
          '<div class="modal-foot"><button type="button" class="btn-primary" id="smsSaveBtn">ذخیره تنظیمات سامانه پیامکی</button></div>' +
        '</div>' +
      '</div>';

    const parsePaste = function () {
      const txt = (document.getElementById('smsQuickPaste') && document.getElementById('smsQuickPaste').value) || '';
      if (!txt.trim()) return;
      let found = 0;
      const apiM = txt.match(/(?:x-api-key|api[_-]?key|apikey)\s*[:=]\s*['"]?([A-Za-z0-9_\-\.=]{12,})['"]?/i)
        || (/^[A-Za-z0-9_\-\.=]{24,80}$/.test(txt.trim()) ? [null, txt.trim()] : null);
      if (apiM && document.getElementById('smsApiKey')) { document.getElementById('smsApiKey').value = apiM[1]; found++; }
      const lineM = txt.match(/(?:line[_-]?number|linenumber|sender|from)\s*[:=]\s*['"]?(\+?\d{6,16})['"]?/i) || txt.match(/\b(3000\d{4,12}|5000\d{4,12}|9000\d{4,12}|1000\d{4,12}|021\d{8}|98\d{10})\b/);
      if (lineM && document.getElementById('smsLineNum')) { document.getElementById('smsLineNum').value = lineM[1]; found++; }
      const tplM = txt.match(/["']?(?:otp[_-]?template[_-]?id|template[_-]?id|templateid)["']?\s*[:=]\s*['"]?(\d{3,12})['"]?/i);
      if (tplM && document.getElementById('smsOtpTpl')) { document.getElementById('smsOtpTpl').value = tplM[1]; found++; }
      const ordM = txt.match(/["']?(?:order[_-]?template[_-]?id)["']?\s*[:=]\s*['"]?(\d{3,12})['"]?/i);
      if (ordM && document.getElementById('smsOrdTpl')) { document.getElementById('smsOrdTpl').value = ordM[1]; found++; }
      const paramM = txt.match(/["']?(?:param(?:eter)?[_-]?name|name)["']?\s*[:=]\s*['"]([A-Za-z0-9_]{2,20})['"]/i) || txt.match(/#([A-Za-z0-9_]{2,20})#/);
      if (paramM && document.getElementById('smsParamName')) { document.getElementById('smsParamName').value = paramM[1]; found++; }
      const msgEl = document.getElementById('smsParseMsg');
      if (msgEl) msgEl.textContent = found ? (toFaNum(found) + ' مورد با موفقیت تشخیص داده شد') : 'الگوی مشخصی یافت نشد؛ فیلدها را دستی بررسی کنید.';
    };

    document.getElementById('smsParseBtn').addEventListener('click', parsePaste);
    document.getElementById('smsQuickPaste').addEventListener('paste', function () { setTimeout(parsePaste, 40); });
    document.getElementById('smsSaveBtn').addEventListener('click', function () {
      const next = {
        enabled: !!(document.getElementById('smsEnabled') && document.getElementById('smsEnabled').checked),
        provider: 'sms.ir',
        apiKey: (document.getElementById('smsApiKey') && document.getElementById('smsApiKey').value.trim()) || '',
        lineNumber: (document.getElementById('smsLineNum') && document.getElementById('smsLineNum').value.trim()) || '',
        otpTemplateId: (document.getElementById('smsOtpTpl') && document.getElementById('smsOtpTpl').value.trim()) || '',
        orderTemplateId: (document.getElementById('smsOrdTpl') && document.getElementById('smsOrdTpl').value.trim()) || '',
        paramName: (document.getElementById('smsParamName') && document.getElementById('smsParamName').value.trim()) || 'CODE',
        sendOnOtp: !!(document.getElementById('smsOnOtp') && document.getElementById('smsOnOtp').checked),
        sendOnOrder: !!(document.getElementById('smsOnOrder') && document.getElementById('smsOnOrder').checked),
        sendOnStatus: !!(document.getElementById('smsOnStatus') && document.getElementById('smsOnStatus').checked),
        rawPaste: (document.getElementById('smsQuickPaste') && document.getElementById('smsQuickPaste').value) || ''
      };
      try { localStorage.setItem('tooti-sms-config', JSON.stringify(next)); } catch (e) {}
      showToast('تنظیمات سامانه پیامکی ذخیره شد');
    });
  }

  function renderOnlineSettings() {
    el.title.textContent = 'تنظیمات سامانه آنلاین و پشتیبانی';
    const defaultScript = '<script type="text/javascript">\n  !function(){var i="7Bm6t8",d=document,g=d.createElement("script"),s="https://www.goftino.com/widget/"+i,l=localStorage.getItem("goftino_"+i);g.type="text/javascript",g.async=!0,g.src=l?s+"?o="+l:s;d.getElementsByTagName("head")[0].appendChild(g);}();\n<\/script>';
    let cfg = {
      goftinoEnabled: true,
      goftinoId: '7Bm6t8',
      goftinoScript: defaultScript,
      telegramUrl: 'https://t.me/tootinini',
      whatsappUrl: 'https://wa.me/989123456789'
    };
    try {
      const raw = JSON.parse(localStorage.getItem('tooti-online-config') || 'null');
      if (raw && typeof raw === 'object') cfg = Object.assign(cfg, raw);
    } catch (e) {}

    el.stage.innerHTML =
      '<div class="up-page" style="max-width:780px">' +
        '<div class="up-card" style="margin-bottom:16px">' +
          '<h3 style="margin:0 0 8px">اتصال گفتگوی آنلاین گفتینو (Goftino)</h3>' +
          '<label style="display:flex;align-items:center;gap:8px;margin-bottom:12px;cursor:pointer;font-weight:700">' +
            '<input type="checkbox" id="onlGoftinoEn"' + (cfg.goftinoEnabled !== false ? ' checked' : '') + '>' +
            '<span>فعال بودن اتصال مستقیم به چت آنلاین گفتینو</span>' +
          '</label>' +
          '<div class="field"><label>کد اسکریپت گفتینو (هر زمان کد جدید گرفتید اینجا پیست کنید)</label>' +
            '<textarea class="form-control" id="onlGoftinoScript" rows="4" dir="ltr">' + esc(cfg.goftinoScript || '') + '</textarea>' +
          '</div>' +
          '<div class="field"><label>شناسه ویجت گفتینو (استخراج خودکار)</label>' +
            '<input class="form-control" id="onlGoftinoId" dir="ltr" value="' + esc(cfg.goftinoId || '7Bm6t8') + '" placeholder="مثلاً 7Bm6t8">' +
          '</div>' +
        '</div>' +
        '<div class="up-card">' +
          '<h3 style="margin:0 0 10px">لینک‌های تلگرام و واتساپ در ویجت پشتیبانی</h3>' +
          '<div class="modal-grid-2">' +
            '<div class="field"><label>لینک تلگرام</label><input class="form-control" id="onlTelegram" dir="ltr" value="' + esc(cfg.telegramUrl || '') + '" placeholder="https://t.me/..."></div>' +
            '<div class="field"><label>لینک واتساپ</label><input class="form-control" id="onlWhatsapp" dir="ltr" value="' + esc(cfg.whatsappUrl || '') + '" placeholder="https://wa.me/..."></div>' +
          '</div>' +
          '<div class="modal-foot"><button type="button" class="btn-primary" id="onlSaveBtn">ذخیره تنظیمات سامانه آنلاین</button></div>' +
        '</div>' +
      '</div>';

    const extractId = function () {
      const s = (document.getElementById('onlGoftinoScript') && document.getElementById('onlGoftinoScript').value) || '';
      const m = s.match(/i\s*=\s*["']([A-Za-z0-9_-]{4,20})["']/) || s.match(/goftino\.com\/widget\/([A-Za-z0-9_-]{4,20})/i);
      if (m && document.getElementById('onlGoftinoId')) document.getElementById('onlGoftinoId').value = m[1];
    };
    document.getElementById('onlGoftinoScript').addEventListener('input', extractId);
    document.getElementById('onlSaveBtn').addEventListener('click', function () {
      extractId();
      const next = {
        goftinoEnabled: !!(document.getElementById('onlGoftinoEn') && document.getElementById('onlGoftinoEn').checked),
        goftinoId: (document.getElementById('onlGoftinoId') && document.getElementById('onlGoftinoId').value.trim()) || '7Bm6t8',
        goftinoScript: (document.getElementById('onlGoftinoScript') && document.getElementById('onlGoftinoScript').value) || '',
        telegramUrl: (document.getElementById('onlTelegram') && document.getElementById('onlTelegram').value.trim()) || '',
        whatsappUrl: (document.getElementById('onlWhatsapp') && document.getElementById('onlWhatsapp').value.trim()) || ''
      };
      try { localStorage.setItem('tooti-online-config', JSON.stringify(next)); } catch (e) {}
      showToast('تنظیمات سامانه آنلاین ذخیره شد');
    });
  }

  function renderPaymentSettings() {
    el.title.textContent = 'تنظیمات درگاه پرداخت و خرید اقساطی';
    let cfg = {
      onlineEnabled: true,
      gateway: 'zarinpal',
      merchantId: '',
      callbackUrl: 'https://tootinini.ir/verify.php',
      sandbox: false,
      cardEnabled: true,
      cardNumber: '۶۰۳۷  ۹۹۷۵  ۸۸۱۲  ۳۳۴۴',
      cardOwner: 'سید روح‌الله حسینی',
      installmentEnabled: true,
      installmentMarkupPct: 30,
      installmentMonths: 4,
      installmentMinCart: 1500000,
      installmentScope: 'all',
      installmentItems: [],
      snappPay: { enabled: true, clientId: '', clientSecret: '', username: '', password: '', sandbox: false },
      digiPay: { enabled: true, clientId: '', clientSecret: '', username: '', password: '', sandbox: false }
    };
    try {
      const raw = JSON.parse(localStorage.getItem('tooti-payment-config') || 'null');
      if (raw && typeof raw === 'object') {
        cfg = Object.assign(cfg, raw);
        cfg.snappPay = Object.assign({ enabled: true, clientId: '', clientSecret: '', username: '', password: '', sandbox: false }, raw.snappPay || {});
        cfg.digiPay = Object.assign({ enabled: true, clientId: '', clientSecret: '', username: '', password: '', sandbox: false }, raw.digiPay || {});
      }
    } catch (e) {}
    if (!Array.isArray(cfg.installmentItems)) cfg.installmentItems = [];
    function getDefaultProviders(c) {
      var defPct = c.installmentMarkupPct != null ? Number(c.installmentMarkupPct) : 30;
      var defM = Number(c.installmentMonths) || 4;
      if (Array.isArray(c.installmentProviders) && c.installmentProviders.length) {
        return c.installmentProviders.map(function (p, i) {
          return Object.assign({
            id: p.id || ('prov-' + i),
            name: 'سرویس اقساطی',
            enabled: true,
            markupPct: defPct,
            months: defM,
            clientId: '', clientSecret: '', username: '', password: ''
          }, p);
        });
      }
      return [
        Object.assign({ id: 'snapppay', name: 'اسنپ‌پی (SnappPay)', enabled: true, markupPct: defPct, months: defM, clientId: '', clientSecret: '', username: '', password: '' }, c.snappPay || {}),
        Object.assign({ id: 'digipay', name: 'دیجی‌پی (DigiPay)', enabled: true, markupPct: defPct, months: defM, clientId: '', clientSecret: '', username: '', password: '' }, c.digiPay || {})
      ];
    }
    var providers = getDefaultProviders(cfg);

    const allCatalog = (DB.products || []).map(function (p) {
      const ck = p.cat || 'food';
      return { key: 'p:' + p.id, name: p.title || p.name || '', kind: CAT_LABELS[ck] || ck || 'محصول', catKey: 'shop:' + ck };
    }).concat((DB.courses || []).map(function (c) {
      return { key: 'c:' + c.id, name: c.title || c.name || '', kind: 'دوره آموزشی', catKey: 'course' };
    }));
    const catGroups = [];
    const catSeen = {};
    allCatalog.forEach(function (it) {
      if (!catSeen[it.catKey]) {
        catSeen[it.catKey] = true;
        catGroups.push({ catKey: it.catKey, label: it.kind });
      }
    });
    const selectedSet = {};
    cfg.installmentItems.forEach(function (k) { selectedSet[String(k)] = true; });

    el.stage.innerHTML =
      '<div class="up-page" style="max-width:860px">' +
        '<div class="up-card" style="margin-bottom:16px">' +
          '<h3 style="margin:0 0 12px">درگاه پرداخت آنلاین (نقدی) و کارت‌به‌کارت</h3>' +
          '<div style="display:flex;gap:16px;flex-wrap:wrap;margin-bottom:12px">' +
            '<label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-weight:700"><input type="checkbox" id="payOnEn"' + (cfg.onlineEnabled !== false ? ' checked' : '') + '><span>فعال بودن درگاه آنلاین</span></label>' +
            '<label style="display:flex;align-items:center;gap:6px;cursor:pointer"><input type="checkbox" id="paySandbox"' + (cfg.sandbox ? ' checked' : '') + '><span>حالت آزمایشی (Sandbox)</span></label>' +
            '<label style="display:flex;align-items:center;gap:6px;cursor:pointer"><input type="checkbox" id="payCardEn"' + (cfg.cardEnabled !== false ? ' checked' : '') + '><span>فعال بودن کارت به کارت</span></label>' +
          '</div>' +
          '<div class="modal-grid-2">' +
            '<div class="field"><label>ارائه‌دهنده درگاه</label><select class="form-control" id="payGw">' +
              '<option value="zarinpal"' + (cfg.gateway === 'zarinpal' ? ' selected' : '') + '>زرین‌پال (Zarinpal)</option>' +
              '<option value="zibal"' + (cfg.gateway === 'zibal' ? ' selected' : '') + '>زیبال (Zibal)</option>' +
              '<option value="idpay"' + (cfg.gateway === 'idpay' ? ' selected' : '') + '>آیدی‌پی (IDPay)</option>' +
              '<option value="shaparak"' + (cfg.gateway === 'shaparak' ? ' selected' : '') + '>درگاه مستقیم بانکی (شاپرک)</option>' +
            '</select></div>' +
            '<div class="field"><label>کد پذیرنده / API Key (Merchant ID)</label><input class="form-control" id="payMerch" dir="ltr" value="' + esc(cfg.merchantId || '') + '" placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"></div>' +
          '</div>' +
          '<div class="field"><label>آدرس بازگشت از درگاه (Callback URL)</label><input class="form-control" id="payCallback" dir="ltr" value="' + esc(cfg.callbackUrl || '') + '"></div>' +
          '<div class="modal-grid-2">' +
            '<div class="field"><label>شماره کارت (کارت به کارت)</label><input class="form-control" id="payCardNo" dir="ltr" value="' + esc(cfg.cardNumber || '') + '"></div>' +
            '<div class="field"><label>نام صاحب حساب</label><input class="form-control" id="payCardOwner" value="' + esc(cfg.cardOwner || '') + '"></div>' +
          '</div>' +
        '</div>' +

        '<div class="up-card" style="margin-bottom:16px">' +
          '<h3 style="margin:0 0 10px">تنظیمات پرداخت اقساطی (اسنپ‌پی و دیجی‌پی)</h3>' +
          '<label style="display:flex;align-items:center;gap:8px;margin-bottom:12px;cursor:pointer;font-weight:700">' +
            '<input type="checkbox" id="payInstEn"' + (cfg.installmentEnabled !== false ? ' checked' : '') + '>' +
            '<span>فعال‌سازی پرداخت اقساطی در صفحه تسویه حساب</span>' +
          '</label>' +
          '<div class="field" style="max-width:340px">' +
            '<label>حداقل مبلغ سبد خرید برای اقساط (تومان)</label>' +
            '<input class="form-control" type="number" min="0" step="50000" id="payInstMinCart" value="' + esc(String(cfg.installmentMinCart != null ? cfg.installmentMinCart : 1500000)) + '">' +
          '</div>' +

          '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin:14px 0 8px">' +
            '<strong style="font-size:13.5px">سرویس‌های پرداخت اقساطی و درصد هر سرویس</strong>' +
            '<button type="button" class="btn-secondary" id="payAddProvBtn">+ افزودن سرویس اقساطی جدید</button>' +
          '</div>' +
          '<div id="payInstProvidersList"></div>' +
        '</div>' +

        '<div class="up-card">' +
          '<h3 style="margin:0 0 10px">محصولات و دوره‌های مجاز برای خرید اقساطی</h3>' +
          '<div style="display:flex;gap:16px;flex-wrap:wrap;margin-bottom:12px">' +
            '<label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-weight:700"><input type="radio" name="payInstScope" value="all"' + (cfg.installmentScope !== 'selected' ? ' checked' : '') + '><span>همه محصولات و دوره‌ها</span></label>' +
            '<label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-weight:700"><input type="radio" name="payInstScope" value="selected"' + (cfg.installmentScope === 'selected' ? ' checked' : '') + '><span>فقط موارد انتخاب‌شده</span></label>' +
          '</div>' +
          '<div id="payInstPickWrap"' + (cfg.installmentScope === 'selected' ? '' : ' hidden') + '>' +
            '<div id="payInstCatBar" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;padding:10px;border-radius:12px;background:var(--bg);border:1px solid var(--border)">' +
              '<label style="display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;background:var(--surface);border:1px solid var(--border);cursor:pointer;font-size:12px;font-weight:800">' +
                '<input type="checkbox" id="payInstAllChk"><span>انتخاب همه</span>' +
              '</label>' +
              catGroups.map(function (g) {
                return '<label style="display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;background:var(--surface);border:1px solid var(--border);cursor:pointer;font-size:12px;font-weight:700">' +
                  '<input type="checkbox" data-pi-cat-all="' + esc(g.catKey) + '"><span>همه ' + esc(g.label) + '</span>' +
                '</label>';
              }).join('') +
            '</div>' +
            '<input type="search" class="form-control" id="payInstSearch" placeholder="جستجوی محصول یا دوره..." style="margin-bottom:10px">' +
            '<div id="payInstList" style="max-height:220px;overflow-y:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px">' +
              allCatalog.map(function (it) {
                return '<label style="display:flex;align-items:center;gap:7px;padding:7px 10px;border:1px solid var(--border);border-radius:10px;background:var(--bg);cursor:pointer;font-size:12.5px" data-pi-name="' + esc(it.name) + '">' +
                  '<input type="checkbox" data-pi-key="' + esc(it.key) + '" data-pi-cat="' + esc(it.catKey) + '"' + (selectedSet[it.key] ? ' checked' : '') + '>' +
                  '<span style="flex:1;min-width:0">' + esc(it.name) + ' <small style="opacity:.65">(' + esc(it.kind) + ')</small></span>' +
                '</label>';
              }).join('') +
            '</div>' +
          '</div>' +
          '<div class="modal-foot" style="margin-top:14px"><button type="button" class="btn-primary" id="paySaveBtn">ذخیره تنظیمات درگاه و اقساط</button></div>' +
        '</div>' +
      '</div>';

    const pickWrap = document.getElementById('payInstPickWrap');
    el.stage.querySelectorAll('input[name="payInstScope"]').forEach(function (r) {
      r.addEventListener('change', function () {
        if (pickWrap) pickWrap.hidden = r.value !== 'selected';
      });
    });
    const syncCatCheckboxes = function () {
      const allItems = Array.prototype.slice.call(el.stage.querySelectorAll('#payInstList [data-pi-key]'));
      const allChk = document.getElementById('payInstAllChk');
      if (allChk) allChk.checked = allItems.length > 0 && allItems.every(function (c) { return c.checked; });
      el.stage.querySelectorAll('[data-pi-cat-all]').forEach(function (catCb) {
        const ck = catCb.getAttribute('data-pi-cat-all');
        const groupItems = allItems.filter(function (c) { return c.getAttribute('data-pi-cat') === ck; });
        catCb.checked = groupItems.length > 0 && groupItems.every(function (c) { return c.checked; });
      });
    };
    syncCatCheckboxes();
    const allChkEl = document.getElementById('payInstAllChk');
    if (allChkEl) {
      allChkEl.addEventListener('change', function () {
        el.stage.querySelectorAll('#payInstList [data-pi-key]').forEach(function (cb) { cb.checked = allChkEl.checked; });
        syncCatCheckboxes();
      });
    }
    el.stage.querySelectorAll('[data-pi-cat-all]').forEach(function (catCb) {
      catCb.addEventListener('change', function () {
        const ck = catCb.getAttribute('data-pi-cat-all');
        el.stage.querySelectorAll('#payInstList [data-pi-key]').forEach(function (cb) {
          if (cb.getAttribute('data-pi-cat') === ck) cb.checked = catCb.checked;
        });
        syncCatCheckboxes();
      });
    });
    el.stage.querySelectorAll('#payInstList [data-pi-key]').forEach(function (cb) {
      cb.addEventListener('change', syncCatCheckboxes);
    });
    const srch = document.getElementById('payInstSearch');
    if (srch) {
      srch.addEventListener('input', function () {
        const q = srch.value.trim().toLowerCase();
        el.stage.querySelectorAll('#payInstList [data-pi-name]').forEach(function (lbl) {
          lbl.style.display = (!q || lbl.getAttribute('data-pi-name').toLowerCase().indexOf(q) !== -1) ? 'flex' : 'none';
        });
      });
    }
    function syncProvidersFromDOM() {
      var listEl = document.getElementById('payInstProvidersList');
      if (!listEl) return;
      var cards = listEl.querySelectorAll('.adm-pi-card');
      providers = Array.prototype.map.call(cards, function (card, i) {
        var prev = providers[i] || {};
        return {
          id: prev.id || ('prov-' + Date.now() + '-' + i),
          name: (card.querySelector('.js-pi-name').value || '').trim() || ('سرویس ' + (i + 1)),
          enabled: !!card.querySelector('.js-pi-en').checked,
          markupPct: Math.max(0, Math.min(200, Number(card.querySelector('.js-pi-pct').value) || 0)),
          months: Math.max(2, Math.min(24, Number(card.querySelector('.js-pi-months').value) || 4)),
          clientId: (card.querySelector('.js-pi-cid').value || '').trim(),
          clientSecret: (card.querySelector('.js-pi-csec').value || '').trim(),
          username: (card.querySelector('.js-pi-user').value || '').trim(),
          password: (card.querySelector('.js-pi-pass').value || '').trim()
        };
      });
    }

    function drawProviders() {
      var listEl = document.getElementById('payInstProvidersList');
      if (!listEl) return;
      listEl.innerHTML = providers.map(function (p, i) {
        return '<div class="up-card adm-pi-card" data-pi-idx="' + i + '" style="padding:14px;margin:10px 0;background:var(--bg);border:1px solid var(--border)">' +
          '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px">' +
            '<label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-weight:800">' +
              '<input type="checkbox" class="js-pi-en"' + (p.enabled !== false ? ' checked' : '') + '>' +
              '<span>' + esc(p.name) + '</span>' +
            '</label>' +
            (providers.length > 1
              ? '<button type="button" class="btn-danger js-pi-del" style="padding:4px 10px;font-size:12px">حذف</button>'
              : '') +
          '</div>' +
          '<div class="modal-grid-2">' +
            '<div class="field"><label>نام سرویس اقساطی</label><input class="form-control js-pi-name" value="' + esc(p.name || '') + '"></div>' +
            '<div class="field"><label>درصد افزایش قیمت این سرویس (٪)</label><input class="form-control js-pi-pct" type="number" min="0" max="200" step="1" value="' + esc(String(p.markupPct != null ? p.markupPct : 30)) + '"></div>' +
            '<div class="field"><label>تعداد اقساط ماهانه</label><input class="form-control js-pi-months" type="number" min="2" max="24" step="1" value="' + esc(String(p.months || 4)) + '"></div>' +
            '<div class="field"><label>Client ID / Merchant ID</label><input class="form-control js-pi-cid" dir="ltr" value="' + esc(p.clientId || '') + '"></div>' +
            '<div class="field"><label>Client Secret / API Key</label><input class="form-control js-pi-csec" dir="ltr" value="' + esc(p.clientSecret || '') + '"></div>' +
            '<div class="field"><label>Username</label><input class="form-control js-pi-user" dir="ltr" value="' + esc(p.username || '') + '"></div>' +
            '<div class="field"><label>Password</label><input class="form-control js-pi-pass" type="password" dir="ltr" value="' + esc(p.password || '') + '"></div>' +
          '</div>' +
        '</div>';
      }).join('');
      listEl.querySelectorAll('.js-pi-del').forEach(function (btn) {
        btn.addEventListener('click', function () {
          syncProvidersFromDOM();
          var idx = Number(btn.closest('.adm-pi-card').dataset.piIdx);
          providers.splice(idx, 1);
          drawProviders();
        });
      });
    }
    drawProviders();
    var addProvBtn = document.getElementById('payAddProvBtn');
    if (addProvBtn) {
      addProvBtn.addEventListener('click', function () {
        syncProvidersFromDOM();
        providers.push({
          id: 'prov-' + Date.now(),
          name: 'سرویس اقساطی جدید',
          enabled: true,
          markupPct: 30,
          months: 4,
          clientId: '', clientSecret: '', username: '', password: ''
        });
        drawProviders();
      });
    }

    document.getElementById('paySaveBtn').addEventListener('click', function () {
      syncProvidersFromDOM();
      const selKeys = [];
      el.stage.querySelectorAll('#payInstList [data-pi-key]').forEach(function (cb) {
        if (cb.checked) selKeys.push(cb.getAttribute('data-pi-key'));
      });
      const scopeEl = el.stage.querySelector('input[name="payInstScope"]:checked');
      const gVal = function (id) { const x = document.getElementById(id); return x ? x.value.trim() : ''; };
      const gChk = function (id) { const x = document.getElementById(id); return !!(x && x.checked); };
      const spObj = providers.find(function (p) { return p.id === 'snapppay'; }) || providers[0] || { enabled: false, markupPct: 30, months: 4 };
      const dpObj = providers.find(function (p) { return p.id === 'digipay'; }) || providers[1] || { enabled: false, markupPct: 30, months: 4 };
      const next = {
        onlineEnabled: gChk('payOnEn'),
        gateway: gVal('payGw') || 'zarinpal',
        merchantId: gVal('payMerch'),
        callbackUrl: gVal('payCallback'),
        sandbox: gChk('paySandbox'),
        cardEnabled: gChk('payCardEn'),
        cardNumber: gVal('payCardNo'),
        cardOwner: gVal('payCardOwner'),
        installmentEnabled: gChk('payInstEn'),
        installmentMarkupPct: Number(spObj.markupPct) || 0,
        installmentMonths: Number(spObj.months) || 4,
        installmentMinCart: Math.max(0, Number(gVal('payInstMinCart')) || 0),
        installmentScope: scopeEl ? scopeEl.value : 'all',
        installmentItems: selKeys,
        installmentProviders: providers,
        snappPay: spObj,
        digiPay: dpObj
      };
      try { localStorage.setItem('tooti-payment-config', JSON.stringify(next)); } catch (e) {}
      showToast('تنظیمات درگاه پرداخت و اقساط ذخیره شد');
    });
  }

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
      if (Array.isArray(raw) && raw.length) return raw;
    } catch (e) {}
    return getDefaultShippingMethods();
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

  function renderShippingSettings() {
    el.title.textContent = 'تنظیمات روش‌های ارسال';
    var methods = loadShippingMethods();
    var freeShipMin = loadFreeShipMin();
    var freeShipMsg = loadFreeShipMsg();

    function draw() {
      el.stage.innerHTML =
        '<div class="up-page" style="max-width:860px">' +
          '<div class="up-card" style="margin-bottom:16px">' +
            '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px">' +
              '<div>' +
                '<h3 style="margin:0 0 4px">مدیریت روش‌های ارسال در تسویه حساب</h3>' +
                '<p style="margin:0;font-size:13px;opacity:.72">روش‌های ارسال را اضافه، حذف، مرتب یا ویرایش کنید و برای پست پیشتاز سقف مبلغ سبد خرید تعیین نمایید.</p>' +
              '</div>' +
              '<div style="display:flex;flex-wrap:wrap;gap:8px">' +
                '<button type="button" class="btn-secondary" id="admShipReset">بازگردانی پیش‌فرض</button>' +
                '<button type="button" class="btn-secondary" id="admShipAdd">+ افزودن روش جدید</button>' +
                '<button type="button" class="btn-primary" id="admShipSave">ذخیره تنظیمات ارسال</button>' +
              '</div>' +
            '</div>' +
            '<div class="modal-grid-2" style="margin-top:14px">' +
              '<div class="field" style="margin-bottom:0">' +
                '<label>حداقل مبلغ سبد خرید برای ارسال رایگان (تومان · ۰ = غیرفعال)</label>' +
                '<input type="number" min="0" step="100000" class="form-control" id="admShipFreeMin" value="' + freeShipMin + '">' +
              '</div>' +
              '<div class="field" style="margin-bottom:0">' +
                '<label>متن پیام تشکر هنگام رایگان شدن ارسال</label>' +
                '<input type="text" class="form-control" id="admShipFreeMsg" value="' + esc(freeShipMsg) + '">' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div id="admShipList" style="display:grid;gap:14px">' +
            methods.map(function (m, idx) {
              var isFixed = m.mode === 'fixed';
              var badgeTxt = isFixed
                ? ('ثابت: ' + Number(m.cost || 0).toLocaleString('fa-IR') + ' تومان')
                : 'پس‌کرایه (در محل)';
              var limTxt = Number(m.maxCart) > 0
                ? ('سقف سبد: ' + Number(m.maxCart).toLocaleString('fa-IR') + ' تومان')
                : 'بدون سقف مبلغ';
              return '<div class="up-card adm-ship-card" data-idx="' + idx + '" style="padding:18px;border:1px solid var(--border)">' +
                '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding-bottom:12px;margin-bottom:14px;border-bottom:1px dashed var(--border)">' +
                  '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px">' +
                    '<span style="display:inline-grid;place-items:center;width:28px;height:28px;border-radius:8px;background:rgba(45,106,79,.12);color:#1f8a4c;font-weight:900;font-size:13px">' + (idx + 1) + '</span>' +
                    '<strong style="font-size:15px">' + esc(m.title || 'روش ارسال') + '</strong>' +
                    '<span style="font-size:11.5px;font-weight:700;padding:3px 9px;border-radius:999px;background:var(--bg);border:1px solid var(--border)">' + badgeTxt + '</span>' +
                    '<span style="font-size:11.5px;font-weight:700;padding:3px 9px;border-radius:999px;background:var(--bg);border:1px solid var(--border)">' + limTxt + '</span>' +
                  '</div>' +
                  '<div style="display:flex;align-items:center;gap:8px">' +
                    '<label style="display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:999px;background:var(--bg);border:1px solid var(--border);font-size:12.5px;font-weight:700;cursor:pointer">' +
                      '<input type="checkbox" class="js-ship-en"' + (m.enabled !== false ? ' checked' : '') + '><span>فعال</span>' +
                    '</label>' +
                    '<button type="button" class="btn-secondary js-ship-up" title="انتقال به بالا" style="padding:6px 10px"' + (idx === 0 ? ' disabled' : '') + '>↑</button>' +
                    '<button type="button" class="btn-secondary js-ship-dn" title="انتقال به پایین" style="padding:6px 10px"' + (idx === methods.length - 1 ? ' disabled' : '') + '>↓</button>' +
                    '<button type="button" class="btn-danger js-ship-del" style="padding:6px 12px">حذف</button>' +
                  '</div>' +
                '</div>' +
                '<div class="modal-grid-2">' +
                  '<div class="field"><label>عنوان روش ارسال</label>' +
                    '<input type="text" class="form-control js-ship-title" value="' + esc(m.title || '') + '" placeholder="مثلاً شرکت تیپاکس">' +
                  '</div>' +
                  '<div class="field"><label>نوع محاسبه هزینه</label>' +
                    '<select class="form-control js-ship-mode">' +
                      '<option value="postpaid"' + (!isFixed ? ' selected' : '') + '>پس‌کرایه (پرداخت در محل)</option>' +
                      '<option value="fixed"' + (isFixed ? ' selected' : '') + '>مبلغ ثابت در فاکتور</option>' +
                    '</select>' +
                  '</div>' +
                  '<div class="field"><label>هزینه ارسال ثابت (تومان)</label>' +
                    '<input type="number" min="0" step="1000" class="form-control js-ship-cost" value="' + (Number(m.cost) || 0) + '"' + (!isFixed ? ' disabled' : '') + '>' +
                  '</div>' +
                  '<div class="field"><label>سقف مبلغ سبد خرید (تومان · ۰ = نامحدود)</label>' +
                    '<input type="number" min="0" step="50000" class="form-control js-ship-max" value="' + (Number(m.maxCart) || 0) + '" placeholder="مثلاً 2000000">' +
                  '</div>' +
                '</div>' +
                '<div class="field" style="margin-top:10px;margin-bottom:0"><label>توضیحات نمایشی زیر باکس در تسویه حساب</label>' +
                  '<input type="text" class="form-control js-ship-desc" value="' + esc(m.desc || '') + '" placeholder="متن توضیحاتی که هنگام انتخاب این روش نمایش داده می‌شود">' +
                '</div>' +
              '</div>';
            }).join('') +
          '</div>' +
        '</div>';

      function syncFromDOM() {
        var cards = el.stage.querySelectorAll('.adm-ship-card');
        methods = Array.prototype.map.call(cards, function (card, i) {
          var prev = methods[i] || {};
          var modeEl = card.querySelector('.js-ship-mode');
          var mode = modeEl ? modeEl.value : 'postpaid';
          return {
            id: prev.id || ('ship-' + Date.now() + '-' + i),
            title: (card.querySelector('.js-ship-title').value || '').trim() || ('روش ' + (i + 1)),
            mode: mode,
            cost: mode === 'fixed' ? Math.max(0, Number(card.querySelector('.js-ship-cost').value) || 0) : 0,
            maxCart: Math.max(0, Number(card.querySelector('.js-ship-max').value) || 0),
            desc: (card.querySelector('.js-ship-desc').value || '').trim(),
            enabled: !!card.querySelector('.js-ship-en').checked
          };
        });
      }

      el.stage.querySelectorAll('.js-ship-mode').forEach(function (sel) {
        sel.addEventListener('change', function () {
          var card = sel.closest('.adm-ship-card');
          var costInp = card && card.querySelector('.js-ship-cost');
          if (costInp) costInp.disabled = sel.value !== 'fixed';
        });
      });

      el.stage.querySelectorAll('.js-ship-up').forEach(function (btn) {
        btn.addEventListener('click', function () {
          syncFromDOM();
          var i = Number(btn.closest('.adm-ship-card').dataset.idx);
          if (i > 0) {
            var tmp = methods[i - 1];
            methods[i - 1] = methods[i];
            methods[i] = tmp;
            draw();
          }
        });
      });

      el.stage.querySelectorAll('.js-ship-dn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          syncFromDOM();
          var i = Number(btn.closest('.adm-ship-card').dataset.idx);
          if (i < methods.length - 1) {
            var tmp = methods[i + 1];
            methods[i + 1] = methods[i];
            methods[i] = tmp;
            draw();
          }
        });
      });

      el.stage.querySelectorAll('.js-ship-del').forEach(function (btn) {
        btn.addEventListener('click', function () {
          syncFromDOM();
          var i = Number(btn.closest('.adm-ship-card').dataset.idx);
          if (methods.length <= 1) {
            showToast('حداقل یک روش ارسال باید وجود داشته باشد');
            return;
          }
          methods.splice(i, 1);
          draw();
        });
      });

      var addBtn = document.getElementById('admShipAdd');
      if (addBtn) addBtn.addEventListener('click', function () {
        syncFromDOM();
        methods.push({
          id: 'ship-' + Date.now(),
          title: 'روش ارسال جدید',
          mode: 'postpaid',
          cost: 0,
          maxCart: 0,
          desc: 'هزینه ارسال پس‌کرایه می‌شود و شما موقع دریافت بسته پرداخت می‌کنید.',
          enabled: true
        });
        draw();
      });

      var resetBtn = document.getElementById('admShipReset');
      if (resetBtn) resetBtn.addEventListener('click', function () {
        methods = getDefaultShippingMethods();
        freeShipMin = 7000000;
        freeShipMsg = 'به پاس تشکر از خریدتون، سفارش شما رایگان ارسال میشه خدمتتون';
        try {
          localStorage.setItem('tooti-shipping-settings', JSON.stringify(methods));
          localStorage.setItem('tooti-shipping-free-min', '7000000');
          localStorage.setItem('tooti-shipping-free-msg', freeShipMsg);
        } catch (e) {}
        draw();
        showToast('تنظیمات ارسال به حالت پیش‌فرض بازگردانی شد');
      });

      var saveBtn = document.getElementById('admShipSave');
      if (saveBtn) saveBtn.addEventListener('click', function () {
        syncFromDOM();
        var fmEl = document.getElementById('admShipFreeMin');
        var fmsgEl = document.getElementById('admShipFreeMsg');
        freeShipMin = fmEl ? Math.max(0, Number(fmEl.value) || 0) : 7000000;
        freeShipMsg = (fmsgEl && fmsgEl.value.trim()) || 'به پاس تشکر از خریدتون، سفارش شما رایگان ارسال میشه خدمتتون';
        try {
          localStorage.setItem('tooti-shipping-settings', JSON.stringify(methods));
          localStorage.setItem('tooti-shipping-free-min', String(freeShipMin));
          localStorage.setItem('tooti-shipping-free-msg', freeShipMsg);
        } catch (e) {}
        showToast('تنظیمات ارسال با موفقیت ذخیره شد');
      });
    }

    draw();
  }

  function getDefaultBottomNav() {
    return [
      { id: 'home', label: 'خانه', href: 'index.html', enabled: true },
      { id: 'shop', label: 'فروشگاه', href: 'shop.html', enabled: true },
      { id: 'search', label: 'جستجو', href: '', enabled: true },
      { id: 'cart', label: 'سبد خرید', href: '', enabled: true },
      { id: 'account', label: 'حساب من', href: '', enabled: true }
    ];
  }

  function renderBottomNavSettings() {
    el.title.textContent = 'تنظیمات منوی اکشن پایین موبایل';
    var items = getDefaultBottomNav();
    try {
      var raw = JSON.parse(localStorage.getItem('tooti-mobile-bottom-nav') || 'null');
      if (Array.isArray(raw) && raw.length) items = raw;
    } catch (e) {}

    function draw() {
      el.stage.innerHTML =
        '<div class="up-page" style="max-width:760px">' +
          '<div class="up-card" style="margin-bottom:16px">' +
            '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px">' +
              '<div>' +
                '<h3 style="margin:0 0 4px">مدیریت دکمه‌های نوار پایین موبایل و تبلت</h3>' +
                '<p style="margin:0;font-size:13px;opacity:.72">ترتیب، متن و فعال بودن دکمه‌های نوار اکشن پایین صفحه را تنظیم کنید.</p>' +
              '</div>' +
              '<div style="display:flex;gap:8px">' +
                '<button type="button" class="btn-secondary" id="admBnReset">بازگردانی پیش‌فرض</button>' +
                '<button type="button" class="btn-primary" id="admBnSave">ذخیره تغییرات</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div id="admBnList" style="display:grid;gap:10px">' +
            items.map(function (it, idx) {
              return '<div class="up-card adm-bn-row" data-idx="' + idx + '" style="padding:14px 16px;display:flex;flex-wrap:wrap;align-items:center;gap:12px">' +
                '<span style="display:inline-grid;place-items:center;width:28px;height:28px;border-radius:8px;background:rgba(45,106,79,.12);color:#1f8a4c;font-weight:900;font-size:13px">' + (idx + 1) + '</span>' +
                '<input type="text" class="form-control js-bn-label" value="' + esc(it.label || '') + '" style="flex:1;min-width:140px" placeholder="عنوان دکمه">' +
                (it.href !== undefined && (it.id === 'home' || it.id === 'shop')
                  ? '<input type="text" class="form-control js-bn-href" dir="ltr" value="' + esc(it.href || '') + '" style="flex:1;min-width:140px" placeholder="لینک">'
                  : '<span style="font-size:12px;opacity:.65;min-width:100px">عملکرد سیستمی</span>') +
                '<label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;font-size:13px;font-weight:700">' +
                  '<input type="checkbox" class="js-bn-en"' + (it.enabled !== false ? ' checked' : '') + '><span>فعال</span>' +
                '</label>' +
                '<div style="display:flex;gap:6px">' +
                  '<button type="button" class="btn-secondary js-bn-up" style="padding:6px 10px"' + (idx === 0 ? ' disabled' : '') + '>↑</button>' +
                  '<button type="button" class="btn-secondary js-bn-dn" style="padding:6px 10px"' + (idx === items.length - 1 ? ' disabled' : '') + '>↓</button>' +
                '</div>' +
              '</div>';
            }).join('') +
          '</div>' +
        '</div>';

      function sync() {
        var rows = el.stage.querySelectorAll('.adm-bn-row');
        items = Array.prototype.map.call(rows, function (r, i) {
          var prev = items[i];
          var hrefEl = r.querySelector('.js-bn-href');
          return {
            id: prev.id,
            label: (r.querySelector('.js-bn-label').value || '').trim() || prev.label,
            href: hrefEl ? hrefEl.value.trim() : prev.href,
            enabled: !!r.querySelector('.js-bn-en').checked
          };
        });
      }

      el.stage.querySelectorAll('.js-bn-up').forEach(function (b) {
        b.addEventListener('click', function () {
          sync();
          var i = Number(b.closest('.adm-bn-row').dataset.idx);
          if (i > 0) { var t = items[i - 1]; items[i - 1] = items[i]; items[i] = t; draw(); }
        });
      });
      el.stage.querySelectorAll('.js-bn-dn').forEach(function (b) {
        b.addEventListener('click', function () {
          sync();
          var i = Number(b.closest('.adm-bn-row').dataset.idx);
          if (i < items.length - 1) { var t = items[i + 1]; items[i + 1] = items[i]; items[i] = t; draw(); }
        });
      });
      var rst = document.getElementById('admBnReset');
      if (rst) rst.addEventListener('click', function () {
        items = getDefaultBottomNav();
        try { localStorage.setItem('tooti-mobile-bottom-nav', JSON.stringify(items)); } catch (e) {}
        draw();
        showToast('منوی پایین موبایل به پیش‌فرض بازگردانی شد');
      });
      var sav = document.getElementById('admBnSave');
      if (sav) sav.addEventListener('click', function () {
        sync();
        try { localStorage.setItem('tooti-mobile-bottom-nav', JSON.stringify(items)); } catch (e) {}
        showToast('تنظیمات منوی پایین موبایل ذخیره شد');
      });
    }
    draw();
  }

  function renderSettings() {
    el.title.textContent = 'تنظیمات';
    el.stage.innerHTML = '<div class="up-card"><p>پنل موقت ادمین</p></div>';
  }

  function renderView() {
    const v = state.view || 'dash';
    if (v === 'dash') return renderDashboard();
    if (v === 'products') return renderProducts();
    if (v === 'orders') return renderOrders();
    if (v === 'courses') return renderCourses();
    if (v === 'users') return renderUsers();
    if (v === 'articles') return renderArticles();
    if (v === 'trash') return renderTrash();
    if (v === 'landing') { state.sitePage = ''; return renderSitePages(); }
    if (v === 'sliders' || v === 'discounts') return renderDiscounts();
    if (v === 'menus') return renderMenus();
    if (v === 'bottomnav') return renderBottomNavSettings();
    if (v === 'header') return renderHeader();
    if (v === 'loader') return renderLoaderSettings();
    if (v === 'sms') return renderSmsSettings();
    if (v === 'online') return renderOnlineSettings();
    if (v === 'payment') return renderPaymentSettings();
    if (v === 'shipping') return renderShippingSettings();
    if (v === 'settings') return renderSettings();
    renderDashboard();
  }

  function hydrateSite(shop, courses, articles) {
    if (shop && Array.isArray(shop.categories) && shop.categories.length) {
      shop.categories.forEach(function (c) {
        if (c && c.id && c.id !== 'all') ensureCat(c.id, c.label || c.id, c.icon || '');
      });
    }
    var baseImgById = {};
    var baseImgByName = {};
    if (shop && Array.isArray(shop.products) && shop.products.length) {
      DB.products = shop.products.map(function (p, i) {
        var pic = (p.img && p.img !== 'undefined') ? p.img : (p.thumb || '');
        if (p.id) baseImgById[String(p.id)] = pic;
        if (p.name || p.title) baseImgByName[p.name || p.title] = pic;
        return {
          id: p.id || i,
          created: Number(p.created) || 0,
          title: p.name || p.title,
          cat: p.cat || 'food',
          cats: p.cats || [p.cat || 'food'],
          price: p.price || 0,
          old: p.old || 0,
          desc: p.desc || '',
          img: pic,
          thumb: pic,
          gallery: Array.isArray(p.gallery) && p.gallery.length ? p.gallery : (pic ? [pic] : []),
          feats: Array.isArray(p.feats) ? p.feats : [],
          qty: p.qty != null ? p.qty : (p.stock === false ? 0 : 20),
          oos: !!p.oos || p.stock === false,
          stock: p.stock != null ? p.stock : 10,
          variants: Array.isArray(p.variants) ? p.variants : []
        };
      });
    }
    try {
      var savedShop = JSON.parse(localStorage.getItem(SHOP_KEY) || 'null');
      if (savedShop && Array.isArray(savedShop.products) && savedShop.products.length) {
        DB.products = savedShop.products.map(function (p, i) {
          var fallbackPic = baseImgById[String(p.id)] || baseImgByName[p.name || p.title] || '';
          var pic = (p.thumb && p.thumb !== 'undefined') ? p.thumb : ((p.img && p.img !== 'undefined') ? p.img : fallbackPic);
          var gals = Array.isArray(p.gallery) ? p.gallery.filter(function (g) { return g && g !== 'undefined'; }) : [];
          if (!gals.length && pic) gals = [pic];
          return {
            id: p.id || i,
            created: Number(p.created) || 0,
            title: p.name || p.title,
            cat: p.cat || 'food',
            cats: p.cats || [p.cat || 'food'],
            price: p.price || 0,
            old: p.old || 0,
            desc: p.desc || '',
            img: pic,
            thumb: pic,
            gallery: gals,
            feats: Array.isArray(p.feats) ? p.feats : [],
            qty: p.qty != null ? p.qty : (p.stock === false ? 0 : 20),
            oos: !!p.oos || p.stock === false,
            stock: p.stock != null ? p.stock : (p.qty > 0),
            draft: !!p.draft,
            deal: !!p.deal,
            dealOrder: Number(p.dealOrder) || 0,
            views: Number(p.views) || 0,
            sold: Number(p.sold) || 0,
            badge: p.badge || '',
            variants: Array.isArray(p.variants) ? p.variants : []
          };
        });
      }
    } catch (eSh) {}
    if (courses && Array.isArray(courses.courses) && courses.courses.length) {
      DB.courses = courses.courses.map(function (c, i) {
        return ensureCourse({
          id: c.id || 100 + i,
          title: c.name,
          subtitle: c.desc || '',
          price: c.price || 0,
          old: c.old || 0,
          students: c.students || 0,
          lessons: c.sessions || 0,
          hours: c.hours || 0,
          thumb: c.img || '',
          img: c.img || '',
          chapters: c.chapters || [],
          created: Date.now() - i * 86400000
        });
      });
      overlaySavedCourses();
    }
    if (articles && Array.isArray(articles.articles) && articles.articles.length) {
      DB.articles = articles.articles.map(function (a, i) {
        return ensureArticle({
          id: a.id || 200 + i,
          slug: a.slug || String(a.id || ''),
          title: a.title,
          cat: a.topic || a.cat || 'مقاله',
          cats: a.cats || (a.topic || a.cat ? [a.topic || a.cat] : []),
          birdType: a.birdType || 'all',
          breed: a.breed || '',
          date: a.date || '',
          views: a.views || 0,
          thumb: a.img || '',
          img: a.img || '',
          html: a.html || '',
          created: (a.timestamp || 0) * 1000 || Date.now() - i * 86400000
        });
      });
      overlaySavedArticles();
    }
  }

  Promise.all([
    fetch('data/shop.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).catch(function () { return null; }),
    fetch('data/courses.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).catch(function () { return null; }),
    fetch('data/articles.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).catch(function () { return null; })
  ]).then(function (pack) {
    hydrateSite(pack[0], pack[1], pack[2]);
    updateOrdersNavBadge();
    try {
      var trash = JSON.parse(localStorage.getItem(TRASH_KEY) || '[]');
      if (Array.isArray(trash)) DB.trash = trash;
    } catch (e) {}
    var sess = localStorage.getItem('tn_admin_session') || sessionStorage.getItem('tn_admin_session');
    if (sess) openApp(sess);
  });
})();
