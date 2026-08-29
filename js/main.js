/* Advitya Healthcares — HPB & Pancreatic Cancer Surgery page interactions */
(function () {
  'use strict';

  var WA_NUMBER = '919211221551';
  var $  = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- header condenses on scroll ---------- */
  var siteHead = $('#site-head');
  if (siteHead) {
    var syncHead = function () {
      siteHead.classList.toggle('is-compact', window.scrollY > 20);
    };
    window.addEventListener('scroll', syncHead, { passive: true });
    syncHead();
  }

  /* ---------- language switcher (custom UI over Google Translate) ---------- */
  var langWrap = $('#lang');
  var langBtn  = $('#lang-btn');
  var langMenu = $('#lang-menu');
  var langCur  = $('#lang-cur');

  var LANG_NAMES = {
    en: 'English', bn: 'Bengali', gu: 'Gujarati', hi: 'Hindi', kn: 'Kannada',
    ml: 'Malayalam', mr: 'Marathi', or: 'Odia', ta: 'Tamil', te: 'Telugu'
  };

  function readCookie(name) {
    var m = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
    return m ? decodeURIComponent(m[1]) : '';
  }

  function writeCookie(name, value, remove) {
    var base = name + '=' + value + ';path=/';
    var expiry = remove ? ';expires=Thu, 01 Jan 1970 00:00:01 GMT' : ';max-age=31536000';
    document.cookie = base + expiry;
    /* also write the dotted-domain form so it survives www / bare-domain hops */
    var host = location.hostname;
    if (host && host.indexOf('.') > -1 && !/^\d+(\.\d+){3}$/.test(host)) {
      document.cookie = base + ';domain=.' + host.replace(/^www\./, '') + expiry;
    }
  }

  /* the language currently in force, from Google's own cookie */
  function activeLang() {
    var raw = readCookie('googtrans');           // shape: /en/hi
    var code = raw ? raw.split('/').pop() : '';
    return LANG_NAMES[code] ? code : 'en';
  }

  function paintLang(code) {
    if (langCur) langCur.textContent = LANG_NAMES[code] || 'English';
    if (langBtn) langBtn.setAttribute('data-code', code.toUpperCase());
    $$('li', langMenu).forEach(function (li) {
      li.setAttribute('aria-selected', String(li.getAttribute('data-lang') === code));
    });
  }

  function applyLang(code) {
    if (code === activeLang()) { closeLang(); return; }

    if (code === 'en') writeCookie('googtrans', '', true);
    else writeCookie('googtrans', '/en/' + code, false);

    try { localStorage.setItem('advitya-lang', code); } catch (e) {}

    /* drive Google's hidden select when it is already up: no reload needed */
    var combo = document.querySelector('select.goog-te-combo');
    if (combo) {
      combo.value = (code === 'en' ? '' : code);
      combo.dispatchEvent(new Event('change'));
      paintLang(code);
      closeLang();
      /* English needs a reload to strip the translation cleanly */
      if (code === 'en') location.reload();
      return;
    }
    location.reload();
  }

  function openLang() {
    if (!langWrap) return;
    langWrap.classList.add('is-open');
    if (langBtn) langBtn.setAttribute('aria-expanded', 'true');
  }

  function closeLang() {
    if (!langWrap) return;
    langWrap.classList.remove('is-open');
    if (langBtn) langBtn.setAttribute('aria-expanded', 'false');
  }

  if (langWrap && langBtn && langMenu) {
    paintLang(activeLang());

    langBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (langWrap.classList.contains('is-open')) closeLang();
      else openLang();
    });

    $$('li', langMenu).forEach(function (li) {
      var pick = function () { applyLang(li.getAttribute('data-lang')); };
      li.addEventListener('click', pick);
      li.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); }
      });
    });

    document.addEventListener('click', function (e) {
      if (!langWrap.contains(e.target)) closeLang();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeLang();
    });
    window.addEventListener('resize', closeLang);
  }

  /* ---------- mobile menu ---------- */
  var mm       = $('#mmenu');
  var mmScrim  = $('#mmenu-scrim');
  var mmOpenBt = $('#mmenu-open');
  var mmCloseBt= $('#mmenu-close');
  var mmReturn = null;

  function mmOpen() {
    if (!mm) return;
    mmReturn = document.activeElement;
    if (mmScrim) { mmScrim.hidden = false; mmScrim.classList.add('is-open'); }
    mm.classList.add('is-open');
    mm.setAttribute('aria-hidden', 'false');
    if (mmOpenBt) mmOpenBt.setAttribute('aria-expanded', 'true');
    document.body.classList.add('mmenu-open');
    setTimeout(function () { if (mmCloseBt) mmCloseBt.focus(); }, 60);
  }

  function mmClose() {
    if (!mm || !mm.classList.contains('is-open')) return;
    mm.classList.remove('is-open');
    mm.setAttribute('aria-hidden', 'true');
    if (mmScrim) {
      mmScrim.classList.remove('is-open');
      setTimeout(function () { mmScrim.hidden = true; }, 240);
    }
    if (mmOpenBt) mmOpenBt.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('mmenu-open');
    if (mmReturn && mmReturn.focus) mmReturn.focus();
  }

  if (mmOpenBt)  mmOpenBt.addEventListener('click', mmOpen);
  if (mmCloseBt) mmCloseBt.addEventListener('click', mmClose);
  if (mmScrim)   mmScrim.addEventListener('click', mmClose);

  if (mm) {
    /* mark the section the reader is on, derived from the hash */
    var mmMark = function () {
      var hash = location.hash || '#top';
      $$('a', mm).forEach(function (a) {
        a.classList.toggle('is-current', a.getAttribute('href') === hash);
      });
    };
    mmMark();
    window.addEventListener('hashchange', mmMark);

    /* group headers expand instead of navigating */
    $$('.mmenu__gbtn', mm).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var group = btn.closest('.mmenu__group');
        var open = group.classList.toggle('is-open');
        btn.setAttribute('aria-expanded', String(open));
      });
    });

    $$('a', mm).forEach(function (a) {
      a.addEventListener('click', function (e) {
        var href = a.getAttribute('href') || '';
        if (href.charAt(0) === '#' && !a.hasAttribute('data-book')) {
          /* release the scroll lock first, then let the browser jump */
          e.preventDefault();
          mmClose();
          setTimeout(function () { window.location.hash = href; }, 260);
          return;
        }
        mmClose();
      });
    });

    document.addEventListener('keydown', function (e) {
      if (!mm.classList.contains('is-open')) return;
      if (e.key === 'Escape') { mmClose(); return; }
      if (e.key === 'Tab') {
        var f = $$('a[href], button', mm).filter(function (n) { return !n.disabled; });
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 768) mmClose();
    });
  }

  /* ---------- scroll reveal ---------- */
  var revealables = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry, i) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var delay = Math.min(i * 70, 280);
        setTimeout(function () { el.classList.add('is-in'); }, delay);
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealables.forEach(function (el) { io.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- counters ---------- */
  var counters = $$('[data-count]');
  function runCounter(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || target <= 0) { el.textContent = String(target); return; }
    var start = null;
    var dur = 900;
    function tick(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      el.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  if (counters.length && 'IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        runCounter(e.target);
        cio.unobserve(e.target);
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { cio.observe(el); });
  } else {
    counters.forEach(runCounter);
  }

  /* ---------- FAQ accordion ---------- */
  $$('.faq__q').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.faq__item');
      var panel = $('.faq__a', item);
      var open = btn.getAttribute('aria-expanded') === 'true';

      // close siblings
      $$('.faq__item.is-open').forEach(function (other) {
        if (other === item) return;
        other.classList.remove('is-open');
        $('.faq__q', other).setAttribute('aria-expanded', 'false');
        $('.faq__a', other).style.maxHeight = null;
      });

      btn.setAttribute('aria-expanded', String(!open));
      item.classList.toggle('is-open', !open);
      panel.style.maxHeight = open ? null : panel.scrollHeight + 'px';
    });
  });
  window.addEventListener('resize', function () {
    $$('.faq__item.is-open .faq__a').forEach(function (p) {
      p.style.maxHeight = p.scrollHeight + 'px';
    });
  });

  /* open the first FAQ so the section does not read as a wall of closed rows */
  var firstFaq = $('.faq__item');
  if (firstFaq) {
    var fq = $('.faq__q', firstFaq), fa = $('.faq__a', firstFaq);
    firstFaq.classList.add('is-open');
    fq.setAttribute('aria-expanded', 'true');
    window.addEventListener('load', function () { fa.style.maxHeight = fa.scrollHeight + 'px'; });
    fa.style.maxHeight = fa.scrollHeight + 'px';
  }

  /* ---------- location map + venue switcher ---------- */
  var mapFrame = $('#loc-map-frame');

  $$('.venue').forEach(function (venue) {
    venue.addEventListener('click', function (e) {
      if (e.target.closest('a')) return;   // let phone / directions / booking links work

      $$('.venue').forEach(function (v) {
        v.classList.remove('is-active');
        v.setAttribute('aria-pressed', 'false');
      });
      venue.classList.add('is-active');
      venue.setAttribute('aria-pressed', 'true');

      var cardName = $('#map-card-name'), cardAddr = $('#map-card-addr'), cardGo = $('#map-card-go');
      if (cardName) cardName.innerHTML = venue.getAttribute('data-name');
      if (cardAddr) cardAddr.innerHTML = venue.getAttribute('data-addr');
      if (cardGo) cardGo.href = venue.getAttribute('data-dir');

      if (mapFrame) {
        mapFrame.src = venue.getAttribute('data-map');
        mapFrame.title = 'Map of ' + venue.getAttribute('data-venue');
      }
    });
  });

  /* ---------- booking widget: location, date and time pickers ---------- */
  var DAYS  = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var TIMES = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
               '12:00', '12:30', '16:00', '16:30', '17:00', '17:30'];

  var picked = { location: 'Kolkata', date: '', time: '' };

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function isoOf(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function label12(hhmm) {
    var parts = hhmm.split(':');
    var h = parseInt(parts[0], 10);
    var suffix = h >= 12 ? 'PM' : 'AM';
    var h12 = h % 12 === 0 ? 12 : h % 12;
    return h12 + ':' + parts[1] + ' ' + suffix;
  }

  function makeSlot(top, main, value, extraClass) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'slot' + (extraClass ? ' ' + extraClass : '');
    b.setAttribute('aria-pressed', 'false');
    b.dataset.value = value;
    b.innerHTML = extraClass === 'slot--time'
      ? '<b>' + main + '</b><small>' + top + '</small>'
      : '<small>' + top + '</small><b>' + main + '</b>';
    return b;
  }

  function selectIn(track, btn, key) {
    $$('.slot', track).forEach(function (s) { s.setAttribute('aria-pressed', 'false'); });
    btn.setAttribute('aria-pressed', 'true');
    picked[key] = btn.dataset.value;
  }

  var dateTrack = $('#date-track');
  var timeTrack = $('#time-track');

  if (dateTrack) {
    var today = new Date();
    for (var i = 0; i < 12; i++) {
      var d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
      var btn = makeSlot(i === 0 ? 'Today' : DAYS[d.getDay()], String(d.getDate()), isoOf(d));
      btn.setAttribute('aria-label', 'Preferred date ' + d.toDateString());
      dateTrack.appendChild(btn);
    }
    dateTrack.addEventListener('click', function (e) {
      var btn = e.target.closest('.slot');
      if (btn) selectIn(dateTrack, btn, 'date');
    });
    selectIn(dateTrack, $('.slot', dateTrack), 'date');
  }

  if (timeTrack) {
    TIMES.forEach(function (t) {
      var parts = label12(t).split(' ');
      var btn = makeSlot(parts[1], parts[0], t, 'slot--time');
      btn.setAttribute('aria-label', 'Preferred time ' + label12(t));
      timeTrack.appendChild(btn);
    });
    timeTrack.addEventListener('click', function (e) {
      var btn = e.target.closest('.slot');
      if (btn) selectIn(timeTrack, btn, 'time');
    });
    selectIn(timeTrack, $('.slot', timeTrack), 'time');
  }

  $$('.picker').forEach(function (picker) {
    var track = $('.picker__track', picker);
    var prev = $('.picker__btn--prev', picker);
    var next = $('.picker__btn--next', picker);
    if (!track) return;

    function sync() {
      var max = track.scrollWidth - track.clientWidth - 2;
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= max;
    }
    function nudge(dir) {
      track.scrollBy({ left: dir * Math.max(track.clientWidth * 0.8, 120), behavior: 'smooth' });
      setTimeout(sync, 380);
    }
    prev.addEventListener('click', function () { nudge(-1); });
    next.addEventListener('click', function () { nudge(1); });
    track.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    sync();
  });

  $$('input[name="w-location"]').forEach(function (r) {
    r.addEventListener('change', function () { picked.location = r.value; });
  });

  var widgetBook = $('#widget-book');
  if (widgetBook) {
    widgetBook.addEventListener('click', function () {
      openModal(widgetBook);
    });
  }

  /* ---------- care-journey timeline arrows ---------- */
  var tlTrack = $('#journey-track');
  if (tlTrack) {
    var tlPrev = $('.tl-prev'), tlNext = $('.tl-next');
    var tlSync = function () {
      var max = tlTrack.scrollWidth - tlTrack.clientWidth - 2;
      if (tlPrev) tlPrev.disabled = tlTrack.scrollLeft <= 2 || max <= 0;
      if (tlNext) tlNext.disabled = tlTrack.scrollLeft >= max || max <= 0;
    };
    var tlNudge = function (dir) {
      tlTrack.scrollBy({ left: dir * Math.max(tlTrack.clientWidth * 0.6, 240), behavior: 'smooth' });
      setTimeout(tlSync, 400);
    };
    if (tlPrev) tlPrev.addEventListener('click', function () { tlNudge(-1); });
    if (tlNext) tlNext.addEventListener('click', function () { tlNudge(1); });
    tlTrack.addEventListener('scroll', tlSync, { passive: true });
    window.addEventListener('resize', tlSync);
    tlSync();
  }

  /* ---------- quick-start modal ---------- */
  var modal = $('#quick-modal');
  var quickForm = $('#quick-form');
  var quickPhone = $('#quick-phone');
  var quickError = $('#quick-error');
  var lastFocus = null;

  function normalisePhone(value) {
    return String(value || '').replace(/[^0-9]/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
  }

  function openModal(trigger) {
    if (!modal) return;
    lastFocus = trigger || document.activeElement;
    modal.hidden = false;
    modal.classList.add('is-open');
    document.body.classList.add('modal-open');
    if (quickError) { quickError.textContent = ''; quickError.classList.remove('is-visible'); }
    setTimeout(function () { if (quickPhone) quickPhone.focus(); }, 60);
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.hidden = true;
    document.body.classList.remove('modal-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function sendRequest(phone) {
    var lines = [
      'HPB surgery consultation request \u2014 Advitya Healthcares',
      'Mobile: +91 ' + phone,
      'Preferred location: ' + picked.location
    ];
    if (picked.date) lines.push('Preferred date: ' + picked.date);
    if (picked.time) lines.push('Preferred time: ' + label12(picked.time));
    window.open('https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(lines.join('\n')),
      '_blank', 'noopener');
  }

  $$('[data-book]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      if (el.hasAttribute('data-loc')) {
        var value = el.getAttribute('data-loc');
        picked.location = value;
        var radio = $('input[name="w-location"][value="' + value + '"]');
        if (radio) radio.checked = true;
      }
      e.preventDefault();
      openModal(el);
    });
  });

  if (modal) {
    $$('[data-modal-close]', modal).forEach(function (btn) {
      btn.addEventListener('click', closeModal);
    });
    modal.addEventListener('mousedown', function (e) {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', function (e) {
      if (!modal.classList.contains('is-open')) return;
      if (e.key === 'Escape') { closeModal(); return; }
      if (e.key === 'Tab') {
        var focusable = $$('button, input, a[href]', modal).filter(function (n) { return !n.disabled; });
        if (!focusable.length) return;
        var first = focusable[0], last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  if (quickForm) {
    quickForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var digits = normalisePhone(quickPhone.value);
      if (!/^[6-9][0-9]{9}$/.test(digits)) {
        quickError.textContent = 'Please enter a valid 10-digit Indian mobile number.';
        quickError.classList.add('is-visible');
        quickPhone.focus();
        return;
      }
      quickError.textContent = 'Opening WhatsApp with your request \u2026';
      quickError.classList.add('is-visible', 'is-ok');
      sendRequest(digits);
      setTimeout(function () {
        quickError.classList.remove('is-ok');
        quickForm.reset();
        closeModal();
      }, 1400);
    });
  }

  /* ---------- share + read more ---------- */
  var shareBtn = $('#share-btn');
  if (shareBtn) {
    shareBtn.addEventListener('click', function () {
      var data = { title: document.title, url: location.href };
      if (navigator.share) {
        navigator.share(data).catch(function () {});
      } else if (navigator.clipboard) {
        navigator.clipboard.writeText(location.href).then(function () {
          shareBtn.setAttribute('aria-label', 'Page link copied');
        }).catch(function () {});
      }
    });
  }

  var aboutToggle = $('#about-toggle');
  var aboutMore = $('#about-more');
  if (aboutToggle && aboutMore) {
    aboutToggle.addEventListener('click', function () {
      var open = aboutToggle.getAttribute('aria-expanded') === 'true';
      aboutToggle.setAttribute('aria-expanded', String(!open));
      aboutMore.classList.toggle('is-open', !open);
      aboutToggle.childNodes[0].nodeValue = open ? 'Read More ' : 'Read Less ';
    });
  }

  /* ---------- footer year ---------- */
  var year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
