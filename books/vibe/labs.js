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
      phones: '两部手机打开同一个网址。两边都把名单存成了 roster，手机 A 里的内容只有甲，手机 B 里只有乙。',
      tabs: '标签页 B 打开时能读到甲，添上乙再保存。两个标签页刷新后都能读到甲、乙。',
      ports: '两个标签页都用 HTTPS。A 使用默认端口 443，B 使用 8443，浏览器为它们分别保存数据。'
    };
    fields.drawerB.hidden = shared;
    fields.drawerA.classList.toggle('v-both', shared);
    fields.wire.setAttribute('d', shared ? 'M96 0V22H304V0M200 22V44' : 'M96 0V44M304 0V44');
    show({
      left: phones ? '手机 A' : '标签页 A',
      right: phones ? '手机 B' : '标签页 B',
      domain: choice === 'ports' ? 'try.example:8443' : 'try.example',
      listA: shared ? '甲、乙' : '甲',
      listB: shared ? '甲、乙' : '乙',
      storeA: shared ? '["甲","乙"]' : '["甲"]',
      note: notes[choice]
    });
  });

  experiment('script-path', ({ choice, fields, show }) => {
    const broken = choice === 'renamed';
    const file = choice === 'original' ? 'app.js' : 'join.js';
    const ref = choice === 'linked' ? 'join.js' : 'app.js';
    const notes = {
      original: '浏览器按网页里的路径找到了 app.js。这里负责处理点击的代码可以正常运行。',
      renamed: '标题和按钮都能显示。浏览器请求的仍是 app.js，负责处理点击的脚本没有加载。',
      linked: '浏览器可以加载 join.js。Git 在 index.html 前标了 M，表示网页文件的内容也改过。'
    };
    fields.status.classList.toggle('v-ok', !broken);
    show({
      file, src: './' + ref, get: 'GET /' + ref,
      status: broken ? '404　文件不存在' : '200　读取成功',
      diff: choice === 'original' ? '（没有改动）'
        : ' D web/app.js\n' + (broken ? '' : ' M web/index.html\n') + '?? web/join.js',
      note: notes[choice]
    });
  });

  experiment('shared-roster', ({ choice, fields, show }) => {
    const scenes = {
      read: ['甲', '甲', '甲', '上次读到 1 人', '↓ 收到 1 人', 'A 已提交甲的报名。B 打开网页时，向服务器请求名单，读到甲。'],
      post: ['甲、乙', '甲', '甲', '上次读到 1 人', '↑ 提交乙', '服务器已经保存了乙的报名。B 还在等待确认，屏幕上仍然显示甲一个人。'],
      reply: ['甲、乙', '甲', '甲、乙', '上次读到 1 人', '↓ 收到 2 人', 'B 提交成功后重新读取了名单，显示两个人。A 没有再发请求，显示的仍是甲。'],
      refresh: ['甲、乙', '甲、乙', '甲、乙', '↓ 收到 2 人', '上次读到 2 人', 'A 刷新时向同一个接口请求名单，响应里也有甲、乙两个名字。']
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
      before: '分别用三种方式保存 R42。程序仍在运行，三种方式都能读到这条记录。',
      restart: '程序重新启动后，原来的内存已释放。只要仍使用原实例，这两种磁盘上的数据库文件都能保留。',
      replace: '这个平台会随旧实例一起清除临时盘。新实例接上原来的持久盘后，可以从上面读到 R42。'
    };
    fields.ram.classList.toggle('v-lost', !before);
    fields.temp.classList.toggle('v-lost', replaced);
    show({
      label: replaced ? '新运行实例' : '原运行实例',
      process: before ? '程序内存' : '重启后的内存',
      temporary: replaced ? '新实例的临时盘' : '实例的临时盘',
      ram: before ? 'R42　乙' : '没有 R42',
      temp: replaced ? '没有 R42' : 'R42　乙',
      note: notes[choice]
    });
  });

  experiment('same-name', ({ choice, fields, show }) => {
    const expired = choice === 'expired';
    const former = choice === 'former';
    const owns = choice === 'owner';
    const notes = {
      other: 'U32 可以取消自己的 R43，不能取消同名账号的 R42。两条记录都保持有效。',
      owner: 'U17 只能取消自己的 R42。修改了一条记录，R43 仍然有效。',
      former: 'U17 仍能登录，但成员资格已撤销，不能再修改名单。原有报名需要由组织者另行核实。',
      expired: '登录过期，服务器要求重新登录，不会根据页面上的昵称修改记录。'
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
      member: expired ? '未检查' : (former ? '已撤销' : '有效'),
      owner: (expired || former) ? '未检查' : owns ? 'U17，与登录账号相符' : 'U17，与登录账号不符',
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
      ? [['开始写事务，读到 7 人', '—'], ['—', '等待写事务'], ['提交，成为第 8 人', '—'], ['—', '读到 8 人，已满']]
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
      '已有 7 条有效报名。甲、乙此前都没有报过这一场。',
      first + (together ? '开始写事务，查到 7 人。在这个事务结束前，另一个请求还不能开始写事务。' : '读到 7 人。查询已经结束，报名还没写入。'),
      together ? second + '在等第一个写事务结束，还没有查人数。' : second + '也读到 7 人。两边都判断还有一个名额。',
      first + '提交成功，已有 8 人。' + (together ? second + '可以开始写事务了。' : second + '此前查到的人数是 7。'),
      together ? second + '开始写事务后查到 8 人，收到满员提示。' + first + '的报名有效。'
        : first + '、' + second + '查询人数时都读到 7 人。' + second + '写入前没有重新检查，名单里有了第 9 人。'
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
      again: ['K7 · 报名', 'K7 已创建 R42', '重发 K7，服务器返回原来的结果。它曾经创建的 R42 已经取消，U17 当前的报名号是 R44。'],
      cancel: ['K8 · 取消 R42', 'K8 已取消 R42', '服务器找到 K8 的回执，记录的是 R42 已取消。重试不会改变 R44。'],
      old: ['K10 · 取消 R42', 'R42 已失效', '服务器首次收到 K10。修改条件只匹配有效的 R42，符合条件的有 0 条，R44 仍然有效。'],
      changed: ['K8 · 取消 R44', '同号内容不符', 'K8 原先申请取消 R42，新请求的目标变成了 R44。服务器拒绝请求，保留原回执。'],
      now: ['K11 · 取消 R44', '已取消 R44', '新操作 K11 指定取消当前有效的 R44。取消成功，U17 在本场没有有效报名。']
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
      ? '在这个并发顺序下，只有在写事务里查人数的版本能把人数限制在八人。取消权限和重试仍需另测。'
      : tests[0] && tests[1] ? '两种使用持久盘的版本都通过了所选检查。两人同时报最后一个名额时，它们的结果才会不同。'
      : tests[1] ? '只有服务端内存里的名单丢失了。更换实例不影响原浏览器里的本地数据。'
      : tests[0] ? '三个由服务器保存名单的版本都能跨设备使用。还没检查数据能否保留和人数能否限制。'
      : '同一个浏览器里报名后刷新，四版都能读到自己的名字，包括只存本地的版本。';
    show({ passed: '所选检查通过 ' + total + ' 版', note });
  });

  experiment('reply-order', ({ fields, show }) => {
    const time = Number(fields.delay.value);
    const discarded = fields.guard.checked && time > 110;
    const stale = time > 320 && !discarded;
    fields.bar.style.width = (time / 8) + '%';
    fields.bar.classList.toggle('v-discard', discarded);
    fields.last.classList.toggle('v-canceled', stale);
    const note = stale
      ? '第 320 毫秒，页面显示 N33 返回的五人名单。第 ' + time + ' 毫秒，N31 的旧名单覆盖了它。服务器上仍是五人。'
      : discarded ? '第 110 毫秒发起报名。此后页面会忽略 N31 的结果，只显示 N33 返回的五人名单。'
      : time < 110 ? 'N31 在报名前返回，页面先显示四人。报名成功后，N33 返回五人名单。'
      : 'N31 比 N33 先完成，先显示四人，最后显示五人。当前做法仍受响应先后顺序影响。';
    show({ first: time + ' ms', delayLabel: time + ' 毫秒', last: '显示 ' + (stale ? 4 : 5) + ' 人', note });
  });

  experiment('mixed-versions', ({ choice, figure, fields, show }) => {
    const joined = Number(fields.joined.value);
    const mixed = choice === 'mixed';
    const back = choice === 'back';
    const caps = [mixed ? 8 : 10, 10];
    const labels = {
      mixed: ['旧版 · 固定上限 8 人', '兼容版 · 本场上限 10 人'],
      ready: ['兼容版 · 本场上限 10 人', '新版 · 本场上限 10 人'],
      back: ['兼容版 · 本场上限 10 人', '兼容版 · 本场上限 10 人']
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
        ['decision' + tag]: full ? '已满员' : '可报第 ' + (joined + 1) + ' 人'
      });
    });
    const note = mixed
      ? joined === 7 ? '第 8 人提交时，两个版本都允许报名。仅凭这个结果还不知道哪一版会接受第 9 人。'
        : joined === 10 ? '两个版本都会拒绝第 11 人。旧版按八人限制，连第 9 人和第 10 人也会被拒绝。'
        : '第 ' + (joined + 1) + ' 人报名，旧版答复已满，兼容版允许报名。两种程序共用同一份库，采用的人数上限不同。'
      : back ? '回滚后两个服务进程都运行兼容版，仍按本场十人的上限接收报名，已有报名保留。'
      : '兼容版和新版都读取场次表，使用相同的十人上限。';
    show({ total: joined + ' 人已报', note });
  });

  experiment('restore-copy', ({ choice, figure, fields, show }) => {
    const left = choice !== 'snapshot';
    const joined = choice === 'fill';
    const times = { snapshot: '备份时原库', leave: '7 分钟后', fill: '12 分钟后' };
    const notes = {
      snapshot: '备份完成时，两边都有 R71 到 R78 这八条有效报名。后续变化只写入原库。',
      leave: '取消 R78 后，原库剩七条有效报名。备份里仍有八条。',
      fill: '两份名单都有八人。原库中 R78 已取消，R79 有效。如果只恢复这份备份，名额就会留给已经取消的人。'
    };
    figure.querySelectorAll('.v-stamp').forEach((stamp, i) => {
      stamp.classList.toggle('v-future', i > Number(left) + Number(joined));
    });
    fields.row78.classList.toggle('v-mismatch', left);
    fields.row79.classList.toggle('v-mismatch', joined);
    show({
      live: times[choice],
      old: left ? '已取消' : '有效',
      newer: joined ? '有效' : '还没有',
      total: left && !joined ? '7 人' : '8 人',
      note: notes[choice]
    });
  });
})();
