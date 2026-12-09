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
  function fresh() { return { name: '', addr: 'mẹ', remind: '20:30', remind2: true, remindSet: false, skipInstall: false, level: 1, speed: 0.85, iosScore: false, start: null, done: {}, days: {}, cur: null, best: 0,
      xp: 0, xpDays: {}, goal: 40, long: true, gems: 0, freezes: 1, frozen: {}, freezeMsg: 0, qd: null, badges: {}, chests: {}, sound: true, perfect: 0, speak80: 0 }; }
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
    if (!active(ymd(d))) d = addDays(d, -1);
    while (active(ymd(d))) { n++; d = addDays(d, -1); }
    return n;
  }
  function lastStudy() { var ks = Object.keys(S.days).sort(); return ks.length ? ks[ks.length - 1] : null; }
  function planDate(d) {
    // ngày dự kiến của một buổi chưa học, nếu từ giờ học đều mỗi tối
    var base = S.days[today()] ? addDays(new Date(), 1) : new Date(), k = 0;
    for (var i = 1; i < d; i++) if (!S.done[i]) k++;
    return addDays(base, k);
  }

  // ---------- trò chơi: XP, chuỗi, khiên, nhiệm vụ, huy hiệu ----------
  var GI = {
    flame: '<svg viewBox="0 0 24 24"><path d="M12 1.8c1.2 3.6-1.6 5.3-1.6 8 0 1.4.9 2.5 2.2 2.5s2.2-1 2.2-2.5c0-.8-.2-1.4-.6-2C17 9.5 19.3 12.4 19.3 15.7c0 3.8-3.3 6.5-7.3 6.5s-7.3-2.7-7.3-6.5c0-5 4.9-8.6 7.3-13.9z" fill="currentColor"/><path d="M12 22.2c-2 0-3.5-1.4-3.5-3.2 0-2 1.6-3.2 3.5-5.6 1.9 2.4 3.5 3.6 3.5 5.6 0 1.8-1.5 3.2-3.5 3.2z" fill="#FFD36B"/></svg>',
    gem: '<svg viewBox="0 0 24 24"><path d="M7 3h10l4.5 6L12 21.5 2.5 9z" fill="currentColor"/><path d="M2.5 9h19M12 21.5L8 9l4-6 4 6z" stroke="#fff" stroke-opacity=".5" stroke-width="1.2" fill="none" stroke-linejoin="round"/></svg>',
    bolt: '<svg viewBox="0 0 24 24"><path d="M13.5 1.5L4 14h7l-1.2 8.5L20 10h-7z" fill="currentColor"/></svg>',
    shield: '<svg viewBox="0 0 24 24"><path d="M12 1.8l8.5 3.2v6.2c0 5.2-3.6 9.7-8.5 11-4.9-1.3-8.5-5.8-8.5-11V5z" fill="currentColor"/><path d="M8 12l3 3 5-6" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    star: '<svg viewBox="0 0 24 24"><path d="M12 2.3l2.9 6 6.6.8-4.9 4.6 1.3 6.6L12 17.1l-5.9 3.2 1.3-6.6-4.9-4.6 6.6-.8z" fill="currentColor"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="currentColor"/><path d="M8 10.5V8a4 4 0 018 0v2.5" stroke="currentColor" stroke-width="2.4" fill="none"/></svg>',
    trophy: '<svg viewBox="0 0 24 24"><path d="M7 2.5h10v5.5a5 5 0 01-10 0z" fill="currentColor"/><path d="M7 4.5H3.8v1.8A3.6 3.6 0 007.4 10M17 4.5h3.2v1.8A3.6 3.6 0 0116.6 10" stroke="currentColor" stroke-width="2" fill="none"/><path d="M10.2 13h3.6l.5 4h-4.6zM7.5 17.5h9v3.5h-9z" fill="currentColor"/></svg>',
    loop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 00-14-4.6M4 13a8 8 0 0014 4.6"/><path d="M5.5 2.5v4h4M18.5 21.5v-4h-4"/></svg>',
    target: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.4 4.2-6.5 8-6.5s7 2.1 8 6.5"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3z"/><path d="M5 17a3 3 0 013-3h11"/></svg>',
    mic: '<svg viewBox="0 0 24 24"><rect x="9" y="2.5" width="6" height="12" rx="3" fill="currentColor"/><path d="M5.5 11a6.5 6.5 0 0013 0M12 17.5V21" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>'
  };
  function gi(n, cls) { var s = h('span', { class: 'gi ' + (cls || ''), html: GI[n], 'aria-hidden': 'true' }); return s; }
  var CHEST = '<svg viewBox="0 0 48 48"><rect x="6" y="21" width="36" height="20" rx="3" fill="#B7791F"/><path d="M6 22c0-7 8-11.5 18-11.5S42 15 42 22z" fill="#D9A521"/><rect x="6" y="20" width="36" height="4" fill="#8A5A12"/><rect x="6" y="31" width="36" height="3" fill="#8A5A12" opacity=".5"/><rect x="21" y="18.5" width="6" height="9" rx="1.6" fill="#FBEFC5"/></svg>';
  var CHEST_OPEN = '<svg viewBox="0 0 48 48"><path d="M8 18c2-7 9-11 17-10s14 6 15 12L8 21z" fill="#D9A521"/><rect x="6" y="23" width="36" height="18" rx="3" fill="#B7791F"/><rect x="6" y="22" width="36" height="4" fill="#8A5A12"/><path d="M16 22l4-6 4 6zM24 22l5-8 5 8z" fill="#5BB0E6"/></svg>';

  // Bé Dấu: nhân vật con dấu đỏ
  function mascot(mood, size) {
    size = size || 72;
    var eyes = '<circle cx="40" cy="56" r="4.6" fill="#3A1110"/><circle cx="60" cy="56" r="4.6" fill="#3A1110"/><circle cx="41.6" cy="54.4" r="1.5" fill="#fff"/><circle cx="61.6" cy="54.4" r="1.5" fill="#fff"/>';
    var mouth = '<path d="M42 66.5q8 7.5 16 0" stroke="#3A1110" stroke-width="3" fill="none" stroke-linecap="round"/>';
    var back = '', front = '';
    if (mood === 'cheer') {
      eyes = '<path d="M35.5 57q4.5-6 9 0M55.5 57q4.5-6 9 0" stroke="#3A1110" stroke-width="3.2" fill="none" stroke-linecap="round"/>';
      mouth = '<path d="M40 64.5h20q-1.5 11-10 11t-10-11z" fill="#3A1110"/><path d="M44.5 71.5q5.5 3.5 11 0" fill="#F08F8F"/>';
      back = '<path d="M20 56L8 40M80 56l12-16" stroke="#C4302B" stroke-width="8" stroke-linecap="round"/>';
      front = '<path d="M14 14l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM86 10l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6z" fill="#D9A521"/>';
    } else if (mood === 'sad') {
      eyes = '<circle cx="40" cy="58" r="4.2" fill="#3A1110"/><circle cx="60" cy="58" r="4.2" fill="#3A1110"/><path d="M34 50l10 3M66 50l-10 3" stroke="#3A1110" stroke-width="2.6" stroke-linecap="round"/>';
      mouth = '<path d="M43 71q7-6 14 0" stroke="#3A1110" stroke-width="3" fill="none" stroke-linecap="round"/>';
    } else if (mood === 'oops') {
      mouth = '<path d="M42 68q4-4 8 0t8 0" stroke="#3A1110" stroke-width="3" fill="none" stroke-linecap="round"/>';
    } else if (mood === 'sleep') {
      eyes = '<path d="M35.5 56q4.5 4 9 0M55.5 56q4.5 4 9 0" stroke="#3A1110" stroke-width="3" fill="none" stroke-linecap="round"/>';
      mouth = '<ellipse cx="50" cy="69" rx="3.5" ry="4" fill="#3A1110"/>';
      front = '<text x="74" y="30" font-size="16" font-weight="700" fill="#6A6283" font-family="sans-serif">z</text><text x="85" y="19" font-size="11" font-weight="700" fill="#6A6283" font-family="sans-serif">z</text>';
    }
    return h('span', { class: 'mascot m-' + (mood || 'happy'), style: 'width:' + size + 'px;height:' + size + 'px', 'aria-hidden': 'true', html:
      '<svg viewBox="0 0 100 100" width="' + size + '" height="' + size + '">' + back +
      '<rect x="44" y="20" width="12" height="20" rx="3" fill="#7A4A2A"/><circle cx="50" cy="16" r="11" fill="#9A6236"/><ellipse cx="46" cy="12" rx="4" ry="2.4" fill="#fff" opacity=".3"/>' +
      '<rect x="11" y="80" width="78" height="13" rx="5" fill="#8E1F1B"/>' +
      '<rect x="16" y="36" width="68" height="50" rx="17" fill="#C4302B"/><ellipse cx="31" cy="45" rx="8" ry="4" fill="#fff" opacity=".22" transform="rotate(-20 31 45)"/>' +
      '<circle cx="31" cy="67" r="4.6" fill="#F28C8C" opacity=".85"/><circle cx="69" cy="67" r="4.6" fill="#F28C8C" opacity=".85"/>' +
      eyes + mouth + front + '</svg>' });
  }

  // âm thanh hiệu ứng (tự tổng hợp, không cần file)
  var AC = null;
  function sfx(kind) {
    if (!S.sound) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === 'suspended') AC.resume();
    } catch (e) { return; }
    var N = {
      ok: [[880, 0, .09, 'triangle'], [1318.5, .08, .2, 'triangle']],
      no: [[196, 0, .16, 'sine'], [155.6, .12, .22, 'sine']],
      combo: [[1046.5, 0, .07, 'triangle'], [1318.5, .06, .07, 'triangle'], [1568, .12, .16, 'triangle']],
      done: [[523.3, 0, .12, 'triangle'], [659.3, .1, .12, 'triangle'], [784, .2, .12, 'triangle'], [1046.5, .3, .35, 'triangle']],
      chest: [[784, 0, .1, 'triangle'], [988, .09, .1, 'triangle'], [1174.7, .18, .1, 'triangle'], [1568, .27, .4, 'triangle']],
      tap: [[660, 0, .05, 'sine']]
    }[kind] || [];
    var t0 = AC.currentTime + .01;
    N.forEach(function (n) {
      var o = AC.createOscillator(), g = AC.createGain();
      o.type = n[3]; o.frequency.value = n[0];
      g.gain.setValueAtTime(0, t0 + n[1]);
      g.gain.linearRampToValueAtTime(kind === 'no' ? .16 : .12, t0 + n[1] + .015);
      g.gain.exponentialRampToValueAtTime(.0008, t0 + n[1] + n[2]);
      o.connect(g); g.connect(AC.destination);
      o.start(t0 + n[1]); o.stop(t0 + n[1] + n[2] + .05);
    });
  }

  function active(k) { return !!(S.days[k] || S.frozen[k]); }
  function todayXP() { return S.xpDays[today()] || 0; }
  function lastActive() { var ks = Object.keys(S.days).concat(Object.keys(S.frozen)).sort(); return ks.length ? ks[ks.length - 1] : null; }
  // Khiên giữ chuỗi: tự dùng cho những ngày đã lỡ (trước hôm nay)
  function applyFreezes() {
    var last = lastActive(); if (!last) return;
    var gap = dayDiff(last, today()) - 1;
    if (gap <= 0 || gap > S.freezes) return;
    for (var i = 1; i <= gap; i++) S.frozen[ymd(addDays(parseYmd(last), i))] = true;
    S.freezes -= gap; S.freezeMsg = gap; save();
  }
  function wordsLearned() { var n = 0; for (var d = 1; d <= TOTAL; d++) if (S.done[d] && dayInfo(d).type === 'lesson') n += 6; return n; }

  // Nhiệm vụ hằng ngày
  function QD() {
    if (!S.qd || S.qd.date !== today()) S.qd = { date: today(), xp: 0, combo: 0, speak80: 0, rec: 0, perfect: 0, lessons: 0, listenAll: 0, claimed: {} };
    return S.qd;
  }
  function canScore() { return !!SR && (!IOS || S.iosScore) && !PREVIEW; }
  function todayQuests() {
    var pool = [
      { id: 'combo5', t: 'Trả lời đúng 5 câu liên tiếp', m: 'combo', n: 5, g: 5, ic: 'flame' },
      { id: 'combo8', t: 'Trả lời đúng 8 câu liên tiếp', m: 'combo', n: 8, g: 10, ic: 'flame' },
      canScore() ? { id: 'speak', t: 'Nói khớp từ 80% trở lên ở 2 câu', m: 'speak80', n: 2, g: 10, ic: 'mic' } : { id: 'speak', t: 'Ghi âm 3 câu luyện nói', m: 'rec', n: 3, g: 5, ic: 'mic' },
      { id: 'perfect', t: 'Học một bài không sai câu nào', m: 'perfect', n: 1, g: 10, ic: 'star' },
      { id: 'listen', t: 'Trả lời đúng hết phần Nghe', m: 'listenAll', n: 1, g: 5, ic: 'target' },
      { id: 'xp80', t: 'Kiếm 80 XP trong hôm nay', m: 'xp', n: 80, g: 10, ic: 'bolt' },
      { id: 'two', t: 'Học 2 bài trong hôm nay', m: 'lessons', n: 2, g: 15, ic: 'book' }
    ].filter(function (q) { return !(q.id === 'xp80' && S.goal >= 80); });
    var seed = 0, k = today(); for (var i = 0; i < k.length; i++) seed = (seed * 31 + k.charCodeAt(i)) % 100003;
    var picks = [], left = pool.slice();
    while (picks.length < 2) { seed = (seed * 9301 + 49297) % 233280; picks.push(left.splice(seed % left.length, 1)[0]); }
    return [{ id: 'goal', t: 'Đạt mục tiêu ngày: ' + S.goal + ' XP', m: 'xp', n: S.goal, g: 5, ic: 'bolt' }].concat(picks);
  }
  function questProg(q) { var qd = QD(); return Math.min(q.n, qd[q.m] || 0); }

  // Huy hiệu
  var BADGES = [
    ['first', 'Con dấu đầu tiên', 'Học xong buổi đầu tiên', 'star', '#C4302B', function () { return [doneCount(), 1]; }],
    ['st3', 'Ba ngày liền', 'Học 3 ngày liên tiếp', 'flame', '#E5741F', function () { return [S.best, 3]; }],
    ['st7', 'Tròn một tuần', 'Học 7 ngày liên tiếp', 'flame', '#E5741F', function () { return [S.best, 7]; }],
    ['st14', 'Nửa tháng bền bỉ', 'Học 14 ngày liên tiếp', 'flame', '#E5741F', function () { return [S.best, 14]; }],
    ['st28', 'Cả tháng không nghỉ', 'Học 28 ngày liên tiếp', 'flame', '#E5741F', function () { return [S.best, 28]; }],
    ['xp100', '100 XP', 'Tích được 100 XP', 'bolt', '#C48A12', function () { return [S.xp, 100]; }],
    ['xp500', '500 XP', 'Tích được 500 XP', 'bolt', '#C48A12', function () { return [S.xp, 500]; }],
    ['xp1000', '1000 XP', 'Tích được 1000 XP', 'bolt', '#C48A12', function () { return [S.xp, 1000]; }],
    ['perfect3', 'Không sai câu nào', '3 bài không sai câu nào', 'star', '#5677C9', function () { return [S.perfect, 3]; }],
    ['voice', 'Giọng nói rõ ràng', '10 câu nói khớp từ 80%', 'mic', '#5677C9', function () { return [S.speak80, 10]; }],
    ['w1', 'Xong tuần 1', COURSE[0].week, 'trophy', '#7A5FC8', function () { return [S.done[7] ? 1 : 0, 1]; }],
    ['w2', 'Xong tuần 2', COURSE[1].week, 'trophy', '#7A5FC8', function () { return [S.done[14] ? 1 : 0, 1]; }],
    ['w3', 'Xong tuần 3', COURSE[2].week, 'trophy', '#7A5FC8', function () { return [S.done[21] ? 1 : 0, 1]; }],
    ['w4', 'Xong tuần 4', COURSE[3].week, 'trophy', '#7A5FC8', function () { return [S.done[28] ? 1 : 0, 1]; }],
    ['words60', '60 từ chuyên ngành', 'Học xong 60 từ', 'book', '#A8579A', function () { return [wordsLearned(), 60]; }],
    ['words120', 'Trọn 120 từ', 'Học xong cả 120 từ', 'book', '#A8579A', function () { return [wordsLearned(), 120]; }]
  ];
  function newBadges() {
    var out = [];
    BADGES.forEach(function (b) { var p = b[5](); if (p[0] >= p[1] && !S.badges[b[0]]) { S.badges[b[0]] = today(); out.push(b); } });
    return out;
  }
  function medal(b, got) {
    var p = b[5]();
    return h('div', { class: 'medal' + (got ? '' : ' off') },
      h('div', { class: 'medal-c', style: got ? 'background:' + b[4] : '' }, gi(b[3])),
      h('b', null, b[1]), h('span', null, got ? b[2] : Math.min(p[0], p[1]) + '/' + p[1]));
  }

  // hiệu ứng nổi
  function floatXP(n, el) {
    var r = el && el.getBoundingClientRect ? el.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight - 140, width: 0 };
    var f = h('span', { class: 'xpf' }, '+' + n + ' XP');
    f.style.left = Math.max(20, Math.min(innerWidth - 90, r.left + r.width / 2 - 35)) + 'px';
    f.style.top = Math.max(60, r.top - 10) + 'px';
    document.body.appendChild(f);
    setTimeout(function () { f.remove(); }, 1100);
  }
  function confetti(host) {
    var box = h('div', { class: 'confetti', 'aria-hidden': 'true' }), cols = ['#C4302B', '#D9A521', '#7A5FC8', '#3B9BD9', '#E5741F'];
    for (var i = 0; i < 36; i++) {
      var c = h('i');
      c.style.left = (Math.random() * 100) + '%'; c.style.background = cols[i % cols.length];
      c.style.animationDelay = (Math.random() * .35) + 's'; c.style.setProperty('--dx', (Math.random() * 120 - 60) + 'px');
      c.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
      box.appendChild(c);
    }
    (host || document.body).appendChild(box);
    setTimeout(function () { box.remove(); }, 2600);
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
  function isAdv(id) { return /_[ay]\d+$/.test(id); }
  var advWait = null;
  function loadAdv() {
    if (PREVIEW || !window.AUDIO_ADV) return Promise.resolve();
    if (!advWait) advWait = fetch('audio-adv.bin').then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (ab) {
      Object.keys(window.AUDIO_ADV).forEach(function (k) { var x = window.AUDIO_ADV[k]; PACK[k] = URL.createObjectURL(new Blob([ab.slice(x[0], x[0] + x[1])], { type: 'audio/mpeg' })); });
    }).catch(function () { advWait = null; });
    return advWait;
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
      else (isAdv(id) ? loadAdv() : loadPack(id.split('_')[0])).then(function () { if (PACK[id]) start(PACK[id]); else if (my === tok) speakFallback(text, fin); else fin(); });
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
  var TABS = [['home', 'Học', 'home'], ['quests', 'Nhiệm vụ', 'target'], ['words', 'Sổ từ', 'book'], ['profile', 'Hồ sơ', 'user']];
  function go(v) { view = v; try { history.replaceState(null, '', '#' + v); } catch (e) { } render(); window.scrollTo(0, 0); }
  function render() {
    stopAudio();
    if (needSetup() && !S.start) return renderSetup();
    if (!S.start) { tabs.hidden = true; return renderWelcome(); }
    tabs.hidden = false; tabs.innerHTML = '';
    TABS.forEach(function (t) {
      tabs.appendChild(h('button', { class: view === t[0] ? 'on' : '', 'aria-current': view === t[0] ? 'page' : null, onclick: function () { go(t[0]); } }, ICON[t[2]] ? icon(t[2]) : gi(t[2]), t[1]));
    });
    app.innerHTML = '';
    ({ home: renderHome, plan: renderHome, words: renderWords, progress: renderProfile, profile: renderProfile, quests: renderQuests }[view] || renderHome)();
  }
  function topBar() {
    var st = streak(), on = !!S.days[today()], xpT = todayXP();
    return h('div', { class: 'stats' },
      h('button', { class: 'stat flame' + (on ? ' on' : ''), 'aria-label': st + ' ngày liên tiếp', onclick: openStreak }, gi('flame'), h('b', null, st)),
      h('button', { class: 'stat gem', 'aria-label': S.gems + ' kim cương', onclick: function () { go('quests'); } }, gi('gem'), h('b', null, S.gems)),
      h('button', { class: 'stat bolt' + (xpT >= S.goal ? ' on' : ''), 'aria-label': 'Hôm nay ' + xpT + ' trên ' + S.goal + ' XP', onclick: function () { go('quests'); } }, gi('bolt'), h('b', null, xpT + '/' + S.goal)),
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
    if (S.freezeMsg) return ['Khiên đã giữ chuỗi cho {you}.', (S.freezeMsg > 1 ? S.freezeMsg + ' ngày qua' : 'Hôm qua') + ' {you} nghỉ nên Bé Dấu dùng khiên. Chuỗi ' + st + ' ngày vẫn còn, tối nay học tiếp nhé.'];
    if (n === 0) return ['Chào ' + you() + ', mình bắt đầu buổi đầu tiên nhé.', 'Chỉ khoảng 15 phút: vài từ mới, một đoạn hội thoại, bốn câu để nói và một đoạn đọc ngắn.'];
    var missed = last ? dayDiff(last, today()) - 1 : 0;
    if (missed >= 5) return ['Lâu rồi {me} chưa thấy {you} học.', '{You} nghỉ ' + missed + ' ngày rồi. Tối nay mình làm đúng một bài thôi, bài vẫn chờ {you} ở chỗ cũ.'];
    if (missed >= 2) return ['{You} nghỉ ' + missed + ' ngày rồi đấy.', 'Không sao cả. Mở lại một bài 15 phút là vào guồng ngay, {me} tin {you}.'];
    if (missed === 1) return ['Hôm qua {you} nghỉ một buổi.', 'Chuyện bình thường thôi. Tối nay mình học bù nhẹ nhàng nhé.'];
    if (hr >= 18) return ['Đến giờ học rồi {you} ơi.', '{You} đang có chuỗi ' + st + ' ngày liên tiếp. Học xong bài này là thêm một con dấu.'];
    return ['Tối nay {you} có một bài ngắn.', 'Chuỗi ' + st + ' ngày liên tiếp đang chờ {you} nối dài. Hẹn {you} lúc ' + S.remind + '.'];
  }

  // ---------- trang Học: bản đồ bài học ----------
  function partsRow(info) {
    var LG = S.long !== false;
    var p = info.type === 'lesson' ? (LG ? [['25 câu', 'Từ vựng'], ['10 câu', 'Nghe'], ['10 câu', 'Nói'], ['4 câu', 'Đọc']] : [['6 từ', 'Từ vựng'], ['1 hội thoại', 'Nghe'], ['4 câu', 'Nói'], ['1 đoạn', 'Đọc']])
      : info.type === 'review' ? (LG ? [['23 câu', 'Từ vựng'], ['2 hội thoại', 'Nghe'], ['7 câu', 'Nói'], ['30 phút', 'Thời gian']] : [['10 câu', 'Từ vựng'], ['1 hội thoại', 'Nghe'], ['4 câu', 'Nói'], ['10 phút', 'Thời gian']])
        : (LG ? [['18 câu', 'Từ vựng'], ['5 câu', 'Nghe'], ['5 câu', 'Đọc'], ['20 phút', 'Thời gian']] : [['6 câu', 'Từ vựng'], ['3 câu', 'Nghe'], ['3 câu', 'Đọc'], ['7 phút', 'Thời gian']]);
    return h('div', { class: 'parts' }, p.map(function (x) { return h('div', null, h('b', null, x[0]), x[1]); }));
  }
  var UNIT = [['#7A5FC8', '#5D45A8'], ['#5677C9', '#3E5BA6'], ['#A8579A', '#86407A'], ['#3E8F88', '#2B6E68']];
  var ZIG = [0, 46, 72, 46, 0, -46, -72, -46];
  function renderHome() {
    var c = coach(), nd = nextDay(), doneToday = !!S.days[today()], xpT = todayXP();
    app.appendChild(topBar());
    var mood = S.freezeMsg ? 'happy' : doneToday ? 'cheer' : (lastStudy() && dayDiff(lastStudy(), today()) > 2) ? 'sad' : 'happy';
    app.appendChild(h('div', { class: 'coach' }, mascot(mood, 76), h('div', { class: 'bubble' }, h('b', null, T(c[0])), h('span', null, T(c[1])))));
    if (S.freezeMsg) { S.freezeMsg = 0; save(); }
    var pct = Math.min(100, Math.round(100 * xpT / S.goal));
    app.appendChild(h('button', { class: 'goalbar', onclick: function () { go('quests'); } },
      gi('bolt', 'gold'), h('div', { class: 'grow' }, h('div', { class: 'row' }, h('b', null, xpT >= S.goal ? 'Đã đạt mục tiêu hôm nay' : 'Mục tiêu hôm nay'), h('span', null, xpT + '/' + S.goal + ' XP')),
        h('div', { class: 'bar' }, h('i', { style: 'width:' + pct + '%' })))));
    var path = h('div', { class: 'path' }), curEl = null;
    COURSE.forEach(function (wk, w) {
      var col = UNIT[w];
      if (S.done[(w + 1) * 7] && S.chests[w] && !openWeeks[w]) {
        path.appendChild(h('button', { class: 'unit-done', style: '--uc:' + col[0], onclick: function () { openWeeks[w] = true; render(); } },
          h('span', { class: 'ud-ic' }, gi('check')), h('div', { class: 'grow' }, h('span', null, 'Tuần ' + (w + 1) + ' đã xong'), h('b', null, wk.title)), h('span', { class: 'ud-more' }, 'Xem lại')));
        return;
      }
      path.appendChild(h('div', { class: 'unit-head', style: 'background:' + col[0] },
        h('div', null, h('span', null, 'Tuần ' + (w + 1)), h('b', null, wk.title))));
      for (var p = 0; p < 8; p++) (function (p) {
        var x = ZIG[p], wrap = h('div', { class: 'nwrap', style: 'transform:translateX(' + x + 'px)' });
        if (p === 7) {
          var testDone = !!S.done[(w + 1) * 7], opened = !!S.chests[w], ready = testDone && !opened;
          wrap.appendChild(h('button', { class: 'chest' + (ready ? ' ready' : '') + (opened ? ' opened' : '') + (!testDone ? ' locked' : ''), 'aria-label': opened ? 'Rương đã mở' : ready ? 'Mở rương quà' : 'Rương quà, học xong tuần ' + (w + 1) + ' để mở',
            html: opened ? CHEST_OPEN : CHEST, onclick: function () { if (ready) openChest(w); else toast(opened ? 'Rương tuần ' + (w + 1) + ' đã mở rồi.' : 'Học xong tuần ' + (w + 1) + ' là mở được rương này.'); } }));
          path.appendChild(wrap); return;
        }
        var d = w * 7 + p + 1, info = dayInfo(d), state = S.done[d] ? 'done' : d === nd ? 'cur' : 'locked';
        var ic = state === 'done' ? 'check' : state === 'locked' ? 'lock' : info.type === 'review' ? 'loop' : info.type === 'test' ? 'trophy' : 'star';
        var btn = h('button', { class: 'node ' + state + ' t-' + info.type, style: state === 'cur' ? '--uc:' + col[0] + ';--ucd:' + col[1] : '', 'aria-label': 'Buổi ' + d + ': ' + info.title + (state === 'done' ? ', đã học' : state === 'locked' ? ', chưa mở' : ', bài kế tiếp'),
          onclick: function () { if (state === 'locked') return toast('Học xong buổi ' + nd + ' là mở được bài này.'); sfx('tap'); openNode(d); } }, gi(ic));
        wrap.appendChild(btn);
        if (state === 'cur') {
          var resume = S.cur && S.cur.d === d && S.cur.i > 0 && !!S.cur.n;
          wrap.appendChild(h('div', { class: 'start-tip', style: 'color:' + col[0] }, resume ? 'Học tiếp' : doneToday ? 'Học thêm' : 'Bắt đầu'));
          var side = x >= 0 ? 'left' : 'right';
          var m = mascot(doneToday ? 'cheer' : 'happy', 74); m.classList.add('nmascot', side);
          wrap.appendChild(m);
          curEl = wrap; wrap.classList.add('cur');
        }
        if (info.type === 'test' || info.type === 'review') wrap.appendChild(h('span', { class: 'nlabel' }, info.type === 'test' ? 'Kiểm tra' : 'Ôn tập'));
        path.appendChild(wrap);
      })(p);
    });
    if (!nd) path.appendChild(h('div', { class: 'done-all' }, mascot('cheer', 96), h('b', null, T('{You} đã đi hết bản đồ tháng 1!'))));
    app.appendChild(path);
    if (IOS && !STANDALONE && !PREVIEW) app.appendChild(h('div', { class: 'note' },
      h('p', null, T('Mẹo: đưa web ra màn hình chính để mở một chạm và không bị mất tiến độ.')),
      h('button', { class: 'btn quiet', onclick: function () { S.skipInstall = false; save(); openInstall(); } }, 'Xem cách làm')));
    if (!S.remindSet) app.appendChild(h('div', { class: 'note warn' },
      h('p', null, T('{You} chưa bật nhắc học. Đến giờ điện thoại sẽ báo, đỡ phải nhớ.')),
      h('div', { class: 'field', style: 'margin-bottom:12px' }, remindSeg(), h('p', { class: 'hint', id: 'r2hint' }, remindHint())),
      icsLink('btn')));
    else app.appendChild(h('p', { class: 'remind-line' }, 'Nhắc học mỗi tối lúc ' + remindText() + '.'));
    if (curEl && !scrolled) { scrolled = true; setTimeout(function () { var r = curEl.getBoundingClientRect(); if (r.top > innerHeight * .72) window.scrollTo(0, window.scrollY + r.top - innerHeight * .55); }, 60); }
  }
  var scrolled = false, openWeeks = {};
  function openNode(d) {
    var info = dayInfo(d), rec = S.done[d], col = UNIT[info.w], resume = S.cur && S.cur.d === d && S.cur.i > 0 && !!S.cur.n;
    var L2 = S.long !== false, est = info.type === 'lesson' ? (L2 ? 120 : 30) : info.type === 'review' ? (L2 ? 80 : 35) : (L2 ? 65 : 25);
    openSheet(h('div', { class: 'node-sheet' },
      h('div', { class: 'ns-band', style: 'background:' + col[0] }, h('span', null, 'Buổi ' + d + ' trên ' + TOTAL + ', tuần ' + (info.w + 1)), h('b', null, info.title), h('i', null, info.en)),
      h('p', { class: 'goal' }, info.goal), partsRow(info),
      h('p', { class: 'hint', style: 'margin:-6px 0 14px' }, rec ? 'Đã học ' + niceDate(parseYmd(rec.date)) + '. Học lại để ôn và kiếm thêm XP.' : 'Khoảng ' + est + ' XP nếu làm đúng hết.'),
      h('button', { class: 'btn chunky', style: '--bc:' + col[0] + ';--bcd:' + col[1], onclick: function () { closeSheet(); openDay(d); } }, resume ? 'Học tiếp bài đang dở' : rec ? 'Học lại' : 'Bắt đầu'),
      h('button', { class: 'btn ghost', onclick: closeSheet }, 'Để sau')));
  }
  function openChest(w) {
    S.chests[w] = today(); S.gems += 20; save();
    var lid = h('div', { class: 'chest-big', html: CHEST });
    openSheet(h('div', { class: 'reward' }, lid, h('h2', null, 'Rương tuần ' + (w + 1)), h('p', { class: 'sub' }, T('Quà cho {you} vì học xong cả tuần.')),
      h('div', { class: 'gain' }, gi('gem', 'blue'), h('b', null, '+20 kim cương')),
      h('p', { class: 'hint' }, 'Kim cương dùng để mua khiên giữ chuỗi trong mục Nhiệm vụ.'),
      h('button', { class: 'btn', onclick: function () { closeSheet(); render(); } }, 'Tuyệt quá')));
    setTimeout(function () { lid.innerHTML = CHEST_OPEN; lid.classList.add('pop'); sfx('chest'); confetti(modal); }, 450);
  }
  function weekFlames() {
    var now = new Date(), mon = addDays(now, -((now.getDay() + 6) % 7)), w = h('div', { class: 'wflames' });
    for (var i = 0; i < 7; i++) {
      var d = addDays(mon, i), k = ymd(d), st = S.days[k] ? 'hit' : S.frozen[k] ? 'ice' : '';
      w.appendChild(h('div', { class: 'wf ' + st + (k === today() ? ' today' : '') }, h('span', null, WD[d.getDay()]),
        h('i', null, st === 'hit' ? gi('flame') : st === 'ice' ? gi('shield') : '')));
    }
    return w;
  }
  function openStreak() {
    var st = streak();
    openSheet(h('div', { class: 'reward' },
      h('div', { class: 'big-flame' + (S.days[today()] ? '' : ' dim') }, gi('flame'), h('b', null, st)),
      h('h2', null, st ? st + ' ngày liên tiếp' : 'Chưa có chuỗi ngày'),
      h('p', { class: 'sub' }, S.days[today()] ? T('Hôm nay {you} đã giữ được chuỗi. Kỷ lục: ' + (S.best || st) + ' ngày.') : T('Học một bài tối nay để ' + (st ? 'nối dài chuỗi.' : 'bắt đầu chuỗi mới.'))),
      weekFlames(),
      h('div', { class: 'shield-row' }, gi('shield', 'ice'), h('div', null, h('b', null, 'Khiên giữ chuỗi: ' + S.freezes + '/2'),
        h('span', null, T('Hôm nào {you} bận không học, khiên tự giữ chuỗi giúp. Mỗi tròn 7 ngày được tặng 1 khiên.')))),
      h('button', { class: 'btn', onclick: closeSheet }, 'Đóng')));
  }
  function shareText() {
    var n = doneCount(), st = streak(), who = S.addr === 'mẹ' ? 'Mẹ' : 'Mình', last = 0;
    for (var d = 1; d <= TOTAL; d++) if (S.done[d] && S.done[d].date === today()) last = d;
    var s = who + ' vừa học xong ' + (last ? 'buổi ' + last + ' «' + dayInfo(last).title + '»' : n + ' buổi') + ' tiếng Anh pháp chế';
    if (todayXP()) s += ', được ' + todayXP() + ' XP hôm nay';
    s += '. Đã đóng ' + n + '/' + TOTAL + ' con dấu';
    if (st >= 2) s += ', chuỗi ' + st + ' ngày liên tiếp';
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

  // ---------- Nhiệm vụ ----------
  function ring(pct, size, color) {
    var r = (size - 10) / 2, c = 2 * Math.PI * r, off = c * (1 - Math.min(1, pct));
    return h('span', { class: 'ring', html: '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '"><circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="#ECE6F8" stroke-width="10"/><circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + c + '" stroke-dashoffset="' + off + '" transform="rotate(-90 ' + size / 2 + ' ' + size / 2 + ')"/></svg>' });
  }
  function renderQuests() {
    var xpT = todayXP(), qs = todayQuests(), now = new Date(), mid = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1), left = Math.max(0, mid - now);
    app.appendChild(topBar());
    app.appendChild(h('h1', { class: 'page-title' }, 'Nhiệm vụ hôm nay'));
    app.appendChild(h('p', { class: 'page-sub' }, 'Đổi nhiệm vụ mới sau ' + Math.floor(left / 36e5) + ' giờ ' + Math.floor(left % 36e5 / 6e4) + ' phút.'));
    var gr = ring(xpT / S.goal, 96, '#D9A521');
    gr.appendChild(h('span', { class: 'ring-in' }, gi('bolt', 'gold')));
    app.appendChild(h('div', { class: 'panel goalcard' }, gr,
      h('div', null, h('b', null, xpT >= S.goal ? 'Đã đạt mục tiêu ngày!' : 'Mục tiêu ngày: ' + S.goal + ' XP'),
        h('p', null, xpT >= S.goal ? T('{You} giỏi quá. Học thêm vẫn được cộng XP.') : 'Còn ' + (S.goal - xpT) + ' XP nữa. Một bài đầy đủ được khoảng 120 XP.'),
        h('button', { class: 'link', style: 'padding-left:0', onclick: openSettings }, 'Đổi mục tiêu'))));
    var box = h('div', { class: 'quests' });
    qs.forEach(function (q) {
      var p = questProg(q), done = p >= q.n;
      box.appendChild(h('div', { class: 'quest' + (done ? ' done' : '') },
        h('span', { class: 'q-ic' }, gi(q.ic)),
        h('div', { class: 'grow' }, h('b', null, q.t),
          h('div', { class: 'qbar' }, h('i', { style: 'width:' + Math.round(100 * p / q.n) + '%' }), h('span', null, p + '/' + q.n))),
        h('span', { class: 'q-gem' + (done ? ' got' : '') }, done ? gi('check') : gi('gem'), done ? '' : '+' + q.g)));
    });
    app.appendChild(box);
    app.appendChild(h('p', { class: 'hint', style: 'margin:8px 2px 0' }, 'Kim cương được cộng khi học xong bài có nhiệm vụ hoàn thành.'));
    app.appendChild(h('div', { class: 'block' }, h('h3', null, 'Cửa hàng'),
      h('div', { class: 'panel shop' }, gi('shield', 'ice big'),
        h('div', { class: 'grow' }, h('b', null, 'Khiên giữ chuỗi'), h('span', null, T('Tự giữ chuỗi khi {you} lỡ một ngày. Đang có ' + S.freezes + '/2.'))),
        h('button', { class: 'buy', disabled: S.freezes >= 2 || S.gems < 30, onclick: function () {
          if (S.freezes >= 2 || S.gems < 30) return;
          S.gems -= 30; S.freezes++; save(); sfx('chest'); toast('Đã mua 1 khiên giữ chuỗi.'); render();
        } }, gi('gem'), '30'))));
    if (S.gems < 30 && S.freezes < 2) app.appendChild(h('p', { class: 'hint', style: 'margin:8px 2px 0' }, 'Cần thêm ' + (30 - S.gems) + ' kim cương để mua.'));
  }

  // ---------- Hồ sơ ----------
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
  function xpWeek() {
    var days = [], max = S.goal;
    for (var i = 6; i >= 0; i--) { var d = addDays(new Date(), -i), v = S.xpDays[ymd(d)] || 0; days.push([d, v]); if (v > max) max = v; }
    var w = h('div', { class: 'xpweek' });
    days.forEach(function (x, i) {
      w.appendChild(h('div', { class: 'xcol' + (i === 6 ? ' today' : '') + (x[1] >= S.goal ? ' met' : '') },
        h('span', { class: 'xv' }, x[1] || ''), h('div', { class: 'xb' }, h('i', { style: 'height:' + Math.round(100 * x[1] / max) + '%' })), h('span', { class: 'xd' }, i === 6 ? 'Nay' : WD[x[0].getDay()])));
    });
    var tot = days.reduce(function (a, b) { return a + b[1]; }, 0);
    return h('div', { class: 'panel' }, h('div', { class: 'row', style: 'display:flex;justify-content:space-between;margin-bottom:10px' }, h('b', null, tot + ' XP trong 7 ngày'), h('span', { class: 'hint', style: 'margin:0' }, 'Vạch đầy: đạt mục tiêu')), w);
  }
  function renderProfile() {
    var t = totals(), st = streak(), n = doneCount();
    if (st > (S.best || 0)) { S.best = st; save(); }
    app.appendChild(topBar());
    var since = S.start ? niceDate(parseYmd(S.start)) : '';
    app.appendChild(h('div', { class: 'prof' }, mascot('happy', 84), h('div', null, h('h1', { class: 'page-title' }, cap(you())), h('p', { class: 'page-sub', style: 'margin:0' }, 'Học từ ' + since))));
    app.appendChild(h('div', { class: 'facts g' },
      h('div', { class: 'fact' }, gi('flame', 'orange'), h('b', null, st), h('span', null, 'ngày liên tiếp')),
      h('div', { class: 'fact' }, gi('bolt', 'gold'), h('b', null, S.xp), h('span', null, 'tổng XP')),
      h('div', { class: 'fact' }, gi('star', 'red'), h('b', null, n + '/' + TOTAL), h('span', null, 'buổi đã học')),
      h('div', { class: 'fact' }, gi('trophy', 'green'), h('b', null, S.best || 0), h('span', null, 'chuỗi dài nhất'))));
    app.appendChild(h('div', { class: 'block' }, h('h3', null, 'XP mỗi ngày'), xpWeek()));
    var got = BADGES.filter(function (b) { return S.badges[b[0]]; }).length;
    var grid = h('div', { class: 'medals' });
    BADGES.forEach(function (b) { grid.appendChild(medal(b, !!S.badges[b[0]])); });
    app.appendChild(h('div', { class: 'block' }, h('h3', null, 'Thành tích (' + got + '/' + BADGES.length + ')'), grid));
    var sp = t.s.length ? Math.round(t.s.reduce(function (a, b) { return a + b; }, 0) / t.s.length) : 0;
    app.appendChild(h('div', { class: 'block' }, h('h3', null, 'Từng kỹ năng'), h('div', { class: 'panel' },
      skillBar('Từ vựng', pctOf(t.v), t.v[1] ? 'đúng ' + t.v[0] + '/' + t.v[1] + ' câu' : 'chưa có dữ liệu'),
      skillBar('Nghe', pctOf(t.l), t.l[1] ? 'đúng ' + t.l[0] + '/' + t.l[1] + ' câu' : 'chưa có dữ liệu'),
      skillBar('Nói', t.s.length ? sp : Math.min(100, t.n * 4), t.s.length ? 'phát âm khớp ' + sp + '%' : t.n ? 'đã ghi âm ' + t.n + ' câu' : 'chưa có dữ liệu'),
      skillBar('Đọc', pctOf(t.r), t.r[1] ? 'đúng ' + t.r[0] + '/' + t.r[1] + ' câu' : 'chưa có dữ liệu'))));
    var now = new Date(), first = new Date(now.getFullYear(), now.getMonth(), 1), dim = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    var cal = h('div', { class: 'cal' });
    ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].forEach(function (x) { cal.appendChild(h('div', { class: 'hd' }, x)); });
    for (var i = 0; i < (first.getDay() + 6) % 7; i++) cal.appendChild(h('div'));
    for (var d = 1; d <= dim; d++) { var k = ymd(new Date(now.getFullYear(), now.getMonth(), d)); cal.appendChild(h('div', { class: 'c' + (S.days[k] ? ' hit' : S.frozen[k] ? ' ice' : '') + (k === today() ? ' today' : '') }, d)); }
    var left = TOTAL - n;
    app.appendChild(h('div', { class: 'block' }, h('h3', null, 'Tháng ' + (now.getMonth() + 1)), h('div', { class: 'panel' }, cal,
      h('p', { class: 'hint', style: 'margin-top:12px' }, left ? T('Còn ' + left + ' buổi. Học đều mỗi tối thì {you} xong tháng đầu vào ' + niceDate(planDate(TOTAL)) + '.') : 'Đã xong cả 28 buổi.'))));
    if (n) app.appendChild(h('div', { class: 'block' }, h('button', { class: 'btn quiet', onclick: shareProgress }, S.addr === 'mẹ' ? 'Gửi kết quả cho con xem' : 'Chia sẻ kết quả')));
  }

  // ---------- Cài đặt ----------
  function backupLink() {
    var data = btoa(unescape(encodeURIComponent(JSON.stringify(S))));
    return location.href.split('#')[0] + '#p=' + data;
  }
  function goalHint() { return S.goal + ' XP mỗi ngày, ' + (S.goal <= 20 ? 'khoảng 10 phút.' : S.goal <= 40 ? 'khoảng 15 đến 20 phút.' : 'khoảng 25 phút, gần trọn một bài đầy đủ.'); }
  function lenHint() { return S.long !== false ? 'Khoảng 35 đến 40 phút: thêm từ nâng cao, câu khó rải giữa bài, đọc to, đóng vai chị Hoa, ôn từ cũ.' : 'Khoảng 12 phút, dành cho tối bận.'; }
  function openSettings() {
    var nameIn = h('input', { type: 'text', id: 's-name', value: S.name, placeholder: 'Ví dụ: Lan', onchange: function () { S.name = this.value.trim(); save(); } });
    var box = h('div', null,
      h('h2', null, 'Cài đặt'), h('p', { class: 'sub' }, 'Thay đổi được lưu ngay.'),
      h('div', { class: 'field' }, h('div', { class: 'lab' }, 'Độ khó'),
        seg([[1, 'Nhẹ nhàng'], [2, 'Thử thách']], S.level, function (v) { S.level = v; save(); }),
        h('p', { class: 'hint' }, 'Nhẹ nhàng: thấy nghĩa tiếng Việt và lời thoại bất cứ lúc nào. Thử thách: phải nghe và trả lời trước rồi mới được xem.')),
      h('div', { class: 'field' }, h('div', { class: 'lab' }, 'Mục tiêu mỗi ngày'),
        seg([[20, 'Thong thả'], [40, 'Vừa sức'], [60, 'Chăm chỉ']], S.goal, function (v) { S.goal = v; save(); var g = document.getElementById('goalhint'); if (g) g.textContent = goalHint(); }),
        h('p', { class: 'hint', id: 'goalhint' }, goalHint())),
      h('div', { class: 'field' }, h('div', { class: 'lab' }, 'Độ dài mỗi bài'),
        seg([[true, 'Đầy đủ'], [false, 'Rút gọn']], S.long !== false, function (v) { S.long = v; save(); var g = document.getElementById('lenhint'); if (g) g.textContent = lenHint(); }),
        h('p', { class: 'hint', id: 'lenhint' }, lenHint())),
      h('div', { class: 'field' }, h('div', { class: 'lab' }, 'Âm thanh khi trả lời'),
        seg([[true, 'Bật'], [false, 'Tắt']], S.sound, function (v) { S.sound = v; save(); if (v) sfx('ok'); })),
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
  function esc(x) { return x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function fillQ(L, i) {
    var v = L.vocab[i], re = new RegExp('\\b' + esc(v[0]) + '\\b', 'i');
    if (!re.test(v[2])) return null;
    var others = pick(L.vocab.filter(function (x, k) { return k !== i; }).map(function (x) { return x[0]; }), 2);
    return { t: 'mcq', sec: 'Từ vựng', skill: 'v', text: v[2].replace(re, '_____'), q: 'Chọn từ điền vào chỗ trống', opts: shuffle([v[0]].concat(others)), ans: v[0], en: true, reveal: v[1], after: [L.id + '_x' + i, v[2]] };
  }
  function lineQ(L, i) {
    var d = L.dialog[i], others = pick(L.dialog.filter(function (x, k) { return k !== i; }).map(function (x) { return x[1]; }), 2);
    return { t: 'mcq', sec: 'Nghe', skill: 'l', audio: L.id + '_d' + i, say: d[1], q: 'Nghe và chọn đúng câu vừa nghe', opts: shuffle([d[1]].concat(others)), ans: d[1], en: true, reveal: d[2] };
  }
  function rolePairs(L) {
    var out = [];
    L.dialog.forEach(function (d, i) { if (d[0] === 'B' && i > 0 && L.dialog[i - 1][0] === 'A') out.push(i); });
    return out;
  }
  function roleScr(L, i, k, of) {
    var a = L.dialog[i - 1], b = L.dialog[i];
    return { t: 'speak', sec: 'Đóng vai', L: L, k: k, of: of, role: true, item: [b[1], b[2]], aid: L.id + '_d' + i, prompt: { who: L.a, en: a[1], vi: a[2], id: L.id + '_d' + (i - 1) } };
  }
  var ADVP = null;
  function advPools() {
    if (!ADVP) { ADVP = { vi: [], en: [] }; COURSE.forEach(function (w) { w.lessons.forEach(function (L) { (L.adv || []).forEach(function (a) { ADVP.vi.push(a[1]); ADVP.en.push(a[0]); }); }); }); }
    return ADVP;
  }
  function advQ(L, i, kind) {
    var a = L.adv[i], P2 = advPools(), q;
    if (kind === 'fill') {
      var re = new RegExp('\\b' + esc(a[0]) + '\\b', 'i');
      if (re.test(a[2])) {
        var oth = pick(L.adv.filter(function (x, k) { return k !== i; }).map(function (x) { return x[0]; }).concat(pick(P2.en.filter(function (x) { return x !== a[0]; }), 2)), 2);
        return { t: 'mcq', sec: 'Từ nâng cao', skill: 'v', hard: true, text: a[2].replace(re, '_____'), q: 'Chọn từ điền vào chỗ trống', opts: shuffle([a[0]].concat(oth)), ans: a[0], en: true, reveal: a[1], after: [L.id + '_y' + i, a[2]] };
      }
      kind = 'vi';
    }
    if (kind === 'vi') return { t: 'mcq', sec: 'Từ nâng cao', skill: 'v', hard: true, q: 'Từ nào có nghĩa là «' + a[1] + '»?', opts: shuffle([a[0]].concat(pick(P2.en.filter(function (x) { return x !== a[0]; }), 2))), ans: a[0], en: true, after: [L.id + '_a' + i, a[0]] };
    return { t: 'mcq', sec: 'Từ nâng cao', skill: 'v', hard: true, audio: L.id + '_a' + i, say: a[0], q: 'Nghe và chọn nghĩa đúng', opts: shuffle([a[1]].concat(pick(P2.vi.filter(function (x) { return x !== a[1]; }), 2))), ans: a[1], reveal: a[0] };
  }
  function lineMeanQ(L, i) {
    var d = L.dialog[i], others = pick(L.dialog.filter(function (x, k) { return k !== i; }).map(function (x) { return x[2]; }), 2);
    return { t: 'mcq', sec: 'Nghe', skill: 'l', audio: L.id + '_d' + i, say: d[1], q: 'Nghe câu này và chọn nghĩa đúng', opts: shuffle([d[2]].concat(others)), ans: d[2], reveal: d[1] };
  }
  // chèn các câu khó vào nửa sau, cách đều nhau (không bao giờ ở đầu bài)
  function sprinkle(sc, hard) {
    if (!hard.length) return sc;
    var start = Math.floor(sc.length * 0.35), gap = Math.max(2, Math.floor((sc.length - start) / (hard.length + 1)));
    hard.forEach(function (q, j) { sc.splice(Math.min(sc.length, start + gap * (j + 1) + j), 0, q); });
    return sc;
  }
  function oldWords(curId, n) {
    var pool = [];
    for (var d = 1; d <= TOTAL; d++) { var x = dayInfo(d); if (x.type === 'lesson' && S.done[d] && x.L.id !== curId) x.L.vocab.forEach(function (v, i) { pool.push({ L: x.L, i: i }); }); }
    if (pool.length < 6) return [];
    var vi = pool.map(function (x) { return x.L.vocab[x.i][1]; }), en = pool.map(function (x) { return x.L.vocab[x.i][0]; });
    return pick(pool, n).map(function (x, k) { var q = k % 2 ? viQ(x.L, x.i, en) : wordQ(x.L, x.i, vi); q.sec = 'Ôn từ cũ'; return q; });
  }
  function buildScreens(info) {
    var sc = [], Ls, all, pool;
    if (info.type === 'lesson' && S.long !== false) {
      var L0 = info.L, poolVi = L0.vocab.map(function (v) { return v[1]; }), poolEn = L0.vocab.map(function (v) { return v[0]; }), idx = [0, 1, 2, 3, 4, 5];
      idx.forEach(function (i) { sc.push({ t: 'word', sec: 'Từ vựng', L: L0, i: i }); });
      shuffle(idx).forEach(function (i) { sc.push(wordQ(L0, i, poolVi)); });
      var mix = pick(idx, 3).map(function (i) { return viQ(L0, i, poolEn); });
      shuffle(idx).forEach(function (i) { var f = fillQ(L0, i); if (f && mix.length < 7) mix.push(f); });
      shuffle(mix).forEach(function (q) { sc.push(q); });
      sc.push({ t: 'listen', sec: 'Nghe', L: L0 });
      pick(L0.dialog.map(function (d, i) { return i; }).filter(function (i) { return L0.dialog[i][1].split(' ').length >= 4; }), 5).forEach(function (i) { sc.push(lineQ(L0, i)); });
      pick(L0.dialog.map(function (d, i) { return i; }), 2).forEach(function (i) { sc.push(lineMeanQ(L0, i)); });
      var A = L0.adv || [], hq = [];
      if (A.length) {
        A.forEach(function (a, i) { sc.push({ t: 'word', sec: 'Từ nâng cao', L: L0, i: i, adv: true }); });
        sc.push(advQ(L0, 0, 'listen'));
        hq = [advQ(L0, 1, 'listen'), advQ(L0, Math.floor(Math.random() * 3), 'fill'), advQ(L0, 2, 'listen'), advQ(L0, Math.floor(Math.random() * 3), 'vi')];
      }
      var rp = rolePairs(L0).slice(0, 3);
      L0.speak.forEach(function (x, i) { sc.push({ t: 'speak', sec: 'Nói', L: L0, i: i, k: i, of: 4 }); if (i === 1 && hq[0]) sc.push(hq[0]); });
      pick(idx, 3).forEach(function (i, j) { sc.push({ t: 'speak', sec: 'Đọc to', aloud: true, L: L0, k: 7 + j, n: j + 1, of: 3, item: [L0.vocab[i][2], 'Từ cần nhớ: «' + L0.vocab[i][0] + '» (' + L0.vocab[i][1] + ')'], aid: L0.id + '_x' + i }); });
      if (hq[1]) sc.push(hq[1]);
      rp.forEach(function (i, j) { var r = roleScr(L0, i, 4 + j, rp.length); r.n = j + 1; sc.push(r); if (j === 0 && hq[2]) sc.push(hq[2]); });
      sc.push({ t: 'read', sec: 'Đọc', L: L0 });
      oldWords(L0.id, 6).forEach(function (q, j) { sc.push(q); if (j === 2 && hq[3]) sc.push(hq[3]); });
    } else if (info.type === 'lesson') {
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
      var LONG = S.long !== false;
      if (info.type === 'review') {
        pick(all, LONG ? 14 : 10).forEach(function (x, k) { sc.push(k % 2 ? viQ(x.L, x.i, poolEn) : wordQ(x.L, x.i, poolVi)); });
        if (LONG) pick(all, 10).map(function (x) { return fillQ(x.L, x.i); }).filter(Boolean).slice(0, 4).forEach(function (q) { sc.push(q); });
        var two = pick(Ls, LONG ? 2 : 1);
        two.forEach(function (L) { sc.push({ t: 'listen', sec: 'Nghe', L: L }); });
        var sp = []; Ls.forEach(function (L) { L.speak.forEach(function (s, i) { sp.push({ L: L, i: i }); }); });
        pick(sp, 4).forEach(function (x, k) { sc.push({ t: 'speak', sec: 'Nói', L: x.L, i: x.i, k: k, of: 4 }); });
        if (LONG) { var rr = []; Ls.forEach(function (L) { rolePairs(L).forEach(function (i) { rr.push({ L: L, i: i }); }); }); pick(rr, 3).forEach(function (x, j) { sc.push(roleScr(x.L, x.i, 4 + j, 3)); }); }
      } else {
        pick(all, LONG ? 10 : 6).forEach(function (x, k) { sc.push(k % 2 ? viQ(x.L, x.i, poolEn) : wordQ(x.L, x.i, poolVi)); });
        if (LONG) pick(all, 10).map(function (x) { return fillQ(x.L, x.i); }).filter(Boolean).slice(0, 4).forEach(function (q) { sc.push(q); });
        var lines = []; Ls.forEach(function (L) { L.dialog.forEach(function (d, i) { if (d[1].split(' ').length >= 5) lines.push({ L: L, i: i, en: d[1], vi: d[2] }); }); });
        var lv = lines.map(function (x) { return x.vi; });
        pick(lines, LONG ? 5 : 3).forEach(function (x) {
          sc.push({ t: 'mcq', sec: 'Nghe', skill: 'l', audio: x.L.id + '_d' + x.i, say: x.en, q: 'Nghe câu này và chọn nghĩa đúng', opts: shuffle([x.vi].concat(pick(lv.filter(function (v) { return v !== x.vi; }), 2))), ans: x.vi, reveal: x.en });
        });
        var ss = []; Ls.forEach(function (L) { L.speak.forEach(function (s) { ss.push(s); }); });
        var sv = ss.map(function (s) { return s[1]; });
        pick(ss, LONG ? 5 : 3).forEach(function (s) {
          sc.push({ t: 'mcq', sec: 'Đọc', skill: 'r', text: s[0], q: 'Câu này nghĩa là gì?', opts: shuffle([s[1]].concat(pick(sv.filter(function (v) { return v !== s[1]; }), 2))), ans: s[1] });
        });
      }
    }
    if (info.type !== 'lesson' && S.long !== false) {
      var wkA = []; COURSE[info.w].lessons.forEach(function (L) { (L.adv || []).forEach(function (a, i) { wkA.push({ L: L, i: i }); }); });
      var kinds = ['listen', 'vi', 'fill', 'listen', 'vi'];
      sprinkle(sc, pick(wkA, info.type === 'review' ? 5 : 4).map(function (x, j) { return advQ(x.L, x.i, kinds[j]); }));
    }
    sc.push({ t: 'finish', sec: 'Xong' });
    return sc;
  }
  function openDay(d) {
    var info = dayInfo(d);
    unlockAudio();
    loadAdv();
    if (info.L) loadPack(String(info.L.id)); else COURSE[info.w].lessons.forEach(function (L) { loadPack(String(L.id)); });
    P = { d: d, info: info, screens: buildScreens(info), i: 0, sc: { v: [0, 0], l: [0, 0], r: [0, 0], s: [], xp: 0, total: 0, wrong: 0, combo: 0, comboMax: 0, speak80: 0, rec: 0, listenAll: 0, spoke: {}, t0: Date.now() } };
    if (S.cur && S.cur.d === d && S.cur.i > 0 && S.cur.i < P.screens.length - 1 && S.cur.n === P.screens.length) { P.i = S.cur.i; P.sc = S.cur.sc || P.sc; toast('Học tiếp từ chỗ đang dở.'); }
    lessonEl = h('div', { class: 'lesson' });
    document.body.appendChild(lessonEl);
    document.body.style.overflow = 'hidden';
    showScreen();
  }
  function checkUpdate() {
    if (P || PREVIEW || !window.APP_V || !window.fetch) return;
    fetch('version.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
      if (j && j.v && j.v !== window.APP_V && !P) location.reload();
    }).catch(function () { });
  }
  function closeLesson() {
    stopAudio(); abortRec();
    if (lessonEl) lessonEl.remove();
    lessonEl = null; P = null; document.body.style.overflow = '';
    setTimeout(checkUpdate, 1500);
    render();
  }
  function setNext(ok, label) { if (!footBtn) return; footBtn.disabled = !ok; if (label) footBtn.textContent = label; }
  function nextScreen() {
    if (!P) return;
    P.i++; S.cur = { d: P.d, i: P.i, sc: P.sc, n: P.screens.length }; save(); showScreen();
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
      h('div', { class: 'sec' }, s.sec),
      s.t === 'finish' ? null : h('div', { class: 'xp-pill' }, gi('bolt'), h('span', { id: 'xpnow' }, P.sc.xp || 0))));
    bodyEl = h('div', { class: 'l-in' });
    lessonEl.appendChild(h('div', { class: 'l-body' }, bodyEl));
    footBtn = null;
    if (s.t !== 'finish') {
      footBtn = h('button', { class: 'btn', onclick: nextScreen }, 'Tiếp tục');
      lessonEl.appendChild(h('div', { class: 'l-foot' }, h('div', { class: 'in' }, footBtn)));
    }
    ({ word: scrWord, mcq: scrMcq, listen: scrListen, speak: scrSpeak, read: scrRead, finish: scrFinish })[s.t](s);
  }
  var YES = ['Đúng rồi!', 'Chính xác!', 'Chuẩn luôn!', 'Giỏi quá!', 'Tuyệt vời!'];
  function addXP(n, el) {
    if (!P) return;
    P.sc.xp = (P.sc.xp || 0) + n; floatXP(n, el);
    var x = document.getElementById('xpnow'); if (x) { x.textContent = P.sc.xp; x.parentNode.classList.remove('bump'); void x.offsetWidth; x.parentNode.classList.add('bump'); }
  }
  function scored(right, el) {
    var sc = P.sc; sc.total = (sc.total || 0) + 1;
    if (right) {
      sc.combo = (sc.combo || 0) + 1; sc.comboMax = Math.max(sc.comboMax || 0, sc.combo);
      addXP(2, el);
      if ([3, 5, 8, 12, 16, 20].indexOf(sc.combo) >= 0) comboPop(sc.combo); else sfx('ok');
    } else { sc.combo = 0; sc.wrong = (sc.wrong || 0) + 1; sfx('no'); }
  }
  var COMBO = { 3: 'Ba câu liền!', 5: 'Đang vào phong độ!', 8: 'Không cản nổi!', 12: 'Xuất sắc!', 16: 'Quá đỉnh!', 20: 'Huyền thoại!' };
  function comboPop(n) {
    sfx('combo');
    if (n >= 5) setTimeout(function () { addXP(3); }, 350);
    var el = h('div', { class: 'combo-pop', role: 'status' }, mascot('cheer', 46), h('div', null, h('b', null, n + ' câu đúng liên tiếp'), h('span', null, COMBO[n] + (n >= 5 ? ' Thưởng 3 XP.' : ''))));
    lessonEl.appendChild(el);
    setTimeout(function () { el.classList.add('out'); }, 1700);
    setTimeout(function () { el.remove(); }, 2100);
  }
  function setFeedback(right, ans, hard) {
    var foot = lessonEl && lessonEl.querySelector('.l-foot'); if (!foot) return;
    foot.classList.add(right ? 'good' : 'bad');
    foot.firstChild.insertBefore(h('div', { class: 'fbk' }, mascot(right ? 'cheer' : 'oops', 52),
      h('div', null, h('b', null, right ? (hard ? 'Câu khó mà vẫn đúng!' : pick(YES, 1)[0]) : (hard ? 'Câu này khó, sai là bình thường' : 'Chưa đúng rồi')), right ? h('span', null, hard ? '+5 XP' : '+2 XP') : h('span', null, 'Đáp án: ' + ans))), footBtn);
    setNext(true, 'Tiếp tục');
  }
  function mcqBlock(q, opts, ans, o, onAnswer) {
    var wrap = h('div', { class: 'qa' }), list = h('div', { class: 'opts' }), fb = h('div'), qvi = null;
    if (o && o.hard) wrap.appendChild(h('p', { class: 'hard-tag' }, gi('star'), 'Câu khó, đúng được thêm 3 XP'));
    if (Array.isArray(q)) {
      qvi = h('span', { class: 'q-vi', hidden: S.level === 2 }, '(' + q[1] + ')');
      wrap.appendChild(h('p', { class: 'qq en' }, q[0], qvi));
    } else if (q) wrap.appendChild(h('p', { class: 'qq' }, q));
    opts.forEach(function (x) {
      var text = Array.isArray(x) ? x[0] : x;
      var b = h('button', { class: 'opt' + (o && o.en ? ' en' : ''), 'data-k': text, onclick: function () {
        var right = text === ans;
        if (qvi) qvi.hidden = false;
        Array.prototype.forEach.call(list.children, function (c) { c.disabled = true; if (c.getAttribute('data-k') === ans) c.classList.add('right'); var v = c.querySelector('.o-vi'); if (v) v.hidden = false; });
        if (!right) b.classList.add('wrong');
        scored(right, b);
        if (o && o.hard && right) setTimeout(function () { addXP(3, b); }, 400);
        if (o && o.quiet) return onAnswer(right);
        fb.className = 'fb' + (right ? '' : ' no');
        fb.textContent = right ? pick(YES, 1)[0] : 'Chưa đúng, đáp án là câu tô xanh. Gặp lại vài lần là nhớ thôi.';
        if (o && o.reveal) { fb.appendChild(document.createTextNode(' ')); fb.appendChild(h('b', null, o.reveal)); }
        onAnswer(right);
      } }, text, Array.isArray(x) ? h('span', { class: 'o-vi', hidden: true }, x[1]) : null);
      list.appendChild(b);
    });
    wrap.appendChild(list); wrap.appendChild(fb);
    return wrap;
  }

  // -- từ vựng
  function scrWord(s) {
    var A = !!s.adv, list = A ? s.L.adv : s.L.vocab, v = list[s.i], id = s.L.id, wa = A ? '_a' : '_v', xa = A ? '_y' : '_x';
    var big = h('button', { class: 'big-spk', 'aria-label': 'Nghe từ ' + v[0], onclick: function () { playOne(big, id + wa + s.i, v[0]); } }, icon('spk'));
    var exBtn = h('button', { class: 'spk', 'aria-label': 'Nghe câu ví dụ', onclick: function () { playOne(exBtn, id + xa + s.i, v[2]); } }, icon('spk'));
    var mean = h('div', { class: 'm' }, v[1]);
    var hide = S.level === 2 ? h('button', { class: 'hide', onclick: function () { hide.replaceWith(mean); } }, 'Chạm để xem nghĩa') : mean;
    if (A) bodyEl.appendChild(h('p', { class: 'hard-tag' }, gi('star'), 'Từ nâng cao ' + (s.i + 1) + ' trên 3'));
    bodyEl.appendChild(h('p', { class: 'kicker' }, A ? 'Từ này khó hơn một chút. Nghe kỹ, đọc câu ví dụ, lát nữa sẽ gặp lại.' : 'Từ ' + (s.i + 1) + ' trên ' + list.length + '. Nghe, rồi đọc to theo một lần.'));
    bodyEl.appendChild(h('div', { class: 'wordcard' + (A ? ' adv' : '') }, h('div', { class: 'w' }, v[0]), big, hide, h('div', { class: 'ex' }, h('p', null, v[2]), exBtn)));
    bodyEl.appendChild(speedChips());
    setNext(true, s.i === list.length - 1 ? (A ? 'Tiếp tục' : 'Sang phần kiểm tra nhanh') : 'Từ tiếp theo');
    playOne(big, id + wa + s.i, v[0]);
  }
  // -- câu hỏi lựa chọn
  function scrMcq(s) {
    if (s.hard) bodyEl.appendChild(h('p', { class: 'hard-tag' }, gi('star'), 'Câu khó, đúng được thêm 3 XP'));
    bodyEl.appendChild(h('h2', { class: 'q-title' }, s.q));
    if (s.audio) {
      var big = h('button', { class: 'big-spk', 'aria-label': 'Nghe lại', onclick: function () { playOne(big, s.audio, s.say); } }, icon('spk'));
      bodyEl.appendChild(h('div', { style: 'text-align:center;margin:6px 0 4px' }, big));
      playOne(big, s.audio, s.say);
    }
    if (s.text) bodyEl.appendChild(h('div', { class: 'doc' }, h('p', null, s.text)));
    bodyEl.appendChild(mcqBlock(null, s.opts, s.ans, { en: s.en, reveal: s.reveal, quiet: true }, function (right) {
      P.sc[s.skill][1]++; if (right) P.sc[s.skill][0]++;
      if (s.hard && right) setTimeout(function () { addXP(3); }, 400);
      if (s.after) setTimeout(function () { playOne(null, s.after[0], s.after[1]); }, 450);
      setFeedback(right, s.reveal ? s.ans + ' (' + s.reveal + ')' : s.ans, s.hard);
    }));
    setNext(false);
  }
  // -- nghe
  function scrListen(s) {
    var L = s.L, answered = 0, shown = false, okN = 0;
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
        P.sc.l[1]++; if (right) { P.sc.l[0]++; okN++; }
        if (++answered === L.dq.length) { if (okN === L.dq.length) P.sc.listenAll = 1; reveal(); setNext(true); toast('Lời thoại đã hiện ở trên, kéo lên để xem.'); }
      }));
    });
    setNext(false);
  }
  // -- nói
  function scrSpeak(s) {
    var item = s.item || s.L.speak[s.i], en = item[0], id = s.aid || (s.L.id + '_s' + s.i), mineUrl = null, mineAudio = null;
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
        P.sc.spoke = P.sc.spoke || {};
        if (!P.sc.spoke[s.k]) { P.sc.spoke[s.k] = 1; addXP(2, mic); if (res.url) P.sc.rec = (P.sc.rec || 0) + 1; }
        if (res.scored && res.alts.length) {
          var r = scoreSay(en, res.alts);
          tEl.innerHTML = '';
          r.words.forEach(function (w, i) { tEl.appendChild(h('span', { class: r.wordHit[i] ? 'hit' : 'miss' }, w)); tEl.appendChild(document.createTextNode(' ')); });
          P.sc.s[s.k] = Math.max(P.sc.s[s.k] || 0, r.pct);
          if (r.pct >= 80 && P.sc.spoke[s.k] !== 2) { P.sc.spoke[s.k] = 2; P.sc.speak80 = (P.sc.speak80 || 0) + 1; setTimeout(function () { addXP(1, mic); }, 300); sfx('ok'); }
          out.appendChild(h('div', { class: 'score' + (r.pct >= 80 ? '' : ' mid') }, h('b', null, 'Khớp ' + r.pct + '%'), h('div', null,
            r.pct >= 80 ? 'Rõ ràng lắm. Người nghe hiểu ngay.' : r.pct >= 50 ? 'Khá ổn rồi. Thử lại, nói chậm các từ gạch đỏ.' : 'Máy chưa bắt được hết. Nghe mẫu lần nữa rồi nói chậm, rõ từng từ.')));
        } else if (res.scored && !res.url) {
          out.appendChild(h('div', { class: 'score mid' }, 'Máy chưa nghe rõ. Thử nói to hơn một chút nhé.'));
        } else {
          out.appendChild(h('div', { class: 'score' }, res.scored ? 'Đã ghi âm, nhưng máy chưa chấm được lần này. Nghe lại giọng mình rồi so với giọng mẫu nhé.' : 'Đã ghi âm. Bấm nút Giọng mình để nghe lại, rồi so với giọng mẫu.'));
        }
        S.cur = { d: P.d, i: P.i, sc: P.sc, n: P.screens.length }; save();
        setNext(true);
      });
    } }, icon('mic'));
    var pr = null;
    if (s.role) {
      var pb = h('button', { class: 'spk', 'aria-label': 'Nghe lại câu của khách', onclick: function () { playOne(pb, s.prompt.id, s.prompt.en); } }, icon('spk'));
      bodyEl.appendChild(h('p', { class: 'kicker' }, T('Đóng vai chị Hoa, câu ' + (s.n || s.k - 3) + ' trên ' + s.of + '. Nghe khách nói, rồi bấm nút đỏ và đáp lại.')));
      pr = pb;
      bodyEl.appendChild(h('div', { class: 'role-in' }, h('div', { class: 'grow' }, h('div', { class: 'who' }, s.prompt.who + ' nói:'), h('div', { class: 't' }, s.prompt.en), S.level === 1 ? h('div', { class: 'v' }, s.prompt.vi) : null), pb));
      bodyEl.appendChild(h('p', { class: 'kicker', style: 'margin:14px 0 8px' }, 'Chị Hoa đáp:'));
    } else if (s.aloud) bodyEl.appendChild(h('p', { class: 'kicker' }, 'Đọc to câu ví dụ, câu ' + s.n + ' trên ' + s.of + '. Nghe mẫu, rồi bấm nút đỏ và đọc lại.'));
    else bodyEl.appendChild(h('p', { class: 'kicker' }, 'Câu ' + (s.k + 1) + ' trên ' + s.of + '. Nghe mẫu, bấm nút đỏ rồi nói theo.'));
    bodyEl.appendChild(h('div', { class: 'say' }, tEl, h('div', { class: 'v' }, item[1]),
      h('div', { class: 'mic-row' },
        h('div', { class: 'col' }, model, h('span', null, 'Nghe mẫu')),
        h('div', { class: 'col' }, mic, micLab),
        h('div', { class: 'col' }, mine, h('span', null, 'Giọng mình')))));
    bodyEl.appendChild(out);
    bodyEl.appendChild(h('div', { style: 'text-align:center;margin-top:10px' }, h('button', { class: 'link', onclick: function () { setNext(true); nextScreen(); } }, 'Lúc này không tiện nói to, bỏ qua câu này')));
    var last = s.n ? s.n === s.of : s.role ? s.k - 4 === s.of - 1 : s.k === s.of - 1;
    setNext(false, last ? (s.role ? 'Xong phần đóng vai' : s.aloud ? 'Xong phần đọc to' : 'Xong phần nói') : 'Câu tiếp theo');
    if (s.role) playOne(pr, s.prompt.id, s.prompt.en); else playOne(model, id, en);
  }
  // -- đọc
  function scrRead(s) {
    var L = s.L, R = L.read, answered = 0, QS = R.qe || R.q;
    if (R.qe && R.qh && S.long !== false) { QS = QS.slice(); QS.splice(2, 0, R.qh); }
    var vi = h('p', { class: 'vi', hidden: true }, R.vi);
    var spk = h('button', { class: 'chip', onclick: function () { if (spk.classList.contains('playing')) return stopAudio(); playOne(spk, L.id + '_r', R.en); } }, 'Nghe đọc đoạn này');
    var tr = h('button', { class: 'chip', onclick: function () {
      if (S.level === 2 && answered < QS.length) return toast('Trả lời xong 2 câu hỏi rồi xem bản dịch nhé.');
      vi.hidden = !vi.hidden; tr.textContent = vi.hidden ? 'Xem bản dịch' : 'Ẩn bản dịch';
    } }, 'Xem bản dịch');
    bodyEl.appendChild(h('p', { class: 'kicker' }, 'Đọc thầm một lượt. Chỗ nào khó thì xem bản dịch, không sao cả.'));
    bodyEl.appendChild(h('div', { class: 'doc' }, h('h4', null, R.title), h('p', null, R.en), vi));
    bodyEl.appendChild(h('div', { class: 'tools' }, spk, tr));
    if (R.qe) bodyEl.appendChild(h('p', { class: 'kicker', style: 'margin-top:20px' }, 'Trả lời bằng tiếng Anh. Chọn xong sẽ hiện nghĩa tiếng Việt.'));
    QS.forEach(function (q, qi) {
      var block = R.qe ? mcqBlock([(qi + 1) + '. ' + q[0], q[1]], shuffle(q[2]), q[2][0][0], { en: true, hard: q === R.qh }, done)
        : mcqBlock((qi + 1) + '. ' + q[0], shuffle(q[1]), q[1][0], {}, done);
      bodyEl.appendChild(block);
    });
    function done(right) {
      P.sc.r[1]++; if (right) P.sc.r[0]++;
      if (++answered === QS.length) setNext(true);
    }
    setNext(false, 'Hoàn thành buổi học');
  }
  // -- kết thúc
  function scrFinish() {
    var td = today(), first = !S.done[P.d], sc = P.sc, type = P.info.type, firstToday = !S.days[td];
    var nums = sc.s.filter(function (x) { return typeof x === 'number'; });
    var avg = nums.length ? Math.round(nums.reduce(function (a, b) { return a + b; }, 0) / nums.length) : null;
    var tried = sc.s.filter(function (x) { return x !== undefined && x !== false; }).length;
    var perfect = sc.total > 0 && sc.wrong === 0;
    var bonus = (first ? 5 : 2) + (perfect ? 5 : 0), gain = (sc.xp || 0) + bonus;
    var before = todayXP();
    S.done[P.d] = { date: first ? td : S.done[P.d].date, v: sc.v, l: sc.l, r: sc.r, s: avg, n: tried };
    S.days[td] = (S.days[td] || 0) + 1; S.cur = null;
    S.xp += gain; S.xpDays[td] = before + gain;
    var qd = QD(); qd.xp = S.xpDays[td]; qd.combo = Math.max(qd.combo, sc.comboMax || 0); qd.speak80 += sc.speak80 || 0; qd.rec += sc.rec || 0;
    qd.perfect += perfect ? 1 : 0; qd.lessons++; qd.listenAll += sc.listenAll || 0;
    S.perfect += perfect ? 1 : 0; S.speak80 += sc.speak80 || 0;
    var st = streak(); if (st > (S.best || 0)) S.best = st;
    var gift = false; if (firstToday && st > 0 && st % 7 === 0 && S.freezes < 2) { S.freezes++; gift = true; }
    var quests = todayQuests().filter(function (q) { return questProg(q) >= q.n && !qd.claimed[q.id]; });
    quests.forEach(function (q) { qd.claimed[q.id] = true; S.gems += q.g; });
    var badges = newBadges();
    var goalNow = before < S.goal && S.xpDays[td] >= S.goal;
    save();

    var right = sc.v[0] + sc.l[0] + sc.r[0], all = sc.v[1] + sc.l[1] + sc.r[1], ratio = all ? right / all : 1;
    var secs = Math.max(30, Math.round((Date.now() - (sc.t0 || Date.now())) / 1000)), d = new Date();
    var head, sub;
    if (nextDay() === null && first) { head = '{You} đã hoàn thành cả tháng đầu tiên!'; sub = '28 con dấu đỏ. {Me} tự hào về {you} lắm.'; }
    else if (!first) { head = 'Ôn lại xong rồi.'; sub = 'Học lại lần hai bao giờ cũng nhớ lâu hơn.'; }
    else if (perfect) { head = 'Không sai câu nào!'; sub = 'Buổi ' + P.d + ' hoàn hảo, được thưởng thêm 5 XP.'; }
    else if (ratio >= 0.8) { head = 'Xong buổi ' + P.d + ', {you} làm tốt lắm.'; sub = 'Đúng ' + right + ' trên ' + all + ' câu.'; }
    else { head = 'Xong buổi ' + P.d + ' rồi.'; sub = 'Vài câu còn sai là bình thường, cuối tuần có buổi ôn lại. Ngồi vào học đã là thắng rồi.'; }

    var steps = [];
    steps.push(function () {
      var xpEl = h('b', null, '+0');
      var box = h('div', { class: 'finish' },
        h('div', { class: 'seal', role: 'img', 'aria-label': 'Con dấu đã học' }, h('div', null, h('b', null, 'ĐÃ HỌC'), h('span', null, d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear()))),
        h('h2', null, T(head)), h('p', { class: 'sub' }, T(sub)),
        h('div', { class: 'sum3' },
          h('div', { class: 'gold' }, h('span', null, 'XP nhận được'), h('div', null, gi('bolt'), xpEl)),
          h('div', { class: 'green' }, h('span', null, 'Chính xác'), h('div', null, gi('target'), h('b', null, Math.round(100 * ratio) + '%'))),
          h('div', { class: 'blue' }, h('span', null, 'Thời gian'), h('div', null, gi('flame'), h('b', null, Math.floor(secs / 60) + ':' + pad(secs % 60))))));
      bodyEl.appendChild(box);
      sfx('done'); if (perfect || first) confetti(lessonEl);
      var k = 0, tm = setInterval(function () { k = Math.min(gain, k + Math.max(1, Math.round(gain / 18))); xpEl.textContent = '+' + k; if (k >= gain) clearInterval(tm); }, 45);
    });
    if (firstToday && st > 0) steps.push(function () {
      var num = h('b', null, Math.max(0, st - 1));
      bodyEl.appendChild(h('div', { class: 'finish' },
        h('div', { class: 'big-flame grow-in' }, gi('flame'), num),
        h('h2', null, st === 1 ? 'Bắt đầu chuỗi mới!' : st + ' ngày liên tiếp!'),
        h('p', { class: 'sub' }, T(st === 1 ? 'Ngày đầu tiên của chuỗi. Tối mai học tiếp để lửa cháy to hơn nhé.' : 'Lửa vẫn cháy. Tối mai {you} giữ tiếp nhé.')),
        weekFlames(),
        gift ? h('div', { class: 'shield-row', style: 'margin-top:16px' }, gi('shield', 'ice'), h('div', null, h('b', null, 'Tặng 1 khiên giữ chuỗi'), h('span', null, 'Quà cho tròn ' + st + ' ngày học liên tiếp.'))) : null));
      setTimeout(function () { num.textContent = st; num.parentNode.classList.add('bump'); sfx('combo'); }, 500);
    });
    if (quests.length || badges.length || goalNow) steps.push(function () {
      var list = h('div', { class: 'rewards' });
      if (goalNow) list.appendChild(h('div', { class: 'rw' }, gi('bolt', 'gold'), h('div', { class: 'grow' }, h('b', null, 'Đạt mục tiêu ngày'), h('span', null, S.xpDays[td] + '/' + S.goal + ' XP'))));
      quests.forEach(function (q) { list.appendChild(h('div', { class: 'rw' }, gi(q.ic, 'green'), h('div', { class: 'grow' }, h('b', null, 'Xong nhiệm vụ'), h('span', null, q.t)), h('span', { class: 'q-gem' }, gi('gem'), '+' + q.g))); });
      badges.forEach(function (b) { list.appendChild(h('div', { class: 'rw badge' }, h('div', { class: 'medal-c sm', style: 'background:' + b[4] }, gi(b[3])), h('div', { class: 'grow' }, h('b', null, 'Huy hiệu mới: ' + b[1]), h('span', null, b[2])))); });
      bodyEl.appendChild(h('div', { class: 'finish' }, mascot('cheer', 120), h('h2', null, quests.length || badges.length ? 'Phần thưởng hôm nay' : 'Đạt mục tiêu ngày!'), list));
      sfx('chest'); confetti(lessonEl);
    });
    var si = 0, foot = h('div', { class: 'l-foot' }), inner = h('div', { class: 'in' }); foot.appendChild(inner);
    lessonEl.appendChild(foot);
    function show() {
      bodyEl.innerHTML = ''; inner.innerHTML = '';
      steps[si]();
      if (si < steps.length - 1) inner.appendChild(h('button', { class: 'btn chunky', onclick: function () { si++; show(); } }, 'Tiếp tục'));
      else {
        var nd = nextDay(), nx = nd ? dayInfo(nd) : null;
        if (nx) bodyEl.appendChild(h('div', { class: 'note', style: 'text-align:left;margin-top:18px' }, h('p', { style: 'margin:0' }, 'Buổi sau: ', h('b', null, nx.title), '. Hẹn ' + S.addr + ' tối mai lúc ' + S.remind + '.')));
        inner.appendChild(h('button', { class: 'btn chunky', onclick: closeLesson }, 'Về bản đồ'));
        inner.appendChild(h('button', { class: 'btn quiet', onclick: shareProgress }, S.addr === 'mẹ' ? 'Khoe với con' : 'Chia sẻ kết quả'));
      }
    }
    show();
  }

  // ---------- khởi động ----------
  load();
  if (S.goalV !== 2) { if (S.start) S.goal = S.goal <= 10 ? 20 : S.goal <= 20 ? 40 : 60; S.goalV = 2; save(); }
  var carried = takeCarry();
  applyFreezes();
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
  document.addEventListener('visibilitychange', function () { if (document.hidden) { stopAudio(); stopRec(); } else if (!P && S.start) { applyFreezes(); render(); checkUpdate(); } });
  render();
  if (carried) setTimeout(function () { toast(T('Chào {you}! Từ giờ học ở đây nhé.')); }, 400);
  window.__app = { S: function () { return S; }, P: function () { return P; }, scoreSay: scoreSay, render: function () { render(); } };
})();
