(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.remove('no-js');

  /* Header shadow on scroll */
  var header = document.querySelector('.site-header');
  function onScroll() { header.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Mobile menu */
  var nav = document.getElementById('nav');
  var menuBtn = document.getElementById('menuBtn');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.querySelector('.sr').textContent = open ? 'Close menu' : 'Open menu';
  }
  menuBtn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
  });

  /* Active nav link */
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav ul a'));
  var sections = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  if ('IntersectionObserver' in window) {
    var navIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          links.forEach(function (a) {
            var on = a.getAttribute('href') === '#' + en.target.id;
            a.classList.toggle('active', on);
            if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
          });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { if (s) navIO.observe(s); });

    /* Reveal on scroll */
    var revIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); revIO.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('.reveal').forEach(function (el) { revIO.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  /* Service tabs (WAI-ARIA tabs pattern) */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.svc-tabs [role="tab"]'));
  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
    if (tab.scrollIntoView && window.matchMedia('(max-width:920px)').matches) {
      tab.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    }
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { selectTab(tab, false); });
    tab.addEventListener('keydown', function (e) {
      var k = e.key, next = null;
      if (k === 'ArrowDown' || k === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
      else if (k === 'ArrowUp' || k === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (k === 'Home') next = tabs[0];
      else if (k === 'End') next = tabs[tabs.length - 1];
      if (next) { e.preventDefault(); selectTab(next, true); }
    });
  });

  /* Gallery lightbox */
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lbImg');
  var lbCap = document.getElementById('lbCap');
  var lastTrigger = null;
  document.querySelectorAll('.g-item').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var img = btn.querySelector('img');
      lastTrigger = btn;
      lbImg.src = btn.dataset.full;
      lbImg.alt = img.alt;
      lbCap.textContent = btn.dataset.cap || '';
      if (typeof lb.showModal === 'function') lb.showModal();
      else window.open(btn.dataset.full, '_blank', 'noopener');
    });
  });
  function closeLb() { if (lb.open) lb.close(); }
  document.getElementById('lbClose').addEventListener('click', closeLb);
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  lb.addEventListener('close', function () { if (lastTrigger) lastTrigger.focus(); });

  /* Appointment form → pre-filled email to the clinic */
  var form = document.getElementById('book');
  var status = document.getElementById('formStatus');
  var dateInput = document.getElementById('f-date');
  var today = new Date();
  var iso = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  dateInput.min = iso;

  function setErr(id, msg) {
    var input = document.getElementById('f-' + id);
    var err = document.getElementById('e-' + id);
    input.closest('.field').classList.toggle('invalid', !!msg);
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (msg) input.setAttribute('aria-describedby', 'e-' + id); else input.removeAttribute('aria-describedby');
    err.textContent = msg || '';
    return !msg;
  }
  function validate() {
    var ok = true, first = null;
    var name = form.name.value.trim();
    var phone = form.phone.value.replace(/[\s\-()]/g, '');
    var date = form.date.value;
    if (!setErr('name', name.length < 2 ? 'Please enter your name.' : '')) { ok = false; first = first || 'f-name'; }
    var phoneOk = /^(\+?63|0)9\d{9}$/.test(phone) || /^(\+?63|0)\d{7,10}$/.test(phone);
    if (!setErr('phone', !phone ? 'Please enter a mobile number we can reach.' : (!phoneOk ? 'Please enter a valid Philippine number, e.g. 0917 123 4567.' : ''))) { ok = false; first = first || 'f-phone'; }
    if (!setErr('date', !date ? 'Please choose a preferred date.' : (date < iso ? 'Please choose today or a later date.' : ''))) { ok = false; first = first || 'f-date'; }
    if (first) document.getElementById(first).focus();
    return ok;
  }
  ['name', 'phone', 'date'].forEach(function (id) {
    var el = document.getElementById('f-' + id);
    el.addEventListener('input', function () { if (el.closest('.field').classList.contains('invalid')) validate(); });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    status.className = 'form-status';
    status.textContent = '';
    if (!validate()) {
      status.className = 'form-status bad';
      status.textContent = 'Please check the highlighted fields.';
      return;
    }
    var d = new Date(form.date.value + 'T00:00:00');
    var dateText = d.toLocaleDateString('en-PH', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    var lines = [
      'Hello Healthy Smile Dental Center – Ayala Cebu Metro,',
      '',
      'I would like to request an appointment.',
      '',
      'Name: ' + form.name.value.trim(),
      'Mobile: ' + form.phone.value.trim(),
      'Service: ' + (form.service.value || 'Consultation / not sure yet'),
      'Preferred date: ' + dateText,
      'Preferred time: ' + (form.time.value || 'Any time'),
      'HMO: ' + (form.hmo.value || 'None'),
      form.message.value.trim() ? '\nMessage: ' + form.message.value.trim() : '',
      '',
      'Thank you!'
    ];
    var body = lines.join('\n');
    var subject = 'Appointment request – ' + form.name.value.trim() + ' – ' + dateText;
    var href = 'mailto:hsdcmetroayala@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    window.location.href = href;

    status.className = 'form-status ok';
    status.innerHTML = '';
    var p1 = document.createElement('p');
    p1.style.margin = '0 0 .4rem';
    p1.innerHTML = '<strong>Your email app should open with your request filled in.</strong> Press send to deliver it to the clinic.';
    var p2 = document.createElement('p');
    p2.style.margin = '0';
    p2.innerHTML = 'Nothing opened? <a href="' + href + '">Try again</a>, call or text <a href="tel:+639175187008">0917 518 7008</a>, or <a href="https://m.me/hsdcayalacebumetro" target="_blank" rel="noopener">message us on Messenger</a>.';
    status.appendChild(p1);
    status.appendChild(p2);
  });

  var yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();
})();
