(function () {
  'use strict';
  if (document.body?.dataset.book !== 'decisions') return;

  const get = id => document.getElementById('dc-' + id);
  const text = (id, value) => { get(id).textContent = value; };
  const number = new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 1 });
  const money = value => number.format(Math.round(value)) + ' 元';
  const percent = value => number.format(100 * value) + '%';
  const width = value => (100 * value) + '%';
  const set = (node, property, value) => node.style.setProperty('--' + property, value);

  function range(id, label, draw) {
    const input = get(id);
    const output = input?.parentElement.querySelector('output');
    if (!input || !output) return;
    const update = () => {
      const value = input.valueAsNumber;
      const caption = label(value);
      output.textContent = caption;
      input.setAttribute('aria-valuetext', caption);
      draw(value);
    };
    input.addEventListener('input', update);
    update();
  }
  function select(buttons, selected) {
    for (const item of buttons) item.setAttribute('aria-pressed', String(item === selected));
  }
  function buttons(figure, attribute, draw) {
    const choices = figure.querySelectorAll('button[data-' + attribute + ']');
    for (const item of choices) {
      item.addEventListener('click', () => {
        select(choices, item);
        draw(item.dataset[attribute]);
      });
    }
  }

  // Keep the exact words, including their underlining, when hiding and restoring a source.
  const evidence = get('wechat');
  if (evidence) {
    const originals = ['quote-a', 'quote-b', 'fee-a', 'fee-b'].map(id => {
      const cell = get(id);
      return { cell, contents: Array.from(cell.childNodes) };
    });
    function showSources() {
      originals.forEach(({cell, contents}, i) => {
        if (evidence.checked) {
          cell.replaceChildren(...contents);
        } else {
          const blank = document.createElement('span');
          blank.className = 'dc-blank';
          blank.textContent = i < 2 ? '未提供' : '待确认';
          cell.replaceChildren(blank);
        }
      });
      text('evidence-note', evidence.checked
        ? '甲按半个月租金算出 1,600 元。乙的收费说明写明免收，金额为 0 元。'
        : '两份房源介绍都没写中介费，按月租算出的差额只能用来比较房租。');
    }
    evidence.addEventListener('change', showSources);
    showSources();
  }

  const rentA = 3200;
  const rentB = 3400;
  const fee = rentA / 2;
  const paidA = months => rentA * months + fee;
  const paidB = months => rentB * months;
  const signA = 2 * rentA + fee;
  const signB = 4 * rentB;
  const curves = document.querySelector('#rent-curves .dc-curves');
  if (curves) range('months', value => value + ' 个月', months => {
    const a = paidA(months);
    const b = paidB(months);
    const diff = a - b;
    text('rent-a', number.format(a));
    text('rent-b', number.format(b));
    // Static axes run from 3 to 12 months, 0 to 45,000 yuan, and −900 to +1,100 yuan.
    set(curves, 'month', width((months - 3) / 9));
    set(curves, 'point-a', width(1 - a / 45000));
    set(curves, 'point-b', width(1 - b / 45000));
    set(curves, 'point', width((1100 - diff) / 2000));
    const savedRent = money(months * (rentB - rentA));
    let note;
    if (diff > 0) note = '乙少花 ' + money(diff) + '。';
    else if (diff < 0) note = '甲少花 ' + money(-diff) + '。';
    else note = '两套总费用相同，均为 27,200 元。';
    text('rent-note', '租 ' + months + ' 个月，' + note + '甲比乙少交 ' + savedRent + '房租，另交 1,600 元中介费。');
  });

  const cashPlot = document.querySelector('#signing-cash .dc-cash-plot');
  if (cashPlot) range('cash', money, available => {
    set(cashPlot, 'cash', width(available / 16000));
    function balance(id, amount) {
      get(id).classList.toggle('dc-tight', amount < 0);
      text(id, amount ? (amount > 0 ? '余 ' : '缺 ') + money(Math.abs(amount)) : '刚好够');
    }
    balance('balance-a', available - signA);
    balance('balance-b', available - signB);
    let note;
    if (available < signA) note = '付甲还差 ' + money(signA - available) + '，付乙还差 ' + money(signB - available) + '。';
    else if (available < signB) note = '够付甲的各项费用，付乙还差 ' + money(signB - available) + '。';
    else note = '两套房都付得起。乙签约时比甲多付 5,600 元。';
    text('cash-note', '签约预算 ' + money(available) + '，' + note);
  });

  const clause = document.getElementById('deposit-clause');
  if (clause) {
    const notes = {
      amount: '合同草稿写明押金为 3,200 元，与甲报价中一个月的租金相符。',
      time: '草稿要求先结清费用，没写结清以后最迟几天退还押金。',
      deduct: '这段草稿没有列出可以扣减押金的情形，需要另查合同的其他条款和附件。'
    };
    buttons(clause, 'clause', item => {
      for (const el of clause.querySelectorAll('[data-word]')) {
        const matches = el.dataset.word === item;
        el.classList.toggle('dc-marked', matches);
        if (el.tagName === 'SPAN') el.hidden = !matches;
      }
      text('clause-note', notes[item]);
    });
  }

  const days = document.querySelector('#commute-days .dc-days');
  if (days) range('window', value => value + ' 分钟', minutes => {
    set(days, 'window', width((minutes - 15) / 40));
    const departure = 8 * 60 + 30 - minutes;
    const clock = Math.floor(departure / 60) + ':' + String(departure % 60).padStart(2, '0');
    const reports = [];
    days.querySelectorAll('.dc-day-row').forEach((row, index) => {
      let count = 0;
      const late = [];
      row.querySelectorAll('[data-minutes]').forEach(group => {
        const delta = Number(group.dataset.minutes) - minutes;
        group.classList.toggle('dc-over', delta > 0);
        const repeats = group.children.length;
        if (delta > 0) late.push((repeats > 1 ? repeats + ' 次各 ' : '') + delta + ' 分钟');
        else count += repeats;
      });
      const name = index ? '乙' : '甲';
      text(index ? 'count-b' : 'count-a', count + ' 次准时');
      if (!late.length) reports.push(name + '五次都准时');
      else if (!count) reports.push(name + '五次都迟到，每次迟到 ' + (30 - minutes) + ' 分钟');
      else if (late.length === 1) reports.push(name + '有一次迟到 ' + late[0]);
      else reports.push(name + '有两次迟到，分别晚了 ' + late.join(' 和 '));
    });
    text('days-note', '按 ' + clock + ' 出门、8:30 打卡计算，' + reports.join('。') + '。');
  });

  const streak = document.querySelector('#commute-streak .dc-streak');
  if (streak) range('odds', value => value + '%', odds => {
    let chance = 1;
    for (const row of streak.children) {
      chance *= 1 - odds / 100;
      set(row.querySelector('i'), 'chance', width(chance));
      row.querySelector('b').textContent = percent(chance);
    }
    const exact = Math.abs(chance * 1000 - Math.round(chance * 1000)) < 1e-9;
    text('streak-note', '每天迟到的概率为 ' + odds + '%，连续五天都准时的概率' + (exact ? '为 ' : '约为 ') + percent(chance) + '。');
  });

  const filter = document.getElementById('preference-filter');
  if (filter) {
    // Illustrations written for the book. No text is sent to an AI service.
    const examples = {
      like: ['乙的五次通勤中，有三次只花 20 分钟，比甲快 10 分钟。', '评语省略了耗时 40 分钟和 50 分钟的两次记录，两次都超过了 35 分钟。'],
      neutral: ['乙有三次用时 20 分钟，另两次分别用时 40 分钟和 50 分钟。', '这段评语列出了五次用时。按 35 分钟计算，三次准时，两次迟到。'],
      worry: ['乙有一次用时 40 分钟，另一次花了 50 分钟，都超过了 35 分钟。', '评语省略了三次用时 20 分钟的记录。这三次乙都比甲快 10 分钟。']
    };
    buttons(filter, 'opinion', name => {
      text('review', examples[name][0]);
      text('omissions', examples[name][1]);
      filter.querySelectorAll('.dc-observations span').forEach((el, i) => {
        const omitted = (name === 'like' && i >= 3) || (name === 'worry' && i < 3);
        el.classList.toggle('dc-omitted', omitted);
      });
    });
  }

  const term = document.getElementById('stay-length');
  if (term) {
    const monthly = get('monthly');
    // 30 steps include 1/3 and 2/3 exactly. Keep computations in integer multiples
    // of 1/30 to avoid comparing rounded losses at the changeover point.
    // Two decimal places keep the displayed multiplications correct to the nearest yuan.
    const share = new Intl.NumberFormat('zh-CN', { style: 'percent', maximumFractionDigits: 2 });
    const oddsLabel = steps => steps === 20 ? '2/3' : steps === 10 ? '1/3' : share.format(steps / 30);
    function drawTerm(steps) {
      const both = monthly.checked;
      const lossA = both ? steps * (paidA(6) - paidB(6)) : 0;
      const lossB = (30 - steps) * (paidB(12) - paidA(12));
      const short = oddsLabel(steps);
      const long = oddsLabel(30 - steps);
      text('stay-terms', both
        ? '签约时甲付 8,000 元，乙付 6,800 元，都在一万元预算内。'
        : '签约时甲付 8,000 元，乙付 13,600 元。只有甲在一万元预算内。');
      text('short', '租半年 ' + short);
      text('long', '租一年 ' + long);
      term.querySelector('.dc-chances i').style.width = width(steps / 30);
      text('pick-a', both ? '选甲 · 400 × ' + short : '选甲 · 预算内唯一选择');
      text('pick-b', both ? '选乙 · 800 × ' + long : '乙需付 13,600 元');
      text('loss-a', money(lossA / 30));
      text('loss-b', both ? money(lossB / 30) : '超预算');
      term.querySelector('.dc-regret.dc-b').classList.toggle('dc-unavailable', !both);
      set(term.querySelector('.dc-regret.dc-a i'), 'loss', width(lossA / 30 / 800));
      set(term.querySelector('.dc-regret.dc-b i'), 'loss', width(lossB / 30 / 800));
      const saving = Math.min(lossA, lossB);
      const choice = lossA === lossB ? '两套的平均费用相同' : (lossA < lossB ? '选甲' : '选乙') + '的平均费用较低';
      const extra = saving
        ? '如果签约前能确定租期，平均还可省 ' + money(saving / 30) + '。'
        : '这里的租期已经确定，额外信息不会改变选择。';
      text('choice-note', both
        ? choice + '。' + extra
        : '乙超出签约预算，只能选甲。即使提前知道租期，也无法改选乙，因此多省的金额为 0 元。');
    }
    range('probability', oddsLabel, drawTerm);
    monthly.addEventListener('change', () => drawTerm(get('probability').valueAsNumber));
  }

  const quote = document.getElementById('new-quote');
  if (quote) {
    const input = get('premium');
    const choices = quote.querySelectorAll('[data-extra]');
    for (const item of choices) {
      item.addEventListener('click', () => {
        input.value = item.dataset.extra;
        input.dispatchEvent(new Event('input'));
      });
    }
    range('premium', money, extra => {
      select(choices, Array.from(choices).find(item => Number(item.dataset.extra) === extra));
      const monthly = rentB + extra;
      const diff = 6 * monthly - paidA(6);
      set(quote.querySelector('.dc-segments'), 'premium', width(extra / 400));
      text('revised-sign', money(2 * monthly));
      text('revised-total', money(6 * monthly));
      const result = (diff > 0 ? '甲' : '乙') + '少花 ' + money(Math.abs(diff)) + '。';
      text('revised-note', extra
        ? '乙半年租金比原价增加 ' + money(6 * extra) + '。按新报价，' + result
        : '按原月租计算，' + result);
    });
  }

  const retain = get('retain');
  const setup = get('setup');
  if (retain && setup) {
    function change(diff, duration) {
      if (diff === 0) return '两种方案' + duration + '费用相同';
      return duration + (diff > 0 ? '省 ' : '多花 ') + money(Math.abs(diff));
    }
    function drawBill() {
      const kept = retain.valueAsNumber;
      const once = setup.valueAsNumber;
      const combined = 99 + kept;
      const regular = 50 + 69;
      const cost = 6 * combined + once;
      text('old-phone', kept);
      text('new-month', money(combined));
      text('new-six', number.format(combined * 6));
      text('once', once);
      text('new-total', money(cost));
      const monthlyDiff = regular - combined;
      const totalDiff = 6 * regular - cost;
      const prefix = monthlyDiff === 0 ? '' : '合办';
      const connector = once ? '。计入一次性费用，' + (totalDiff === 0 ? '' : '合办') : '，';
      text('bill-note', monthlyDiff === 0 && once === 0
        ? '两种方案每月费用相同，半年总费用都是 714 元。'
        : prefix + change(monthlyDiff, '每月') + connector + change(totalDiff, totalDiff === 0 ? '半年总' : '半年') + '。');
    }
    range('retain', money, drawBill);
    range('setup', money, drawBill);
  }
  // Until the handlers are ready, the printed figures remain truthful static examples.
  for (const element of document.querySelectorAll('.lab input[disabled], .lab button[disabled]')) {
    element.disabled = false;
  }
})();
