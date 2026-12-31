/* Flashcards with spaced repetition for issue 50.
   Scheduling state lives under its own localStorage key so progress,
   notes and theme preferences stay untouched. */
(function () {
  'use strict';

  var STORAGE_KEY = 'btechFlashcardsV1';
  var DAY_MS = 24 * 60 * 60 * 1000;

  var STARTER_DECK = [
    ['Programming', 'What does a pointer store in C?', 'A pointer stores the memory address of another variable.'],
    ['Programming', 'Which loop checks its condition after the body runs once?', 'The do while loop, because the test sits at the end.'],
    ['Programming', 'What is the time complexity of binary search on a sorted array?', 'Logarithmic time, written as O(log n), since the range halves each step.'],
    ['Programming', 'Why does array indexing start at zero in C?', 'The index is an offset from the base address, so the first element sits at offset zero.'],
    ['Mathematics', 'What is the derivative of sin x with respect to x?', 'cos x.'],
    ['Mathematics', 'When is a square matrix singular?', 'When its determinant equals zero, so no inverse exists.'],
    ['Mathematics', 'State the rank nullity theorem in one line.', 'Rank plus nullity equals the number of columns of the matrix.'],
    ['Physics', 'What does the area under a velocity time graph represent?', 'Displacement over that interval.'],
    ['Physics', 'Why do interference fringes fade when the source is not coherent?', 'The phase relation keeps changing, so bright and dark regions wash out.'],
    ['Chemistry', 'What decides whether a reaction is spontaneous at constant temperature and pressure?', 'A negative Gibbs free energy change.'],
    ['Chemistry', 'Why does hard water waste soap?', 'Calcium and magnesium ions form insoluble scum with soap before lather can form.'],
    ['Electrical', 'State Kirchhoff current law.', 'The algebraic sum of currents meeting at a junction equals zero.'],
    ['Electrical', 'What does a capacitor block in steady state?', 'Direct current, while it can still pass alternating current.'],
    ['Electronics', 'What is the main job of a rectifier?', 'It converts alternating current into pulsating direct current.'],
    ['English', 'What makes a topic sentence useful?', 'It states the main idea of the paragraph and sets up everything that follows.'],
    ['Workshop', 'Why is a centre punch used before drilling?', 'It marks the exact spot and stops the drill bit from wandering.'],
    ['Graphics', 'What does an isometric view preserve?', 'Equal foreshortening along all three principal axes.'],
    ['Environment', 'Name one practical way a campus can cut water waste.', 'Fixing leaks promptly and reusing treated wastewater for gardening both help.']
  ];

  function todayKey(now) {
    var d = now ? new Date(now) : new Date();
    var month = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + month + '-' + day;
  }

  function addDays(dateKey, days) {
    var parts = dateKey.split('-').map(Number);
    var d = new Date(parts[0], parts[1] - 1, parts[2] + days);
    return todayKey(d);
  }

  function seedDeck(now) {
    var today = todayKey(now);
    return STARTER_DECK.map(function (entry, index) {
      return {
        id: 'starter-' + index,
        subject: entry[0],
        front: entry[1],
        back: entry[2],
        interval: 0,
        ease: 2.5,
        repetitions: 0,
        lapses: 0,
        due: today
      };
    });
  }

  function isDue(card, now) {
    return card.due <= todayKey(now);
  }

  function dueTodayCount(cards, now) {
    return cards.filter(function (card) { return isDue(card, now); }).length;
  }

  /* A small SM 2 style scheduler. Again brings the card back today,
     Hard grows the gap slowly, Good follows the ease factor and
     Easy earns a longer gap for confident recall. */
  function gradeCard(card, grade, now) {
    var next = Object.assign({}, card);
    var today = todayKey(now);
    if (grade === 'again') {
      next.repetitions = 0;
      next.lapses = (next.lapses || 0) + 1;
      next.interval = 0;
      next.ease = Math.max(1.3, next.ease - 0.2);
      next.due = today;
      return next;
    }
    next.repetitions += 1;
    if (grade === 'hard') {
      next.ease = Math.max(1.3, next.ease - 0.15);
      next.interval = Math.max(1, Math.round((next.interval || 1) * 1.2));
    } else if (grade === 'easy') {
      next.ease = Math.min(2.8, next.ease + 0.15);
      next.interval = next.repetitions === 1 ? 4 : Math.round(next.interval * next.ease * 1.3);
    } else {
      next.interval = next.repetitions === 1 ? 1 : next.repetitions === 2 ? 6 : Math.round(next.interval * next.ease);
    }
    next.due = addDays(today, next.interval);
    return next;
  }

  function loadCards(storage, now) {
    try {
      var raw = storage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) return parsed;
      }
    } catch (err) { /* fall through to a fresh deck */ }
    var seeded = seedDeck(now);
    saveCards(storage, seeded);
    return seeded;
  }

  function saveCards(storage, cards) {
    try { storage.setItem(STORAGE_KEY, JSON.stringify(cards)); } catch (err) { /* storage may be unavailable */ }
  }

  var api = {
    STORAGE_KEY: STORAGE_KEY,
    seedDeck: seedDeck,
    gradeCard: gradeCard,
    dueTodayCount: dueTodayCount,
    todayKey: todayKey,
    addDays: addDays
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;
  window.BtechFlashcards = api;

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function init() {
    var root = document.getElementById('flashcards-root');
    if (!root) return;
    var storage = window.localStorage;
    var cards = loadCards(storage);
    var subject = 'All subjects';
    var flipped = window.location.hash === '#flashcards-demo';
    var reviewed = 0; var sessionAgain = {};

    root.innerHTML =
      '<div class="fc-head">' +
        '<div><h2>Flashcards</h2><p>Recall first, flip the card, then grade yourself honestly. Cards you know well come back later.</p></div>' +
        '<div class="fc-counter" aria-live="polite"><strong id="fc-due-count">0</strong><span>Due today</span></div>' +
      '</div>' +
      '<div class="fc-tools">' +
        '<label>Subject <select id="fc-subject" aria-label="Filter flashcards by subject"></select></label>' +
        '<span id="fc-progress" class="fc-progress"></span>' +
        '<button type="button" id="fc-reset" class="fc-ghost">Reset deck</button>' +
      '</div>' +
      '<div id="fc-stage"></div>' +
      '<form id="fc-add" class="fc-add">' +
        '<h3>Add your own card</h3>' +
        '<label>Subject<input name="subject" required maxlength="40" placeholder="Programming"></label>' +
        '<label>Question<input name="front" required maxlength="240" placeholder="What should you recall?"></label>' +
        '<label>Answer<input name="back" required maxlength="400" placeholder="Keep it short and clear"></label>' +
        '<button type="submit" class="fc-primary">Add card</button>' +
      '</form>';

    var stage = root.querySelector('#fc-stage');
    var select = root.querySelector('#fc-subject');
    var counter = root.querySelector('#fc-due-count');
    var progress = root.querySelector('#fc-progress');

    function subjects() {
      var seen = {};
      cards.forEach(function (card) { seen[card.subject] = true; });
      return ['All subjects'].concat(Object.keys(seen).sort());
    }

    function queue() {
      return cards
        .filter(function (card) { return subject === 'All subjects' || card.subject === subject; })
        .filter(function (card) { return isDue(card) && !sessionAgain[card.id]; })
        .sort(function (a, b) { return a.due < b.due ? -1 : (a.due > b.due ? 1 : 0); });
    }

    function renderSubjects() {
      select.innerHTML = subjects().map(function (name) {
        return '<option' + (name === subject ? ' selected' : '') + '>' + escapeHtml(name) + '</option>';
      }).join('');
    }

    function render() {
      renderSubjects();
      counter.textContent = dueTodayCount(cards);
      progress.textContent = reviewed ? reviewed + ' reviewed this session' : '';
      var due = queue();
      if (!due.length) {
        stage.innerHTML = '<div class="fc-card fc-empty"><p class="fc-subject">All caught up</p>' +
          '<p class="fc-front">Nothing is due in this subject right now.</p>' +
          '<p class="fc-back">Come back tomorrow, or add a card of your own below.</p></div>';
        return;
      }
      var card = due[0];
      stage.innerHTML =
        '<div class="fc-card">' +
          '<p class="fc-subject">' + escapeHtml(card.subject) + ' · ' + due.length + ' left in this queue</p>' +
          '<p class="fc-front">' + escapeHtml(card.front) + '</p>' +
          (flipped
            ? '<p class="fc-back">' + escapeHtml(card.back) + '</p>' +
              '<div class="fc-grades" role="group" aria-label="Grade your recall">' +
                '<button type="button" data-grade="again">Again<small>today</small></button>' +
                '<button type="button" data-grade="hard">Hard<small>soon</small></button>' +
                '<button type="button" data-grade="good">Good<small>later</small></button>' +
                '<button type="button" data-grade="easy">Easy<small>much later</small></button>' +
              '</div>'
            : '<button type="button" id="fc-flip" class="fc-primary">Show answer</button>') +
        '</div>';
      var flip = stage.querySelector('#fc-flip');
      if (flip) flip.addEventListener('click', function () { flipped = true; render(); });
      stage.querySelectorAll('[data-grade]').forEach(function (button) {
        button.addEventListener('click', function () {
          var graded = gradeCard(card, button.getAttribute('data-grade'));
          cards = cards.map(function (item) { return item.id === card.id ? graded : item; });
          /* Again keeps the card in todays queue, so move it to the back. */
          if (button.getAttribute('data-grade') === 'again') {
            sessionAgain[card.id] = true;
          }
          reviewed += 1;
          flipped = false;
          saveCards(storage, cards);
          render();
        });
      });
    }

    select.addEventListener('change', function () { subject = select.value; flipped = false; render(); });
    root.querySelector('#fc-reset').addEventListener('click', function () { if (!window.confirm('Reset the deck? Custom cards and progress will be removed.')) return; sessionAgain = {};
      cards = seedDeck();
      reviewed = 0;
      flipped = false;
      saveCards(storage, cards);
      render();
    });
    root.querySelector('#fc-add').addEventListener('submit', function (event) {
      event.preventDefault();
      var data = new FormData(event.target);
      cards.push({
        id: 'custom-' + Date.now(),
        subject: String(data.get('subject')).trim(),
        front: String(data.get('front')).trim(),
        back: String(data.get('back')).trim(),
        interval: 0, ease: 2.5, repetitions: 0, lapses: 0, due: todayKey()
      });
      saveCards(storage, cards);
      event.target.reset();
      render();
    });

    render();
    if (window.location.hash.indexOf('#flashcards') === 0) {
      var nav = document.querySelector('[data-view="flashcards"]');
      var openView = function () { ['syllabus','animations','graph','notes','gpa','pyq','flashcards'].forEach(function (name) { var el = document.getElementById('view-' + name); if (el) el.classList.toggle('hidden', name !== 'flashcards'); }); document.querySelectorAll('.nav-btn').forEach(function (btn) { var active = btn.getAttribute('data-view') === 'flashcards'; btn.classList.toggle('bg-white', active); btn.classList.toggle('shadow-sm', active); btn.classList.toggle('text-charcoal', active); btn.classList.toggle('text-stoneMuted', !active); }); }; document.addEventListener('DOMContentLoaded', openView); window.setTimeout(openView, 600);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
