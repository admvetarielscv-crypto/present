(function () {
  var TOTAL_STEPS = 7;

  var state = {
    step: 0,
    cards: [],
    wishesReleased: 0,
  };
  var audio = null;
  var firefliesSpawned = false;
  var musicStarted = false;

  function $(sel) { return document.querySelector(sel); }
  function $$(sel) { return document.querySelectorAll(sel); }

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }


  /* ── Ambient: starfield, cursor glow, hearts ── */

  function initStars() {
    var container = $('#stars');
    if (!container) return;
    var count = window.innerWidth < 480 ? 70 : 110;
    var frag = document.createDocumentFragment();
    for (var i = 0; i < count; i++) {
      var s = document.createElement('span');
      var sizeRoll = Math.random();
      var size = sizeRoll > 0.92 ? 3 : sizeRoll > 0.7 ? 2 : 1;
      var variantRoll = Math.random();
      var cls = 'star';
      if (variantRoll > 0.88) cls += ' star--gold';
      else if (variantRoll > 0.76) cls += ' star--pink';
      s.className = cls;
      s.style.setProperty('--x', Math.random() * 100 + '%');
      s.style.setProperty('--y', Math.random() * 100 + '%');
      s.style.setProperty('--size', size + 'px');
      s.style.setProperty('--dur', (2.5 + Math.random() * 4) + 's');
      s.style.setProperty('--delay', (-Math.random() * 6) + 's');
      s.style.setProperty('--peak', (0.4 + Math.random() * 0.55).toFixed(2));
      frag.appendChild(s);
    }
    container.appendChild(frag);
  }

  function initCursorGlow() {
    var glow = $('#cursor-glow');
    if (!glow) return;
    if (window.matchMedia && window.matchMedia('(hover: none)').matches) return;

    var lastX = 0, lastY = 0, raf = null;
    document.addEventListener('mousemove', function (e) {
      lastX = e.clientX;
      lastY = e.clientY;
      if (raf) return;
      raf = requestAnimationFrame(function () {
        glow.style.left = lastX + 'px';
        glow.style.top = lastY + 'px';
        if (!glow.classList.contains('cursor-glow--visible')) {
          glow.classList.add('cursor-glow--visible');
        }
        raf = null;
      });
    });

    document.addEventListener('mouseleave', function () {
      glow.classList.remove('cursor-glow--visible');
    });
  }

  var heartPool = ['❤️', '💕', '💖', '💗', '💝', '🌸', '✨'];
  function spawnHeart(x, y) {
    var h = document.createElement('span');
    h.className = 'float-heart';
    h.textContent = heartPool[Math.floor(Math.random() * heartPool.length)];
    h.style.left = x + 'px';
    h.style.top = y + 'px';
    h.style.setProperty('--dx1', (-12 + Math.random() * 24) + 'px');
    h.style.setProperty('--dx2', (-20 + Math.random() * 40) + 'px');
    h.style.fontSize = (1 + Math.random() * 0.7).toFixed(2) + 'rem';
    document.body.appendChild(h);
    setTimeout(function () { h.remove(); }, 2400);
  }

  function initTapHearts() {
    document.addEventListener('click', function (e) {
      var target = e.target;
      if (target.closest('button, input, .seal-card, .envelope, .cake-spark')) return;
      spawnHeart(e.clientX, e.clientY);
      if (Math.random() > 0.5) spawnHeart(e.clientX, e.clientY);
    });
  }


  /* ── Populate DOM from config ─────────── */

  function populateDOM() {
    $$('.accent-name').forEach(function (el) {
      el.textContent = CONFIG.name;
    });

    $('#intro .screen__eyebrow').textContent = CONFIG.steps.intro.eyebrow;
    $('#intro .screen__sub').textContent = CONFIG.steps.intro.sub;
    $('#intro .btn').textContent = CONFIG.steps.intro.btn;

    $('#reveal-1 .screen__eyebrow').textContent = CONFIG.steps.reveal.eyebrow;
    $('#reveal-1 .glass-card__text').textContent = CONFIG.steps.reveal.text;
    $('#reveal-1 .btn').textContent = CONFIG.steps.reveal.btn;

    renderHandwrittenName();

    $('#btn-after-cards').textContent = CONFIG.steps.bridge.btn;

    $('#almost .screen__display').textContent = CONFIG.steps.almost.text;
    $('#almost .screen__eyebrow').textContent = CONFIG.steps.almost.eyebrow;

    $('#bonus-eyebrow').textContent = CONFIG.steps.bonus.eyebrow;
    $('#bonus-title').textContent = CONFIG.steps.bonus.title;
    $('#bonus-sub').textContent = CONFIG.steps.bonus.sub;
    $('#btn-after-coupons').textContent = CONFIG.steps.bonus.btn;

    renderCoupons();
    renderLetter();

    $('#final .screen__eyebrow').textContent = CONFIG.steps.final.completed;
    $('#final .screen__display').textContent = CONFIG.steps.final.title;
    $('#final .screen__sub').textContent = CONFIG.steps.final.sub;

    var wishInput = $('#wish-input');
    var wishBtn = $('#wish-btn');
    var wishHint = $('#wish-hint');
    if (wishInput) wishInput.placeholder = CONFIG.steps.final.wishPlaceholder;
    if (wishBtn) wishBtn.textContent = '↑ ' + CONFIG.steps.final.wishBtn;
    if (wishHint) wishHint.textContent = CONFIG.steps.final.wishHint;
  }


  /* ── Handwritten name animation ───────── */

  function renderHandwrittenName() {
    var el = $('[data-anim="handwritten"] .script-name__text');
    if (!el) return;
    var text = CONFIG.name || '';
    el.textContent = '';

    if (prefersReducedMotion()) {
      el.textContent = text;
      return;
    }

    var chars = text.split('');
    chars.forEach(function (ch, i) {
      var span = document.createElement('span');
      span.className = 'letter';
      if (ch === ' ') span.classList.add('letter--space');
      span.textContent = ch === ' ' ? '\u00A0' : ch;
      span.style.animationDelay = (0.15 + i * 0.07) + 's';
      el.appendChild(span);
    });

    var path = $('[data-anim="handwritten"] .script-name__wave-path');
    if (path) path.style.animationDelay = (0.15 + chars.length * 0.07 + 0.1) + 's';

    var heart = $('[data-anim="handwritten"] .script-name__heart');
    if (heart) heart.style.animationDelay = (0.15 + chars.length * 0.07 + 0.4) + 's';
  }


  /* ── Letter typewriter effect ─────────── */

  function renderLetter() {
    var container = $('#letter .letter-content__text');
    if (!container) return;
    container.innerHTML = '';
    var paragraphs = CONFIG.steps.letter || [];
    paragraphs.forEach(function (text, i) {
      var p = document.createElement('p');
      p.dataset.idx = i;
      container.appendChild(p);
    });
  }

  function playLetterTypewriter() {
    var paragraphs = $$('#letter .letter-content__text p');
    if (!paragraphs.length) return;

    if (prefersReducedMotion()) {
      paragraphs.forEach(function (p, i) {
        p.textContent = CONFIG.steps.letter[i];
        p.classList.add('is-typed');
      });
      return;
    }

    var typingDelay = 0;
    paragraphs.forEach(function (p, i) {
      var text = CONFIG.steps.letter[i];
      setTimeout(function () {
        typeInto(p, text, 22, function () {
          p.classList.remove('is-typing');
        });
      }, typingDelay);
      typingDelay += text.length * 22 + 300;
    });
  }

  function typeInto(el, text, msPerChar, done) {
    var i = 0;
    el.classList.add('is-typing');
    el.classList.add('is-typed');
    function tick() {
      if (i <= text.length) {
        el.textContent = text.slice(0, i);
        i++;
        setTimeout(tick, msPerChar);
      } else {
        done && done();
      }
    }
    tick();
  }


  /* ── Coupons ──────────────────────────── */

  function renderCoupons() {
    var container = $('#coupons');
    if (!container) return;
    container.innerHTML = '';
    var coupons = (CONFIG.steps.bonus && CONFIG.steps.bonus.coupons) || [];
    coupons.forEach(function (c, i) {
      var card = document.createElement('article');
      card.className = 'coupon';
      card.innerHTML =
        '<div class="coupon__stub">' +
          '<span class="coupon__emoji">' + c.emoji + '</span>' +
          '<span class="coupon__num">#' + String(i + 1).padStart(2, '0') + '</span>' +
        '</div>' +
        '<div class="coupon__body">' +
          '<span class="coupon__label">Vale por</span>' +
          '<h3 class="coupon__title">' + c.title + '</h3>' +
          '<p class="coupon__text">' + c.text + '</p>' +
          '<span class="coupon__meta">' + c.meta + '</span>' +
        '</div>';
      container.appendChild(card);
    });
  }


  /* ── Navigation ───────────────────────── */

  function showStep(n) {
    state.step = n;

    $$('.screen').forEach(function (s) { s.hidden = true; });
    var target = $('[data-section="' + n + '"]');
    if (!target) return;
    target.hidden = false;

    var items = target.querySelectorAll('.reveal-item');
    for (var i = 0; i < items.length; i++) {
      (function (el, delay) {
        setTimeout(function () { el.classList.add('reveal-item--visible'); }, delay);
      })(items[i], i * 90);
    }

    window.scrollTo({ top: 0, behavior: 'auto' });

    if (n === 2) initCards();
    if (n === 4) playLetterTypewriter();
    if (n === 6 && !firefliesSpawned) {
      firefliesSpawned = true;
      setTimeout(createFireflies, 400);
    }
    if (n === 6) setTimeout(function () { $('#wish-input').focus({ preventScroll: true }); }, 900);
  }


  /* ── Cards ────────────────────────────── */

  var cardsInitialized = false;

  function initCards() {
    if (cardsInitialized) return;
    cardsInitialized = true;

    var grid = $('#cards-container');
    if (!grid) return;

    CONFIG.steps.cards.forEach(function (cfg, i) {
      var el = grid.querySelector('[data-card="' + i + '"]');
      if (!el) return;

      el.querySelector('.seal-card__stamp-num').textContent = cfg.number;
      el.querySelector('.seal-card__label').textContent = cfg.label;
      el.querySelector('.seal-card__num').textContent = cfg.title;

      if (cfg.type === 'text') {
        el.querySelector('.seal-card__text').textContent = cfg.text;
      }
      if (cfg.type === 'photo') {
        el.querySelector('.polaroid__cap').textContent = cfg.caption;
      }
    });

    updateCardProgress();
  }

  function openCard(index) {
    var el = $('[data-card="' + index + '"]');
    if (!el || el.classList.contains('seal-card--open')) return;
    if (el.classList.contains('is-breaking')) return;

    el.classList.add('is-breaking');
    setTimeout(function () {
      el.classList.add('seal-card--open');
      el.classList.remove('is-breaking');
      burstMiniConfetti(el);
    }, 450);

    if (state.cards.indexOf(index) === -1) state.cards.push(index);
    updateCardProgress();
    checkAllCardsOpened();
  }

  function updateCardProgress() {
    var countEl = $('#unlock-count');
    if (countEl) countEl.textContent = state.cards.length + '/3';

    for (var i = 0; i < 3; i++) {
      var dot = $('[data-dot="' + i + '"]');
      if (dot) {
        dot.classList.toggle('cards-progress__dot--filled', state.cards.indexOf(i) !== -1);
      }
    }
  }

  function checkAllCardsOpened() {
    if (state.cards.length >= 3) {
      var btn = $('#btn-after-cards');
      if (btn) btn.classList.remove('hidden');
    }
  }

  function burstMiniConfetti(cardEl) {
    var rect = cardEl.getBoundingClientRect();
    var originX = rect.left + rect.width / 2;
    var originY = rect.top + 30;
    var colors = ['#FFC94D', '#FF4D8D', '#9B59D0'];
    for (var i = 0; i < 14; i++) {
      var c = document.createElement('span');
      c.className = 'confetti-piece confetti-piece--star';
      c.style.position = 'fixed';
      c.style.left = originX + 'px';
      c.style.top = originY + 'px';
      c.style.background = colors[i % colors.length];
      c.style.setProperty('--size', (6 + Math.random() * 6) + 'px');
      c.style.zIndex = '40';
      c.style.transform = 'translate(-50%, -50%)';
      c.style.transition = 'transform 1.2s ease-out, opacity 1.2s ease-out';
      c.style.opacity = '1';
      document.body.appendChild(c);
      var dx = (-60 + Math.random() * 120);
      var dy = (-80 - Math.random() * 40);
      var rot = (-180 + Math.random() * 360) + 'deg';
      requestAnimationFrame(function () {
        c.style.transform = 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px)) rotate(' + rot + ')';
        c.style.opacity = '0';
      });
      setTimeout(function () { c.remove(); }, 1300);
    }
  }


  /* ── Envelope ─────────────────────────── */

  function openEnvelope() {
    var btn = $('#envelope-btn');
    if (!btn || btn.classList.contains('envelope--opened')) return;

    btn.classList.add('envelope--opened');
    setTimeout(function () { showStep(4); }, 750);
  }


  /* ── Interactive cake (blow candles) ──── */

  function initCake() {
    var cake = $('#cake-spark');
    if (!cake) return;
    var blown = false;
    cake.addEventListener('click', function (e) {
      e.stopPropagation();
      if (blown) return;
      blown = true;
      cake.classList.add('is-blown');
      var wish = cake.querySelector('.cake-spark__wish');
      if (wish) {
        wish.classList.add('is-visible');
        setTimeout(function () { wish.classList.remove('is-visible'); }, 2400);
      }
      burstMiniConfetti(cake);
      setTimeout(function () {
        cake.classList.remove('is-blown');
        blown = false;
      }, 1800);
    });
  }


  /* ── Wish lantern ─────────────────────── */

  function initWishLantern() {
    var btn = $('#wish-btn');
    var input = $('#wish-input');
    var counter = $('#wish-counter');
    if (!btn || !input) return;

    function updateCounter() {
      if (!counter) return;
      counter.textContent = state.wishesReleased + (state.wishesReleased === 1 ? ' deseo soltado' : ' deseos soltados');
    }
    updateCounter();

    function release() {
      var text = (input.value || '').trim();
      if (!text) {
        input.classList.add('shake');
        setTimeout(function () { input.classList.remove('shake'); }, 500);
        return;
      }
      launchLantern(text);
      input.value = '';
      state.wishesReleased += 1;
      updateCounter();
    }

    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      release();
    });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); release(); }
    });
  }

  function launchLantern(text) {
    var lant = document.createElement('div');
    lant.className = 'lantern';
    lant.innerHTML =
      '<div class="lantern__flame"></div>' +
      '<div class="lantern__body">' +
        '<span class="lantern__text">' + escapeHtml(text) + '</span>' +
      '</div>';
    var startX = (-60 + Math.random() * 120);
    var endX = (-100 + Math.random() * 200);
    var duration = (6 + Math.random() * 2).toFixed(2);
    lant.style.setProperty('--start-x', startX + 'px');
    lant.style.setProperty('--end-x', endX + 'px');
    lant.style.animationDuration = duration + 's';
    document.body.appendChild(lant);
    setTimeout(function () { lant.remove(); }, parseFloat(duration) * 1000 + 200);
  }

  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, function (m) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m];
    });
  }


  /* ── Background music ──────────────────── */

  function initBackgroundMusic() {
    audio = new Audio('assets/song.mp3');
    audio.volume = 0.45;
    audio.loop = true;

    var trackEl = $('#vinyl-track');
    if (trackEl && CONFIG.steps.song) {
      trackEl.textContent = CONFIG.steps.song.title + ' — ' + CONFIG.steps.song.artist;
    }
  }

  function startBackgroundMusic() {
    if (musicStarted || !audio) return;
    musicStarted = true;

    var vinyl = $('#vinyl-player');
    audio.play().then(function () {
      if (vinyl) {
        vinyl.classList.add('vinyl-player--playing', 'vinyl-player--visible');
      }
    }).catch(function () {
      if (vinyl) vinyl.classList.add('vinyl-player--visible');
    });
  }

  function toggleBackgroundMusic() {
    if (!audio) return;
    var vinyl = $('#vinyl-player');
    if (audio.paused) {
      audio.play().then(function () {
        if (vinyl) vinyl.classList.add('vinyl-player--playing');
      }).catch(function () {});
    } else {
      audio.pause();
      if (vinyl) vinyl.classList.remove('vinyl-player--playing');
    }
  }


  /* ── Confetti (initial ambience) ──────── */

  function createConfetti() {
    var container = $('#confetti');
    if (!container) return;

    var colors = ['#FFC94D', '#FF4D8D', '#9B59D0', '#F05B8E', '#FFD98A'];
    var frag = document.createDocumentFragment();
    var count = 35;

    for (var i = 0; i < count; i++) {
      var isStar = Math.random() > 0.6;
      var el = document.createElement('span');
      el.className = 'confetti-piece confetti-piece--' + (isStar ? 'star' : 'square');
      el.style.left = (Math.random() * 100) + '%';
      el.style.setProperty('--delay', (Math.random() * 5) + 's');
      el.style.setProperty('--dur', (5 + Math.random() * 7) + 's');
      el.style.setProperty('--size',
        (isStar ? (8 + Math.random() * 8) : (5 + Math.random() * 6)) + 'px');
      el.style.setProperty('--sway', (-35 + Math.random() * 70) + 'px');
      el.style.setProperty('--mid', (Math.random() * 360) + 'deg');
      el.style.setProperty('--mid2', (Math.random() * 360) + 'deg');
      el.style.setProperty('--end', (180 + Math.random() * 360) + 'deg');

      var color = colors[Math.floor(Math.random() * colors.length)];
      el.style.background = color;

      frag.appendChild(el);
    }

    container.appendChild(frag);
  }


  /* ── Fireflies ────────────────────────── */

  function createFireflies() {
    var container = $('#fireflies');
    if (!container) return;

    var frag = document.createDocumentFragment();
    var count = 36;

    for (var i = 0; i < count; i++) {
      var el = document.createElement('span');
      el.className = 'firefly';
      el.style.left = (Math.random() * 94 + 3) + '%';
      el.style.setProperty('--delay', (Math.random() * 4) + 's');
      el.style.setProperty('--duration', (3 + Math.random() * 6) + 's');
      el.style.setProperty('--size', (2 + Math.random() * 4) + 'px');
      el.style.setProperty('--drift', (-22 + Math.random() * 44) + 'px');
      frag.appendChild(el);
    }

    container.appendChild(frag);
  }


  /* ── Event delegation ─────────────────── */

  function handleClick(e) {
    var nextBtn = e.target.closest('[data-action="next"]');
    if (nextBtn) {
      e.preventDefault();
      var section = nextBtn.closest('.screen');
      if (!section) return;
      var step = parseInt(section.getAttribute('data-section'), 10);
      if (!isNaN(step) && step < TOTAL_STEPS - 1) {
        if (step === 0) startBackgroundMusic();
        showStep(step + 1);
      }
      return;
    }

    var card = e.target.closest('.seal-card');
    if (card && !card.classList.contains('seal-card--open')) {
      var idx = parseInt(card.getAttribute('data-card'), 10);
      if (!isNaN(idx)) openCard(idx);
      return;
    }

    if (e.target.closest('#vinyl-player')) {
      toggleBackgroundMusic();
      return;
    }

    if (e.target.closest('#envelope-btn')) {
      openEnvelope();
      return;
    }
  }


  /* ── Bootstrap ────────────────────────── */

  document.addEventListener('DOMContentLoaded', function () {
    initStars();
    initCursorGlow();
    initTapHearts();
    populateDOM();
    initBackgroundMusic();
    createConfetti();
    initCake();
    initWishLantern();

    $('#stage').addEventListener('click', handleClick);

    showStep(0);
  });
})();