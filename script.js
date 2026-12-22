/* Fred Aziamale Kwasi — Portfolio
   Plain JavaScript. Everything here is an improvement on top of working HTML. */

(function () {
  'use strict';

  var root = document.documentElement;

  /* Mobile navigation ----------------------------------------------------
     .nav-ready is added only when this script runs. If JavaScript is off,
     the HTML and CSS still show the links. */
  root.classList.add('nav-ready');

  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  var navLinks = nav ? Array.prototype.slice.call(nav.querySelectorAll('a')) : [];

  function setMenu(open) {
    if (!toggle || !nav) return;

    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');

    var label = toggle.querySelector('.nav-toggle-label');
    if (label) label.textContent = open ? 'Close' : 'Menu';
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function (event) {
      event.stopPropagation();
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });

    navLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        setMenu(false);
      });
    });

    document.addEventListener('click', function (event) {
      if (
        toggle.getAttribute('aria-expanded') === 'true' &&
        !nav.contains(event.target) &&
        !toggle.contains(event.target)
      ) {
        setMenu(false);
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        toggle.focus();
      }
    });

    var desktop = window.matchMedia('(min-width: 820px)');
    var closeOnDesktop = function (event) {
      if (event.matches) setMenu(false);
    };

    if (typeof desktop.addEventListener === 'function') {
      desktop.addEventListener('change', closeOnDesktop);
    } else if (typeof desktop.addListener === 'function') {
      desktop.addListener(closeOnDesktop);
    }
  }

  /* Header border on scroll --------------------------------------------- */
  var header = document.getElementById('site-header');
  var scrollTicking = false;

  function updateHeader() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
    scrollTicking = false;
  }

  if (header) {
    window.addEventListener(
      'scroll',
      function () {
        if (!scrollTicking) {
          scrollTicking = true;
          window.requestAnimationFrame(updateHeader);
        }
      },
      { passive: true }
    );
    updateHeader();
  }

  /* Highlight the current section in the navigation ---------------------- */
  var sections = Array.prototype.slice.call(document.querySelectorAll('main section[id]'));

  if (navLinks.length && sections.length && 'IntersectionObserver' in window) {
    var visibleSections = [];

    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          var index = visibleSections.indexOf(entry.target.id);

          if (entry.isIntersecting && index === -1) {
            visibleSections.push(entry.target.id);
          } else if (!entry.isIntersecting && index !== -1) {
            visibleSections.splice(index, 1);
          }
        });

        var activeId = null;
        sections.forEach(function (section) {
          if (!activeId && visibleSections.indexOf(section.id) !== -1) {
            activeId = section.id;
          }
        });

        navLinks.forEach(function (link) {
          if (activeId && link.getAttribute('href') === '#' + activeId) {
            link.setAttribute('aria-current', 'location');
          } else {
            link.removeAttribute('aria-current');
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );

    sections.forEach(function (section) {
      spy.observe(section);
    });
  }

  /* Reveal sections as they enter the viewport --------------------------- */
  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reveals.length && !reduceMotion && 'IntersectionObserver' in window) {
    root.classList.add('reveal-ready');

    var revealer = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );

    reveals.forEach(function (item) {
      revealer.observe(item);
    });
  }

  /* Toast ---------------------------------------------------------------- */
  var toast = document.getElementById('toast');
  var toastTimer;

  function showToast(message) {
    if (!toast) return;

    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add('is-visible');

    toastTimer = window.setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 3600);
  }

  /* Copy email button ---------------------------------------------------- */
  function legacyCopy(text) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-9999px';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();

    var copied = false;
    try {
      copied = document.execCommand('copy');
    } catch (error) {
      copied = false;
    }

    area.remove();
    return copied;
  }

  var copyButtons = Array.prototype.slice.call(document.querySelectorAll('[data-copy-email]'));

  copyButtons.forEach(function (button) {
    var resetTimer;

    button.addEventListener('click', function () {
      var email = button.getAttribute('data-copy-email');
      var label = button.querySelector('[data-copy-label]');
      if (!email) return;

      function finish(copied) {
        if (copied) {
          if (label) label.textContent = 'Copied';
          window.clearTimeout(resetTimer);
          resetTimer = window.setTimeout(function () {
            if (label) label.textContent = 'Copy email';
          }, 2400);
          showToast('Email address copied.');
        } else {
          showToast('Could not copy the address. Please select it and copy it.');
        }
      }

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(email).then(
          function () {
            finish(true);
          },
          function () {
            finish(legacyCopy(email));
          }
        );
      } else {
        finish(legacyCopy(email));
      }
    });
  });

  /* Footer year ---------------------------------------------------------- */
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
