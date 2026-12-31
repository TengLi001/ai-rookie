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
        ? '甲的 1,600 元是算出来的。乙的 0 元有房东的原话作依据。'
        : '只有截图，甲、乙的中介费都还不知道。按月租算出的差额里还没包括这笔钱。');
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
    if (diff > 0) note = '乙少花 ' + money(diff) + '。甲在房租上省的 ' + savedRent + '抵不过 1,600 元的服务费。';
    else if (diff < 0) note = '甲少花 ' + money(-diff) + '。房租省了 ' + savedRent + '，其中 1,600 元抵了服务费。';
    else note = '两套都花了 27,200 元。甲在房租上省下的 1,600 元刚好抵完服务费。';
    text('rent-note', '住 ' + months + ' 个月，' + note);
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
    if (available < signA) note = '两套目前都签不了，甲还差 ' + money(signA - available) + '。';
    else if (available < signB) note = '够付甲，乙还差 ' + money(signB - available) + '。';
    else note = '两套都付得起。乙要提前多拿出 5,600 元。';
    text('cash-note', '按原来的付款方式，手头有 ' + money(available) + '，' + note);
  });

  const clause = document.getElementById('deposit-clause');
  if (clause) {
    const notes = {
      amount: '草稿写了 3,200 元。对照甲的房源，正好是一个月的租金。',
      time: '“结清费用后”说了先后顺序。结清以后当天退，还是过几天退，这段草稿里还找不到。',
      deduct: '这段只写了结清费用。哪些情形可能扣押金，还得翻一翻其余条款和附件。'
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
      text(index ? 'count-b' : 'count-a', count + ' 次赶上');
      if (!late.length) reports.push(name + '五次都赶上');
      else if (!count) reports.push(name + '五次都迟到，每次 ' + (30 - minutes) + ' 分钟');
      else reports.push(name + '有 ' + (5 - count) + ' 次迟到，' + (late.length > 1 ? '分别差 ' : '差 ') + late.join(' 和 '));
    });
    text('days-note', clock + ' 出门，' + reports.join('。') + '。');
  });

  const streak = document.querySelector('#commute-streak .dc-streak');
  if (streak) range('odds', value => value + '%', odds => {
    let chance = 1;
    for (const row of streak.children) {
      chance *= 1 - odds / 100;
      set(row.querySelector('i'), 'chance', width(chance));
      row.querySelector('b').textContent = percent(chance);
    }
    text('streak-note', '每天超时的机会若为 ' + odds + '%，连着五天都准时的机会是 ' + percent(chance) + '。');
  });

  const filter = document.getElementById('preference-filter');
  if (filter) {
    // Illustrations written for the book. No text is sent to an AI service.
    const examples = {
      like: ['乙有三次只用 20 分钟，五次里有三次都比甲快。', '这段评语略过了 40 和 50。按 35 分钟算，这两次都没赶上。'],
      neutral: ['乙三次只用 20 分钟，另外两次用了 40 和 50 分钟。', '按 35 分钟算，五次里三次赶上，两次没赶上。'],
      worry: ['乙有两次超过了 35 分钟，最慢的一次足足走了 50 分钟。', '这段评语略过了另外三次。那三次乙都比甲快 10 分钟。']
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
        ? '手头一万元，甲付 8,000 元，乙付 6,800 元，两套都能签。'
        : '手头一万元，甲付 8,000 元，乙付 13,600 元，只能签甲。');
      text('short', '半年搬走 ' + short);
      text('long', '住满一年 ' + long);
      term.querySelector('.dc-chances i').style.width = width(steps / 30);
      text('pick-a', both ? '选甲 · 400 × ' + short : '选甲 · 唯一能签的房子');
      text('pick-b', both ? '选乙 · 800 × ' + long : '乙超出预算');
      text('loss-a', money(lossA / 30));
      text('loss-b', both ? money(lossB / 30) : '签不了');
      term.querySelector('.dc-regret.dc-b').classList.toggle('dc-unavailable', !both);
      set(term.querySelector('.dc-regret.dc-a i'), 'loss', width(lossA / 30 / 800));
      set(term.querySelector('.dc-regret.dc-b i'), 'loss', width(lossB / 30 / 800));
      const saving = Math.min(lossA, lossB);
      const choice = lossA === lossB ? '两套的平均开销相同' : '今天选' + (lossA < lossB ? '甲' : '乙');
      const extra = saving
        ? '要是能在签约前确切知道住多久，平均还能省 ' + money(saving / 30) + '。'
        : '住期已经确定，等更多关于住期的消息也省不下钱。';
      text('choice-note', both
        ? '只算这笔费用，' + choice + '。' + extra
        : '只要乙仍然付不起，知道住期以后也只能选甲。仅在这两套之间比较，等消息能省 0 元。');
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
      let note;
      if (diff > 0) note = '抵掉原先的 400 元优势，甲反而少花 ' + money(diff) + '。';
      else note = '乙仍然少花 ' + money(-diff) + '。';
      text('revised-note', extra ? '乙半年多付 ' + money(6 * extra) + '租金，' + note : '按原来的月租，乙半年少花 400 元。');
    });
  }

  const retain = get('retain');
  const setup = get('setup');
  if (retain && setup) {
    function change(diff, duration) {
      if (diff === 0) return '两种办法' + duration + '花得一样多';
      return '合办' + duration + (diff > 0 ? '省 ' : '多花 ') + money(Math.abs(diff));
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
      text('bill-note', change(regular - combined, '每月') + '。' + (once ? '算上一次性费用，' : '') + change(6 * regular - cost, '半年') + '。');
    }
    range('retain', money, drawBill);
    range('setup', money, drawBill);
  }
  // Until the handlers are ready, the printed figures remain truthful static examples.
  for (const element of document.querySelectorAll('.lab input[disabled], .lab button[disabled]')) {
    element.disabled = false;
  }
})();
