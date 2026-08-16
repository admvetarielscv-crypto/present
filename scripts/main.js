(function () {
  var TOTAL_STEPS = 6;

  var state = {
    step: 0,
    cards: [],
  };
  var audio = null;
  var firefliesSpawned = false;
  var musicStarted = false;

  function $(sel) { return document.querySelector(sel); }
  function $$(sel) { return document.querySelectorAll(sel); }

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

    $('#btn-after-cards').textContent = CONFIG.steps.bridge.btn;

    $('#almost .screen__display').textContent = CONFIG.steps.almost.text;
    $('#almost .screen__eyebrow').textContent = CONFIG.steps.almost.eyebrow;

    var letterText = $('#letter .letter-content__text');
    CONFIG.steps.letter.forEach(function (paragraph) {
      var p = document.createElement('p');
      p.textContent = paragraph;
      p.classList.add('reveal-item');
      letterText.appendChild(p);
    });

    $('#final .screen__eyebrow').textContent = CONFIG.steps.final.completed;
    $('#final .screen__display').textContent = CONFIG.steps.final.title;
    $('#final .screen__sub').textContent = CONFIG.steps.final.sub;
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
      })(items[i], i * 100);
    }

    window.scrollTo({ top: 0, behavior: 'auto' });

    if (n === 2) initCards();
    if (n === 5 && !firefliesSpawned) {
      firefliesSpawned = true;
      setTimeout(createFireflies, 400);
    }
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

      el.querySelector('.seal-card__stamp').textContent = cfg.number;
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

    el.classList.add('seal-card--open');

    if (!state.cards.includes(index)) {
      state.cards.push(index);
    }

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

  /* ── Envelope ─────────────────────────── */

  function openEnvelope() {
    var btn = $('#envelope-btn');
    if (!btn || btn.classList.contains('envelope--opened')) return;

    btn.classList.add('envelope--opened');
    setTimeout(function () { showStep(4); }, 750);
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

  /* ── Confetti ─────────────────────────── */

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
      if (!isStar) {
        el.style.background = color;
      } else {
        el.style.background = color;
      }

      frag.appendChild(el);
    }

    container.appendChild(frag);
  }

  /* ── Fireflies ────────────────────────── */

  function createFireflies() {
    var container = $('#fireflies');
    if (!container) return;

    var frag = document.createDocumentFragment();
    var count = 32;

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
    populateDOM();
    initBackgroundMusic();
    createConfetti();

    $('#stage').addEventListener('click', handleClick);

    showStep(0);
  });
})();
