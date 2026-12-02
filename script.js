(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* Header state + mobile menu */
  var header = $('.site-header'), nav = $('#nav'), btn = $('#menuBtn');
  function onScroll() { header.classList.toggle('scrolled', window.scrollY > 30); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  function setMenu(open) { nav.classList.toggle('open', open); btn.setAttribute('aria-expanded', open); }
  btn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  /* Typed text effect */
  var phrases = ['I build responsive websites.', 'I write clean HTML, CSS & JavaScript.', 'I explore AI & automation with Python.'];
  var out = $('#typed'), p = 0, c = 0, del = false;
  function type() {
    var word = phrases[p];
    if (reduce) { out.textContent = word; return; }
    out.textContent = word.slice(0, c);
    if (!del && c === word.length) { del = true; return setTimeout(type, 1600); }
    if (del && c === 0) { del = false; p = (p + 1) % phrases.length; }
    c += del ? -1 : 1;
    setTimeout(type, del ? 30 : 60);
  }
  type();

  /* Scroll reveal + skill bars */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      var bar = $('.bar i', e.target);
      if (bar) bar.style.width = bar.dataset.level + '%';
      io.unobserve(e.target);
    });
  }, { threshold: 0.15 });
  $$('.reveal').forEach(function (el, i) { el.style.transitionDelay = (i % 3) * 90 + 'ms'; io.observe(el); });

  /* 3D tilt: hero scene and project cards */
  var scene = $('#scene'), orbit = $('.orbit');
  if (!reduce && window.matchMedia('(hover: hover)').matches) {
    scene.addEventListener('pointermove', function (e) {
      var b = scene.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5;
      orbit.style.transform = 'rotateY(' + x * 22 + 'deg) rotateX(' + -y * 18 + 'deg)';
    });
    scene.addEventListener('pointerleave', function () { orbit.style.transform = ''; });
    $$('.tilt').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var b = card.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5;
        card.style.transform = 'rotateY(' + x * 10 + 'deg) rotateX(' + -y * 10 + 'deg) translateZ(6px)';
      });
      card.addEventListener('pointerleave', function () { card.style.transform = ''; });
    });
  }

  
  /* Contact form: Formspree email system */
  var form = $('#form');
  var status = $('#status');
  var submitBtn = $('button[type="submit"]', form);

  var FORMSPREE_URL = 'https://formspree.io/f/xqpakdry';

  form.addEventListener('submit', async function (e) {
    e.preventDefault();

    var ok = true;

    $$('input, textarea', form).forEach(function (f) {
      var bad = !f.value.trim() ||
        (f.type === 'email' &&
        !/^\S+@\S+\.\S+$/.test(f.value));

      f.classList.toggle('bad', bad);
      f.setAttribute('aria-invalid', bad);

      if (bad) ok = false;
    });

    if (!ok) {
      status.textContent = 'Please enter valid details.';
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';
    status.textContent = 'Sending your message...';

    try {
      var response = await fetch(FORMSPREE_URL, {
        method: 'POST',
        body: new FormData(form),
        headers: {
          'Accept': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Message could not be sent.');
      }

      status.textContent =
        'Message sent successfully! Thank you.';

      form.reset();

      $$('input, textarea', form).forEach(function (f) {
        f.classList.remove('bad');
        f.removeAttribute('aria-invalid');
      });

    } catch (error) {
      status.textContent =
        'Sorry! Something went wrong. Please try again.';
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send Message';
    }
  });


  $('#year').textContent = new Date().getFullYear();
})();
