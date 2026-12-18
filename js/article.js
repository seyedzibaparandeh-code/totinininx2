(function () {
  'use strict';

  var ARTICLES = {};
  var ORDER = [];

  function slug() {
    return new URLSearchParams(location.search).get('slug') || 'kharid-tooti';
  }

  function itemHtml(s) {
    var a = ARTICLES[s];
    return '<a class="side-item" href="article.html?slug=' + s + '">' +
      '<img src="' + a.img + '" alt="">' +
      '<span><strong>' + a.title + '</strong><small>' + a.cat + ' · ' + a.date + '</small></span></a>';
  }

  function set(id, val) {
    var el = document.getElementById(id);
    if (el) el.textContent = val;
  }

  function boot() {
  var current = ARTICLES[slug()] ? slug() : (ORDER[0] || '');
  var data = ARTICLES[current];
  if (!data) return;

  document.title = data.title + ' | طوطی نی نی';
  set('articleTitle', data.title);
  set('articleDate', data.date);
  var img = document.getElementById('articleImg');
  if (img) { img.src = data.img; img.alt = data.alt; }
  var body = document.getElementById('articleBody');
  var authorEl = document.querySelector('.article-head-meta .meta-item:nth-child(2) span:last-child');
  if (authorEl && data.author) authorEl.textContent = data.author;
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
  if (body && data.blocks && data.blocks.length) {
    var html = '', i = 0, blocks = data.blocks;
    while (i < blocks.length) {
      var b = blocks[i];
      if (b.type === 'text') html += b.html || '';
      else if (b.type === 'image') {
        var pics = b.items && b.items.length ? b.items : (b.src ? [{ src: b.src, href: b.href }] : []);
        if (pics.length) {
          var row = b.layout === 'row' && pics.length > 1;
          html += '<div class="' + (row ? 'art-pics-row' : 'art-pics-stack') + '">';
          pics.forEach(function (it) {
            if (!it || !it.src) return;
            var im = '<img src="' + it.src + '" alt="">';
            if (it.href) im = '<a href="' + it.href + '" target="_blank" rel="noopener">' + im + '</a>';
            html += im;
          });
          html += '</div>';
        }
      } else if (b.type === 'gallery' && b.items && b.items.length) {
        html += '<section class="art-gallery"><h2>گالری تصاویر</h2><div class="ag-track" style="display:flex;gap:10px;overflow:auto">';
        b.items.forEach(function (src) {
          html += '<img src="' + src + '" alt="" style="height:140px;border-radius:12px">';
        });
        html += '</div></section>';
      } else if (b.type === 'audio' && b.src) html += voiceHtml(b.src, 'v' + i);
      else if (b.type === 'video' && b.src) {
        html += '<section class="art-video"><div class="video-frame"><video src="' + b.src + '" ' + (b.poster ? 'poster="' + b.poster + '"' : '') + ' controls playsinline></video></div></section>';
      }
      i++;
    }
    body.innerHTML = html;
    ['.art-inline-photos', '.article-main > .art-gallery', '.article-main > .art-voice', '.article-main > .art-video'].forEach(function (sel) {
      var n = document.querySelector(sel);
      if (n) n.hidden = true;
    });
    var heights = [28, 52, 36, 70, 44, 88, 40, 62];
    body.querySelectorAll('[data-vn-audio]').forEach(function (audio) {
      var uid = audio.getAttribute('data-vn-audio');
      var playBtn = body.querySelector('[data-vn-play="' + uid + '"]');
      var wave = body.querySelector('[data-vn-bars="' + uid + '"]');
      var playedInner = body.querySelector('[data-vn-played="' + uid + '"]');
      if (!playBtn || !wave) return;
      [wave, playedInner].forEach(function (target) {
        if (!target) return;
        target.innerHTML = '';
        for (var n = 0; n < 48; n++) {
          var bar = document.createElement('i');
          bar.style.setProperty('--h', heights[n % heights.length] + '%');
          target.appendChild(bar);
        }
      });
      playBtn.addEventListener('click', function () {
        if (audio.paused) { var p = audio.play(); if (p && p.catch) p.catch(function () {}); }
        else audio.pause();
      });
      audio.addEventListener('play', function () { playBtn.classList.add('is-playing'); });
      audio.addEventListener('pause', function () { playBtn.classList.remove('is-playing'); });
    });
  } else if (body) body.innerHTML = data.html;

  var latest = ORDER.slice(0, 4);
  var related = ORDER.filter(function (s) { return s !== current; }).slice(0, 4);
  var latestBox = document.getElementById('latestList');
  var relatedBox = document.getElementById('relatedList');
  if (latestBox) latestBox.innerHTML = latest.map(itemHtml).join('');
  if (relatedBox) relatedBox.innerHTML = related.map(itemHtml).join('');

  var sug = document.getElementById('suggestGrid');
  if (sug) {
    sug.innerHTML = related.slice(0, 4).map(function (s) {
      var a = ARTICLES[s];
      return '<a class="suggest-card" href="article.html?slug=' + s + '"><img src="' + a.img + '" alt=""><span>' + a.title + '</span></a>';
    }).join('');
  }

  /* گالری نواری + لایتبکس */
  (function gallery() {
    var track = document.getElementById('agTrack');
    var items = track ? Array.prototype.slice.call(track.querySelectorAll('.ag-item')) : [];
    if (!track || !items.length) return;
    var srcs = items.map(function (el) { return el.querySelector('img').src; });
    var alts = items.map(function (el) { return el.querySelector('img').alt; });
    var innerW = function () { return items[0].getBoundingClientRect().width + 12; };
    function arrows() {
      var max = track.scrollWidth - track.clientWidth;
      var sl = Math.abs(track.scrollLeft);
      document.getElementById('agPrev').disabled = sl <= 2;
      document.getElementById('agNext').disabled = sl >= max - 2;
    }
    document.getElementById('agPrev').addEventListener('click', function () {
      track.scrollBy({ left: innerW() * 3, behavior: 'smooth' });
    });
    document.getElementById('agNext').addEventListener('click', function () {
      track.scrollBy({ left: -innerW() * 3, behavior: 'smooth' });
    });
    track.addEventListener('scroll', arrows, { passive: true });
    var down = false, sx = 0, ss = 0, moved = false;
    track.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      down = true; moved = false; sx = e.clientX; ss = track.scrollLeft; track.classList.add('dragging');
    });
    window.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - sx;
      if (Math.abs(dx) > 4) moved = true;
      track.scrollLeft = ss - dx;
    });
    window.addEventListener('pointerup', function () {
      if (!down) return;
      down = false; track.classList.remove('dragging');
    });

    var lb = document.getElementById('agLightbox');
    var lbImg = document.getElementById('agLbImg');
    var wrap = document.getElementById('agZoomWrap');
    var panEl = document.getElementById('agPan');
    var thumbs = document.getElementById('agThumbs');
    var range = document.getElementById('agZoomRange');
    var i = 0, zoom = 1, pan = { x: 0, y: 0 }, panning = false, lx = 0, ly = 0;

    srcs.forEach(function (src, idx) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'ag-thumb';
      b.innerHTML = '<img src="' + src + '" alt="">';
      b.addEventListener('click', function () { go(idx); });
      thumbs.appendChild(b);
    });

    function applyZoom() {
      if (panEl) {
        panEl.style.transform = 'translate(' + pan.x + 'px, ' + pan.y + 'px) scale(' + zoom + ')';
      }
      wrap.classList.toggle('is-zoomed', zoom > 1.01);
      range.value = String(zoom);
    }
    function setZoom(z) {
      zoom = Math.max(1, Math.min(3, z));
      if (zoom <= 1.01) { pan.x = 0; pan.y = 0; }
      applyZoom();
    }
    function go(idx) {
      i = (idx + srcs.length) % srcs.length;
      lbImg.src = srcs[i];
      lbImg.alt = alts[i];
      setZoom(1);
      Array.prototype.forEach.call(thumbs.children, function (t, n) {
        t.classList.toggle('active', n === i);
      });
      var act = thumbs.children[i];
      if (act) thumbs.scrollTo({ left: act.offsetLeft - (thumbs.clientWidth - act.offsetWidth) / 2, behavior: 'smooth' });
    }
    function open(idx) {
      lb.hidden = false;
      document.body.style.overflow = 'hidden';
      go(idx);
      if (window.tnBack) window.tnBack.push('articleLightbox', function () { close(true); });
    }
    function close(fromBack) {
      if (fromBack !== true && window.tnBack) window.tnBack.pop('articleLightbox');
      lb.hidden = true;
      document.body.style.overflow = '';
      setZoom(1);
    }

    items.forEach(function (el, idx) {
      el.addEventListener('click', function (e) {
        if (moved) { e.preventDefault(); moved = false; return; }
        open(idx);
      });
    });
    document.getElementById('agClose').addEventListener('click', close);
    var noCloseUntil = 0;
    lb.addEventListener('click', function (e) {
      if (e.target.closest('.ag-txtnav, .ag-zoom-controls, .ag-thumbs, .ag-lb-close')) return;
      if (Date.now() < noCloseUntil) return;
      var r = lbImg.getBoundingClientRect();
      var w = wrap.getBoundingClientRect();
      var x = e.clientX, y = e.clientY;
      if (x >= Math.max(r.left, w.left) && x <= Math.min(r.right, w.right) &&
          y >= Math.max(r.top, w.top) && y <= Math.min(r.bottom, w.bottom)) return;
      close();
    });
    document.getElementById('agLbPrev').addEventListener('click', function () { go(i - 1); });
    document.getElementById('agLbNext').addEventListener('click', function () { go(i + 1); });
    wrap.addEventListener('wheel', function (e) {
      e.preventDefault();
      setZoom(zoom + (e.deltaY < 0 ? 0.18 : -0.18));
    }, { passive: false });
    document.getElementById('agZoomIn').addEventListener('click', function () { setZoom(zoom + 0.2); });
    document.getElementById('agZoomOut').addEventListener('click', function () { setZoom(zoom - 0.2); });
    range.addEventListener('input', function () { setZoom(parseFloat(range.value)); });
    wrap.addEventListener('dblclick', function (e) {
      e.preventDefault();
      setZoom(zoom > 1.05 ? 1 : 2.2);
    });
    wrap.addEventListener('dragstart', function (e) { e.preventDefault(); });

    wrap.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'touch' || e.button !== 0 || zoom <= 1.01) return;
      e.preventDefault();
      panning = true;
      lx = e.clientX;
      ly = e.clientY;
      wrap.classList.add('is-panning');
      try { wrap.setPointerCapture(e.pointerId); } catch (err) {}
    });
    function onPanMove(e) {
      if (e.pointerType === 'touch' || !panning || zoom <= 1.01) return;
      e.preventDefault();
      pan.x += e.clientX - lx;
      pan.y += e.clientY - ly;
      lx = e.clientX;
      ly = e.clientY;
      applyZoom();
    }
    wrap.addEventListener('pointermove', onPanMove);
    window.addEventListener('pointermove', onPanMove);

    var tPanning = false, tStartX = 0, tStartY = 0, tMoved = false, lastTap = 0, lastTapX = 0, lastTapY = 0;
    var pinching = false, pinchDist = 0, pinchZoom = 1;
    function touchDist(ts) {
      return Math.hypot(ts[0].clientX - ts[1].clientX, ts[0].clientY - ts[1].clientY);
    }
    wrap.addEventListener('touchstart', function (e) {
      if (e.touches.length === 2) {
        pinching = true; tPanning = false; tMoved = true;
        pinchDist = touchDist(e.touches); pinchZoom = zoom;
        return;
      }
      if (e.touches.length !== 1 || pinching) { tPanning = false; return; }
      var t = e.touches[0];
      tStartX = t.clientX; tStartY = t.clientY; tMoved = false;
      if (zoom > 1.01) { tPanning = true; wrap.classList.add('is-panning'); }
    }, { passive: true });
    wrap.addEventListener('touchmove', function (e) {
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
      applyZoom();
    }, { passive: false });
    wrap.addEventListener('touchend', function (e) {
      if (pinching) {
        if (e.touches.length < 2) { pinching = false; noCloseUntil = Date.now() + 350; }
        return;
      }
      if (tPanning) {
        tPanning = false;
        wrap.classList.remove('is-panning');
      }
      if (tMoved || e.changedTouches.length !== 1) return;
      var t = e.changedTouches[0], now = Date.now();
      if (now - lastTap < 320 && Math.hypot(t.clientX - lastTapX, t.clientY - lastTapY) < 36) {
        e.preventDefault();
        lastTap = 0;
        setZoom(zoom > 1.05 ? 1 : 2.2);
      } else {
        lastTap = now; lastTapX = t.clientX; lastTapY = t.clientY;
      }
    }, { passive: false });
    wrap.addEventListener('touchcancel', function () {
      tPanning = false;
      wrap.classList.remove('is-panning');
    }, { passive: true });
    function endPan(e) {
      if (!panning) return;
      panning = false;
      noCloseUntil = Date.now() + 350;
      wrap.classList.remove('is-panning');
      if (e && e.pointerId != null) {
        try { wrap.releasePointerCapture(e.pointerId); } catch (err) {}
      }
    }
    wrap.addEventListener('pointerup', endPan);
    wrap.addEventListener('pointercancel', endPan);
    window.addEventListener('pointerup', endPan);
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') go(i - 1);
      if (e.key === 'ArrowRight') go(i + 1);
    });
    arrows();
  })();

  /* ویس شبیه اینستاگرام با ویوفرم */
  (function voice() {
    var audio = document.getElementById('voiceAudio');
    var box = document.getElementById('voiceNote');
    var wave = document.getElementById('voiceWave');
    var playedInner = document.getElementById('voicePlayedInner');
    var wrapWave = document.getElementById('voiceWaveWrap');
    var time = document.getElementById('voiceTime');
    var playBtn = document.getElementById('voicePlayBtn');
    if (!audio || !box || !playBtn || !wave || !wrapWave) return;
    var BARS = 72;
    var heights = [28, 52, 36, 70, 44, 88, 40, 62, 30, 78, 48, 92, 34, 66, 42, 80, 38, 58, 74, 46, 86, 32, 64, 50, 76, 40, 68, 54];
    function makeBars(target) {
      target.innerHTML = '';
      for (var n = 0; n < BARS; n++) {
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
    function progress() {
      var d = audio.duration;
      var c = audio.currentTime || 0;
      if (!d || !isFinite(d) || d <= 0) return 0;
      return Math.min(1, Math.max(0, c / d));
    }
    function tick() {
      var p = progress() * 100;
      wrapWave.style.setProperty('--p', p + '%');
      time.textContent = fmt(audio.paused && (audio.currentTime || 0) < 0.1 ? (audio.duration || 0) : (audio.currentTime || 0));
    }
    playBtn.addEventListener('click', function () {
      if (audio.paused) {
        var playPromise = audio.play();
        if (playPromise && playPromise.catch) playPromise.catch(function () {});
      } else {
        audio.pause();
      }
    });
    var raf = 0;
    function loop() {
      tick();
      if (!audio.paused && !audio.ended) raf = window.requestAnimationFrame(loop);
    }
    audio.addEventListener('play', function () {
      playBtn.classList.add('is-playing');
      playBtn.setAttribute('aria-label', 'توقف پیام صوتی');
      box.classList.add('playing');
      window.cancelAnimationFrame(raf);
      loop();
    });
    audio.addEventListener('pause', function () {
      playBtn.classList.remove('is-playing');
      playBtn.setAttribute('aria-label', 'پخش پیام صوتی');
      box.classList.remove('playing');
    });
    audio.addEventListener('ended', function () {
      wrapWave.style.setProperty('--p', '0%');
      tick();
    });
    audio.addEventListener('timeupdate', tick);
    audio.addEventListener('loadedmetadata', tick);
    audio.addEventListener('durationchange', tick);
    tick();
  })();

  /* ویدیو */
  (function video() {
    var v = document.getElementById('artVideo');
    var frame = document.getElementById('videoFrame');
    var play = document.getElementById('videoPlay');
    if (!v || !play) return;
    play.addEventListener('click', function () {
      v.setAttribute('controls', '');
      frame.classList.add('playing');
      v.play();
    });
  })();

  (function tools() {
    var saveBtn = document.getElementById('artSaveBtn');
    var shareBtn = document.getElementById('artShareBtn');
    var KEY = 'tooti-saved-arts';
    var saved = [];
    try { saved = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { saved = []; }
    function isOn() { return saved.indexOf(current) !== -1; }
    function paint() {
      if (!saveBtn) return;
      saveBtn.classList.toggle('is-on', isOn());
      saveBtn.lastChild && (saveBtn.lastChild.textContent = isOn() ? ' ذخیره شد' : ' ذخیره کردن');
    }
    if (saveBtn) {
      paint();
      saveBtn.addEventListener('click', function () {
        if (isOn()) saved = saved.filter(function (s) { return s !== current; });
        else saved.push(current);
        try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {}
        paint();
      });
    }
    if (shareBtn) {
      shareBtn.addEventListener('click', function () {
        var url = location.href;
        var title = data.title;
        if (navigator.share) {
          navigator.share({ title: title, url: url }).catch(function () {});
          return;
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(function () {
            shareBtn.classList.add('is-on');
            setTimeout(function () { shareBtn.classList.remove('is-on'); }, 1600);
          });
        }
      });
    }
  })();
  }

  fetch('data/articles.json', { cache: 'no-store' })
    .then(function (r) { if (!r.ok) throw new Error('articles'); return r.json(); })
    .then(function (json) {
      var list = json.articles || [];
      ARTICLES = {};
      ORDER = [];
      try {
        var saved = JSON.parse(localStorage.getItem('tooti-admin-articles') || '[]') || [];
        saved.forEach(function (sc) {
          var found = list.filter(function (x) { return String(x.id) === String(sc.id) || x.slug === sc.slug; })[0];
          if (found) Object.assign(found, sc);
          else list.push(sc);
        });
      } catch (e) {}
      list.forEach(function (a) {
        ARTICLES[a.slug] = {
          title: a.title,
          cat: a.cat || a.topic || '',
          date: a.dateLong || a.date || '',
          read: a.read || '',
          img: a.banner || a.cardImg || a.img || a.thumb,
          alt: a.alt || '',
          html: a.html || '',
          author: a.author || 'مهندس حسینی',
          blocks: a.blocks || null,
          photoSingle: a.photoSingle || '',
          photoSingleHref: a.photoSingleHref || '',
          photoPair: a.photoPair || [],
          photoPairHref: a.photoPairHref || [],
          gallery: a.gallery || [],
          voice: a.voice || '',
          video: a.video || '',
          videoPoster: a.videoPoster || ''
        };
        ORDER.push(a.slug);
      });
      boot();
    })
    .catch(function () {
      var body = document.getElementById('articleBody');
      if (body) body.innerHTML = '<p>مقاله لود نشد. سایت را با هاست PHP یا Live Server باز کن.</p>';
    });
})();
