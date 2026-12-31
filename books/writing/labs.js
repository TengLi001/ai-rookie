/* Local exercises. All eight examples also read as static proof sheets. */
(function () {
  'use strict';
  if (document.body.dataset.book !== 'writing') return;

  function exercise(id, setup) {
    const root = document.querySelector('#' + id + ' > .lab-stage');
    if (!root) return;
    const one = selector => root.querySelector(selector);
    const all = selector => Array.from(root.querySelectorAll(selector));
    root.classList.add('w-ready');
    try {
      setup(one, all, root);
    } catch (error) {
      // Leave the other chapters usable even when part of a sheet is missing.
      root.classList.remove('w-ready');
      console.warn('图解未能载入', id, error);
    }
  }
  function choose(buttons, callback) {
    buttons.forEach(button => button.addEventListener('click', () => {
      buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      callback(button);
    }));
  }
  function element(name, text) {
    const node = document.createElement(name);
    node.textContent = text;
    return node;
  }

  exercise('proof', (one, all) => {
    const original = one('.w-before');
    const revision = one('.w-after');
    const lines = one('.w-links');
    const paths = all('.w-links path');
    const kept = { time:false, scope:false, act:false };
    const notes = {
      0: one('.w-note').textContent,
      1: '改回“周五”，时间对上了。地点要到下周一才有消息，完整方案依旧给不了。',
      2: '先给能定的几项，地点可以空着。“周五前”还可能把朋友的排版时间提前一天。',
      3: '该给几项、哪天给，都对上了。你们平时互相帮忙，倒很少说“交付”。',
      4: '发消息的口气熟悉了。“完整方案”还在，照这句发出去，地点也得一起给。',
      5: '星期五发给朋友。要是只发了时间和能接的活儿，还少一行地点。',
      6: '“先把能定的几项发你”照旧。多出来一个“前”字，朋友可能星期四晚上就开始等了。',
      7: '三处换回来，还是原来那句话。要让朋友放心开工，还能告诉他给地点留一行。'
    };
    function connect() {
      const box = lines.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const middle = span => {
        const bounds = span.getBoundingClientRect();
        return Math.round(bounds.left + bounds.width / 2 - box.left);
      };
      for (const path of paths) {
        const part = path.dataset.piece;
        const selector = '[data-piece="' + part + '"]';
        const x = middle(original.querySelector(selector));
        const y = middle(revision.querySelector(selector));
        const h = box.height;
        path.setAttribute('d', 'M' + x + ' 0 C' + x + ' ' + h * .48 + ' ' + y + ' ' + h * .52 + ' ' + y + ' ' + h);
        path.classList.toggle('w-restored', kept[part]);
      }
    }
    function update() {
      const fragments = [];
      function add(part, value) {
        const node = element('span', value);
        node.dataset.piece = part;
        fragments.push(node);
      }
      add('time', kept.time ? '周五' : '周五前');
      if (kept.act) {
        add('scope', kept.scope ? '先把能定的几项' : '把完整方案');
        add('act', '发你');
      } else {
        add('act', kept.scope ? '先交付' : '交付');
        add('scope', kept.scope ? '能定的几项' : '完整方案');
      }
      revision.replaceChildren(...fragments, '。');
      const key = Number(kept.time) + 2 * Number(kept.scope) + 4 * Number(kept.act);
      one('#proof-label').textContent = key === 0 ? 'AI 改稿' : key === 7 ? '换回原稿' : '换了几处的改稿';
      one('.w-note').textContent = notes[key];
      connect();
    }
    for (const button of all('[data-restore]')) {
      button.addEventListener('click', () => {
        const part = button.dataset.restore;
        kept[part] = !kept[part];
        button.setAttribute('aria-pressed', String(kept[part]));
        update();
      });
    }
    if ('ResizeObserver' in window) new ResizeObserver(connect).observe(lines);
    else window.addEventListener('resize', connect, { passive:true });
    document.fonts?.ready.then(connect);
    connect();
  });

  exercise('calendar', (one, all) => {
    const slider = one('#read-date');
    const dates = all('[data-date]');
    let absolute = false;
    function update() {
      const day = Number(slider.value);
      const target = absolute || day < 15 ? 13 : 20;
      const label = '6 月 ' + day + ' 日';
      one('#date-value').textContent = label;
      slider.setAttribute('aria-valuetext', label);
      one('#date-phrase').textContent = absolute ? '6 月 13 日（周六）' : '这周六';
      for (const cell of dates) {
        cell.classList.toggle('w-read', Number(cell.dataset.date) === day);
        cell.classList.toggle('w-point', Number(cell.dataset.date) === target);
      }
      let explanation;
      if (target !== 13) {
        explanation = '读到这行字，按当周算，指的是 20 日。摊子 13 日就收了。';
      } else if (day > 13) {
        explanation = absolute
          ? '读到这行字，能看出活动已经过去 ' + (day - 13) + ' 天，不会白等下个周六。'
          : '是周日。按这一周算，周六已经过去了。单看这条消息，不容易知道它是什么时候写的。';
      } else if (day === 13) {
        explanation = '就是摆摊当天。不管用哪种写法，今天读到的人都能对上。';
      } else {
        explanation = '读到消息，离摆摊还有 ' + (13 - day) + ' 天。' +
          (absolute ? '日期写在消息里，过一周再读也指向同一天。' : '跟原消息在同一周，“这周六”正好指向 13 日。');
      }
      one('.w-note').textContent = label + explanation;
    }
    choose(all('[data-absolute]'), button => {
      absolute = button.dataset.absolute === 'yes';
      update();
    });
    slider.addEventListener('input', update);
    update();
  });

  exercise('cut', (one, all) => {
    const cuts = all('[data-cut]');
    const paper = one('.w-paper');
    const end = one('.w-revise').lastChild.textContent;
    function update() {
      const removed = new Set(cuts.filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.dataset.cut));
      const text = cuts.filter(b => !removed.has(b.dataset.cut)).map(b => b.textContent).join('') + end;
      one('#cut-result').textContent = text;
      one('#cut-size').textContent = Array.from(text).length + ' 字，含标点';
      paper.classList.toggle('w-no-tools', removed.has('tools'));
      paper.classList.toggle('w-no-button', removed.has('lost'));
      const notes = [];
      if (removed.has('tools')) notes.push('针线这句没了，读者得猜要不要自己带线。');
      if (removed.has('lost')) notes.push('“一颗”少了上文，得往海报别处找，才知道要配扣子。');
      if (!notes.length) notes.push('要带的东西没变。');
      notes.push(removed.has('please')
        ? '省了“麻烦你”，口气直接些。'
        : '留着“麻烦你”，也承认配扣子得费对方一点事。');
      one('.w-note').textContent = notes.join('');
    }
    cuts.forEach(button => {
      button.disabled = false;
      button.addEventListener('click', () => {
        button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'));
        update();
      });
    });
    update();
  });

  exercise('tally', (one, all) => {
    const totals = {
      items:['一共 9 件', '每件只记一笔。衬衫上钉了两颗扣子，仍然只算一件。'],
      buttons:['至少 7 颗', '记得这一件有两颗。其余五件各钉了几颗，纸上没有记，只知道每件至少一颗。'],
      people:['至少 1 位', '记得这位邻居想自己试试。纸上没按人头登记，也没逐个问过谁愿意学。']
    };
    choose(all('[data-unit]'), button => {
      const unit = button.dataset.unit;
      one('.w-garments').classList.toggle('w-by-buttons', unit === 'buttons');
      one('.w-garments').classList.toggle('w-by-people', unit === 'people');
      one('#tally-total').textContent = totals[unit][0];
      one('#tally-why').textContent = totals[unit][1];
    });
  });

  exercise('seats', (one, all) => {
    const table = one('.w-plan');
    const wishes = one('#wishes');
    const waiting = one('#waiting');
    let opposite = false;
    function update() {
      const queue = waiting.checked;
      table.classList.toggle('w-opposite', opposite);
      table.classList.toggle('w-waiting', queue);
      const view = opposite ? '两人隔着桌子，左右相反。' : '两人看过去，左右相同。';
      const act = !wishes.checked
        ? '来的人只想请你钉好，照旧由你来，坐哪一边都行。'
        : queue
          ? '轮到时已经有人等，照这回的安排，你来帮忙钉好。'
          : opposite
            ? '现在有空让他自己试一颗。想跟着你看怎么走针，坐在同一边容易些。'
            : '这时有空，你可以把针递过去，坐在旁边陪着缝。';
      one('#seat-view').textContent = view;
      one('#seat-choice').textContent = act;
      one('#seat-desc').textContent = view + (queue ? '后面有人等。' : '后面没人等。');
    }
    choose(all('[data-seat]'), button => {
      opposite = button.dataset.seat === 'opposite';
      update();
    });
    wishes.addEventListener('change', update);
    waiting.addEventListener('change', update);
    update();
  });

  // Keep grapheme clusters together when the browser supplies a segmenter.
  const tokenizer = typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter('zh', { granularity:'grapheme' })
    : null;
  function characters(value) {
    return tokenizer ? Array.from(tokenizer.segment(value), part => part.segment) : Array.from(value);
  }
  exercise('rhythm', (one, all) => {
    const field = one('#rhythm-text');
    const meter = one('.w-meter');
    const examples = {
      flow:field.defaultValue,
      pause:field.defaultValue.replace('看，', '看。'),
      tail:field.defaultValue.replace('第二颗是她自己钉的。', '她自己钉了第二颗。')
    };
    const notes = {
      flow:one('.w-note').textContent,
      pause:'句号给人一点工夫，等你把衬衫转过去。再起一句，才听到她已经挪过来了。',
      tail:'末句从“她”接起，顺着上句的人往下讲。前面那句“我钉第一颗”，就隔得远了一点。'
    };
    const buttons = all('[data-beat]');
    const own = one('#own-rhythm');
    let ownText = null;
    field.readOnly = false;
    function update() {
      const example = Object.keys(examples).find(key => examples[key] === field.value);
      if (!example && field.value.trim()) ownText = field.value;
      own.hidden = ownText === null || ownText === field.value;
      buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.beat === example)));
      const phrases = [];
      let text = '';
      let count = 0;
      let atBreak = false;
      function finish() {
        if (count > 0) phrases.push({ text:text.trim(), count });
        text = '';
        count = 0;
        atBreak = false;
      }
      for (const c of characters(field.value)) {
        if (c === '\n') {
          finish();
          continue;
        }
        const punctuation = /^[\p{P}\s]/u.test(c);
        if (atBreak && (!punctuation || /^[“‘「『（【《]/u.test(c))) finish();
        text += c;
        if (!punctuation) count++;
        if (/^[，、。！？；：…,.!?;:]/u.test(c)) atBreak = true;
      }
      finish();
      const peak = Math.max(16, ...phrases.map(part => part.count));
      meter.style.setProperty('--longest', String(peak));
      const rows = phrases.map(part => {
        const row = document.createElement('div');
        const bar = document.createElement('i');
        bar.style.setProperty('--n', String(part.count));
        bar.setAttribute('aria-hidden', 'true');
        if (peak > 45) row.classList.add('w-many');
        const trailing = part.text.match(/[，、。！？；：…,.!?;:”“」』’）】》]+$/u)?.[0] || '';
        const phrase = element('span', part.text.slice(0, part.text.length - trailing.length));
        if (trailing) phrase.append(element('em', trailing));
        if (/[。！？.!?]/u.test(trailing)) row.classList.add('w-period');
        row.append(phrase, bar, element('b', String(part.count)));
        return row;
      });
      meter.replaceChildren(...rows);
      if (rows.length > 8) meter.tabIndex = 0;
      else meter.removeAttribute('tabindex');
      one('.w-note').textContent = notes[example] || (rows.length
        ? '念一遍这段话。要是你想停的地方跟图上不同，换个标点，再念一回。'
        : '在框里写一句话，或选一句书里的例句。');
    }
    buttons.forEach(button => button.addEventListener('click', () => {
      field.value = examples[button.dataset.beat];
      update();
    }));
    own.addEventListener('click', () => {
      field.value = ownText;
      update();
      field.focus({ preventScroll:true });
    });
    field.addEventListener('input', update);
    update();
  });

  exercise('order', (one, all) => {
    const list = one('.w-strips');
    const initial = Array.from(list.children);
    const notes = {
      abc:one('.w-note').textContent,
      acb:'从“上回”接到“这回”，椅子接得很紧。说完这回的安排，又退回平常的习惯，适合接一句解释。',
      bac:'从自己手快写起，接下来那件衬衫就成了例外。可以用“上回倒有位邻居”把这层意思带出来。',
      bca:'先说为什么要改，再说怎么改。到“你也想”的时候，那个自己试过的人还没出场。',
      cab:'安排放到最前，想来的人一眼看见什么时候能试。最好先去掉“也”，她钉第二颗的事还没讲。',
      cba:'开头先把“也”字拿掉。后面一段说平常，一段说上回，落在她钉的第二颗上，像回忆一件小事。'
    };
    function update() {
      const parts = Array.from(list.children);
      parts.forEach((item, index) => {
        item.querySelector('[data-step="-1"]').setAttribute('aria-disabled', String(index === 0));
        item.querySelector('[data-step="1"]').setAttribute('aria-disabled', String(index === parts.length - 1));
      });
      one('.w-note').textContent = notes[parts.map(item => item.dataset.part).join('')];
    }
    all('[data-step]').forEach(button => button.addEventListener('click', () => {
      if (button.getAttribute('aria-disabled') === 'true') return;
      const item = button.closest('li');
      if (button.dataset.step === '-1') list.insertBefore(item, item.previousElementSibling);
      else list.insertBefore(item.nextElementSibling, item);
      update();
      button.focus({ preventScroll:true });
      button.scrollIntoView({ block:'nearest' });
    }));
    one('#invite-first').addEventListener('click', () => {
      list.prepend(initial[2]);
      update();
    });
    one('#restore-order').addEventListener('click', () => {
      list.append(...initial);
      update();
    });
  });

  // A short, deterministic longest common subsequence. The browser limits each
  // draft to 600 UTF-16 code units; the table therefore needs at most 723 kB.
  function collate(left, right) {
    const a = characters(left);
    const b = characters(right);
    const width = b.length + 1;
    const lengths = new Uint16Array((a.length + 1) * width);
    for (let i = a.length - 1; i >= 0; i--) {
      for (let j = b.length - 1; j >= 0; j--) {
        const k = i * width + j;
        lengths[k] = a[i] === b[j] ? lengths[k + width + 1] + 1
          : Math.max(lengths[k + 1], lengths[k + width]);
      }
    }
    const runs = [];
    function append(tag, char) {
      const last = runs[runs.length - 1];
      if (last && last.tag === tag) last.text += char;
      else runs.push({ tag, text:char });
    }
    let i = 0;
    let j = 0;
    while (i < a.length || j < b.length) {
      const k = i * width + j;
      if (i < a.length && j < b.length && a[i] === b[j]) {
        append('', a[i]);
        i++; j++;
      } else if (j === b.length || (i < a.length && lengths[k + width] >= lengths[k + 1])) {
        append('del', a[i++]);
      } else {
        append('ins', b[j++]);
      }
    }
    return runs.map(run => run.tag ? element(run.tag, run.text) : document.createTextNode(run.text));
  }

  exercise('collate', one => {
    const a = one('#draft-a');
    const b = one('#draft-b');
    const proof = one('#proof-result');
    const own = one('#own-drafts');
    const final = '轮到你时，后头没人等，想自己钉一颗的话，我就陪你。';
    let ownDrafts = null;
    function update() {
      const left = a.value.slice(0, a.maxLength);
      const right = b.value.slice(0, b.maxLength);
      const sample = left === a.defaultValue && (right === b.defaultValue || right === final);
      if (!sample && (left || right)) ownDrafts = [left, right];
      own.hidden = !sample || !ownDrafts;
      one('#draft-name').textContent = sample ? (right === final ? '审定稿' : 'AI 压缩稿') : '对照稿';
      one('#match-status').textContent = left === right
        ? (left ? '两份文字相同' : '在上面贴入两份稿子')
        : left.replace(/\s/g,'') === right.replace(/\s/g,'') ? '只有空格或换行变了' : '';
      proof.replaceChildren(...collate(left, right));
    }
    for (const field of [a, b]) {
      field.readOnly = false;
      field.addEventListener('input', update);
    }
    one('#try-final').addEventListener('click', () => {
      a.value = a.defaultValue;
      b.value = final;
      update();
    });
    one('#reset-drafts').addEventListener('click', () => {
      a.value = a.defaultValue;
      b.value = b.defaultValue;
      update();
    });
    own.addEventListener('click', () => {
      if (!ownDrafts) return;
      [a.value, b.value] = ownDrafts;
      update();
      b.focus({ preventScroll:true });
    });
    update();
  });
})();
