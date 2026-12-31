(function () {
  var doc = document;

  var startBtn = doc.getElementById('startBtn');
  var menu = doc.getElementById('startMenu');
  var menuItems = menu ? menu.querySelectorAll('.menu-item') : [];
  function setMenu(open) {
    if (!menu || !startBtn) return;
    menu.hidden = !open;
    startBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open && menuItems.length) menuItems[0].focus();
  }
  if (startBtn) {
    startBtn.addEventListener('click', function () {
      setMenu(menu.hidden);
    });
  }
  doc.addEventListener('click', function (e) {
    if (!menu || menu.hidden) return;
    if (menu.contains(e.target) || (startBtn && startBtn.contains(e.target))) return;
    setMenu(false);
  });
  Array.prototype.forEach.call(menuItems, function (item) {
    item.addEventListener('click', function () { setMenu(false); });
  });

  var tabs = Array.prototype.slice.call(doc.querySelectorAll('.tab'));
  var sections = tabs.map(function (a) { return doc.querySelector(a.getAttribute('href')); });
  function setActiveTab() {
    var y = window.scrollY + 120;
    var current = -1;
    for (var i = 0; i < sections.length; i++) {
      if (sections[i] && sections[i].offsetTop <= y) current = i;
    }
    for (var j = 0; j < tabs.length; j++) {
      if (j === current) tabs[j].setAttribute('aria-current', 'true');
      else tabs[j].removeAttribute('aria-current');
    }
  }
  window.addEventListener('scroll', setActiveTab, { passive: true });
  setActiveTab();

  var worksGrid = doc.getElementById('worksGrid');
  var worksEmpty = doc.getElementById('worksEmpty');
  var worksSearch = doc.getElementById('worksSearch');

  var countEl = doc.getElementById('worksCount');
  var live = doc.getElementById('worksLive');
  var worksData = [];
  var currentCat = 'all';
  var currentQuery = '';
  var expanded = false;
  var more = doc.getElementById('moreWorks');
  more.addEventListener('click', function () {
    expanded = !expanded;
    renderWorks();
    if (!expanded) doc.getElementById('works').scrollIntoView();
    else if (worksGrid.children[4]) worksGrid.children[4].focus({preventScroll:true});
  });
  var filterBtns = Array.prototype.slice.call(doc.querySelectorAll('.fbtn'));

  function plural(n, forms) {
    var a = Math.abs(n) % 100, b = a % 10;
    if (a > 10 && a < 20) return forms[2];
    if (b > 1 && b < 5) return forms[1];
    if (b === 1) return forms[0];
    return forms[2];
  }

  function updateFilterCounts() {
    var counts = { all: worksData.length, design: 0, video: 0, animation: 0, sites: 0 };
    worksData.forEach(function (w) { if (counts[w.cat] != null) counts[w.cat] += 1; });
    filterBtns.forEach(function (b) {
      var cat = b.getAttribute('data-filter');
      var bEl = b.querySelector('b');
      if (bEl && counts[cat] != null) bEl.textContent = counts[cat];
    });
  }

  function workMatches(w, q) {
    if (!q) return true;
    var hay = [w.title, w.short, w.role, w.catLabel, w.year, (w.tools || []).join(' '), (w.facts || []).join(' '), w.task, w.solution, w.result].join(' ').toLowerCase();
    return hay.indexOf(q) !== -1;
  }

  function makeCard(w) {
    var btn = doc.createElement('button');
    btn.type = 'button';
    btn.className = 'card';
    btn.setAttribute('data-cat', w.cat);
    btn.setAttribute('data-id', w.id);
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.setAttribute('aria-label', 'Открыть кейс: ' + w.title + ', ' + w.year);

    var media = doc.createElement('span');
    media.className = 'card-media';
    var img = doc.createElement('img');
    img.src = w.image;
    img.alt = w.title + ' — ' + (w.imageNote || 'обложка проекта');
    img.loading = 'lazy';
    img.decoding = 'async';
    img.width = 1200;
    img.height = 750;
    media.appendChild(img);

    var body = doc.createElement('span');
    body.className = 'card-body';
    var top = doc.createElement('span');
    top.className = 'card-top';
    var cat = doc.createElement('span');
    cat.className = 'cat';
    cat.textContent = w.catLabel;
    var year = doc.createElement('span');
    year.textContent = w.year;
    top.appendChild(cat);
    top.appendChild(year);

    var title = doc.createElement('span');
    title.className = 'card-title';
    title.textContent = w.title;
    var desc = doc.createElement('span');
    desc.className = 'card-desc';
    desc.textContent = w.short;

    var foot = doc.createElement('span');
    foot.className = 'card-foot';
    var role = doc.createElement('span');
    role.className = 'card-role';
    role.textContent = w.role;
    var open = doc.createElement('span');
    open.className = 'card-open';
    open.textContent = 'кейс';
    var arrow = doc.createElement('i');
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = ' ↗';
    open.appendChild(arrow);
    foot.appendChild(role);
    foot.appendChild(open);

    body.appendChild(top);
    body.appendChild(title);
    body.appendChild(desc);
    body.appendChild(foot);
    btn.appendChild(media);
    btn.appendChild(body);
    btn.addEventListener('click', function () { openCase(w, btn); });
    return btn;
  }

  function renderWorks() {
    if (!worksGrid) return;
    var q = currentQuery.trim().toLowerCase();
    var list = worksData.filter(function (w) {
      return (currentCat === 'all' || w.cat === currentCat) && workMatches(w, q);
    });
    worksGrid.textContent = '';
    var preview = currentCat === 'all' && !q && list.length > 4;
    // Show some additional work before the full archive is opened.
    const extras = list.filter(w => !picks.includes(w.id));
    const visible = preview && !expanded ? (extras.length >= 4 ? extras : list).slice(0, 4) : list;
    visible.forEach(function (w) { worksGrid.appendChild(makeCard(w)); });
    more.hidden = !preview;
    more.textContent = expanded ? 'Свернуть список ↑' : 'Показать все работы (' + list.length + ') ↓';
    more.setAttribute('aria-expanded', String(expanded));
    if (worksEmpty) {
      worksEmpty.hidden = list.length > 0;
      worksEmpty.textContent = worksData.length
        ? 'Ничего не найдено. Сбросьте фильтр или запрос.'
        : 'Кейсы не загрузились: проверьте data.json.';
    }
    filterBtns.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-filter') === currentCat ? 'true' : 'false');
    });
    var total = worksData.length;
    var shown = list.length;
    if (countEl) countEl.textContent = shown + ' ' + plural(shown, ['работа', 'работы', 'работ']);
    if (live) live.textContent = 'Показано ' + visible.length + ' из ' + total;
  }

  function applyFilter(cat) {
    currentCat = cat || 'all';
    expanded = currentCat === 'all';
    renderWorks();
  }

  function applySearch(q) {
    currentQuery = q || '';
    renderWorks();
  }

  filterBtns.forEach(function (b) {
    b.addEventListener('click', function () { applyFilter(b.getAttribute('data-filter')); });
  });
  if (worksSearch) {
    worksSearch.addEventListener('input', function () { applySearch(worksSearch.value); });
    worksSearch.addEventListener('search', function () { applySearch(worksSearch.value); });
  }

  fetch('data.json', { cache: 'no-store' })
    .then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    })
    .then(function (data) {
      worksData = (data && data.works) ? data.works : [];
      updateFilterCounts();
      renderWorks();
      renderFeatured();
    })
    .catch(function () {
      worksData = [];
      doc.getElementById('featured').hidden = true;
      updateFilterCounts();
      renderWorks();
    });

  Array.prototype.forEach.call(doc.querySelectorAll('[data-icon-filter]'), function (link) {
    link.addEventListener('click', function () {
      currentQuery = worksSearch.value = '';
      applyFilter(link.getAttribute('data-icon-filter'));
    });
  });

  // MaratOS: one set of projects for the desktop, the collection and the explorer.
  const picks = ['school25','vesna25','concert25','vesna24','debuts25','anim-vesna25','catalog26'];
  const groups = [
    ['vesna25','site-vesna25','anim-vesna25'],
    ['gala25','site-gala25'],
    ['debuts25','anim-debut25']
  ];
  const strip = doc.getElementById('strip');
  const previous = doc.getElementById('prev');
  const next = doc.getElementById('next');
  const position = doc.getElementById('position');
  const findById = id => worksData.find(w => w.id === id);
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function drawPosition() {
    if (!strip.children.length) return;
    const step = strip.children[1] ? strip.children[1].offsetLeft - strip.children[0].offsetLeft : strip.clientWidth;
    if (!step) return;
    const start = Math.round(strip.scrollLeft / step);
    const end = Math.min(strip.children.length, start + Math.round(strip.clientWidth / step));
    previous.disabled = strip.scrollLeft < 2;
    next.disabled = strip.scrollWidth - strip.scrollLeft - strip.clientWidth < 2;
    position.textContent = (end > start + 1 ? (start + 1) + '–' + end : start + 1) + ' из ' + strip.children.length;
  }
  function slide(direction) {
    if (strip.children.length < 2) return;
    const step = strip.children[1].offsetLeft - strip.children[0].offsetLeft;
    strip.scrollBy({left:step * direction, behavior:motion.matches ? 'instant' : 'smooth'});
  }
  previous.onclick = () => slide(-1);
  next.onclick = () => slide(1);
  strip.addEventListener('scroll', drawPosition, {passive:true});
  window.addEventListener('resize', drawPosition);
  strip.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const direction = e.key === 'ArrowRight' ? 1 : -1;
    if (e.target === strip) slide(direction);
    else (direction > 0 ? e.target.nextElementSibling : e.target.previousElementSibling)?.focus();
  });

  function renderFeatured() {
    doc.getElementById('menuCount').textContent = worksData.length;
    strip.replaceChildren();
    const featured = picks.map(findById).filter(Boolean);
    (featured.length ? featured : worksData.slice(0, 6)).forEach(w => {
      const card = makeCard(w);
      card.querySelector('img').loading = 'eager';
      card.querySelector('.card-desc').remove();
      card.querySelector('.card-foot').remove();
      strip.appendChild(card);
    });
    doc.getElementById('featured').hidden = !strip.children.length;
    drawPosition();
  }

  function renderRelated(work) {
    const nav = doc.getElementById('related');
    nav.replaceChildren();
    const group = groups.find(ids => ids.includes(work.id)) || [];
    group.map(findById).filter(Boolean).forEach(item => {
      const part = doc.createElement('button');
      part.type = 'button';
      part.textContent = item.catLabel;
      part.setAttribute('aria-pressed', String(item.id === work.id));
      part.onclick = () => openCase(item, caseFocusReturn);
      nav.appendChild(part);
    });
    nav.hidden = nav.children.length < 2;
  }

  // Section links must also work if the visitor closed or minimized a window.
  doc.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', () => {
    const dest = doc.getElementById(a.hash.slice(1));
    const win = dest?.querySelector(':scope > .win');
    if (win?.hidden) dest.querySelector('.restore').click();
    if (win?.classList.contains('is-min')) win.querySelector('[data-act="min"]').click();
    if (dest?.id === 'works' && !a.hasAttribute('data-icon-filter')) {
      currentQuery = worksSearch.value = '';
      currentCat = 'all';
      expanded = true;
      renderWorks();
    }
  }));
  const clock = doc.getElementById('clock');
  const timeFormat = new Intl.DateTimeFormat('ru-RU',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Samara'});
  function localTime() { clock.textContent = timeFormat.format(new Date()); }
  localTime();
  setInterval(localTime, 10000);

  function jumpTo(y) {
    if (typeof y !== 'number' || isNaN(y)) return;
    var root = doc.documentElement;
    var prev = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    window.scrollTo(0, y);
    root.style.scrollBehavior = prev;
  }

  Array.prototype.forEach.call(doc.querySelectorAll('.win'), function (win) {
    var body = win.querySelector('.win-body');
    var toolbar = win.querySelector('.win-toolbar');
    var bar = win.querySelector('.win-bar');
    var min = win.querySelector('[data-act="min"]');
    var max = win.querySelector('[data-act="max"]');
    var close = win.querySelector('[data-act="close"]');
    var restore = win.parentNode.querySelector('.restore');
    var title = win.querySelector('.win-bar h2');
    var name = title ? title.textContent.split(' — ')[0] : 'окно';
    if (!body || !bar || !min || !max || !close) return;
    var motionOK = !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var EASE = 'cubic-bezier(.2,.8,.2,1)';
    function setBusy(on) { win.classList.toggle('is-busy', on); }
    function setMinUi(collapsed) {
      min.textContent = collapsed ? '□' : '–';
      min.setAttribute('aria-label', collapsed ? 'Развернуть окно' : 'Свернуть окно');
    }
    function finishCollapse(h, b) {
      win.classList.add('is-min');
      body.hidden = true;
      if (toolbar) toolbar.hidden = true;
      win.style.height = '';
      win.style.overflow = '';
      body.style.opacity = '';
      if (h) h.cancel();
      if (b) b.cancel();
      setBusy(false);
    }
    function collapse() {
      if (win.classList.contains('is-min')) return;
      setMinUi(true);
      if (!motionOK) {
        win.classList.add('is-min');
        body.hidden = true;
        if (toolbar) toolbar.hidden = true;
        return;
      }
      var startH = win.getBoundingClientRect().height;
      var barH = bar.getBoundingClientRect().height;
      if (startH <= barH + 2) { finishCollapse(); return; }
      setBusy(true);
      win.style.height = startH + 'px';
      win.style.overflow = 'hidden';
      void win.offsetHeight;
      var h = win.animate([{ height: startH + 'px' }, { height: barH + 'px' }], { duration: 180, easing: EASE, fill: 'forwards' });
      var b = body.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: 'ease-out', fill: 'forwards' });
      h.onfinish = function () { finishCollapse(h, b); };
    }
    function expand() {
      if (!win.classList.contains('is-min')) return;
      win.classList.remove('is-min');
      body.hidden = false;
      if (toolbar) toolbar.hidden = false;
      setMinUi(false);
      if (!motionOK) { body.style.opacity = ''; return; }
      setBusy(true);
      var barH = bar.getBoundingClientRect().height;
      win.style.overflow = 'hidden';
      win.style.height = barH + 'px';
      body.style.opacity = '0';
      void win.offsetHeight;
      var targetH = Math.max(barH, win.scrollHeight);
      var h = win.animate([{ height: barH + 'px' }, { height: targetH + 'px' }], { duration: 190, easing: EASE, fill: 'forwards' });
      var b = body.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: 'ease-out', fill: 'forwards' });
      h.onfinish = function () {
        win.style.height = '';
        win.style.overflow = '';
        body.style.opacity = '';
        h.cancel();
        b.cancel();
        setBusy(false);
      };
    }
    function flipFrom(first, duration, done) {
      var last = win.getBoundingClientRect();
      if (!last.width || !last.height) { if (done) done(); return; }
      if (!motionOK) { if (done) done(); return; }
      var sx = first.width / last.width;
      var sy = first.height / last.height;
      var tx = first.left - last.left;
      var ty = first.top - last.top;
      win.style.transformOrigin = 'top left';
      var a = win.animate([
        { transform: 'translate(' + tx + 'px,' + ty + 'px) scale(' + sx + ',' + sy + ')' },
        { transform: 'none' }
      ], { duration: duration, easing: EASE });
      a.onfinish = function () {
        win.style.transformOrigin = '';
        if (done) done();
      };
    }
    function enterWide(done) {
      var wasMin = win.classList.contains('is-min');
      var first = win.getBoundingClientRect();
      win._pageY = window.scrollY;
      if (wasMin) {
        win.classList.remove('is-min');
        body.hidden = false;
        if (toolbar) toolbar.hidden = false;
        setMinUi(false);
      }
      win.classList.add('is-wide');
      doc.body.classList.add('win-full');
      body.scrollTop = 0;
      var last = win.getBoundingClientRect();
      if (!motionOK) { if (done) done(); return; }
      var sx = first.width / last.width;
      var sy = first.height / last.height;
      var tx = first.left - last.left;
      var ty = first.top - last.top;
      win.style.transformOrigin = 'top left';
      var a = win.animate([
        { transform: 'translate(' + tx + 'px,' + ty + 'px) scale(' + sx + ',' + sy + ')' },
        { transform: 'none' }
      ], { duration: 240, easing: EASE });
      a.onfinish = function () {
        win.style.transformOrigin = '';
        if (done) done();
      };
    }
    function exitWide(done) {
      var first = win.getBoundingClientRect();
      var pageY = typeof win._pageY === 'number' ? win._pageY : window.scrollY;
      win.classList.remove('is-wide');
      doc.body.classList.remove('win-full');
      jumpTo(pageY);
      max.textContent = '□';
      max.setAttribute('aria-label', 'Развернуть окно');
      body.scrollTop = 0;
      if (!motionOK) { if (done) done(); return; }
      flipFrom(first, 220, done);
    }
    function finalizeClose(wide, anim) {
      if (wide) {
        win.classList.remove('is-wide');
        doc.body.classList.remove('win-full');
        jumpTo(win._pageY);
        max.textContent = '□';
        max.setAttribute('aria-label', 'Развернуть окно');
        body.scrollTop = 0;
      }
      win.hidden = true;
      if (anim) anim.cancel();
      win.style.transformOrigin = '';
      win.style.height = '';
      win.style.overflow = '';
      body.style.opacity = '';
      if (restore) {
        restore.hidden = false;
        restore.textContent = 'Открыть окно «' + name + '»';
        restore.focus();
      }
      setBusy(false);
    }
    min.addEventListener('click', function () {
      if (win.classList.contains('is-busy')) return;
      if (win.classList.contains('is-wide')) {
        setBusy(true);
        exitWide(function () { setBusy(false); collapse(); });
        return;
      }
      if (win.classList.contains('is-min')) expand();
      else collapse();
    });
    max.addEventListener('click', function () {
      if (win.classList.contains('is-busy')) return;
      setBusy(true);
      if (win.classList.contains('is-wide')) {
        max.textContent = '□';
        max.setAttribute('aria-label', 'Развернуть окно');
        exitWide(function () { setBusy(false); });
      } else {
        max.textContent = '❐';
        max.setAttribute('aria-label', 'Восстановить окно');
        enterWide(function () { setBusy(false); });
      }
    });
    close.addEventListener('click', function () {
      if (win.classList.contains('is-busy')) return;
      setBusy(true);
      var wide = win.classList.contains('is-wide');
      if (!motionOK) { finalizeClose(wide); return; }
      var a = win.animate([
        { opacity: 1, transform: 'scale(1)' },
        { opacity: 0, transform: 'scale(.98)' }
      ], { duration: 160, easing: 'ease-in' });
      a.onfinish = function () { finalizeClose(wide, a); };
    });
    if (restore) {
      restore.addEventListener('click', function () {
        win.hidden = false;
        restore.hidden = true;
        win.classList.remove('is-min');
        body.hidden = false;
        if (toolbar) toolbar.hidden = false;
        setMinUi(false);
        body.scrollTop = 0;
        if (motionOK) {
          win.animate([
            { opacity: 0, transform: 'scale(.985)' },
            { opacity: 1, transform: 'none' }
          ], { duration: 160, easing: EASE });
        }
        close.focus();
      });
    }
  });

  var caseModal = doc.getElementById('caseModal');
  var caseWin = caseModal ? caseModal.querySelector('.case-win') : null;
  var caseCopy = doc.getElementById('caseCopy');
  var caseImage = doc.getElementById('caseImage');
  var caseCloseBtns = caseModal ? caseModal.querySelectorAll('[data-close]') : [];
  var caseFocusReturn = null;

  function setCaseText(id, value) {
    var el = doc.getElementById(id);
    if (el) el.textContent = value || '';
  }

  function openCase(work, trigger) {
    if (!caseModal || !work) return;
    caseFocusReturn = trigger || doc.activeElement;
    renderRelated(work);
    caseModal.querySelector('.case-body').scrollTop = 0;
    setCaseText('caseTitle', work.title);
    setCaseText('casePath', 'C:\\Марат\\Кейсы\\' + work.id + '.case');
    setCaseText('caseYear', work.year);
    setCaseText('caseKicker', work.catLabel + ' · ' + work.year);
    setCaseText('caseKickerTop', work.catLabel + ' · ' + work.year);
    setCaseText('caseHeading', work.title);
    setCaseText('caseSummary', work.short);
    setCaseText('caseTask', work.task);
    setCaseText('caseSolution', work.solution);
    setCaseText('caseResult', work.result);
    setCaseText('caseRole', 'Роль: ' + (work.role || '—'));
    setCaseText('caseTools', 'Инструменты: ' + ((work.tools && work.tools.length) ? work.tools.join(' · ') : '—'));
    setCaseText('caseNote', work.imageNote || '');
    setCaseText('caseLinkNote', work.linkLabel || '');
    if (caseImage) {
      caseImage.src = work.image;
      caseImage.alt = work.title + ' — ' + (work.imageNote || 'обложка проекта');
    }
    var facts = doc.getElementById('caseFacts');
    if (facts) {
      facts.textContent = '';
      (work.facts || []).forEach(function (f) {
        var s = doc.createElement('span');
        s.textContent = f;
        facts.appendChild(s);
      });
    }
    var link = doc.getElementById('caseLink');
    if (link) {
      if (work.link) {
        link.hidden = false;
        link.href = work.link;
        link.setAttribute('aria-label', 'Открыть проект: ' + work.title + ' (в новой вкладке)');
      } else {
        link.hidden = true;
      }
    }
    if (caseCopy) caseCopy.scrollTop = 0;
    caseModal.hidden = false;
    doc.body.classList.add('modal-open');
    var focusTarget = caseModal.querySelector('.wbtn.close') || caseWin;
    if (focusTarget) focusTarget.focus();
  }

  function closeCase() {
    if (!caseModal || caseModal.hidden) return;
    caseModal.hidden = true;
    doc.body.classList.remove('modal-open');
    if (caseFocusReturn && typeof caseFocusReturn.focus === 'function') caseFocusReturn.focus();
  }

  if (caseModal) {
    caseModal.addEventListener('click', function (e) {
      if (e.target.closest('[data-close]')) closeCase();
    });
    doc.addEventListener('keydown', function (e) {
      if (caseModal.hidden) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeCase();
        return;
      }
      if (e.key !== 'Tab') return;
      var focusables = caseModal.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])');
      focusables = Array.from(focusables).filter(el => el.getClientRects().length);
      if (!focusables.length) return;
      var first = focusables[0], last = focusables[focusables.length - 1];
      if (e.shiftKey && doc.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && doc.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
  }

  function restoreWide() {
    var open = doc.querySelector('.win.is-wide');
    if (!open || open.classList.contains('is-busy')) return;
    var py = open._pageY;
    open.classList.remove('is-wide');
    var mx = open.querySelector('[data-act="max"]');
    if (mx) {
      mx.textContent = '□';
      mx.setAttribute('aria-label', 'Развернуть окно');
    }
    doc.body.classList.remove('win-full');
    jumpTo(py);
    var b = open.querySelector('.win-body');
    if (b) b.scrollTop = 0;
  }
  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !e.defaultPrevented) { setMenu(false); restoreWide(); }
  });
  /* ---------- вход владельца ---------- */
  var ownerBtn = doc.getElementById('ownerPanelBtn');
  var ownerLabel = doc.getElementById('ownerPanelLabel');
  var OWNER_TOKEN_KEY = 'portfolio_admin_token';
  var OWNER_LOGIN = 'maratizna';
  var OWNER_REPO = 'maratizna/portfolio';
  function setOwnerVisible(show, label) {
    if (!ownerBtn) return;
    ownerBtn.hidden = !show;
    if (label && ownerLabel) ownerLabel.textContent = label;
  }
  function ownerHint() {
    var raw = String(window.location.search || '') + String(window.location.hash || '');
    return /(?:^|[?&#])owner(?:=1)?(?:$|[&#])/.test(raw);
  }
  function checkOwner() {
    var token = '';
    try { token = localStorage.getItem(OWNER_TOKEN_KEY) || ''; } catch (e) {}
    if (!token) {
      setOwnerVisible(ownerHint(), 'Войти как владелец');
      return;
    }
    setOwnerVisible(false);
    var headers = { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json' };
    fetch('https://api.github.com/user', { headers: headers, cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('auth'); return r.json(); })
      .then(function (user) {
        if (!user || user.login !== OWNER_LOGIN) throw new Error('owner');
        return fetch('https://api.github.com/repos/' + OWNER_REPO, { headers: headers, cache: 'no-store' });
      })
      .then(function (r) { if (!r.ok) throw new Error('repo'); return r.json(); })
      .then(function (repo) {
        var canWrite = !!(repo && repo.permissions && (repo.permissions.push || repo.permissions.admin));
        if (canWrite) setOwnerVisible(true, 'Панель управления');
        else setOwnerVisible(false);
      })
      .catch(function () { setOwnerVisible(false); });
  }
  checkOwner();
  window.addEventListener('storage', function (e) {
    if (e.key === OWNER_TOKEN_KEY) checkOwner();
  });
  window.addEventListener('hashchange', function () {
    if (ownerHint()) checkOwner();
  });
})();
