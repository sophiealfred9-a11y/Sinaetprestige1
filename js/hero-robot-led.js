(function () {
  var SLIDES = [
    {
      channel: 'MESSAGE EN DIRECT · 01 / 03',
      title: 'Former aujourd’hui pour les compétences de demain\u00A0:',
      desc: 'Masterclass découverte, ateliers pratiques et intégration concrète de l’IA dans vos métiers.',
      metricNum: '73',
      metricLabel: 'sessions 2027'
    },
    {
      channel: 'TRANSFORMATION RH · 02 / 03',
      title: 'Recruter & structurer vos équipes durablement\u00A0:',
      desc: 'Sourcing IT, IA, Data & Commerce, ingénierie GEPP et conseil opérationnel sur mesure.',
      metricNum: '100 %',
      metricLabel: 'sur mesure'
    },
    {
      channel: 'FORMATIONS QUALIOPI · 03 / 03',
      title: 'Des parcours actionnables & certifiés\u00A0:',
      desc: 'En présentiel, à distance ou en hybride, animés par nos experts de terrain.',
      metricNum: 'Inter',
      metricLabel: '& Intra-entreprise'
    }
  ];

  var robot = document.getElementById('sinabotInteractive');
  var board = document.getElementById('heroLedBoard');
  var channelEl = document.getElementById('heroLedChannel');
  var msgEl = document.getElementById('heroLedMessage');
  var titleEl = document.getElementById('heroLedTitle');
  var descEl = document.getElementById('heroLedDesc');
  var metricEl = document.getElementById('heroLedMetric');
  var metricNumEl = document.getElementById('heroLedMetricNum');
  var metricLabelEl = document.getElementById('heroLedMetricLabel');
  var dots = Array.prototype.slice.call(document.querySelectorAll('.hero-led-progress button'));
  var pupils = document.getElementById('sinabotPupils');
  var pupilsMob = document.getElementById('sinabotPupilsMobile');
  var hero = document.querySelector('.home-atelier-3d.hero-v2b');

  if (!board || !msgEl || !titleEl || !descEl) return;

  var current = 0;
  var timerId = null;

  function renderSlide(idx) {
    current = (idx + SLIDES.length) % SLIDES.length;
    var slide = SLIDES[current];

    msgEl.classList.add('is-fading');
    if (metricEl) metricEl.classList.add('is-fading');

    window.setTimeout(function () {
      if (channelEl) channelEl.textContent = slide.channel;
      titleEl.textContent = slide.title;
      descEl.firstChild.nodeValue = slide.desc;
      if (metricNumEl) metricNumEl.textContent = slide.metricNum;
      if (metricLabelEl) metricLabelEl.textContent = slide.metricLabel;

      dots.forEach(function (dot, i) {
        dot.classList.toggle('is-on', i === current);
        dot.setAttribute('aria-pressed', i === current ? 'true' : 'false');
      });

      msgEl.classList.remove('is-fading');
      if (metricEl) metricEl.classList.remove('is-fading');
    }, 120);
  }

  function startCycle() {
    if (timerId) window.clearInterval(timerId);
    timerId = window.setInterval(function () {
      renderSlide(current + 1);
    }, 5200);
  }

  function cheerRobot() {
    if (!robot) return;
    robot.classList.remove('is-bouncing', 'is-happy');
    void robot.offsetWidth;
    robot.classList.add('is-happy', 'is-bouncing');
    if (pupils && (!hero || !hero.matches(':hover'))) {
      pupils.style.transform = 'translate(12px, 3px)';
    }
    window.setTimeout(function () {
      robot.classList.remove('is-bouncing');
    }, 960);
    window.setTimeout(function () {
      robot.classList.remove('is-happy');
    }, 1250);
  }

  // Mouvement vivant du regard 3D synchronisé : regarde le visiteur (coucou) puis la carte LED
  if (hero && (pupils || pupilsMob)) {
    var syncGaze = function () {
      if (hero.matches(':hover')) return;
      var phase = (Date.now() % 7200) / 7200;
      if (pupils) {
        if (phase < 0.40) {
          pupils.style.transform = 'translate(0px, 1px)';
        } else if (phase < 0.90) {
          pupils.style.transform = 'translate(12px, 3px)';
        } else {
          pupils.style.transform = 'translate(2px, 2px)';
        }
      }
      if (pupilsMob) {
        if (phase < 0.45) {
          pupilsMob.style.transform = 'translate(0px, 2px)';
        } else {
          pupilsMob.style.transform = 'translate(0px, 10px)';
        }
      }
    };

    hero.addEventListener('mousemove', function (e) {
      var rect = robot ? robot.getBoundingClientRect() : hero.getBoundingClientRect();
      var cx = rect.left + rect.width / 2;
      var cy = rect.top + rect.height * 0.34;
      var dx = Math.max(-13, Math.min(13, (e.clientX - cx) / 22));
      var dy = Math.max(-9, Math.min(10, (e.clientY - cy) / 24));
      var tf = 'translate(' + dx.toFixed(1) + 'px, ' + dy.toFixed(1) + 'px)';
      if (pupils) pupils.style.transform = tf;
      if (pupilsMob) pupilsMob.style.transform = tf;
    });

    hero.addEventListener('mouseleave', function () {
      syncGaze();
    });

    syncGaze();
    window.setInterval(syncGaze, 650);
  }

  if (robot) {
    robot.addEventListener('click', function () {
      if (document.activeElement === robot) robot.blur();
      cheerRobot();
      renderSlide(current + 1);
      startCycle();
    });
    robot.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        cheerRobot();
        renderSlide(current + 1);
        startCycle();
      }
    });
  }

  board.addEventListener('click', function (e) {
    if (e.target && e.target.closest('.hero-led-progress button')) return;
    cheerRobot();
    renderSlide(current + 1);
    startCycle();
  });

  dots.forEach(function (dot, i) {
    dot.addEventListener('click', function (e) {
      e.stopPropagation();
      cheerRobot();
      renderSlide(i);
      startCycle();
    });
  });

  startCycle();

  /* Vitrine interactive Catalogues (Proposition 2 sans robot) */
  var CAT_ITEMS = [
    {
      title: 'Ressources humaines',
      sub: 'Conformité sociale et prévention · Recrutement, GEPP, CSE & QVCT.',
      img: 'images/cat-cover-rh.webp',
      alt: 'Catalogue Ressources humaines Sina & Prestige',
      pdf: 'pdfs/Catalogue_Sina_Prestige_RH_Final.pdf',
      cta: 'Télécharger le PDF',
      qualiopi: true
    },
    {
      title: 'Commerce, vente et relation client',
      sub: 'Prospection B2B, négociation, fidélisation & parcours de vente.',
      img: 'images/cat-cover-commerce.webp',
      alt: 'Catalogue Commerce, vente et relation client',
      pdf: 'pdfs/catalogue_thematique_commerce_vente_relation_client_sina_prestige-4.pdf',
      cta: 'Télécharger le PDF',
      qualiopi: false
    },
    {
      title: 'Intelligence artificielle & transformation numérique',
      sub: 'De la masterclass aux ateliers pratiques & formations sur mesure.',
      img: 'images/cat-cover-ia.webp',
      alt: 'Catalogue Intelligence artificielle et transformation numérique',
      pdf: 'pdfs/catalogue_thematique_projets_ia_data_ux_cloud_it_sina_prestige_style_commerce-4.pdf',
      cta: 'Consulter le PDF',
      qualiopi: false
    }
  ];

  var catBook = document.getElementById('catP2Book');
  var catCover = document.getElementById('catP2Cover');
  var catQualiopi = document.getElementById('catP2Qualiopi');
  var catTitle = document.getElementById('catP2Title');
  var catDesc = document.getElementById('catP2Desc');
  var catBookLink = document.getElementById('catP2BookLink');
  var catBookLinkTxt = document.getElementById('catP2BookLinkTxt');
  var catPrimaryLink = document.getElementById('catP2PrimaryLink');
  var catPrimaryLinkTxt = document.getElementById('catP2PrimaryLinkTxt');
  var catTabs = Array.prototype.slice.call(document.querySelectorAll('.cat-p2-tab'));

  if (catBook && catTabs.length) {
    catTabs.forEach(function (tab, idx) {
      tab.addEventListener('click', function () {
        var item = CAT_ITEMS[idx];
        if (!item) return;

        catTabs.forEach(function (t, i) {
          var active = i === idx;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
        });

        catBook.classList.add('is-switching');
        window.setTimeout(function () {
          if (catCover) {
            catCover.src = item.img;
            catCover.alt = item.alt;
          }
          if (catQualiopi) catQualiopi.hidden = !item.qualiopi;
          if (catTitle) catTitle.textContent = item.title;
          if (catDesc) catDesc.textContent = item.sub;
          if (catBookLink) catBookLink.href = item.pdf;
          if (catBookLinkTxt) catBookLinkTxt.textContent = item.cta;
          if (catPrimaryLink) catPrimaryLink.href = item.pdf;
          if (catPrimaryLinkTxt) catPrimaryLinkTxt.textContent = idx === 2 ? 'Consulter le catalogue' : 'Télécharger le catalogue';
          catBook.classList.remove('is-switching');
        }, 120);
      });
    });
  }

  /* Carrousel Mobile 3D Expertises : carte principale centrée + 2 floutées latérales + timer contour 5s + arrêt au clic/retour */
  var expWrap = document.querySelector('.home-expertises-3d .pillar-asymmetric-wrapper');
  if (expWrap) {
    var heroCard = expWrap.querySelector('.pillar-hero-card');
    var secCards = Array.prototype.slice.call(expWrap.querySelectorAll('.pillar-secondary-grid .pillar-card'));
    var expCards = heroCard ? [heroCard].concat(secCards) : secCards;
    var dotsNav = null;
    var expDots = [];
    var activeIdx = 0;
    var expTimer = null;
    var DURATION = 5000;
    var remainingMs = DURATION;
    var tickStart = 0;
    var isMobileActive = false;
    var autoStopped = false;
    var justSwiped = false;

    function ensureContours() {
      expCards.forEach(function (card) {
        var svg = card.querySelector('.sp-exp-contour-timer');
        if (!svg) {
          svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
          svg.setAttribute('class', 'sp-exp-contour-timer');
          svg.setAttribute('aria-hidden', 'true');
          var rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
          rect.setAttribute('pathLength', '100');
          svg.appendChild(rect);
          card.appendChild(svg);
        }
        var w = Math.max(240, Math.round(card.offsetWidth) + 6);
        var h = Math.max(360, Math.round(card.offsetHeight) + 6);
        svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
        var r = svg.querySelector('rect');
        r.setAttribute('x', '2');
        r.setAttribute('y', '2');
        r.setAttribute('width', String(w - 4));
        r.setAttribute('height', String(h - 4));
        r.setAttribute('rx', '22');
        r.setAttribute('ry', '22');
      });
    }

    function syncStageHeight() {
      if (!isMobileActive) {
        expWrap.style.height = '';
        return;
      }
      var maxH = 340;
      expCards.forEach(function (c) {
        var h = Math.max(c.offsetHeight || 0, c.scrollHeight || 0);
        if (h > maxH) maxH = h;
      });
      expWrap.style.height = (maxH + 26) + 'px';
      ensureContours();
    }

    function clearExpTimer() {
      if (expTimer) {
        window.clearTimeout(expTimer);
        expTimer = null;
      }
    }

    function scheduleNext(ms) {
      clearExpTimer();
      if (!isMobileActive || autoStopped) return;
      remainingMs = typeof ms === 'number' ? Math.max(120, ms) : DURATION;
      tickStart = Date.now();
      expTimer = window.setTimeout(function () {
        goToExp(activeIdx + 1, false);
      }, remainingMs);
    }

    function stopAutoScroll() {
      autoStopped = true;
      clearExpTimer();
      expWrap.classList.add('is-auto-stopped');
    }

    function goToExp(nextIdx, fromUser) {
      var n = expCards.length;
      if (!n) return;
      if (fromUser) {
        stopAutoScroll();
      }
      activeIdx = ((nextIdx % n) + n) % n;
      var prevIdx = (activeIdx - 1 + n) % n;
      var nextPosIdx = (activeIdx + 1) % n;

      expCards.forEach(function (card, i) {
        card.classList.remove('is-mob-active', 'is-mob-prev', 'is-mob-next', 'is-mob-back', 'is-contour-run');
        if (i === activeIdx) {
          card.classList.add('is-mob-active');
        } else if (i === prevIdx) {
          card.classList.add('is-mob-prev');
        } else if (i === nextPosIdx) {
          card.classList.add('is-mob-next');
        } else {
          card.classList.add('is-mob-back');
        }
      });

      if (!autoStopped) {
        void expCards[activeIdx].offsetWidth;
        expCards[activeIdx].classList.add('is-contour-run');
      }

      expDots.forEach(function (d, i) {
        d.classList.toggle('is-on', i === activeIdx);
        d.setAttribute('aria-pressed', i === activeIdx ? 'true' : 'false');
      });

      expWrap.classList.remove('is-paused');
      if (!autoStopped) scheduleNext(DURATION);
    }

    function setMobileMode(on) {
      if (on === isMobileActive) {
        if (on) syncStageHeight();
        return;
      }
      isMobileActive = on;
      if (on) {
        expWrap.classList.add('is-mob-carousel');
        if (!dotsNav) {
          dotsNav = document.createElement('div');
          dotsNav.className = 'sp-exp-mob-dots';
          dotsNav.setAttribute('aria-label', 'Navigation des expertises');
          expCards.forEach(function (_, i) {
            var b = document.createElement('button');
            b.type = 'button';
            b.setAttribute('aria-label', 'Expertise ' + (i + 1));
            b.addEventListener('click', function () { goToExp(i, true); });
            dotsNav.appendChild(b);
            expDots.push(b);
          });
          expWrap.parentNode.insertBefore(dotsNav, expWrap.nextSibling);
        }
        dotsNav.style.display = 'flex';
        syncStageHeight();
        goToExp(activeIdx, false);
      } else {
        clearExpTimer();
        expWrap.classList.remove('is-mob-carousel', 'is-paused');
        expWrap.style.height = '';
        expCards.forEach(function (card) {
          card.classList.remove('is-mob-active', 'is-mob-prev', 'is-mob-next', 'is-mob-back', 'is-contour-run');
        });
        if (dotsNav) dotsNav.style.display = 'none';
      }
    }

    // Intercept clicks on blurred side cards so tapping brings them to center instead of navigating away
    expWrap.addEventListener('click', function (e) {
      if (!isMobileActive) return;
      if (justSwiped) {
        e.preventDefault();
        e.stopPropagation();
        justSwiped = false;
        return;
      }
      var card = e.target && e.target.closest('.pillar-hero-card, .pillar-card');
      if (!card) return;
      stopAutoScroll();
      var idx = expCards.indexOf(card);
      if (idx > -1 && idx !== activeIdx) {
        e.preventDefault();
        e.stopPropagation();
        goToExp(idx, true);
      }
    }, true);

    // Tactile touch swipe + hold-to-pause
    var touchStartX = 0;
    var touchStartY = 0;
    var touchActive = false;

    expWrap.addEventListener('touchstart', function (e) {
      if (!isMobileActive || !e.touches || !e.touches[0]) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      touchActive = true;
      justSwiped = false;
      if (!autoStopped) {
        var spent = Date.now() - tickStart;
        remainingMs = Math.max(180, remainingMs - spent);
        clearExpTimer();
        expWrap.classList.add('is-paused');
      }
    }, { passive: true });

    expWrap.addEventListener('touchend', function (e) {
      if (!isMobileActive || !touchActive) return;
      touchActive = false;
      var t = e.changedTouches && e.changedTouches[0];
      if (!t) {
        expWrap.classList.remove('is-paused');
        if (!autoStopped) scheduleNext(remainingMs);
        return;
      }
      var dx = t.clientX - touchStartX;
      var dy = t.clientY - touchStartY;
      if (Math.abs(dx) > 34 && Math.abs(dx) > Math.abs(dy)) {
        justSwiped = true;
        window.setTimeout(function () { justSwiped = false; }, 320);
        if (dx < 0) goToExp(activeIdx + 1, true);
        else goToExp(activeIdx - 1, true);
      } else {
        expWrap.classList.remove('is-paused');
        if (!autoStopped) scheduleNext(remainingMs);
      }
    }, { passive: true });

    expWrap.addEventListener('touchcancel', function () {
      if (!isMobileActive) return;
      touchActive = false;
      expWrap.classList.remove('is-paused');
      if (!autoStopped) scheduleNext(remainingMs);
    }, { passive: true });

    var mqExp = window.matchMedia('(max-width: 900px)');
    setMobileMode(mqExp.matches);
    if (mqExp.addEventListener) {
      mqExp.addEventListener('change', function (e) { setMobileMode(e.matches); });
    } else if (mqExp.addListener) {
      mqExp.addListener(function (e) { setMobileMode(e.matches); });
    }
    window.addEventListener('resize', function () {
      if (isMobileActive) syncStageHeight();
    });
    window.addEventListener('load', function () {
      if (isMobileActive) syncStageHeight();
    });
    window.setTimeout(function () {
      if (isMobileActive) syncStageHeight();
    }, 350);
  }
}());
