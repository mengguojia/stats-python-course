// Python Lesson 4 · 循环与基础防错

/* ================= §1 range 数轴可视化 ================= */
(() => {
  const sStart = $('#rgStart'), sStop = $('#rgStop'), sStep = $('#rgStep');
  const svg = $('#rgSvg'), msg = $('#rgMsg');

  const draw = () => {
    const start = +sStart.value, stop = +sStop.value;
    let step = +sStep.value;
    if (step === 0) { step = 1; sStep.value = 1; }
    $('#rgStartV').textContent = start;
    $('#rgStopV').textContent = stop;
    $('#rgStepV').textContent = step;

    const vals = [];
    if (step > 0) { for (let v = start; v < stop; v += step) vals.push(v); }
    else { for (let v = start; v > stop; v += step) vals.push(v); }

    svg.innerHTML = '';
    const defs = el('defs', {}, svg);
    const mk = el('marker', { id: 'rgArr', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' }, defs);
    el('path', { d: 'M0,0 L10,5 L0,10 z', fill: '#3b5bdb' }, mk);

    const lo = -4, hi = 12, padL = 36, padR = 36, w = 720, yAxis = 105;
    const sx = v => padL + (v - lo) / (hi - lo) * (w - padL - padR);

    // Axis line
    el('line', { x1: padL - 12, y1: yAxis, x2: w - padR + 12, y2: yAxis, stroke: '#9aa0aa', 'stroke-width': 2 }, svg);
    for (let t = lo; t <= hi; t++) {
      const x = sx(t);
      el('line', { x1: x, y1: yAxis - 5, x2: x, y2: yAxis + 5, stroke: '#9aa0aa', 'stroke-width': 1.5 }, svg);
      el('text', { x, y: yAxis + 22, 'text-anchor': 'middle', 'font-family': 'var(--mono)', 'font-size': 12, fill: 'var(--muted)' }, svg).textContent = t;
    }

    // Stop marker (hollow circle)
    el('circle', { cx: sx(stop), cy: yAxis, r: 9, fill: '#fff', stroke: 'var(--false)', 'stroke-width': 2.5, 'stroke-dasharray': '3,2' }, svg);
    el('text', { x: sx(stop), y: yAxis + 40, 'text-anchor': 'middle', 'font-size': 11, fill: 'var(--false)', 'font-weight': 700 }, svg).textContent = `stop=${stop}(不含)`;

    // Jump arcs
    for (let i = 0; i < vals.length - 1; i++) {
      const x1 = sx(vals[i]), x2 = sx(vals[i + 1]), mx = (x1 + x2) / 2;
      const arcH = Math.min(54, 24 + Math.abs(x2 - x1) * 0.22);
      el('path', { d: `M${x1},${yAxis - 10} Q${mx},${yAxis - 10 - arcH} ${x2},${yAxis - 10}`, fill: 'none', stroke: '#3b5bdb', 'stroke-width': 2, 'marker-end': 'url(#rgArr)' }, svg);
    }

    // Hit points
    vals.forEach((v, i) => {
      const x = sx(v);
      const g = el('g', { class: 'pop' }, svg);
      el('circle', { cx: x, cy: yAxis, r: 10, fill: i === 0 ? 'var(--true)' : 'var(--accent)', stroke: '#fff', 'stroke-width': 2 }, g);
      el('text', { x, y: yAxis + 4, 'text-anchor': 'middle', 'font-family': 'var(--mono)', 'font-size': 11, 'font-weight': 700, fill: '#fff' }, g).textContent = v;
    });
    if (vals.length) {
      el('text', { x: sx(start), y: 24, 'text-anchor': 'middle', 'font-size': 12, fill: 'var(--true)', 'font-weight': 700 }, svg).textContent = `start=${start}`;
    }

    msg.className = vals.length ? 'msg info' : 'msg warn';
    msg.innerHTML = `<code>list(range(${start}, ${stop}, ${step}))</code> → <b>[${vals.join(', ')}]</b>（共 <b>${vals.length}</b> 个数${vals.length === 0 ? '——方向和 step 相反，一步也迈不出去！' : ''}）`;
  };
  [sStart, sStop, sStep].forEach(s => s.addEventListener('input', draw));
  draw();
})();

PyRunner($('#r1'), {
  title: 'for_range.py',
  code: `
print("range(5)        ->", list(range(5)))
print("range(1, 6)     ->", list(range(1, 6)))
print("range(1, 10, 2) ->", list(range(1, 10, 2)))
print("range(5, 0, -1) ->", list(range(5, 0, -1)))

for ch in "Python":
    print(ch, end=" ")
print()
`,
});

/* ================= §2 循环执行轨迹 ================= */
(() => {
  const progs = {
    sum: {
      lines: ['total = 0', 'for i in range(1, 6):', '    total += i', 'print("总和 =", total)'],
      steps: [
        { line: 0, vars: { i: '—', total: 0 }, note: '初始化累加器 total = 0', row: ['初始化', '—', '0', '准备就绪'] },
        { line: 1, vars: { i: 1, total: 0 }, note: '第 1 轮：从 range(1, 6) 取出 i = 1' },
        { line: 2, vars: { i: 1, total: 1 }, note: '执行 total += 1 → total 变成 1', row: ['第 1 轮', '1', '1', '0 + 1 = 1'] },
        { line: 1, vars: { i: 2, total: 1 }, note: '第 2 轮：取出 i = 2' },
        { line: 2, vars: { i: 2, total: 3 }, note: '执行 total += 2 → total 变成 3', row: ['第 2 轮', '2', '3', '1 + 2 = 3'] },
        { line: 1, vars: { i: 3, total: 3 }, note: '第 3 轮：取出 i = 3' },
        { line: 2, vars: { i: 3, total: 6 }, note: '执行 total += 3 → total 变成 6', row: ['第 3 轮', '3', '6', '3 + 3 = 6'] },
        { line: 1, vars: { i: 4, total: 6 }, note: '第 4 轮：取出 i = 4' },
        { line: 2, vars: { i: 4, total: 10 }, note: '执行 total += 4 → total 变成 10', row: ['第 4 轮', '4', '10', '6 + 4 = 10'] },
        { line: 1, vars: { i: 5, total: 10 }, note: '第 5 轮：取出 i = 5（最后一个，不含 6）' },
        { line: 2, vars: { i: 5, total: 15 }, note: '执行 total += 5 → total 变成 15', row: ['第 5 轮', '5', '15', '10 + 5 = 15'] },
        { line: 3, vars: { i: 5, total: 15 }, note: '循环结束，打印：总和 = 15', row: ['结束', '5', '15', '输出 15'] },
      ],
    },
    even: {
      lines: ['total = 0', 'for i in range(1, 9):', '    if i % 2 == 0:', '        total += i', 'print("偶数和 =", total)'],
      steps: [
        { line: 0, vars: { i: '—', total: 0 }, note: '初始化 total = 0', row: ['初始化', '—', '0', '准备就绪'] },
        { line: 2, vars: { i: 1, total: 0 }, note: 'i = 1：1 % 2 == 0 为 False，跳过', row: ['第 1 轮', '1', '0', '奇数，跳过'] },
        { line: 3, vars: { i: 2, total: 2 }, note: 'i = 2：偶数！total += 2 → 2', row: ['第 2 轮', '2', '2', '0 + 2 = 2'] },
        { line: 2, vars: { i: 3, total: 2 }, note: 'i = 3：奇数，跳过', row: ['第 3 轮', '3', '2', '奇数，跳过'] },
        { line: 3, vars: { i: 4, total: 6 }, note: 'i = 4：偶数！total += 4 → 6', row: ['第 4 轮', '4', '6', '2 + 4 = 6'] },
        { line: 2, vars: { i: 5, total: 6 }, note: 'i = 5：奇数，跳过', row: ['第 5 轮', '5', '6', '奇数，跳过'] },
        { line: 3, vars: { i: 6, total: 12 }, note: 'i = 6：偶数！total += 6 → 12', row: ['第 6 轮', '6', '12', '6 + 6 = 12'] },
        { line: 2, vars: { i: 7, total: 12 }, note: 'i = 7：奇数，跳过', row: ['第 7 轮', '7', '12', '奇数，跳过'] },
        { line: 3, vars: { i: 8, total: 20 }, note: 'i = 8：偶数！total += 8 → 20', row: ['第 8 轮', '8', '20', '12 + 8 = 20'] },
        { line: 4, vars: { i: 8, total: 20 }, note: '循环结束，打印：偶数和 = 20', row: ['结束', '8', '20', '输出 20'] },
      ],
    },
  };
  const sel = $('#trSel'), codeEl = $('#trCode'), msgEl = $('#trMsg'), tblEl = $('#trTable');
  let k = 0, timer = null;
  const stop = () => { if (timer) { clearInterval(timer); timer = null; $('#trPlay').textContent = '自动播放'; } };
  const render = () => {
    const p = progs[sel.value], cur = p.steps[k];
    codeEl.innerHTML = p.lines.map((l, idx) => `<span style="display:block;${idx === cur.line ? 'background:#3d4458;' : 'opacity:.65'}">${pyHighlight(l).trimEnd()}</span>`).join('');
    msgEl.innerHTML = `步骤 ${k + 1}/${p.steps.length}：${cur.note}`;
    const rows = p.steps.slice(0, k + 1).filter(s => s.row).map(s => s.row);
    tblEl.innerHTML = table(null, {
      cls: 'dt', caption: '变量追踪表（每轮状态）',
      head: ['阶段', 'i', 'total', '发生了什么'], alignLeft: [0, 3],
      rows,
      cellClass: (r) => r === rows.length - 1 ? 'key' : '',
    });
  };
  $('#trNext').addEventListener('click', () => { stop(); const p = progs[sel.value]; if (k < p.steps.length - 1) { k++; render(); } });
  $('#trReset').addEventListener('click', () => { stop(); k = 0; render(); });
  $('#trPlay').addEventListener('click', () => {
    if (timer) { stop(); return; }
    const p = progs[sel.value];
    if (k >= p.steps.length - 1) k = 0;
    $('#trPlay').textContent = '暂停';
    timer = setInterval(() => {
      if (k < p.steps.length - 1) { k++; render(); }
      else stop();
    }, 650);
  });
  sel.addEventListener('change', () => { stop(); k = 0; render(); });
  render();
})();

PyRunner($('#r2'), {
  title: 'sum_loop.py',
  code: `
# 累加 1 到 10（讲义 2.3.2 示例）
total = 0
for idx in range(1, 11):
    total += idx
print("1 + 2 + ... + 10 =", total)
`,
});

/* ================= §3 while 与 Collatz ================= */
(() => {
  const inp = $('#colN'), st = $('#colStage');
  const run = (val) => {
    const n0 = parseInt(val !== undefined ? val : inp.value, 10);
    if (val !== undefined) inp.value = val;
    if (isNaN(n0) || n0 < 1 || n0 > 10000) {
      st.innerHTML = '<div class="msg bad">请输入 1 到 10000 之间的正整数。</div>';
      return;
    }
    const seq = [n0];
    let x = n0;
    while (x !== 1 && seq.length < 200) {
      x = x % 2 === 0 ? x / 2 : x * 3 + 1;
      seq.push(x);
    }
    const chips = seq.map((v, i) => `<span class="chip${i === seq.length - 1 ? ' ok' : ''}" style="font-family:var(--mono);padding:3px 9px;cursor:default">${v}</span>`).join('<span class="muted"> → </span>');
    st.innerHTML = `<div class="fadein">
      <div style="margin-bottom:8px">从 <b>${n0}</b> 出发，<code>while x != 1:</code> 一共迭代了 <b style="color:var(--accent)">${seq.length - 1}</b> 步到达 1（最高冲到 <b>${Math.max(...seq)}</b>）：</div>
      <div style="display:flex;flex-wrap:wrap;gap:4px;align-items:center">${chips}</div>
    </div>`;
  };
  $('#colRun').addEventListener('click', () => run());
  $('#colEx6').addEventListener('click', () => run(6));
  $('#colEx12').addEventListener('click', () => run(12));
  $('#colEx27').addEventListener('click', () => run(27));
  run(7);
})();

PyRunner($('#r3'), {
  title: 'while_demo.py',
  code: `
# 用 while 算“本金翻倍需要几年”（年利率 5%）
money = 10000
years = 0
while money < 20000:
    money *= 1.05
    years += 1
print(f"需要 {years} 年，届时本息约 {money:.2f} 元")
`,
});

/* ================= §4 break 与 continue ================= */
(() => {
  const data = [10, -3, 20, 0, 30];
  const svg = $('#bcSvg'), msg = $('#bcMsg');
  let mode = 1;
  const draw = () => {
    ['bcMode1', 'bcMode2', 'bcMode3'].forEach((id, idx) => $('#' + id).classList.toggle('sel', mode === idx + 1));
    svg.innerHTML = '';
    let total = 0, stopped = false;
    const states = data.map(v => {
      if (stopped) return { v, st: 'unreached', lbl: '未执行' };
      if (mode === 1) {
        if (v === 0) { stopped = true; return { v, st: 'break', lbl: 'break 退出' }; }
        if (v < 0) return { v, st: 'skip', lbl: 'continue 跳过' };
        total += v; return { v, st: 'add', lbl: `累加 → ${total}` };
      } else if (mode === 2) {
        if (v < 0) { stopped = true; return { v, st: 'break', lbl: 'break 退出' }; }
        total += v; return { v, st: 'add', lbl: `累加 → ${total}` };
      } else {
        total += v; return { v, st: 'add', lbl: `累加 → ${total}` };
      }
    });
    const styleMap = {
      add: { fill: 'var(--true-soft)', stroke: 'var(--true)', tc: '#1b5e20' },
      skip: { fill: 'var(--gold-soft)', stroke: 'var(--gold)', tc: '#6b4500' },
      break: { fill: 'var(--false-soft)', stroke: 'var(--false)', tc: '#8a1c1c' },
      unreached: { fill: '#f1f3f5', stroke: '#ced4da', tc: '#868e96' },
    };
    states.forEach((s, i) => {
      const x = 24 + i * 130, st = styleMap[s.st];
      const g = el('g', { class: 'pop' }, svg);
      el('rect', { x, y: 26, width: 108, height: 64, rx: 12, fill: st.fill, stroke: st.stroke, 'stroke-width': 2 }, g);
      el('text', { x: x + 54, y: 55, 'text-anchor': 'middle', 'font-family': 'var(--mono)', 'font-size': 20, 'font-weight': 700, fill: st.tc }, g).textContent = s.v;
      el('text', { x: x + 54, y: 78, 'text-anchor': 'middle', 'font-size': 12, fill: st.tc }, g).textContent = s.lbl;
      if (i < states.length - 1) {
        const nextReached = states[i + 1].st !== 'unreached';
        el('line', { x1: x + 108, y1: 58, x2: x + 128, y2: 58, stroke: nextReached ? '#3b5bdb' : '#ced4da', 'stroke-width': 2, 'stroke-dasharray': nextReached ? '' : '3,3' }, svg);
      }
    });
    el('text', { x: 24, y: 126, 'font-size': 14, 'font-weight': 700, fill: 'var(--ink)' }, svg).textContent = `最终 total = ${total}`;
    const desc = [
      '跳过负数（-3），遇到 0 立刻 break，所以 30 根本没被看到，最终 total = 30。',
      '刚看到 -3 就直接 break 跳出整层循环，后面的 20、0、30 全都不再执行，最终 total = 10。',
      '没有任何 break / continue，五个元素依次全部加完，最终 total = 57。',
    ];
    msg.innerHTML = desc[mode - 1];
  };
  $('#bcMode1').addEventListener('click', () => { mode = 1; draw(); });
  $('#bcMode2').addEventListener('click', () => { mode = 2; draw(); });
  $('#bcMode3').addEventListener('click', () => { mode = 3; draw(); });
  draw();
})();

PyRunner($('#r4'), {
  title: 'break_continue.py',
  code: `
# 讲义 2.3.6 示例改编：只累加正数，遇到 0 提前退出
nums = [10, -3, 20, 0, 30]
total = 0
for x in nums:
    if x == 0:
        print("遇到 0，break 退出循环！")
        break
    if x < 0:
        print(f"跳过负数 {x}")
        continue
    total += x
print("正数之和 =", total)
`,
});

/* ================= §5 嵌套循环与乘法表 ================= */
(() => {
  const pairs = [];
  for (let i = 1; i <= 4; i++) for (let j = 1; j <= i; j++) pairs.push([i, j]);
  let k = 0;
  const grid = $('#nestGrid'), stat = $('#nestStat');
  const render = () => {
    const rows = [];
    for (let i = 1; i <= 4; i++) {
      const r = [`第 ${i} 行`];
      for (let j = 1; j <= 4; j++) {
        const idx = pairs.findIndex(([pi, pj]) => pi === i && pj === j);
        if (idx === -1 || idx >= k) r.push('');
        else r.push(`${j}×${i}=${j * i}`);
      }
      rows.push(r);
    }
    const last = k > 0 ? pairs[k - 1] : null;
    stat.textContent = last ? `当前：i=${last[0]}, j=${last[1]} → ${last[1]}*${last[0]}=${last[0] * last[1]}（已填 ${k}/${pairs.length} 格）` : '点击“下一步”开始填表';
    grid.innerHTML = table(null, {
      cls: 'dt', head: ['行 \\ 列', 'j=1', 'j=2', 'j=3', 'j=4'], alignLeft: [0],
      rows,
      cellClass: (r, c) => (last && r === last[0] - 1 && c === last[1]) ? 'key' : '',
    });
  };
  $('#nestNext').addEventListener('click', () => { if (k < pairs.length) { k++; render(); } });
  $('#nestAll').addEventListener('click', () => { k = pairs.length; render(); });
  $('#nestReset').addEventListener('click', () => { k = 0; render(); });
  render();
})();

PyRunner($('#r5'), {
  title: 'nested.py',
  code: `
# 打印 4×4 下三角乘法表（练习 E4 里请你扩展到 9×9！）
for i in range(1, 5):
    for j in range(1, i + 1):
        print(f"{j}*{i}={j*i:2d}", end="  ")
    print()
`,
});

/* ================= §6 try-except 模拟器 ================= */
(() => {
  const inputs = [
    { raw: '"25"', ok: true, out: '100 // 25 = 4', path: 'try 全部正常走完，except 不执行。' },
    { raw: '"abc"', ok: false, err: 'ValueError', out: '提示：请输入有效的整数！', path: 'int("abc") 抛出 ValueError → 跳转到 except ValueError 分支。' },
    { raw: '"3.14"', ok: false, err: 'ValueError', out: '提示：请输入有效的整数！', path: 'int("3.14") 无法直接转整数，抛出 ValueError → 被 except ValueError 接住。' },
    { raw: '"0"', ok: false, err: 'ZeroDivisionError', out: '提示：除数不能为 0！', path: 'int("0") 成功，但 100 // 0 抛出 ZeroDivisionError → 跳转到第二个 except。' },
  ];
  const bar = $('#tryBtns'), stage = $('#tryStage');
  const show = (i) => {
    const it = inputs[i];
    $$('button', bar).forEach((b, k) => b.classList.toggle('sel', k === i));
    stage.innerHTML = `<div class="fadein">
      <div style="font-family:var(--mono);margin-bottom:6px">模拟输入 <code>text = ${esc(it.raw)}</code> → ${it.ok ? '<span class="hl-ok">无异常 ✓</span>' : `<span class="hl-bad">触发 ${it.err}</span>`}</div>
      <div class="muted">${it.path}</div>
      <div class="msg ${it.ok ? 'ok' : 'warn'}" style="margin-bottom:0">程序输出：<code>${esc(it.out)}</code>（程序没有崩溃！）</div>
    </div>`;
  };
  inputs.forEach((it, i) => hel('button', { class: 'btn small', onclick: () => show(i) }, `输入 ${esc(it.raw)}`, bar));
  show(1);
})();

PyRunner($('#r6'), {
  title: 'try_demo.py',
  code: `
# 依次测试 4 个可能来自用户的输入，程序不会因为非法输入而崩溃
for text in ["25", "abc", "0", "10"]:
    try:
        n = int(text)
        print(f"100 // {n} = {100 // n}")
    except ValueError:
        print(f"输入 {text!r} 不是整数，已跳过")
    except ZeroDivisionError:
        print("不能除以 0，已跳过")
`,
});

/* ================= 练习 ================= */
Quiz.mcqList($('#e1Box'), [
  { q: '<code>list(range(2, 10, 3))</code> 的结果是？', options: ['[2, 5, 8]', '[2, 5, 8, 10]', '[2, 4, 6, 8]', '[3, 6, 9]'], answer: 0, explain: '从 2 开始每次加 3：2, 5, 8，下一个 11 超过 10 停止。' },
  { q: '<code>for i in range(4):</code> 一共循环几次？最后一次 <code>i</code> 是几？', options: ['4 次，i=4', '4 次，i=3', '3 次，i=3', '5 次，i=4'], answer: 1, explain: 'range(4) 产生 0, 1, 2, 3，共 4 个数，最后一个是 3。' },
  { q: '在循环里执行 <code>continue</code> 后会发生什么？', options: ['立刻结束整个循环', '跳过本轮剩下的代码，进入下一轮', '程序报错退出', '重新从头执行整个程序'], answer: 1, explain: 'break 才结束整个循环，continue 只跳过本轮。' },
  { q: '下面哪段代码会陷入<b>死循环</b>？', options: ['<code>i = 0; while i &lt; 3: i += 1</code>', '<code>i = 5; while i &gt; 0: i -= 2</code>', '<code>i = 1; while i &gt; 0: i += 1</code>', '<code>while False: print("hi")</code>'], answer: 2, explain: 'i 从 1 不断加 1，永远大于 0，条件永远为 True。' },
  { q: '执行 <code>int("hello")</code> 会触发哪种异常？', options: ['ZeroDivisionError', 'ValueError', 'NameError', 'IndentationError'], answer: 1, explain: '"hello" 不是合法整数字符串，触发 ValueError。' },
], 'L4E1');

PyRunner($('#e2Run'), {
  title: 'even_sum.py',
  code: `
# 用 for + range 计算 1 到 100（含 100）所有偶数的和，存入 total 并打印
total = 0

print("1~100 偶数和 =", total)
`,
  solution: `
total = 0
for i in range(2, 101, 2):
    total += i
print("1~100 偶数和 =", total)
`,
  pytest: `
assert 'total' in globals(), '没有找到变量 total'
assert total == 2550, f'1 到 100 的偶数和应为 2550（注意 range 右端点不含 100，要写到 101），你的结果是 {total}'
`,
  prog: 'L4E2',
});

PyRunner($('#e3Run'), {
  title: 'narcissistic.py',
  code: `
# 找出 100~999 之间所有水仙花数，存入列表 nums 并打印
# 提示：百位 a = n // 100，十位 b = (n // 10) % 10，个位 c = n % 10
nums = []

print("水仙花数：", nums)
`,
  solution: `
nums = []
for n in range(100, 1000):
    a = n // 100
    b = (n // 10) % 10
    c = n % 10
    if a ** 3 + b ** 3 + c ** 3 == n:
        nums.append(n)
print("水仙花数：", nums)
`,
  pytest: `
assert 'nums' in globals(), '没有找到列表 nums'
assert nums == [153, 370, 371, 407], f'水仙花数应为 [153, 370, 371, 407]，你的结果是 {nums}'
`,
  prog: 'L4E3',
});

PyRunner($('#e4Run'), {
  title: 'mul_table.py',
  code: `
# 打印下三角九九乘法表（9 行，第 i 行有 i 个式子，如 1*1= 1）

`,
  solution: `
for i in range(1, 10):
    for j in range(1, i + 1):
        print(f"{j}*{i}={j*i:2d}", end="  ")
    print()
`,
  check: ({ stdout }) => {
    const lines = stdout.trim().split('\n').filter(l => l.trim());
    if (lines.length !== 9) return `应该输出 9 行，目前输出了 ${lines.length} 行。`;
    const norm = s => s.replace(/[×x]/g, '*').replace(/\s*=\s*/g, '=');
    const full = norm(stdout);
    if (!full.includes('1*1=1')) return '第 1 行应包含 1*1=1。';
    if (!full.includes('3*4=12') && !full.includes('4*3=12')) return '第 4 行应包含 3*4=12。';
    if (!full.includes('9*9=81')) return '最后一行应包含 9*9=81。';
    return true;
  },
  prog: 'L4E4',
});

Quiz.parsons($('#e5Box'), {
  lines: [
    'while True:',
    '    try:',
    '        age = int(input("年龄："))',
    '        break',
    '    except ValueError:',
    '        print("请输入整数！")',
  ],
  explain: ' 转换成功就立刻 break 离开死循环；转换失败则跳到 except 提示后继续下一轮。',
  prog: 'L4E5',
});

Quiz.tf($('#e6Box'), [
  { s: '<code>range(1, 5)</code> 包含数字 5。', a: false, why: 'range 是左闭右开区间，不包含右端点 5。' },
  { s: '在两层嵌套循环中，内层循环的 <code>break</code> 只会跳出内层循环，外层循环继续执行。', a: true, why: 'break 只终止它所在的最内层循环。' },
  { s: '<code>while</code> 循环体可能一次都不执行（如果初始条件就是 <code>False</code>）。', a: true, why: 'while 先判断条件再决定要不要进循环体。' },
  { s: '写 <code>try-except</code> 时，应该把所有代码全塞进一个不写异常类型的 <code>except:</code> 里，这样程序就永远不会报错。', a: false, why: '空的 except 会掩盖真正的逻辑错误和拼写错误，应当只捕获具体预期的异常（如 ValueError）。' },
], 'L4E6');
