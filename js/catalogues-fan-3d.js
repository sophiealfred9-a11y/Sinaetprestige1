/* ==========================================================================
   SINA & PRESTIGE — INTERACTION ÉVENTAIL 3D DES CATALOGUES (PC + MOBILE)
   Déploiement au scroll, pivot Coverflow, tilt curseur & swipe tactile
   ========================================================================== */
(function () {
  var section = document.querySelector('.home-catalogues-fan');
  var stage = section ? section.querySelector('[data-cat-fan]') : null;
  if (!section || !stage) return;

  var books = Array.prototype.slice.call(stage.querySelectorAll('.cat-fan-book'));
  if (!books.length) return;

  var pills = Array.prototype.slice.call(section.querySelectorAll('.cat-fan-pill'));
  var bars = pills.map(function (p) { return p.querySelector('.cat-fan-pill-bar'); });
  var prevBtn = section.querySelector('.cat-fan-arrow.is-prev');
  var nextBtn = section.querySelector('.cat-fan-arrow.is-next');
  var playBtn = section.querySelector('.cat-fan-play');

  var total = books.length;
  var activeIdx = 0;
  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var AUTO_DURATION = 4600;
  var autoElapsed = 0;
  var userPaused = reducedMotion;
  var isHovered = false;
  var isFocused = false;
  var isVisible = false;
  var lastTs = performance.now();
  var rafId = null;

  var updatePositions = function () {
    for (var i = 0; i < total; i++) {
      var book = books[i];
      var diff = (i - activeIdx + total) % total;
      if (diff === total - 1 && total > 2) diff = -1;
      book.setAttribute('data-pos', String(diff));
      book.setAttribute('aria-current', diff === 0 ? 'true' : 'false');
      if (diff !== 0) {
        book.classList.remove('is-hover-tilting');
        book.style.removeProperty('--tilt-x');
        book.style.removeProperty('--tilt-y');
      }
    }

    pills.forEach(function (pill, idx) {
      var isAct = idx === activeIdx;
      pill.classList.toggle('is-active', isAct);
      pill.setAttribute('aria-pressed', isAct ? 'true' : 'false');
      if (bars[idx] && !isAct) {
        bars[idx].style.width = '0%';
      }
    });
  };

  var goTo = function (nextIndex) {
    activeIdx = ((nextIndex % total) + total) % total;
    autoElapsed = 0;
    updatePositions();
    if (bars[activeIdx]) {
      bars[activeIdx].style.width = '0%';
    }
  };

  /* ── Révélation en éventail au scroll ── */
  if (reducedMotion || typeof IntersectionObserver === 'undefined') {
    section.classList.add('is-fan-revealed');
    isVisible = true;
  } else {
    var io = new IntersectionObserver(function (entries) {
      var entry = entries[0];
      isVisible = !!(entry && entry.isIntersecting);
      if (isVisible) {
        section.classList.add('is-fan-revealed');
        startTick();
      } else {
        stopTick();
      }
    }, { threshold: 0.18 });
    io.observe(section);
  }

  /* ── Clic sur un livret latéral -> le ramène au centre ; sur le centre -> lien PDF ── */
  books.forEach(function (book, idx) {
    book.addEventListener('click', function (e) {
      if (idx !== activeIdx) {
        e.preventDefault();
        e.stopPropagation();
        goTo(idx);
        return;
      }
      if (e.target && e.target.closest('a, button')) return;
      var href = book.getAttribute('data-fan-pdf');
      if (href) {
        window.open(href, '_blank', 'noopener');
      }
    }, true);

    book.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        if (idx !== activeIdx) {
          e.preventDefault();
          goTo(idx);
        } else if (e.target === book) {
          var href = book.getAttribute('data-fan-pdf');
          if (href) {
            e.preventDefault();
            window.open(href, '_blank', 'noopener');
          }
        }
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goTo(activeIdx + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goTo(activeIdx - 1);
      }
    });

    /* Tilt 3D curseur + reflet spéculaire sur le livret central uniquement (desktop) */
    book.addEventListener('pointermove', function (e) {
      if (reducedMotion || e.pointerType === 'touch' || idx !== activeIdx) return;
      var rect = book.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var nx = (e.clientX - rect.left) / rect.width;
      var ny = (e.clientY - rect.top) / rect.height;
      var tiltY = (nx - 0.5) * 9;
      var tiltX = (0.5 - ny) * 7;
      book.classList.add('is-hover-tilting');
      book.style.setProperty('--tilt-y', tiltY.toFixed(2) + 'deg');
      book.style.setProperty('--tilt-x', tiltX.toFixed(2) + 'deg');
      book.style.setProperty('--glare-x', (nx * 100).toFixed(1) + '%');
      book.style.setProperty('--glare-y', (ny * 100).toFixed(1) + '%');
    });

    book.addEventListener('pointerleave', function () {
      book.classList.remove('is-hover-tilting');
      book.style.removeProperty('--tilt-x');
      book.style.removeProperty('--tilt-y');
    });
  });

  /* ── Contrôles pilules, flèches et Play/Pause ── */
  pills.forEach(function (pill, idx) {
    pill.addEventListener('click', function () { goTo(idx); });
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', function () { goTo(activeIdx - 1); });
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', function () { goTo(activeIdx + 1); });
  }

  var syncPlayButton = function () {
    if (!playBtn) return;
    playBtn.innerHTML = userPaused
      ? '<svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M8.4 5.5c-.65-.4-1.4.07-1.4.84v11.32c0 .77.75 1.24 1.4.84l9.2-5.66c.62-.38.62-1.3 0-1.68L8.4 5.5z"/></svg>'
      : '<svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
    playBtn.setAttribute('aria-label', userPaused ? 'Reprendre la rotation automatique' : 'Mettre en pause');
    playBtn.setAttribute('aria-pressed', userPaused ? 'true' : 'false');
  };

  if (playBtn) {
    playBtn.addEventListener('click', function () {
      userPaused = !userPaused;
      syncPlayButton();
      if (!userPaused) startTick();
    });
  }

  /* ── Pause au survol / focus / touch et Swipe tactile mobile ── */
  stage.addEventListener('pointerenter', function (e) {
    if (e.pointerType !== 'touch') isHovered = true;
  });
  stage.addEventListener('pointerleave', function () {
    isHovered = false;
  });
  section.addEventListener('focusin', function () {
    isFocused = true;
  });
  section.addEventListener('focusout', function () {
    isFocused = false;
  });

  var touchStartX = 0;
  var touchStartY = 0;
  var touchResumeTimer = null;

  stage.addEventListener('touchstart', function (e) {
    if (!e.touches || !e.touches[0]) return;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
    isHovered = true;
    if (touchResumeTimer) window.clearTimeout(touchResumeTimer);
  }, { passive: true });

  stage.addEventListener('touchend', function (e) {
    var touch = e.changedTouches && e.changedTouches[0];
    if (touch) {
      var dx = touch.clientX - touchStartX;
      var dy = touch.clientY - touchStartY;
      if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) {
        goTo(dx < 0 ? activeIdx + 1 : activeIdx - 1);
      }
    }
    touchResumeTimer = window.setTimeout(function () { isHovered = false; }, 1400);
  }, { passive: true });

  /* ── Horloge fluide de rotation auto + jauge dorée ── */
  var tick = function (now) {
    var dt = Math.min(now - lastTs, 80);
    lastTs = now;

    if (!userPaused && !isHovered && !isFocused && isVisible && !document.hidden) {
      autoElapsed += dt;
      var bar = bars[activeIdx];
      if (bar) {
        bar.style.width = Math.min(100, (autoElapsed / AUTO_DURATION) * 100).toFixed(1) + '%';
      }
      if (autoElapsed >= AUTO_DURATION) {
        goTo(activeIdx + 1);
      }
    }

    if (isVisible && !document.hidden) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  };

  function startTick() {
    if (rafId !== null || reducedMotion || !isVisible || document.hidden) return;
    lastTs = performance.now();
    rafId = window.requestAnimationFrame(tick);
  }

  function stopTick() {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stopTick();
    else startTick();
  });

  updatePositions();
  syncPlayButton();
}());
