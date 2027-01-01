/* TEM Reviewer: plain JavaScript, no outside libraries. Content lives in /content. */
(function () {
  'use strict';
  var T = window.TEM, main = document.getElementById('main'), dock = document.getElementById('dock');
  var KEY = 'tem-reviewer-v1';
  var EXAM = new Date(2027, 0, 29);

  /* ---------- saved progress (this phone only) ---------- */
  var S = { done: {}, star: {}, rate: {}, must: {}, cards: {}, plan: {}, theme: 'auto', size: 17, last: '', timer: null, mock: null };
  function load() {
    try { var x = JSON.parse(localStorage.getItem(KEY)); if (x && typeof x === 'object') Object.assign(S, clean(x)); } catch (e) { /* storage blocked */ }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage blocked */ } }
  function clean(x) {
    var o = {};
    ['done', 'star', 'rate', 'must', 'cards', 'plan'].forEach(function (k) { if (x[k] && typeof x[k] === 'object' && !Array.isArray(x[k])) o[k] = x[k]; });
    if (['auto', 'light', 'dark'].indexOf(x.theme) > -1) o.theme = x.theme;
    if (+x.size >= 15 && +x.size <= 24) o.size = +x.size;
    if (typeof x.last === 'string' && lessonById(x.last)) o.last = x.last;
    if (x.timer && +x.timer.end) o.timer = { end: +x.timer.end, left: x.timer.left == null ? null : +x.timer.left };
    if (x.mock && Array.isArray(x.mock.ids)) o.mock = { ids: x.mock.ids.filter(function (i) { return !!qById(i); }), min: +x.mock.min || 30 };
    return o;
  }

  /* ---------- helpers ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var NAME = "(?:[A-Z][A-Za-zÀ-ÿ'’\\-]+(?:(?:, | &amp; | and |, &amp; |, and )(?=[A-Z]))?)+";
  var CITE1 = new RegExp('(' + NAME + '(?: et al\\.)? \\((?:1[5-9]|20)\\d\\d\\))', 'g');
  var CITE2 = /\(([^()]*?(?:1[5-9]|20)\d\d)\)/g;
  function fmt(s) {
    s = esc(s).replace(/&#39;/g, '’');
    s = s.replace(CITE1, function (m) { return '<mark>' + m.replace('(', '\u0001').replace(')', '\u0002') + '</mark>'; });
    s = s.replace(CITE2, function (m, a) { return /[A-Za-z]/.test(a) ? '(<mark>' + a + '</mark>)' : m; });
    s = s.replace(/\u0001/g, '(').replace(/\u0002/g, ')');
    return s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\[\[(.+?)\]\]/g, '<span class="blank">$1</span>');
  }
  function paras(a) { return (Array.isArray(a) ? a : [a]).map(function (p) { return Array.isArray(p) ? ul(p) : '<p>' + fmt(p) + '</p>'; }).join(''); }
  function ul(a) { return '<ul>' + a.map(function (x) { return '<li>' + fmt(x) + '</li>'; }).join('') + '</ul>'; }
  function courseById(id) { return T.courses.filter(function (c) { return c.id === id; })[0]; }
  function allLessons() { return T.courses.reduce(function (a, c) { return a.concat(c.lessons); }, []); }
  function lessonById(id) { return allLessons().filter(function (l) { return l.id === id; })[0]; }
  function qById(id) { return T.questions.filter(function (q) { return q.id === id; })[0]; }
  function cap(r) { return r.who + ' (' + r.year + ')'; }
  function daysLeft() { var n = new Date(); return Math.round((EXAM - new Date(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5); }
  function todayKey() { var n = new Date(); return n.getFullYear() + '-' + ('0' + (n.getMonth() + 1)).slice(-2) + '-' + ('0' + n.getDate()).slice(-2); }
  function pct(c) { return Math.round(100 * c.lessons.filter(function (l) { return S.done[l.id]; }).length / c.lessons.length); }
  function item(href, num, title, sub, tick) {
    return '<li><a class="item" href="' + href + '"><span class="num">' + esc(num) + '</span><span><b>' + esc(title) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span><span class="tick">' + (tick || '') + '</span></a></li>';
  }

  /* ---------- pages ---------- */
  var P = {};

  P.today = function () {
    var d = daysLeft(), k = todayKey(), day = T.plan.filter(function (p) { return p.d === k; })[0];
    var h = '<h1>' + (d > 0 ? 'Your exam is on January 29' : d === 0 ? 'Exam day. You are ready.' : 'The exam date has passed') + '</h1>';
    if (d > 0) h += '<div class="count"><strong>' + d + '</strong><span>day' + (d === 1 ? '' : 's') + ' left to prepare</span></div>';
    if (day) h += '<div class="panel"><h2>' + esc(day.t) + '</h2>' + planTasks(day) + '</div>';
    var l = S.last && lessonById(S.last);
    h += '<div class="row">' + (l ? '<a class="btn fill" href="#/lesson/' + l.id + '">Continue: ' + esc(l.t) + '</a>' : '<a class="btn fill" href="#/lesson/' + T.courses[3].lessons[0].id + '">Start the first lesson</a>') + '<a class="btn" href="#/plan">See the full study plan</a></div>';
    h += '<h2>Progress by course</h2><ul class="list">' + T.courses.map(function (c) {
      return '<li><a class="item" href="#/course/' + c.id + '"><span class="num">' + c.id + '</span><span><b>' + esc(c.title) + '</b><div class="bar"><i style="width:' + pct(c) + '%"></i></div></span><span class="tick">' + pct(c) + '%</span></a></li>';
    }).join('') + '</ul>';
    return h;
  };
  function planTasks(day) {
    return day.tasks.map(function (t, i) {
      var id = day.d + '-' + i;
      return '<label class="check"><input type="checkbox" data-plan="' + id + '"' + (S.plan[id] ? ' checked' : '') + '><span>' + fmt(t[0]) + (t[1] ? ' <a href="' + esc(t[1]) + '">Open</a>' : '') + '</span></label>';
    }).join('');
  }
  P.plan = function () {
    var k = todayKey();
    return '<h1>28-day study plan</h1><p class="lead">Lessons first, then mock exams in the last week. If you miss a day, move on and catch up on the lighter days.</p>' +
      T.plan.map(function (p) { return '<details' + (p.d === k ? ' open' : '') + '><summary>' + esc(p.label) + ': ' + esc(p.t) + '</summary><div>' + planTasks(p) + '</div></details>'; }).join('');
  };

  P.courses = function () {
    return '<h1>Lessons</h1><p class="lead">Eight courses. Every lesson has a simple meaning, an analogy, examples, and theories to cite.</p><ul class="list">' + T.courses.map(function (c) {
      return item('#/course/' + c.id, c.id, c.title, c.lessons.length + ' lessons', pct(c) + '%');
    }).join('') + '</ul>';
  };
  P.course = function (id) {
    var c = courseById(id); if (!c) return lost();
    return '<h1>TEM ' + c.id + ': ' + esc(c.title) + '</h1><p class="lead">' + fmt(c.intro) + '</p>' +
      '<div class="panel"><h3>The whole course in one line</h3><p>' + fmt(c.big) + '</p></div>' +
      '<ul class="list">' + c.lessons.map(function (l, i) { return item('#/lesson/' + l.id, i + 1, l.t, '', S.done[l.id] ? '&#10003;' : (S.star[l.id] ? '&#9733;' : '')); }).join('') + '</ul>' +
      '<div class="row"><a class="btn fill" href="#/examcourse/' + c.id + '">Likely exam questions</a><a class="btn" href="#/cards/' + c.id + '">Flashcards</a></div>';
  };
  function citeRow(key, sentence) {
    var r = T.refs[key]; if (!r) return '<p>Missing source: ' + esc(key) + '</p>';
    if (!sentence && !r.use) allLessons().some(function (l) { return l.c.some(function (x) { if (x[0] === key) { sentence = x[1]; return true; } return false; }); });
    return '<div class="cite"><mark>' + esc(cap(r)) + '</mark> ' + esc(r.name) + (sentence || r.use ? '<p class="write">' + fmt(sentence || r.use) + '</p>' : '') + '</div>';
  }
  P.lesson = function (id) {
    var l = lessonById(id); if (!l) return lost();
    var c = courseById(id.split('-')[0]), i = c.lessons.indexOf(l), pv = c.lessons[i - 1], nx = c.lessons[i + 1];
    S.last = id; save();
    var h = '<article class="lesson"><p class="muted small"><a href="#/course/' + c.id + '">TEM ' + c.id + '</a>, lesson ' + (i + 1) + ' of ' + c.lessons.length + '</p><h1>' + esc(l.t) + '</h1>';
    h += '<p class="simple">' + fmt(l.s) + '</p>';
    h += '<section><h2>Explanation</h2>' + paras(l.x) + '</section>';
    h += '<section class="picture"><h2>Analogy</h2>' + paras(l.a) + '</section>';
    h += '<section><h2>State university example</h2>' + paras(l.e1) + '<h3>Another example</h3>' + paras(l.e2) + '</section>';
    h += '<section><h2>Cite this</h2>' + l.c.map(function (x) { return citeRow(x[0], x[1]); }).join('') + '</section>';
    h += '<section><h2>Related ideas and how they differ</h2><dl>' + l.r.map(function (x) { return '<dt>' + fmt(x[0]) + '</dt><dd>' + fmt(x[1]) + '</dd>'; }).join('') + '</dl></section>';
    h += '<section class="critique"><h2>Weak point to mention</h2>' + paras(l.w) + '</section>';
    h += '<section><h2>Hard words</h2><dl>' + l.h.map(function (x) { return '<dt>' + esc(x[0]) + '</dt><dd>' + fmt(x[1]) + '</dd>'; }).join('') + '</dl></section>';
    h += '<section><h2>The professor might ask</h2><p class="question">' + fmt(l.q) + '</p></section>';
    h += '<section><h2>Recall check</h2><p class="muted">Answer out loud first, then tap to check.</p>' + l.k.map(function (x) { return '<details><summary>' + esc(x[0]) + '</summary><div>' + fmt(x[1]) + '</div></details>'; }).join('') + '</section>';
    if (l.see) h += '<p class="small">Also used in: ' + l.see.map(function (x) { var o = lessonById(x[0]); return o ? '<a href="#/lesson/' + x[0] + '">' + esc(o.t) + '</a> (TEM ' + x[0].split('-')[0] + ') ' + esc(x[1]) : ''; }).join('; ') + '</p>';
    h += '<div class="row"><button class="btn fill" type="button" data-done="' + id + '" aria-pressed="' + !!S.done[id] + '">' + (S.done[id] ? 'Finished' : 'Mark as finished') + '</button><button class="btn" type="button" data-star="' + id + '" aria-pressed="' + !!S.star[id] + '">' + (S.star[id] ? 'Saved for review' : 'Save for review') + '</button></div>';
    h += '<div class="next">' + (pv ? '<a href="#/lesson/' + pv.id + '"><small>Previous</small>' + esc(pv.t) + '</a>' : '') + (nx ? '<a href="#/lesson/' + nx.id + '"><small>Next</small>' + esc(nx.t) + '</a>' : '<a href="#/examcourse/' + c.id + '"><small>Next</small>Exam questions for TEM ' + c.id + '</a>') + '</div></article>';
    return h;
  };

  /* ---------- professor mode ---------- */
  var LIKE = { 3: 'Very likely', 2: 'Likely', 1: 'Possible' };
  P.exam = function () {
    return '<h1>Professor mode</h1><p class="lead">Practice like the real exam: read, plan, write by hand, then check yourself.</p>' +
      '<p class="muted">These questions are predictions based on your syllabi. They are not leaked or official questions.</p>' +
      '<div class="panel"><h2>The answer pattern</h2><p>Use this order for almost any essay question.</p><ol>' + T.formula.map(function (f) { return '<li><strong>' + esc(f[0]) + '.</strong> ' + fmt(f[1]) + '</li>'; }).join('') + '</ol><p class="small muted">Memory line: ' + esc(T.formulaLine) + '</p></div>' +
      '<div class="row"><a class="btn fill" href="#/mock">Make a mock exam</a></div><h2>Questions by course</h2><ul class="list">' + T.courses.map(function (c) {
        var q = T.questions.filter(function (x) { return x.c === c.id; }), d = q.filter(function (x) { return S.rate[x.id]; }).length;
        return item('#/examcourse/' + c.id, c.id, c.title, q.length + ' questions, ' + d + ' practiced', '');
      }).join('') + '</ul>';
  };
  P.examcourse = function (id) {
    var c = courseById(id); if (!c) return lost();
    var qs = T.questions.filter(function (q) { return q.c === id; }).sort(function (a, b) { return b.p - a.p; });
    return '<h1>TEM ' + id + ' exam questions</h1><p class="lead">Ordered from most to least likely.</p>' + (id === '602' ? '<div class="panel"><p>Research may ask you to write Chapters 1 to 3. Practice that in the <a href="#/research">Chapters 1&ndash;3 section</a>.</p></div>' : '') +
      '<ul class="list">' + qs.map(function (q, i) { return item('#/q/' + q.id, i + 1, q.q, LIKE[q.p] + (q.a ? ', with model answer' : '') + (S.rate[q.id] ? ', you rated: ' + S.rate[q.id] : ''), ''); }).join('') + '</ul>';
  };
  P.q = function (id) {
    var q = qById(id); if (!q) return lost();
    var m = S.must[id] || {}, got = q.m.filter(function (x, i) { return m[i]; }).length;
    var h = '<p class="muted small"><a href="#/examcourse/' + q.c + '">TEM ' + q.c + ' questions</a></p><span class="tag' + (q.p === 3 ? ' hot' : '') + '">' + LIKE[q.p] + '</span><h1 class="question">' + fmt(q.q) + '</h1>';
    h += '<div class="row"><button class="btn fill" type="button" data-timer="30">Start 30 minutes</button><button class="btn" type="button" data-timer="45">45 minutes</button></div><p class="muted">Write your answer on paper first. Open the help below only when you are done or stuck.</p>';
    h += '<details><summary>Outline</summary><div><ol>' + q.o.map(function (x) { return '<li>' + fmt(x) + '</li>'; }).join('') + '</ol></div></details>';
    h += '<details><summary>Theories to cite</summary><div>' + q.t.map(function (k) { return citeRow(k); }).join('') + '</div></details>';
    if (q.a) h += '<details><summary>Model answer</summary><div>' + paras(q.a) + '<p class="small muted">Do not memorize this word for word. Learn its order, its theories, and one example.</p></div></details>';
    h += '<details' + (got ? ' open' : '') + '><summary>Scoring guide</summary><div><p>Tick what your written answer really has.</p>' + q.m.map(function (x, i) { return '<label class="check"><input type="checkbox" data-must="' + id + '|' + i + '"' + (m[i] ? ' checked' : '') + '><span>' + fmt(x) + '</span></label>'; }).join('') + '<p id="score"><strong>' + got + ' of ' + q.m.length + '</strong></p></div></details>';
    h += '<h2>How did it go?</h2><div class="row">' + ['Weak', 'Okay', 'Strong'].map(function (r) { return '<button class="btn" type="button" data-rate="' + id + '|' + r + '" aria-pressed="' + (S.rate[id] === r) + '">' + r + '</button>'; }).join('') + '</div>';
    return h;
  };
  P.mock = function () {
    var h = '<h1>Mock exam</h1>';
    if (S.mock && S.mock.ids.length) {
      h += '<p class="lead">Close your notes. Write by hand. Give each question about ' + S.mock.min + ' minutes.</p><ol class="paper">' + S.mock.ids.map(function (i, n) { var q = qById(i); return '<li><span class="muted small">Question ' + (n + 1) + ', TEM ' + q.c + '</span><p class="question">' + fmt(q.q) + '</p><a href="#/q/' + i + '">Check my answer</a></li>'; }).join('') + '</ol><div class="row"><button class="btn fill" type="button" data-timer="' + S.mock.ids.length * S.mock.min + '">Start ' + S.mock.ids.length * S.mock.min + ' minutes</button><button class="btn" type="button" data-newmock>Make a different one</button></div>';
    } else {
      h += '<form id="mockform"><fieldset style="border:0;padding:0;margin:0"><legend><strong>Which courses?</strong></legend>' + T.courses.map(function (c) { return '<label class="check"><input type="checkbox" name="c" value="' + c.id + '" checked><span>TEM ' + c.id + ': ' + esc(c.title) + '</span></label>'; }).join('') + '</fieldset>' +
        '<p><label for="mn">Questions for each course</label><select id="mn"><option>1</option><option>2</option><option>3</option></select></p><p><label for="mm">Minutes for each question</label><select id="mm"><option>20</option><option selected>30</option><option>45</option></select></p><button class="btn fill" type="submit">Make my exam</button></form>';
    }
    return h;
  };

  /* ---------- chapters 1-3 ---------- */
  P.research = function () {
    return '<h1>Chapters 1 to 3</h1><p class="lead">' + fmt(T.research.intro) + '</p><ul class="list">' + T.research.pages.map(function (p, i) { return item('#/r/' + p.id, i + 1, p.t, p.d.replace(/\*\*/g, ''), ''); }).join('') + '</ul>';
  };
  var memMode = 'full';
  function first(s) { return s.replace(/[A-Za-zÀ-ÿ0-9][A-Za-zÀ-ÿ0-9'’\-]*/g, function (w) { return /^\d+$/.test(w) ? w : w[0] + '\u2009' + '.'.repeat(Math.min(w.length - 1, 3)); }); }
  P.r = function (id) {
    var p = T.research.pages.filter(function (x) { return x.id === id; })[0]; if (!p) return lost();
    var h = '<p class="muted small"><a href="#/research">Chapters 1 to 3</a></p><h1>' + esc(p.t) + '</h1><p class="lead">' + fmt(p.d) + '</p>';
    if (p.mem) h += '<div class="row" role="group" aria-label="Memory mode">' + [['full', 'Show all'], ['first', 'First letters'], ['hide', 'Titles only']].map(function (m) { return '<button class="btn sm" type="button" data-mem="' + m[0] + '" aria-pressed="' + (memMode === m[0]) + '">' + m[1] + '</button>'; }).join('') + '</div><p class="small muted">Read it all, then switch to first letters and say it from memory. Last, use titles only and write it by hand.</p>';
    return h + '<div class="mem">' + p.b.map(function (b) { return block(b, p.mem); }).join('') + '</div>';
  };
  function block(b, mem) {
    var h = '';
    if (b.ch) h += '<h2>' + esc(b.ch) + '</h2>';
    if (b.h) h += '<h3>' + esc(b.h) + '</h3>';
    if (b.fig) h += T.figs[b.fig];
    if (b.html) h += b.html;
    if (b.tbl) h += '<div class="scroll"><table><thead><tr>' + b.tbl[0].map(function (x) { return '<th>' + esc(x) + '</th>'; }).join('') + '</tr></thead><tbody>' + b.tbl.slice(1).map(function (r) { return '<tr>' + r.map(function (x) { return '<td>' + fmt(x) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
    var body = b.p ? (Array.isArray(b.p) ? b.p : [b.p]) : [];
    if (mem && memMode === 'hide') { if (body.length) h += '<details><summary>Check</summary><div>' + paras(body) + '</div></details>'; }
    else if (mem && memMode === 'first') h += body.map(function (x) { return Array.isArray(x) ? '<ul>' + x.map(function (y) { return '<li>' + esc(first(y.replace(/\*\*|\[\[|\]\]/g, ''))) + '</li>'; }).join('') + '</ul>' : '<p>' + esc(first(x.replace(/\*\*|\[\[|\]\]/g, ''))) + '</p>'; }).join('');
    else h += paras(body);
    if (b.tip) h += '<p class="small muted">Tip: ' + fmt(b.tip) + '</p>';
    return h;
  }

  /* ---------- tools ---------- */
  P.tools = function () {
    return '<h1>Tools</h1><ul class="list">' +
      item('#/cite', '', 'Cite this', 'The theories, philosophers and laws worth memorizing') +
      item('#/cards/all', '', 'Flashcards', 'Theories, hard words and recall questions') +
      item('#/words', '', 'Word list', 'Every hard word in simple English') +
      item('#/saved', '', 'Saved for review', 'Lessons you marked and questions you rated weak') +
      item('#/plan', '', 'Study plan', 'What to do each day until January 28') +
      item('#/refs', '', 'Full reference list', 'Complete sources in APA style') +
      item('#/settings', '', 'Settings', 'Text size, dark mode, offline copy and backup') + '</ul>';
  };
  function topRefs() { return T.core; }
  P.cite = function (group) {
    var gs = T.refGroups;
    return '<h1>Cite this</h1><p class="lead">You do not need every theory. Master the first ' + topRefs().length + '. Each one fits many questions. The ones marked extra are a bonus.</p>' +
      '<div class="row"><a class="btn fill" href="#/cards/cite">Practice as flashcards</a></div>' + gs.map(function (g) {
        var all = Object.keys(T.refs).filter(function (k) { return T.refs[k].top === g[0]; }), ks = all.filter(function (k) { return T.core.indexOf(k) > -1; }), more = all.filter(function (k) { return ks.indexOf(k) < 0; });
        var one = function (k) { var r = T.refs[k]; return '<details><summary><mark>' + esc(r.who) + ' (' + esc(r.year) + ')</mark> ' + esc(r.name) + '</summary><div><p>' + fmt(r.mean) + '</p><p><strong>Use it when:</strong> ' + fmt(r.when) + '</p><p class="write">' + fmt(r.use) + '</p></div></details>'; };
        return '<h2>' + esc(g[1]) + '</h2>' + ks.map(one).join('') + (more.length ? '<h3>Extra, if you have time</h3>' + more.map(one).join('') : '');
      }).join('');
  };
  P.refs = function () {
    var ks = Object.keys(T.refs).sort(function (a, b) { return T.refs[a].ref.localeCompare(T.refs[b].ref); });
    return '<h1>Full reference list</h1><p class="lead">In the exam, author and year are enough. This list is for checking.</p><p class="muted">Sources marked “recheck” are well-known works whose details I could not confirm online. Check the edition before using them in a paper.</p><ul>' + ks.map(function (k) { return '<li>' + esc(T.refs[k].ref) + (T.refs[k].v ? '' : ' <span class="tag">recheck</span>') + '</li>'; }).join('') + '</ul>';
  };
  function words() {
    var m = {}; allLessons().forEach(function (l) { l.h.forEach(function (x) { var k = x[0].toLowerCase(); if (!m[k]) m[k] = [x[0], x[1], l.id]; }); });
    return Object.keys(m).sort().map(function (k) { return m[k]; });
  }
  P.words = function () {
    var w = words();
    return '<h1>Word list</h1><p class="lead">' + w.length + ' hard words in simple English.</p><p><label for="wf">Find a word</label><input id="wf" type="search" autocomplete="off"></p><dl id="wl">' + w.map(function (x) { return '<div data-w="' + esc(x[0].toLowerCase()) + '"><dt>' + esc(x[0]) + '</dt><dd>' + fmt(x[1]) + '</dd></div>'; }).join('') + '</dl>';
  };
  P.saved = function () {
    var ls = allLessons().filter(function (l) { return S.star[l.id]; }), qs = T.questions.filter(function (q) { return S.rate[q.id] === 'Weak'; });
    return '<h1>Saved for review</h1><h2>Lessons</h2>' + (ls.length ? '<ul class="list">' + ls.map(function (l) { return item('#/lesson/' + l.id, l.id.split('-')[0], l.t); }).join('') + '</ul>' : '<p class="muted">Nothing yet. Tap “Save for review” at the end of any lesson.</p>') +
      '<h2>Questions you rated weak</h2>' + (qs.length ? '<ul class="list">' + qs.map(function (q) { return item('#/q/' + q.id, q.c, q.q); }).join('') + '</ul>' : '<p class="muted">Nothing yet. Rate yourself after each practice question.</p>');
  };

  /* flashcards: cards you miss come back sooner */
  function deck(kind) {
    var d = [];
    if (kind === 'cite' || kind === 'all') topRefs().forEach(function (k) { var r = T.refs[k]; d.push({ id: 'c:' + k, f: r.name, b: r.who + ' (' + r.year + '). ' + r.mean }); });
    T.courses.forEach(function (c) { if (kind === 'all' || kind === c.id) c.lessons.forEach(function (l) { l.k.forEach(function (x, i) { d.push({ id: 'k:' + l.id + ':' + i, f: x[0], b: x[1] }); }); l.h.forEach(function (x) { d.push({ id: 'w:' + x[0].toLowerCase(), f: 'What does “' + x[0] + '” mean?', b: x[1] }); }); }); });
    var seen = {}; return d.filter(function (x) { if (seen[x.id]) return false; seen[x.id] = 1; return true; });
  }
  var cardNow = null, cardOpen = false, cardKind = '';
  function draw(kind) {
    var now = Date.now(), d = deck(kind), due = d.filter(function (x) { var s = S.cards[x.id]; return !s || s.t <= now; });
    var pool = due.length ? due : d, other = pool.filter(function (x) { return !cardNow || x.id !== cardNow.id; });
    pool = other.length ? other : pool;
    return pool[Math.floor(Math.random() * pool.length)];
  }
  P.cards = function (kind) {
    kind = kind || 'all'; var d = deck(kind); if (!d.length) return lost();
    if (!cardNow || cardKind !== kind) { cardKind = kind; cardNow = draw(kind); cardOpen = false; }
    var known = d.filter(function (x) { return S.cards[x.id] && S.cards[x.id].b > 1; }).length;
    var opts = [['all', 'Everything'], ['cite', 'Theories to cite']].concat(T.courses.map(function (c) { return [c.id, 'TEM ' + c.id]; }));
    return '<h1>Flashcards</h1><p><label for="ck">Choose a set</label><select id="ck">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === kind ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></p><p class="muted">' + known + ' of ' + d.length + ' known</p>' +
      '<button class="card" type="button" data-flip aria-live="polite"><span class="front">' + fmt(cardNow.f) + '</span>' + (cardOpen ? '<hr><span>' + fmt(cardNow.b) + '</span>' : '<span class="muted small" style="margin-top:1rem">Tap to see the answer</span>') + '</button>' +
      (cardOpen ? '<div class="row"><button class="btn" type="button" data-card="0">I forgot</button><button class="btn fill" type="button" data-card="1">I knew it</button></div>' : '');
  };

  /* search */
  var INDEX = null;
  function index() {
    if (INDEX) return INDEX; INDEX = [];
    allLessons().forEach(function (l) { INDEX.push({ t: l.t, s: 'TEM ' + l.id.split('-')[0] + ' lesson', u: '#/lesson/' + l.id, x: [l.s, l.x, l.a, l.e1, l.e2, l.r, l.w, l.h, l.c.map(function (c) { var r = T.refs[c[0]]; return r ? r.who + ' ' + r.name + ' ' + c[1] : ''; })].join(' ').toLowerCase() }); });
    T.questions.forEach(function (q) { INDEX.push({ t: q.q, s: 'TEM ' + q.c + ' exam question', u: '#/q/' + q.id, x: [q.q, q.o, q.a || ''].join(' ').toLowerCase() }); });
    T.research.pages.forEach(function (p) { INDEX.push({ t: p.t, s: 'Chapters 1 to 3', u: '#/r/' + p.id, x: JSON.stringify(p.b).toLowerCase() }); });
    topRefs().forEach(function (k) { var r = T.refs[k]; INDEX.push({ t: r.name + ', ' + cap(r), s: 'Cite this', u: '#/cite', x: [r.who, r.name, r.mean].join(' ').toLowerCase() }); });
    return INDEX;
  }
  function results(q) {
    q = q.trim().toLowerCase(); if (q.length < 2) return '<p class="muted">Type a theory, author, law or topic.</p>';
    var w = q.split(/\s+/), r = index().map(function (d) {
      var t = d.t.toLowerCase(), n = 0;
      for (var i = 0; i < w.length; i++) { if (t.indexOf(w[i]) > -1) n += 10; else if (d.x.indexOf(w[i]) > -1) n += Math.min(5, d.x.split(w[i]).length - 1); else return null; }
      return { d: d, n: n };
    }).filter(Boolean).sort(function (a, b) { return b.n - a.n; }).slice(0, 40);
    return r.length ? '<ul class="list">' + r.map(function (x) { return item(x.d.u, '', x.d.t, x.d.s); }).join('') + '</ul>' : '<p>No match for “' + esc(q) + '”. Try one shorter word, such as “budget” or “Lewin”.</p>';
  }
  P.search = function () { return '<h1>Search</h1><p><label for="sq">Search everything</label><input id="sq" type="search" autocomplete="off" enterkeyhint="search"></p><div id="sr" aria-live="polite">' + results('') + '</div>'; };

  /* settings */
  P.settings = function () {
    var file = location.protocol === 'file:';
    return '<h1>Settings</h1><h2>Text size</h2><div class="row">' + [[16, 'Small'], [17, 'Normal'], [19, 'Large'], [22, 'Extra large']].map(function (x) { return '<button class="btn sm" type="button" data-size="' + x[0] + '" aria-pressed="' + (S.size === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>' +
      '<h2>Colors</h2><div class="row">' + [['auto', 'Same as phone'], ['light', 'Light'], ['dark', 'Dark']].map(function (x) { return '<button class="btn sm" type="button" data-theme-set="' + x[0] + '" aria-pressed="' + (S.theme === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>' +
      '<h2>Offline use</h2><p id="off">' + (file ? 'You are using the one-file copy. It already works without internet.' : 'Checking&hellip;') + '</p>' +
      (file ? '' : '<p><strong>Android (Chrome):</strong> open the menu, then tap “Add to Home screen” or “Install app”.<br><strong>iPhone (Safari):</strong> tap Share, then “Add to Home Screen”.</p><p>As an extra backup, <a href="TEM-Reviewer-offline.html" download>download the one-file copy</a>.</p>') +
      '<h2>Back up your progress</h2><p>Your progress is saved only on this phone. Export it before changing phones or clearing your browser.</p><div class="row"><button class="btn" type="button" data-export>Export progress</button><label class="btn" for="imp">Import progress</label><input id="imp" type="file" accept="application/json,.json" style="position:absolute;opacity:0;width:1px;height:1px"></div>' +
      '<h2>Start over</h2><p>This clears finished lessons, ratings and flashcards on this phone.</p><button class="btn" type="button" data-reset>Clear my progress</button>';
  };
  function offlineStatus() {
    var el = document.getElementById('off'); if (!el || location.protocol === 'file:') return;
    if (!('serviceWorker' in navigator) || !window.caches) { el.textContent = 'This browser cannot save the app for offline use. Download the one-file copy below.'; return; }
    navigator.serviceWorker.getRegistration().then(function (r) { el.textContent = r && r.active ? 'Saved on this phone. You can open it without internet.' : 'Not saved yet. Stay online for a moment, then reopen this page.'; }).catch(function () { el.textContent = 'Could not check offline status.'; });
  }
  function lost() { return '<h1>Page not found</h1><p>This link does not match any page.</p><a class="btn" href="#/today">Go to Today</a>'; }

  /* ---------- timer ---------- */
  function left() { return S.timer ? (S.timer.left != null ? S.timer.left : S.timer.end - Date.now()) : 0; }
  function paintTimer() {
    dock.hidden = !S.timer; document.body.classList.toggle('timing', !!S.timer); if (!S.timer) return;
    var ms = Math.max(0, left()), s = Math.ceil(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = ('0' + s % 60).slice(-2);
    var t = (h ? h + ':' + ('0' + m).slice(-2) : m) + ':' + x, paused = S.timer.left != null;
    var html = '<span>' + (ms ? t : 'Time is up') + '</span>' + (ms ? '<button type="button" data-tp>' + (paused ? 'Resume' : 'Pause') + '</button>' : '') + '<button type="button" data-tx>Stop</button>';
    if (ms && dock.firstChild && dock.dataset.p === String(paused)) dock.firstChild.textContent = t; else if (dock.innerHTML !== html) { dock.innerHTML = html; dock.dataset.p = ms ? String(paused) : 'end'; }
  }
  setInterval(paintTimer, 500);

  /* ---------- events ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; var d = b.dataset;
    if (b.id === 'back') { history.length > 1 ? history.back() : (location.hash = '#/today'); return; }
    if (d.done) { S.done[d.done] = !S.done[d.done]; if (!S.done[d.done]) delete S.done[d.done]; save(); b.textContent = S.done[d.done] ? 'Finished' : 'Mark as finished'; b.setAttribute('aria-pressed', !!S.done[d.done]); }
    else if (d.star) { if (S.star[d.star]) delete S.star[d.star]; else S.star[d.star] = 1; save(); b.textContent = S.star[d.star] ? 'Saved for review' : 'Save for review'; b.setAttribute('aria-pressed', !!S.star[d.star]); }
    else if (d.timer) { S.timer = { end: Date.now() + d.timer * 6e4, left: null }; save(); dock.innerHTML = ''; paintTimer(); }
    else if ('tp' in d) { S.timer = S.timer.left != null ? { end: Date.now() + S.timer.left, left: null } : { end: S.timer.end, left: left() }; save(); paintTimer(); }
    else if ('tx' in d) { S.timer = null; save(); paintTimer(); }
    else if (d.rate) { var r = d.rate.split('|'); S.rate[r[0]] = r[1]; save(); b.parentNode.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); }
    else if (d.mem) { memMode = d.mem; render(true); }
    else if ('flip' in d) { cardOpen = true; render(true); }
    else if (d.card) { var s = S.cards[cardNow.id] || { b: 0, t: 0 }; s.b = d.card === '1' ? Math.min(s.b + 1, 5) : 0; s.t = Date.now() + [1 / 144, .5, 1, 3, 6, 10][s.b] * 864e5; S.cards[cardNow.id] = s; save(); cardNow = draw(cardKind); cardOpen = false; render(true); }
    else if (d.size) { S.size = +d.size; save(); look(); render(true); }
    else if (d.themeSet) { S.theme = d.themeSet; save(); look(); render(true); }
    else if ('newmock' in d) { S.mock = null; save(); render(); }
    else if ('export' in d) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })); a.download = 'tem-reviewer-progress.json'; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000); }
    else if ('reset' in d) { if (confirm('Clear all progress on this phone? This cannot be undone.')) { S.done = {}; S.star = {}; S.rate = {}; S.must = {}; S.cards = {}; S.plan = {}; S.last = ''; S.mock = null; S.timer = null; save(); paintTimer(); toast('Progress cleared'); } }
  });
  document.addEventListener('change', function (e) {
    var t = e.target, d = t.dataset;
    if (d.plan) { if (t.checked) S.plan[d.plan] = 1; else delete S.plan[d.plan]; save(); }
    else if (d.must) { var k = d.must.split('|'), m = S.must[k[0]] = S.must[k[0]] || {}; if (t.checked) m[k[1]] = 1; else delete m[k[1]]; save(); var q = qById(k[0]); document.getElementById('score').innerHTML = '<strong>' + Object.keys(m).length + ' of ' + q.m.length + '</strong>'; }
    else if (t.id === 'ck') location.hash = '#/cards/' + t.value;
    else if (t.id === 'imp' && t.files[0]) { var r = new FileReader(); r.onload = function () { try { var x = JSON.parse(r.result); if (!x || typeof x !== 'object' || !x.done) throw 0; Object.assign(S, clean(x)); save(); look(); render(); toast('Progress imported'); } catch (err) { toast('That file is not a TEM Reviewer backup.'); } }; r.readAsText(t.files[0]); }
  });
  document.addEventListener('input', function (e) {
    if (e.target.id === 'sq') document.getElementById('sr').innerHTML = results(e.target.value);
    if (e.target.id === 'wf') { var q = e.target.value.trim().toLowerCase(); document.querySelectorAll('#wl>div').forEach(function (x) { x.hidden = x.dataset.w.indexOf(q) < 0; }); }
  });
  document.addEventListener('submit', function (e) {
    if (e.target.id !== 'mockform') return; e.preventDefault();
    var cs = [].map.call(e.target.querySelectorAll('[name=c]:checked'), function (x) { return x.value; }); if (!cs.length) { toast('Choose at least one course.'); return; }
    var n = +document.getElementById('mn').value, ids = [];
    cs.forEach(function (c) {
      var pool = T.questions.filter(function (q) { return q.c === c; });
      for (var i = 0; i < n && pool.length; i++) { var sum = pool.reduce(function (a, q) { return a + q.p; }, 0), r = Math.random() * sum, j = 0; while ((r -= pool[j].p) > 0 && j < pool.length - 1) j++; ids.push(pool.splice(j, 1)[0].id); }
    });
    S.mock = { ids: ids, min: +document.getElementById('mm').value }; save(); render();
  });

  function toast(msg, act, fn) {
    var o = document.querySelector('.toast'); if (o) o.remove();
    var t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
    if (act) { var b = document.createElement('button'); b.type = 'button'; b.textContent = act; b.onclick = fn; t.appendChild(b); } else setTimeout(function () { t.remove(); }, 3500);
    document.body.appendChild(t);
  }
  function look() { var r = document.documentElement; if (S.theme === 'auto') r.removeAttribute('data-theme'); else r.setAttribute('data-theme', S.theme); r.style.setProperty('--size', S.size + 'px'); }

  /* ---------- router ---------- */
  var TAB = { today: 'today', plan: 'today', courses: 'courses', course: 'courses', lesson: 'courses', exam: 'exam', examcourse: 'exam', q: 'exam', mock: 'exam', research: 'research', r: 'research' };
  function render(stay) {
    var a = (location.hash.replace(/^#\/?/, '') || 'today').split('/'), f = Object.prototype.hasOwnProperty.call(P, a[0]) ? P[a[0]] : null, y = window.scrollY;
    main.innerHTML = f ? f(a[1] ? decodeURIComponent(a[1]) : undefined) : lost();
    var h = main.querySelector('h1'); document.title = (h && a[0] !== 'today' ? h.textContent.slice(0, 60) + ' | ' : '') + 'TEM Reviewer';
    document.querySelectorAll('.tabs a').forEach(function (t) { if (t.dataset.tab === (TAB[a[0]] || 'tools')) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current'); });
    document.getElementById('back').hidden = ['today', 'courses', 'exam', 'research', 'tools'].indexOf(a[0]) > -1;
    if (a[0] === 'settings') offlineStatus();
    if (stay === true) window.scrollTo(0, y); else { window.scrollTo(0, 0); main.focus({ preventScroll: true }); if (a[0] === 'search') document.getElementById('sq').focus(); }
  }
  document.querySelector('.skip').addEventListener('click', function (e) { e.preventDefault(); main.focus(); });
  window.addEventListener('hashchange', function () { render(); });

  load(); look(); render(); paintTimer();
  window.TEM_APP = { pages: Object.keys(P), deck: deck, results: results };

  /* ---------- offline ---------- */
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    var had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js').then(function () { return navigator.serviceWorker.ready; }).then(function () {
      if (!had) toast('Saved on this phone. It now works offline.'); offlineStatus();
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
    }).catch(function () { /* the page still works online */ });
    navigator.serviceWorker.addEventListener('controllerchange', function () { if (had) toast('New version ready.', 'Reload', function () { location.reload(); }); });
  }
})();
