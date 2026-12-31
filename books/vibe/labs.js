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
})();
