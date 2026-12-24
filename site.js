(function () {
  var GM = window.GM || { fb: [], videos: [] };
  var CATS = { sci: '#155e7e', math: '#f2cd36', eng: '#cf2c47', art: '#6b3fa0', move: '#1f7a61', out: '#b9560f' };
  var ICONS = {
    sci: '<path d="M24 8h16M27 8v18L12 52q-2 6 4 6h32q6 0 4-6L37 26V8M20 42h24"/>',
    math: '<path d="M8 54H56L14 12Z"/><path d="M34 54a20 20 0 0 0-6-14"/>',
    eng: '<path d="M6 50 20 12 34 50M11 38h18"/><circle cx="47" cy="40" r="10"/><path d="M57 28v22"/>',
    art: '<path d="M24 48V14l30-6v34"/><circle cx="16" cy="48" r="8"/><circle cx="46" cy="42" r="8"/>',
    move: '<path d="M24 8h16l-3 20H27ZM10 34h16l-3 22H13ZM38 34h16l-3 22H41Z"/>',
    out: '<path d="M6 16h48q4 0 4 4v26H6ZM6 32h52M24 16v16M42 16v16"/><circle cx="18" cy="48" r="6"/><circle cx="46" cy="48" r="6"/>'
  };
  var FEATURE = ['1948147972816360', '2419795408838690', '1448594653808949', '1115928620962412', '1400816641512996', '1823041181999037', '2602589036857882', '1611117633695519'];
  var POURS = [
    ['#d9304c', '變紅了！', '檸檬汁是酸性的。'],
    ['#d8478a', '變成粉紅！', '醋也是酸性的。'],
    ['#6b3fa0', '還是紫色', '清水是中性的，顏色不變。'],
    ['#2b78b8', '變藍了！', '小蘇打水是鹼性的。'],
    ['#23856a', '變綠了！', '肥皂水也是鹼性的。']
  ];
  var FB = {};
  (GM.fb || []).forEach(function (id) { FB[String(id)] = 1; });
  var videos = GM.videos || [];

  function byId(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function len(n) {
    n = Math.max(0, Math.round(n));
    return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0');
  }
  function icon(cat) {
    return '<svg class="ic" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[cat] || ICONS.out) + '</svg>';
  }
  function card(v) {
    var meta = esc(v.who || v.gradeLabel || '');
    if (v.campus === 'fx') meta = '復興校・強納生' + (meta ? '・' + meta : '');
    var tail = FB[v.id] ? '到 Facebook 看' : len(v.sec);
    return '<button type="button" class="card ' + (v.cat === 'sci' ? 'k' : v.cat) + '" data-v="' + esc(v.id) + '" style="--c:' + (CATS[v.cat] || '#155e7e') + '"><span class="po">' + icon(v.cat) + '<strong>' + esc(v.title) + '</strong><span class="pl" aria-hidden="true"></span></span><span class="me"><span>' + meta + '</span><span>' + tail + '</span></span></button>';
  }
  function paint(el, list) {
    if (!el) return;
    el.innerHTML = list.map(card).join('');
  }
  var COURSE_NAME = { care: '全科課輔', math: '資優數學', eng: '美語', sci: '自然課', studio: '美術、音樂與體能', out: '走出教室' };
  var GRADE_NAME = { n1: '新小一', g1: '一年級', g2: '二年級', g3: '三年級', g4: '四年級', g5: '五年級', g6: '六年級' };
  function ofCourse(key) {
    return videos.filter(function (v) { return v.course === key || v.also === key; });
  }
  function studioList() {
    return videos.filter(function (v) { return v.course === 'art' || v.course === 'move' || v.also === 'art' || v.also === 'move'; });
  }
  function filmHref(query) {
    if (document.body.getAttribute('data-page') === 'goldmedal_full.html') return '?' + query + '#films';
    return 'films.html?' + query;
  }
  function paintLimited(el, list) {
    var picked = [];
    list.forEach(function (v) {
      if (!v || usedOnPage[v.id]) return;
      usedOnPage[v.id] = 1;
      picked.push(v);
    });
    var SHOW = 6;
    paint(el, picked.slice(0, SHOW));
    if (picked.length > SHOW) {
      var more = document.createElement('p');
      more.className = 'morev';
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn o';
      b.textContent = '再看 ' + (picked.length - SHOW) + ' 支';
      b.addEventListener('click', function () { paint(el, picked); more.remove(); });
      more.appendChild(b);
      el.insertAdjacentElement('afterend', more);
    }
  }

  document.querySelectorAll('[data-count]').forEach(function (el) {
    var c = el.getAttribute('data-count');
    el.textContent = videos.filter(function (v) { return v.cat === c; }).length + ' 支';
  });

  paint(byId('feature'), FEATURE.map(function (id) {
    return videos.find(function (v) { return v.id === id; });
  }).filter(Boolean));

  var usedOnPage = {};
  document.querySelectorAll('[data-v]').forEach(function (el) {
    var id = el.getAttribute('data-v');
    if (id) usedOnPage[id] = 1;
  });
  document.querySelectorAll('[data-course]').forEach(function (el) {
    var key = el.getAttribute('data-course');
    var list = key === 'studio' ? studioList() : ofCourse(key);
    paintLimited(el, list);
  });
  document.querySelectorAll('[data-grade]').forEach(function (el) {
    var g = el.getAttribute('data-grade');
    var list = videos.filter(function (v) { return (v.grades || []).indexOf(g) !== -1; });
    paintLimited(el, list);
  });
  var campWall = byId('campWall');
  if (campWall) paint(campWall, videos.filter(function (v) { return v.camp && v.season !== 'winter'; }));
  var winterWall = byId('winterWall');
  if (winterWall) paint(winterWall, videos.filter(function (v) { return v.season === 'winter'; }));

  var browse = byId('browse');
  if (browse) {
    var themes = byId('themes');
    var fGrade = byId('fGrade');
    var fWho = byId('fWho');
    var fQ = byId('fQ');
    var names = [];
    videos.forEach(function (v) {
      (v.teachers || []).forEach(function (t) { if (names.indexOf(t) === -1) names.push(t); });
    });
    names.sort();
    fWho.innerHTML = '<option value="">全部老師</option>' + names.map(function (t) {
      return '<option value="' + esc(t) + '">' + esc(t) + '</option>';
    }).join('');
    function read() {
      var u = new URL(location.href);
      return {
        theme: u.searchParams.get('theme') || '',
        grade: u.searchParams.get('grade') || '',
        who: u.searchParams.get('who') || '',
        q: u.searchParams.get('q') || '',
        course: u.searchParams.get('course') || ''
      };
    }
    function write(state) {
      var u = new URL(location.href);
      ['theme', 'grade', 'who', 'q', 'course'].forEach(function (k) {
        if (state[k]) u.searchParams.set(k, state[k]);
        else u.searchParams.delete(k);
      });
      try { history.replaceState(null, '', u.pathname + u.search + u.hash); } catch (err) {}
    }
    function inCourse(v, course) {
      if (!course) return true;
      if (course === 'studio') return v.course === 'art' || v.course === 'move' || v.also === 'art' || v.also === 'move';
      return v.course === course || v.also === course;
    }
    function apply(state, push) {
      courseOn = state.course || '';
      themes.querySelectorAll('button').forEach(function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-theme') === state.theme ? 'true' : 'false');
      });
      fGrade.value = state.grade;
      fWho.value = state.who && names.indexOf(state.who) !== -1 ? state.who : '';
      fQ.value = state.q;
      var q = state.q.trim().toLowerCase();
      var list = videos.filter(function (v) {
        if (state.theme && v.cat !== state.theme) return false;
        if (!inCourse(v, state.course)) return false;
        if (state.grade && (v.grades || []).indexOf(state.grade) === -1) return false;
        if (state.who && (v.teachers || []).indexOf(state.who) === -1) return false;
        if (q) {
          var blob = (v.title + ' ' + v.who + ' ' + v.gradeLabel + ' ' + (v.teachers || []).join(' ') + ' ' + v.find).toLowerCase();
          if (blob.indexOf(q) === -1) return false;
        }
        return true;
      });
      paint(browse, list);
      var courseNote = COURSE_NAME[state.course] ? '，' + COURSE_NAME[state.course] : '';
      byId('count').textContent = '現在 ' + list.length + ' 支' + courseNote;
      byId('empty').hidden = list.length !== 0;
      if (push) write({ theme: state.theme, grade: state.grade, who: fWho.value, q: state.q, course: state.course || '' });
    }
    function current() {
      var on = themes.querySelector('[aria-pressed=true]');
      return { theme: on ? (on.getAttribute('data-theme') || '') : '', grade: fGrade.value, who: fWho.value, q: fQ.value, course: courseOn };
    }
    var courseOn = '';
    themes.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      var s = current();
      s.theme = b.getAttribute('data-theme') || '';
      s.course = '';
      apply(s, true);
    });
    fGrade.addEventListener('change', function () { apply(current(), true); });
    fWho.addEventListener('change', function () { apply(current(), true); });
    fQ.addEventListener('input', function () { apply(current(), true); });
    byId('fClear').addEventListener('click', function () { apply({ theme: '', grade: '', who: '', q: '', course: '' }, true); });
    var start = read();
    if (start.who && names.indexOf(start.who) === -1) start.who = '';
    if (start.course && !COURSE_NAME[start.course]) start.course = '';
    courseOn = start.course;
    apply(start, false);
  }

  var NEWS = window.GM_NEWS || [];
  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function isPast(n) { return !!n['到期日'] && String(n['到期日']) < today(); }
  function newsItem(n) {
    var lines = [].concat(n['內容'] || []).map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('');
    var img = n['圖片'] ? '<img src="' + esc(n['圖片']) + '" alt="' + esc(n['標題'] || '') + '" loading="lazy">' : '';
    var link = n['連結'] ? '<a class="lk" href="' + esc(n['連結']) + '">看詳細</a>' : '';
    return '<article class="ni"><p class="nm"><span class="ncp">' + esc(n['校區'] || '') + '</span><time>' + esc(n['日期'] || '') + '</time></p><h3>' + esc(n['標題'] || '') + '</h3>' + lines + img + link + '</article>';
  }
  var sortedNews = NEWS.slice().sort(function (a, b) { return String(b['日期'] || '').localeCompare(String(a['日期'] || '')); });
  document.querySelectorAll('[data-news]').forEach(function (el) {
    var want = el.getAttribute('data-news');
    var list = sortedNews.filter(function (n) { return want === 'past' ? isPast(n) : !isPast(n); });
    var lim = Number(el.getAttribute('data-limit') || 0);
    if (lim) list = list.slice(0, lim);
    el.innerHTML = list.map(newsItem).join('');
    if (want === 'past' && byId('pastBox')) byId('pastBox').hidden = list.length === 0;
    if (want === 'current' && byId('newsEmpty')) byId('newsEmpty').hidden = list.length !== 0;
  });

  var picks = Array.prototype.slice.call(document.querySelectorAll('[data-pick]'));
  if (picks.length) {
    var vps = Array.prototype.slice.call(document.querySelectorAll('.vp'));
    function choose(key, scroll) {
      picks.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-pick') === key ? 'true' : 'false'); });
      vps.forEach(function (p) { p.hidden = p.getAttribute('data-campus') !== key; });
      if (scroll) { var on = byId(key); if (on) on.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
    }
    vps.forEach(function (p) { p.hidden = true; });
    picks.forEach(function (b) {
      b.addEventListener('click', function () {
        var key = b.getAttribute('data-pick');
        choose(key, true);
        try { history.replaceState(null, '', '#' + key); } catch (err) {}
      });
    });
    var h = location.hash.replace('#', '');
    if (h === 'fuxing' || h === 'yuwen') choose(h, false);
  }

  var dlg = byId('dlg');
  function openVideo(id) {
    var v = videos.find(function (x) { return x.id === id; });
    var wideVideo = false;
    if (!v) {
      var btn = document.querySelector('[data-v="' + id + '"][data-t]');
      if (!btn) return;
      v = { id: id, title: btn.getAttribute('data-t') };
      wideVideo = !btn.hasAttribute('data-reel');
    }
    var url = wideVideo ? 'https://www.facebook.com/watch/?v=' + v.id : 'https://www.facebook.com/reel/' + v.id;
    if (FB[v.id]) {
      window.open(url, '_blank', 'noopener');
      return;
    }
    if (!dlg) return;
    byId('dt').textContent = v.title;
    byId('dl').href = url;
    byId('dl').textContent = '到 Facebook 看';
    if (!dlg.open) dlg.showModal();
    var wide = Math.max(280, byId('df').clientWidth || 360);
    var tall = wideVideo ? Math.round(wide * 9 / 16) : Math.round(wide * 16 / 9);
    var src = 'https://www.facebook.com/plugins/video.php?href=' + encodeURIComponent(url) + '&show_text=false&width=' + wide + '&height=' + tall;
    byId('df').innerHTML = '<iframe allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="' + esc(v.title) + '" width="' + wide + '" height="' + tall + '" style="width:100%;height:' + tall + 'px" src="' + src + '"></iframe>';
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-v]');
    if (!b) return;
    e.preventDefault();
    openVideo(b.getAttribute('data-v'));
  });
  if (dlg) {
    byId('dx').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', function () { byId('df').replaceChildren(); });
  }

  /* 校區第一句：config.js 的 GM_LINE 有填才換，空著照網頁原本的字 */
  var LINES = window.GM_LINE || {};
  Array.prototype.forEach.call(document.querySelectorAll('[data-line]'), function (el) {
    var line = LINES[el.getAttribute('data-line')];
    if (line) el.textContent = line;
  });

  /* 立案資料：config.js 三格都填了才會出現在頁尾，沒填就不顯示 */
  var foot = document.querySelector('footer .w');
  var LIC = window.GM_LICENSE || {};
  [['fuxing', '復興校'], ['yuwen', '裕文校']].forEach(function (c) {
    var x = LIC[c[0]] || {};
    if (!foot || !x.name || !x.org || !x.no) return;
    var s = document.createElement('span');
    s.className = 'lic';
    s.textContent = c[1] + '立案　' + x.name + '　' + x.org + '　' + x.no;
    foot.appendChild(s);
  });

  var tel = byId('tel');
  document.querySelectorAll('.js-call').forEach(function (b) {
    b.addEventListener('click', function () { if (tel && !tel.open) tel.showModal(); });
  });
  if (tel) {
    byId('tx').addEventListener('click', function () { tel.close(); });
    tel.addEventListener('click', function (e) {
      if (e.target === tel || e.target.closest('a')) tel.close();
    });
  }

  var lab = byId('lab');
  var pour = byId('pour');
  if (lab && pour) {
    var buttons = Array.prototype.slice.call(pour.querySelectorAll('button'));
    var used = false;
    function pourAt(i) {
      var row = POURS[i];
      lab.classList.remove('go');
      void lab.offsetWidth;
      lab.classList.add('go');
      setTimeout(function () {
        lab.style.setProperty('--liq', row[0]);
        byId('st').textContent = row[1];
        byId('sd').textContent = row[2];
      }, 380);
      buttons.forEach(function (b, j) { b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
    }
    buttons.forEach(function (b, i) {
      b.type = 'button';
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () { used = true; pourAt(i); });
    });
    setTimeout(function () { if (!used) pourAt(0); }, 1200);
  }

  var scA = byId('scA');
  var scB = byId('scB');
  if (scA && scB) {
    var openA = byId('openA');
    var openB = byId('openB');
    var lenB = byId('lenB');
    function draw(svg, deg, blade) {
      var half = deg * Math.PI / 360;
      var cx = 150;
      var cy = 198;
      var x1 = cx - Math.sin(half) * blade;
      var y1 = cy - Math.cos(half) * blade;
      var x2 = cx + Math.sin(half) * blade;
      var y2 = cy - Math.cos(half) * blade;
      var ar = 42;
      var ax1 = cx - Math.sin(half) * ar;
      var ay1 = cy - Math.cos(half) * ar;
      var ax2 = cx + Math.sin(half) * ar;
      var ay2 = cy - Math.cos(half) * ar;
      svg.innerHTML = '<path d="M' + cx + ' ' + cy + ' L' + ax1.toFixed(1) + ' ' + ay1.toFixed(1) + ' A' + ar + ' ' + ar + ' 0 0 1 ' + ax2.toFixed(1) + ' ' + ay2.toFixed(1) + ' Z" fill="#f2cd36"/>' +
        '<path d="M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' L' + cx + ' ' + cy + ' L' + x2.toFixed(1) + ' ' + y2.toFixed(1) + '" fill="none" stroke="#0e3f56" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<circle cx="' + (cx - 16) + '" cy="' + (cy + 8) + '" r="16" fill="none" stroke="#155e7e" stroke-width="6"/>' +
        '<circle cx="' + (cx + 16) + '" cy="' + (cy + 8) + '" r="16" fill="none" stroke="#155e7e" stroke-width="6"/>' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="5" fill="#0e3f56"/>' +
        '<text x="150" y="28" text-anchor="middle" font-size="22" font-weight="800" fill="#0e3f56">' + deg + ' 度</text>';
    }
    function sync() {
      var a = Number(openA.value);
      var b = Number(openB.value);
      var blade = Number(lenB.value);
      draw(scA, a, 96);
      draw(scB, b, blade);
      byId('degA').textContent = a + ' 度';
      byId('degB').textContent = b + ' 度';
      var verdict = byId('verdict');
      var note = byId('vnote');
      if (a === b) {
        verdict.textContent = '一樣大';
        note.textContent = blade === 96 ? '兩邊張開一樣多，角就一樣大。' : '刀刃一長一短，張開一樣多，角還是一樣大。';
      } else {
        verdict.textContent = '不一樣大';
        note.textContent = '張開的程度不一樣，角就不一樣。跟刀刃長短無關。';
      }
    }
    openA.addEventListener('input', sync);
    openB.addEventListener('input', sync);
    lenB.addEventListener('input', sync);
    sync();
  }

  var panels = Array.prototype.slice.call(document.querySelectorAll('.pn'));
  var more = byId('more');
  if (panels.length && more && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var root = document.documentElement;
    var dots = Array.prototype.slice.call(document.querySelectorAll('.dots a'));
    var lock = 0;
    function dockH() { return innerWidth <= 820 ? 64 : 0; }
    function cur() {
      var k = 0;
      panels.forEach(function (p, j) { if (scrollY >= p.offsetTop - 3) k = j; });
      return k;
    }
    function onScroll() {
      root.classList.toggle('snap', scrollY < more.offsetTop - 2);
      var y = scrollY;
      var k = 0;
      panels.forEach(function (p, j) { if (y >= p.offsetTop - innerHeight / 2) k = j; });
      dots.forEach(function (d, j) { d.classList.toggle('on', j === k); });
    }
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    onScroll();
    function edge(d) {
      if ((dlg && dlg.open) || (tel && tel.open)) return -1;
      if (scrollY > more.offsetTop - 4 && d < 0) return -1;
      var k = cur();
      var p = panels[k];
      if (d > 0) {
        if (k === panels.length - 1 && scrollY + innerHeight - dockH() >= p.offsetTop + p.offsetHeight - 30) return -1;
        return scrollY + innerHeight - dockH() >= p.offsetTop + p.offsetHeight - 30 && k < panels.length - 1 ? k + 1 : -1;
      }
      return scrollY <= p.offsetTop + 6 && k > 0 ? k - 1 : -1;
    }
    function go(k) {
      lock = Date.now() + 850;
      scrollTo({ top: panels[k].offsetTop, behavior: 'smooth' });
    }
    addEventListener('wheel', function (e) {
      if (e.ctrlKey || Math.abs(e.deltaY) < 4) return;
      if (e.target.closest && e.target.closest('input,textarea,select,dialog')) return;
      if (Date.now() < lock) { e.preventDefault(); return; }
      var k = edge(e.deltaY);
      if (k >= 0) { e.preventDefault(); go(k); }
    }, { passive: false });
    var y0 = null;
    var x0 = 0;
    var pg = -1;
    addEventListener('touchstart', function (e) {
      if (e.target.closest && e.target.closest('input,textarea,select')) { y0 = null; return; }
      y0 = e.touches.length === 1 ? e.touches[0].clientY : null;
      x0 = e.touches[0].clientX;
      pg = -1;
    }, { passive: true });
    addEventListener('touchmove', function (e) {
      if (y0 === null || e.touches.length > 1) return;
      if (Date.now() < lock) { if (e.cancelable) e.preventDefault(); return; }
      var d = y0 - e.touches[0].clientY;
      if (pg < 0 && Math.abs(d) > 6 && Math.abs(d) > Math.abs(x0 - e.touches[0].clientX)) pg = edge(d);
      if (pg >= 0 && e.cancelable) e.preventDefault();
    }, { passive: false });
    addEventListener('touchend', function (e) {
      if (y0 !== null && pg >= 0 && Math.abs(y0 - e.changedTouches[0].clientY) > 36) go(pg);
      y0 = null;
      pg = -1;
    }, { passive: true });
  }
})();
