(function () {
  'use strict';

  var ICO_CLOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 8v4l3 3m6-3a9 9 0 1 1-18 0 9 9 0 0 1 18 0z"/></svg>';
  var ICO_PHONE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>';
  var ICO_IG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>';
  var ICO_TG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function loadPage() {
    try {
      var s = JSON.parse(localStorage.getItem('tooti-contact-page') || 'null');
      return s;
    } catch (e) { return null; }
  }

  function applyContactPage() {
    var P = loadPage();
    if (!P) return;
    var t;
    if (P.hero) {
      t = document.getElementById('ctHeroBadgeText');
      if (t && P.hero.badge != null) t.textContent = P.hero.badge;
      t = document.getElementById('ctHeroTitle');
      if (t && P.hero.title != null) t.textContent = P.hero.title;
      t = document.getElementById('ctHeroSub');
      if (t && P.hero.sub != null) t.textContent = P.hero.sub;
      var box = document.getElementById('ctHeroStats');
      var h = P.hero;
      var mode = h.colorMode === 'gradient' ? 'gradient' : 'solid';
      var c1 = h.iconColor || '#fef08a';
      var c2 = h.iconColor2 || '#fbbf24';
      var v1 = h.valueColor || '#ffffff';
      var v2 = h.valueColor2 || '#fef08a';
      if (box) {
        box.style.color = c1;
        box.style.setProperty('--ct-ico-fill', mode === 'gradient' ? ('linear-gradient(135deg, ' + c1 + ', ' + c2 + ')') : c1);
        if (mode === 'gradient') {
          box.style.setProperty('--ct-stat-val', 'transparent');
          box.style.setProperty('--ct-stat-val-bg', 'linear-gradient(135deg, ' + v1 + ', ' + v2 + ')');
        } else {
          box.style.setProperty('--ct-stat-val', v1);
          box.style.setProperty('--ct-stat-val-bg', 'none');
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
          var fill = mode === 'gradient' ? 'url(#ctIcoG)' : c1;
          var defs = mode === 'gradient'
            ? '<defs><linearGradient id="ctIcoG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient></defs>'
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
          if (svg) { svg.setAttribute('width', '20'); svg.setAttribute('height', '20'); }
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
      if (box && Array.isArray(h.stats)) {
        box.innerHTML = h.stats.map(function (st, i) {
          var ico = st.icon
            ? '<span class="ct-stat-up"></span>'
            : (i % 2 ? ICO_PHONE : ICO_CLOCK);
          return '<div class="ct-stat-box">' +
            '<div class="ct-stat-icon">' + ico + '</div>' +
            '<div class="ct-stat-info"><strong>' + esc(st.title || '') + '</strong><span>' + esc(st.sub || '') + '</span></div></div>';
        }).join('');
        var items = box.querySelectorAll('.ct-stat-box');
        h.stats.forEach(function (st, i) {
          var host = items[i] && items[i].querySelector('.ct-stat-up');
          if (host && st.icon) paintSvg(host, st.icon);
        });
        if (mode === 'gradient') {
          box.querySelectorAll('.ct-stat-info strong').forEach(function (s) { s.classList.add('is-grad'); });
          var defSvg = box.querySelectorAll('.ct-stat-icon > svg');
          defSvg.forEach(function (svg) { svg.setAttribute('stroke', 'url(#ctIcoG)'); });
          if (!box.querySelector('#ctIcoG')) {
            var gsvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
            gsvg.setAttribute('width', '0'); gsvg.setAttribute('height', '0');
            gsvg.innerHTML = '<defs><linearGradient id="ctIcoG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient></defs>';
            box.insertBefore(gsvg, box.firstChild);
          }
        }
      }
    }
    if (P.form) {
      t = document.getElementById('ctFormTitle');
      if (t && P.form.title != null) t.textContent = P.form.title;
      t = document.getElementById('ctFormSub');
      if (t && P.form.sub != null) t.textContent = P.form.sub;
    }
    if (Array.isArray(P.topics) && P.topics.length) {
      var wrap = document.getElementById('ctTopics');
      var hid = document.getElementById('ctTopic');
      function topicIcon(tp) {
        if (tp && tp.icon) {
          return '<span class="cat-ico-box" aria-hidden="true"><span class="cat-ico-mask" style="--ico-url:url(\'' + String(tp.icon).replace(/'/g, "\\'") + '\')"></span></span>';
        }
        var lbl = String((tp && (tp.label || tp.value)) || '');
        var d = '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>';
        if (lbl.indexOf('پرنده') !== -1 || lbl.indexOf('مشاوره') !== -1) d = '<path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/><line x1="16" y1="8" x2="2" y2="22"/><line x1="17.5" y1="15" x2="9" y2="15"/>';
        else if (lbl.indexOf('دوره') !== -1 || lbl.indexOf('آموزش') !== -1) d = '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>';
        else if (lbl.indexOf('سفارش') !== -1 || lbl.indexOf('ارسال') !== -1 || lbl.indexOf('خرید') !== -1) d = '<path d="M1 3h15v13H1z"/><path d="M16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>';
        return '<span class="cat-ico-box" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg></span>';
      }
      if (wrap) {
        wrap.innerHTML = P.topics.map(function (tp, i) {
          return '<button type="button" class="ct-chip' + (i === 0 ? ' is-active' : '') + '" data-topic="' + esc(tp.value || tp.label) + '">' +
            topicIcon(tp) + '<span>' + esc(tp.label) + '</span></button>';
        }).join('');
        if (hid) hid.value = P.topics[0].value || P.topics[0].label || '';
      }
    }
    if (P.channels) {
      var C = P.channels;
      t = document.getElementById('ctChanTitle');
      if (t && C.title != null) t.textContent = C.title;
      t = document.getElementById('ctChanSub');
      if (t && C.sub != null) t.textContent = C.sub;
      var grid = document.getElementById('ctSocialGrid');
      if (grid) {
        var html = '';
        if (C.instagram && C.instagram.on !== false) {
          html += '<a href="' + esc(C.instagram.href || '#') + '" target="_blank" rel="noopener" class="ct-social-row ct-ig-theme">' +
            '<div class="ct-social-bubble">' + ICO_IG + '</div>' +
            '<div class="ct-social-meta"><strong>' + esc(C.instagram.title) + '</strong><span>' + esc(C.instagram.sub) + '</span></div>' +
            '<span class="ct-tag-link">' + esc(C.instagram.tag || 'عضویت') + '</span></a>';
        }
        if (C.telegram && C.telegram.on !== false) {
          html += '<a href="' + esc(C.telegram.href || '#') + '" target="_blank" rel="noopener" class="ct-social-row ct-tg-theme">' +
            '<div class="ct-social-bubble">' + ICO_TG + '</div>' +
            '<div class="ct-social-meta"><strong>' + esc(C.telegram.title) + '</strong><span>' + esc(C.telegram.sub) + '</span></div>' +
            '<span class="ct-tag-link">' + esc(C.telegram.tag || 'ورود به کانال') + '</span></a>';
        }
        grid.innerHTML = html;
      }
      t = document.getElementById('ctPhoneLabel');
      if (t && C.phoneLabel != null) t.textContent = C.phoneLabel;
      t = document.getElementById('ctPhoneVal');
      if (t && C.phone != null) t.textContent = C.phone;
      var ph = document.getElementById('ctPhoneItem');
      if (ph && C.phone != null) ph.setAttribute('data-copy', String(C.phone).replace(/[^\d۰-۹+]/g, '') || C.phone);
      t = document.getElementById('ctEmailLabel');
      if (t && C.emailLabel != null) t.textContent = C.emailLabel;
      t = document.getElementById('ctEmailVal');
      if (t && C.email != null) t.textContent = C.email;
      var em = document.getElementById('ctEmailItem');
      if (em && C.email != null) em.setAttribute('data-copy', C.email);
      t = document.getElementById('ctHoursText');
      if (t && C.hours != null) t.textContent = C.hours;
    }
  }

  applyContactPage();

  function triggerToast(text) {
    var toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = text;
    toast.classList.add('show');
    clearTimeout(triggerToast._timer);
    triggerToast._timer = setTimeout(function () {
      toast.classList.remove('show');
    }, 2400);
  }

  var copyableItems = document.querySelectorAll('.ct-contact-item[data-copy]');
  Array.prototype.forEach.call(copyableItems, function (item) {
    item.addEventListener('click', function () {
      var val = item.getAttribute('data-copy') || '';
      var successCb = function () { triggerToast('کپی شد: ' + val); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val).then(successCb).catch(successCb);
      } else {
        successCb();
      }
    });
  });

  var topicHiddenInput = document.getElementById('ctTopic');
  function bindChips() {
    var chipButtons = document.querySelectorAll('#ctTopics .ct-chip');
    Array.prototype.forEach.call(chipButtons, function (chip) {
      chip.addEventListener('click', function () {
        Array.prototype.forEach.call(chipButtons, function (c) {
          c.classList.toggle('is-active', c === chip);
        });
        if (topicHiddenInput) topicHiddenInput.value = chip.getAttribute('data-topic') || '';
      });
    });
  }
  bindChips();

  var msgTextarea = document.getElementById('ctMsg');
  var countBadge = document.getElementById('ctCount');
  function handleCount() {
    if (!msgTextarea || !countBadge) return;
    var length = msgTextarea.value.length;
    var farsiDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
    var faLength = String(length).replace(/\d/g, function (digit) { return farsiDigits[digit]; });
    countBadge.textContent = faLength + ' / ۴۰۰';
  }
  if (msgTextarea) msgTextarea.addEventListener('input', handleCount);
  handleCount();

  var contactForm = document.getElementById('ctForm');
  var successState = document.getElementById('ctDone');
  var doneDescription = document.getElementById('ctDoneText');
  var sendAgainBtn = document.getElementById('ctAgain');

  function validateInput(element, isValid) {
    var wrapper = element.closest('.ct-input-wrap');
    if (wrapper) wrapper.classList.toggle('is-bad', !isValid);
    return isValid;
  }

  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var nameField = document.getElementById('ctName');
      var phoneField = document.getElementById('ctPhone');

      var isFormValid = true;
      isFormValid = validateInput(nameField, nameField.value.trim().length >= 2) && isFormValid;

      var normalizedMobile = phoneField.value.replace(/[۰-۹]/g, function (d) {
        return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d);
      });
      isFormValid = validateInput(phoneField, /^09\d{9}$/.test(normalizedMobile)) && isFormValid;
      isFormValid = validateInput(msgTextarea, msgTextarea.value.trim().length >= 5) && isFormValid;

      if (!isFormValid) {
        triggerToast('لطفاً اطلاعات فرم را به درستی وارد فرمایید');
        return;
      }

      var selectedTopic = topicHiddenInput ? topicHiddenInput.value : '';
      doneDescription.textContent = 'پیام شما در موضوع «' + selectedTopic + '» با موفقیت دریافت شد و در اسرع وقت پاسخ داده می‌شود.';
      try {
        var tks = JSON.parse(localStorage.getItem('tooti-tickets') || '[]') || [];
        if (!Array.isArray(tks)) tks = [];
        var sess = {};
        try { sess = JSON.parse(localStorage.getItem('tooti-session') || '{}') || {}; } catch (eS) { sess = {}; }
        tks.unshift({
          id: Date.now(),
          type: 'contact',
          user: sess.phone || sess.email || normalizedMobile,
          phone: normalizedMobile || sess.phone || '',
          email: sess.email || '',
          name: nameField.value.trim(),
          topic: selectedTopic,
          title: 'فرم تماس',
          body: msgTextarea.value.trim(),
          at: Date.now()
        });
        localStorage.setItem('tooti-tickets', JSON.stringify(tks));
      } catch (eT) {}

      contactForm.hidden = true;
      successState.hidden = false;
    });
  }

  if (sendAgainBtn) {
    sendAgainBtn.addEventListener('click', function () {
      contactForm.reset();
      contactForm.hidden = false;
      successState.hidden = true;
      handleCount();
    });
  }
})();
