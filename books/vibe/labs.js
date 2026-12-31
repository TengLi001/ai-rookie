/* The page already contains the illustrated example. Each experiment changes
   its own figure only. No network, account or browser storage is used. */
(() => {
  'use strict';

  function experiment(id, draw) {
    const figure = document.getElementById(id);
    if (!figure?.matches('figure.lab')) return;
    const fields = Object.fromEntries(Array.from(figure.querySelectorAll('[data-v-out]'),
      node => [node.dataset.vOut, node]));
    const buttons = Array.from(figure.querySelectorAll('button[data-v-choice]'));
    const pressed = buttons.find(button => button.getAttribute('aria-pressed') === 'true');
    const state = {
      figure, fields, choice: pressed?.dataset.vChoice,
      show(values) {
        for (const [key, value] of Object.entries(values)) {
          if (fields[key] && fields[key].textContent !== String(value)) fields[key].textContent = value;
        }
      }
    };

    draw(state);
    for (const button of buttons) {
      button.addEventListener('click', () => {
        for (const item of buttons) item.setAttribute('aria-pressed', String(button === item));
        state.choice = button.dataset.vChoice;
        draw(state);
      });
    }
    figure.addEventListener('input', () => draw(state));
    figure.dataset.vLive = '';
  }

  experiment('two-screens', ({ choice, fields, show }) => {
    const shared = choice === 'tabs';
    const phones = choice === 'phones';
    const notes = {
      phones: '两人先后报名，各自刷新。打开的是同一个网址，手机里各存了一份名单。',
      tabs: '同一份浏览器配置，同一个来源。第二页接着第一页的名单往下写，两边刷新后都有两个人。',
      ports: '协议和主机名都一样。左边用 HTTPS 的默认端口 443，右边用 8443，两页又各读各的。'
    };
    fields.drawerB.hidden = shared;
    fields.drawerA.classList.toggle('v-both', shared);
    fields.wire.setAttribute('d', shared ? 'M96 0V22H304V0M200 22V44' : 'M96 0V44M304 0V44');
    show({
      left: phones ? '你的手机' : '标签页一',
      right: phones ? '阿宁的手机' : '标签页二',
      domain: choice === 'ports' ? 'try.example:8443' : 'try.example',
      listA: shared ? '你、阿宁' : '你',
      listB: shared ? '你、阿宁' : '阿宁',
      storeA: shared ? '["你","阿宁"]' : '["你"]',
      note: notes[choice]
    });
  });

  experiment('script-path', ({ choice, fields, show }) => {
    const broken = choice === 'renamed';
    const file = choice === 'original' ? 'app.js' : 'join.js';
    const ref = choice === 'linked' ? 'join.js' : 'app.js';
    const notes = {
      original: '网页要找的脚本就在目录里。脚本顺利加载，按钮能收到点击动作。',
      renamed: '网页和样式都在。浏览器找的是旧文件名，给按钮安排点击动作的代码一直没有运行。',
      linked: '网页跟着改了引用，浏览器找到了脚本。Git 另外记下了网页本身的修改。'
    };
    fields.status.classList.toggle('v-ok', !broken);
    show({
      file, src: './' + ref, get: 'GET /' + ref,
      status: broken ? '404　找不到' : '200　已送出',
      diff: choice === 'original' ? '（没有改动）'
        : ' D web/app.js\n' + (broken ? '' : ' M web/index.html\n') + '?? web/join.js',
      note: notes[choice]
    });
  });

  experiment('shared-roster', ({ choice, fields, show }) => {
    const scenes = {
      read: ['你', '你', '你', '上次读到 1 人', '↓ 收到 1 人', '你先报了名。阿宁打开页面，读到服务里已经有一个人。'],
      post: ['你、阿宁', '你', '你', '上次读到 1 人', '↑ 提交阿宁', '服务已经记下第二个人，回信还在路上。这里的页面等收到确认再更新。'],
      reply: ['你、阿宁', '你', '你、阿宁', '上次读到 1 人', '↓ 收到 2 人', '阿宁收到成功回信，页面又取了一次名单。你这边从上次打开到现在，一直没再问过。'],
      refresh: ['你、阿宁', '你、阿宁', '你、阿宁', '↓ 收到 2 人', '上次读到 2 人', '你这边刷新时再问一次，同一个服务把两个人的名字都送了回来。']
    };
    const [roster, listA, listB, tripA, tripB, note] = scenes[choice];
    fields.tripA.classList.toggle('v-on', choice === 'refresh');
    fields.tripB.classList.toggle('v-on', choice !== 'refresh');
    show({ roster, listA, listB, tripA, tripB, note });
  });

  experiment('restart-storage', ({ choice, fields, show }) => {
    const before = choice === 'before';
    const replaced = choice === 'replace';
    const notes = {
      before: '同一条报名分别试三种存法。刚保存完，无论放在哪儿，读出来的都是 R42。',
      restart: '只停程序，实例还在。两种磁盘都能找回 R42，这次试验还分不出它们。',
      replace: '旧实例和临时盘一起退掉了。只有那块单独保留、重新接回的盘上能找到 R42。'
    };
    fields.ram.classList.toggle('v-lost', !before);
    fields.temp.classList.toggle('v-lost', replaced);
    show({
      label: replaced ? '新建的运行实例' : '原来的运行实例',
      process: before ? '原程序的内存' : '新程序的内存',
      temporary: replaced ? '新实例的临时盘' : '实例的临时盘',
      ram: before ? 'R42　阿宁' : '没有 R42',
      temp: replaced ? '没有 R42' : 'R42　阿宁',
      note: notes[choice]
    });
  });

  experiment('same-name', ({ choice, fields, show }) => {
    const expired = choice === 'expired';
    const former = choice === 'former';
    const owns = choice === 'owner';
    const notes = {
      other: '改动 0 条。U32 也叫阿宁，能取消的是 R43。两条报名都还在。',
      owner: '改动 1 条。U17 的 R42 已取消。同名的另一位球友 U32 仍有 R43。',
      former: '改动 0 条。U17 仍能登录，但组织者已移除她的群成员资格。原报名如何处理，要另外核实。',
      expired: '改动 0 条。先请申请人重新登录。旧页面上还留着名字，也没法据此认出账号。'
    };
    const checks = [!expired, expired ? null : !former, expired || former ? null : owns];
    checks.forEach((result, i) => {
      const step = fields['step' + (i + 1)];
      step.classList.toggle('v-pass', result === true);
      step.classList.toggle('v-fail', result === false);
    });
    fields.r42.classList.toggle('v-canceled', owns);
    show({
      identity: expired ? '已过期' : '有效 · ' + (choice === 'other' ? 'U32' : 'U17'),
      member: expired ? '未继续' : (former ? '否' : '是'),
      owner: (expired || former) ? '未继续' : owns ? 'U17，本人' : 'U17，和 U32 不同',
      r42: owns ? '已取消' : '有效',
      note: notes[choice]
    });
  });

  experiment('last-place', ({ choice, fields, show }) => {
    const swap = fields.reverse.checked;
    const [first, second] = swap ? ['乙', '甲'] : ['甲', '乙'];
    const together = choice === 'together';
    const step = Number(fields.step.value);
    const count = 7 + Number(step >= 3) + Number(step === 4 && !together);
    const rows = together
      ? [['取得写入，读到 7 人', '—'], ['—', '等候写入机会'], ['提交，成为第 8 人', '—'], ['—', '读到 8 人，已满']]
      : [['读到 7 人', '—'], ['—', '读到 7 人'], ['写入，成为第 8 人', '—'], ['—', '写入，成为第 9 人']];
    rows.forEach((row, i) => {
      if (swap) row.reverse();
      row.forEach((value, j) => {
        const key = (j ? 'b' : 'a') + (i + 1);
        fields[key].textContent = step > i ? value : '…';
        fields[key].classList.toggle('v-over', count === 9 && i === 3 && value !== '—');
        fields[key].classList.toggle('v-empty', step <= i || value === '—');
      });
    });
    const captions = [
      '已经有 7 人。两次报名还没开始，最后一个位置空着。',
      first + (together ? '先取得写入机会，再查到 7 人。' : '读到 7 人，暂时停在写入之前。'),
      together ? second + '在等。现在还没有轮到它数人。' : second + '也读到 7 人。两次检查都判断还有空位。',
      first + '报上第 8 个位置。' + (together ? '下一位可以取得写入机会了。' : second + '手上那个 7 已经过时了。'),
      together ? second + '取得写入机会，数到 8 人。这次没有继续添加。' + first + '拿到最后一个位置。'
        : second + '写入时，' + first + '已经报上了。两次写入一前一后，两次决定却都依据同一个 7。最后有 9 人。'
    ];
    fields.ninth.hidden = count < 9;
    fields.eighth.classList.toggle('v-free', count === 7);
    show({
      eighth: count === 7 ? '空' : first,
      ninth: second,
      count: '第 ' + step + ' 步 · ' + count + ' 人',
      note: captions[step]
    });
  });

  experiment('late-message', ({ choice, fields, show }) => {
    const variants = {
      again: ['K7 · 报名', '当时建了 R42', '旧回执说的是 K7 办成时的事。现在查名单，R42 已经取消，阿宁占的位置叫 R44。'],
      cancel: ['K8 · 取消 R42', '当时取消了 R42', '操作号和内容都一样，直接取回取消 R42 的回执。没有再办一次取消。'],
      old: ['K10 · 取消 R42', 'R42 已失效', '这封来信头一次到。它指名取消 R42，当前找不到有效的 R42，所以没有碰到 R44。'],
      changed: ['K8 · 取消 R44', '同号内容不符', 'K8 曾经要取消的是 R42。操作号沿用，目标却变了。拒绝这次请求，保留原来的回执。'],
      now: ['K11 · 取消 R44', '已取消 R44', '阿宁决定这回也不去了。用新的操作号，指明现在的 R44，才会交还这个位置。']
    };
    const [message, answer, note] = variants[choice];
    fields.answer.classList.toggle('v-canceled', choice === 'changed');
    show({ message, answer, active: choice === 'now' ? '没有' : 'R44', note });
  });

  experiment('test-versions', ({ figure, fields, show }) => {
    const tests = [fields.share.checked, fields.replace.checked, fields.race.checked];
    // Outcomes of the schedules described in the caption, not probabilities.
    // The local-only version survives a server replacement in the same browser.
    const cases = [
      [false, true, false],
      [true, false, false],
      [true, true, false],
      [true, true, true]
    ];
    let total = 0;
    const matrix = figure.querySelector('.v-matrix');
    if (!matrix?.tBodies.length) return;
    Array.from(matrix.tBodies[0].rows).forEach((row, n) => {
      const answers = cases[n].map((pass, i) => tests[i] ? pass : null);
      const pass = !answers.includes(false);
      if (pass) total++;
      answers.concat(pass).forEach((answer, i) => {
        const cell = row.cells[i + 1];
        cell.textContent = answer === null ? '—' : answer ? '是' : '否';
        cell.classList.toggle('v-no', answer === false);
        cell.classList.toggle('v-omit', answer === null);
      });
    });
    const note = tests[2]
      ? '按图中的次序争一席，只有先取得写入机会再数人的一版通过。这一项还没检查越权取消和迟到的重发。'
      : tests[0] && tests[1] ? '两种写到持久盘上的版本都通过了。要分出它们，还得请两个人来争最后一席。'
      : tests[1] ? '换实例只淘汰了服务内存那一版。自己手机里的名字跟着原浏览器走，换掉服务也不会消失。'
      : tests[0] ? '能互相看见，淘汰了最早那一版。服务重启和争一席都还没试。'
      : '只验自己在原浏览器上刷新，四版全部通过。最早只存本机的版本也在其中。';
    show({ passed: '加试后剩 ' + total + ' 版', note });
  });

  experiment('reply-order', ({ fields, show }) => {
    const time = Number(fields.delay.value);
    const discarded = fields.guard.checked && time > 110;
    const stale = time > 320 && !discarded;
    fields.bar.style.width = (time / 8) + '%';
    fields.bar.classList.toggle('v-discard', discarded);
    fields.last.classList.toggle('v-canceled', stale);
    const note = stale
      ? '第 320 毫秒，N33 画出五人。第 ' + time + ' 毫秒，N31 把旧的四人名单又画在了上面。库里仍然有五人。'
      : discarded ? '第 110 毫秒开始报名，N31 随即作废。即使四人名单后来才到，也不能再改屏幕。最后显示五人。'
      : time < 110 ? 'N31 在报名开始前就到了，四人名单没有过时。报名成功后的 N33 又画出五人。'
      : 'N31 虽然迟到，仍赶在 N33 前面画了四人。这一次屏幕最后是五人，换一种到达顺序还可能出错。';
    show({ first: time + ' ms', delayLabel: time + ' 毫秒', last: '屏幕上 ' + (stale ? 4 : 5) + ' 人', note });
  });

  experiment('mixed-versions', ({ choice, figure, fields, show }) => {
    const joined = Number(fields.joined.value);
    const mixed = choice === 'mixed';
    const back = choice === 'back';
    const caps = [mixed ? 8 : 10, 10];
    const labels = {
      mixed: ['原版 · 一律按 8 人', '兼容版 · 读到 10 人'],
      ready: ['兼容版 · 读到 10 人', '新版 · 读到 10 人'],
      back: ['退回的兼容版 · 读到 10 人', '兼容版 · 读到 10 人']
    };
    figure.querySelectorAll('.v-seats').forEach((set, row) => {
      const full = joined >= caps[row];
      const tag = row === 0 ? 'A' : 'B';
      Array.from(set.children).forEach((seat, i) => {
        seat.classList.toggle('v-open', i >= joined && i < caps[row]);
        seat.classList.toggle('v-closed', i >= caps[row]);
        seat.classList.toggle('v-beyond', i >= caps[row] && i < joined);
      });
      fields['decision' + tag].classList.toggle('v-canceled', full);
      show({
        ['version' + tag]: labels[choice][row],
        ['decision' + tag]: full ? '答复已满' : '接收第 ' + (joined + 1) + ' 人'
      });
    });
    const note = mixed
      ? joined === 7 ? '第 8 人两边都能收。只试到这里，看不出两版对容量的理解不同。'
        : joined === 10 ? '十人都到了，两边都答满员。原版仍按八人算，前两位补进来时它就已经答满了。'
        : '第 ' + (joined + 1) + ' 人能不能来，取决于请求落到哪一版。正式开放东馆以前，得先让所有还在接报名的程序都读得懂容量。'
      : back ? '退掉新版，两个接请求的程序现在都运行兼容版。东馆仍按十人收，已办好的报名继续有效。'
      : '兼容版和新版都从场次里读容量。即使换版期间两边都在接请求，也按同一个十人上限办理。';
    show({ total: joined + ' 人已报', note });
  });

  experiment('restore-copy', ({ choice, figure, fields, show }) => {
    const left = choice !== 'snapshot';
    const joined = choice === 'fill';
    const times = { snapshot: '20:00', leave: '20:07', fill: '20:12' };
    const notes = {
      snapshot: '备份完成时，名单和副本逐条相同。这一刻之后的事不会自动写进刚保存的副本。',
      leave: '原库里的 R78 已取消。副本仍算八人，眼下少了一人的差别很容易发现。',
      fill: '两边都是八个人。直接拿副本顶上去，R78 会被算回来，后来补位的 R79 反倒找不到了。'
    };
    figure.querySelectorAll('.v-stamp').forEach((stamp, i) => {
      stamp.classList.toggle('v-future', i > Number(left) + Number(joined));
    });
    fields.row78.classList.toggle('v-mismatch', left);
    fields.row79.classList.toggle('v-mismatch', joined);
    show({
      live: times[choice] + ' 的原库',
      old: left ? '已取消' : '有效',
      newer: joined ? '有效' : '还没有',
      total: left && !joined ? '7 人' : '8 人',
      note: notes[choice]
    });
  });
})();
