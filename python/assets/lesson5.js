// Python Lesson 5 · 函数与模块

/* ================= §1 函数机器动画 ================= */
(() => {
  const machines = {
    c2f: {
      sig: 'def c_to_f(c):',
      body: 'return c * 9 / 5 + 32',
      fields: [{ id: 'c', label: 'c', val: '25' }],
      run: ([c]) => { const x = parseFloat(c); return { inTxt: `c = ${x}`, work: `${x} * 9 / 5 + 32`, out: String(+(x * 9 / 5 + 32).toFixed(2)), isNone: false }; },
    },
    bmi: {
      sig: 'def calc_bmi(w, h):',
      body: 'return round(w / h**2, 1)',
      fields: [{ id: 'w', label: 'w', val: '62' }, { id: 'h', label: 'h', val: '1.70' }],
      run: ([w, h]) => { const W = parseFloat(w), H = parseFloat(h); const r = +(W / (H * H)).toFixed(1); return { inTxt: `w=${W}, h=${H}`, work: `${W} / ${H}²`, out: String(r), isNone: false }; },
    },
    leap: {
      sig: 'def is_leap(year):',
      body: 'return (year%4==0 and year%100!=0) or year%400==0',
      fields: [{ id: 'y', label: 'year', val: '2024' }],
      run: ([y]) => { const Y = parseInt(y, 10); const ok = (Y % 4 === 0 && Y % 100 !== 0) || Y % 400 === 0; return { inTxt: `year = ${Y}`, work: `整除规则检验`, out: ok ? 'True' : 'False', isNone: false }; },
    },
    noret: {
      sig: 'def say_hi(name):',
      body: 'print("你好,", name)  # 无 return',
      fields: [{ id: 'n', label: 'name', val: '"小明"' }],
      run: ([n]) => ({ inTxt: `name = ${n}`, work: `屏幕打印：你好, ${n.replace(/^["']|["']$/g, '')}`, out: 'None', isNone: true }),
    },
  };
  const sel = $('#fmSel'), inWrap = $('#fmInputs'), svg = $('#fmSvg'), msg = $('#fmMsg');
  let phase = 3, timer = null;

  const buildInputs = () => {
    const m = machines[sel.value];
    inWrap.innerHTML = '';
    m.fields.forEach(f => {
      const lab = hel('label', { class: 'ctl', style: 'margin-right:4px' }, `${f.label} = `, inWrap);
      hel('input', { class: 'txt', id: 'fm_' + f.id, value: f.val, style: 'width:76px' }, null, lab);
    });
  };

  const draw = () => {
    const m = machines[sel.value];
    const vals = m.fields.map(f => $('#fm_' + f.id).value);
    const res = m.run(vals);
    svg.innerHTML = '';
    const defs = el('defs', {}, svg);
    const mk = el('marker', { id: 'fmArr', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, defs);
    el('path', { d: 'M0,0 L10,5 L0,10 z', fill: '#3b5bdb' }, mk);

    // Input box
    const gIn = el('g', { class: phase === 1 ? 'pop' : '' }, svg);
    el('rect', { x: 14, y: 58, width: 140, height: 64, rx: 12, fill: phase >= 1 ? 'var(--accent-soft)' : '#fff', stroke: phase >= 1 ? 'var(--accent)' : '#ced4da', 'stroke-width': 2 }, gIn);
    el('text', { x: 84, y: 83, 'text-anchor': 'middle', 'font-size': 12, fill: 'var(--muted)' }, gIn).textContent = '输入（实参）';
    el('text', { x: 84, y: 106, 'text-anchor': 'middle', 'font-family': 'var(--mono)', 'font-size': 14, 'font-weight': 700 }, gIn).textContent = res.inTxt;

    // Arrow 1
    el('line', { x1: 154, y1: 90, x2: 204, y2: 90, stroke: phase >= 2 ? '#3b5bdb' : '#ced4da', 'stroke-width': 3, 'marker-end': 'url(#fmArr)' }, svg);

    // Machine body
    const gMid = el('g', { class: phase === 2 ? 'pop' : '' }, svg);
    el('rect', { x: 208, y: 24, width: 280, height: 132, rx: 18, fill: phase >= 2 ? 'var(--gold-soft)' : '#f8f9fa', stroke: phase >= 2 ? 'var(--gold)' : '#adb5bd', 'stroke-width': 2.5 }, gMid);
    el('text', { x: 348, y: 54, 'text-anchor': 'middle', 'font-family': 'var(--mono)', 'font-size': 14, 'font-weight': 700, fill: '#6b4500' }, gMid).textContent = m.sig;
    el('text', { x: 348, y: 86, 'text-anchor': 'middle', 'font-family': 'var(--mono)', 'font-size': 12, fill: 'var(--ink)' }, gMid).textContent = m.body;
    el('rect', { x: 230, y: 104, width: 236, height: 34, rx: 8, fill: '#fff', stroke: '#e6c766' }, gMid);
    el('text', { x: 348, y: 126, 'text-anchor': 'middle', 'font-family': 'var(--mono)', 'font-size': 13, 'font-weight': 700, fill: 'var(--accent)' }, gMid).textContent = phase >= 2 ? '加工：' + res.work : '等待原料…';

    // Arrow 2
    el('line', { x1: 488, y1: 90, x2: 538, y2: 90, stroke: phase >= 3 ? '#3b5bdb' : '#ced4da', 'stroke-width': 3, 'marker-end': 'url(#fmArr)' }, svg);

    // Output box
    const gOut = el('g', { class: phase === 3 ? 'pop' : '' }, svg);
    const outFill = phase < 3 ? '#fff' : res.isNone ? 'var(--false-soft)' : 'var(--true-soft)';
    const outStroke = phase < 3 ? '#ced4da' : res.isNone ? 'var(--false)' : 'var(--true)';
    el('rect', { x: 542, y: 58, width: 142, height: 64, rx: 12, fill: outFill, stroke: outStroke, 'stroke-width': 2.5 }, gOut);
    el('text', { x: 613, y: 83, 'text-anchor': 'middle', 'font-size': 12, fill: 'var(--muted)' }, gOut).textContent = '输出（返回值）';
    el('text', { x: 613, y: 107, 'text-anchor': 'middle', 'font-family': 'var(--mono)', 'font-size': 17, 'font-weight': 700, fill: res.isNone ? '#8a1c1c' : '#1b5e20' }, gOut).textContent = phase >= 3 ? res.out : '?';

    if (phase === 1) msg.innerHTML = `① 把实参 <code>${esc(res.inTxt)}</code> 送进函数入口…`;
    else if (phase === 2) msg.innerHTML = `② 机器内部执行：<code>${esc(res.work)}</code>…`;
    else msg.innerHTML = res.isNone
      ? `③ 函数里<b>没有 <code>return</code></b>，所以屏幕虽打印了问候语，但函数出口吐出的返回值是 <code>None</code>！`
      : `③ <code>return</code> 把结果 <b>${esc(res.out)}</b> 从出口递回给调用者！`;
  };

  const play = () => {
    if (timer) { clearInterval(timer); timer = null; }
    phase = 1; draw();
    timer = setInterval(() => {
      phase++; draw();
      if (phase >= 3) { clearInterval(timer); timer = null; }
    }, 550);
  };
  sel.addEventListener('change', () => { buildInputs(); phase = 3; draw(); });
  $('#fmGo').addEventListener('click', play);
  buildInputs();
  draw();
})();

PyRunner($('#r1'), {
  title: 'def_basic.py',
  code: `
def c_to_f(c):
    """把摄氏温度转为华氏温度"""
    return c * 9 / 5 + 32

print("0℃  =", c_to_f(0), "℉")
print("25℃ =", c_to_f(25), "℉")
print("100℃ =", c_to_f(100), "℉")
`,
});

/* ================= §2 print vs return ================= */
(() => {
  const st = $('#rpStage');
  const show = (mode) => {
    $('#rpBtn1').classList.toggle('sel', mode === 1);
    $('#rpBtn2').classList.toggle('sel', mode === 2);
    if (mode === 1) {
      st.innerHTML = `<div class="fadein">
        <pre class="code" style="margin:0 0 8px">${pyHighlight('def double(x):\n    return x * 2\n\ny = double(5) + 1   # double(5) 交回整数 10，再 + 1\nprint("y =", y)     # 输出：y = 11').trim()}</pre>
        <div class="msg ok" style="margin:0">✅ <code>double(5)</code> 的返回值是 <code>10</code>，可以赋给变量、参与后续加减乘除。</div>
      </div>`;
    } else {
      st.innerHTML = `<div class="fadein">
        <pre class="code" style="margin:0 0 8px">${pyHighlight('def bad_double(x):\n    print(x * 2)    # 只打印，没有 return！\n\ny = bad_double(5)   # 屏幕打印 10，但 y 收到的是 None\nprint("y =", y)     # 输出：y = None\n# y + 1 会直接报 TypeError: unsupported operand type(s) for +: NoneType and int').trim()}</pre>
        <div class="msg bad" style="margin:0">❌ <code>print</code> 只是把字印在屏幕上，函数出口吐出的是 <code>None</code>，不能拿去 <code>+ 1</code>！</div>
      </div>`;
    }
  };
  $('#rpBtn1').addEventListener('click', () => show(1));
  $('#rpBtn2').addEventListener('click', () => show(2));
  show(1);
})();

PyRunner($('#r2'), {
  title: 'return_vs_print.py',
  code: `
def min_and_max(nums):
    return min(nums), max(nums)   # 一次返回两个值（元组）

lo, hi = min_and_max([12, 4, 19, 7])
print(f"最小值 = {lo}，最大值 = {hi}，极差 = {hi - lo}")
`,
});

/* ================= §3 默认与关键字参数 ================= */
(() => {
  const calls = [
    { code: 'greet("小明")', name: '"小明"', greeting: '"你好"（默认）', out: '你好，小明！' },
    { code: 'greet("小明", "早上好")', name: '"小明"', greeting: '"早上好"（按位置）', out: '早上好，小明！' },
    { code: 'greet(greeting="嗨", name="小红")', name: '"小红"（关键字）', greeting: '"嗨"（关键字）', out: '嗨，小红！' },
  ];
  const bar = $('#pmBtns'), st = $('#pmStage');
  const show = (i) => {
    const c = calls[i];
    $$('button', bar).forEach((b, k) => b.classList.toggle('sel', k === i));
    st.innerHTML = `<div class="fadein">
      <div style="font-family:var(--mono);margin-bottom:8px">定义：<code>def greet(name, greeting="你好"):</code>　｜　调用：<b><code>${esc(c.code)}</code></b></div>
      <div class="row">
        <div class="col" style="background:var(--accent-soft);padding:8px 12px;border-radius:10px;font-family:var(--mono)">形参 name ← <b>${esc(c.name)}</b></div>
        <div class="col" style="background:var(--gold-soft);padding:8px 12px;border-radius:10px;font-family:var(--mono)">形参 greeting ← <b>${esc(c.greeting)}</b></div>
        <div class="col" style="background:var(--true-soft);padding:8px 12px;border-radius:10px;font-family:var(--mono)">输出：<b>${esc(c.out)}</b></div>
      </div>
    </div>`;
  };
  calls.forEach((c, i) => hel('button', { class: 'btn small', onclick: () => show(i) }, `<code>${esc(c.code)}</code>`, bar));
  show(0);
})();

PyRunner($('#r3'), {
  title: 'params.py',
  code: `
def power(x, n=2):
    return x ** n

print("默认平方：power(5) =", power(5))
print("指定立方：power(5, 3) =", power(5, 3))
print("关键字传参：power(n=4, x=2) =", power(n=4, x=2))
`,
});

/* ================= §4 局部与全局变量可视化 ================= */
(() => {
  const lines = [
    'n = 42',
    'def double(x):',
    '    n = x * 2',
    '    return n',
    'm = double(n)',
    'print("m =", m, "n =", n)',
  ];
  const steps = [
    { line: -1, g: {}, l: null, msg: '点击“执行下一行”，观察全局空间（客厅）与函数局部空间（临时厨房）的隔离。' },
    { line: 0, g: { n: '42' }, l: null, msg: '<code>n = 42</code>：在<b>全局空间</b>放进变量 <code>n = 42</code>。' },
    { line: 1, g: { n: '42', double: '<函数>' }, l: null, msg: '<code>def double(x):</code>：定义函数并放进全局空间，注意此时<b>不执行函数体</b>！' },
    { line: 4, g: { n: '42', double: '<函数>' }, l: { x: '42' }, msg: '调用 <code>double(n)</code>：新建临时<b>局部空间</b>，把实参 42 交给形参 <code>x</code>。' },
    { line: 2, g: { n: '42', double: '<函数>' }, l: { x: '42', n: '84' }, msg: '<code>n = x * 2</code>：在<b>局部空间</b>创建了新的局部变量 <code>n = 84</code>，<b>客厅里的全局 n 仍然是 42</b>！' },
    { line: 3, g: { n: '42', double: '<函数>' }, l: { x: '42', n: '84 (返回!)' }, msg: '<code>return n</code>：把局部的 84 递出去，准备拆除局部空间。' },
    { line: 4, g: { n: '42', double: '<函数>', m: '84' }, l: null, msg: '局部空间已销毁！全局的 <code>m</code> 接住返回值 84，全局的 <code>n</code> 毫发无损（仍是 42）。' },
    { line: 5, g: { n: '42', double: '<函数>', m: '84' }, l: null, msg: '打印结果：<code>m = 84 n = 42</code>。局部和全局同名变量互不干扰！' },
  ];
  let k = 0;
  const codeEl = $('#scCode'), svg = $('#scSvg'), msgEl = $('#scMsg');

  const draw = () => {
    const s = steps[k];
    codeEl.innerHTML = lines.map((l, idx) => `<span style="display:block;${idx === s.line ? 'background:#3d4458;' : 'opacity:.65'}">${pyHighlight(l).trimEnd()}</span>`).join('');
    msgEl.innerHTML = s.msg;
    svg.innerHTML = '';

    // Global room
    el('rect', { x: 10, y: 14, width: 205, height: 192, rx: 14, fill: 'var(--accent-soft)', stroke: 'var(--accent)', 'stroke-width': 2 }, svg);
    el('text', { x: 112, y: 38, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: '#23336e' }, svg).textContent = '全局空间（客厅）';
    Object.entries(s.g).forEach(([key, val], i) => {
      const y = 60 + i * 44;
      const g = el('g', { class: 'pop' }, svg);
      el('rect', { x: 26, y, width: 173, height: 34, rx: 8, fill: '#fff', stroke: 'var(--accent)' }, g);
      el('text', { x: 112, y: y + 22, 'text-anchor': 'middle', 'font-family': 'var(--mono)', 'font-size': 14, 'font-weight': 700 }, g).textContent = `${key} = ${val}`;
    });

    // Local room
    const active = s.l !== null;
    el('rect', { x: 242, y: 14, width: 208, height: 192, rx: 14, fill: active ? 'var(--gold-soft)' : '#f8f9fa', stroke: active ? 'var(--gold)' : '#ced4da', 'stroke-width': 2, 'stroke-dasharray': active ? '' : '5,4' }, svg);
    el('text', { x: 346, y: 38, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: active ? '#6b4500' : 'var(--muted)' }, svg).textContent = active ? 'double() 局部空间（厨房）' : '局部空间（尚未创建 / 已销毁）';
    if (active) {
      Object.entries(s.l).forEach(([key, val], i) => {
        const y = 60 + i * 44;
        const g = el('g', { class: 'pop' }, svg);
        el('rect', { x: 258, y, width: 176, height: 34, rx: 8, fill: '#fff', stroke: 'var(--gold)' }, g);
        el('text', { x: 346, y: y + 22, 'text-anchor': 'middle', 'font-family': 'var(--mono)', 'font-size': 14, 'font-weight': 700 }, g).textContent = `${key} = ${val}`;
      });
    }
  };
  $('#scNext').addEventListener('click', () => { if (k < steps.length - 1) { k++; draw(); } });
  $('#scReset').addEventListener('click', () => { k = 0; draw(); });
  draw();
})();

PyRunner($('#r4'), {
  title: 'scope.py',
  code: `
n = 42

def double(x):
    n = x * 2      # 这是局部变量 n，不会改外面的全局 n
    print("函数内部 n =", n)
    return n

m = double(n)
print("函数外部 m =", m, "，n 仍然是", n)
`,
});

/* ================= §5 掷骰子模拟 + 频数条形图 ================= */
(() => {
  const rng = RNG(2026);
  let counts = [0, 0, 0, 0, 0, 0], total = 0, lastFace = null;
  const svg = $('#diceSvg'), stat = $('#dStat');

  const draw = () => {
    const maxC = Math.max(6, ...counts, Math.ceil(total / 6 * 1.25));
    const P = Plot(svg, {
      w: 540, h: 240, x: [0.3, 6.7], y: [0, maxC],
      m: { l: 48, r: 18, t: 18, b: 36 },
      xticks: [1, 2, 3, 4, 5, 6], xlabel: '骰子点数（random.randint(1, 6)）', ylabel: '出现次数',
    });
    if (total > 0) {
      const exp = total / 6;
      P.seg(0.4, exp, 6.6, exp, { stroke: 'var(--false)', 'stroke-width': 2, 'stroke-dasharray': '5,4' });
      P.text(6.55, maxC * 0.95, `--- 理论期望 ${exp.toFixed(1)}`, { 'text-anchor': 'end', fill: 'var(--false)', 'font-size': 11, 'font-weight': 700 });
    }
    counts.forEach((c, i) => {
      const f = i + 1;
      const fill = lastFace === f ? 'var(--gold)' : 'var(--accent)';
      P.rect(f - 0.32, 0, f + 0.32, c, { fill, rx: 4, 'fill-opacity': 0.85 });
      if (c > 0) P.text(f, c, String(c), { 'text-anchor': 'middle', dy: -5, 'font-family': 'var(--mono)', 'font-weight': 700 });
    });
    const avg = total ? counts.reduce((s, c, i) => s + c * (i + 1), 0) / total : 0;
    stat.textContent = total ? `累计掷了 ${total} 次｜平均点数 = ${avg.toFixed(3)}（理论 3.500）` : '点左边按钮开始掷骰子！';
  };

  const roll = (n) => {
    for (let i = 0; i < n; i++) {
      const f = rng.int(1, 6);
      counts[f - 1]++;
      lastFace = f;
    }
    total += n;
    draw();
  };
  $('#dRoll1').addEventListener('click', () => roll(1));
  $('#dRoll60').addEventListener('click', () => roll(60));
  $('#dRoll600').addEventListener('click', () => roll(600));
  $('#dReset').addEventListener('click', () => { counts = [0, 0, 0, 0, 0, 0]; total = 0; lastFace = null; draw(); });
  roll(60);
})();

PyRunner($('#r5'), {
  title: 'modules_demo.py',
  code: `
import math
import random

random.seed(42)   # 固定随机种子，每次运行结果一致
rolls = [random.randint(1, 6) for _ in range(10)]
print("连掷 10 次骰子：", rolls)
print("平均点数：", sum(rolls) / len(rolls))
print("随机抽两位同学：", random.sample(["小明", "小红", "小刚", "小美"], 2))
print("圆周率 π ≈", round(math.pi, 4))
`,
});

/* ================= §6 函数拆分示例 ================= */
PyRunner($('#r6'), {
  title: 'refactor_demo.py',
  code: `
import math

def calc_mean(nums):
    return sum(nums) / len(nums)

def calc_std(nums):
    """样本标准差（分母 n - 1，与 SPSS 一致）"""
    m = calc_mean(nums)
    ss = sum((x - m) ** 2 for x in nums)
    return math.sqrt(ss / (len(nums) - 1))

scores = [78, 85, 92, 88, 74, 95]
print(f"均值   = {calc_mean(scores):.2f}")
print(f"标准差 = {calc_std(scores):.2f}")
`,
});

/* ================= 练习 ================= */
Quiz.mcqList($('#e1Box'), [
  { q: '一个函数里面没有写 <code>return</code> 语句，调用它后返回值是什么？', options: ['0', '""', 'None', '报错'], answer: 2, explain: '没有 return（或只写空的 return）的函数默认返回 None。' },
  { q: '下面哪个函数定义是<b>合法</b>的？', options: ['<code>def f(a=1, b):</code>', '<code>def f(a, b=1):</code>', '<code>def f(a=1, b, c=2):</code>', '<code>def f(a, b=1, c):</code>'], answer: 1, explain: '带默认值的参数必须排在普通参数后面。' },
  { q: '<code>random.randint(1, 6)</code> 可能返回的最大整数是？', options: ['5', '6', '7', '6.0'], answer: 1, explain: '注意区别！range(1, 6) 不含 6，但 random.randint(1, 6) 是闭区间，包含 1 和 6。' },
  { q: '函数执行到 <code>return</code> 语句后，函数体里排在它后面的代码会怎样？', options: ['继续执行完', '立刻终止函数，不再执行', '报错', '执行一半'], answer: 1, explain: '遇到第一条执行的 return，函数立刻结束并交回结果。' },
  { q: '在函数内部给未声明 <code>global</code> 的变量 <code>x = 10</code> 赋值，会影响函数外面同名的全局变量 <code>x</code> 吗？', options: ['会覆盖外面的 x', '不会，它只在函数局部空间有效', '会直接报错', '看 x 的类型而定'], answer: 1, explain: '函数内直接赋值会创建局部变量，不影响外部全局变量。' },
], 'L5E1');

PyRunner($('#e2Run'), {
  title: 'is_leap.py',
  code: `
# 编写函数 is_leap(year)，是闰年返回 True，否则返回 False
def is_leap(year):
    pass

for y in [2000, 1900, 2024, 2025]:
    print(y, "->", is_leap(y))
`,
  solution: `
def is_leap(year):
    return (year % 4 == 0 and year % 100 != 0) or (year % 400 == 0)

for y in [2000, 1900, 2024, 2025]:
    print(y, "->", is_leap(y))
`,
  pytest: `
assert 'is_leap' in globals() and callable(is_leap), '请定义函数 is_leap(year)'
for y, exp in [(2000, True), (1900, False), (2024, True), (2025, False), (2400, True), (2100, False)]:
    got = is_leap(y)
    assert got is exp, f'is_leap({y}) 应返回 {exp}，你的返回了 {got!r}'
`,
  prog: 'L5E2',
});

PyRunner($('#e3Run'), {
  title: 'stats_fn.py',
  code: `
# 编写函数 stats(nums)，返回三元组 (均值, 最大值, 最小值)
def stats(nums):
    pass

avg, hi, lo = stats([10, 20, 30, 40])
print(f"均值={avg}, 最大值={hi}, 最小值={lo}")
`,
  solution: `
def stats(nums):
    avg = sum(nums) / len(nums)
    return avg, max(nums), min(nums)

avg, hi, lo = stats([10, 20, 30, 40])
print(f"均值={avg}, 最大值={hi}, 最小值={lo}")
`,
  pytest: `
assert 'stats' in globals() and callable(stats), '请定义函数 stats(nums)'
for arr, (ea, ehi, elo) in [
    ([10, 20, 30, 40], (25.0, 40, 10)),
    ([-5, 0, 5], (0.0, 5, -5)),
    ([7.5], (7.5, 7.5, 7.5)),
    ([2, 9, 4, 1, 9], (5.0, 9, 1)),
]:
    res = stats(arr)
    assert isinstance(res, tuple) and len(res) == 3, f'stats({arr}) 应返回包含 3 个值的元组 (均值, 最大值, 最小值)'
    a, hi, lo = res
    assert abs(a - ea) < 1e-6 and hi == ehi and lo == elo, f'stats({arr}) 期望 {(ea, ehi, elo)}，得到 {res}'
`,
  prog: 'L5E3',
});

Quiz.mcqList($('#e4Box'), [
  { q: '<code>x = 10</code><br><code>def f(): x = 99</code><br><code>f(); print(x)</code> 输出？', options: ['99', '10', 'None', '报错'], answer: 1, explain: 'f() 里的 x = 99 是局部变量，不影响外面的全局 x = 10。' },
  { q: '<code>def add(a, b=10): return a + b</code><br><code>print(add(3), add(3, 4))</code> 输出？', options: ['13 7', '3 7', '13 14', '报错'], answer: 0, explain: 'add(3) 用默认 b=10 得 13；add(3, 4) 覆盖为 b=4 得 7。' },
  { q: '<code>def show(n): print(n * 2)</code><br><code>r = show(5); print(r)</code> 第二行输出？', options: ['10', '5', 'None', '报错'], answer: 2, explain: 'show 没有 return，所以 r 是 None。' },
], 'L5E4');

PyRunner($('#e5Run'), {
  title: 'roll_dice.py',
  code: `
import random

# 编写函数 roll_dice(n)：模拟掷 n 次六面骰子，返回平均点数
def roll_dice(n):
    pass

random.seed(42)
print("掷 1000 次的平均点数：", round(roll_dice(1000), 3))
`,
  solution: `
import random

def roll_dice(n):
    total = 0
    for _ in range(n):
        total += random.randint(1, 6)
    return total / n

random.seed(42)
print("掷 1000 次的平均点数：", round(roll_dice(1000), 3))
`,
  pytest: `
import random as _r
assert 'roll_dice' in globals() and callable(roll_dice), '请定义函数 roll_dice(n)'
_r.seed(123)
v1 = roll_dice(1)
assert 1 <= v1 <= 6, f'掷 1 次的平均点数应在 1~6 之间，你返回了 {v1}'
_r.seed(123)
v2 = roll_dice(10000)
assert abs(v2 - 3.5) < 0.1, f'掷 10000 次平均点数应接近 3.5，你返回了 {v2}'
`,
  prog: 'L5E5',
});
