// Python Lesson 3 · 布尔与分支

/* ================= §1 真值测试机 ================= */
(() => {
  const cases = [
    { expr: 'True', val: true, why: '布尔真值本身。' },
    { expr: 'False', val: false, why: '布尔假值本身。' },
    { expr: '0', val: false, why: '数值 0 在真值测试里为假。' },
    { expr: '0.0', val: false, why: '小数 0.0 也是数值零，为假。' },
    { expr: '-5', val: true, why: '非零数字（哪怕是负数！）一律为真。' },
    { expr: '""', val: false, why: '空字符串里面什么都没有，为假。' },
    { expr: '"0"', val: true, why: '注意！这是包含字符 0 的非空字符串，所以为真！' },
    { expr: '[]', val: false, why: '空列表没有任何元素，为假。' },
    { expr: '[0]', val: true, why: '列表里有一个元素（哪怕元素是 0），非空即为真。' },
    { expr: 'None', val: false, why: 'None 表示“空缺 / 无值”，为假。' },
  ];
  const bar = $('#truthBtns'), stage = $('#truthStage');
  const show = (i) => {
    const c = cases[i];
    $$('button', bar).forEach((b, k) => b.classList.toggle('sel', k === i));
    stage.innerHTML = `<div class="fadein" style="display:flex;align-items:center;gap:16px;flex-wrap:wrap">
      <div style="font-family:var(--mono);font-size:20px">bool(<b style="color:var(--accent)">${esc(c.expr)}</b>) → <span class="${c.val ? 'hl-ok' : 'hl-bad'}" style="font-size:22px">${c.val ? 'True' : 'False'}</span></div>
      <div class="muted">${c.why}</div>
    </div>`;
  };
  cases.forEach((c, i) => hel('button', { class: 'btn small', onclick: () => show(i) }, `<code>${esc(c.expr)}</code>`, bar));
  show(6);
})();

PyRunner($('#r1'), {
  title: 'bools.py',
  code: `
for x in [True, False, 0, -5, "", "0", [], [0], None]:
    print(f"bool({x!r:6}) -> {bool(x)}")
print("True + True + False =", True + True + False)
`,
});

/* ================= §2 比较运算 ================= */
(() => {
  const sx = $('#cmpX'), sy = $('#cmpY');
  const upd = () => {
    const x = +sx.value, y = +sy.value;
    $('#cmpXv').textContent = x;
    $('#cmpYv').textContent = y;
    const rows = [
      ['==', '等于', x === y],
      ['!=', '不等于', x !== y],
      ['&lt;', '小于', x < y],
      ['&lt;=', '小于等于', x <= y],
      ['&gt;', '大于', x > y],
      ['&gt;=', '大于等于', x >= y],
    ];
    $('#cmpTable').innerHTML = table(null, {
      cls: 'dt', head: ['运算符', '含义', '表达式', '结果'], alignLeft: [1, 2],
      rows: rows.map(([op, name, res]) => [
        `<code>${op}</code>`, name,
        `<code>${x} ${op} ${y}</code>`,
        `<span class="${res ? 'hl-ok' : 'hl-bad'}">${res ? 'True' : 'False'}</span>`,
      ]),
    });
  };
  sx.addEventListener('input', upd);
  sy.addEventListener('input', upd);
  upd();
})();

PyRunner($('#r2'), {
  title: 'compare.py',
  code: `
score = 85
print("及格了吗？", score >= 60)
print("在 80 到 90 之间吗？", 80 <= score <= 90)   # 链式比较
a, b = 10, 10.0
print("a == b:", a == b)
print("a is b:", a is b)                         # 值相等，但类型不同不是同一对象
`,
});

/* ================= §3 逻辑开关游戏 ================= */
(() => {
  let A = true, B = false;
  const svg = $('#gateSvg');
  const draw = () => {
    $('#togA').textContent = '开关 A：' + (A ? 'True ✓' : 'False ✗');
    $('#togA').className = 'btn ' + (A ? 'primary' : '');
    $('#togB').textContent = '开关 B：' + (B ? 'True ✓' : 'False ✗');
    $('#togB').className = 'btn ' + (B ? 'primary' : '');

    svg.innerHTML = '';
    const onCol = '#2f9e44', offCol = '#adb5bd', wireOff = '#ced4da';

    // Row 1: A and B (series)
    const andOn = A && B;
    el('text', { x: 10, y: 26, 'font-size': 13, 'font-weight': 700, fill: 'var(--ink)' }, svg).textContent = 'A and B（串联：两个都通才亮）';
    el('line', { x1: 20, y1: 54, x2: 90, y2: 54, stroke: onCol, 'stroke-width': 3 }, svg);
    el('rect', { x: 90, y: 40, width: 70, height: 28, rx: 8, fill: A ? 'var(--true-soft)' : '#f1f3f5', stroke: A ? onCol : offCol, 'stroke-width': 2 }, svg);
    el('text', { x: 125, y: 59, 'text-anchor': 'middle', 'font-family': 'var(--mono)', 'font-size': 13, 'font-weight': 700 }, svg).textContent = 'A:' + (A ? 'T' : 'F');
    el('line', { x1: 160, y1: 54, x2: 210, y2: 54, stroke: A ? onCol : wireOff, 'stroke-width': 3 }, svg);
    el('rect', { x: 210, y: 40, width: 70, height: 28, rx: 8, fill: B ? 'var(--true-soft)' : '#f1f3f5', stroke: B ? onCol : offCol, 'stroke-width': 2 }, svg);
    el('text', { x: 245, y: 59, 'text-anchor': 'middle', 'font-family': 'var(--mono)', 'font-size': 13, 'font-weight': 700 }, svg).textContent = 'B:' + (B ? 'T' : 'F');
    el('line', { x1: 280, y1: 54, x2: 350, y2: 54, stroke: andOn ? onCol : wireOff, 'stroke-width': 3 }, svg);
    el('circle', { cx: 382, cy: 54, r: 22, fill: andOn ? 'var(--true-soft)' : 'var(--false-soft)', stroke: andOn ? onCol : 'var(--false)', 'stroke-width': 2.5 }, svg);
    el('text', { x: 382, y: 59, 'text-anchor': 'middle', 'font-family': 'var(--mono)', 'font-size': 12, 'font-weight': 700, fill: andOn ? '#1b5e20' : '#8a1c1c' }, svg).textContent = andOn ? 'True' : 'False';

    // Row 2: A or B (parallel)
    const orOn = A || B;
    el('text', { x: 10, y: 106, 'font-size': 13, 'font-weight': 700, fill: 'var(--ink)' }, svg).textContent = 'A or B（并联：任一通就亮）';
    el('path', { d: 'M20,145 L75,145 L105,126 L145,126', fill: 'none', stroke: onCol, 'stroke-width': 3 }, svg);
    el('path', { d: 'M75,145 L105,164 L145,164', fill: 'none', stroke: onCol, 'stroke-width': 3 }, svg);
    el('rect', { x: 145, y: 113, width: 70, height: 26, rx: 8, fill: A ? 'var(--true-soft)' : '#f1f3f5', stroke: A ? onCol : offCol, 'stroke-width': 2 }, svg);
    el('text', { x: 180, y: 131, 'text-anchor': 'middle', 'font-family': 'var(--mono)', 'font-size': 13, 'font-weight': 700 }, svg).textContent = 'A:' + (A ? 'T' : 'F');
    el('rect', { x: 145, y: 151, width: 70, height: 26, rx: 8, fill: B ? 'var(--true-soft)' : '#f1f3f5', stroke: B ? onCol : offCol, 'stroke-width': 2 }, svg);
    el('text', { x: 180, y: 169, 'text-anchor': 'middle', 'font-family': 'var(--mono)', 'font-size': 13, 'font-weight': 700 }, svg).textContent = 'B:' + (B ? 'T' : 'F');
    el('path', { d: 'M215,126 L265,126 L295,145', fill: 'none', stroke: A ? onCol : wireOff, 'stroke-width': 3 }, svg);
    el('path', { d: 'M215,164 L265,164 L295,145', fill: 'none', stroke: B ? onCol : wireOff, 'stroke-width': 3 }, svg);
    el('line', { x1: 295, y1: 145, x2: 350, y2: 145, stroke: orOn ? onCol : wireOff, 'stroke-width': 3 }, svg);
    el('circle', { cx: 382, cy: 145, r: 22, fill: orOn ? 'var(--true-soft)' : 'var(--false-soft)', stroke: orOn ? onCol : 'var(--false)', 'stroke-width': 2.5 }, svg);
    el('text', { x: 382, y: 150, 'text-anchor': 'middle', 'font-family': 'var(--mono)', 'font-size': 12, 'font-weight': 700, fill: orOn ? '#1b5e20' : '#8a1c1c' }, svg).textContent = orOn ? 'True' : 'False';

    // Row 3: not A
    const notOn = !A;
    el('text', { x: 10, y: 204, 'font-size': 13, 'font-weight': 700, fill: 'var(--ink)' }, svg).textContent = 'not A（取反：真变假，假变真）';
    el('rect', { x: 90, y: 214, width: 70, height: 28, rx: 8, fill: A ? 'var(--true-soft)' : '#f1f3f5', stroke: A ? onCol : offCol, 'stroke-width': 2 }, svg);
    el('text', { x: 125, y: 233, 'text-anchor': 'middle', 'font-family': 'var(--mono)', 'font-size': 13, 'font-weight': 700 }, svg).textContent = 'A:' + (A ? 'T' : 'F');
    el('line', { x1: 160, y1: 228, x2: 220, y2: 228, stroke: 'var(--ink)', 'stroke-width': 2 }, svg);
    el('rect', { x: 220, y: 214, width: 60, height: 28, rx: 8, fill: 'var(--gold-soft)', stroke: 'var(--gold)', 'stroke-width': 2 }, svg);
    el('text', { x: 250, y: 233, 'text-anchor': 'middle', 'font-family': 'var(--mono)', 'font-size': 13, 'font-weight': 700 }, svg).textContent = 'not';
    el('line', { x1: 280, y1: 228, x2: 350, y2: 228, stroke: notOn ? onCol : wireOff, 'stroke-width': 3 }, svg);
    el('circle', { cx: 382, cy: 228, r: 22, fill: notOn ? 'var(--true-soft)' : 'var(--false-soft)', stroke: notOn ? onCol : 'var(--false)', 'stroke-width': 2.5 }, svg);
    el('text', { x: 382, y: 233, 'text-anchor': 'middle', 'font-family': 'var(--mono)', 'font-size': 12, 'font-weight': 700, fill: notOn ? '#1b5e20' : '#8a1c1c' }, svg).textContent = notOn ? 'True' : 'False';

    // Truth table with active row highlighted
    const combos = [[true, true], [true, false], [false, true], [false, false]];
    $('#ttTable').innerHTML = table(null, {
      cls: 'dt', caption: '真值表（高亮当前开关组合）',
      head: ['A', 'B', 'A and B', 'A or B', 'not A'], alignLeft: [],
      rows: combos.map(([a, b]) => [a ? 'True' : 'False', b ? 'True' : 'False', a && b ? 'True' : 'False', a || b ? 'True' : 'False', !a ? 'True' : 'False']),
      cellClass: (i) => (combos[i][0] === A && combos[i][1] === B) ? 'key' : '',
    });
  };
  $('#togA').addEventListener('click', () => { A = !A; draw(); });
  $('#togB').addEventListener('click', () => { B = !B; draw(); });
  draw();
})();

PyRunner($('#r3'), {
  title: 'logic.py',
  code: `
# 用一行逻辑表达式判断闰年
for year in [2000, 1900, 2024, 2025]:
    is_leap = (year % 4 == 0 and year % 100 != 0) or (year % 400 == 0)
    print(f"{year} 年是闰年吗？ {is_leap}")
`,
});

/* ================= §4 if/elif/else 流程图 ================= */
(() => {
  const slider = $('#scSlider'), valEl = $('#scVal'), svg = $('#flowSvg'), codeEl = $('#flowCode'), msgEl = $('#flowMsg');
  const codeLines = [
    'if score >= 90:',
    '    grade = "A"',
    'elif score >= 80:',
    '    grade = "B"',
    'elif score >= 70:',
    '    grade = "C"',
    'elif score >= 60:',
    '    grade = "D"',
    'else:',
    '    grade = "F"',
    'print("等级：", grade)',
  ];
  const branches = [
    { cond: 'score >= 90', test: s => s >= 90, grade: 'A', condLine: 0, bodyLine: 1 },
    { cond: 'score >= 80', test: s => s >= 80, grade: 'B', condLine: 2, bodyLine: 3 },
    { cond: 'score >= 70', test: s => s >= 70, grade: 'C', condLine: 4, bodyLine: 5 },
    { cond: 'score >= 60', test: s => s >= 60, grade: 'D', condLine: 6, bodyLine: 7 },
  ];
  let animTimer = null;

  const render = (score, stepLimit = 99) => {
    valEl.textContent = score;
    // Compute visited path
    const visited = [];
    let matched = -1;
    for (let i = 0; i < branches.length; i++) {
      visited.push(i);
      if (branches[i].test(score)) { matched = i; break; }
    }
    const hitElse = matched === -1;
    // Limit for step-by-step animation
    const shownConds = visited.slice(0, Math.min(visited.length, stepLimit));
    const showBody = stepLimit > visited.length || (stepLimit === visited.length && !hitElse && stepLimit >= 99);
    const done = stepLimit >= visited.length + (hitElse ? 1 : 1);

    svg.innerHTML = '';
    const defs = el('defs', {}, svg);
    const mk = (id, col) => {
      const m = el('marker', { id, viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' }, defs);
      el('path', { d: 'M0,0 L10,5 L0,10 z', fill: col }, m);
    };
    mk('fa-gray', '#adb5bd'); mk('fa-blue', '#3b5bdb'); mk('fa-green', '#2f9e44');

    const cx = 145, bx = 350;
    // Start pill
    el('rect', { x: cx - 55, y: 8, width: 110, height: 28, rx: 14, fill: 'var(--accent-soft)', stroke: 'var(--accent)', 'stroke-width': 2 }, svg);
    el('text', { x: cx, y: 27, 'text-anchor': 'middle', 'font-family': 'var(--mono)', 'font-size': 13, 'font-weight': 700 }, svg).textContent = `score = ${score}`;
    el('line', { x1: cx, y1: 36, x2: cx, y2: 52, stroke: '#3b5bdb', 'stroke-width': 2, 'marker-end': 'url(#fa-blue)' }, svg);

    branches.forEach((b, i) => {
      const y = 76 + i * 62;
      const isChecked = shownConds.includes(i);
      const isMatch = matched === i && (stepLimit >= i + 1);
      const isFalse = isChecked && matched !== i;
      const fill = isMatch ? 'var(--true-soft)' : isFalse ? 'var(--false-soft)' : '#fff';
      const stroke = isMatch ? 'var(--true)' : isFalse ? 'var(--false)' : '#ced4da';

      // Diamond
      el('polygon', { points: `${cx},${y - 22} ${cx + 78},${y} ${cx},${y + 22} ${cx - 78},${y}`, fill, stroke, 'stroke-width': isChecked ? 2.5 : 1.5 }, svg);
      el('text', { x: cx, y: y + 4, 'text-anchor': 'middle', 'font-family': 'var(--mono)', 'font-size': 12, 'font-weight': isChecked ? 700 : 400 }, svg).textContent = b.cond;

      // True branch to right
      const tActive = isMatch && done;
      el('line', { x1: cx + 78, y1: y, x2: bx - 54, y2: y, stroke: tActive ? '#2f9e44' : '#ced4da', 'stroke-width': tActive ? 3 : 1.5, 'marker-end': tActive ? 'url(#fa-green)' : 'url(#fa-gray)' }, svg);
      el('text', { x: cx + 104, y: y - 5, 'text-anchor': 'middle', 'font-size': 11, fill: tActive ? '#2f9e44' : 'var(--muted)', 'font-weight': tActive ? 700 : 400 }, svg).textContent = 'True';

      // Result box
      el('rect', { x: bx - 50, y: y - 16, width: 100, height: 32, rx: 8, fill: tActive ? 'var(--true-soft)' : '#fff', stroke: tActive ? 'var(--true)' : '#ced4da', 'stroke-width': tActive ? 2.5 : 1.5 }, svg);
      el('text', { x: bx, y: y + 5, 'text-anchor': 'middle', 'font-family': 'var(--mono)', 'font-size': 13, 'font-weight': tActive ? 700 : 400 }, svg).textContent = `grade = "${b.grade}"`;

      // False arrow down
      const fActive = isFalse && (shownConds.includes(i + 1) || (i === branches.length - 1 && hitElse && done));
      el('line', { x1: cx, y1: y + 22, x2: cx, y2: y + 38, stroke: fActive ? '#3b5bdb' : '#ced4da', 'stroke-width': fActive ? 2.5 : 1.5, 'marker-end': fActive ? 'url(#fa-blue)' : 'url(#fa-gray)' }, svg);
      el('text', { x: cx - 22, y: y + 34, 'text-anchor': 'middle', 'font-size': 11, fill: fActive ? '#e03131' : 'var(--muted)' }, svg).textContent = 'False';
    });

    // Else box
    const ey = 326;
    const elseActive = hitElse && done;
    el('rect', { x: cx - 64, y: ey - 16, width: 128, height: 32, rx: 8, fill: elseActive ? 'var(--true-soft)' : '#fff', stroke: elseActive ? 'var(--true)' : '#ced4da', 'stroke-width': elseActive ? 2.5 : 1.5 }, svg);
    el('text', { x: cx, y: ey + 5, 'text-anchor': 'middle', 'font-family': 'var(--mono)', 'font-size': 13, 'font-weight': elseActive ? 700 : 400 }, svg).textContent = 'else → "F"';

    // Code highlighting
    const activeLines = new Set();
    shownConds.forEach(i => activeLines.add(branches[i].condLine));
    if (done) {
      if (hitElse) { activeLines.add(8); activeLines.add(9); }
      else activeLines.add(branches[matched].bodyLine);
      activeLines.add(10);
    }
    codeEl.innerHTML = codeLines.map((l, idx) => {
      const hit = activeLines.has(idx);
      const isWinner = done && ((hitElse && idx === 9) || (!hitElse && idx === branches[matched].bodyLine));
      const bg = isWinner ? 'background:#244b32;' : hit ? 'background:#3d4458;' : '';
      return `<span style="display:block;${bg}opacity:${hit ? 1 : 0.4}">${pyHighlight(l).trimEnd()}</span>`;
    }).join('');

    const finalGrade = hitElse ? 'F' : branches[matched].grade;
    if (done) {
      msgEl.className = 'msg ok';
      msgEl.innerHTML = `score = <b>${score}</b>：依次判断了 <b>${visited.length}</b> 个条件，进入 <b>grade = "${finalGrade}"</b> 分支，后面的分支全部跳过！`;
    } else {
      const last = shownConds[shownConds.length - 1];
      msgEl.className = 'msg info';
      msgEl.innerHTML = `正在检查第 ${last + 1} 个条件 <code>${branches[last].cond}</code> → ${branches[last].test(score) ? '<b>True！命中</b>' : 'False，继续往下看…'}`;
    }
  };

  const stopAnim = () => { if (animTimer) { clearInterval(animTimer); animTimer = null; } };
  const setScore = v => { stopAnim(); slider.value = v; render(v); };
  slider.addEventListener('input', () => { stopAnim(); render(+slider.value); });
  $('#scPresets95').addEventListener('click', () => setScore(95));
  $('#scPresets80').addEventListener('click', () => setScore(80));
  $('#scPresets60').addEventListener('click', () => setScore(60));
  $('#scPresets45').addEventListener('click', () => setScore(45));
  $('#scAnim').addEventListener('click', () => {
    stopAnim();
    const s = +slider.value;
    let step = 1;
    render(s, step);
    animTimer = setInterval(() => {
      step++;
      render(s, step);
      if (step >= 6) stopAnim();
    }, 600);
  });
  render(85);
})();

PyRunner($('#r4'), {
  title: 'grade_demo.py',
  code: `
# 试试把 aqi 改成 222、62、22、-2 运行看看（讲义 2.2.3 示例）
aqi = 62
if aqi > 100:
    print("空气污染，宜减少户外活动")
elif aqi > 50:
    print("空气质量良，宜户外活动")
elif aqi > 0:
    print("空气质量优，宜户外活动")
else:
    print("输入无效：AQI 应该大于 0")
`,
});

/* ================= §5 条件表达式 ================= */
(() => {
  const inp = $('#terN'), st = $('#terStage');
  const step = (apply) => {
    const n = parseInt(inp.value, 10);
    if (isNaN(n)) { st.innerHTML = '<span class="hl-bad">请输入一个整数。</span>'; return; }
    const isOdd = Math.abs(n % 2) === 1;
    const next = isOdd ? n * 3 + 1 : Math.floor(n / 2);
    st.innerHTML = `<div class="fadein" style="font-family:var(--mono);font-size:15px">
      <code>value = n * 3 + 1 if n % 2 == 1 else n // 2</code><br>
      当前 <b>n = ${n}</b>（${isOdd ? '<span class="hl-bad">奇数</span>，走左边 <code>n * 3 + 1</code>' : '<span class="hl-ok">偶数</span>，走右边 <code>n // 2</code>'}）→ 结果 = <b style="color:var(--accent);font-size:19px">${next}</b>
    </div>`;
    if (apply) inp.value = next;
  };
  $('#terGo').addEventListener('click', () => step(true));
  $('#terReset').addEventListener('click', () => { inp.value = 21; step(false); });
  inp.addEventListener('input', () => step(false));
  step(false);
})();

PyRunner($('#r5'), {
  title: 'ternary.py',
  code: `
n = 21
n = n * 3 + 1 if n % 2 == 1 else n // 2
print("变换后：", n)

score = 73
status = "及格" if score >= 60 else "不及格"
print(f"{score} 分 → {status}")
`,
});

/* ================= §6 三大常见坑 ================= */
(() => {
  const sl = $('#bugScore'), vl = $('#bugScoreV'), wrap = $('#bugCompare');
  const upd = () => {
    const s = +sl.value;
    vl.textContent = s;
    const wrong = s >= 60 ? '及格' : (s >= 90 ? '优秀' : '不及格');
    const right = s >= 90 ? '优秀' : (s >= 60 ? '及格' : '不及格');
    const mismatch = wrong !== right;
    wrap.innerHTML = `
      <div class="col" style="border:2px solid var(--false);border-radius:12px;padding:12px;background:#fff8f8">
        <b>❌ 错误顺序（宽松条件放前面）</b>
        <pre class="code" style="margin:8px 0">${pyHighlight('if score >= 60:\n    level = "及格"\nelif score >= 90:\n    level = "优秀"\nelse:\n    level = "不及格"').trim()}</pre>
        <div>score = ${s} → 结果：<b class="${mismatch ? 'hl-bad' : ''}">${wrong}</b>${mismatch ? '（90 分以上永远走不到第二个 elif！）' : ''}</div>
      </div>
      <div class="col" style="border:2px solid var(--true);border-radius:12px;padding:12px;background:#f4fcf5">
        <b>✅ 正确顺序（严格条件放前面）</b>
        <pre class="code" style="margin:8px 0">${pyHighlight('if score >= 90:\n    level = "优秀"\nelif score >= 60:\n    level = "及格"\nelse:\n    level = "不及格"').trim()}</pre>
        <div>score = ${s} → 结果：<b class="hl-ok">${right}</b></div>
      </div>`;
  };
  sl.addEventListener('input', upd);
  upd();
})();

PyRunner($('#r6'), {
  title: 'pitfalls.py',
  code: `
# 缩进决定了“哪几行受 if 控制”
price = 50
if price >= 100:
    print("满 100 减 20！")
    price -= 20
print("实付金额：", price)   # 这行顶格写，所以无论是否满 100 都会打印
`,
});

/* ================= 练习 ================= */
Quiz.mcqList($('#e1Box'), [
  { q: '<code>bool("False")</code> 的结果是？', options: ['False', 'True', '报错', 'None'], answer: 1, explain: '"False" 是长度为 5 的非空字符串，非空字符串一律为 True！' },
  { q: '<code>not True or False</code> 的结果是？', options: ['True', 'False', '报错', 'None'], answer: 1, explain: 'not 优先级高于 or，等价于 (not True) or False → False or False → False。' },
  { q: '<code>x = 15</code> 时，<code>10 &lt; x &lt; 20</code> 的结果是？', options: ['True', 'False', '语法错误', '15'], answer: 0, explain: 'Python 支持链式比较，等价于 10 < x and x < 20。' },
  { q: '<code>x = 0</code> 时，<code>x != 0 and 10 / x &gt; 1</code> 的结果是？', options: ['True', 'False', 'ZeroDivisionError 报错', 'None'], answer: 1, explain: '短路求值：左边 x != 0 为 False，右边的 10 / x 根本不会执行。' },
  { q: '下面哪一个表达式在 <code>score</code> 为 85 时结果是 <code>True</code>？', options: ['score &gt;= 90', 'score == 85 and score &lt; 80', 'score &gt;= 80 and score &lt; 90', 'not (score &gt;= 60)'], answer: 2, explain: '85 同时满足 >= 80 且 < 90。' },
], 'L3E1');

Quiz.sort($('#e2Box'), {
  zones: [
    { id: 'leap', label: '✅ 闰年（2月有29天）', cls: 'c' },
    { id: 'common', label: '⬜ 平年（2月有28天）', cls: 'a' },
  ],
  items: [
    { text: '2000 年', zone: 'leap' },
    { text: '1900 年', zone: 'common' },
    { text: '2024 年', zone: 'leap' },
    { text: '2025 年', zone: 'common' },
    { text: '2100 年', zone: 'common' },
    { text: '2400 年', zone: 'leap' },
    { text: '1996 年', zone: 'leap' },
    { text: '2023 年', zone: 'common' },
  ],
  prog: 'L3E2',
});

Quiz.parsons($('#e3Box'), {
  lines: [
    'aqi = 75',
    'if aqi > 100:',
    '    print("空气污染")',
    'elif aqi > 50:',
    '    print("空气质量良")',
    'elif aqi > 0:',
    '    print("空气质量优")',
    'else:',
    '    print("数据无效")',
  ],
  explain: ' 条件从大到小排列，最后用 else 兜底 ≤ 0 的无效输入。',
  prog: 'L3E3',
});

PyRunner($('#e4Run'), {
  title: 'grade.py',
  code: `
score = 85
# 用 if / elif / else 给 grade 赋值（"A" / "B" / "C" / "D" / "F"）

print(f"分数 {score} → 等级 {grade}")
`,
  solution: `
score = 85
if score >= 90:
    grade = "A"
elif score >= 80:
    grade = "B"
elif score >= 70:
    grade = "C"
elif score >= 60:
    grade = "D"
else:
    grade = "F"
print(f"分数 {score} → 等级 {grade}")
`,
  pytest: `
assert 'grade' in globals(), '没有找到变量 grade'
assert grade == 'B', f'当 score=85 时 grade 应为 "B"，你的结果是 {grade!r}'
`,
  check: ({ stdout }) => stdout.includes('B') ? true : '别忘了打印出等级结果哦！',
  prog: 'L3E4',
});

PyRunner($('#e5Run'), {
  title: 'leap_year.py',
  code: `
year = 1900
# 1) 计算布尔变量 is_leap
# 2) 用 if / else 打印 "{year}年是闰年" 或 "{year}年是平年"

`,
  solution: `
year = 1900
is_leap = (year % 4 == 0 and year % 100 != 0) or (year % 400 == 0)
if is_leap:
    print(f"{year}年是闰年")
else:
    print(f"{year}年是平年")
`,
  pytest: `
assert 'is_leap' in globals(), '没有找到变量 is_leap'
assert type(is_leap) is bool, f'is_leap 应为布尔值 True/False，现在是 {type(is_leap).__name__}'
assert is_leap is False, '1900 是整百年但不能被 400 整除，不是闰年！请检查 and / or 条件。'
`,
  check: ({ stdout }) => stdout.includes('1900年是平年') ? true : '请打印：1900年是平年',
  prog: 'L3E5',
});

Quiz.tf($('#e6Box'), [
  { s: '在 <code>if</code> 语句的条件里，判断是否相等应该写 <code>==</code>，而不是 <code>=</code>。', a: true, why: '= 是赋值，== 才是比较相等。' },
  { s: '在一个 <code>if / elif / else</code> 结构中，如果多个条件同时为真，对应的分支都会被执行。', a: false, why: '只会执行第一个条件为真的分支，其余全跳过。' },
  { s: '<code>if</code> 语句后面可以没有 <code>else</code>，只写单路分支。', a: true, why: 'else 和 elif 都是可选的。' },
  { s: '<code>if score >= 60:</code> 写在 <code>elif score >= 90:</code> 前面时，95 分会被正确归到 90 分那一档。', a: false, why: '95 满足 >= 60，会被第一个分支提前截走。' },
], 'L3E6');
