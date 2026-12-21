/* =====================================================================
   International Energy Consulting — скрипти сайту
   Тексти тут не зберігаються: усі тексти — в index.html.
   ===================================================================== */

(function () {
  'use strict';

  var body = document.body;
  var header = document.getElementById('header');
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');


  /* --- 1. Шапка: стає білою після прокрутки ------------------------- */
  function updateHeader() {
    header.classList.toggle('is-scrolled', window.scrollY > 40);
  }
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });


  /* --- 2. Мобільне меню --------------------------------------------- */
  function setMenu(open) {
    body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Закрити меню' : 'Відкрити меню');
  }

  burger.addEventListener('click', function () {
    setMenu(!body.classList.contains('menu-open'));
  });

  // Закрити меню після вибору пункту
  nav.addEventListener('click', function (event) {
    if (event.target.closest('a')) setMenu(false);
  });

  // Закрити меню клавішею Esc
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && body.classList.contains('menu-open')) {
      setMenu(false);
      burger.focus();
    }
  });

  // Якщо екран став широким — меню закривається само
  window.matchMedia('(min-width: 1100px)').addEventListener('change', function (mq) {
    if (mq.matches) setMenu(false);
  });


  /* --- 3. Підсвічування пункту меню поточного блоку ------------------ */
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav__link'));
  var sections = links
    .map(function (link) { return document.querySelector(link.getAttribute('href')); })
    .filter(Boolean);

  // Активний — останній блок, верх якого вже піднявся вище середини екрана
  function updateActiveLink() {
    var line = window.innerHeight * 0.45;
    var current = null;
    sections.forEach(function (section) {
      if (section.getBoundingClientRect().top <= line) current = section;
    });
    // Наприкінці сторінки — останній блок
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
      current = sections[sections.length - 1];
    }
    links.forEach(function (link) {
      link.classList.toggle('is-active', !!current && link.getAttribute('href') === '#' + current.id);
    });
  }

  if (sections.length) {
    updateActiveLink();
    window.addEventListener('scroll', updateActiveLink, { passive: true });
  }


  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --- 4. Слайдер «Напрями діяльності» ------------------------------ */
  document.querySelectorAll('[data-slider]').forEach(function (slider) {
    var section = slider.closest('section');
    var track = slider.querySelector('.slider__track');
    var slides = Array.prototype.slice.call(track.querySelectorAll('.slide'));
    var navButtons = Array.prototype.slice.call(slider.querySelectorAll('[data-slide-to]'));
    var dots = Array.prototype.slice.call(slider.querySelectorAll('.slider__dots span'));
    var prev = section.querySelector('[data-slide-prev]');
    var next = section.querySelector('[data-slide-next]');
    var current = 0;

    function goTo(index) {
      index = Math.max(0, Math.min(slides.length - 1, index));
      track.scrollTo({ left: slides[index].offsetLeft - slides[0].offsetLeft, behavior: reduceMotion ? 'auto' : 'smooth' });
    }

    // Який слайд зараз видно — за положенням прокрутки
    function update() {
      var start = slides[0].offsetLeft;
      var index = 0;
      slides.forEach(function (slide, i) {
        if (Math.abs(slide.offsetLeft - start - track.scrollLeft) <
            Math.abs(slides[index].offsetLeft - start - track.scrollLeft)) index = i;
      });
      current = index;
      navButtons.forEach(function (btn, i) {
        btn.classList.toggle('is-active', i === index);
        if (i === index) btn.setAttribute('aria-current', 'true');
        else btn.removeAttribute('aria-current');
      });
      dots.forEach(function (dot, i) { dot.classList.toggle('is-active', i === index); });
      if (prev) prev.disabled = index === 0;
      if (next) next.disabled = index === slides.length - 1;
    }

    var ticking = false;
    track.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { update(); ticking = false; });
    }, { passive: true });

    navButtons.forEach(function (btn) {
      btn.addEventListener('click', function () { goTo(+btn.getAttribute('data-slide-to')); });
    });
    if (prev) prev.addEventListener('click', function () { goTo(current - 1); });
    if (next) next.addEventListener('click', function () { goTo(current + 1); });

    // Стрілки клавіатури, коли слайдер у фокусі
    track.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowRight') { event.preventDefault(); goTo(current + 1); }
      if (event.key === 'ArrowLeft') { event.preventDefault(); goTo(current - 1); }
    });

    // Посилання з data-slide-link (у футері) відкривають потрібний слайд
    document.querySelectorAll('[data-slide-link]').forEach(function (link) {
      link.addEventListener('click', function () { goTo(+link.getAttribute('data-slide-link')); });
    });

    window.addEventListener('resize', function () { goTo(current); });
    update();
  });


  /* --- 5. Поява блоків і лічильники при прокрутці -------------------- */
  var revealItems = document.querySelectorAll('.reveal');
  var counters = document.querySelectorAll('[data-count]');

  function runCounter(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var start = null;
    var duration = 1600;
    function step(time) {
      if (!start) start = time;
      var progress = Math.min((time - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(target * eased);
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    revealItems.forEach(function (el) { revealObserver.observe(el); });

    var counterObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        runCounter(entry.target);
        counterObserver.unobserve(entry.target);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { counterObserver.observe(el); });
  }


  /* --- 6. Карта: Google Maps вантажиться лише після натискання ------ */
  document.querySelectorAll('.map').forEach(function (map) {
    var button = map.querySelector('[data-map-load]');
    if (!button) return;
    button.addEventListener('click', function () {
      var iframe = document.createElement('iframe');
      iframe.src = map.getAttribute('data-map-src');
      iframe.title = 'Карта: як нас знайти';
      iframe.loading = 'lazy';
      iframe.referrerPolicy = 'no-referrer-when-downgrade';
      iframe.allowFullscreen = true;
      map.appendChild(iframe);
      map.classList.add('is-loaded');
    });
  });
})();
