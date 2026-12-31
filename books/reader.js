/* Enhancement for the single-page readers. All chapters and definitions are
   in the document itself, including when opened offline. */
(function () {
  'use strict';
  const book = document.body.dataset.book;
  const editions = {
    vibe: { for: '写给第一次让 AI 帮忙做软件的你', wrap: '好了', alt: '羽毛球场上方，两扇浏览器窗口各自存着一份报名表。' },
    decisions: { for: '写给常用 AI 查资料、拿主意的你', alt: '一间出租屋的剖面图，房间旁放着钥匙和标明尺寸的图纸。' },
    writing: { for: '写给常请 AI 润色文章的你', wrap: '，', alt: '一封留有手改痕迹的短笺，一支铅笔和两颗衣扣。' }
  };
  const edition = editions[book];
  if (!edition) return;
  const intro = document.querySelector('.book-intro');
  const chapters = Array.from(document.querySelectorAll('main > .chapter'));
  if (!intro || !chapters.length) return;
  const title = intro.querySelector('h1').textContent.trim();
  const home = '../../index.html';
  const shelf = '../index.html';
  const storageKey = 'ai-rookie:reader:' + book;
  const pad = n => String(n).padStart(2, '0');
  const chapterName = i => '第 ' + pad(i + 1) + ' 章';
  const create = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text) el.textContent = text;
    return el;
  };
  const link = (href, label, cls) => {
    const node = create('a', cls, label);
    node.href = href;
    return node;
  };
  const icons = {
    menu: 'M3 5h18M3 12h18M3 19h18',
    arrow: 'M4 12h16m-7-7 7 7-7 7',
    close: 'M6 6l12 12M6 18 18 6',
    search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM15 15l6 6',
    book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14'
  };
  function icon(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const path = document.createElementNS(svg.namespaceURI, 'path');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.classList.add('rb-icon');
    path.setAttribute('d', icons[name]);
    svg.append(path);
    return svg;
  }
  function button(name, label, cls = 'rb-action') {
    const btn = create('button', cls);
    btn.type = 'button';
    if (name) btn.append(icon(name));
    if (label) btn.append(create('span', '', label));
    return btn;
  }
  // Use section and paragraph anchors. A pixel offset breaks as soon as type
  // reflows on a smaller screen or a figure is expanded.
  const stops = [];
  const firstUses = new Map();
  chapters.forEach((section, i) => {
    const h2 = section.querySelector('h2');
    section.dataset.title ||= h2.textContent.trim();
    h2.id ||= section.id + '-title';
    section.setAttribute('aria-labelledby', h2.id);
    stops.push({ node: section, chapter: i });
    const blocks = section.querySelectorAll(':scope > :is(h3,p,blockquote,figure,aside,ul,ol,pre,details,table,.table-wrap)');
    blocks.forEach((element, j) => {
      element.id ||= section.id + '-b' + (j + 1);
      stops.push({ node: element, chapter: i });
      element.querySelectorAll('[data-term]').forEach(term => {
        if (!firstUses.has(term.dataset.term)) firstUses.set(term.dataset.term, { element, i });
      });
    });
    section.prepend(create('div', 'rb-folio', chapterName(i)));
  });
  function lastStop() {
    try {
      const saved = localStorage.getItem(storageKey);
      return stops.find(stop => stop.node.id === saved);
    } catch { return null; }
  }
  let activeStop = lastStop();
  const header = create('nav', 'rb-nav');
  header.setAttribute('aria-label', '阅读导航');
  const inner = create('div', 'rb-nav-in');
  const brand = link(home, 'ai-rookie', 'rb-brand');
  const mark = create('img');
  mark.src = '../../assets/mark.svg';
  mark.alt = '';
  brand.prepend(mark);
  const crumb = link('#cover', title, 'rb-crumb');
  const actions = create('div', 'rb-nav-actions');
  const books = link(shelf, '书架', 'rb-shelf');
  books.prepend(icon('book'));
  const glossaryButton = button('search', '词典');
  glossaryButton.append(create('kbd', 'rb-key', '/'));
  glossaryButton.setAttribute('aria-label', '查阅本书词典');
  glossaryButton.setAttribute('aria-keyshortcuts', '/');
  const contentsButton = button('menu', '目录');
  const number = create('span', 'rb-count', pad(chapters.length) + ' 章');
  contentsButton.append(number);
  actions.append(books, glossaryButton, contentsButton);
  inner.append(brand, crumb, actions);
  const progress = create('div', 'rb-progress');
  progress.setAttribute('aria-hidden', 'true');
  header.append(inner, progress);
  document.body.prepend(link('#' + chapters[0].id, '跳到正文', 'rb-skip'), header);

  intro.id = 'cover';
  const copy = create('div', 'rb-copy');
  copy.append(...Array.from(intro.childNodes));
  copy.prepend(create('div', 'rb-kicker', edition.for));
  const heading = copy.querySelector('h1');
  const split = edition.wrap && title.includes(edition.wrap)
    ? title.indexOf(edition.wrap) + edition.wrap.length : title.length;
  heading.textContent = '';
  heading.setAttribute('aria-label', title);
  for (const line of [title.slice(0, split), title.slice(split)]) {
    if (!line.trim()) continue;
    const fragment = create('span');
    line.trim().split(/(AI)/).forEach(part => fragment.append(part === 'AI' ? create('em', '', part) : part));
    heading.append(fragment);
  }
  const begin = create('div', 'rb-begin');
  const start = create('a', 'rb-start');
  function setStart(stop) {
    start.href = '#' + (stop ? stop.node : chapters[0]).id;
    start.textContent = stop ? '继续读' + chapterName(stop.chapter) : '从头读起';
    start.append(icon('arrow'));
  }
  const showContents = button('book', '全书目录');
  begin.append(start, showContents);
  copy.append(begin);
  const plate = create('img', 'rb-plate');
  plate.src = '../plates/' + book + '.svg';
  plate.alt = edition.alt;
  plate.width = 620;
  plate.height = 486;
  intro.append(copy, plate);

  const footer = create('footer', 'rb-footer');
  footer.append(link('#cover', '回到书首'), create('span', '', title), link(shelf, '系列书架 →'));
  document.querySelector('main').after(footer);
  document.body.classList.add('rb-ready');

  function panel(name, id) {
    const el = create('dialog', 'rb-panel');
    el.id = id;
    const bar = create('div', 'rb-panel-head');
    const label = create('h2', '', name);
    label.id = id + '-heading';
    el.setAttribute('aria-labelledby', label.id);
    const caption = create('div');
    caption.append(create('small', '', title), label);
    const close = button('close', '', 'rb-x');
    close.setAttribute('aria-label', '关闭' + name);
    close.addEventListener('click', () => el.close());
    bar.append(caption, close);
    const content = create('div', 'rb-panel-content');
    el.append(bar, content);
    el.addEventListener('click', event => {
      if (event.target.closest('a') || event.clientX < el.getBoundingClientRect().left && event.detail > 0) el.close();
    });
    document.body.append(el);
    return { el, content };
  }
  function controls(btn, target, handler) {
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.setAttribute('aria-controls', target.el.id);
    btn.addEventListener('click', handler);
  }
  const contents = panel('全书目录', 'rb-contents');
  const toc = create('ol', 'rb-list');
  const printList = create('ol', 'rb-print-list');
  toc.append(create('li'));
  toc.firstElementChild.append(link('#cover', '从书首读起'));
  const entries = chapters.map((section, i) => {
    const row = create('li');
    const anchor = link('#' + section.id, section.dataset.title);
    anchor.prepend(create('b', '', pad(i + 1)));
    row.append(anchor);
    printList.append(row.cloneNode(true));
    const subsections = create('div');
    for (const h3 of section.querySelectorAll(':scope > h3')) subsections.append(link('#' + h3.id, h3.textContent));
    if (subsections.childElementCount) row.append(subsections);
    toc.append(row);
    return { anchor, subsections };
  });
  contents.content.append(toc);
  intro.append(printList);
  let current = -1;
  function showToc() {
    hideTip();
    contents.el.showModal();
    const active = entries[current]?.anchor || toc.querySelector('a');
    active.focus({ preventScroll: true });
    contents.content.scrollTop = current > 0 ? active.offsetTop - contents.content.offsetTop - 36 : 0;
  }
  for (const btn of [showContents, contentsButton]) controls(btn, contents, showToc);
  function changeChapter(i) {
    current = i;
    if (i < 0) setStart(activeStop);
    crumb.textContent = i < 0 ? title : chapterName(i) + '　' + chapters[i].dataset.title;
    number.textContent = i < 0 ? pad(chapters.length) + ' 章' : pad(i + 1) + '/' + pad(chapters.length);
    entries.forEach(({ anchor, subsections }, n) => {
      if (i === n) anchor.setAttribute('aria-current', 'location');
      else anchor.removeAttribute('aria-current');
      subsections.hidden = i !== n;
    });
  }
  changeChapter(-1);

  // A definition is always in the chapter's own book, including offline. The
  // full list remains at the end for printing and for readers without JS.
  const words = new Map();
  const definitions = document.querySelector('main > dl.glossary');
  const dictionary = panel('本书词典', 'rb-dictionary');
  const field = create('label', 'rb-filter');
  const filter = create('input');
  filter.type = 'search';
  filter.autocomplete = 'off';
  filter.placeholder = '搜词或释义';
  filter.setAttribute('aria-label', filter.placeholder);
  field.append(icon('search'), filter);
  const found = create('div', 'rb-result-count');
  found.setAttribute('role', 'status');
  dictionary.content.before(field, found);
  const results = create('dl', 'rb-dictionary');
  dictionary.content.append(results);
  for (const dt of definitions?.querySelectorAll('dt') || []) {
    const term = dt.textContent.trim();
    const dd = dt.nextElementSibling;
    if (!term || dd?.tagName !== 'DD') continue;
    const group = create('div');
    const meaning = dd.textContent.trim();
    const explanation = create('dd', '', meaning);
    const use = firstUses.get(term);
    if (use) {
      explanation.append(create('br'), link('#' + use.element.id, '读' + chapterName(use.i) + '的原文 →'));
    }
    group.append(create('dt', '', term), explanation);
    results.append(group);
    words.set(term, { group, meaning, text: (term + ' ' + meaning).toLowerCase() });
  }
  if (definitions && words.size) definitions.hidden = true;
  glossaryButton.hidden = !words.size;
  function search() {
    const q = filter.value.trim().toLowerCase();
    let count = 0;
    for (const { group, text } of words.values()) {
      group.hidden = q !== '' && !text.includes(q);
      if (!group.hidden) count++;
    }
    found.textContent = count ? (q ? '找到 ' : '共 ') + count + ' 个词条' : '没有匹配的词条，换个短一些的词试试。';
    dictionary.content.scrollTop = 0;
  }
  function openDictionary(query = '') {
    hideTip();
    filter.value = query;
    dictionary.el.showModal();
    search();
    filter.focus();
    filter.select();
  }
  controls(glossaryButton, dictionary, () => openDictionary());
  filter.addEventListener('input', search);

  const tip = create('div', 'rb-tip');
  tip.hidden = true;
  tip.id = 'rb-tip';
  const termName = create('h4');
  termName.id = 'rb-term-name';
  const meaning = create('p');
  const dismiss = button('close', '', 'rb-x');
  dismiss.setAttribute('aria-label', '收起释义');
  const more = button('', '打开词典 →', 'rb-tip-more');
  tip.append(termName, meaning, dismiss, more);
  tip.setAttribute('aria-labelledby', termName.id);
  document.body.append(tip);
  let target, pinned = false, hiding;
  function hideTip() {
    clearTimeout(hiding);
    if (target) target.setAttribute('aria-expanded', 'false');
    tip.hidden = true;
    target = null;
    pinned = false;
  }
  function positionTip() {
    if (!target) return;
    const r = target.getBoundingClientRect();
    const bar = header.getBoundingClientRect().bottom;
    if (r.bottom < bar || r.top > innerHeight) return hideTip();
    const w = tip.offsetWidth;
    const h = tip.offsetHeight;
    const top = r.bottom + 12 + h < innerHeight ? r.bottom + 9 : r.top - h - 9;
    tip.style.top = Math.max(bar + 5, top) + 'px';
    tip.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w / 2)) + 'px';
  }
  function showTip(term, pin = false) {
    if (pinned && !pin) return;
    hideTip();
    target = term;
    pinned = pin;
    termName.textContent = target.dataset.term;
    meaning.textContent = words.get(target.dataset.term).meaning;
    target.setAttribute('aria-expanded', 'true');
    tip.setAttribute('role', pin ? 'dialog' : 'tooltip');
    tip.hidden = false;
    positionTip();
  }
  function delayHide() {
    clearTimeout(hiding);
    if (!pinned) hiding = setTimeout(hideTip, 190);
  }
  function closeTip() {
    const term = target;
    hideTip();
    term?.focus({ preventScroll: true });
  }
  dismiss.addEventListener('click', closeTip);
  more.addEventListener('click', () => {
    const word = termName.textContent;
    closeTip();
    openDictionary(word);
  });
  tip.addEventListener('pointerenter', () => clearTimeout(hiding));
  tip.addEventListener('pointerleave', delayHide);
  document.addEventListener('pointerdown', event => {
    if (target && !tip.contains(event.target) && !target.contains(event.target)) hideTip();
  });
  document.addEventListener('focusin', event => {
    if (target && !tip.contains(event.target) && !target.contains(event.target)) hideTip();
  });
  for (const term of document.querySelectorAll('.chapter span[data-term]')) {
    if (!words.has(term.dataset.term)) continue;
    term.tabIndex = 0;
    term.setAttribute('role', 'button');
    term.setAttribute('aria-controls', tip.id);
    term.setAttribute('aria-expanded', 'false');
    term.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') showTip(term); });
    term.addEventListener('pointerleave', delayHide);
    term.addEventListener('click', () => {
      if (term === target && pinned) hideTip();
      else showTip(term, true);
    });
    term.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        showTip(term, true);
        dismiss.focus({ preventScroll: true });
      }
    });
  }
  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.isComposing || event.metaKey || event.altKey || event.ctrlKey) return;
    if (event.key === 'Escape' && target) return closeTip();
    if (event.key !== '/' || !words.size || event.target.isContentEditable ||
        event.target.closest('input,textarea,select,dialog') || document.querySelector('dialog[open]')) return;
    event.preventDefault();
    openDictionary();
  });

  let saveTimer, scheduled = false;
  function save() {
    if (!saveTimer || !activeStop) return;
    clearTimeout(saveTimer);
    saveTimer = undefined;
    try { localStorage.setItem(storageKey, activeStop.node.id); }
    catch { /* Private browsing can disable storage. Reading remains available. */ }
  }
  function restoreStart() {
    if (current < 0 && !saveTimer) {
      activeStop = lastStop();
      setStart(activeStop);
    }
  }
  function refresh() {
    scheduled = false;
    const line = Math.min(header.offsetHeight + 44, innerHeight / 2);
    const extent = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const scroll = Math.max(0, Math.min(scrollY, extent));
    progress.style.transform = 'scaleX(' + scroll / extent + ')';
    // Choose the last block to cross the reading line, not the next visible
    // block. This also keeps a tall illustration selected while adjusting it.
    let lo = 0, hi = stops.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (stops[mid].node.getBoundingClientRect().top <= line) lo = mid + 1;
      else hi = mid;
    }
    const stop = stops[lo - 1];
    const chapter = stop?.chapter ?? -1;
    if (chapter !== current) changeChapter(chapter);
    if (stop && activeStop !== stop) {
      activeStop = stop;
      clearTimeout(saveTimer);
      saveTimer = setTimeout(save, 180);
    }
    if (target) positionTip();
  }
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(refresh);
  }
  addEventListener('scroll', schedule, { passive:true });
  addEventListener('resize', schedule);
  addEventListener('pageshow', () => { restoreStart(); schedule(); });
  addEventListener('storage', e => { if (!e.key || e.key === storageKey) restoreStart(); });
  addEventListener('pagehide', save);
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
  if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(document.querySelector('main'));
  schedule();
})();
