/* The Corner progressive-enhancement layer. No dependencies, no build step.
   Every page stays fully readable and navigable with JavaScript disabled. */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Mobile nav ---------------------------------------------------------- */
  var toggle = document.querySelector('.nav-toggle');
  var links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    links.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        links.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* Shadow on the sticky nav once scrolled ------------------------------- */
  var nav = document.querySelector('.nav');
  if (nav) {
    var onScroll = function () { nav.classList.toggle('is-stuck', window.scrollY > 8); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* Reveal on scroll ----------------------------------------------------- */
  var revealables = document.querySelectorAll('.reveal');
  if (revealables.length) {
    if (!('IntersectionObserver' in window) || reduceMotion) {
      revealables.forEach(function (el) { el.classList.add('is-visible'); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      revealables.forEach(function (el) { io.observe(el); });
    }
  }

  /* Animate rating bars into place --------------------------------------- */
  var bars = [].slice.call(document.querySelectorAll('.bar-fill[data-value]'));
  if (bars.length) {
    var fill = function (bar) { bar.style.width = bar.getAttribute('data-value') + '%'; };
    if (!('IntersectionObserver' in window)) {
      bars.forEach(fill);
    } else {
      var barObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          barObserver.unobserve(entry.target);
          [].forEach.call(entry.target.querySelectorAll('.bar-fill[data-value]'), fill);
        });
      }, { threshold: 0.25 });
      // Observe the row, not the fill: the fill starts at zero width, and a
      // zero-area target never reaches a non-zero intersection threshold.
      bars.forEach(function (bar) {
        var row = bar.closest('.bar-row');
        if (row) { barObserver.observe(row); } else { fill(bar); }
      });
    }
  }

  /* Highlight today's row in any hours list ------------------------------ */
  // data-days holds the weekday indices (0 = Sunday) that a row covers.
  var today = new Date().getDay();
  document.querySelectorAll('.hours-list li[data-days]').forEach(function (li) {
    var days = li.getAttribute('data-days').split(',').map(Number);
    if (days.indexOf(today) !== -1) li.classList.add('is-today');
  });

  /* Open / closed indicator --------------------------------------------- */
  // Serving hours, indexed by getDay(). null means closed that day.
  var HOURS = [
    { open: 8 * 60, close: 16 * 60 }, // Sun
    null,                             // Mon: closed
    { open: 8 * 60, close: 16 * 60 }, // Tue
    { open: 8 * 60, close: 16 * 60 }, // Wed
    { open: 8 * 60, close: 16 * 60 }, // Thu
    { open: 8 * 60, close: 16 * 60 }, // Fri
    { open: 8 * 60, close: 16 * 60 }  // Sat
  ];
  var statusEls = document.querySelectorAll('[data-open-status]');
  if (statusEls.length) {
    var now = new Date();
    var minutes = now.getHours() * 60 + now.getMinutes();
    var band = HOURS[today];
    var isOpen = !!band && minutes >= band.open && minutes < band.close;
    statusEls.forEach(function (el) {
      el.textContent = isOpen ? 'Open now' : 'Closed right now';
      el.classList.add(isOpen ? 'is-open-now' : 'is-closed-now');
    });
  }

  /* Menu tabs: show one section at a time -------------------------------- */
  var tabButtons = document.querySelectorAll('[data-menu-tab]');
  var menuPanels = document.querySelectorAll('.menu-section[role="tabpanel"]');
  if (tabButtons.length && menuPanels.length) {
    var showMenuTab = function (id, pushHash) {
      var found = false;
      menuPanels.forEach(function (panel) {
        var on = panel.id === id;
        panel.classList.toggle('is-active', on);
        if (on) {
          panel.removeAttribute('hidden');
          found = true;
        } else {
          panel.setAttribute('hidden', '');
        }
      });
      if (!found) return;
      tabButtons.forEach(function (btn) {
        var on = btn.getAttribute('data-menu-tab') === id;
        btn.setAttribute('aria-selected', on ? 'true' : 'false');
        btn.classList.toggle('is-active', on);
        if (on && btn.parentElement) {
          btn.parentElement.scrollTo({
            left: btn.offsetLeft - 20,
            behavior: reduceMotion ? 'auto' : 'smooth'
          });
        }
      });
      if (pushHash && history.replaceState) {
        history.replaceState(null, '', '#' + id);
      }
    };

    tabButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        showMenuTab(btn.getAttribute('data-menu-tab'), true);
        var nav = document.getElementById('menu-tabs');
        if (nav) {
          var top = nav.getBoundingClientRect().top + window.scrollY - 8;
          if (window.scrollY > top + 40) {
            window.scrollTo({ top: top, behavior: reduceMotion ? 'auto' : 'smooth' });
          }
        }
      });
    });

    // Deep links: #breakfast, #sodas -> juice, #soup -> snacks
    var alias = { sodas: 'juice', soup: 'snacks' };
    var hash = (location.hash || '').replace(/^#/, '');
    if (hash) showMenuTab(alias[hash] || hash, false);
  }
})();
