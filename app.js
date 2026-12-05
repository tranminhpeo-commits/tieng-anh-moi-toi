/* Tiếng Anh mỗi tối — web học tiếng Anh pháp chế & ngân hàng */
(function () {
  'use strict';

  // ---------- tiện ích ----------
  function h(tag, props) {
    var e = document.createElement(tag), k, v;
    if (props) for (k in props) {
      v = props[k];
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    var kids = Array.prototype.slice.call(arguments, 2);
    (function add(list) {
      list.forEach(function (c) {
        if (c == null || c === false) return;
        if (Array.isArray(c)) return add(c);
        e.appendChild(c.nodeType ? c : document.createTextNode(String(c)));
      });
    })(kids);
    return e;
  }
  var ICON = {
    spk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5.5 11a6.5 6.5 0 0013 0M12 17.5V21"/></svg>',
    stop: '<svg viewBox="0 0 24 24"><rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="currentColor"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 11l8-7 8 7v8a1 1 0 01-1 1h-4v-6h-6v6H5a1 1 0 01-1-1z"/></svg>',
    plan: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3z"/><path d="M5 17a3 3 0 013-3h11M9 8h6"/></svg>',
    chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 20V11M12 20V4M19 20v-6"/></svg>'
  };
  function icon(n) { var s = h('span', { html: ICON[n], 'aria-hidden': 'true' }); return s.firstChild; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseYmd(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function addDays(d, n) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() + n); return x; }
  function dayDiff(a, b) { return Math.round((parseYmd(b) - parseYmd(a)) / 864e5); }
  var WD = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  function niceDate(d) { return WD[d.getDay()] + ', ' + d.getDate() + '/' + (d.getMonth() + 1); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(a, n) { return shuffle(a).slice(0, n); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function toast(msg) {
    var t = h('div', { class: 'toast', role: 'status' }, msg);
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 2600);
  }
  var IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var STANDALONE = window.navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;

  // ---------- dữ liệu khoá học ----------
  var COURSE = window.COURSE, TOTAL = COURSE.length * 7;
  function dayInfo(d) {
    var w = Math.floor((d - 1) / 7), pos = (d - 1) % 7;
    if (pos < 5) { var L = COURSE[w].lessons[pos]; return { d: d, w: w, type: 'lesson', L: L, title: L.t, en: L.en, goal: L.goal }; }
    if (pos === 5) return { d: d, w: w, type: 'review', title: 'Ôn tập tuần ' + (w + 1), en: 'Weekly review', goal: 'Ôn lại từ vựng, nghe và nói của 5 bài trong tuần. Không có gì mới, nhẹ nhàng thôi.' };
    return { d: d, w: w, type: 'test', title: 'Kiểm tra nhỏ tuần ' + (w + 1), en: 'Weekly check', goal: '12 câu hỏi ngắn để xem tuần này nhớ được bao nhiêu. Sai cũng không sao.' };
  }

  // ---------- lưu tiến độ ----------
  var KEY = 'tieng-anh-moi-toi-v1', S;
  function fresh() { return { name: '', addr: 'mẹ', remind: '20:30', remind2: true, remindSet: false, skipInstall: false, level: 1, speed: 0.85, iosScore: false, start: null, done: {}, days: {}, cur: null, best: 0 }; }
  function load() {
    try { var raw = localStorage.getItem(KEY); if (raw) { S = Object.assign(fresh(), JSON.parse(raw)); return; } } catch (e) { }
    S = fresh();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  var ME = { 'mẹ': 'con', 'chị': 'em', 'cô': 'cháu' };
  function you() { return S.addr === 'mẹ' || !S.name ? S.addr : S.addr + ' ' + S.name; }
  function T(s) {
    return s.replace(/\{You\}/g, cap(S.addr)).replace(/\{you\}/g, S.addr).replace(/\{Me\}/g, cap(ME[S.addr])).replace(/\{me\}/g, ME[S.addr]).replace(/\{name\}/g, you());
  }
  function doneCount() { return Object.keys(S.done).length; }
  function nextDay() { for (var d = 1; d <= TOTAL; d++) if (!S.done[d]) return d; return null; }
  function today() { return ymd(new Date()); }
  function streak() {
    var d = new Date(), n = 0;
    if (!S.days[ymd(d)]) d = addDays(d, -1);
    while (S.days[ymd(d)]) { n++; d = addDays(d, -1); }
    return n;
  }
  function lastStudy() { var ks = Object.keys(S.days).sort(); return ks.length ? ks[ks.length - 1] : null; }
  function planDate(d) {
    // ngày dự kiến của một buổi chưa học, nếu từ giờ học đều mỗi tối
    var base = S.days[today()] ? addDays(new Date(), 1) : new Date(), k = 0;
    for (var i = 1; i < d; i++) if (!S.done[i]) k++;
    return addDays(base, k);
  }

  // ---------- âm thanh ----------
  var player = new Audio(), tok = 0;
  player.preload = 'auto';
  var PREVIEW = !!window.PREVIEW_PACK, PACK = {}, packWait = {};
  var BINS = window.AUDIO_INDEX || null;
  function loadPack(L) {
    if (!PREVIEW && BINS) {
      if (!packWait[L]) packWait[L] = fetch('audio-' + L + '.bin').then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (ab) {
        var idx = BINS[L] || {};
        Object.keys(idx).forEach(function (k) { PACK[k] = URL.createObjectURL(new Blob([ab.slice(idx[k][0], idx[k][0] + idx[k][1])], { type: 'audio/mpeg' })); });
      }).catch(function () { delete packWait[L]; });
      return packWait[L];
    }
    if (!PREVIEW) return Promise.resolve();
    if (!packWait[L]) packWait[L] = fetch('pack/' + L + '.json').then(function (r) { return r.json(); }).then(function (o) {
      Object.keys(o).forEach(function (k) {
        var bin = atob(o[k]), u = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
        PACK[k] = URL.createObjectURL(new Blob([u], { type: 'audio/mpeg' }));
      });
    }).catch(function () { });
    return packWait[L];
  }
  var unlocked = false;
  function unlockAudio() {
    if (unlocked) return; unlocked = true;
    try { player.src = 'data:audio/wav;base64,UklGRrQBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YZABAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA'; var p = player.play(); if (p && p.catch) p.catch(function () { }); } catch (e) { }
  }
  function clearPlaying() {
    Array.prototype.forEach.call(document.querySelectorAll('.playing'), function (e) { e.classList.remove('playing'); });
    Array.prototype.forEach.call(document.querySelectorAll('.line.on'), function (e) { e.classList.remove('on'); });
  }
  function stopAudio() {
    tok++;
    try { player.pause(); } catch (e) { }
    if (window.speechSynthesis) try { speechSynthesis.cancel(); } catch (e) { }
    clearPlaying();
  }
  function speakFallback(text, cb) {
    if (!window.speechSynthesis || !text) return cb();
    try {
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US'; u.rate = S.speed < 1 ? 0.8 : 0.95; u.onend = cb; u.onerror = cb;
      speechSynthesis.speak(u);
    } catch (e) { cb(); }
  }
  function playClip(id, text) {
    return new Promise(function (res) {
      var my = tok, ended = false;
      function fin() { if (ended) return; ended = true; player.onended = player.onerror = null; res(my === tok); }
      player.onended = fin;
      player.onerror = function () { if (my !== tok) return fin(); speakFallback(text, fin); };
      function start(src) {
        if (my !== tok) return fin();
        player.src = src;
        player.defaultPlaybackRate = S.speed; player.playbackRate = S.speed;
        var p = player.play();
        if (p && p.catch) p.catch(function (err) {
          if (my !== tok || (err && err.name === 'NotAllowedError')) return fin();
          if (err && err.name === 'AbortError') return; // đang tải lại, chờ onerror/onended
          speakFallback(text, fin);
        });
      }
      if (!PREVIEW && !BINS) start('audio/' + id + '.mp3');
      else if (PACK[id]) start(PACK[id]);
      else loadPack(id.split('_')[0]).then(function () { if (PACK[id]) start(PACK[id]); else if (my === tok) speakFallback(text, fin); else fin(); });
    });
  }
  function playOne(btn, id, text) {
    stopAudio();
    if (btn) btn.classList.add('playing');
    return playClip(id, text).then(function (ok) { if (ok && btn) btn.classList.remove('playing'); return ok; });
  }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  async function playSeq(items, onIdx) {
    stopAudio(); var my = tok;
    for (var i = 0; i < items.length; i++) {
      if (my !== tok) return false;
      onIdx(i);
      var ok = await playClip(items[i][0], items[i][1]);
      if (!ok) return false;
      await sleep(280);
    }
    onIdx(-1);
    return my === tok;
  }
  function speedChips(onChange) {
    var wrap = h('div', { class: 'tools' });
    [[0.85, 'Đọc chậm'], [1, 'Tốc độ thường']].forEach(function (o) {
      wrap.appendChild(h('button', { class: 'chip' + (S.speed === o[0] ? ' on' : ''), onclick: function () { S.speed = o[0]; save(); Array.prototype.forEach.call(wrap.children, function (c) { c.classList.remove('on'); }); this.classList.add('on'); if (onChange) onChange(); } }, o[1]));
    });
    return wrap;
  }

  // ---------- ghi âm + chấm điểm ----------
  var REC = null;
  function recSupport() {
    if (PREVIEW) return { mr: false, sr: false };
    var mr = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
    var sr = !!SR && (!IOS || S.iosScore);
    if (IOS && S.iosScore && SR) mr = false; // iPhone: micro chỉ dùng được cho một việc mỗi lúc
    return { mr: mr, sr: sr };
  }
  async function startRec(onState, onDone) {
    stopAudio();
    var sup = recSupport();
    if (!sup.mr && !sup.sr) return onDone({ error: 'nosupport' });
    var r = { chunks: [], alts: [], url: null, finished: false, mrDone: !sup.mr, srDone: !sup.sr, gotResult: false };
    REC = r;
    r.finish = function () {
      if (r.finished) return; r.finished = true; clearTimeout(r.timer); clearTimeout(r.timer2);
      if (REC === r) REC = null;
      onDone({ url: r.url, alts: r.alts, scored: sup.sr });
    };
    function maybe() { if (r.mrDone && r.srDone) r.finish(); }
    if (sup.mr) {
      onState('asking');
      try { r.stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
      catch (e) { REC = null; return onDone({ error: 'denied' }); }
      if (r.finished) { r.stream.getTracks().forEach(function (t) { t.stop(); }); return; }
      try { r.mr = new MediaRecorder(r.stream); } catch (e) { r.stream.getTracks().forEach(function (t) { t.stop(); }); REC = null; return onDone({ error: 'nosupport' }); }
      r.mr.ondataavailable = function (e) { if (e.data && e.data.size) r.chunks.push(e.data); };
      r.mr.onstop = function () {
        r.stream.getTracks().forEach(function (t) { t.stop(); });
        if (r.chunks.length) r.url = URL.createObjectURL(new Blob(r.chunks, { type: r.mr.mimeType || 'audio/mp4' }));
        r.mrDone = true; maybe();
      };
      r.mr.start();
    }
    if (sup.sr) {
      try {
        var sr = new SR(); r.sr = sr;
        sr.lang = 'en-US'; sr.interimResults = false; sr.maxAlternatives = 3; sr.continuous = false;
        sr.onresult = function (ev) {
          for (var i = 0; i < ev.results.length; i++) for (var j = 0; j < ev.results[i].length; j++) r.alts.push(ev.results[i][j].transcript);
          r.gotResult = true;
        };
        sr.onerror = function () { };
        sr.onend = function () {
          r.srDone = true;
          if (r.gotResult && r.mr && r.mr.state === 'recording') { try { r.mr.stop(); } catch (e) { } }
          else if (!r.mr && !r.gotResult) { /* iPhone chỉ chấm điểm: kết thúc luôn */ }
          maybe();
        };
        sr.start();
      } catch (e) { r.srDone = true; if (!sup.mr) { REC = null; return onDone({ error: 'nosupport' }); } }
    }
    onState('rec');
    r.timer = setTimeout(stopRec, 12000);
  }
  function stopRec() {
    var r = REC; if (!r || r.finished) return;
    try { if (r.mr && r.mr.state === 'recording') r.mr.stop(); } catch (e) { }
    try { if (r.sr) r.sr.stop(); } catch (e) { }
    r.timer2 = setTimeout(function () { r.finish(); }, 2500);
  }
  function abortRec() {
    var r = REC; if (!r) return; REC = null; r.finished = true; clearTimeout(r.timer); clearTimeout(r.timer2);
    try { if (r.mr && r.mr.state === 'recording') { r.mr.onstop = null; r.mr.stop(); } } catch (e) { }
    try { if (r.stream) r.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) { }
    try { if (r.sr) r.sr.abort(); } catch (e) { }
  }
  var EXPAND = { "i'm": 'i am', "i'll": 'i will', "we'll": 'we will', "let's": 'let us', "that's": 'that is', "it's": 'it is', "don't": 'do not', "can't": 'can not', 'cannot': 'can not', "what's": 'what is', "there's": 'there is', "customer's": 'customers', "borrower's": 'borrowers', "company's": 'companys', 'mister': 'mr', 'miss': 'ms', 'mrs': 'ms', '1': 'one', '2': 'two', '3': 'three', '4': 'four', '5': 'five', '10': 'ten', '15': 'fifteen', '20': 'twenty', '30': 'thirty', 'okay': 'ok' };
  function tokens(word) {
    var w = word.toLowerCase().replace(/[’`]/g, "'").replace(/[^a-z0-9']/g, '');
    if (!w) return [];
    if (EXPAND[w]) w = EXPAND[w];
    return w.replace(/'/g, '').split(' ');
  }
  function scoreSay(target, alts) {
    var words = target.split(/\s+/), tks = [], owner = [];
    words.forEach(function (w, i) { tokens(w).forEach(function (t) { tks.push(t); owner.push(i); }); });
    var best = { n: -1, hit: [] };
    alts.forEach(function (alt) {
      var a = []; alt.split(/\s+/).forEach(function (w) { a = a.concat(tokens(w)); });
      var n = tks.length, m = a.length, dp = [], i, j;
      for (i = 0; i <= n; i++) { dp.push(new Array(m + 1).fill(0)); }
      for (i = 1; i <= n; i++) for (j = 1; j <= m; j++) dp[i][j] = tks[i - 1] === a[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
      if (dp[n][m] > best.n) {
        var hit = new Array(n).fill(false); i = n; j = m;
        while (i > 0 && j > 0) { if (tks[i - 1] === a[j - 1]) { hit[i - 1] = true; i--; j--; } else if (dp[i - 1][j] >= dp[i][j - 1]) i--; else j--; }
        best = { n: dp[n][m], hit: hit };
      }
    });
    var wordHit = words.map(function () { return true; });
    best.hit.forEach(function (ok, k) { if (!ok) wordHit[owner[k]] = false; });
    return { pct: tks.length ? Math.round(100 * Math.max(best.n, 0) / tks.length) : 0, words: words, wordHit: wordHit };
  }

  // ---------- khung trang ----------
  var app = document.getElementById('app'), tabs = document.getElementById('tabs'), modal = document.getElementById('modal');
  var view = 'home';
  var TABS = [['home', 'Hôm nay', 'home'], ['plan', 'Lộ trình', 'plan'], ['words', 'Sổ từ', 'book'], ['progress', 'Tiến độ', 'chart']];
  function go(v) { view = v; try { history.replaceState(null, '', '#' + v); } catch (e) { } render(); window.scrollTo(0, 0); }
  function render() {
    stopAudio();
    if (needSetup() && !S.start) return renderSetup();
    if (!S.start) { tabs.hidden = true; return renderWelcome(); }
    tabs.hidden = false; tabs.innerHTML = '';
    TABS.forEach(function (t) {
      tabs.appendChild(h('button', { class: view === t[0] ? 'on' : '', 'aria-current': view === t[0] ? 'page' : null, onclick: function () { go(t[0]); } }, icon(t[2]), t[1]));
    });
    app.innerHTML = '';
    ({ home: renderHome, plan: renderPlan, words: renderWords, progress: renderProgress }[view] || renderHome)();
  }
  function topBar() {
    return h('div', { class: 'top' },
      h('div', { class: 'brand' }, h('i'), 'Tiếng Anh mỗi tối'),
      h('button', { class: 'icon-btn', 'aria-label': 'Cài đặt', onclick: openSettings }, icon('gear')));
  }
  function openSheet(el) { modal.innerHTML = ''; modal.appendChild(h('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true' }, el)); modal.hidden = false; }
  function closeSheet() { modal.hidden = true; modal.innerHTML = ''; }
  modal.addEventListener('click', function (e) { if (e.target === modal) closeSheet(); });
  function ask(title, text, yes, cb) {
    openSheet(h('div', null, h('h2', null, title), h('p', { class: 'sub' }, text),
      h('button', { class: 'btn', onclick: function () { closeSheet(); cb(); } }, yes),
      h('button', { class: 'btn ghost', onclick: closeSheet }, 'Thôi, quay lại')));
  }
  function seg(options, value, onPick) {
    var w = h('div', { class: 'seg' });
    options.forEach(function (o) {
      w.appendChild(h('button', { type: 'button', class: o[0] === value ? 'on' : '', onclick: function () { Array.prototype.forEach.call(w.children, function (c) { c.classList.remove('on'); }); this.classList.add('on'); onPick(o[0]); } }, o[1]));
    });
    return w;
  }
  var TIMES = ['19:30', '20:00', '20:30', '21:00', '21:30', '22:00'];
  function timeSelect() {
    var s = h('select', { id: 'f-time', onchange: function () { S.remind = this.value; save(); carry(); var hn = document.getElementById('r2hint'); if (hn) hn.textContent = remindHint(); } });
    TIMES.forEach(function (t) { s.appendChild(h('option', { value: t, selected: S.remind === t }, t.replace(':', ' giờ '))); });
    return s;
  }
  var SLUG = { 'mẹ': 'me', 'chị': 'chi', 'cô': 'co' };
  function icsHref() { return 'nhac-' + SLUG[S.addr] + '-' + S.remind.replace(':', '') + (S.remind2 ? '-2' : '') + '.ics'; }
  function plus45(t) { var p = t.split(':'), m = +p[0] * 60 + +p[1] + 45; return Math.floor(m / 60) + ':' + pad(m % 60); }
  function remindText() { return S.remind + (S.remind2 ? ' và ' + plus45(S.remind) : ''); }
  function icsLink(cls, label) {
    if (PREVIEW) return h('p', { style: 'margin:0;font-weight:600' }, 'Mở ứng dụng Đồng hồ, đặt báo thức lặp lại mỗi ngày lúc ' + S.remind + '.');
    return h('a', { class: cls || 'btn quiet', href: icsHref(), onclick: function () { this.href = icsHref(); S.remindSet = true; save(); carry(); setTimeout(render, 800); } }, label || 'Thêm lịch nhắc vào điện thoại');
  }
  function remindSeg() {
    return seg([[false, 'Nhắc 1 lần'], [true, 'Nhắc 2 lần']], S.remind2, function (v) { S.remind2 = v; save(); carry(); var hn = document.getElementById('r2hint'); if (hn) hn.textContent = remindHint(); });
  }
  function remindHint() { return S.remind2 ? 'Điện thoại báo lúc ' + S.remind + ', rồi nhắc lại lúc ' + plus45(S.remind) + '.' : 'Điện thoại báo một lần lúc ' + S.remind + '.'; }
  // mang cài đặt từ Safari sang biểu tượng trên màn hình chính (iPhone dùng địa chỉ trang hiện tại)
  function carry() {
    if (STANDALONE || PREVIEW) return;
    try {
      var q = 's=' + encodeURIComponent(JSON.stringify({ a: S.addr, n: S.name, r: S.remind, r2: S.remind2, rs: S.remindSet }));
      history.replaceState(null, '', location.pathname + '?' + q);
    } catch (e) { }
  }
  function takeCarry() {
    var m = /[?&]s=([^&#]+)/.exec(location.search);
    if (!m) return false;
    try {
      var o = JSON.parse(decodeURIComponent(m[1]));
      if (!S.start) {
        if (ME[o.a]) S.addr = o.a;
        if (typeof o.n === 'string') S.name = o.n.slice(0, 30);
        if (TIMES.indexOf(o.r) >= 0) S.remind = o.r;
        S.remind2 = !!o.r2; S.remindSet = !!o.rs;
        if (STANDALONE) { S.start = today(); save(); return true; }
        save();
      }
    } catch (e) { }
    return false;
  }

  // ---------- cài đặt trên iPhone (Safari) ----------
  var SHARE_SVG = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-4px"><path d="M12 3v12M7.5 7.5L12 3l4.5 4.5"/><path d="M6 11H5a1 1 0 00-1 1v8a1 1 0 001 1h14a1 1 0 001-1v-8a1 1 0 00-1-1h-1"/></svg>';
  function needSetup() { return IOS && !STANDALONE && !PREVIEW && !S.skipInstall; }
  function renderSetup() {
    app.innerHTML = ''; tabs.hidden = true;
    carry();
    var nameIn = h('input', { type: 'text', id: 'f-name', placeholder: 'Ví dụ: Lan', autocomplete: 'given-name', value: S.name, onchange: function () { S.name = this.value.trim(); save(); carry(); } });
    var tsel = timeSelect(); tsel.addEventListener('change', function () { carry(); var hn = document.getElementById('r2hint'); if (hn) hn.textContent = remindHint(); });
    var done1 = S.remindSet;
    app.appendChild(h('div', { class: 'welcome' },
      h('div', { class: 'brand', style: 'margin-bottom:20px' }, h('i'), 'Tiếng Anh mỗi tối'),
      h('h1', null, 'Cài đặt một lần, khoảng 1 phút'),
      h('p', { class: 'lead' }, 'Xong hai bước này, tối nào điện thoại cũng tự nhắc giờ học, và web nằm ngay trên màn hình chính như một ứng dụng.'),
      h('section', { class: 'step' + (done1 ? ' ok' : '') },
        h('div', { class: 'step-h' }, h('span', { class: 'step-n' }, done1 ? '✓' : '1'), h('h2', null, 'Bật nhắc học mỗi tối')),
        h('div', { class: 'field' }, h('div', { class: 'lab' }, 'Web nên xưng hô thế nào?'),
          seg([['mẹ', 'Gọi là mẹ'], ['chị', 'Gọi là chị'], ['cô', 'Gọi là cô']], S.addr, function (v) { S.addr = v; save(); carry(); })),
        h('div', { class: 'field' }, h('label', { for: 'f-name' }, 'Tên gọi (không bắt buộc)'), nameIn),
        h('div', { class: 'field' }, h('label', { for: 'f-time' }, 'Giờ học mỗi tối'), tsel),
        h('div', { class: 'field' }, h('div', { class: 'lab' }, 'Số lần nhắc'), remindSeg(), h('p', { class: 'hint', id: 'r2hint' }, remindHint())),
        icsLink(done1 ? 'btn ghost' : 'btn', done1 ? 'Thêm lại lịch nhắc' : 'Thêm lịch nhắc vào điện thoại'),
        h('p', { class: 'hint', style: 'margin-top:10px' }, 'Điện thoại sẽ mở một sự kiện lịch. Bấm «Thêm vào Lịch» (Add to Calendar) là xong.')),
      h('section', { class: 'step' },
        h('div', { class: 'step-h' }, h('span', { class: 'step-n' }, '2'), h('h2', null, 'Đưa web ra màn hình chính')),
        h('ol', { class: 'howto' },
          h('li', { html: 'Bấm nút <b>Chia sẻ</b> ' + SHARE_SVG + ' ở thanh dưới của Safari. Nếu không thấy, bấm nút <b>···</b> trước rồi chọn <b>Chia sẻ</b>.' }),
          h('li', { html: 'Kéo xuống, chọn <b>Thêm vào MH chính</b> (Add to Home Screen).' }),
          h('li', { html: 'Bấm <b>Thêm</b> ở góc trên bên phải.' })),
        h('div', { class: 'appicon' }, h('img', { src: 'icon-180.png', alt: '', width: 60, height: 60 }), h('p', null, 'Từ giờ mở web bằng biểu tượng con dấu đỏ này. Tiến độ học được giữ ở đó.'))),
      h('div', { style: 'text-align:center;margin-top:6px' }, h('button', { class: 'link', onclick: function () { S.name = nameIn.value.trim(); S.skipInstall = true; save(); render(); } }, 'Bỏ qua, học luôn trên Safari'))));
  }

  // ---------- chào mừng ----------
  function renderWelcome() {
    app.innerHTML = '';
    var nameIn = h('input', { type: 'text', id: 'f-name', placeholder: 'Ví dụ: Lan', autocomplete: 'given-name', value: S.name });
    app.appendChild(h('div', { class: 'welcome' },
      h('div', { class: 'brand', style: 'margin-bottom:22px' }, h('i'), 'Tiếng Anh mỗi tối'),
      h('h1', null, 'Mỗi tối 15 phút tiếng Anh pháp chế và ngân hàng'),
      h('p', { class: 'lead' }, 'Nghe người nước ngoài nói, tập đáp lại, đọc điều khoản hợp đồng. Mỗi buổi học xong được đóng một con dấu đỏ.'),
      h('div', { class: 'field' }, h('div', { class: 'lab' }, 'Web nên xưng hô thế nào?'),
        seg([['mẹ', 'Gọi là mẹ'], ['chị', 'Gọi là chị'], ['cô', 'Gọi là cô']], S.addr, function (v) { S.addr = v; })),
      h('div', { class: 'field' }, h('label', { for: 'f-name' }, 'Tên gọi (không bắt buộc)'), nameIn),
      h('div', { class: 'field' }, h('label', { for: 'f-time' }, 'Giờ học mỗi tối'), timeSelect(),
        h('p', { class: 'hint' }, 'Giờ này dùng để đặt lịch nhắc trên điện thoại.')),
      h('button', { class: 'btn', onclick: function () { S.name = nameIn.value.trim(); S.start = today(); save(); view = 'home'; render(); } }, 'Bắt đầu học')));
  }

  // ---------- lời nhắc, cổ vũ ----------
  function coach() {
    var nd = nextDay(), st = streak(), hr = new Date().getHours(), n = doneCount(), last = lastStudy();
    if (nd === null) return ['{You} đã học hết 28 buổi của tháng đầu tiên!', '{Me} phục {you} thật đấy. Trong lúc chờ chặng tiếp theo, {you} mở lại bài nào để ôn cũng được.'];
    if (S.days[today()]) {
      if (st >= 7 && st % 7 === 0) return [st + ' ngày liên tiếp rồi {you} ơi!', 'Tròn ' + (st / 7) + ' tuần không nghỉ buổi nào. Tối mai mình giữ chuỗi này nhé.'];
      if (st === 3) return ['Ba ngày liên tiếp, {you} vào guồng rồi đấy.', 'Hôm nay xong rồi, {you} nghỉ ngơi đi. Tối mai lại 15 phút thôi.'];
      return ['Hôm nay {you} học xong rồi.', 'Con dấu đã đóng. Tối mai mình học tiếp nhé, chỉ 15 phút thôi.'];
    }
    if (n === 0) return ['Chào ' + you() + ', mình bắt đầu buổi đầu tiên nhé.', 'Chỉ khoảng 15 phút: vài từ mới, một đoạn hội thoại, bốn câu để nói và một đoạn đọc ngắn.'];
    var missed = last ? dayDiff(last, today()) - 1 : 0;
    if (missed >= 5) return ['Lâu rồi {me} chưa thấy {you} học.', '{You} nghỉ ' + missed + ' ngày rồi. Tối nay mình làm đúng một bài thôi, bài vẫn chờ {you} ở chỗ cũ.'];
    if (missed >= 2) return ['{You} nghỉ ' + missed + ' ngày rồi đấy.', 'Không sao cả. Mở lại một bài 15 phút là vào guồng ngay, {me} tin {you}.'];
    if (missed === 1) return ['Hôm qua {you} nghỉ một buổi.', 'Chuyện bình thường thôi. Tối nay mình học bù nhẹ nhàng nhé.'];
    if (hr >= 18) return ['Đến giờ học rồi {you} ơi.', '{You} đang có chuỗi ' + st + ' ngày liên tiếp. Học xong bài này là thêm một con dấu.'];
    return ['Tối nay {you} có một bài ngắn.', 'Chuỗi ' + st + ' ngày liên tiếp đang chờ {you} nối dài. Hẹn {you} lúc ' + S.remind + '.'];
  }

  // ---------- trang Hôm nay ----------
  function partsRow(info) {
    var p = info.type === 'lesson' ? [['6 từ', 'Từ vựng'], ['1 hội thoại', 'Nghe'], ['4 câu', 'Nói'], ['1 đoạn', 'Đọc']]
      : info.type === 'review' ? [['10 câu', 'Từ vựng'], ['1 hội thoại', 'Nghe'], ['4 câu', 'Nói'], ['10 phút', 'Thời gian']]
        : [['6 câu', 'Từ vựng'], ['3 câu', 'Nghe'], ['3 câu', 'Đọc'], ['7 phút', 'Thời gian']];
    return h('div', { class: 'parts' }, p.map(function (x) { return h('div', null, h('b', null, x[0]), x[1]); }));
  }
  function weekStrip() {
    var now = new Date(), mon = addDays(now, -((now.getDay() + 6) % 7)), w = h('div', { class: 'week' });
    for (var i = 0; i < 7; i++) {
      var d = addDays(mon, i), k = ymd(d), cls = 'wd' + (S.days[k] ? ' hit' : '') + (k === today() ? ' today' : '');
      w.appendChild(h('div', { class: cls }, WD[d.getDay()], h('span', { 'aria-label': S.days[k] ? 'đã học' : null }, d.getDate())));
    }
    return w;
  }
  function renderHome() {
    var c = coach(), nd = nextDay(), doneToday = !!S.days[today()], st = streak();
    app.appendChild(topBar());
    app.appendChild(h('h1', { class: 'hello' }, T(c[0])));
    app.appendChild(h('p', { class: 'hello-sub' }, T(c[1])));
    if (nd) {
      var info = dayInfo(nd), resume = S.cur && S.cur.d === nd && S.cur.i > 0;
      app.appendChild(h('section', { class: 'slip' },
        h('p', { class: 'no' }, (doneToday ? 'Bài kế tiếp: buổi ' : 'Buổi ') + nd + ' trên ' + TOTAL + ', tuần ' + (info.w + 1)),
        h('h2', null, info.title), h('p', { class: 'en' }, info.en), h('p', { class: 'goal' }, info.goal), partsRow(info),
        h('button', { class: 'btn' + (doneToday ? ' ghost' : ''), onclick: function () { openDay(nd); } }, resume ? 'Học tiếp bài đang dở' : doneToday ? 'Học thêm bài này luôn' : 'Bắt đầu bài hôm nay')));
    }
    app.appendChild(h('div', { class: 'block' }, h('h3', null, 'Tuần này'), weekStrip()));
    app.appendChild(h('div', { class: 'facts' },
      h('div', { class: 'fact' }, h('b', null, st), h('span', null, 'ngày liên tiếp')),
      h('div', { class: 'fact' }, h('b', null, doneCount() + '/' + TOTAL), h('span', null, 'buổi đã đóng dấu'))));
    if (doneToday) app.appendChild(h('div', { class: 'block' }, h('button', { class: 'btn quiet', onclick: shareProgress }, S.addr === 'mẹ' ? 'Khoe với con hôm nay đã học' : 'Chia sẻ kết quả hôm nay')));
    if (IOS && !STANDALONE && !PREVIEW) app.appendChild(h('div', { class: 'note' },
      h('p', null, T('Mẹo: đưa web ra màn hình chính để mở một chạm và không bị mất tiến độ.')),
      h('button', { class: 'btn quiet', onclick: function () { S.skipInstall = false; save(); openInstall(); } }, 'Xem cách làm')));
    if (!S.remindSet) app.appendChild(h('div', { class: 'note warn' },
      h('p', null, T('{You} chưa bật nhắc học. Đến giờ điện thoại sẽ báo, đỡ phải nhớ.')),
      h('div', { class: 'field', style: 'margin-bottom:12px' }, remindSeg(), h('p', { class: 'hint', id: 'r2hint' }, remindHint())),
      icsLink('btn')));
    else app.appendChild(h('p', { class: 'remind-line' }, 'Nhắc học mỗi tối lúc ' + remindText() + '.'));
  }
  function shareText() {
    var n = doneCount(), st = streak(), who = S.addr === 'mẹ' ? 'Mẹ' : 'Mình', last = 0;
    for (var d = 1; d <= TOTAL; d++) if (S.done[d] && S.done[d].date === today()) last = d;
    var s = who + ' vừa học xong ' + (last ? 'buổi ' + last + ' «' + dayInfo(last).title + '»' : n + ' buổi') + ' tiếng Anh pháp chế. Đã đóng ' + n + '/' + TOTAL + ' con dấu';
    if (st >= 2) s += ', ' + st + ' ngày liên tiếp';
    return s + '.';
  }
  function shareProgress() {
    var text = shareText();
    if (navigator.share) { navigator.share({ text: text }).catch(function () { }); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { toast('Đã sao chép. Dán vào Zalo để gửi.'); }, function () { toast(text); });
    else toast(text);
  }

  function openInstall() {
    openSheet(h('div', null, h('h2', null, 'Đưa web ra màn hình chính'),
      h('ol', { class: 'howto' },
        h('li', { html: 'Bấm nút <b>Chia sẻ</b> ' + SHARE_SVG + ' ở thanh dưới của Safari. Nếu không thấy, bấm nút <b>···</b> trước rồi chọn <b>Chia sẻ</b>.' }),
        h('li', { html: 'Kéo xuống, chọn <b>Thêm vào MH chính</b> (Add to Home Screen).' }),
        h('li', { html: 'Bấm <b>Thêm</b> ở góc trên bên phải.' })),
      h('p', { class: 'sub' }, 'Biểu tượng trên màn hình chính là một bản riêng: lần đầu mở sẽ bắt đầu lại từ buổi 1. Nếu đã học vài buổi ở đây, vào Cài đặt > Lấy link sao lưu rồi mở link đó trong biểu tượng mới.'),
      h('button', { class: 'btn', onclick: closeSheet }, 'Đã hiểu')));
    carry();
  }

  // ---------- Lộ trình ----------
  function renderPlan() {
    var nd = nextDay(), left = TOTAL - doneCount();
    app.appendChild(topBar());
    app.appendChild(h('h1', { class: 'page-title' }, 'Lộ trình tháng đầu tiên'));
    app.appendChild(h('p', { class: 'page-sub' }, left ? T('Còn ' + left + ' buổi. Học đều mỗi tối thì {you} xong vào ' + niceDate(planDate(TOTAL)) + '.') : 'Đã hoàn thành cả 28 buổi.'));
    COURSE.forEach(function (wk, w) {
      var box = h('section', { class: 'wk' }, h('h3', null, 'Tuần ' + (w + 1) + ': ' + wk.title), h('p', { class: 'wk-sub' }, '5 bài mới, 1 buổi ôn tập, 1 bài kiểm tra nhỏ'));
      for (var p = 0; p < 7; p++) (function (d) {
        var info = dayInfo(d), rec = S.done[d], state = rec ? 'done' : d === nd ? 'next' : 'locked';
        var when = rec ? 'Đã học ' + niceDate(parseYmd(rec.date)) : 'Dự kiến ' + niceDate(planDate(d));
        box.appendChild(h('button', {
          class: 'day ' + state, 'aria-disabled': state === 'locked' ? 'true' : null,
          onclick: function () { if (state === 'locked') return toast('Học xong buổi ' + nd + ' là mở được bài này.'); openDay(d); }
        }, h('span', { class: 'mark' }, d), h('span', { class: 'grow' }, h('div', { class: 'tt' }, info.title), h('div', { class: 'dd' }, when + (state === 'next' ? ', bài kế tiếp' : '')))));
      })(w * 7 + p + 1);
      app.appendChild(box);
    });
  }

  // ---------- Sổ từ ----------
  function renderWords() {
    var showAll = false, q = '';
    app.appendChild(topBar());
    app.appendChild(h('h1', { class: 'page-title' }, 'Sổ từ'));
    var sub = h('p', { class: 'page-sub' }), list = h('div'), toggle = h('button', { class: 'link', onclick: function () { showAll = !showAll; draw(); } });
    var input = h('input', { class: 'search', type: 'search', placeholder: 'Tìm từ tiếng Anh hoặc nghĩa tiếng Việt', 'aria-label': 'Tìm từ', oninput: function () { q = this.value.trim().toLowerCase(); draw(); } });
    app.appendChild(sub); app.appendChild(input); app.appendChild(list); app.appendChild(toggle);
    function draw() {
      var rows = [];
      COURSE.forEach(function (wk, w) {
        wk.lessons.forEach(function (L, p) {
          var d = w * 7 + p + 1;
          if (!showAll && !S.done[d]) return;
          L.vocab.forEach(function (v, i) { rows.push({ en: v[0], vi: v[1], id: L.id + '_v' + i }); });
        });
      });
      var learned = 0; for (var d = 1; d <= TOTAL; d++) if (S.done[d] && dayInfo(d).type === 'lesson') learned += 6;
      sub.textContent = learned ? T('{You} đã học ' + learned + ' trên 120 từ. Chạm vào loa để nghe lại.') : 'Học xong bài đầu tiên là sổ có ngay 6 từ.';
      toggle.textContent = showAll ? 'Chỉ xem các từ đã học' : 'Xem trước cả 120 từ của tháng';
      if (q) rows = rows.filter(function (r) { return r.en.toLowerCase().indexOf(q) >= 0 || r.vi.toLowerCase().indexOf(q) >= 0; });
      list.innerHTML = '';
      if (!rows.length) list.appendChild(h('p', { class: 'page-sub' }, q ? 'Không tìm thấy từ nào khớp.' : 'Chưa có từ nào trong sổ.'));
      rows.forEach(function (r) {
        var b = h('button', { class: 'spk', 'aria-label': 'Nghe ' + r.en, onclick: function () { unlockAudio(); playOne(b, r.id, r.en); } }, icon('spk'));
        list.appendChild(h('div', { class: 'word-row' }, h('div', { class: 'grow' }, h('div', { class: 'w' }, r.en), h('div', { class: 'm' }, r.vi)), b));
      });
    }
    draw();
  }

  // ---------- Tiến độ ----------
  function totals() {
    var t = { v: [0, 0], l: [0, 0], r: [0, 0], s: [], n: 0 };
    Object.keys(S.done).forEach(function (d) {
      var x = S.done[d];
      ['v', 'l', 'r'].forEach(function (k) { if (x[k]) { t[k][0] += x[k][0]; t[k][1] += x[k][1]; } });
      if (typeof x.s === 'number') t.s.push(x.s);
      t.n += x.n || 0;
    });
    return t;
  }
  function skillBar(name, pct, note) {
    return h('div', { class: 'skill' }, h('div', { class: 'row' }, h('b', null, name), h('span', null, note)),
      h('div', { class: 'bar', role: 'img', 'aria-label': name + ' ' + note }, h('i', { style: 'width:' + Math.max(0, Math.min(100, pct)) + '%' })));
  }
  function pctOf(a) { return a[1] ? Math.round(100 * a[0] / a[1]) : 0; }
  function renderProgress() {
    var t = totals(), st = streak(), n = doneCount();
    if (st > (S.best || 0)) { S.best = st; save(); }
    app.appendChild(topBar());
    app.appendChild(h('h1', { class: 'page-title' }, 'Tiến độ'));
    app.appendChild(h('p', { class: 'page-sub' }, n ? T('{You} đã đi được ' + Math.round(100 * n / TOTAL) + '% chặng đường tháng đầu.') : 'Chưa có buổi nào. Buổi đầu tiên chỉ mất 15 phút.'));
    app.appendChild(h('div', { class: 'facts', style: 'margin-top:0' },
      h('div', { class: 'fact' }, h('b', null, st), h('span', null, 'ngày liên tiếp')),
      h('div', { class: 'fact' }, h('b', null, S.best || 0), h('span', null, 'chuỗi dài nhất')),
      h('div', { class: 'fact' }, h('b', null, n + '/' + TOTAL), h('span', null, 'buổi đã học')),
      h('div', { class: 'fact' }, h('b', null, Object.keys(S.days).length), h('span', null, 'ngày có học'))));
    var sp = t.s.length ? Math.round(t.s.reduce(function (a, b) { return a + b; }, 0) / t.s.length) : 0;
    app.appendChild(h('div', { class: 'block' }, h('h3', null, 'Từng kỹ năng'), h('div', { class: 'panel' },
      skillBar('Từ vựng', pctOf(t.v), t.v[1] ? 'đúng ' + t.v[0] + '/' + t.v[1] + ' câu' : 'chưa có dữ liệu'),
      skillBar('Nghe', pctOf(t.l), t.l[1] ? 'đúng ' + t.l[0] + '/' + t.l[1] + ' câu' : 'chưa có dữ liệu'),
      skillBar('Nói', t.s.length ? sp : Math.min(100, t.n * 4), t.s.length ? 'phát âm khớp ' + sp + '%' : t.n ? 'đã ghi âm ' + t.n + ' câu' : 'chưa có dữ liệu'),
      skillBar('Đọc', pctOf(t.r), t.r[1] ? 'đúng ' + t.r[0] + '/' + t.r[1] + ' câu' : 'chưa có dữ liệu'))));
    // lịch tháng
    var now = new Date(), first = new Date(now.getFullYear(), now.getMonth(), 1), dim = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    var cal = h('div', { class: 'cal' });
    ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].forEach(function (x) { cal.appendChild(h('div', { class: 'hd' }, x)); });
    for (var i = 0; i < (first.getDay() + 6) % 7; i++) cal.appendChild(h('div'));
    for (var d = 1; d <= dim; d++) { var k = ymd(new Date(now.getFullYear(), now.getMonth(), d)); cal.appendChild(h('div', { class: 'c' + (S.days[k] ? ' hit' : '') + (k === today() ? ' today' : '') }, d)); }
    app.appendChild(h('div', { class: 'block' }, h('h3', null, 'Tháng ' + (now.getMonth() + 1) + ': ngày nào đã đóng dấu'), h('div', { class: 'panel' }, cal)));
    if (n) app.appendChild(h('div', { class: 'block' }, h('button', { class: 'btn quiet', onclick: shareProgress }, S.addr === 'mẹ' ? 'Gửi kết quả cho con xem' : 'Chia sẻ kết quả')));
  }

  // ---------- Cài đặt ----------
  function backupLink() {
    var data = btoa(unescape(encodeURIComponent(JSON.stringify(S))));
    return location.href.split('#')[0] + '#p=' + data;
  }
  function openSettings() {
    var nameIn = h('input', { type: 'text', id: 's-name', value: S.name, placeholder: 'Ví dụ: Lan', onchange: function () { S.name = this.value.trim(); save(); } });
    var box = h('div', null,
      h('h2', null, 'Cài đặt'), h('p', { class: 'sub' }, 'Thay đổi được lưu ngay.'),
      h('div', { class: 'field' }, h('div', { class: 'lab' }, 'Độ khó'),
        seg([[1, 'Nhẹ nhàng'], [2, 'Thử thách']], S.level, function (v) { S.level = v; save(); }),
        h('p', { class: 'hint' }, 'Nhẹ nhàng: thấy nghĩa tiếng Việt và lời thoại bất cứ lúc nào. Thử thách: phải nghe và trả lời trước rồi mới được xem.')),
      h('div', { class: 'field' }, h('div', { class: 'lab' }, 'Tốc độ giọng đọc'),
        seg([[0.85, 'Chậm'], [1, 'Bình thường']], S.speed, function (v) { S.speed = v; save(); })),
      h('div', { class: 'field' }, h('label', { for: 'f-time' }, 'Nhắc học mỗi tối'), timeSelect(),
        h('div', { style: 'margin-top:10px' }, remindSeg()), h('p', { class: 'hint', id: 'r2hint' }, remindHint()),
        h('p', { class: 'hint' }, S.remindSet ? 'Đổi giờ hoặc số lần nhắc thì bấm nút dưới để thêm lịch mới, rồi xoá sự kiện «Đến giờ học tiếng Anh» cũ trong ứng dụng Lịch.' : 'Chưa bật nhắc học. Bấm nút dưới để thêm vào ứng dụng Lịch.'),
        PREVIEW ? null : h('div', { style: 'margin-top:10px' }, icsLink('btn quiet', 'Thêm lịch nhắc vào điện thoại'))),
      h('div', { class: 'field' }, h('div', { class: 'lab' }, 'Xưng hô'),
        seg([['mẹ', 'Mẹ'], ['chị', 'Chị'], ['cô', 'Cô']], S.addr, function (v) { S.addr = v; save(); })),
      h('div', { class: 'field' }, h('label', { for: 's-name' }, 'Tên gọi'), nameIn),
      IOS && !STANDALONE && !PREVIEW ? h('div', { class: 'field' }, h('button', { class: 'btn quiet', onclick: function () { closeSheet(); openInstall(); } }, 'Cách đưa web ra màn hình chính')) : null,
      IOS && SR ? h('div', { class: 'field' }, h('div', { class: 'lab' }, 'Phần Nói trên iPhone'),
        seg([[false, 'Ghi âm, nghe lại'], [true, 'Chấm điểm phát âm']], S.iosScore, function (v) { S.iosScore = v; save(); }),
        h('p', { class: 'hint' }, 'iPhone chỉ làm được một trong hai việc mỗi lần nói. Trên máy tính thì có cả hai.')) : null,
      PREVIEW ? null : h('div', { class: 'field' }, h('div', { class: 'lab' }, 'Sao lưu, chuyển sang máy khác'),
        h('p', { class: 'hint', style: 'margin:0 0 10px' }, 'Tiến độ lưu riêng trên từng máy. Sao chép đường link này rồi mở trên máy kia (hoặc gửi cho chính mình qua Zalo để giữ lại).'),
        h('button', { class: 'btn quiet', onclick: function () {
          var url = backupLink();
          if (navigator.share) navigator.share({ url: url }).catch(function () { });
          else if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { toast('Đã sao chép link sao lưu.'); }, function () { toast('Không sao chép được.'); });
        } }, 'Lấy link sao lưu tiến độ')),
      h('button', { class: 'btn', onclick: function () { closeSheet(); render(); } }, 'Xong'),
      h('div', { style: 'text-align:center;margin-top:8px' }, h('button', { class: 'link', onclick: function () {
        ask('Xoá hết tiến độ và học lại từ đầu?', 'Mọi con dấu và điểm số trên máy này sẽ mất, không lấy lại được.', 'Xoá và học lại từ đầu', function () { S = fresh(); save(); view = 'home'; render(); });
      } }, 'Học lại từ đầu')));
    openSheet(box);
  }

  // ---------- trình học bài ----------
  var P = null, lessonEl = null, bodyEl, footBtn;
  var HOA = 'Ms. Hoa';
  function wordQ(L, i, pool) {
    var v = L.vocab[i], wrong = pick(pool.filter(function (x) { return x !== v[1]; }), 2);
    return { t: 'mcq', sec: 'Từ vựng', skill: 'v', audio: L.id + '_v' + i, say: v[0], q: 'Nghe và chọn nghĩa đúng', opts: shuffle([v[1]].concat(wrong)), ans: v[1], reveal: v[0] };
  }
  function viQ(L, i, pool) {
    var v = L.vocab[i], wrong = pick(pool.filter(function (x) { return x !== v[0]; }), 2);
    return { t: 'mcq', sec: 'Từ vựng', skill: 'v', q: 'Từ nào có nghĩa là «' + v[1] + '»?', opts: shuffle([v[0]].concat(wrong)), ans: v[0], en: true, after: [L.id + '_v' + i, v[0]] };
  }
  function buildScreens(info) {
    var sc = [], Ls, all, pool;
    if (info.type === 'lesson') {
      var L = info.L; pool = L.vocab.map(function (v) { return v[1]; });
      L.vocab.forEach(function (v, i) { sc.push({ t: 'word', sec: 'Từ vựng', L: L, i: i }); });
      pick([0, 1, 2, 3, 4, 5], 4).forEach(function (i) { sc.push(wordQ(L, i, pool)); });
      sc.push({ t: 'listen', sec: 'Nghe', L: L });
      L.speak.forEach(function (s, i) { sc.push({ t: 'speak', sec: 'Nói', L: L, i: i, k: i, of: 4 }); });
      sc.push({ t: 'read', sec: 'Đọc', L: L });
    } else {
      Ls = COURSE[info.w].lessons; all = [];
      Ls.forEach(function (L) { L.vocab.forEach(function (v, i) { all.push({ L: L, i: i }); }); });
      var poolVi = all.map(function (x) { return x.L.vocab[x.i][1]; }), poolEn = all.map(function (x) { return x.L.vocab[x.i][0]; });
      if (info.type === 'review') {
        pick(all, 10).forEach(function (x, k) { sc.push(k % 2 ? viQ(x.L, x.i, poolEn) : wordQ(x.L, x.i, poolVi)); });
        sc.push({ t: 'listen', sec: 'Nghe', L: pick(Ls, 1)[0] });
        var sp = []; Ls.forEach(function (L) { L.speak.forEach(function (s, i) { sp.push({ L: L, i: i }); }); });
        pick(sp, 4).forEach(function (x, k) { sc.push({ t: 'speak', sec: 'Nói', L: x.L, i: x.i, k: k, of: 4 }); });
      } else {
        pick(all, 6).forEach(function (x, k) { sc.push(k % 2 ? viQ(x.L, x.i, poolEn) : wordQ(x.L, x.i, poolVi)); });
        var lines = []; Ls.forEach(function (L) { L.dialog.forEach(function (d, i) { if (d[1].split(' ').length >= 5) lines.push({ L: L, i: i, en: d[1], vi: d[2] }); }); });
        var lv = lines.map(function (x) { return x.vi; });
        pick(lines, 3).forEach(function (x) {
          sc.push({ t: 'mcq', sec: 'Nghe', skill: 'l', audio: x.L.id + '_d' + x.i, say: x.en, q: 'Nghe câu này và chọn nghĩa đúng', opts: shuffle([x.vi].concat(pick(lv.filter(function (v) { return v !== x.vi; }), 2))), ans: x.vi, reveal: x.en });
        });
        var ss = []; Ls.forEach(function (L) { L.speak.forEach(function (s) { ss.push(s); }); });
        var sv = ss.map(function (s) { return s[1]; });
        pick(ss, 3).forEach(function (s) {
          sc.push({ t: 'mcq', sec: 'Đọc', skill: 'r', text: s[0], q: 'Câu này nghĩa là gì?', opts: shuffle([s[1]].concat(pick(sv.filter(function (v) { return v !== s[1]; }), 2))), ans: s[1] });
        });
      }
    }
    sc.push({ t: 'finish', sec: 'Xong' });
    return sc;
  }
  function openDay(d) {
    var info = dayInfo(d);
    unlockAudio();
    if (info.L) loadPack(String(info.L.id)); else COURSE[info.w].lessons.forEach(function (L) { loadPack(String(L.id)); });
    P = { d: d, info: info, screens: buildScreens(info), i: 0, sc: { v: [0, 0], l: [0, 0], r: [0, 0], s: [] } };
    if (S.cur && S.cur.d === d && S.cur.i > 0 && S.cur.i < P.screens.length - 1) { P.i = S.cur.i; P.sc = S.cur.sc || P.sc; toast('Học tiếp từ chỗ đang dở.'); }
    lessonEl = h('div', { class: 'lesson' });
    document.body.appendChild(lessonEl);
    document.body.style.overflow = 'hidden';
    showScreen();
  }
  function closeLesson() {
    stopAudio(); abortRec();
    if (lessonEl) lessonEl.remove();
    lessonEl = null; P = null; document.body.style.overflow = '';
    render();
  }
  function setNext(ok, label) { if (!footBtn) return; footBtn.disabled = !ok; if (label) footBtn.textContent = label; }
  function nextScreen() {
    if (!P) return;
    P.i++; S.cur = { d: P.d, i: P.i, sc: P.sc }; save(); showScreen();
  }
  function showScreen() {
    stopAudio(); abortRec();
    Array.prototype.forEach.call(document.querySelectorAll('.toast'), function (t) { t.remove(); });
    var s = P.screens[P.i], n = P.screens.length - 1;
    lessonEl.innerHTML = '';
    lessonEl.appendChild(h('div', { class: 'l-top' },
      h('button', { class: 'icon-btn', 'aria-label': 'Đóng bài học', onclick: function () {
        if (s.t === 'finish') return closeLesson();
        ask('Tạm dừng bài học?', T('Phần đã làm được giữ lại, lần sau {you} học tiếp từ đúng chỗ này.'), 'Tạm dừng', closeLesson);
      } }, icon('x')),
      h('div', { class: 'l-prog', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': n, 'aria-valuenow': P.i }, h('i', { style: 'width:' + Math.round(100 * P.i / n) + '%' })),
      h('div', { class: 'sec' }, s.sec)));
    bodyEl = h('div', { class: 'l-in' });
    lessonEl.appendChild(h('div', { class: 'l-body' }, bodyEl));
    footBtn = null;
    if (s.t !== 'finish') {
      footBtn = h('button', { class: 'btn', onclick: nextScreen }, 'Tiếp tục');
      lessonEl.appendChild(h('div', { class: 'l-foot' }, h('div', { class: 'in' }, footBtn)));
    }
    ({ word: scrWord, mcq: scrMcq, listen: scrListen, speak: scrSpeak, read: scrRead, finish: scrFinish })[s.t](s);
  }
  var YES = ['Đúng rồi!', 'Chính xác!', 'Chuẩn luôn!', 'Giỏi quá!'];
  function mcqBlock(q, opts, ans, o, onAnswer) {
    var wrap = h('div', { class: 'qa' }), list = h('div', { class: 'opts' }), fb = h('div');
    if (q) wrap.appendChild(h('p', { class: 'qq' }, q));
    opts.forEach(function (text) {
      var b = h('button', { class: 'opt' + (o && o.en ? ' en' : ''), onclick: function () {
        var right = text === ans;
        Array.prototype.forEach.call(list.children, function (c) { c.disabled = true; if (c.textContent === ans) c.classList.add('right'); });
        if (!right) b.classList.add('wrong');
        fb.className = 'fb' + (right ? '' : ' no');
        fb.textContent = right ? pick(YES, 1)[0] : 'Chưa đúng, đáp án là câu tô xanh. Gặp lại vài lần là nhớ thôi.';
        if (o && o.reveal) { fb.appendChild(document.createTextNode(' ')); fb.appendChild(h('b', null, o.reveal)); }
        onAnswer(right);
      } }, text);
      list.appendChild(b);
    });
    wrap.appendChild(list); wrap.appendChild(fb);
    return wrap;
  }

  // -- từ vựng
  function scrWord(s) {
    var v = s.L.vocab[s.i], id = s.L.id;
    var big = h('button', { class: 'big-spk', 'aria-label': 'Nghe từ ' + v[0], onclick: function () { playOne(big, id + '_v' + s.i, v[0]); } }, icon('spk'));
    var exBtn = h('button', { class: 'spk', 'aria-label': 'Nghe câu ví dụ', onclick: function () { playOne(exBtn, id + '_x' + s.i, v[2]); } }, icon('spk'));
    var mean = h('div', { class: 'm' }, v[1]);
    var hide = S.level === 2 ? h('button', { class: 'hide', onclick: function () { hide.replaceWith(mean); } }, 'Chạm để xem nghĩa') : mean;
    bodyEl.appendChild(h('p', { class: 'kicker' }, 'Từ ' + (s.i + 1) + ' trên ' + s.L.vocab.length + '. Nghe, rồi đọc to theo một lần.'));
    bodyEl.appendChild(h('div', { class: 'wordcard' }, h('div', { class: 'w' }, v[0]), big, hide, h('div', { class: 'ex' }, h('p', null, v[2]), exBtn)));
    bodyEl.appendChild(speedChips());
    setNext(true, s.i === s.L.vocab.length - 1 ? 'Sang phần kiểm tra nhanh' : 'Từ tiếp theo');
    playOne(big, id + '_v' + s.i, v[0]);
  }
  // -- câu hỏi lựa chọn
  function scrMcq(s) {
    bodyEl.appendChild(h('h2', { class: 'q-title' }, s.q));
    if (s.audio) {
      var big = h('button', { class: 'big-spk', 'aria-label': 'Nghe lại', onclick: function () { playOne(big, s.audio, s.say); } }, icon('spk'));
      bodyEl.appendChild(h('div', { style: 'text-align:center;margin:6px 0 4px' }, big));
      playOne(big, s.audio, s.say);
    }
    if (s.text) bodyEl.appendChild(h('div', { class: 'doc' }, h('p', null, s.text)));
    bodyEl.appendChild(mcqBlock(null, s.opts, s.ans, { en: s.en, reveal: s.reveal }, function (right) {
      P.sc[s.skill][1]++; if (right) P.sc[s.skill][0]++;
      if (s.after) playOne(null, s.after[0], s.after[1]);
      setNext(true);
    }));
    setNext(false);
  }
  // -- nghe
  function scrListen(s) {
    var L = s.L, answered = 0, shown = false;
    var talk = h('div', { class: 'talk' }), els = [];
    L.dialog.forEach(function (d, i) {
      var el = h('button', { class: 'line ' + (d[0] === 'A' ? 'a' : 'b'), 'aria-label': 'Nghe câu ' + (i + 1), onclick: function () { playOne(el, L.id + '_d' + i, d[1]); } },
        h('div', { class: 'who' }, d[0] === 'A' ? L.a : HOA), h('span', { class: 'dots' }));
      els.push(el); talk.appendChild(el);
    });
    function reveal() {
      if (shown) return; shown = true;
      L.dialog.forEach(function (d, i) {
        var dots = els[i].querySelector('.dots'); if (dots) dots.remove();
        els[i].appendChild(h('div', { class: 't' }, d[1])); els[i].appendChild(h('div', { class: 'v' }, d[2]));
      });
      if (early) early.remove();
    }
    var playBtn = h('button', { class: 'big-spk', 'aria-label': 'Nghe cả đoạn hội thoại', onclick: function () {
      playBtn.classList.add('playing');
      playSeq(L.dialog.map(function (d, i) { return [L.id + '_d' + i, d[1]]; }), function (i) {
        els.forEach(function (e, k) { e.classList.toggle('on', k === i); });
        if (i === -1) playBtn.classList.remove('playing');
      });
    } }, icon('play'));
    var early = S.level === 1 ? h('button', { class: 'chip', onclick: reveal }, 'Xem lời thoại') : null;
    bodyEl.appendChild(h('div', { class: 'ctx' }, L.ctx));
    bodyEl.appendChild(h('div', { class: 'playrow' }, playBtn, h('div', { class: 'txt' }, h('b', null, 'Nghe hội thoại'), h('span', null, 'Nghe hai lần rồi hãy trả lời. Chạm từng ô để nghe riêng câu đó.'))));
    var tools = speedChips(); if (early) tools.appendChild(early);
    bodyEl.appendChild(tools);
    bodyEl.appendChild(talk);
    L.dq.forEach(function (q, qi) {
      bodyEl.appendChild(mcqBlock((qi + 1) + '. ' + q[0], shuffle(q[1]), q[1][0], null, function (right) {
        P.sc.l[1]++; if (right) P.sc.l[0]++;
        if (++answered === L.dq.length) { reveal(); setNext(true); toast('Lời thoại đã hiện ở trên, kéo lên để xem.'); }
      }));
    });
    setNext(false);
  }
  // -- nói
  function scrSpeak(s) {
    var item = s.L.speak[s.i], en = item[0], id = s.L.id + '_s' + s.i, mineUrl = null, mineAudio = null;
    var tEl = h('div', { class: 't' }, en), out = h('div');
    var model = h('button', { class: 'round', 'aria-label': 'Nghe giọng mẫu', onclick: function () { playOne(model, id, en); } }, icon('spk'));
    var mine = h('button', { class: 'round', disabled: true, 'aria-label': 'Nghe lại giọng mình', onclick: function () {
      stopAudio(); if (!mineUrl) return;
      if (mineAudio) mineAudio.pause();
      mineAudio = new Audio(mineUrl); mine.classList.add('playing');
      mineAudio.onended = mineAudio.onerror = function () { mine.classList.remove('playing'); };
      mineAudio.play().catch(function () { mine.classList.remove('playing'); });
    } }, icon('play'));
    var micLab = h('span', null, 'Bấm để nói');
    var mic = h('button', { class: 'mic', 'aria-label': 'Ghi âm', onclick: function () {
      if (REC) return stopRec();
      if (mineAudio) mineAudio.pause();
      out.innerHTML = '';
      startRec(function (state) {
        if (state === 'asking') micLab.textContent = 'Đang bật micro';
        if (state === 'rec') { mic.classList.add('rec'); mic.innerHTML = ICON.stop; micLab.textContent = 'Bấm để dừng'; }
      }, function (res) {
        mic.classList.remove('rec'); mic.innerHTML = ICON.mic; micLab.textContent = 'Nói lại';
        if (res.error) {
          out.appendChild(h('div', { class: 'note warn' }, h('p', { style: 'margin:0' }, res.error === 'denied'
            ? T('Web chưa được phép dùng micro. {You} bấm lại nút đỏ và chọn Cho phép. Còn nếu chưa tiện thì cứ nghe mẫu rồi nói to theo.')
            : PREVIEW ? 'Bản xem thử này chưa ghi âm được. Bản web riêng mới có ghi âm và chấm điểm. Tạm thời cứ nghe mẫu rồi nói to theo.'
              : T('Trình duyệt này không ghi âm được. {You} cứ nghe mẫu rồi nói to theo, vẫn có tác dụng.'))));
          setNext(true); return;
        }
        if (res.url) { mineUrl = res.url; mine.disabled = false; }
        if (P.sc.s[s.k] === undefined) P.sc.s[s.k] = null;
        if (res.scored && res.alts.length) {
          var r = scoreSay(en, res.alts);
          tEl.innerHTML = '';
          r.words.forEach(function (w, i) { tEl.appendChild(h('span', { class: r.wordHit[i] ? 'hit' : 'miss' }, w)); tEl.appendChild(document.createTextNode(' ')); });
          P.sc.s[s.k] = Math.max(P.sc.s[s.k] || 0, r.pct);
          out.appendChild(h('div', { class: 'score' + (r.pct >= 80 ? '' : ' mid') }, h('b', null, 'Khớp ' + r.pct + '%'), h('div', null,
            r.pct >= 80 ? 'Rõ ràng lắm. Người nghe hiểu ngay.' : r.pct >= 50 ? 'Khá ổn rồi. Thử lại, nói chậm các từ gạch đỏ.' : 'Máy chưa bắt được hết. Nghe mẫu lần nữa rồi nói chậm, rõ từng từ.')));
        } else if (res.scored && !res.url) {
          out.appendChild(h('div', { class: 'score mid' }, 'Máy chưa nghe rõ. Thử nói to hơn một chút nhé.'));
        } else {
          out.appendChild(h('div', { class: 'score' }, res.scored ? 'Đã ghi âm, nhưng máy chưa chấm được lần này. Nghe lại giọng mình rồi so với giọng mẫu nhé.' : 'Đã ghi âm. Bấm nút Giọng mình để nghe lại, rồi so với giọng mẫu.'));
        }
        S.cur = { d: P.d, i: P.i, sc: P.sc }; save();
        setNext(true);
      });
    } }, icon('mic'));
    bodyEl.appendChild(h('p', { class: 'kicker' }, 'Câu ' + (s.k + 1) + ' trên ' + s.of + '. Nghe mẫu, bấm nút đỏ rồi nói theo.'));
    bodyEl.appendChild(h('div', { class: 'say' }, tEl, h('div', { class: 'v' }, item[1]),
      h('div', { class: 'mic-row' },
        h('div', { class: 'col' }, model, h('span', null, 'Nghe mẫu')),
        h('div', { class: 'col' }, mic, micLab),
        h('div', { class: 'col' }, mine, h('span', null, 'Giọng mình')))));
    bodyEl.appendChild(out);
    bodyEl.appendChild(h('div', { style: 'text-align:center;margin-top:10px' }, h('button', { class: 'link', onclick: function () { setNext(true); nextScreen(); } }, 'Lúc này không tiện nói to, bỏ qua câu này')));
    setNext(false, s.k === s.of - 1 ? 'Xong phần nói' : 'Câu tiếp theo');
    playOne(model, id, en);
  }
  // -- đọc
  function scrRead(s) {
    var L = s.L, R = L.read, answered = 0;
    var vi = h('p', { class: 'vi', hidden: true }, R.vi);
    var spk = h('button', { class: 'chip', onclick: function () { if (spk.classList.contains('playing')) return stopAudio(); playOne(spk, L.id + '_r', R.en); } }, 'Nghe đọc đoạn này');
    var tr = h('button', { class: 'chip', onclick: function () {
      if (S.level === 2 && answered < R.q.length) return toast('Trả lời xong 2 câu hỏi rồi xem bản dịch nhé.');
      vi.hidden = !vi.hidden; tr.textContent = vi.hidden ? 'Xem bản dịch' : 'Ẩn bản dịch';
    } }, 'Xem bản dịch');
    bodyEl.appendChild(h('p', { class: 'kicker' }, 'Đọc thầm một lượt. Chỗ nào khó thì xem bản dịch, không sao cả.'));
    bodyEl.appendChild(h('div', { class: 'doc' }, h('h4', null, R.title), h('p', null, R.en), vi));
    bodyEl.appendChild(h('div', { class: 'tools' }, spk, tr));
    R.q.forEach(function (q, qi) {
      bodyEl.appendChild(mcqBlock((qi + 1) + '. ' + q[0], shuffle(q[1]), q[1][0], { en: /^[A-Za-z]/.test(q[1][0]) && /^(The|I|We|It|They|A) /.test(q[1][0]) }, function (right) {
        P.sc.r[1]++; if (right) P.sc.r[0]++;
        if (++answered === R.q.length) setNext(true);
      }));
    });
    setNext(false, 'Hoàn thành buổi học');
  }
  // -- kết thúc
  function scrFinish() {
    var td = today(), first = !S.done[P.d], sc = P.sc, type = P.info.type;
    var nums = sc.s.filter(function (x) { return typeof x === 'number'; });
    var avg = nums.length ? Math.round(nums.reduce(function (a, b) { return a + b; }, 0) / nums.length) : null;
    var tried = sc.s.filter(function (x) { return x !== undefined; }).length;
    S.done[P.d] = { date: first ? td : S.done[P.d].date, v: sc.v, l: sc.l, r: sc.r, s: avg, n: tried };
    S.days[td] = (S.days[td] || 0) + 1; S.cur = null;
    var st = streak(); if (st > (S.best || 0)) S.best = st;
    save();
    var right = sc.v[0] + sc.l[0] + sc.r[0], all = sc.v[1] + sc.l[1] + sc.r[1], ratio = all ? right / all : 1;
    var d = new Date(), head, sub;
    if (nextDay() === null) { head = '{You} đã hoàn thành cả tháng đầu tiên!'; sub = '28 con dấu đỏ. {Me} tự hào về {you} lắm.'; }
    else if (!first) { head = 'Ôn lại xong rồi.'; sub = 'Học lại lần hai bao giờ cũng nhớ lâu hơn.'; }
    else if (st >= 7 && st % 7 === 0) { head = st + ' ngày liên tiếp!'; sub = 'Tròn ' + (st / 7) + ' tuần {you} không bỏ buổi nào.'; }
    else if (ratio >= 0.8) { head = 'Xong buổi ' + P.d + ', {you} làm tốt lắm.'; sub = st > 1 ? 'Chuỗi ' + st + ' ngày liên tiếp. Tối mai mình nối tiếp nhé.' : 'Con dấu đầu tiên của chuỗi mới. Tối mai mình nối tiếp nhé.'; }
    else { head = 'Xong buổi ' + P.d + ' rồi.'; sub = 'Vài câu còn sai là bình thường, cuối tuần có buổi ôn lại. Ngồi vào học đã là thắng rồi.'; }
    var tiles;
    if (type === 'test') tiles = [[right + '/' + all, 'câu đúng'], [Math.round(100 * ratio) + '%', 'điểm tuần này'], [st, 'ngày liên tiếp']];
    else tiles = [[type === 'review' ? sc.v[0] + '/' + sc.v[1] : sc.l[0] + '/' + sc.l[1], type === 'review' ? 'Từ vựng' : 'Nghe'],
      [avg !== null ? avg + '%' : tried + '/4', avg !== null ? 'Nói khớp' : 'câu đã nói'],
      [type === 'review' ? sc.l[0] + '/' + sc.l[1] : sc.r[0] + '/' + sc.r[1], type === 'review' ? 'Nghe' : 'Đọc']];
    var nd = nextDay(), nx = nd ? dayInfo(nd) : null;
    bodyEl.appendChild(h('div', { class: 'finish' },
      h('div', { class: 'seal', role: 'img', 'aria-label': 'Con dấu đã học' }, h('div', null, h('b', null, 'ĐÃ HỌC'), h('span', null, d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear()))),
      h('h2', null, T(head)), h('p', { class: 'sub' }, T(sub)),
      h('div', { class: 'sum' }, tiles.map(function (t) { return h('div', null, h('b', null, t[0]), h('span', null, t[1])); })),
      nx ? h('div', { class: 'note', style: 'text-align:left;margin-bottom:18px' }, h('p', { style: 'margin:0' }, 'Buổi sau: ', h('b', null, nx.title), '. Hẹn ' + S.addr + ' tối mai lúc ' + S.remind + '.')) : null,
      h('button', { class: 'btn', onclick: closeLesson }, 'Về trang chính'),
      h('button', { class: 'btn quiet', onclick: shareProgress }, S.addr === 'mẹ' ? 'Khoe với con' : 'Chia sẻ kết quả')));
  }

  // ---------- khởi động ----------
  load();
  var carried = takeCarry();
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { }
  function tryImport() {
    var m = /^#p=(.+)$/.exec(location.hash);
    if (!m) return false;
    try {
      var data = JSON.parse(decodeURIComponent(escape(atob(m[1]))));
      if (!data || typeof data.done !== 'object') throw 0;
      try { history.replaceState(null, '', location.pathname); } catch (e) { }
      var n = Object.keys(data.done).length;
      if (!S.start || !doneCount()) { S = Object.assign(fresh(), data); save(); setTimeout(function () { toast('Đã nhận tiến độ: ' + n + ' buổi.'); }, 300); }
      else setTimeout(function () {
        ask('Dùng tiến độ từ link sao lưu?', 'Link này có ' + n + ' buổi đã học. Máy này đang có ' + doneCount() + ' buổi và sẽ bị thay thế.', 'Dùng tiến độ từ link', function () { S = Object.assign(fresh(), data); save(); render(); });
      }, 300);
    } catch (e) { }
    return true;
  }
  if (!tryImport()) { var hv = location.hash.slice(1); if (TABS.some(function (t) { return t[0] === hv; })) view = hv; }
  window.addEventListener('hashchange', function () { var hv = location.hash.slice(1); if (!P && TABS.some(function (t) { return t[0] === hv; }) && hv !== view) { view = hv; render(); } });
  document.addEventListener('visibilitychange', function () { if (document.hidden) { stopAudio(); stopRec(); } else if (!P && S.start) render(); });
  render();
  if (carried) setTimeout(function () { toast(T('Chào {you}! Từ giờ học ở đây nhé.')); }, 400);
  window.__app = { S: function () { return S; }, scoreSay: scoreSay };
})();
