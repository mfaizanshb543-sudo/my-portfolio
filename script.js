(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* Header state + mobile menu */
  var header = $('.site-header'), nav = $('#nav'), btn = $('#menuBtn');
  function onScroll() {
    if (header) header.classList.toggle('scrolled', window.scrollY > 30);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  function setMenu(open) {
    if (!nav || !btn) return;
    nav.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
  }
  if (btn && nav) {
    btn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
    $$('a', nav).forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setMenu(false);
    });
  }

  /* Typed text effect */
  var phrases = [
    'I build responsive websites.',
    'I write clean HTML, CSS & JavaScript.',
    'I explore AI & automation with Python.'
  ];
  var out = $('#typed'), p = 0, c = 0, del = false;
  function type() {
    if (!out) return;
    var word = phrases[p];
    if (reduce) { out.textContent = word; return; }
    out.textContent = word.slice(0, c);
    if (!del && c === word.length) {
      del = true;
      return window.setTimeout(type, 1600);
    }
    if (del && c === 0) {
      del = false;
      p = (p + 1) % phrases.length;
    }
    c += del ? -1 : 1;
    window.setTimeout(type, del ? 30 : 60);
  }
  type();

  /* Scroll reveal + skill bars */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        var bar = $('.bar i', e.target);
        if (bar) bar.style.width = bar.dataset.level + '%';
        io.unobserve(e.target);
      });
    }, { threshold: 0.15 });
    $$('.reveal').forEach(function (el, i) {
      el.style.transitionDelay = (i % 3) * 90 + 'ms';
      io.observe(el);
    });
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  /* 3D tilt */
  var scene = $('#scene'), orbit = $('.orbit');
  if (!reduce && window.matchMedia('(hover: hover)').matches) {
    if (scene && orbit) {
      scene.addEventListener('pointermove', function (e) {
        var b = scene.getBoundingClientRect();
        var x = (e.clientX - b.left) / b.width - 0.5;
        var y = (e.clientY - b.top) / b.height - 0.5;
        orbit.style.transform = 'rotateY(' + x * 22 + 'deg) rotateX(' + -y * 18 + 'deg)';
      });
      scene.addEventListener('pointerleave', function () { orbit.style.transform = ''; });
    }
    $$('.tilt').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var b = card.getBoundingClientRect();
        var x = (e.clientX - b.left) / b.width - 0.5;
        var y = (e.clientY - b.top) / b.height - 0.5;
        card.style.transform = 'rotateY(' + x * 10 + 'deg) rotateX(' + -y * 10 + 'deg) translateZ(6px)';
      });
      card.addEventListener('pointerleave', function () { card.style.transform = ''; });
    });
  }

  /* Contact form: send directly to the existing Formspree endpoint */
  var FORMSPREE_ENDPOINT = 'https://formspree.io/f/xqpakdry';
  var form = $('#form'), status = $('#status'), submitBtn = $('#submitBtn');

  if (form) {
    form.addEventListener('submit', async function (e) {
      e.preventDefault();

      var valid = true;
      $$('input, textarea', form).forEach(function (field) {
        var bad = !field.value.trim() ||
          (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim()));
        field.classList.toggle('bad', bad);
        field.setAttribute('aria-invalid', String(bad));
        if (bad) valid = false;
      });

      if (!valid) {
        if (status) status.textContent = 'Please fill in all fields with valid details.';
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending…';
      }
      if (status) status.textContent = 'Sending your message…';

      try {
        var response = await fetch(FORMSPREE_ENDPOINT, {
          method: 'POST',
          body: new FormData(form),
          headers: { 'Accept': 'application/json' }
        });

        if (response.ok) {
          form.reset();
          $$('input, textarea', form).forEach(function (field) {
            field.classList.remove('bad');
            field.setAttribute('aria-invalid', 'false');
          });
          if (status) status.textContent = 'Thank you! Your message has been sent successfully.';
        } else {
          if (status) status.textContent = 'Message could not be sent. Please try again in a moment.';
        }
      } catch (error) {
        if (status) status.textContent = 'Connection problem. Please check your internet and try again.';
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Send Message';
        }
      }
    });
  }

  var year = $('#year');
  if (year) year.textContent = new Date().getFullYear();
})();