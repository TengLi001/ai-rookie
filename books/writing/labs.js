/* Eight proof sheets. Changes made here do not leave the page. */
(function () {
  'use strict';
  if (document.body.dataset.book !== 'writing') return;

  function exercise(id, setup) {
    const root = document.querySelector('#' + id + ' > .lab-stage.w-sheet');
    if (!root) return;
    const one = selector => root.querySelector(selector);
    const all = selector => Array.from(root.querySelectorAll(selector));
    root.classList.add('w-ready');
    try {
      setup(one, all);
    } catch (error) {
      root.classList.remove('w-ready');
      console.warn('校样未能载入', id, error);
    }
  }

  function element(tag, text) {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  }

  function pressed(button, state) {
    button.setAttribute('aria-pressed', String(state));
  }

  function choices(buttons, select) {
    for (const button of buttons) {
      button.disabled = false;
      button.addEventListener('click', () => {
        buttons.forEach(item => pressed(item, item === button));
        select(button);
      });
    }
  }

  exercise('book-copy', (one, all) => {
    const notes = all('[data-note]');
    const matches = all('[data-match]');
    choices(all('[data-mark]'), button => {
      const key = button.dataset.mark;
      notes.forEach(note => note.classList.toggle('w-shown', note.dataset.note === key));
      matches.forEach(item => item.classList.toggle('w-match', item.dataset.match === key));
    });
  });

  exercise('proof', (one, all) => {
    const before = one('.w-before');
    const after = one('.w-after');
    const links = one('.w-links');
    const paths = all('.w-links path');
    const restored = { act:false, scope:false, time:false };
    const notes = [
      one('.w-note').textContent,
      '这是一项提议。提议的对象仍是各组，也没有说试到什么时候。',
      '说的是我们组。“今后按这个办法开周会”读起来仍像已经定下来的事。',
      '建议只涉及我们组。“今后”没有给出试行期限。',
      '期限改回四周。各组接下来怎么开会，听上去已经定了。',
      '提议和期限都保留了。原稿只谈我们组，没替其他组提建议。',
      '范围和期限都没变。没有“我建议”，读者可能以为组里已经同意了。',
      '原稿提议我们组再试四周，仍要听听同事们的意见。'
    ];
    function connect() {
      const box = links.getBoundingClientRect();
      if (!box.width || !box.height) return;
      links.setAttribute('viewBox', '0 0 ' + box.width + ' ' + box.height);
      links.setAttribute('preserveAspectRatio', 'none');
      const middle = part => {
        const r = part.getBoundingClientRect();
        return r.left - box.left + r.width / 2;
      };
      const h = box.height;
      const coords = paths.map(path => {
        const selector = '[data-piece="' + path.dataset.piece + '"]';
        return [middle(before.querySelector(selector)), middle(after.querySelector(selector))];
      });
      paths.forEach((path, index) => {
        const [x, y] = coords[index];
        path.setAttribute('d', 'M' + x + ' 0 C' + x + ' ' + h * .47 + ' ' + y + ' ' + h * .53 + ' ' + y + ' ' + h);
        path.classList.toggle('w-restored', restored[path.dataset.piece]);
      });
    }
    function update() {
      const { act, scope, time } = restored;
      const words = [];
      function word(key, text) {
        const span = element('span', text);
        span.dataset.piece = key;
        words.push(span);
      }
      if (act) word('act', '我建议');
      word('scope', scope ? '我们组' : '各组');
      const verb = (scope ? '' : '都') + '按这个办法';
      if (time) {
        if (!act) word('act', verb);
        else if (!scope) words.push('都');
        word('time', '再试四周');
      } else {
        word('time', '今后');
        if (act) words.push(verb + '开周会');
        else word('act', verb + '开周会');
      }
      after.replaceChildren(...words, '。');
      const key = Number(act) + 2 * Number(scope) + 4 * Number(time);
      one('#proof-label').textContent = key === 0 ? 'AI 改稿' : key === 7 ? '原稿' : '调整后';
      one('.w-note').textContent = notes[key];
      connect();
    }
    for (const button of all('[data-restore]')) {
      button.addEventListener('click', () => {
        const key = button.dataset.restore;
        restored[key] = !restored[key];
        pressed(button, restored[key]);
        update();
      });
    }
    if ('ResizeObserver' in window) new ResizeObserver(connect).observe(links);
    else window.addEventListener('resize', connect, { passive:true });
    document.fonts?.ready.then(connect);
    connect();
  });

  exercise('polish', (one, all) => {
    const fields = all('[data-change]');
    const result = one('#polished');
    function update() {
      const flags = Object.fromEntries(fields.map(field => [field.dataset.change, field.checked]));
      const words = [flags.hello ? '大家好，' : '各位同事好，'];
      if (flags.write) {
        words.push('开会前，');
        if (flags.please) words.push(element('mark', '麻烦'));
        words.push('把各自的进度写进共享文档');
      } else {
        if (flags.please) words.push(element('mark', '烦请'));
        words.push('各位于会前完成个人工作进展的填报');
      }
      const next = element('span', flags.split
        ? '会上只谈需要大家一起定的事。'
        : '以便将会议时间用于讨论需要共同决定的事项。');
      next.className = 'w-next';
      words.push(flags.split ? '。' : '，', next);
      result.replaceChildren(...words);
    }
    fields.forEach(field => field.addEventListener('change', update));
    update();
  });

  exercise('meeting-time', (one, all) => {
    const four = one('#four-weeks');
    const format = n => n.toLocaleString('zh-CN');
    let basis = 'one';
    function update() {
      const weeks = four.checked ? 4 : 1;
      const unit = basis === 'one' ? ' 分钟' : ' 人·分';
      const people = basis === 'one' ? 1 : 8;
      const previous = 45 * weeks * people;
      const meeting = 15 * weeks * people;
      const extra = basis === 'extra' ? 10 * 8 * weeks : 0;
      const total = meeting + extra;
      const period = four.checked ? '四周' : '每周';
      one('.w-chart').classList.toggle('w-includes-reading', extra > 0);
      one('#meeting-before').textContent = format(previous) + unit;
      one('#meeting-after').textContent = (extra ? '约 ' : '') + format(total) + unit;
      one('.w-keys').hidden = !extra;
      one('#meeting-part').textContent = '开会 ' + format(meeting) + ' 人·分';
      one('#reading-part').textContent = '新增读写约 ' + format(extra) + ' 人·分';
      let copy, formula;
      if (basis === 'one') {
        copy = (four.checked ? '四次周会合计' : '每次周会') + '从 ' + previous + ' 分钟缩短到 ' + meeting + ' 分钟，开会时间少了约 67%。';
        formula = '（' + previous + ' − ' + meeting + '）÷ ' + previous + ' ≈ 67%';
      } else if (basis === 'group') {
        copy = '全组' + period + '开会合计用时从 ' + format(previous) + ' 人·分减到 ' + format(meeting) + ' 人·分。';
        formula = '（45 − 15）× 8' + (four.checked ? ' × 4' : '') + ' = ' + format(previous - meeting) + ' 人·分';
      } else {
        copy = '算上会前读写文档多花的时间，全组' + period + '约省 ' + format(previous - total) + ' 人·分。';
        formula = format(previous) + ' − ' + format(meeting) + ' − ' + format(extra) + ' ≈ ' + format(previous - total)
          + ' 人·分。两边都没计入原有的准备时间。';
      }
      one('#meeting-copy').textContent = copy;
      one('#meeting-formula').textContent = formula;
    }
    choices(all('[data-basis]'), button => {
      basis = button.dataset.basis;
      update();
    });
    four.addEventListener('change', update);
    update();
  });

  exercise('comments', (one, all) => {
    const responses = all('.w-panel');
    choices(all('[data-comment]'), button => {
      const current = button.getAttribute('aria-controls');
      responses.forEach(panel => panel.classList.toggle('w-shown', panel.id === current));
    });
  });

  // Do not cut a combined character in two when the platform supports segmentation.
  const segmenter = typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter('zh', { granularity:'grapheme' }) : null;
  function characters(text) {
    return segmenter ? Array.from(segmenter.segment(text), item => item.segment) : Array.from(text);
  }

  exercise('rhythm', (one, all) => {
    const field = one('#rhythm-text');
    const meter = one('.w-meter');
    const own = one('#own-rhythm');
    const buttons = all('[data-beat]');
    const samples = {
      flow:field.defaultValue,
      pause:field.defaultValue.replace('文档里，', '文档里。'),
      tail:'过去四周，周一开会的时候，我们只谈需要大家一起定的事。各自的进度，大家提前写在共享文档里。'
    };
    let ownText = null;
    field.readOnly = false;
    function update() {
      const sample = Object.keys(samples).find(key => samples[key] === field.value);
      if (!sample && field.value.trim()) ownText = field.value;
      own.hidden = ownText === null || ownText === field.value;
      buttons.forEach(button => pressed(button, button.dataset.beat === sample));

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
      const chars = characters(field.value.slice(0, field.maxLength));
      for (const [index, ch] of chars.entries()) {
        if (ch === '\n') {
          finish();
          continue;
        }
        const punctuation = /^[\p{P}\s]/u.test(ch);
        if (atBreak && (!punctuation || /^[“‘「『（【《]/u.test(ch))) finish();
        text += ch;
        if (!punctuation) count++;
        // Keep the numbers in a price or a time on the same line (3,200 or 8:30).
        const inNumber = /^[,.:]$/.test(ch) && /^\d$/.test(chars[index - 1]) && /^\d$/.test(chars[index + 1]);
        if (!inNumber && /^[，、。！？；：…,.!?;:]/u.test(ch)) atBreak = true;
      }
      finish();
      const peak = Math.max(18, ...phrases.map(part => part.count));
      meter.style.setProperty('--longest', String(peak));
      const rows = phrases.map(part => {
        const row = document.createElement('div');
        const bar = document.createElement('i');
        bar.style.setProperty('--n', String(part.count));
        bar.setAttribute('aria-hidden', 'true');
        if (peak > 45) row.classList.add('w-many');
        const trailing = part.text.match(/[，、。！？；：…,.!?;:”」』’）】》]+$/u)?.[0] || '';
        const phrase = element('span', part.text.slice(0, part.text.length - trailing.length));
        if (trailing) phrase.append(element('em', trailing));
        if (/[。！？.!?]/u.test(trailing)) row.classList.add('w-stop');
        row.append(phrase, bar, element('b', String(part.count)));
        return row;
      });
      meter.replaceChildren(...rows);
      if (rows.length > 8) meter.tabIndex = 0;
      else meter.removeAttribute('tabindex');
    }
    buttons.forEach(button => button.addEventListener('click', () => {
      field.value = samples[button.dataset.beat];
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
    const paragraphs = Object.fromEntries(Array.from(list.children, p => [p.dataset.part, p]));
    const presets = all('[data-order]');
    const notes = {
      abc:one('.w-note').textContent,
      acb:'同组同事知道“这四次周会”指哪四次。先说建议，紧接着就能看出省了多少时间。',
      bac:'先介绍这四周怎么开会。读到“再试四周”时，别组同事也知道你想继续试什么。',
      bca:'先写原来开多久，再介绍这四周的做法。别组同事读到 15 分钟时，就能跟原来的 45 分钟比。',
      cab:'“这四次周会”放在开头，要到末段才知道是哪四次。',
      cba:'先说 15 分钟，再回头解释原来开多久。给没参加过的人看，最好先说明试的是哪种开法。'
    };
    function update() {
      const parts = Array.from(list.children);
      const key = parts.map(part => part.dataset.part).join('');
      parts.forEach((item, index) => {
        item.querySelector('[data-step="-1"]').setAttribute('aria-disabled', String(index === 0));
        item.querySelector('[data-step="1"]').setAttribute('aria-disabled', String(index === parts.length - 1));
      });
      presets.forEach(button => pressed(button, button.dataset.order === key));
      one('.w-note').textContent = notes[key];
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
    presets.forEach(button => button.addEventListener('click', () => {
      list.append(...Array.from(button.dataset.order, key => paragraphs[key]));
      update();
    }));
  });

  // Match the longest sequence of shared characters. Prefer aligned sentence
  // boundaries only in ties. Even 600 matched stops cannot outweigh one letter.
  function collate(left, right) {
    const a = characters(left);
    const b = characters(right);
    const width = b.length + 1;
    const scores = new Uint32Array((a.length + 1) * width);
    for (let i = a.length - 1; i >= 0; i--) {
      const weight = /[。！？.!?\n]/u.test(a[i]) ? 1025 : 1024;
      for (let j = b.length - 1; j >= 0; j--) {
        const k = i * width + j;
        scores[k] = a[i] === b[j] ? scores[k + width + 1] + weight
          : Math.max(scores[k + 1], scores[k + width]);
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
      } else if (j === b.length || (i < a.length && scores[k + width] >= scores[k + 1])) {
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
    const ai = one('#reset-drafts');
    const edited = one('#try-final');
    const final = '我建议再试四周短会。大家估了估，写进度、看文档，每人每周比原来多用约 10 分钟。';
    let ownDrafts = null;
    function update() {
      const left = a.value.slice(0, a.maxLength);
      const right = b.value.slice(0, b.maxLength);
      const sample = left === a.defaultValue && (right === b.defaultValue || right === final);
      if (!sample && (left || right)) ownDrafts = [left, right];
      own.hidden = !sample || !ownDrafts;
      pressed(ai, sample && right === b.defaultValue);
      pressed(edited, sample && right === final);
      one('#draft-name').textContent = sample ? (right === final ? '审定稿' : 'AI 改稿') : '对照稿';
      one('#match-status').textContent = left === right
        ? (left ? '两份文字相同' : '在上面贴入两份稿子')
        : left.replace(/\s/g,'') === right.replace(/\s/g,'') ? '只有空格或换行变了' : '';
      proof.replaceChildren(...collate(left, right));
    }
    for (const field of [a, b]) {
      field.readOnly = false;
      field.addEventListener('input', update);
    }
    edited.addEventListener('click', () => {
      a.value = a.defaultValue;
      b.value = final;
      update();
    });
    ai.addEventListener('click', () => {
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
