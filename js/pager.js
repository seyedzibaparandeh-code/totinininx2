(function (w) {
  'use strict';

  function fa(n) {
    return String(n).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; });
  }

  function uniqSorted(arr, total) {
    var seen = {};
    var out = [];
    arr.forEach(function (n) {
      n = Number(n);
      if (n >= 1 && n <= total && !seen[n]) {
        seen[n] = 1;
        out.push(n);
      }
    });
    out.sort(function (a, b) { return a - b; });
    return out;
  }

  function pages(cur, total) {
    total = Math.max(1, total || 1);
    cur = Math.max(1, Math.min(total, cur || 1));
    if (total <= 5) {
      var list = [];
      for (var i = 1; i <= total; i++) list.push(i);
      return { list: list, nav: false };
    }
    var raw;
    if (cur <= 3) raw = [1, 2, 3, 4, total];
    else if (cur >= total - 2) raw = [1, total - 3, total - 2, total - 1, total];
    else raw = [1, cur - 1, cur, cur + 1, total];
    return { list: uniqSorted(raw, total), nav: true };
  }

  function render(el, cur, total, onGo) {
    if (!el) return;
    if (total <= 1) {
      el.innerHTML = '';
      return;
    }
    var spec = pages(cur, total);
    var html = '';
    if (spec.nav) {
      html += '<button type="button" class="pg-nav pg-prev" data-go="' + (cur - 1) + '"' +
        (cur <= 1 ? ' disabled' : '') + ' aria-label="صفحه قبل">‹</button>';
    }
    html += '<div class="pg-nums">';
    spec.list.forEach(function (p, i) {
      var prev = spec.list[i - 1];
      if (prev && p - prev > 1) {
        html += '<span class="pg-gap" aria-hidden="true">…</span>';
      }
      html += '<button type="button" class="page-btn' + (p === cur ? ' is-active' : '') +
        '" data-go="' + p + '">' + fa(p) + '</button>';
    });
    html += '</div>';
    if (spec.nav) {
      html += '<button type="button" class="pg-nav pg-next" data-go="' + (cur + 1) + '"' +
        (cur >= total ? ' disabled' : '') + ' aria-label="صفحه بعد">›</button>';
    }
    el.innerHTML = html;
    el.onclick = function (e) {
      var b = e.target.closest('[data-go]');
      if (!b || b.disabled) return;
      var n = parseInt(b.getAttribute('data-go'), 10);
      if (!n || n < 1 || n > total || n === cur) return;
      onGo(n);
    };
  }

  w.tootiPager = { pages: pages, render: render, fa: fa };
})(window);
