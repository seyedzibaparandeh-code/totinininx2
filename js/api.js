/**
 * Tooti Nini - Secure PHP API Client Bridge
 * Automatically tracks session CSRF token in memory and uses same-origin HttpOnly cookies.
 */
(function (w) {
  'use strict';

  var csrfToken = '';
  var backendAvailable = null;

  async function req(url, opts) {
    opts = opts || {};
    var method = (opts.method || 'GET').toUpperCase();
    var headers = Object.assign({}, opts.headers || {});
    if (method !== 'GET' && csrfToken) {
      headers['X-CSRF-Token'] = csrfToken;
    }

    var fetchOpts = {
      method: method,
      credentials: 'same-origin',
      headers: headers
    };

    if (opts.body !== undefined) {
      if (opts.body instanceof FormData) {
        fetchOpts.body = opts.body;
      } else {
        headers['Content-Type'] = 'application/json';
        fetchOpts.body = JSON.stringify(opts.body);
      }
    }

    var res = await fetch(url, fetchOpts);
    var ct = (res.headers.get('content-type') || '').toLowerCase();
    if (!ct.includes('application/json')) {
      throw new Error('پاسخ غیرمنتظره از سرور');
    }
    var data = await res.json();
    if (data && data.csrf_token) {
      csrfToken = data.csrf_token;
    }
    if (!res.ok || !data || data.ok === false) {
      var err = new Error((data && data.error) || 'خطا در ارتباط با سرور');
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  async function ensureCsrf() {
    if (csrfToken) return csrfToken;
    var data = await req('api/auth.php?action=me');
    return data.csrf_token || '';
  }

  async function post(url, body) {
    await ensureCsrf();
    return req(url, { method: 'POST', body: body });
  }

  w.TootiAPI = {
    isAvailable: async function () {
      if (backendAvailable !== null) return backendAvailable;
      try {
        var d = await req('api/auth.php?action=me');
        backendAvailable = Boolean(d && d.ok);
      } catch (e) {
        backendAvailable = false;
      }
      return backendAvailable;
    },
    me: function () { return req('api/auth.php?action=me'); },
    login: function (identifier, password) { return post('api/auth.php', { action: 'login', identifier: identifier, password: password }); },
    register: function (payload) { return post('api/auth.php', Object.assign({ action: 'register' }, payload)); },
    otpSend: function (phone) { return post('api/auth.php', { action: 'otp_send', phone: phone }); },
    otpVerify: function (phone, code) { return post('api/auth.php', { action: 'otp_verify', phone: phone, code: code }); },
    updateProfile: function (name, email) { return post('api/auth.php', { action: 'profile', name: name, email: email }); },
    logout: function () { return post('api/auth.php', { action: 'logout' }); },

    getCatalog: function (type) { return req('api/catalog.php?type=' + encodeURIComponent(type || 'all')); },
    getArticle: function (slugOrId) {
      var q = typeof slugOrId === 'number' ? ('id=' + slugOrId) : ('slug=' + encodeURIComponent(slugOrId));
      return req('api/catalog.php?type=article&' + q);
    },

    getWallet: function () { return req('api/wallet.php'); },
    topupWallet: function (amount, refId) { return post('api/wallet.php', { action: 'topup', amount: amount, ref_id: refId || '' }); },
    claimGift: function (discountId) { return post('api/wallet.php', { action: 'claim_gift', discount_id: discountId }); },

    getDiscounts: function () { return req('api/discounts.php'); },
    validateDiscount: function (code, items, phone) { return post('api/discounts.php', { code: code, items: items, phone: phone || '' }); },

    getOrders: function () { return req('api/orders.php'); },
    createOrder: function (payload) { return post('api/orders.php', Object.assign({ action: 'create' }, payload)); },
    toggleSaveArticle: function (articleId) { return post('api/orders.php', { action: 'toggle_save_article', article_id: articleId }); },

    sendContact: function (payload) { return post('api/contact.php', payload); },

    adminGet: function (section, params) {
      var qs = new URLSearchParams(Object.assign({ section: section }, params || {})).toString();
      return req('api/admin.php?' + qs);
    },
    adminPost: function (payload) { return post('api/admin.php', payload); },
    adminUpload: async function (file) {
      await ensureCsrf();
      var fd = new FormData();
      fd.append('file', file);
      return req('api/upload.php', { method: 'POST', body: fd });
    }
  };
})(window);
