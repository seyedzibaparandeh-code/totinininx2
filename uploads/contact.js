(function () {
  'use strict';

  // نمایش Toast با افکت نرم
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

  // کپی سریع با کلیک روی آیتم‌های ارتباط مستقیم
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

  // انتخاب دسته‌بندی / موضوع پیام (تغییر فعال بودن دکمه‌ها)
  var topicHiddenInput = document.getElementById('ctTopic');
  var chipButtons = document.querySelectorAll('#ctTopics .ct-chip');
  Array.prototype.forEach.call(chipButtons, function (chip) {
    chip.addEventListener('click', function () {
      Array.prototype.forEach.call(chipButtons, function (c) {
        c.classList.toggle('is-active', c === chip);
      });
      topicHiddenInput.value = chip.getAttribute('data-topic') || '';
    });
  });

  // شمارش زنده کاراکترهای پیام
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

  // ارسال فرم، اعتبارسنجی و نگه‌داشتن گزینه‌های موضوع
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

      // بررسی شماره موبایل با در نظر گرفتن ارقام فارسی
      var normalizedMobile = phoneField.value.replace(/[۰-۹]/g, function (d) {
        return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d);
      });
      isFormValid = validateInput(phoneField, /^09\d{9}$/.test(normalizedMobile)) && isFormValid;
      isFormValid = validateInput(msgTextarea, msgTextarea.value.trim().length >= 5) && isFormValid;

      if (!isFormValid) {
        triggerToast('لطفاً اطلاعات فرم را به درستی وارد فرمایید');
        return;
      }

      var selectedTopic = topicHiddenInput.value;
      doneDescription.textContent = 'پیام شما در موضوع «' + selectedTopic + '» با موفقیت دریافت شد و در اسرع وقت پاسخ داده می‌شود.';
      
      // فرم مخفی می‌شود اما دکمه‌های موضوعات بالا همچنان در دید کاربر می‌مانند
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