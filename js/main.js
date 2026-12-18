/* ============================================================
   طوطی نی نی — منطق صفحه اصلی (Landing)
   تم رنگی، منو، آکاردئون، سبد خرید نمایشی، انیمیشن‌ها و...
   ============================================================ */

function tootiStart() {
  'use strict';

  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- اعلان (Toast) ---------- */
  const toastEl = $('#toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  /* ---------- ۰.۲) اعمال تنظیمات هدر و فوتر از پنل ادمین ---------- */
  (function applyHeaderFooter() {
    let HF = null;
    try { HF = JSON.parse(localStorage.getItem('tooti-hf') || 'null'); } catch (e) { HF = null; }
    if (!HF) return;
    const escTxt = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    if (HF.header) {
      const H = HF.header;
      const bar = $('#promoBar');
      if (bar) {
        if (H.promoShow === false) bar.style.display = 'none';
        const pt = bar.querySelector('.promo-text');
        const pc = $('#promoCode');
        const pb = $('#promoCopy');
        if (pt && H.promoText != null) pt.innerHTML = H.promoText;
        if (pc && H.promoCode) pc.textContent = H.promoCode;
        if (pb && H.promoCopyLabel) {
          const svg = pb.querySelector('svg');
          pb.innerHTML = (svg ? svg.outerHTML + ' ' : '') + escTxt(H.promoCopyLabel);
        }
      }
      const hdr = $('#siteHeader');
      if (hdr) {
        const bText = hdr.querySelector('.brand-text');
        const bLogo = hdr.querySelector('.brand-logo');
        if (bText && H.brandName) {
          bText.innerHTML = escTxt(H.brandName) + ' <small>' + escTxt(H.brandSub || '') + '</small>';
        }
        if (bLogo && H.logoImg) {
          bLogo.innerHTML = '<img src="' + escTxt(H.logoImg) + '" alt="' + escTxt(H.brandName || '') + '" style="width:44px;height:44px;object-fit:contain;border-radius:10px">';
        }
        const sBtn = $('#searchBtn');
        const tBtn = $('#themeBtn');
        const cWrap = $('#cartWrap');
        const lBtn = $('#loginBtn');
        if (sBtn) sBtn.hidden = H.showSearch === false;
        if (tBtn) tBtn.hidden = H.showTheme === false;
        if (cWrap) cWrap.hidden = H.showCart === false;
        if (lBtn && H.loginLabel) {
          const svg = lBtn.querySelector('svg');
          lBtn.innerHTML = (svg ? svg.outerHTML + ' ' : '') + escTxt(H.loginLabel);
        }
        const navUl = hdr.querySelector('.main-nav ul');
        if (navUl && Array.isArray(H.nav) && H.nav.length) {
          const normHref = (h) => String(h || '').trim().replace(/^\.?\//, '');
          const existingMega = {};
          Array.prototype.forEach.call(navUl.children, function (li) {
            if (li.classList.contains('nav-mega')) {
              const a = li.querySelector(':scope > a.nav-link');
              if (a) existingMega[normHref(a.getAttribute('href'))] = li;
            }
          });
          const frag = document.createDocumentFragment();
          H.nav.forEach(function (it) {
            const href = it.href || '#';
            const key = normHref(href);
            const megaLi = existingMega[key];
            if (megaLi) {
              const a = megaLi.querySelector(':scope > a.nav-link');
              if (a) {
                const icoEl = a.querySelector('.nav-ico');
                const caret = a.querySelector('.nav-caret');
                a.setAttribute('href', href);
                a.innerHTML = (icoEl ? icoEl.outerHTML + ' ' : '') + escTxt(it.label || '') + (caret ? ' ' + caret.outerHTML : '');
              }
              frag.appendChild(megaLi);
              delete existingMega[key];
            } else {
              const existingPlain = Array.prototype.find.call(navUl.children, function (x) {
                const xa = x.querySelector(':scope > a.nav-link');
                return xa && normHref(xa.getAttribute('href')) === key;
              });
              const icoEl = existingPlain && existingPlain.querySelector('.nav-ico');
              const li = document.createElement('li');
              li.innerHTML = '<a href="' + escTxt(href) + '" class="nav-link">' + (icoEl ? icoEl.outerHTML + ' ' : '') + escTxt(it.label || '') + '</a>';
              frag.appendChild(li);
            }
          });
          navUl.innerHTML = '';
          navUl.appendChild(frag);
        }
      }
    }
    if (HF.footer) {
      const F = HF.footer;
      const ft = $('.site-footer');
      if (!ft) return;
      const fbText = ft.querySelector('.footer-brand .brand-text');
      const fbLogo = ft.querySelector('.footer-brand .brand-logo');
      if (fbText && F.brandName) {
        fbText.innerHTML = escTxt(F.brandName) + ' <small>' + escTxt(F.brandSub || '') + '</small>';
      }
      if (fbLogo && F.logoImg) {
        fbLogo.innerHTML = '<img src="' + escTxt(F.logoImg) + '" alt="' + escTxt(F.brandName || '') + '" style="width:40px;height:40px;object-fit:contain;border-radius:10px">';
      }
      const aboutP = ft.querySelector('.footer-about > p');
      if (aboutP && F.aboutText != null) aboutP.textContent = F.aboutText;
      const socLinks = $$('.social-row a', ft);
      const socUrls = [F.socialIg, F.socialTg, F.socialWa, F.socialMail];
      const socOn = [F.socialIgOn !== false, F.socialTgOn !== false, F.socialWaOn !== false, F.socialMailOn !== false];
      socLinks.forEach((a, i) => {
        if (socUrls[i]) a.setAttribute('href', socUrls[i]);
        a.hidden = !socOn[i];
      });
      const qCol = $('#footerQuickCol', ft);
      if (qCol) {
        const qH = qCol.querySelector('h3');
        const qUl = qCol.querySelector('ul');
        if (qH && F.quickTitle) qH.textContent = F.quickTitle;
        if (qUl && Array.isArray(F.quickLinks)) {
          qUl.innerHTML = F.quickLinks.map((it) => '<li><a href="' + escTxt(it.href || '#') + '">' + escTxt(it.label || '') + '</a></li>').join('');
        }
      }
      const cCol = $('#contact', ft);
      if (cCol) {
        const cH = cCol.querySelector('h3');
        if (cH && F.contactTitle) cH.textContent = F.contactTitle;
        const lis = $$('.footer-contact li', cCol);
        const vals = [F.address, F.phone, F.email, F.hours];
        lis.forEach((li, i) => {
          if (vals[i] != null) {
            const svg = li.querySelector('svg');
            li.innerHTML = (svg ? svg.outerHTML + ' ' : '') + escTxt(vals[i]);
          }
        });
      }
      const enCol = $('#footerEnamad', ft);
      if (enCol) {
        enCol.hidden = F.enamadShow === false;
        const enH = enCol.querySelector('h3');
        const enSlot = $('#enamadSlot', enCol);
        if (enH && F.enamadTitle) enH.textContent = F.enamadTitle;
        if (enSlot) {
          if (F.enamadHtml && F.enamadHtml.trim()) {
            enSlot.classList.add('has-code');
            enSlot.innerHTML = F.enamadHtml.trim();
            Array.from(enSlot.querySelectorAll('script')).forEach((oldS) => {
              const s = document.createElement('script');
              Array.from(oldS.attributes).forEach((attr) => s.setAttribute(attr.name, attr.value));
              if (oldS.textContent) s.textContent = oldS.textContent;
              oldS.replaceWith(s);
            });
          } else if (F.enamadImg) {
            enSlot.classList.add('has-code');
            const href = F.enamadHref || '#footerEnamad';
            enSlot.innerHTML = '<a href="' + escTxt(href) + '" target="_blank" rel="noopener noreferrer" aria-label="نماد اعتماد الکترونیکی"><img src="' + escTxt(F.enamadImg) + '" alt="اینماد"></a>';
          }
        }
      }
      const botPs = $$('.footer-bottom p', ft);
      if (botPs[0] && F.copyText != null) botPs[0].textContent = F.copyText;
      if (botPs[1] && F.madeText != null) botPs[1].textContent = F.madeText;
    }
  })();

  /* ---------- ۰.۵) موتور تخفیف‌ها و هدایا (نوار بالا، پاپ‌آپ گلس‌مورفیسم، گوشه سایت + محدودیت ۲۴ ساعته) ---------- */
  (function discountEngine() {
    const promoBarEl = $('#promoBar');
    const promoCopy = $('#promoCopy');
    const promoClose = $('#promoClose');
    const SEEN_KEY = 'tooti-disc-seen';
    const DAY_MS = 24 * 60 * 60 * 1000;

    function loadDiscList() {
      try {
        const raw = localStorage.getItem('tooti-discounts');
        if (raw !== null) {
          const arr = JSON.parse(raw);
          if (Array.isArray(arr)) return arr;
        }
      } catch (e) {}
      return [{
        id: 'd_tooti15',
        active: true,
        rewardType: 'code',
        code: 'TOOTI15',
        percent: 15,
        modes: { topBar: true, popup: false, corner: false },
        pages: ['all'],
        barText: '🎉 جشنواره تابستونه! <strong>۱۵٪ تخفیف</strong> کل فروشگاه با کد:',
        barBtnText: 'کپی کد',
        barHours: 36,
        barBg: '#E8823C',
        barColor: '#FFFFFF'
      }];
    }
    function getSeen() {
      try { return JSON.parse(localStorage.getItem(SEEN_KEY) || '{}') || {}; } catch (e) { return {}; }
    }
    function markSeen(id) {
      try {
        const s = getSeen();
        s[id] = Date.now();
        localStorage.setItem(SEEN_KEY, JSON.stringify(s));
      } catch (e) {}
    }
    function isSeenRecently(id) {
      const s = getSeen();
      return s[id] && (Date.now() - s[id]) < DAY_MS;
    }

    function currentPageTags() {
      const file = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
      const tags = ['all'];
      if (!file || file === 'index.html') tags.push('home');
      else if (file.indexOf('shop') !== -1) {
        tags.push('shop');
        const activeCat = document.querySelector('#shCats .sh-cat.is-active');
        const urlCat = new URLSearchParams(location.search).get('cat');
        const cat = (activeCat && activeCat.getAttribute('data-cat')) || urlCat || '';
        if (cat && cat !== 'all') tags.push('shop:' + cat);
      } else if (file.indexOf('course') !== -1) tags.push('course');
      else if (file.indexOf('article') !== -1 || file.indexOf('mini-course') !== -1) tags.push('articles');
      else if (file.indexOf('cart') !== -1) tags.push('cart');
      return tags;
    }

    function matchesPage(campaign) {
      const pages = Array.isArray(campaign.pages) && campaign.pages.length ? campaign.pages : ['all'];
      if (pages.indexOf('all') !== -1) return true;
      const tags = currentPageTags();
      return pages.some((p) => tags.indexOf(p) !== -1);
    }

    function copyText(txt, msg) {
      const done = () => showToast(msg || ('✓ کد تخفیف «' + txt + '» کپی شد!'));
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(done).catch(() => {
          const ta = document.createElement('textarea');
          ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
          document.body.appendChild(ta); ta.select();
          try { document.execCommand('copy'); } catch (e) {}
          ta.remove(); done();
        });
      } else {
        const ta = document.createElement('textarea');
        ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); } catch (e) {}
        ta.remove(); done();
      }
    }

    function triggerGiftBurst(anchorEl) {
      try {
        const rect = anchorEl && anchorEl.getBoundingClientRect ? anchorEl.getBoundingClientRect() : null;
        const cx = rect ? (rect.left + rect.width / 2) : (window.innerWidth / 2);
        const cy = rect ? (rect.top + rect.height / 2) : (window.innerHeight / 2);
        const layer = document.createElement('div');
        layer.className = 'tn-burst-layer';
        const colors = ['#10b981', '#f6c453', '#e8823c', '#34d399', '#fbbf24', '#ffffff', '#6ee7b7'];
        const spawnWave = (count, minDist, maxDist, delayMs) => {
          setTimeout(() => {
            for (let i = 0; i < count; i++) {
              const p = document.createElement('span');
              p.className = 'tn-burst-dot';
              const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
              const dist = minDist + Math.random() * (maxDist - minDist);
              const sz = 9 + Math.round(Math.random() * 9);
              const dur = (1.1 + Math.random() * 0.35).toFixed(2) + 's';
              p.style.left = cx + 'px';
              p.style.top = cy + 'px';
              p.style.background = colors[i % colors.length];
              p.style.borderRadius = i % 3 === 0 ? '50%' : (i % 3 === 1 ? '4px' : '2px');
              p.style.setProperty('--bsz', sz + 'px');
              p.style.setProperty('--bdur', dur);
              p.style.setProperty('--bx', Math.round(Math.cos(angle) * dist) + 'px');
              p.style.setProperty('--by', Math.round(Math.sin(angle) * dist) + 'px');
              p.style.setProperty('--brot', Math.round((Math.random() - 0.5) * 520) + 'deg');
              layer.appendChild(p);
            }
          }, delayMs);
        };
        document.body.appendChild(layer);
        spawnWave(24, 95, 220, 0);
        spawnWave(18, 60, 165, 110);
        setTimeout(() => { if (layer.parentNode) layer.remove(); }, 1650);
      } catch (e) {}
    }

    function claimWalletGift(campaign, anchorEl) {
      let sess = null;
      try { sess = JSON.parse(localStorage.getItem('tooti-session') || 'null'); } catch (e) {}
      if (!sess || (!sess.phone && !sess.email)) {
        showToast('برای دریافت شارژ کیف پول ابتدا وارد حساب کاربری شوید');
        const lBtn = $('#loginBtn');
        if (lBtn) lBtn.click();
        return;
      }
      const who = sess.phone || sess.email;
      let claimed = {};
      try { claimed = JSON.parse(localStorage.getItem('tooti-wallet-claimed') || '{}') || {}; } catch (e) {}
      const cKey = who + ':' + campaign.id;
      if (claimed[cKey]) {
        showToast('این هدیه کیف پول قبلاً برای شما فعال شده است');
        return;
      }
      const amt = Math.max(0, Number(campaign.walletAmount) || 0);
      let wallets = {};
      try { wallets = JSON.parse(localStorage.getItem('tooti-wallet') || '{}') || {}; } catch (e) {}
      wallets[who] = (Number(wallets[who]) || 0) + amt;
      try { localStorage.setItem('tooti-wallet', JSON.stringify(wallets)); } catch (e) {}
      claimed[cKey] = Date.now();
      try { localStorage.setItem('tooti-wallet-claimed', JSON.stringify(claimed)); } catch (e) {}
      const logs = JSON.parse(localStorage.getItem('tooti-wallet-log') || '[]') || [];
      logs.unshift({ who: who, amount: amt, title: campaign.title || 'هدیه کیف پول', at: Date.now() });
      try { localStorage.setItem('tooti-wallet-log', JSON.stringify(logs)); } catch (e) {}
      if (campaign.minCartEnabled || (campaign.itemScope && campaign.itemScope !== 'all')) {
        let wRules = {};
        try { wRules = JSON.parse(localStorage.getItem('tooti-wallet-rules') || '{}') || {}; } catch (e) {}
        const prevGift = (wRules[who] && Number(wRules[who].giftAmount)) || 0;
        wRules[who] = {
          giftAmount: prevGift + amt,
          minCartEnabled: !!campaign.minCartEnabled,
          minCartAmount: Number(campaign.minCartAmount) || 0,
          itemScope: campaign.itemScope || 'all',
          targetCats: campaign.targetCats || [],
          targetItems: campaign.targetItems || []
        };
        try { localStorage.setItem('tooti-wallet-rules', JSON.stringify(wRules)); } catch (e) {}
      }
      const sideAmt = document.getElementById('acWalletAmt');
      if (sideAmt) sideAmt.textContent = Number(wallets[who]).toLocaleString('en-US');
      triggerGiftBurst(anchorEl);
      showToast('✓ ' + Number(amt).toLocaleString('en-US') + ' تومان به کیف پول شما اضافه شد!');
      return true;
    }

    let barTimer = null;
    function applyTopBar(list) {
      if (!promoBarEl) return;
      const camp = list.find((c) => c.active !== false && c.modes && c.modes.topBar && matchesPage(c) && (c.showFreq === 'always' || !isSeenRecently('bar_' + c.id)));
      if (!camp) {
        promoBarEl.style.display = 'none';
        return;
      }
      promoBarEl.style.display = '';
      if (camp.barBg) promoBarEl.style.setProperty('background', camp.barBg, 'important');
      if (camp.barColor) promoBarEl.style.setProperty('color', camp.barColor, 'important');
      const pt = promoBarEl.querySelector('.promo-text');
      const pc = $('#promoCode');
      if (pt && camp.barText != null) pt.innerHTML = camp.barText;
      if (pc) {
        pc.textContent = camp.rewardType === 'wallet'
          ? (Number(camp.walletAmount) || 0).toLocaleString('fa-IR') + ' تومان'
          : (camp.code || 'TOOTI15');
      }
      if (promoCopy) {
        const svg = promoCopy.querySelector('svg');
        const lbl = camp.rewardType === 'wallet' ? (camp.barBtnText || 'دریافت هدیه') : (camp.barBtnText || 'کپی کد');
        promoCopy.innerHTML = (svg ? svg.outerHTML + ' ' : '') + lbl;
        promoCopy.onclick = () => {
          if (camp.rewardType === 'wallet') claimWalletGift(camp, promoCopy);
          else copyText(camp.code || 'TOOTI15');
        };
      }
      if (promoClose) {
        promoClose.onclick = () => {
          promoBarEl.style.display = 'none';
          if (camp.showFreq !== 'always') markSeen('bar_' + camp.id);
        };
      }
      const KEY = 'tooti-promo-end-' + camp.id;
      let end = 0;
      try { end = parseInt(localStorage.getItem(KEY) || '0', 10); } catch (e) {}
      if (!end || end < Date.now()) {
        end = Date.now() + (Math.max(1, Number(camp.barHours) || 36) * 3600 * 1000);
        try { localStorage.setItem(KEY, String(end)); } catch (e) {}
      }
      const fa2 = (n) => String(n).padStart(2, '0').replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
      const tDays = $('#tDays'), tHours = $('#tHours'), tMins = $('#tMins'), tSecs = $('#tSecs');
      clearInterval(barTimer);
      function tick() {
        let ms = Math.max(0, end - Date.now());
        const total = Math.floor(ms / 1000);
        if (tDays) tDays.textContent = fa2(Math.floor(total / 86400));
        if (tHours) tHours.textContent = fa2(Math.floor((total % 86400) / 3600));
        if (tMins) tMins.textContent = fa2(Math.floor((total % 3600) / 60));
        if (tSecs) tSecs.textContent = fa2(total % 60);
        if (ms === 0) clearInterval(barTimer);
      }
      tick();
      barTimer = setInterval(tick, 1000);
    }

    const giftSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/></svg>';

    function showPopup(camp) {
      if (document.getElementById('tnGiftOverlay')) return;
      if (camp.showFreq !== 'always') markSeen('pop_' + camp.id);
      const isWal = camp.rewardType === 'wallet';
      const bigVal = isWal ? (Number(camp.walletAmount || 0).toLocaleString('en-US') + ' تومان') : (camp.code || 'TOOTI15');
      const btnTxt = isWal ? 'دریافت در کیف پول' : 'کپی کد تخفیف';
      const ov = document.createElement('div');
      ov.className = 'tn-gift-overlay';
      ov.id = 'tnGiftOverlay';
      ov.innerHTML = '<div class="tn-gift-modal" role="dialog" aria-modal="true" style="--gift-bg:' + (camp.bgColor || '#12261D') + ';--gift-accent:' + (camp.accentColor || '#E8823C') + ';--gift-text:' + (camp.textColor || '#FFFFFF') + ';--gift-code:' + (camp.codeColor || '#FFFFFF') + ';--gift-btn-text:' + (camp.btnTextColor || '#FFFFFF') + '">' +
        '<button type="button" class="tn-gift-close" aria-label="بستن">✕</button>' +
        '<div class="tn-gift-badge" aria-hidden="true">' + giftSvg + '</div>' +
        '<h3 class="tn-gift-title">' + (camp.title || 'هدیه ویژه شما') + '</h3>' +
        '<div class="tn-gift-codebox">' +
          '<span class="tn-gift-bigcode"' + (isWal ? ' style="direction:rtl;letter-spacing:0"' : '') + '>' + bigVal + '</span>' +
          '<button type="button" class="tn-gift-action">' + btnTxt + '</button>' +
        '</div>' +
        (camp.desc ? '<p class="tn-gift-desc">' + camp.desc + '</p>' : '') +
      '</div>';
      document.body.appendChild(ov);
      const close = (fromBack) => {
        if (fromBack !== true && window.tnBack) window.tnBack.pop('giftPopup');
        ov.remove();
      };
      if (window.tnBack) window.tnBack.push('giftPopup', () => close(true));
      ov.querySelector('.tn-gift-close').addEventListener('click', close);
      ov.addEventListener('click', (e) => { if (e.target === ov) close(); });
      const popAct = ov.querySelector('.tn-gift-action');
      popAct.addEventListener('click', () => {
        if (isWal) {
          if (claimWalletGift(camp, popAct)) {
            popAct.disabled = true;
            setTimeout(close, 560);
          }
        } else copyText(camp.code || 'TOOTI15');
      });
    }

    function showCorner(camp) {
      if (document.getElementById('tnGiftCorner')) return;
      if (camp.showFreq !== 'always') markSeen('cor_' + camp.id);
      const isWal = camp.rewardType === 'wallet';
      const valTxt = isWal ? (Number(camp.walletAmount || 0).toLocaleString('en-US') + ' تومان') : (camp.code || 'TOOTI15');
      const btnTxt = isWal ? 'دریافت' : 'کپی';
      const box = document.createElement('div');
      box.className = 'tn-gift-corner';
      box.id = 'tnGiftCorner';
      box.style.setProperty('--gift-bg', camp.bgColor || '#12261D');
      box.style.setProperty('--gift-accent', camp.accentColor || '#E8823C');
      box.style.setProperty('--gift-text', camp.textColor || '#FFFFFF');
      box.style.setProperty('--gift-code', camp.codeColor || '#FFFFFF');
      box.style.setProperty('--gift-btn-text', camp.btnTextColor || '#FFFFFF');
      box.innerHTML = '<button type="button" class="tn-gift-close" aria-label="بستن">✕</button>' +
        '<div class="tn-gift-corner-head">' +
          '<span class="tn-gift-corner-ico" aria-hidden="true">' + giftSvg + '</span>' +
          '<strong>' + (camp.title || 'هدیه ویژه') + '</strong>' +
        '</div>' +
        '<div class="tn-gift-corner-body">' +
          '<span class="tn-gift-corner-code"' + (isWal ? ' style="direction:rtl"' : '') + '>' + valTxt + '</span>' +
          '<button type="button" class="tn-gift-action">' + btnTxt + '</button>' +
        '</div>' +
        (camp.desc ? '<p class="tn-gift-corner-desc">' + camp.desc + '</p>' : '');
      document.body.appendChild(box);
      box.querySelector('.tn-gift-close').addEventListener('click', () => box.remove());
      const corAct = box.querySelector('.tn-gift-action');
      corAct.addEventListener('click', () => {
        if (isWal) {
          if (claimWalletGift(camp, corAct)) {
            corAct.disabled = true;
            setTimeout(() => box.remove(), 560);
          }
        } else copyText(camp.code || 'TOOTI15');
      });
    }

    function currentPageKey() {
      const file = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
      return file + (location.search || '');
    }

    function loadBannerPopups() {
      try {
        const arr = JSON.parse(localStorage.getItem('tooti-banner-popups') || '[]');
        return Array.isArray(arr) ? arr : [];
      } catch (e) { return []; }
    }

    function showBannerPopup(camp) {
      if (!camp || !camp.img || document.getElementById('tnBannerOverlay')) return;
      const pageKey = currentPageKey();
      const dark = Math.min(95, Math.max(0, Number(camp.backdropDark != null ? camp.backdropDark : 58)));
      const blur = Math.min(24, Math.max(0, Number(camp.backdropBlur != null ? camp.backdropBlur : 8)));
      const ov = document.createElement('div');
      ov.className = 'tn-gift-overlay tn-banner-overlay';
      ov.id = 'tnBannerOverlay';
      ov.style.background = 'rgba(8, 22, 16, ' + (dark / 100).toFixed(2) + ')';
      ov.style.backdropFilter = 'blur(' + blur + 'px)';
      ov.style.webkitBackdropFilter = 'blur(' + blur + 'px)';
      const imgHtml = '<img src="' + String(camp.img).replace(/"/g, '') + '" alt="' + String(camp.title || 'بنر پاپ‌آپ').replace(/"/g, '') + '">';
      const bodyHtml = camp.link
        ? '<a class="tn-banner-link" href="' + String(camp.link).replace(/"/g, '') + '">' + imgHtml + '</a>'
        : '<div class="tn-banner-imgwrap">' + imgHtml + '</div>';
      ov.innerHTML = '<div class="tn-banner-wrap">' +
        '<div class="tn-banner-modal" role="dialog" aria-modal="true">' +
          '<button type="button" class="tn-gift-close tn-banner-close" aria-label="بستن">✕</button>' +
          bodyHtml +
        '</div>' +
        '<button type="button" class="tn-banner-close-txt">بستن</button>' +
      '</div>';
      document.body.appendChild(ov);
      const close = (fromBack) => {
        markSeen('bpop_' + camp.id + '_' + pageKey);
        if (fromBack !== true && window.tnBack) window.tnBack.pop('bannerPopup');
        ov.remove();
      };
      if (window.tnBack) window.tnBack.push('bannerPopup', () => close(true));
      ov.querySelector('.tn-banner-close').addEventListener('click', () => close(false));
      ov.querySelector('.tn-banner-close-txt').addEventListener('click', () => close(false));
      ov.addEventListener('click', (e) => { if (e.target === ov || e.target.classList.contains('tn-banner-wrap')) close(false); });
    }

    function loadHeaderBanners() {
      try {
        const arr = JSON.parse(localStorage.getItem('tooti-header-banners') || 'null');
        if (Array.isArray(arr)) return arr;
        const legacy = JSON.parse(localStorage.getItem('tooti-header-banner') || 'null');
        if (legacy && typeof legacy === 'object') return [legacy];
      } catch (e) {}
      return [];
    }

    function applyHeaderBanner() {
      const existing = document.getElementById('tnHeaderBanner');
      const hbList = loadHeaderBanners();
      const HB = hbList.find((b) => {
        if (!b || b.active === false || !matchesPage(b) || (b.mode !== 'color' && !b.img)) return false;
        const cMode = b.closeMode || (b.closable === false ? 'fixed' : 'cooldown24');
        if (cMode !== 'fixed' && isSeenRecently('hban_' + (b.id || '0'))) return false;
        return true;
      });
      if (!HB) {
        if (existing) existing.remove();
        return;
      }
      if (existing) return;
      const isFixed = (HB.closeMode || (HB.closable === false ? 'fixed' : 'cooldown24')) === 'fixed';
      const bar = document.createElement('div');
      bar.className = 'tn-hdr-banner' + (HB.mode === 'color' ? ' is-color' : ' is-image');
      bar.id = 'tnHeaderBanner';
      let inner = '';
      if (HB.mode === 'color') {
        const bg = HB.bgType === 'solid'
          ? (HB.color1 || '#ef4444')
          : 'linear-gradient(' + (HB.gradAngle != null ? HB.gradAngle : 135) + 'deg, ' + (HB.color1 || '#ef4444') + ', ' + (HB.color2 || '#f97316') + ')';
        bar.style.background = bg;
        bar.style.color = HB.textColor || '#ffffff';
        inner = '<div class="tn-hdr-banner-txt">' +
          '<span>' + String(HB.text || '').replace(/</g, '&lt;') + '</span>' +
          (HB.btnText ? '<span class="tn-hdr-banner-btn">' + String(HB.btnText).replace(/</g, '&lt;') + '</span>' : '') +
        '</div>';
      } else {
        inner = '<img class="tn-hdr-banner-img" src="' + String(HB.img).replace(/"/g, '') + '" alt="">';
      }
      const wrapped = HB.link
        ? '<a class="tn-hdr-banner-link" href="' + String(HB.link).replace(/"/g, '') + '">' + inner + '</a>'
        : '<div class="tn-hdr-banner-link">' + inner + '</div>';
      bar.innerHTML = wrapped + (!isFixed ? '<button type="button" class="tn-hdr-banner-close" aria-label="بستن بنر">✕</button>' : '');
      const anchor = document.getElementById('promoBar') || document.getElementById('siteHeader') || document.body.firstChild;
      document.body.insertBefore(bar, anchor);
      const clsBtn = bar.querySelector('.tn-hdr-banner-close');
      if (clsBtn) {
        clsBtn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          markSeen('hban_' + (HB.id || '0'));
          bar.remove();
        });
      }
    }

    let popTimer = null;
    let corTimer = null;
    let bPopTimer = null;
    function runDiscounts() {
      const list = loadDiscList();
      applyHeaderBanner();
      applyTopBar(list);
      const popCamp = list.find((c) => c.active !== false && c.modes && c.modes.popup && matchesPage(c) && (c.showFreq === 'always' || !isSeenRecently('pop_' + c.id)));
      const corCamp = list.find((c) => c.active !== false && c.modes && c.modes.corner && matchesPage(c) && (c.showFreq === 'always' || !isSeenRecently('cor_' + c.id)));
      const pageKey = currentPageKey();
      const bList = loadBannerPopups();
      const bPopCamp = bList.find((c) => c.active !== false && c.img && matchesPage(c) && !isSeenRecently('bpop_' + c.id + '_' + pageKey));
      clearTimeout(popTimer);
      clearTimeout(corTimer);
      clearTimeout(bPopTimer);
      if (popCamp) popTimer = setTimeout(() => showPopup(popCamp), Math.max(0, Number(popCamp.delaySec) || 0) * 1000);
      if (corCamp) corTimer = setTimeout(() => showCorner(corCamp), Math.max(0, Number(corCamp.delaySec) || 0) * 1000);
      if (bPopCamp) bPopTimer = setTimeout(() => showBannerPopup(bPopCamp), Math.max(0, Number(bPopCamp.delaySec) || 0) * 1000);
    }

    runDiscounts();
    const shCats = document.getElementById('shCats');
    if (shCats) shCats.addEventListener('click', () => setTimeout(runDiscounts, 40));
  })();

  /* ---------- ۱) تغییر تم روشن / تاریک ---------- */
  const themeBtn = $('#themeBtn');

  if (themeBtn) themeBtn.addEventListener('click', () => {
    const root = document.documentElement;
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('tooti-theme', next); } catch (e) {}
    showToast(next === 'dark' ? '🌙 حالت تاریک فعال شد' : '☀️ حالت روشن فعال شد');
  });

  /* ---------- ۲) منوی موبایل ---------- */
  const burgerBtn = $('#burgerBtn');
  const drawerClose = $('#drawerClose');
  const drawer = $('#mobileMenu');
  const overlay = $('#drawerOverlay');
  function closeDrawer(fromBack) {
    if (!drawer || !overlay || !burgerBtn) return;
    if (fromBack !== true && window.tnBack) window.tnBack.pop('drawer');
    drawer.classList.remove('open');
    overlay.classList.remove('open');
    burgerBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('drawer-open');
    document.body.style.overflow = '';
    setTimeout(() => {
      drawer.hidden = true;
      overlay.hidden = true;
    }, 350);
  }
  if (burgerBtn && drawer && overlay) {

  function openDrawer() {
    drawer.hidden = false;
    overlay.hidden = false;
    document.body.classList.add('drawer-open');
    requestAnimationFrame(() => {
      drawer.classList.add('open');
      overlay.classList.add('open');
    });
    burgerBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    if (window.tnBack) window.tnBack.push('drawer', function () { closeDrawer(true); });
  }

  burgerBtn.addEventListener('click', () => {
    drawer.classList.contains('open') ? closeDrawer() : openDrawer();
  });
  drawerClose.addEventListener('click', closeDrawer);
  overlay.addEventListener('click', closeDrawer);

  // باز/بسته کردن زیرمنوهای کشوی موبایل (آکاردئون)
  $$('.mobile-has-sub > a.nav-link').forEach(toggle => {
    toggle.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const li = toggle.closest('.mobile-has-sub');
      if (!li) return;
      const willOpen = !li.classList.contains('is-open');
      $$('.mobile-has-sub.is-open').forEach(other => {
        if (other !== li) other.classList.remove('is-open');
      });
      li.classList.toggle('is-open', willOpen);
    });
  });

  // بستن منو با کلیک روی لینک‌های برگ (غیر از سرشاخه آکاردئون)
  $$('.mobile-nav-list > li:not(.mobile-has-sub) a, .mobile-sub a, .mobile-menu-cta').forEach(link =>
    link.addEventListener('click', closeDrawer)
  );

  // باز/بسته کردن فیلترهای فروشگاه در موبایل فقط با کلیک کاربر
  const shFilterHead = $('.sh-filter-head');
  const shFilterCard = $('.sh-filter-card');
  if (shFilterHead && shFilterCard) {
    shFilterHead.addEventListener('click', (e) => {
      if (e.target && e.target.closest('#shReset')) return;
      if (window.innerWidth <= 640) {
        shFilterCard.classList.toggle('is-open');
      }
    });
  }

  // باز/بسته کردن لیست دوره‌ها در موبایل و تبلت فقط با کلیک کاربر
  const crFilterHead = $('.cr-filter-header');
  const crFilterCard = $('.cr-filter-card');
  if (crFilterHead && crFilterCard) {
    crFilterHead.addEventListener('click', () => {
      if (window.innerWidth <= 1024) {
        crFilterCard.classList.toggle('is-open');
      }
    });
  }

  // همگام‌سازی منوی پنل کاربری در منوی همبرگری و ۳ آیکون سریع (فقط در account.html)
  (function syncAccountMobileMenu() {
    const acNav = $('.ac-nav nav');
    const mobileAcc = $('#mobileAccMenu');
    if (!acNav) return;

    function syncActive(view) {
      $$('#acQuick3 .ac-q3-btn').forEach(b => b.classList.toggle('is-on', b.getAttribute('data-view') === view));
      if (mobileAcc) {
        mobileAcc.querySelectorAll('.m-ac-btn').forEach(b => {
          b.classList.toggle('is-on', b.getAttribute('data-view') === view);
        });
      }
    }

    if (mobileAcc) {
      const btns = Array.prototype.slice.call(acNav.querySelectorAll('.ac-nav-btn'));
      if (btns.length) {
        mobileAcc.hidden = false;
        mobileAcc.innerHTML = '<div class="m-ac-title">منوی پنل کاربری</div>';
        btns.forEach(srcBtn => {
          const clone = document.createElement('button');
          clone.type = 'button';
          clone.className = 'm-ac-btn' + (srcBtn.classList.contains('is-on') ? ' is-on' : '') + (srcBtn.classList.contains('ac-nav-out') ? ' is-out' : '');
          const dv = srcBtn.getAttribute('data-view');
          if (dv) clone.setAttribute('data-view', dv);
          clone.innerHTML = srcBtn.innerHTML;
          clone.addEventListener('click', () => {
            srcBtn.click();
            if (dv) syncActive(dv);
            closeDrawer();
          });
          mobileAcc.appendChild(clone);
        });
        const div = document.createElement('div');
        div.className = 'm-ac-sep';
        div.textContent = 'بخش‌های سایت';
        mobileAcc.appendChild(div);
      }
    }

    $$('#acQuick3 .ac-q3-btn').forEach(qBtn => {
      qBtn.addEventListener('click', () => {
        const dv = qBtn.getAttribute('data-view');
        const target = acNav.querySelector('.ac-nav-btn[data-view="' + dv + '"]');
        if (target) target.click();
        syncActive(dv);
      });
    });

    acNav.addEventListener('click', (e) => {
      const btn = e.target.closest('.ac-nav-btn[data-view]');
      if (btn) syncActive(btn.getAttribute('data-view'));
    });
  })();
  } // هدر موجود بود

  /* فقط یک لایه هدر هم‌زمان: مگامنو / سبد / کاربر */
  function closeHeaderMegas() {
    $$('.main-nav .nav-mega').forEach(it => it.classList.remove('mega-on'));
  }
  function closeHeaderCart() {
    hideCartDrop(false);
  }
  function closeHeaderUser() {
    var hu = $('#hdrUserIn');
    var hb = $('#hdrUserBtn');
    if (hu) hu.classList.remove('is-open');
    if (hb) hb.setAttribute('aria-expanded', 'false');
  }
  window.tootiCloseHeaderPopups = function (keep) {
    if (keep !== 'mega') closeHeaderMegas();
    if (keep !== 'cart') closeHeaderCart();
    if (keep !== 'user') closeHeaderUser();
  };
  (function exclusiveMega() {
    const items = $$('.main-nav .nav-mega');
    if (!items.length) return;
    let leaveT = null;
    function openOnly(el) {
      clearTimeout(leaveT);
      window.tootiCloseHeaderPopups('mega');
      items.forEach(it => it.classList.toggle('mega-on', it === el));
    }
    function closeAllSoon() {
      clearTimeout(leaveT);
      leaveT = setTimeout(() => items.forEach(it => it.classList.remove('mega-on')), 80);
    }
    items.forEach(it => {
      it.addEventListener('mouseenter', () => openOnly(it));
      it.addEventListener('mouseleave', closeAllSoon);
    });
    $$('.main-nav > ul > li:not(.nav-mega)').forEach(function (li) {
      li.addEventListener('mouseenter', function () { window.tootiCloseHeaderPopups(); });
    });
  })();

  /* ---------- ۳) پنل جستجو ---------- */
  const searchBtn = $('#searchBtn');
  const searchPanel = $('#searchPanel');
  const searchInput = $('#searchInput');
  const searchForm = $('#searchForm');

  let searchAnimTimer = null;
  function toggleSearch(forceOpen, fromBack) {
    if (!searchPanel || !searchBtn) return;
    const isOpen = searchPanel.classList.contains('is-open');
    const willOpen = typeof forceOpen === 'boolean' ? forceOpen : !isOpen;
    searchBtn.setAttribute('aria-expanded', String(willOpen));
    clearTimeout(searchAnimTimer);
    if (willOpen) {
      searchPanel.hidden = false;
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          searchPanel.classList.add('is-open');
        });
      });
      setTimeout(() => { if (searchInput) searchInput.focus(); }, 180);
      if (window.tnBack) window.tnBack.push('search', function () { toggleSearch(false, true); });
    } else {
      if (fromBack !== true && window.tnBack) window.tnBack.pop('search');
      searchPanel.classList.remove('is-open');
      searchAnimTimer = setTimeout(function () {
        searchPanel.hidden = true;
      }, 340);
    }
  }

  if (searchBtn) searchBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleSearch();
  });
  document.addEventListener('click', (e) => {
    if (!searchPanel || !searchPanel.classList.contains('is-open')) return;
    if (searchPanel.contains(e.target) || (searchBtn && searchBtn.contains(e.target))) return;
    toggleSearch(false);
  });

  const headerLive = $('#headerSearchLive');
  let fullSearchCatalog = null;
  let searchCatalogLoading = null;

  function ensureSearchCatalog() {
    if (fullSearchCatalog) return Promise.resolve(fullSearchCatalog);
    if (searchCatalogLoading) return searchCatalogLoading;
    searchCatalogLoading = Promise.all([
      fetch('data/shop.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : {}).catch(() => ({})),
      fetch('data/courses.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : {}).catch(() => ({})),
      fetch('data/mini-courses.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : {}).catch(() => ({})),
      fetch('data/articles.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : {}).catch(() => ({}))
    ]).then(([sh, co, mi, ar]) => {
      const list = [];
      (sh.products || []).forEach(p => {
        list.push({
          type: 'محصول',
          title: p.name || '',
          img: p.img || 'assets/images/prod-pellet.jpg',
          href: 'shop.html?id=' + encodeURIComponent(p.id),
          kw: [p.cat || '', p.bird || '', p.desc || '']
        });
      });
      (co.courses || []).forEach(c => {
        list.push({
          type: 'دوره',
          title: c.name || '',
          img: c.img || 'assets/images/hero.jpg',
          href: 'course-detail.html?id=' + encodeURIComponent(c.id),
          kw: [c.cat || '', c.teacher || '', c.desc || '']
        });
      });
      (mi.courses || []).forEach(c => {
        list.push({
          type: 'آموزش رایگان',
          title: c.name || '',
          img: c.img || 'assets/images/hero.jpg',
          href: 'mini-course-detail.html?id=' + encodeURIComponent(c.id),
          kw: [c.cat || '', c.desc || '']
        });
      });
      (ar.articles || []).forEach(a => {
        list.push({
          type: 'مقاله',
          title: a.title || '',
          img: a.img || 'assets/images/cat-parrots.jpg',
          href: 'article.html?slug=' + encodeURIComponent(a.slug || a.id),
          kw: [a.cat || '', a.topic || '', a.breed || '']
        });
      });
      fullSearchCatalog = list.length ? list : siteData;
      return fullSearchCatalog;
    });
    return searchCatalogLoading;
  }

  function findSearchMatches(q) {
    const query = (q || '').trim().replace(/\s+/g, ' ');
    if (!query) return [];
    const tokens = query.toLowerCase().split(' ').filter(Boolean);
    const pool = fullSearchCatalog || siteData;
    return pool.filter(item => {
      const hay = ((item.title || '') + ' ' + (item.type || '') + ' ' + (item.kw || []).join(' ')).toLowerCase();
      return tokens.every(t => hay.includes(t));
    }).slice(0, 20);
  }

  function renderSearchListHtml(matches) {
    return '<ul class="sr-list">' + matches.map(m =>
      '<li><a class="sr-item" href="' + (m.href || 'index.html') + '">' +
        '<img class="sr-thumb" src="' + (m.img || 'assets/images/hero.jpg') + '" alt="" loading="lazy">' +
        '<strong>' + m.title + '</strong>' +
        '<span class="sr-type">' + m.type + '</span>' +
      '</a></li>'
    ).join('') + '</ul>';
  }

  function renderHeaderLive(q, committed) {
    if (!headerLive) return;
    const query = (q || '').trim().replace(/\s+/g, ' ');
    if (!query) {
      headerLive.hidden = true;
      headerLive.innerHTML = '';
      return;
    }
    if (!fullSearchCatalog) {
      ensureSearchCatalog().then(() => {
        if (searchInput && searchInput.value.trim()) renderHeaderLive(searchInput.value, committed);
      });
    }
    const matches = findSearchMatches(query);
    headerLive.hidden = false;
    let html = '<div class="search-results-head"><span>' +
      (committed ? 'نتایج جستجو' : 'پیشنهادها') +
      ' برای <strong>«' + query + '»</strong> — ' + matches.length + ' مورد</span></div>';
    if (!matches.length) {
      html += '<p class="sr-empty">چیزی پیدا نشد؛ عبارت دیگری امتحان کن</p>';
    } else {
      html += renderSearchListHtml(matches);
    }
    headerLive.innerHTML = html;
  }
  if (searchInput) {
    searchInput.addEventListener('focus', () => ensureSearchCatalog());
    searchInput.addEventListener('input', () => renderHeaderLive(searchInput.value, false));
  }
  if (searchForm) searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = searchInput ? searchInput.value.trim() : '';
    if (!q) {
      showToast('یک عبارت برای جستجو وارد کن');
      if (searchInput) searchInput.focus();
      return;
    }
    ensureSearchCatalog().then(() => renderHeaderLive(q, true));
  });
  $$('.search-tags [data-q]').forEach(tag => {
    tag.addEventListener('click', () => {
      if (!searchInput) return;
      searchInput.value = tag.getAttribute('data-q') || '';
      searchInput.focus();
      ensureSearchCatalog().then(() => renderHeaderLive(searchInput.value, true));
    });
  });

  /* ---------- ۳.۴۵) تنظیمات لندینگ از پنل ادمین ---------- */
  (function applyLanding() {
    let L = null;
    try { L = JSON.parse(localStorage.getItem('tooti-landing') || 'null'); } catch (e) { L = null; }
    if (!L) return;
    if (Array.isArray(L.layout) && L.layout.length) {
      const main = document.getElementById('main');
      if (main) {
        L.layout.forEach(function (id) {
          const sec = document.getElementById(id);
          if (sec && sec.parentElement === main) main.appendChild(sec);
        });
      }
    }
    const money = (n) => { try { return Number(n).toLocaleString('fa-IR'); } catch (e) { return String(n); } };
    if (L.hero) {
      const k = document.querySelector('.hero .kicker');
      const h = document.querySelector('.hero h1');
      const d = document.querySelector('.hero-desc');
      const inp = document.getElementById('heroSearchInput');
      const btn = document.querySelector('.hero-search-btn');
      const tags = document.querySelector('.hero-tags');
      if (k && L.hero.kicker) k.textContent = L.hero.kicker;
      if (h && L.hero.title) h.textContent = L.hero.title;
      if (d && L.hero.desc) d.textContent = L.hero.desc;
      if (inp && L.hero.placeholder) inp.placeholder = L.hero.placeholder;
      if (btn && L.hero.btn) btn.textContent = L.hero.btn;
      if (tags && Array.isArray(L.hero.tags)) {
        tags.innerHTML = '<span>' + (L.hero.suggestLabel || 'پیشنهاد ما:') + '</span>' +
          L.hero.tags.filter(Boolean).map((t) => '<button type="button" data-query="' + t.replace(/"/g, '') + '">' + t + '</button>').join('');
      }
    }
    if (L.quick) {
      const kick = document.querySelector('.section-cats .kicker');
      const tit = document.querySelector('.section-cats h2');
      const strip = document.getElementById('catStrip');
      if (kick && L.quick.kicker) kick.textContent = L.quick.kicker;
      if (tit && L.quick.title) tit.textContent = L.quick.title;
      if (strip && Array.isArray(L.quick.items) && L.quick.items.length) {
        strip.innerHTML = L.quick.items.map((it) => {
          const href = it.link || 'shop.html';
          return '<a class="cat-tile" href="' + href + '" data-cat="' + (it.title || '') + '">' +
            '<img src="' + (it.img || '') + '" alt="' + (it.title || '') + '" width="800" height="800" loading="lazy">' +
            '<span class="cat-shade" aria-hidden="true"></span><span class="cat-label">' + (it.title || '') + '</span></a>';
        }).join('');
      }
    }
    if (L.deals) {
      const dh = document.querySelector('.deals-intro h2');
      const dp = document.querySelector('.deals-intro p');
      const ds = document.querySelector('.deals-side h2');
      if (dh && L.deals.title) dh.innerHTML = '<span class="deals-bar" aria-hidden="true"></span>' + L.deals.title;
      if (dp && L.deals.sub) dp.textContent = L.deals.sub;
      if (ds && L.deals.side) ds.textContent = L.deals.side;
      if (L.deals.end) {
        try { localStorage.setItem('tooti-deals-end', String(L.deals.end)); } catch (e) {}
      }
    }
    try {
      const shop = JSON.parse(localStorage.getItem('tooti-admin-shop') || 'null');
      const track = document.getElementById('packTrack');
      if (shop && shop.products && track) {
        const deals = shop.products.filter((p) => p.deal && !p.draft).sort((a, b) => (a.dealOrder || 0) - (b.dealOrder || 0));
        if (deals.length) {
          track.innerHTML = deals.map((p) => {
            const off = p.old > p.price && p.old ? Math.round((p.old - p.price) / p.old * 100) : 0;
            return '<article class="product-card card pack-card" data-id="' + (p.id || '') + '" data-name="' + (p.name || '') + '">' +
              '<a href="#" class="thumb"><img src="' + (p.img || '') + '" alt="">' +
              (off ? '<span class="discount-badge">' + money(off) + '٪</span>' : '') + '</a>' +
              '<div class="product-body"><h3><a href="#">' + (p.name || '') + '</a></h3>' +
              '<div class="price-row"><span class="price">' + money(p.price) + ' <small>تومان</small></span>' +
              (p.old > p.price ? '<del>' + money(p.old) + '</del>' : '') + '</div>' +
              '<button class="btn btn-primary btn-block add-to-cart" type="button">افزودن به سبد</button></div></article>';
          }).join('');
        }
      }
    } catch (e) {}
    function applyLandingColors() {
      if (!L.colors) return;
      const rootEl = document.documentElement;
      const isDark = rootEl.getAttribute('data-theme') === 'dark';
      if (isDark) {
        if (L.colors.darkAccent) {
          rootEl.style.setProperty('--green', L.colors.darkAccent);
          rootEl.style.setProperty('--green-mid', L.colors.darkAccent);
        }
        if (L.colors.darkBg) rootEl.style.setProperty('--bg', L.colors.darkBg);
      } else {
        if (L.colors.primary) {
          rootEl.style.setProperty('--green', L.colors.primary);
          rootEl.style.setProperty('--btn-green', L.colors.primary);
        }
        if (L.colors.lightBg) rootEl.style.setProperty('--bg', L.colors.lightBg);
      }
      if (L.colors.accent) rootEl.style.setProperty('--orange', L.colors.accent);
    }
    applyLandingColors();
    if (L.colors && typeof MutationObserver !== 'undefined') {
      new MutationObserver(applyLandingColors).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    }
    const secIconMap = {
      book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
      grad: '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
      bag: '<path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>',
      shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
      chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
      help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
      star: '<polygon points="12 2 15 9 22 9 17 14 18.5 21 12 17.5 5.5 21 7 14 2 9 9 9"/>',
      heart: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
      leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-3.8 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
      gift: '<polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/>',
      truck: '<path d="M1 3h15v13H1z"/><path d="M16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>',
      sparkles: '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/>'
    };
    function fillHead(secSel, block) {
      if (!block) return;
      const root = document.querySelector(secSel);
      if (!root) return;
      const k = root.querySelector('.kicker, .section-head .kicker');
      const h = root.querySelector('.section-head h2, h2');
      const hTxt = h && h.querySelector('.sec-title-txt');
      const hIco = root.querySelector('.section-head .sec-title-ico, .sec-title-ico');
      const p = root.querySelector('.section-head p');
      if (k && block.kicker) k.textContent = block.kicker;
      if (h && block.title) {
        if (hTxt) hTxt.textContent = block.title;
        else h.textContent = block.title;
      }
      if (hIco && block.icon !== undefined) {
        if (!block.icon || block.icon === 'none') {
          hIco.hidden = true;
        } else {
          hIco.hidden = false;
          if (block.icon.indexOf('data:') === 0 || block.icon.indexOf('http') === 0 || block.icon.indexOf('assets/') === 0) {
            hIco.innerHTML = '<img src="' + block.icon + '" alt="">';
          } else if (secIconMap[block.icon]) {
            hIco.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + secIconMap[block.icon] + '</svg>';
          }
        }
      }
      if (p && block.sub) p.textContent = block.sub;
    }
    fillHead('#articles', L.arts);
    fillHead('#courses', L.courses);
    fillHead('#shop', L.shop);
    fillHead('#about', L.about);
    fillHead('#gallerySec', L.reviews);
    fillHead('#faq', L.faq);
    var featIcons = {
      truck: '<path d="M1 3h15v13H1z"/><path d="M16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>',
      shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/>',
      headset: '<path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/>',
      card: '<rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/>',
      star: '<polygon points="12 2 15 9 22 9 17 14 18.5 21 12 17.5 5.5 21 7 14 2 9 9 9"/>',
      heart: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
      clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
      chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
      gift: '<polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/>',
      leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-3.8 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>'
    };
    if (L.about && L.about.items && L.about.items.length) {
      const grid = document.querySelector('#about .feature-grid');
      if (grid) {
        grid.innerHTML = L.about.items.map(function (it, i) {
          const d = featIcons[it.icon] || featIcons.star;
          return '<div class="feature-card reveal" style="--d:' + (0.05 * (i + 1)) + 's">' +
            '<span class="feature-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg></span>' +
            '<h3>' + (it.title || '') + '</h3><p>' + (it.text || '') + '</p></div>';
        }).join('');
      }
    }
    if (L.reviews && L.reviews.items && L.reviews.items.length) {
      const strip = document.getElementById('galStrip');
      if (strip) {
        strip.innerHTML = L.reviews.items.map(function (it, i) {
          const src = it.src || it.img || '';
          const idb = src.indexOf('idb:') === 0 ? src.slice(4) : '';
          const vid = it.type === 'video' || /^data:video\//.test(src) || /\.(mp4|webm|ogg|m4v)(\?|#|$)/i.test(src);
          const srcAttr = idb ? ' data-idb="' + idb + '"' : (vid ? ' src="' + src + '"' : ' src="' + src + '"');
          const inner = vid
            ? '<video' + srcAttr + ' muted playsinline preload="metadata"></video><span class="gal-play" aria-hidden="true">▶</span>'
            : '<img' + srcAttr + ' alt="نظر ' + (i + 1) + '" width="640" height="800" loading="lazy">';
          return '<button class="gallery-item' + (vid ? ' is-video' : '') + '" data-index="' + i + '" data-kind="' + (vid ? 'video' : 'image') + '" type="button" aria-label="باز کردن">' + inner + '</button>';
        }).join('');
        (function fillGalIdb() {
          function getDb() {
            return new Promise(function (resolve, reject) {
              var req = indexedDB.open('tooti-media', 1);
              req.onupgradeneeded = function () {
                if (!req.result.objectStoreNames.contains('files')) req.result.createObjectStore('files');
              };
              req.onsuccess = function () { resolve(req.result); };
              req.onerror = function () { reject(req.error); };
            });
          }
          strip.querySelectorAll('[data-idb]').forEach(function (node) {
            var id = node.getAttribute('data-idb');
            getDb().then(function (db) {
              var tx = db.transaction('files', 'readonly');
              var r = tx.objectStore('files').get(id);
              r.onsuccess = function () {
                if (r.result) node.src = URL.createObjectURL(r.result);
              };
            }).catch(function () {});
          });
        })();
      }
    }
    if (L.faq && L.faq.items && L.faq.items.length) {
      const list = document.querySelector('.faq-list');
      if (list) {
        list.innerHTML = L.faq.items.map(function (it, i) {
          const n = i + 1;
          return '<div class="faq-item card">' +
            '<button class="faq-q" aria-expanded="false" aria-controls="faqA' + n + '" id="faqQ' + n + '" type="button">' +
            '<span>' + (it.q || '') + '</span>' +
            '<svg class="faq-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg></button>' +
            '<div class="faq-a" id="faqA' + n + '" role="region"><div class="faq-a-inner"><p>' + (it.a || '') + '</p></div></div></div>';
        }).join('');
      }
    }
    if (L.arts && L.arts.items && L.arts.items.length) {
      const artTrack = document.getElementById('artTrack');
      if (artTrack) {
        artTrack.innerHTML = L.arts.items.map(function (a, i) {
          const href = 'article.html?slug=' + encodeURIComponent(a.slug || a.id);
          return '<article class="article-card card reveal" style="--d:' + (0.05 * (i + 1)) + 's">' +
            '<a href="' + href + '" class="thumb"><img src="' + (a.img || '') + '" alt=""><span class="free-badge">رایگان</span></a>' +
            '<div class="article-body"><h3><a href="' + href + '">' + (a.title || '') + '</a></h3>' +
            '<div class="article-meta"><span class="chip">' + (a.cat || 'مقاله') + '</span><span>' + (a.date || '') + '</span></div>' +
            '<a href="' + href + '" class="read-more">ادامه مطلب ←</a></div></article>';
        }).join('');
      }
    }
    if (L.courses && L.courses.items && L.courses.items.length) {
      const courseTrack = document.getElementById('courseTrack');
      if (courseTrack) {
        courseTrack.innerHTML = L.courses.items.map(function (c, i) {
          const off = c.old > c.price && c.old ? Math.round((c.old - c.price) / c.old * 100) : 0;
          const name = c.title || c.name || '';
          return '<article class="course-card card reveal" style="--d:' + (0.05 * (i + 1)) + 's" data-id="' + (c.id || '') + '">' +
            '<a href="#" class="thumb"><img src="' + (c.img || '') + '" alt="">' +
            (off ? '<span class="discount-badge">' + money(off) + '٪ تخفیف</span>' : '') + '</a>' +
            '<div class="course-body"><h3><a href="#">' + name + '</a></h3>' +
            '<div class="course-meta"><span>' + (c.lessons || '—') + ' جلسه</span></div>' +
            '<div class="price-row"><span class="price">' + money(c.price || 0) + ' <small>تومان</small></span>' +
            (c.old > c.price ? '<del>' + money(c.old) + '</del>' : '') + '</div>' +
            '<a href="#" class="btn btn-primary btn-block">مشاهده دوره</a></div></article>';
        }).join('');
      }
    }
    if (L.shop && L.shop.items && L.shop.items.length) {
      const prodTrack = document.getElementById('prodTrack');
      if (prodTrack) {
        prodTrack.innerHTML = L.shop.items.map(function (p) {
          const off = p.old > p.price && p.old ? Math.round((p.old - p.price) / p.old * 100) : 0;
          const name = p.name || p.title || '';
          return '<article class="product-card card" data-id="' + (p.id || '') + '" data-name="' + name + '">' +
            '<a href="#" class="thumb"><img src="' + (p.img || '') + '" alt="">' +
            (off ? '<span class="discount-badge">٪' + money(off) + '</span>' : '') + '</a>' +
            '<div class="product-body"><h3><a href="#">' + name + '</a></h3>' +
            '<div class="price-row"><span class="price">' + money(p.price || 0) + ' <small>تومان</small></span>' +
            (p.old > p.price ? '<del>' + money(p.old) + '</del>' : '') + '</div>' +
            '<button class="btn btn-primary btn-block add-to-cart" type="button">افزودن به سبد</button></div></article>';
        }).join('');
      }
    }
    if (L.socials) {
      const sec = document.getElementById('socials');
      if (sec) {
        const h2 = sec.querySelector('.socials-intro h2');
        const p = sec.querySelector('.socials-intro p');
        const cards = sec.querySelector('.social-cards');
        if (h2 && L.socials.title) h2.textContent = L.socials.title;
        if (p && L.socials.sub != null) p.textContent = L.socials.sub;
        if (cards && Array.isArray(L.socials.items)) {
          const SOC_SVGS = {
            instagram: '<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>',
            telegram: '<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>',
            whatsapp: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>',
            youtube: '<path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"/><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"/>',
            aparat: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="8.5" r="1.5"/><circle cx="15.5" cy="12" r="1.5"/><circle cx="12" cy="15.5" r="1.5"/><circle cx="8.5" cy="12" r="1.5"/>',
            eitaa: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
            bale: '<path d="M4 4h16v12H7l-3 3V4z"/><path d="m9 10 2 2 4-4"/>',
            rubika: '<polygon points="12 2 19 7 19 17 12 22 5 17 5 7 12 2"/>',
            x: '<path d="M4 4l16 16M20 4L4 20"/>',
            linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>',
            phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
            mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
            globe: '<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>'
          };
          const activeItems = L.socials.items.filter((it) => it && it.enabled !== false);
          sec.hidden = activeItems.length === 0;
          cards.innerHTML = activeItems.map((it) => {
            const ic = it.icon || 'globe';
            const cls = ic === 'instagram' ? 'insta' : (ic === 'telegram' ? 'tg' : 'insta');
            const icoHtml = (ic.indexOf('data:') === 0 || ic.indexOf('http') === 0 || ic.indexOf('assets/') === 0)
              ? '<img src="' + ic.replace(/"/g, '') + '" alt="" style="width:28px;height:28px;object-fit:contain">'
              : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (SOC_SVGS[ic] || SOC_SVGS.globe) + '</svg>';
            return '<a class="social-card ' + cls + '" href="' + (it.link || '#').replace(/"/g, '') + '" target="_blank" rel="noopener">' +
              '<span class="sc-ico" aria-hidden="true">' + icoHtml + '</span>' +
              '<strong>' + (it.title || '') + '</strong>' +
              (it.handle ? '<span class="sc-handle">' + it.handle + '</span>' : '') +
              (it.desc ? '<small>' + it.desc + '</small>' : '') +
              '</a>';
          }).join('');
        }
      }
    }
  })();

  /* ---------- ۳.۵) جستجوی هیرو، پیشنهادها و دسته‌ها ---------- */
  const heroSearch = $('#heroSearch');
  const heroSearchInput = $('#heroSearchInput');
  const searchResults = $('#searchResults');
  const catTiles = $$('.cat-tile');
  let selectedCat = null;

  /* ریل دسترسی سریع: حداکثر ۶ مورد در یک ردیف + جابه‌جایی با فلش چپ و راست */
  function initCatRail() {
    const rail = $('#catStrip');
    const carousel = $('#catCarousel');
    if (!rail || !carousel) return;
    const prev = $('#catPrev');
    const next = $('#catNext');
    const rtl = getComputedStyle(rail).direction === 'rtl';

    function perViewStep() {
      const items = $$('.cat-tile', rail);
      if (!items.length) return rail.clientWidth || 200;
      const w = items[0].getBoundingClientRect().width;
      const gap = parseFloat(getComputedStyle(rail).columnGap) || 0;
      const perView = Math.max(1, Math.round((rail.clientWidth + gap) / (w + gap)));
      return (w + gap) * perView;
    }

    function sync() {
      const max = rail.scrollWidth - rail.clientWidth;
      if (max <= 4) {
        carousel.classList.add('is-static');
        if (prev) prev.disabled = true;
        if (next) next.disabled = true;
        return;
      }
      carousel.classList.remove('is-static');
      const pos = rtl ? Math.abs(Math.min(rail.scrollLeft, 0)) : Math.max(rail.scrollLeft, 0);
      if (prev) prev.disabled = pos <= 2;
      if (next) next.disabled = pos >= max - 2;
    }

    function go(dir) {
      const amount = perViewStep();
      rail.scrollBy({
        left: (rtl ? -1 : 1) * amount * dir,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
      setTimeout(sync, 340);
    }

    if (prev) prev.addEventListener('click', () => go(-1));
    if (next) next.addEventListener('click', () => go(1));

    rail.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(rtl ? 1 : -1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); go(rtl ? -1 : 1); }
    });

    let ticking = false;
    rail.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => { ticking = false; sync(); });
    }, { passive: true });

    window.addEventListener('resize', sync);
    sync();
    setTimeout(sync, 400);
    rail.dataset.railReady = '1';
  }
  initCatRail();

  // داده‌های نمونه برای جستجو (بعداً با محتوای واقعی سایت پر می‌شود)
  const siteData = [
    { type: 'دسته‌بندی', cat: 'طوطی',   title: 'طوطی‌سانان — عروس هلندی، کاسکو، مرغ عشق', href: '#categories', kw: ['طوطی', 'عروس هلندی', 'کاسکو', 'مرغ عشق'] },
    { type: 'دسته‌بندی', cat: 'قرقاول', title: 'قرقاول — پرورش و نگهداری', href: '#categories', kw: ['قرقاول', 'پرورش'] },
    { type: 'دسته‌بندی', cat: 'آبزی',   title: 'پرندگان آبزی — اردک، قو، غاز', href: '#categories', kw: ['آبزی', 'اردک', 'قو', 'غاز'] },
    { type: 'دسته‌بندی', cat: 'ماکیان', title: 'ماکیان — طاووس، بلدرچین', href: '#categories', kw: ['ماکیان', 'طاووس', 'بلدرچین'] },
    { type: 'دسته‌بندی', cat: 'قناری',  title: 'قناری و فنچ', href: '#categories', kw: ['قناری', 'فنچ'] },
    { type: 'دسته‌بندی', cat: 'کبوتر',  title: 'کبوتر و قمری', href: '#categories', kw: ['کبوتر', 'قمری'] },
    { type: 'محصول', title: 'غذای کامل طوطی (پلت)', href: '#shop', kw: ['غذا', 'طوطی', 'پلت'] },
    { type: 'محصول', title: 'ارزن مخصوص عروس هلندی', href: '#shop', kw: ['ارزن', 'عروس هلندی', 'غذا'] },
    { type: 'محصول', title: 'اسباب‌بازی چوبی جویدنی', href: '#shop', kw: ['اسباب بازی', 'چوبی', 'اسباب‌بازی'] },
    { type: 'محصول', title: 'قفس متوسط با تجهیزات کامل', href: '#shop', kw: ['قفس'] },
    { type: 'محصول', title: 'مولتی‌ویتامین پرندگان', href: '#shop', kw: ['ویتامین', 'مکمل'] },
    { type: 'محصول', title: 'ظرف آبخوری اتوماتیک', href: '#shop', kw: ['آبخوری', 'آب'] },
    { type: 'دوره', title: 'نگهداری حرفه‌ای طوطی در خانه', href: '#courses', kw: ['دوره', 'نگهداری', 'طوطی'] },
    { type: 'دوره', title: 'آموزش سخن‌گویی طوطی', href: '#courses', kw: ['سخن‌گویی', 'آموزش', 'طوطی'] },
    { type: 'دوره', title: 'پرورش قرقاول از صفر تا صد', href: '#courses', kw: ['پرورش', 'قرقاول'] },
    { type: 'مقاله', title: 'راهنمای کامل خرید اولین طوطی', href: '#articles', kw: ['خرید', 'طوطی', 'راهنما'] },
    { type: 'مقاله', title: '۱۰ اشتباه رایج در تغذیه پرندگان خانگی', href: '#articles', kw: ['تغذیه', 'اشتباه'] },
    { type: 'مقاله', title: 'چطور عروس هلندی را اهلی و رام کنیم؟', href: '#articles', kw: ['اهلی', 'رام', 'عروس هلندی'] },
    { type: 'مقاله', title: 'راهنمای کامل نگهداری قرقاول در خانه و باغ', href: '#articles', kw: ['قرقاول', 'نگهداری'] },
    { type: 'مقاله', title: 'قناری خونت آواز نمی‌خونه؟ این ۷ ترفند رو امتحان کن', href: '#articles', kw: ['قناری', 'آواز'] },
    { type: 'مقاله', title: 'چک‌لیست تمیز کردن قفس پرنده', href: '#articles', kw: ['قفس', 'تمیز', 'بهداشت'] },
    { type: 'دوره', title: 'پرورش و نگهداری طاووس', href: '#courses', kw: ['طاووس', 'پرورش'] },
    { type: 'دوره', title: 'پرورش حرفه‌ای قناری', href: '#courses', kw: ['قناری', 'پرورش'] },
    { type: 'دوره', title: 'پرورش اردک و غاز خانگی', href: '#courses', kw: ['اردک', 'غاز', 'آبزی'] }
  ];

  function selectCategory(tile) {
    catTiles.forEach(t => {
      t.classList.toggle('selected', t === tile);
      t.setAttribute('aria-pressed', String(t === tile));
    });
    selectedCat = tile ? tile.dataset.cat : null;
  }

  function renderResults(q) {
    if (!searchResults) return;
    const query = q.trim().replace(/\s+/g, ' ');
    if (!query) {
      searchResults.hidden = true;
      searchResults.innerHTML = '';
      return;
    }
    if (!fullSearchCatalog) {
      ensureSearchCatalog().then(() => {
        if (heroSearchInput && heroSearchInput.value.trim()) renderResults(heroSearchInput.value);
      });
    }
    const matches = findSearchMatches(query);

    searchResults.hidden = false;

    let html =
      '<div class="search-results-head">' +
        '<span>نتایج جستجو برای <strong>«' + query + '»</strong> — ' + matches.length + ' مورد</span>' +
        '<button class="sr-close" id="srClose" aria-label="بستن نتایج">✕</button>' +
      '</div>';

    if (!matches.length) {
      html += '<p class="sr-empty">😕 چیزی پیدا نشد! یه کلمه دیگه امتحان کن</p>';
    } else {
      html += renderSearchListHtml(matches);
    }

    searchResults.innerHTML = html;

    const closeBtn = $('#srClose');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => { searchResults.hidden = true; });
    }

    $$('.sr-item', searchResults).forEach(link => {
      link.addEventListener('click', () => {
        searchResults.hidden = true;
      });
    });
  }

  if (heroSearchInput) {
    heroSearchInput.addEventListener('focus', () => ensureSearchCatalog());
    heroSearchInput.addEventListener('input', () => renderResults(heroSearchInput.value));
  }

  if (heroSearch) heroSearch.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = heroSearchInput.value.trim();
    if (!q) {
      showToast('یه چیزی بنویس تا برات بگردیم 🔍');
      heroSearchInput.focus();
      return;
    }
    ensureSearchCatalog().then(() => renderResults(q));
  });

  // کلمه‌های پیشنهادی: اول می‌روند داخل باکس، بعد با زدن «جستجو کن» نمایش داده می‌شوند
  $$('.hero-tags button').forEach(tag => {
    tag.addEventListener('click', () => {
      if (!heroSearchInput) return;
      heroSearchInput.value = tag.dataset.query || '';
      heroSearchInput.focus();
      ensureSearchCatalog().then(() => renderResults(heroSearchInput.value));
    });
  });

  // انتخاب دسته‌بندی
  catTiles.forEach(tile => {
    tile.addEventListener('click', () => {
      selectCategory(tile);
      showToast('✓ «' + tile.dataset.cat + '»');
      const target = document.querySelector(tile.dataset.goto || '#shop');
      if (target) target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  });

  // بستن نتایج با کلیک بیرون
  document.addEventListener('click', (e) => {
    if (!searchResults || searchResults.hidden) return;
    if (!searchResults.contains(e.target) && !(heroSearch && heroSearch.contains(e.target))) {
      searchResults.hidden = true;
    }
  });

  /* ---------- ۳.۵۵) تایمر پک‌های شگفت‌انگیز ---------- */
  (function dealsTimer() {
    const hEl = $('#dHours'), mEl = $('#dMins'), sEl = $('#dSecs');
    if (!hEl) return;
    const KEY = 'tooti-deals-end';
    let end = 0;
    try { end = parseInt(localStorage.getItem(KEY) || '0', 10); } catch (e) {}
    if (!end || end < Date.now()) {
      end = Date.now() + 12 * 60 * 60 * 1000;
      try { localStorage.setItem(KEY, String(end)); } catch (e) {}
    }
    const fa2 = (n) => String(n).padStart(2, '0').replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
    function tick() {
      let ms = end - Date.now();
      if (ms < 0) ms = 0;
      const total = Math.floor(ms / 1000);
      hEl.textContent = fa2(Math.floor(total / 3600));
      mEl.textContent = fa2(Math.floor((total % 3600) / 60));
      sEl.textContent = fa2(total % 60);
      if (ms === 0) clearInterval(timer);
    }
    tick();
    const timer = setInterval(tick, 1000);
  })();

  /* ---------- ۳.۶) کاروسل‌های افقی ---------- */
  function wrapCarouselInner(track) {
    let inner = track.querySelector(':scope > .car-inner');
    if (inner) return inner;
    inner = document.createElement('div');
    inner.className = 'car-inner';
    while (track.firstChild) inner.appendChild(track.firstChild);
    track.appendChild(inner);
    return inner;
  }

  function cardStep(inner) {
    const first = inner.children[0];
    if (!first) return 240;
    const gap = parseFloat(getComputedStyle(inner).columnGap || getComputedStyle(inner).gap) || 16;
    return first.getBoundingClientRect().width + gap;
  }

  function setupCarousel(trackSel, prevSel, nextSel) {
    const track = $(trackSel);
    const prev = $(prevSel);
    const next = $(nextSel);
    if (!track || !prev || !next) return null;

    const inner = wrapCarouselInner(track);
    const rtl = getComputedStyle(track).direction === 'rtl';
    let pos = 0; // فاصله از ابتدای لیست (همیشه ≥ ۰)

    const maxPos = () => Math.max(0, inner.scrollWidth - track.clientWidth);

    function isNativeScroll() {
      return window.innerWidth <= 1024 || getComputedStyle(track).overflowX === 'auto';
    }

    function syncNativeArrows() {
      const max = track.scrollWidth - track.clientWidth;
      if (max <= 4) {
        prev.disabled = true;
        next.disabled = true;
        return;
      }
      const p = rtl ? Math.abs(Math.min(track.scrollLeft, 0)) : Math.max(track.scrollLeft, 0);
      prev.disabled = p <= 2;
      next.disabled = p >= max - 2;
    }

    function apply(smooth) {
      if (isNativeScroll()) {
        inner.classList.remove('is-center');
        inner.style.transform = 'none';
        syncNativeArrows();
        return;
      }
      const max = maxPos();
      const few = inner.scrollWidth <= track.clientWidth + 4;
      inner.classList.toggle('is-center', few);
      if (few) {
        pos = 0;
        inner.style.transform = 'none';
        prev.disabled = true;
        next.disabled = true;
        return;
      }
      pos = Math.max(0, Math.min(max, pos));
      inner.style.transition = smooth && !prefersReducedMotion ? 'transform .35s cubic-bezier(.2,.7,.3,1)' : 'none';
      const x = rtl ? pos : -pos;
      inner.style.transform = 'translate3d(' + x + 'px,0,0)';
      prev.disabled = pos <= 2;
      next.disabled = pos >= max - 2;
    }

    const stepPx = () => {
      const s = cardStep(inner);
      const visible = Math.max(1, Math.round(track.clientWidth / s));
      return s * visible;
    };

    prev.addEventListener('click', () => {
      if (isNativeScroll()) {
        track.scrollBy({ left: (rtl ? 1 : -1) * stepPx(), behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        setTimeout(syncNativeArrows, 340);
        return;
      }
      pos -= stepPx();
      apply(true);
    });
    next.addEventListener('click', () => {
      if (isNativeScroll()) {
        track.scrollBy({ left: (rtl ? -1 : 1) * stepPx(), behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        setTimeout(syncNativeArrows, 340);
        return;
      }
      pos += stepPx();
      apply(true);
    });
    track.addEventListener('scroll', () => { if (isNativeScroll()) syncNativeArrows(); }, { passive: true });
    window.addEventListener('resize', () => apply(false));

    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); pos += rtl ? stepPx() : -stepPx(); apply(true); }
      if (e.key === 'ArrowRight') { e.preventDefault(); pos += rtl ? -stepPx() : stepPx(); apply(true); }
    });

    apply(false);
    return { track, inner, getPos: () => pos, setPos: (p, smooth) => { pos = p; apply(smooth); }, maxPos, rtl };
  }

  function enableDragScroll(carousel) {
    if (!carousel) return;
    const { track, inner, getPos, setPos, maxPos, rtl } = carousel;
    let isDown = false;
    let startX = 0;
    let startPos = 0;
    let moved = false;

    track.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      isDown = true;
      moved = false;
      startX = e.clientX;
      startPos = getPos();
    });

    window.addEventListener('pointermove', (e) => {
      if (!isDown) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 6) {
        if (!moved) {
          moved = true;
          track.classList.add('dragging');
          inner.style.transition = 'none';
        }
        const next = rtl ? startPos + dx : startPos - dx;
        setPos(next, false);
      }
    });

    function release() {
      if (!isDown) return;
      isDown = false;
      track.classList.remove('dragging');
      if (!moved) return;
      const max = maxPos();
      if (max <= 0) return;
      const step = cardStep(inner);
      const target = Math.round(getPos() / step) * step;
      setPos(target, true);
    }

    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    track.addEventListener('dragstart', (e) => e.preventDefault());

    track.addEventListener('click', (e) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
        moved = false;
      }
    }, true);
  }

  [
    ['#artTrack', '#artPrev', '#artNext'],
    ['#courseTrack', '#coursePrev', '#courseNext'],
    ['#prodTrack', '#prodPrev', '#prodNext'],
    ['#packTrack', '#packPrev', '#packNext'],
    ['#galStrip', '#galPrev', '#galNext']
  ].forEach(([trackSel, prevSel, nextSel]) => {
    enableDragScroll(setupCarousel(trackSel, prevSel, nextSel));
  });

  /* ---------- ۳.۷) گالری تصاویر (پاپ‌آپ) ---------- */
  (function gallery() {
    const lightbox = $('#lightbox');
    const lbImg = $('#lbImg');
    const lbVideo = $('#lbVideo');
    const lbWrap = $('#lbZoomWrap');
    const lbCounter = $('#lbCounter');
    const lbThumbs = $('#lbThumbs');
    const lbRange = $('#lbZoomRange');
    const lbZoomInBtn = $('#lbZoomIn');
    const lbZoomOutBtn = $('#lbZoomOut');
    const items = $$('.gallery-item');
    if (!lightbox || !items.length) return;

    const n = items.length;
    const faNum = (x) => String(x).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
    let current = 0;
    let zoom = 1;
    let pan = { x: 0, y: 0 };

    // ساخت تامنیل‌های پایین از روی عکس‌های نوار گالری
    items.forEach((item, i) => {
      const thumb = document.createElement('button');
      thumb.type = 'button';
      thumb.className = 'lb-thumb' + (i === 0 ? ' active' : '');
      thumb.setAttribute('aria-label', 'نمایش مورد ' + faNum(i + 1));
      const media = item.querySelector('img, video');
      if (media) {
        const clone = media.cloneNode(true);
        clone.removeAttribute('loading');
        if (clone.tagName === 'VIDEO') { clone.muted = true; clone.removeAttribute('controls'); }
        thumb.appendChild(clone);
      }
      if (item.classList.contains('is-video') || item.getAttribute('data-kind') === 'video') {
        const mark = document.createElement('span');
        mark.className = 'gal-play';
        mark.textContent = '▶';
        thumb.appendChild(mark);
      }
      thumb.addEventListener('click', () => goTo(i));
      lbThumbs.appendChild(thumb);
    });
    const thumbs = $$('.lb-thumb', lbThumbs);

    function clampPan() {
      // محدود کردن جابه‌جایی تا لبه‌های تصویر از کادر بیرون نزند
      const wrapRect = lbWrap.getBoundingClientRect();
      const scaledW = (lbImg.offsetWidth || wrapRect.width) * zoom;
      const scaledH = (lbImg.offsetHeight || wrapRect.height) * zoom;
      const maxX = Math.max(0, (scaledW - wrapRect.width) / 2);
      const maxY = Math.max(0, (scaledH - wrapRect.height) / 2);
      pan.x = Math.max(-maxX, Math.min(maxX, pan.x));
      pan.y = Math.max(-maxY, Math.min(maxY, pan.y));
      lbImg.style.transform = 'translate(' + pan.x + 'px,' + pan.y + 'px) scale(' + zoom + ')';
    }

    function setZoom(z) {
      zoom = Math.max(1, Math.min(3, z));
      if (lbRange) lbRange.value = zoom;
      lbImg.classList.toggle('zoomed', zoom > 1.01);
      if (zoom <= 1.01) { pan.x = 0; pan.y = 0; }
      clampPan();
    }

    function goTo(i) {
      current = (i + n) % n;
      const item = items[current];
      const img = item.querySelector('img');
      const vidEl = item.querySelector('video');
      const src = item.dataset.media || (vidEl ? vidEl.currentSrc || vidEl.src : '') || (img ? img.src : '');
      const isVideo = item.dataset.kind === 'video' || item.classList.contains('is-video') ||
        /^data:video\//i.test(src) || /\.(mp4|webm|ogg|m4v)(\?|#|$)/i.test(src);

      if (isVideo) {
        // حالت ویدیو: پخش‌کننده با کنترل‌های مخصوص خودش
        lbImg.hidden = true;
        lbVideo.hidden = false;
        lbVideo.src = src;
      } else {
        lbVideo.hidden = true;
        lbVideo.pause();
        lbVideo.removeAttribute('src');
        lbImg.hidden = false;
        lbImg.classList.remove('swap');
        void lbImg.offsetWidth; // ری‌استارت انیمیشن تغییر تصویر
        lbImg.src = src;
        lbImg.alt = img ? img.alt : '';
        lbImg.classList.add('swap');
      }
      lbCounter.textContent = faNum(current + 1) + ' / ' + faNum(n);
      // زوم فقط برای عکس‌هاست
      if (lbZoomInBtn) lbZoomInBtn.disabled = isVideo;
      if (lbZoomOutBtn) lbZoomOutBtn.disabled = isVideo;
      if (lbRange) lbRange.disabled = isVideo;
      setZoom(1);
      thumbs.forEach((t, idx) => t.classList.toggle('active', idx === current));
      // تامنیل انتخاب‌شده همیشه وسط ردیف بیاید
      requestAnimationFrame(centerThumb);
    }

    // وسط‌آوردن تامنیل فعال با انیمیشن نرم (سازگار با RTL و همه مرورگرها)
    function centerThumb() {
      var active = thumbs[current];
      if (!active) return;
      var left = active.offsetLeft - (lbThumbs.clientWidth - active.offsetWidth) / 2;
      lbThumbs.scrollTo({ left: left, behavior: (typeof prefersReducedMotion !== 'undefined' && prefersReducedMotion) ? 'auto' : 'smooth' });
    }

    function openLightbox(i) {
      current = i;
      goTo(i);
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
      requestAnimationFrame(() => lightbox.classList.add('open'));
      if (window.tnBack) window.tnBack.push('lightbox', function () { closeLightbox(true); });
    }

    function closeLightbox(fromBack) {
      if (fromBack !== true && window.tnBack) window.tnBack.pop('lightbox');
      lightbox.classList.remove('open');
      document.body.style.overflow = '';
      if (lbVideo) { lbVideo.pause(); }
      setTimeout(() => { lightbox.hidden = true; }, 250);
    }

    items.forEach((item, i) => {
      item.addEventListener('click', () => openLightbox(i));
    });

    $('#lbClose').addEventListener('click', closeLightbox);var noCloseUntil = 0;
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

    $('#lbPrev') && $('#lbPrev').addEventListener('click', () => goTo(current - 1));
    $('#lbNext') && $('#lbNext').addEventListener('click', () => goTo(current + 1));
    $('#lbZoomIn') && $('#lbZoomIn').addEventListener('click', () => setZoom(zoom + 0.25));
    $('#lbZoomOut') && $('#lbZoomOut').addEventListener('click', () => setZoom(zoom - 0.25));
    if (lbRange) lbRange.addEventListener('input', () => setZoom(parseFloat(lbRange.value)));
    lbWrap.addEventListener('wheel', (e) => {
      if (lbImg.hidden) return;
      e.preventDefault();
      setZoom(zoom + (e.deltaY < 0 ? 0.18 : -0.18));
    }, { passive: false });

    // دابل‌کلیک روی تصویر = زوم / بازگشت
    // (روی کل کادر می‌شنویم؛ چون بعد از زوم، رویدادها به کادر منتقل می‌شوند)
    lbWrap.addEventListener('dblclick', () => {
      if (lbImg.hidden) return; // برای ویدیو زوم نداریم
      setZoom(zoom > 1.05 ? 1 : 2);
    });

    // بعد از زوم: کشیدن با موس یا لمس تصویر را چپ/راست/بالا/پایین جابه‌جا می‌کند
    let panning = false;
    let lastX = 0;
    let lastY = 0;

    lbWrap.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') return;
      if (zoom <= 1.01) return; // بدون زوم، جابه‌جایی لازم نیست
      panning = true;
      lastX = e.clientX;
      lastY = e.clientY;
      lbImg.classList.add('panning');
      try { lbWrap.setPointerCapture(e.pointerId); } catch (_) {}
    });

    lbWrap.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch' || !panning) return;
      pan.x += e.clientX - lastX;
      pan.y += e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      clampPan();
    });

    function endPan() {
      if (panning) noCloseUntil = Date.now() + 350;
      panning = false;
      lbImg.classList.remove('panning');
    }
    lbWrap.addEventListener('pointerup', endPan);
    lbWrap.addEventListener('pointercancel', endPan);

    // پشتیبانی لمسی موبایل و تبلت: دو انگشت زوم، دو بار ضربه زوم و کشیدن برای جابه‌جایی
    let tPanning = false;
    let tStartX = 0;
    let tStartY = 0;
    let tMoved = false;
    let lastTap = 0;
    let lastTapX = 0;
    let lastTapY = 0;
    let pinching = false;
    let pinchDist = 0;
    let pinchZoom = 1;
    function touchDist(ts) {
      return Math.hypot(ts[0].clientX - ts[1].clientX, ts[0].clientY - ts[1].clientY);
    }

    lbWrap.addEventListener('touchstart', (e) => {
      if (lbImg.hidden) { tPanning = false; pinching = false; return; }
      if (e.touches.length === 2) {
        pinching = true;
        tPanning = false;
        tMoved = true;
        pinchDist = touchDist(e.touches);
        pinchZoom = zoom;
        return;
      }
      if (e.touches.length !== 1 || pinching) { tPanning = false; return; }
      const t = e.touches[0];
      tStartX = t.clientX;
      tStartY = t.clientY;
      tMoved = false;
      if (zoom > 1.01) {
        tPanning = true;
        lbImg.classList.add('panning');
      }
    }, { passive: true });

    lbWrap.addEventListener('touchmove', (e) => {
      if (lbImg.hidden) return;
      if (pinching && e.touches.length === 2) {
        e.preventDefault();
        const d = touchDist(e.touches);
        if (pinchDist > 8) {
          tMoved = true;
          setZoom(pinchZoom * (d / pinchDist));
        }
        return;
      }
      if (!tPanning || e.touches.length !== 1 || zoom <= 1.01) return;
      e.preventDefault();
      const t = e.touches[0];
      const dx = t.clientX - tStartX;
      const dy = t.clientY - tStartY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) tMoved = true;
      pan.x += dx;
      pan.y += dy;
      tStartX = t.clientX;
      tStartY = t.clientY;
      clampPan();
    }, { passive: false });

    lbWrap.addEventListener('touchend', (e) => {
      if (pinching) {
        if (e.touches.length < 2) {
          pinching = false;
          noCloseUntil = Date.now() + 350;
        }
        return;
      }
      if (tPanning) {
        if (tMoved) noCloseUntil = Date.now() + 350;
        tPanning = false;
        lbImg.classList.remove('panning');
      }
      if (lbImg.hidden || tMoved || e.changedTouches.length !== 1) return;
      const t = e.changedTouches[0];
      const now = Date.now();
      if (now - lastTap < 320 && Math.hypot(t.clientX - lastTapX, t.clientY - lastTapY) < 36) {
        e.preventDefault();
        lastTap = 0;
        noCloseUntil = now + 350;
        setZoom(zoom > 1.05 ? 1 : 2);
      } else {
        lastTap = now;
        lastTapX = t.clientX;
        lastTapY = t.clientY;
      }
    }, { passive: false });

    lbWrap.addEventListener('touchcancel', () => {
      tPanning = false;
      lbImg.classList.remove('panning');
    }, { passive: true });

    // جلوگیری از درگ بومی تصویر
    lbImg.addEventListener('dragstart', (e) => e.preventDefault());

    // کلیدهای میان‌بر: Esc بستن، جهت‌ها، + و -
    document.addEventListener('keydown', (e) => {
      if (lightbox.hidden) return;
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowLeft') goTo(current - 1);
      else if (e.key === 'ArrowRight') goTo(current + 1);
      else if (e.key === '+' || e.key === '=') setZoom(zoom + 0.25);
      else if (e.key === '-') setZoom(zoom - 0.25);
    });
  })();

  /* ---------- ۳.۸) چت پشتیبانی + تلگرام / واتساپ / گفتینو ---------- */
  (function chatSupport() {
    const fab = $('#chatFab');
    const panel = $('#chatPanel');
    const closeBtn = $('#chatClose');
    const onlineBtn = $('#chatOnlineBtn');
    const tgLink = $('#chatTgLink');
    const waLink = $('#chatWaLink');
    if (!fab || !panel) return;

    let onlineCfg = {
      goftinoEnabled: true,
      goftinoId: '7Bm6t8',
      telegramUrl: 'https://t.me/tootinini',
      whatsappUrl: 'https://wa.me/989123456789'
    };
    try {
      const savedOnl = JSON.parse(localStorage.getItem('tooti-online-config') || 'null');
      if (savedOnl && typeof savedOnl === 'object') onlineCfg = Object.assign(onlineCfg, savedOnl);
    } catch (e) {}

    if (tgLink) {
      if (onlineCfg.telegramUrl) tgLink.setAttribute('href', onlineCfg.telegramUrl);
      else tgLink.hidden = true;
    }
    if (waLink) {
      if (onlineCfg.whatsappUrl) waLink.setAttribute('href', onlineCfg.whatsappUrl);
      else waLink.hidden = true;
    }

    let pendingOpenGoftino = false;
    if (onlineCfg.goftinoEnabled !== false && onlineCfg.goftinoId && !document.getElementById('tootiGoftinoScript')) {
      window.addEventListener('goftino_ready', function () {
        if (pendingOpenGoftino && window.Goftino && typeof window.Goftino.open === 'function') {
          pendingOpenGoftino = false;
          try { window.Goftino.open(); } catch (e) {}
        }
      });
      try {
        const i = String(onlineCfg.goftinoId).trim();
        const g = document.createElement('script');
        const s = 'https://www.goftino.com/widget/' + encodeURIComponent(i);
        const l = localStorage.getItem('goftino_' + i);
        g.id = 'tootiGoftinoScript';
        g.type = 'text/javascript';
        g.async = true;
        g.src = l ? (s + '?o=' + encodeURIComponent(l)) : s;
        document.getElementsByTagName('head')[0].appendChild(g);
      } catch (e) {}
    }

    function openChat() {
      panel.hidden = false;
      requestAnimationFrame(() => panel.classList.add('open'));
      fab.setAttribute('aria-expanded', 'true');
      if (window.tnBack) window.tnBack.push('supportChat', function () { closeChat(true); });
    }

    function closeChat(fromBack) {
      if (fromBack !== true && window.tnBack) window.tnBack.pop('supportChat');
      panel.classList.remove('open');
      fab.setAttribute('aria-expanded', 'false');
      setTimeout(() => { panel.hidden = true; }, 250);
    }

    fab.addEventListener('click', () => {
      panel.classList.contains('open') ? closeChat() : openChat();
    });
    if (closeBtn) closeBtn.addEventListener('click', closeChat);

    if (onlineBtn) {
      onlineBtn.addEventListener('click', () => {
        closeChat();
        if (onlineCfg.goftinoEnabled !== false && window.Goftino && typeof window.Goftino.open === 'function') {
          try { window.Goftino.open(); return; } catch (e) {}
        }
        pendingOpenGoftino = true;
        if (typeof window.tootiToast === 'function') window.tootiToast('در حال باز کردن چت آنلاین گفتینو...');
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && panel.classList.contains('open')) closeChat();
    });
  })();

  /* ---------- ۴) سبد خرید ---------- */
  const cartCountEl = $('#cartCount');
  const cartBtn = $('#cartBtn');
  const cartWrap = $('#cartWrap');
  const cartLayer = $('#cartLayer');
  const cartDrawer = $('#cartDrop');
  const cartDropList = $('#cartDropList');
  const cartDropEmpty = $('#cartDropEmpty');
  const cartDropFoot = $('#cartDropFoot');
  const cartDropTotal = $('#cartDropTotal');
  const cartDropSave = $('#cartDropSave');
  const CART_KEY = 'tooti-cart-items';
  const CART_IMAGE_FALLBACK = 'assets/images/cart-placeholder.svg';
  // سقف خرید کالاها از یک تنظیم مشترک خوانده می‌شود؛ تعداد دوره‌ها یک است.
  window.tootiCartSettings = Object.assign({ maxQty: 99, courseMaxQty: 1 }, window.tootiCartSettings || {});
  let cartItems = [];
  let cartReturnFocus = null;
  let cartFocusTimer = null;

  function toEnDigits(s) {
    return String(s == null ? '' : s)
      .replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
      .replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
  }
  function parsePrice(text) {
    return parseInt(toEnDigits(text).replace(/[^\d]/g, ''), 10) || 0;
  }
  function faMoney(n) {
    return (Number(n) || 0).toLocaleString('fa-IR') + ' تومان';
  }
  function faNum(n) {
    return String(n).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; });
  }
  function cartEscape(text) {
    return String(text == null ? '' : text).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function cartMaxQty(item) {
    var settings = window.tootiCartSettings || {};
    var isCourse = item && /course/.test(item.kind || '');
    var limit = isCourse ? Number(settings.courseMaxQty || 1) : Number(item && item.maxQty);
    if (!Number.isFinite(limit) || limit < 1) {
      var defaultLimit = Number(settings.maxQty);
      limit = Number.isFinite(defaultLimit) && defaultLimit >= 1 ? defaultLimit : 99;
    }
    return Math.max(1, Math.floor(limit));
  }
  function cartQty() {
    return cartItems.reduce((sum, it) => sum + it.qty, 0);
  }
  function cartSum() {
    return cartItems.reduce((sum, it) => sum + it.price * it.qty, 0);
  }
  function lineSave(it) {
    var unit = Number(it.old) > it.price ? Number(it.old) - it.price : Number(it.save) || 0;
    return Math.max(0, unit) * it.qty;
  }
  function cartSaved() {
    return cartItems.reduce((sum, it) => sum + lineSave(it), 0);
  }
  function cartGross() { return cartSum() + cartSaved(); }
  function cartOffPct(it) {
    var oldP = Number(it && it.old) || 0;
    var price = Number(it && it.price) || 0;
    if (oldP <= price) return 0;
    return Math.max(1, Math.round((oldP - price) / oldP * 100));
  }
  function fillSaveFromDom(it) {
    var card = $$('.product-card, .sh-card').find(function (c) { return c.dataset.name === it.name; });
    if (!card) return;
    var image = card.querySelector('img');
    if (!it.img && image) it.img = image.getAttribute('src');
    var pEl = card.querySelector('.price, .sh-price strong');
    var dEl = card.querySelector('del');
    if (pEl) it.price = parsePrice(pEl.textContent);
    if (dEl) it.old = parsePrice(dEl.textContent);
    if (Number(it.old) > Number(it.price)) it.save = Number(it.old) - Number(it.price);
  }
  function loadCart() {
    var saved;
    try { saved = JSON.parse(localStorage.getItem(CART_KEY) || '[]'); } catch (e) { saved = []; }
    if (!Array.isArray(saved)) saved = [];
    cartItems = saved.filter(function (it) {
      return it && typeof it.name === 'string' && it.name.trim() && (it.qty == null || Number(toEnDigits(it.qty)) > 0);
    }).map(function (it) {
      var item = Object.assign({}, it);
      fillSaveFromDom(item);
      item.price = Math.max(0, Number(item.price) || 0);
      item.old = Math.max(0, Number(item.old) || 0);
      item.qty = Math.min(cartMaxQty(item), Math.max(1, Math.floor(Number(toEnDigits(item.qty)) || 1)));
      item.img = item.img || item.image || item.thumbnail || CART_IMAGE_FALLBACK;
      if (item.old > item.price) item.save = item.old - item.price;
      return item;
    });
  }
  function saveCart() {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cartItems));
      localStorage.setItem('tooti-cart', String(cartQty()));
    } catch (e) {}
  }
  function updateCartBadge() {
    const n = cartQty();
    const txt = n > 99 ? '+۹۹' : faNum(n);
    if (cartCountEl) {
      cartCountEl.textContent = txt;
      cartCountEl.hidden = n === 0;
      cartCountEl.classList.remove('pop');
      void cartCountEl.offsetWidth;
      if (n > 0) cartCountEl.classList.add('pop');
    }
    const bnBadge = $('#bnCartCount');
    if (bnBadge) {
      bnBadge.textContent = txt;
      bnBadge.hidden = n === 0;
    }
    const mmBadge = $('#mmCartCount');
    if (mmBadge) {
      mmBadge.textContent = txt;
      mmBadge.hidden = n === 0;
    }
  }
  function renderCartDrop() {
    if (!cartDropList) return;
    var active = document.activeElement;
    var focusIndex = active && cartDropList.contains(active) ? Number(active.dataset.i) : -1;
    var focusSelector = active && active.classList.contains('cart-qty-input') ? '.cart-qty-input' :
      (active && active.classList.contains('cart-line-x') ? '.cart-line-x' :
        (active && active.dataset.act ? '[data-act="' + active.dataset.act + '"]' : ''));
    var nEl = $('#cartPickN');
    var gEl = $('#cartDropGross');
    if (nEl) nEl.textContent = faNum(cartQty());
    if (cartDropEmpty) cartDropEmpty.hidden = cartItems.length > 0;
    if (cartDropFoot) cartDropFoot.hidden = cartItems.length === 0;
    cartDropList.innerHTML = cartItems.map(function (it, idx) {
      var q = it.qty;
      var maxQ = cartMaxQty(it);
      var atMax = q >= maxQ;
      var name = cartEscape(it.name);
      var minusIcon = q === 1
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7"/></svg>'
        : '−';
      var off = cartOffPct(it);
      var offHtml = off > 0 ? '<span class="cart-line-off" title="تخفیف">' + faNum(off) + '٪</span>' : '';
      return '<div class="cart-line" role="listitem">' +
        '<div class="cart-line-media">' + offHtml + '<img src="' + cartEscape(it.img) + '" alt="' + name + '" width="82" height="82"></div>' +
        '<div class="cart-line-info">' +
          '<div class="cart-line-top"><strong class="cart-line-name">' + name + '</strong>' +
            '<button type="button" class="cart-line-x" data-i="' + idx + '" aria-label="حذف ' + name + '" title="حذف از سبد خرید">×</button></div>' +
          '<div class="cart-line-bottom"><span class="cart-line-price" title="قیمت هر عدد">' + faMoney(it.price) + '</span>' +
            '<div class="cart-line-qty" role="group" aria-label="تعداد ' + name + '">' +
              '<button type="button" class="cart-qty-btn" data-act="plus" data-i="' + idx + '" aria-label="افزایش تعداد ' + name + '"' + (atMax ? ' disabled' : '') + '>+</button>' +
              '<input class="cart-qty-input" type="text" inputmode="numeric" role="spinbutton" autocomplete="off" data-i="' + idx + '" value="' + faNum(q) + '" aria-label="تعداد ' + name + '" aria-valuemin="1" aria-valuemax="' + maxQ + '" aria-valuenow="' + q + '"' + (maxQ === 1 ? ' readonly' : '') + '>' +
              '<button type="button" class="cart-qty-btn" data-act="' + (q === 1 ? 'trash' : 'minus') + '" data-i="' + idx + '" aria-label="' + (q === 1 ? 'حذف ' : 'کاهش تعداد ') + name + '">' + minusIcon + '</button>' +
            '</div>' +
          '</div>' +
          '<small class="cart-line-limit"' + (atMax ? '' : ' hidden') + '>حداکثر خرید: ' + faNum(maxQ) + ' عدد</small>' +
        '</div>' +
      '</div>';
    }).join('');
    if (gEl) gEl.textContent = faMoney(cartGross());
    if (cartDropTotal) cartDropTotal.textContent = faMoney(cartSum());
    var saved = cartSaved();
    if (cartDropSave) {
      cartDropSave.hidden = saved <= 0;
      cartDropSave.innerHTML = saved > 0 ? '<span>سود شما</span><strong>' + faMoney(saved) + '</strong>' : '';
    }
    if (focusIndex >= 0 && cartLayer && cartLayer.classList.contains('is-open')) {
      var row = cartDropList.children[Math.min(focusIndex, cartItems.length - 1)];
      var target = row && focusSelector ? row.querySelector(focusSelector) : null;
      if (row && (!target || target.disabled)) target = row.querySelector('.cart-qty-input');
      if (!row) target = $('#cartEmptyContinue');
      if (target) target.focus({ preventScroll: true });
    }
  }
  function upsertCartItem(item) {
    if (!item || !item.name) return;
    var i = cartItems.findIndex(function (it) { return it.name === item.name; });
    var found = i < 0 ? null : cartItems[i];
    var updated = Object.assign({}, found || {}, item);
    var qty = item.qty == null ? (found ? found.qty : 0) + 1 : Math.floor(Number(toEnDigits(item.qty)));
    if (!Number.isFinite(qty)) return;
    if (qty <= 0) {
      if (i >= 0) cartItems.splice(i, 1);
    } else {
      updated.qty = Math.min(cartMaxQty(updated), Math.max(1, qty));
      updated.price = Math.max(0, Number(updated.price) || 0);
      updated.old = Math.max(0, Number(updated.old) || 0);
      updated.save = updated.old > updated.price ? updated.old - updated.price : Math.max(0, Number(updated.save) || 0);
      updated.img = updated.img || CART_IMAGE_FALLBACK;
      if (i < 0) cartItems.push(updated);
      else cartItems[i] = updated;
    }
    saveCart();
    document.dispatchEvent(new CustomEvent('tooti-cart-changed'));
  }

  window.tootiIsFree = function (item) {
    if (!item) return false;
    var p = Number(item.price) || 0;
    return p <= 0;
  };
  window.tootiLibraryAdd = function (item) {
    if (!item || !item.id) return false;
    var list = [];
    try { list = JSON.parse(localStorage.getItem('tooti-library') || '[]'); } catch (e) { list = []; }
    if (!Array.isArray(list)) list = [];
    if (list.some(function (x) { return x.id === item.id; })) return false;
    list.push({
      id: item.id,
      name: item.name || '',
      img: item.img || '',
      kind: item.kind || 'course',
      at: Date.now()
    });
    try { localStorage.setItem('tooti-library', JSON.stringify(list)); } catch (e) {}
    if (typeof window.tootiPushNotif === 'function') {
      window.tootiPushNotif({
        title: 'دوره فعال شد',
        body: 'دوره «' + (item.name || '') + '» به بخش دوره‌های شما اضافه شد.'
      });
    }
    return true;
  };
  window.tootiEnrollOrCart = function (item) {
    if (!item) return;
    if (window.tootiIsFree(item)) {
      var added = window.tootiLibraryAdd(item);
      showToast(added
        ? '«' + item.name + '» رایگان در حساب آموزشی ثبت شد'
        : 'این مورد از قبل در حساب آموزشی شماست');
      return;
    }
    window.tootiCartAdd(item);
  };
  window.tootiCartAdd = function (item) {
    if (!item) return;
    if (window.tootiIsFree(item)) {
      window.tootiEnrollOrCart(item);
      return;
    }
    var cur = cartItems.find(function (it) { return it.name === item.name; });
    if (item.qty == null) item = Object.assign({}, item, { qty: (cur ? cur.qty : 0) + 1 });
    if (cur && cur.qty >= cartMaxQty(Object.assign({}, cur, item)) && Number(item.qty) > cur.qty) {
      showToast('حداکثر تعداد مجاز در سبد خرید است');
    } else {
      upsertCartItem(item);
      if (window.innerWidth <= 1024) {
        showMobileCartPop();
      } else {
        showToast('✓ محصول شما به سبد خرید اضافه شد');
      }
    }
    if (window.innerWidth > 1024) showCartDrop();
  };
  window.tootiCartSetQty = function (item) {
    upsertCartItem(item);
    if (window.innerWidth <= 1024) {
      showMobileCartPop();
    } else {
      showCartDrop();
    }
  };
  var mobileCartPopTimer = 0;
  function showMobileCartPop() {
    var pop = document.getElementById('bnCartPop');
    if (!pop) { showToast('✓ محصول به سبد خرید اضافه شد'); return; }
    pop.hidden = false;
    pop.classList.add('is-show');
    clearTimeout(mobileCartPopTimer);
    mobileCartPopTimer = setTimeout(hideMobileCartPop, 3000);
  }
  function hideMobileCartPop() {
    clearTimeout(mobileCartPopTimer);
    var pop = document.getElementById('bnCartPop');
    if (!pop) return;
    pop.classList.remove('is-show');
    pop.hidden = true;
  }
  document.addEventListener('click', function (e) {
    if (e.target && e.target.closest && e.target.closest('#bnCartPopClose')) {
      e.preventDefault();
      e.stopPropagation();
      hideMobileCartPop();
    }
  });
  document.addEventListener('tooti-cart-changed', function () {
    loadCart();
    updateCartBadge();
    renderCartDrop();
  });
  window.addEventListener('storage', function (e) {
    if (e.key === CART_KEY) document.dispatchEvent(new CustomEvent('tooti-cart-changed'));
  });

  function showCartDrop() {
    if (!cartWrap || !cartLayer) return;
    var wasOpen = cartLayer.classList.contains('is-open');
    if (!wasOpen) cartReturnFocus = document.activeElement;
    if (typeof window.tootiCloseHeaderPopups === 'function') window.tootiCloseHeaderPopups('cart');
    cartWrap.classList.remove('is-closed');
    cartWrap.classList.add('is-open');
    cartLayer.inert = false;
    cartLayer.setAttribute('aria-hidden', 'false');
    cartLayer.classList.add('is-open');
    document.body.classList.add('cart-drawer-open');
    if (cartBtn) cartBtn.setAttribute('aria-expanded', 'true');
    if (window.tnBack) window.tnBack.push('cartDrawer', function () { hideCartDrop(false, true); });
    if (!wasOpen) {
      clearTimeout(cartFocusTimer);
      cartFocusTimer = setTimeout(function () {
        var close = $('#cartDrawerClose');
        if (close && cartLayer.classList.contains('is-open')) close.focus({ preventScroll: true });
      }, prefersReducedMotion ? 0 : 160);
    }
  }
  function hideCartDrop(restoreFocus, fromBack) {
    clearTimeout(cartFocusTimer);
    if (fromBack !== true && window.tnBack) window.tnBack.pop('cartDrawer');
    if (!cartWrap || !cartLayer) return;
    var wasOpen = cartLayer.classList.contains('is-open');
    var active = document.activeElement;
    if (cartDrawer && cartDrawer.contains(active)) {
      var returnTo = cartReturnFocus && cartReturnFocus.isConnected ? cartReturnFocus : cartBtn;
      if (restoreFocus !== false && wasOpen && returnTo) returnTo.focus({ preventScroll: true });
      else if (active && typeof active.blur === 'function') active.blur();
    }
    cartWrap.classList.remove('is-open');
    cartWrap.classList.add('is-closed');
    cartLayer.classList.remove('is-open');
    cartLayer.inert = true;
    cartLayer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('cart-drawer-open');
    if (cartBtn) cartBtn.setAttribute('aria-expanded', 'false');
  }

  function commitCartQty(input) {
    var it = cartItems[Number(input.dataset.i)];
    if (!it) return;
    var value = toEnDigits(input.value).trim();
    var qty = /^\d+$/.test(value) ? Number(value) : it.qty;
    qty = Math.min(cartMaxQty(it), Math.max(1, Math.floor(qty)));
    if (qty !== it.qty) upsertCartItem({ name: it.name, qty: qty });
    else input.value = faNum(it.qty);
  }
  if (cartDropList) {
    cartDropList.addEventListener('click', function (e) {
      var btn = e.target.closest('.cart-qty-btn, .cart-line-x');
      if (!btn || btn.disabled) return;
      e.preventDefault();
      e.stopPropagation();
      var it = cartItems[Number(btn.dataset.i)];
      if (!it) return;
      var qty = it.qty;
      if (btn.classList.contains('cart-line-x') || btn.dataset.act === 'trash') qty = 0;
      else if (btn.dataset.act === 'minus') qty--;
      else if (btn.dataset.act === 'plus') qty = Math.min(cartMaxQty(it), qty + 1);
      upsertCartItem({ name: it.name, qty: qty });
    });
    cartDropList.addEventListener('change', function (e) {
      if (e.target.matches('.cart-qty-input')) commitCartQty(e.target);
    });
    cartDropList.addEventListener('keydown', function (e) {
      var input = e.target;
      if (!input.matches('.cart-qty-input') || input.readOnly) return;
      if (e.key === 'Enter') { e.preventDefault(); commitCartQty(input); }
      else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        var it = cartItems[Number(input.dataset.i)];
        if (it) upsertCartItem({ name: it.name, qty: Math.min(cartMaxQty(it), Math.max(1, it.qty + (e.key === 'ArrowUp' ? 1 : -1))) });
      }
    });
    cartDropList.addEventListener('error', function (e) {
      var img = e.target;
      if (img.tagName === 'IMG' && !img.dataset.fallback) {
        img.dataset.fallback = 'true';
        img.src = CART_IMAGE_FALLBACK;
      }
    }, true);
  }

  loadCart();
  updateCartBadge();
  renderCartDrop();

  $$('.add-to-cart').forEach(btn => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.product-card');
      if (!card) return;
      const image = card.querySelector('img');
      const price = card.querySelector('.price');
      const oldPrice = card.querySelector('del');
      window.tootiCartAdd({
        name: card.dataset.name || 'محصول',
        price: price ? parsePrice(price.textContent) : 0,
        old: oldPrice ? parsePrice(oldPrice.textContent) : 0,
        img: image ? image.getAttribute('src') : CART_IMAGE_FALLBACK
      });
    });
  });

  (function landingCards() {
    if (!document.querySelector('.product-card, .course-card')) return;
    var products = [];
    var cats = [];
    var courses = [];
    var openId = '';
    var openVarIdx = 0;
    var modal = document.getElementById('pdModal');
    var modalBody = document.getElementById('pdBody');
    var modalClose = document.getElementById('pdClose');
    function fa(n) { return String(n).replace(/\\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }); }
    function moneyFa(n) {
      try { return Number(n).toLocaleString('fa-IR') + ' تومان'; } catch (e) { return n + ' تومان'; }
    }
    function catLabel(id) {
      var c = cats.find(function (x) { return x.id === id; });
      return c ? c.label : (id || 'محصول');
    }
    function qtyOf(name) {
      var n = 0;
      try {
        (JSON.parse(localStorage.getItem('tooti-cart-items') || '[]') || []).forEach(function (it) {
          if (it.name === name) n = it.qty || 0;
        });
      } catch (e) {}
      return n;
    }
    function avail(p) {
      if (!p || p.oos) return 0;
      var q = Number(p.qty);
      if (isFinite(q)) return Math.max(0, q);
      return p.stock === false ? 0 : 99;
    }
    function galleryOf(p) {
      if (p.gallery && p.gallery.length) {
        var g = p.gallery.slice();
        if (p.img && g.indexOf(p.img) === -1) g.unshift(p.img);
        return g;
      }
      var extras = ['assets/images/prod-pellet.jpg', 'assets/images/prod-millet.jpg', 'assets/images/prod-toy.jpg', 'assets/images/prod-vitamin.jpg', 'assets/images/prod-cage.jpg', 'assets/images/prod-waterer.jpg'];
      var list = p.img ? [p.img] : [];
      extras.forEach(function (src) { if (src !== p.img && list.length < 4) list.push(src); });
      return list;
    }
    function featsOf(p) {
      var map = {
        food: ['فرمولاسیون متعادل و مناسب تغذیه روزانه', 'بسته‌بندی تازه با تاریخ مصرف مشخص', 'مناسب طوطی‌سانان و پرندگان زینتی', 'ارسال سریع با بسته‌بندی ایمن'],
        med: ['ضمانت اصالت کالا', 'مشاوره رایگان قبل از مصرف', 'تاریخ انقضای معتبر', 'مناسب دوره نقاهت و تقویت'],
        medicine: ['ضمانت اصالت کالا', 'مشاوره رایگان قبل از مصرف', 'تاریخ انقضای معتبر', 'مناسب دوره نقاهت و تقویت'],
        toy: ['جنس ایمن و بدون رنگ سمی', 'کمک به کاهش کسالت و پرکنی', 'قابل شست‌وشو و بادوام', 'غنی‌سازی محیط قفس'],
        gear: ['نصب ساده در خانه', 'جنس مقاوم و قابل شست‌وشو', 'طراحی مناسب تهویه و بهداشت', 'سازگار با قفس استاندارد'],
        bird: ['مشاوره انتخاب نژاد', 'راهنمای هفته‌های اول نگهداری', 'پشتیبانی پس از خرید', 'بررسی سلامت پیش از تحویل'],
        pack: ['صرفه‌جویی نسبت به خرید تکی', 'ترکیب هماهنگ اقلام ضروری', 'مناسب شروع نگهداری', 'ارسال یکجا و سریع']
      };
      if (p.feats && p.feats.length) return p.feats;
      return map[p.cat] || map.food;
    }
    function checkIco() {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';
    }
    function varsOf(p) {
      return (p && Array.isArray(p.variants)) ? p.variants.filter(function (v) { return v && Number(v.price) > 0; }) : [];
    }
    function activeProdForModal(p) {
      var vs = varsOf(p);
      if (!vs.length) return p;
      var v = vs[openVarIdx] || vs[0];
      var vStock = v.stock != null ? Math.max(0, Number(v.stock) || 0) : avail(p);
      return Object.assign({}, p, {
        id: p.id + ':' + (openVarIdx || 0),
        name: (p.name || p.title || '') + ' (' + v.label + ')',
        price: Number(v.price) || 0,
        old: 0,
        qty: vStock,
        oos: p.oos || vStock <= 0
      });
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
    function matchProd(card) {
      var id = card.getAttribute('data-id') || '';
      var name = (card.getAttribute('data-name') || (card.querySelector('h3') && card.querySelector('h3').textContent) || '').trim();
      return products.find(function (p) {
        return (id && String(p.id) === String(id)) || (name && p.name === name);
      }) || (name ? {
        id: id || name,
        name: name,
        cat: 'pack',
        img: card.querySelector('img') ? card.querySelector('img').getAttribute('src') : '',
        price: parsePrice((card.querySelector('.price') || {}).textContent || '0'),
        old: parsePrice((card.querySelector('del') || {}).textContent || '0'),
        desc: '',
        feats: [],
        stock: true
      } : null);
    }
    function renderModal(p, imgSrc) {
      if (!modalBody || !p) return;
      var vs = varsOf(p);
      if (openVarIdx >= vs.length) openVarIdx = 0;
      var eff = activeProdForModal(p);
      var sale = !vs.length && p.old > p.price;
      var gals = galleryOf(p);
      var current = imgSrc || p.img || gals[0] || '';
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
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="9 18 15 12 9 6"></polyline></svg>' +
            '</button>' +
            '<div class="pd-main-img"><img id="pdMainImg" src="' + current + '" alt="' + (p.name || '') + '"></div>' +
            '<button type="button" class="pd-nav pd-next" data-pd-nav="1" aria-label="عکس بعدی">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="15 18 9 12 15 6"></polyline></svg>' +
            '</button>' +
          '</div>' +
          '<div class="pd-thumbs">' + gals.map(function (src) {
            return '<button type="button" class="' + (src === current ? 'is-on' : '') + '" data-src="' + src + '"><img src="' + src + '" alt=""></button>';
          }).join('') + '</div>' +
        '</div>' +
        '<aside class="pd-buy">' +
          '<span class="pd-kicker">' + catLabel(p.cat) + '</span>' +
          '<h2 class="pd-title" id="pdTitle">' + (p.name || '') + '</h2>' +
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
                '<div class="pd-price"><strong>' + moneyFa(eff.price) + '</strong>' + (sale ? '<del>' + moneyFa(p.old) + '</del>' : '') + '</div>' +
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
    function findOpen() {
      return products.find(function (x) { return String(x.id) === String(openId); });
    }
    function openPd(p) {
      if (!modal || !p) return;
      openId = p.id;
      openVarIdx = 0;
      renderModal(p);
      modal.hidden = false;
      document.body.style.overflow = 'hidden';
      if (window.tnBack) window.tnBack.push('productModal', function () { closePd(true); });
    }
    function closePd(fromBack) {
      if (fromBack !== true && window.tnBack) window.tnBack.pop('productModal');
      if (!modal) return;
      modal.hidden = true;
      openId = '';
      document.body.style.overflow = '';
    }
    if (modalClose) modalClose.addEventListener('click', closePd);
    if (modal) modal.addEventListener('click', function (e) {
      if (e.target === modal) closePd();
      var nav = e.target.closest('[data-pd-nav]');
      if (nav) { stepGal(parseInt(nav.getAttribute('data-pd-nav'), 10)); return; }
      var thumb = e.target.closest('.pd-thumbs [data-src]');
      if (thumb) { showGalSrc(thumb.getAttribute('data-src')); return; }
      var vBtn = e.target.closest('[data-pd-var]');
      if (vBtn) {
        openVarIdx = Number(vBtn.getAttribute('data-pd-var')) || 0;
        var vp = findOpen();
        if (vp) renderModal(vp, (document.getElementById('pdMainImg') || {}).src);
        return;
      }
      var add = e.target.closest('[data-pd-add]');
      if (add) {
        var p = products.find(function (x) { return String(x.id) === String(add.getAttribute('data-pd-add')); }) || findOpen();
        if (p && window.tootiCartAdd) {
          var eff = activeProdForModal(p);
          if (qtyOf(eff.name) > 0) {
            showToast('✓ محصول شما به سبد خرید اضافه شد');
          } else {
            window.tootiCartAdd({ id: eff.id, name: eff.name, price: eff.price, old: eff.old, img: p.img, kind: 'product' });
            showToast('✓ محصول شما به سبد خرید اضافه شد');
            renderModal(p, (document.getElementById('pdMainImg') || {}).src);
          }
        }
        return;
      }
      var box = e.target.closest('[data-pd-qty]');
      if (box) {
        var prod = products.find(function (x) { return String(x.id) === String(box.getAttribute('data-pd-qty')); }) || findOpen();
        if (!prod) return;
        var effProd = activeProdForModal(prod);
        if (e.target.closest('.sh-plus') && window.tootiCartAdd) {
          window.tootiCartAdd({ id: effProd.id, name: effProd.name, price: effProd.price, old: effProd.old, img: prod.img, kind: 'product' });
        } else if (e.target.closest('.sh-minus')) {
          var n = qtyOf(effProd.name) - 1;
          if (typeof window.tootiCartSetQty === 'function') window.tootiCartSetQty(effProd.name, n);
          else {
            try {
              var items = JSON.parse(localStorage.getItem('tooti-cart-items') || '[]') || [];
              items = items.map(function (it) {
                if (it.name !== effProd.name) return it;
                it.qty = Math.max(0, n);
                return it;
              }).filter(function (it) { return it.qty > 0; });
              localStorage.setItem('tooti-cart-items', JSON.stringify(items));
              document.dispatchEvent(new Event('tooti-cart-changed'));
            } catch (err) {}
          }
        }
        renderModal(prod, (document.getElementById('pdMainImg') || {}).src);
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal && !modal.hidden) closePd();
    });
    document.addEventListener('click', function (e) {
      var course = e.target.closest('.course-card');
      if (course && document.getElementById('courses') && document.getElementById('courses').contains(course)) {
        if (e.target.closest('.add-to-cart')) return;
        e.preventDefault();
        var title = ((course.querySelector('h3') && course.querySelector('h3').textContent) || '').trim();
        var hit = courses.find(function (c) { return c.name === title || c.title === title; });
        location.href = 'course-detail.html?id=' + encodeURIComponent(hit ? hit.id : title);
        return;
      }
      if (e.target.closest('.add-to-cart, .car-arrow, .heart-btn')) return;
      var card = e.target.closest('.product-card');
      if (!card) return;
      if (e.target.closest('a')) e.preventDefault();
      var p = matchProd(card);
      if (p) openPd(p);
    });
    fetch('data/shop.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (json) {
      products = (json && json.products) || [];
      cats = (json && json.categories) || [];
      try {
        var ov = JSON.parse(localStorage.getItem('tooti-admin-shop') || 'null');
        if (ov && ov.products) products = ov.products;
        if (ov && ov.categories && ov.categories.length) cats = ov.categories;
      } catch (err) {}
    }).catch(function () {});
    document.addEventListener('tooti-cart-changed', function () {
      if (!openId) return;
      var p = findOpen();
      if (p) renderModal(p, (document.getElementById('pdMainImg') || {}).src);
    });
    fetch('data/courses.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (json) {
      courses = (json && json.courses) || [];
    }).catch(function () {});
  })();

  const cartContinue = $('#cartContinue');
  const cartCheckout = $('#cartCheckout');
  const cartDrawerClose = $('#cartDrawerClose');
  const cartScrim = $('#cartScrim');
  const cartEmptyContinue = $('#cartEmptyContinue');
  if (cartContinue) cartContinue.addEventListener('click', hideCartDrop);
  if (cartDrawerClose) cartDrawerClose.addEventListener('click', function (e) { e.preventDefault(); hideCartDrop(); });
  if (cartScrim) cartScrim.addEventListener('click', function () { hideCartDrop(); });
  if (cartEmptyContinue) cartEmptyContinue.addEventListener('click', function () { hideCartDrop(); });
  if (cartCheckout) cartCheckout.addEventListener('click', () => {
    if (cartQty() < 1) { showToast('سبد خرید خالی است'); return; }
    hideCartDrop();
    window.location.href = 'cart.html?go=pay';
  });
  if (cartBtn) cartBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (cartLayer && cartLayer.classList.contains('is-open')) hideCartDrop();
    else showCartDrop();
  });
  document.addEventListener('click', function (e) {
    if (!cartLayer || !cartLayer.classList.contains('is-open')) return;
    if (e.target.closest('#cartDrop, #cartBtn')) return;
    if (e.target.closest('.sh-add, .sh-plus, .sh-minus, .add-to-cart, .cr-add, .btn-card-add, .cart-qty-btn')) return;
    hideCartDrop();
  });
  document.addEventListener('keydown', function (e) {
    if (!cartLayer || !cartLayer.classList.contains('is-open')) return;
    if (e.key === 'Escape') { e.preventDefault(); hideCartDrop(); return; }
    if (e.key !== 'Tab' || !cartDrawer) return;
    var controls = $$('a[href], button:not(:disabled), input:not(:disabled), [tabindex="0"]', cartDrawer)
      .filter(function (el) { return el.getClientRects().length > 0; });
    var first = controls[0];
    var last = controls[controls.length - 1];
    if (!first) { e.preventDefault(); cartDrawer.focus(); return; }
    if (e.shiftKey && (document.activeElement === first || !cartDrawer.contains(document.activeElement))) {
      e.preventDefault(); last.focus();
    } else if (!e.shiftKey && (document.activeElement === last || !cartDrawer.contains(document.activeElement))) {
      e.preventDefault(); first.focus();
    }
  });

  /* ---------- ۵) علاقه‌مندی‌ها ---------- */
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.heart-btn');
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    btn.classList.toggle('active');
    showToast(btn.classList.contains('active') ? '💚 به علاقه‌مندی‌ها اضافه شد' : 'از علاقه‌مندی‌ها حذف شد');
  });

  /* ---------- ۶) آکاردئون سؤالات متداول ---------- */
  $$('.faq-item').forEach(item => {
    const q = $('.faq-q', item);
    q.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');

      // بستن بقیه آیتم‌ها (فقط یکی باز باشد)
      $$('.faq-item.open').forEach(other => {
        other.classList.remove('open');
        $('.faq-q', other).setAttribute('aria-expanded', 'false');
      });

      if (!isOpen) {
        item.classList.add('open');
        q.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ---------- ۷) خبرنامه ---------- */
  const newsForm = $('#newsForm');
  const newsEmail = $('#newsEmail');
  const newsSuccess = $('#newsSuccess');

  if (newsForm) newsForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = newsEmail.value.trim();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
    if (!valid) {
      showToast('لطفاً یک ایمیل معتبر وارد کن');
      newsEmail.focus();
      return;
    }
    newsForm.hidden = true;
    newsSuccess.hidden = false;
    showToast('🎉 عضویت در خبرنامه ثبت شد (نمونه)');
  });

  /* ---------- ۸) هدر هنگام اسکرول ---------- */
  const header = $('#siteHeader');
  function onScrollHeader() {
    if (header) header.classList.toggle('scrolled', window.scrollY > 8);
  }
  onScrollHeader();
  window.addEventListener('scroll', onScrollHeader, { passive: true });

  /* ---------- ۹) دکمه بازگشت به بالا ---------- */
  const toTop = $('#toTop');
  function onScrollToTop() {
    if (toTop) toTop.classList.toggle('show', window.scrollY > 600);
  }
  onScrollToTop();
  window.addEventListener('scroll', onScrollToTop, { passive: true });

  if (toTop) toTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  });

  /* ---------- ۱۰) انیمیشن ظهور بخش‌ها ---------- */
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in'));
  }

  /* ---------- ۱۱) هایلایت لینک فعال ---------- */
  const navLinks = $$('.main-nav .nav-link, .mobile-nav-list .nav-link');
  const pageFile = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const isArticlePage = pageFile.indexOf('article') !== -1;
  const isContactPage = pageFile.indexOf('contact') !== -1;
  const isShopPage = pageFile.indexOf('shop') !== -1;
  const isMiniPage = pageFile.indexOf('mini-course') !== -1;
  const isCoursePage = pageFile.indexOf('course') !== -1 && !isMiniPage;
  const isAboutPage = pageFile.indexOf('about') !== -1;
  const isAccountPage = pageFile.indexOf('account') !== -1;
  const isCartPage = pageFile.indexOf('cart') !== -1;
  const isInnerPage = isArticlePage || isContactPage || isShopPage || isCoursePage || isAboutPage || isMiniPage || isAccountPage || isCartPage;

  function setActiveNav(hrefMatch) {
    navLinks.forEach(link => {
      const href = link.getAttribute('href') || '';
      link.classList.toggle('active', href === hrefMatch || href.indexOf(hrefMatch) !== -1);
    });
  }

  if (isInnerPage) {
    setActiveNav(isCoursePage ? 'course.html' : (isShopPage ? 'shop.html' : (isContactPage ? 'contact.html' : (isAboutPage ? 'about.html' : ((isAccountPage || isCartPage) ? '__none__' : 'articles.html')))));
    navLinks.forEach(link => {
      const href = link.getAttribute('href') || '';
      if (href.charAt(0) === '#') link.setAttribute('href', 'index.html' + href);
    });
  } else {
    const sections = navLinks
      .map(link => {
        const href = link.getAttribute('href') || '';
        const hash = href.indexOf('#') !== -1 ? href.slice(href.indexOf('#')) : '';
        return hash ? document.querySelector(hash) : null;
      })
      .filter(Boolean);

    if ('IntersectionObserver' in window) {
      const spy = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) setActiveNav('#' + entry.target.id);
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      sections.forEach(sec => spy.observe(sec));
    }
  }

  /* ---------- ۱۲) ورود / ثبت‌نام ---------- */
  (function authModal() {
    const modal = $('#authModal');
    if (!modal) return;
    const lead = $('#authLead');
    const tabs = $$('.auth-tab');
    const otpPhoneForm = $('#otpPhoneForm');
    const otpCodeForm = $('#otpCodeForm');
    const passForm = $('#passForm');
    const nameForm = $('#nameForm');
    const otpPhone = $('#otpPhone');
    const otpCode = $('#otpCode');
    const passPhone = $('#passPhone');
    const passWord = $('#passWord');
    const authFirst = $('#authFirst');
    const authLast = $('#authLast');
    const timerEl = $('#otpTimer');
    const resendBtn = $('#otpResend');
    const progBar = $('#otpProgBar');
    const phoneShow = $('#otpPhoneShow');
    const editPhoneBtn = $('#otpEditPhone');
    const otpCodeErr = $('#otpCodeErr');
    const USERS_KEY = 'tooti-users';
    const SESSION_KEY = 'tooti-session';
    const OTP_STATE_KEY = 'tooti-otp-pending';

    let mode = 'otp';
    let pendingPhone = '';
    let pendingPass = '';
    let demoCode = '';
    let timerId = null;
    let otpExpiresAt = 0;

    function loadOtpState() {
      try {
        const s = JSON.parse(localStorage.getItem(OTP_STATE_KEY) || 'null');
        if (s && s.phone && s.expiresAt && Number(s.expiresAt) > Date.now()) return s;
      } catch (e) {}
      return null;
    }
    function saveOtpState() {
      try {
        if (pendingPhone && otpExpiresAt > Date.now()) {
          localStorage.setItem(OTP_STATE_KEY, JSON.stringify({ phone: pendingPhone, code: demoCode, expiresAt: otpExpiresAt }));
        }
      } catch (e) {}
    }
    function clearOtpState() {
      otpExpiresAt = 0;
      try { localStorage.removeItem(OTP_STATE_KEY); } catch (e) {}
    }
    function getRemainingSec() {
      if (!otpExpiresAt) return 0;
      return Math.max(0, Math.ceil((otpExpiresAt - Date.now()) / 1000));
    }

    function loadUsers() {
      let u = {};
      try { u = JSON.parse(localStorage.getItem(USERS_KEY) || '{}') || {}; } catch (e) { u = {}; }
      if (!u['seyed@zibaparandeh.com']) {
        u['seyed@zibaparandeh.com'] = {
          pass: 'admin123',
          first: 'سید',
          last: 'کاربر',
          email: 'seyed@zibaparandeh.com',
          phone: '',
          ts: Date.now(),
          joined: new Date().toLocaleDateString('fa-IR'),
          courses: []
        };
        try { localStorage.setItem(USERS_KEY, JSON.stringify(u)); } catch (e) {}
      }
      return u;
    }
    function saveUsers(u) {
      try { localStorage.setItem(USERS_KEY, JSON.stringify(u)); } catch (e) {}
    }
    function toEnDigits(s) {
      return String(s || '').replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/\D/g, '');
    }
    function validPhone(p) { return /^09\d{9}$/.test(p); }
    function validEmail(s) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(s || '').trim()); }
    function validLoginId(raw) {
      var p = toEnDigits(raw);
      if (validPhone(p)) return { ok: true, key: p };
      if (validEmail(raw)) return { ok: true, key: String(raw || '').trim().toLowerCase() };
      return { ok: false };
    }
    function hideAll() {
      otpPhoneForm.hidden = true;
      otpCodeForm.hidden = true;
      passForm.hidden = true;
      nameForm.hidden = true;
    }
    function showOtpErr(msg) {
      if (!otpCodeErr) return;
      otpCodeErr.textContent = msg || '';
      otpCodeErr.hidden = !msg;
    }
    function showStep(id) {
      hideAll();
      if (id === 'otpPhone') { otpPhoneForm.hidden = false; lead.textContent = 'شماره موبایل را وارد کن؛ کد ورود برات می‌آید.'; }
      if (id === 'otpCode') {
        otpCodeForm.hidden = false;
        lead.textContent = 'کد ۵ رقمی پیامک‌شده را وارد کن.';
        if (phoneShow) phoneShow.textContent = pendingPhone || '';
      }
      if (id === 'pass') { passForm.hidden = false; lead.textContent = 'با شماره موبایل یا ایمیل و رمز وارد شو؛ اگر حساب نداری ساخته می‌شود.'; }
      if (id === 'name') { nameForm.hidden = false; lead.textContent = 'برای تکمیل ثبت‌نام، نام و نام خانوادگی را وارد کن.'; }
    }
    function openAuth() {
      modal.hidden = false;
      document.body.style.overflow = 'hidden';
      if (window.tnBack) window.tnBack.push('authModal', function () { closeAuth(true); });
      mode = 'otp';
      tabs.forEach(t => t.classList.toggle('active', t.dataset.tab === 'otp'));
      const savedOtp = loadOtpState();
      if (savedOtp) {
        pendingPhone = savedOtp.phone;
        demoCode = savedOtp.code || '';
        if (otpPhone) otpPhone.value = savedOtp.phone;
        showStep('otpCode');
        startTimer(savedOtp.expiresAt);
        setTimeout(() => otpCode.focus(), 80);
      } else {
        showStep('otpPhone');
        setTimeout(() => otpPhone.focus(), 80);
      }
    }
    function closeAuth(fromBack) {
      if (fromBack !== true && window.tnBack) window.tnBack.pop('authModal');
      modal.hidden = true;
      if (!drawer.classList.contains('open')) document.body.style.overflow = '';
      if (timerId) { clearInterval(timerId); timerId = null; }
    }
    function startTimer(expiresAtOverride) {
      otpExpiresAt = Number(expiresAtOverride) || (Date.now() + 90000);
      saveOtpState();
      if (timerId) clearInterval(timerId);
      const tick = () => {
        const rem = getRemainingSec();
        const m = String(Math.floor(rem / 60)).padStart(2, '0').replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
        const s = String(rem % 60).padStart(2, '0').replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
        timerEl.textContent = m + ':' + s;
        if (progBar) progBar.style.width = Math.max(0, Math.min(100, (rem / 90) * 100)).toFixed(2) + '%';
        if (rem <= 0) {
          clearInterval(timerId);
          timerId = null;
          resendBtn.hidden = false;
          resendBtn.disabled = false;
        } else {
          resendBtn.hidden = false;
          resendBtn.disabled = true;
        }
      };
      tick();
      timerId = setInterval(tick, 1000);
    }
    function sendCode() {
      if (getRemainingSec() > 0) return;
      showOtpErr('');
      demoCode = String(Math.floor(10000 + Math.random() * 90000));
      startTimer();
      showToast('کد نمایشی: ' + demoCode);
    }
    function finishLogin(phone, extra) {
      clearOtpState();
      try {
        localStorage.setItem(SESSION_KEY, JSON.stringify({
          phone: phone,
          name: extra && extra.first,
          email: extra && extra.email
        }));
      } catch (e) {}
      const n = extra && extra.first ? extra.first : '';
      showToast(n ? 'خوش آمدی ' + n : 'ورود با موفقیت انجام شد');
      closeAuth();
      if (typeof window.tootiPaintHeaderUser === 'function') window.tootiPaintHeaderUser();
    }

    function bindOpen(el) {
      if (!el) return;
      el.addEventListener('click', (e) => {
        e.preventDefault();
        if (el.classList.contains('mobile-menu-cta') && typeof closeDrawer === 'function') closeDrawer();
        openAuth();
      });
    }
    $$('#loginBtn, #loginBtnMobile').forEach(bindOpen);
    $('#authClose').addEventListener('click', closeAuth);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeAuth(); });

    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        mode = tab.dataset.tab;
        if (mode === 'otp') showStep('otpPhone');
        else showStep('pass');
      });
    });

    otpPhoneForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const p = toEnDigits(otpPhone.value);
      if (!validPhone(p)) { showToast('برای ورود با کد، فقط شماره موبایل وارد کن'); otpPhone.focus(); return; }
      const savedOtp = loadOtpState();
      if (savedOtp && savedOtp.phone === p && savedOtp.expiresAt > Date.now()) {
        pendingPhone = p;
        demoCode = savedOtp.code || demoCode;
        startTimer(savedOtp.expiresAt);
      } else {
        clearOtpState();
        pendingPhone = p;
        pendingPass = '';
        sendCode();
      }
      showStep('otpCode');
      otpCode.value = '';
      setTimeout(() => otpCode.focus(), 80);
    });

    if (editPhoneBtn) {
      editPhoneBtn.addEventListener('click', () => {
        if (timerId) { clearInterval(timerId); timerId = null; }
        showOtpErr('');
        showStep('otpPhone');
        setTimeout(() => { if (otpPhone) otpPhone.focus(); }, 60);
      });
    }
    if (otpCode) {
      otpCode.addEventListener('input', () => showOtpErr(''));
    }

    otpCodeForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const c = toEnDigits(otpCode.value);
      if (getRemainingSec() <= 0) { showOtpErr('کد منقضی شده است؛ لطفاً درخواست مجدد بزنید.'); return; }
      if (c.length !== 5) { showOtpErr('کد تایید باید ۵ رقم باشد.'); return; }
      if (c !== demoCode) { showOtpErr('کد وارد شده اشتباه است.'); return; }
      showOtpErr('');
      const users = loadUsers();
      let u = users[pendingPhone];
      if (!u) {
        u = {
          first: 'کاربر',
          last: '',
          phone: pendingPhone,
          ts: Date.now(),
          joined: new Date().toLocaleDateString('fa-IR'),
          courses: []
        };
        users[pendingPhone] = u;
        saveUsers(users);
      }
      finishLogin(pendingPhone, u);
    });

    resendBtn.addEventListener('click', sendCode);

    passForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const id = validLoginId(passPhone.value);
      const p = id.ok ? id.key : '';
      const pw = passWord.value;
      if (!id.ok) { showToast('شماره موبایل یا ایمیل را درست وارد کن'); return; }
      if (pw.length < 6) { showToast('رمز حداقل ۶ کاراکتر باشد'); return; }
      var adminMails = ['admin@zibaparandeh.com', 'zibaparandeh@admin.com'];
      if (adminMails.indexOf(p) !== -1 && pw === 'admin123') {
        try { localStorage.setItem('tn_admin_session', p); } catch (err) {}
        showToast('ورود به پنل مدیریت');
        closeAuth();
        window.location.href = 'admin.html';
        return;
      }
      pendingPhone = p;
      pendingPass = pw;
      const users = loadUsers();
      const u = users[p];
      if (u) {
        if (u.pass && u.pass !== pw) { showToast('رمز عبور اشتباه است'); return; }
        if (u.first) { finishLogin(p, u); return; }
      }
      showStep('name');
    });

    nameForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const first = authFirst.value.trim();
      const last = authLast.value.trim();
      if (!first || !last) { showToast('نام و نام خانوادگی را کامل کن'); return; }
      const users = loadUsers();
      users[pendingPhone] = {
        pass: pendingPass || (users[pendingPhone] && users[pendingPhone].pass) || '',
        first: first,
        last: last,
        phone: /^09\d{9}$/.test(pendingPhone) ? pendingPhone : ((users[pendingPhone] && users[pendingPhone].phone) || ''),
        email: String(pendingPhone).indexOf('@') >= 0 ? pendingPhone : ((users[pendingPhone] && users[pendingPhone].email) || ''),
        ts: (users[pendingPhone] && users[pendingPhone].ts) || Date.now(),
        joined: (users[pendingPhone] && users[pendingPhone].joined) || new Date().toLocaleDateString('fa-IR'),
        courses: (users[pendingPhone] && users[pendingPhone].courses) || []
      };
      saveUsers(users);
      finishLogin(pendingPhone, users[pendingPhone]);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.hidden) closeAuth();
    });
  })();

  /* ---------- ۱۲.۵) بستن منو و جستجو با کلید Escape ---------- */
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (drawer && drawer.classList.contains('open')) closeDrawer();
    if (searchPanel && !searchPanel.hidden) toggleSearch(false);
    if (searchResults && !searchResults.hidden) searchResults.hidden = true;
    if (cartLayer && cartLayer.classList.contains('is-open')) hideCartDrop();
  });

  /* ---------- ۱۲.۸) کاربر تستی + منوی هدر ---------- */
  (function headerUser() {
    var USERS_KEY = 'tooti-users';
    var SESSION_KEY = 'tooti-session';
    var TEST = 'zipaparandeh@gmail.com';
    function loadUsers() {
      let u = {};
      try { u = JSON.parse(localStorage.getItem(USERS_KEY) || '{}') || {}; } catch (e) { u = {}; }
      if (!u['seyed@zibaparandeh.com']) {
        u['seyed@zibaparandeh.com'] = {
          pass: 'admin123',
          first: 'سید',
          last: 'کاربر',
          email: 'seyed@zibaparandeh.com',
          phone: '',
          ts: Date.now(),
          joined: new Date().toLocaleDateString('fa-IR'),
          courses: []
        };
        try { localStorage.setItem(USERS_KEY, JSON.stringify(u)); } catch (e) {}
      }
      return u;
    }
    function saveUsers(u) {
      try { localStorage.setItem(USERS_KEY, JSON.stringify(u)); } catch (e) {}
    }
    var users = loadUsers();
    if (!users[TEST]) {
      users[TEST] = {
        pass: '123456',
        first: 'زیپا',
        last: 'پرنده',
        email: TEST,
        phone: '09121234567',
        addresses: [{ title: 'خانه', line: 'تهران، خیابان ولیعصر، پلاک ۲۱۰، واحد ۴' }]
      };
      saveUsers(users);
    } else {
      users[TEST].pass = '123456';
      users[TEST].email = TEST;
      if (!users[TEST].first) users[TEST].first = 'زیپا';
      saveUsers(users);
    }

    function session() {
      try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); } catch (e) { return null; }
    }
    function seedNotifs() {
      try {
        var cur = JSON.parse(localStorage.getItem('tooti-site-notifs') || '[]');
        if (cur && cur.length) return;
        localStorage.setItem('tooti-site-notifs', JSON.stringify([
          { id: 1, title: 'سفارش شما ثبت شد', body: 'در حال بررسی است. وضعیت از طریق همین بخش به‌روزرسانی می‌شود.', date: '۱۴۰۵/۰۵/۳۰', read: false },
          { id: 2, title: 'دوره فعال شد', body: 'دوره جامع پرورش و تکثیر حرفه‌ای طوطی‌سانان به بخش دوره‌های شما اضافه شد.', date: '۱۴۰۵/۰۵/۲۸', read: false }
        ]));
      } catch (e) {}
    }
    function paintNotifBadges(loggedIn) {
      var n = 0;
      if (loggedIn) {
        try {
          n = (JSON.parse(localStorage.getItem('tooti-site-notifs') || '[]') || []).filter(function (x) { return !x.read; }).length;
        } catch (e) { n = 0; }
      }
      var fa = String(n).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; });
      document.querySelectorAll('.js-notif-count').forEach(function (el) {
        if (!loggedIn || n < 1) { el.hidden = true; el.textContent = '0'; }
        else { el.hidden = false; el.textContent = fa; }
      });
    }
    function paint() {
      var s = session();
      var login = $('#loginBtn');
      var inbox = $('#hdrUserIn');
      var nameEl = $('#hdrUserName');
      var mob = $('#loginBtnMobile');
      var mobIn = $('#loginBtnMobileIn');
      var on = !!(s && s.phone);
      if (on) seedNotifs();
      if (login) login.hidden = on;
      if (inbox) inbox.hidden = !on;
      if (mob) mob.hidden = on;
      if (mobIn) mobIn.hidden = !on;
      if (nameEl) nameEl.textContent = (s && s.name) || 'کاربر';
      paintNotifBadges(on);
    }
    window.tootiPaintNotifs = function () {
      var s = session();
      paintNotifBadges(!!(s && s.phone));
    };
    window.tootiPushNotif = function (n) {
      if (!n || !n.title) return;
      var list = [];
      try { list = JSON.parse(localStorage.getItem('tooti-site-notifs') || '[]') || []; } catch (e) { list = []; }
      list.unshift({
        id: Date.now(),
        title: n.title,
        body: n.body || '',
        sub: n.sub || '',
        date: n.date || '',
        read: false
      });
      try { localStorage.setItem('tooti-site-notifs', JSON.stringify(list)); } catch (e) {}
      paintNotifBadges(true);
    };
    window.tootiPaintHeaderUser = paint;
    paint();

    var wrap = $('#hdrUserIn');
    var btn = $('#hdrUserBtn');
    if (wrap && btn) {
      var hoverable = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
      var closeT = null;
      function setOpen(v) {
        clearTimeout(closeT);
        if (v && typeof window.tootiCloseHeaderPopups === 'function') window.tootiCloseHeaderPopups('user');
        wrap.classList.toggle('is-open', v);
        btn.setAttribute('aria-expanded', v ? 'true' : 'false');
      }
      if (hoverable) {
        wrap.addEventListener('mouseenter', function () { setOpen(true); });
        wrap.addEventListener('mouseleave', function () {
          clearTimeout(closeT);
          closeT = setTimeout(function () { setOpen(false); }, 180);
        });
      }
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        setOpen(!wrap.classList.contains('is-open'));
      });
      document.addEventListener('click', function (e) {
        if (!wrap.contains(e.target)) setOpen(false);
      });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
      Array.prototype.forEach.call(wrap.querySelectorAll('.hdr-user-menu a'), function (a) {
        a.addEventListener('click', function () { setOpen(false); });
      });
    }
    var out = $('#hdrLogout');
    if (out) out.addEventListener('click', function () {
      try { localStorage.removeItem(SESSION_KEY); } catch (e) {}
      paint();
      location.href = 'index.html';
    });
  })();

  /* ---------- ۱۲.۵) نوار اکشن پایین موبایل و تبلت ---------- */
  (function initBottomNav() {
    var bn = $('#mobileBottomNav');
    if (!bn) return;
    try {
      var bnCfg = JSON.parse(localStorage.getItem('tooti-mobile-bottom-nav') || 'null');
      if (Array.isArray(bnCfg) && bnCfg.length) {
        var byKey = {};
        bn.querySelectorAll('[data-bn]').forEach(function (el) {
          byKey[el.getAttribute('data-bn')] = el;
        });
        var visCount = 0;
        bnCfg.forEach(function (it) {
          var el = byKey[it.id];
          if (!el) return;
          var sp = el.querySelector('span:not(.bn-badge)');
          if (sp && it.label) sp.textContent = it.label;
          if (it.href && el.tagName === 'A') el.setAttribute('href', it.href);
          el.hidden = it.enabled === false;
          if (it.enabled !== false) visCount++;
          bn.appendChild(el);
        });
        if (visCount > 0) bn.style.gridTemplateColumns = 'repeat(' + visCount + ', 1fr)';
      }
    } catch (eBn) {}
    var p = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    var mapKey = (p === '' || p === 'index.html') ? 'home' : (p === 'shop.html' ? 'shop' : (p === 'cart.html' ? 'cart' : (p === 'account.html' ? 'account' : '')));
    if (mapKey) {
      var activeEl = bn.querySelector('[data-bn="' + mapKey + '"]');
      if (activeEl) activeEl.classList.add('is-active');
    }
    var bnSearch = $('#bnSearchBtn');
    if (bnSearch) bnSearch.addEventListener('click', function (e) {
      e.stopPropagation();
      var sBtn = $('#searchBtn');
      if (sBtn) sBtn.click();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    var bnCart = $('#bnCartBtn');
    if (bnCart) bnCart.addEventListener('click', function (e) {
      e.stopPropagation();
      var cBtn = $('#cartBtn');
      if (cBtn) cBtn.click();
    });
    var bnAcc = $('#bnAccountBtn');
    if (bnAcc) bnAcc.addEventListener('click', function () {
      var sess = null;
      try { sess = JSON.parse(localStorage.getItem('tooti-session') || 'null'); } catch (e) {}
      if (sess && (sess.email || sess.phone)) {
        location.href = 'account.html';
      } else {
        var lBtn = $('#loginBtn');
        if (lBtn) lBtn.click();
      }
    });
    updateCartBadge();
  })();

  /* ---------- ۱۲.۶) وضعیت باز بودن گفتینو در موبایل (بدون دکمه ضربدر اضافه) ---------- */
  (function initGoftinoMobileState() {
    var oldBtn = document.getElementById('tnGoftinoClose');
    if (oldBtn) oldBtn.remove();
    function setOpenState(isOpen) {
      document.body.classList.toggle('goftino-is-open', !!isOpen);
    }
    window.addEventListener('goftino_openWidget', function () { setOpenState(true); });
    window.addEventListener('goftino_closeWidget', function () { setOpenState(false); });
  })();

  /* ---------- ۱۲.۷) دراپ‌داون کپسولی با فلش پایین برای دوره، فروشگاه و پنل کاربری در موبایل/تبلت ---------- */
  (function initGlobalMobileSelects() {
    var selQuery = 'select.cr-custom-select, .sh-sel select, select#shBird, select.ac-select';
    function closeAll(except) {
      document.querySelectorAll('.tt-dd-wrap.is-dd-open').forEach(function (w) {
        if (w !== except) {
          w.classList.remove('is-dd-open');
          var b = w.querySelector('.tt-dd-btn');
          if (b) b.setAttribute('aria-expanded', 'false');
        }
      });
    }

    function upgradeOne(sel) {
      if (!sel || sel.dataset.ttUpgraded === '1') return;
      sel.dataset.ttUpgraded = '1';
      sel.classList.add('tt-dd-src');

      var wrap = document.createElement('div');
      wrap.className = 'tt-dd-wrap';
      sel.parentNode.insertBefore(wrap, sel);
      wrap.appendChild(sel);

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tt-dd-btn';
      btn.setAttribute('aria-haspopup', 'listbox');
      btn.setAttribute('aria-expanded', 'false');
      btn.innerHTML = '<span class="tt-dd-lbl"></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>';

      var menu = document.createElement('div');
      menu.className = 'tt-dd-menu';
      menu.setAttribute('role', 'listbox');
      wrap.appendChild(btn);
      wrap.appendChild(menu);

      function sync() {
        var opts = Array.prototype.slice.call(sel.options || []);
        var cur = opts[sel.selectedIndex] || opts[0];
        var lbl = btn.querySelector('.tt-dd-lbl');
        if (lbl) lbl.textContent = cur ? cur.textContent : '';
        menu.innerHTML = '';
        opts.forEach(function (opt) {
          var item = document.createElement('button');
          item.type = 'button';
          item.className = 'tt-dd-opt' + (opt.value === sel.value ? ' is-selected' : '');
          item.setAttribute('role', 'option');
          item.textContent = opt.textContent;
          item.addEventListener('click', function (e) {
            e.stopPropagation();
            sel.value = opt.value;
            sel.dispatchEvent(new Event('change', { bubbles: true }));
            sync();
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
        if (willOpen) {
          var rect = btn.getBoundingClientRect();
          wrap.classList.toggle('is-dd-left', rect.left < 180);
        }
        wrap.classList.toggle('is-dd-open', willOpen);
        btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      });

      sel.addEventListener('change', sync);
      if (typeof MutationObserver === 'function') {
        new MutationObserver(sync).observe(sel, { childList: true });
      }
      sync();
    }

    window.tootiUpgradeMobileSelects = function (root) {
      var scope = root || document;
      Array.prototype.forEach.call(scope.querySelectorAll(selQuery), upgradeOne);
    };

    document.addEventListener('click', function () { closeAll(null); });
    window.tootiUpgradeMobileSelects(document);

    var acPanel = document.getElementById('acPanel');
    if (acPanel && typeof MutationObserver === 'function') {
      new MutationObserver(function () {
        window.tootiUpgradeMobileSelects(acPanel);
      }).observe(acPanel, { childList: true });
    }
  })();

  /* ---------- ۱۳) سال شمسی فوتر ---------- */
  const yearEl = $('#yearEl');
  if (yearEl) {
    try {
      yearEl.textContent = new Date().toLocaleDateString('fa-IR', { year: 'numeric' });
    } catch (e) {}
  }

}

if (document.querySelector('.site-header')) tootiStart();
else document.addEventListener('layout:ready', tootiStart);
