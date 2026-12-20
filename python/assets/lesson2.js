// Python Lesson 2 · 基本语法元素

/* ================= §1 ================= */
PyRunner($('#r1'), {
  title: 'hello.py',
  code: `
# 这是注释：井号后面的内容 Python 不执行
name = "小明"          # 把字符串 "小明" 贴上标签 name
print("你好，", name)
print("今年是", 2026, "年")
`,
});
Quiz.sort($('#idGame'), {
  zones: [{ id: 'ok', label: '✅ 合法的名字', cls: 'c' }, { id: 'bad', label: '❌ 不合法', cls: 'b' }],
  items: [
    { text: '<code>score</code>', zone: 'ok' }, { text: '<code>_total</code>', zone: 'ok' }, { text: '<code>student_2</code>', zone: 'ok' },
    { text: '<code>MaxValue</code>', zone: 'ok' }, { text: '<code>2nd_place</code>', zone: 'bad' }, { text: '<code>my-name</code>', zone: 'bad' },
    { text: '<code>class</code>', zone: 'bad' }, { text: '<code>first name</code>', zone: 'bad' }, { text: '<code>avg$</code>', zone: 'bad' }, { text: '<code>if_ok</code>', zone: 'ok' },
  ],
});

/* ================= §2 memory stepper ================= */
(() => {
  const lines = ['a = 1', 'b = a', 'a = "Python"', 'c = [1, 2]', 'd = c', 'd.append(3)'];
  // each step: names -> object key; objects: key -> {v, t}
  const states = [
    { names: {}, objs: {}, msg: '还没有执行任何代码。点击“执行下一行”。' },
    { names: { a: 'o1' }, objs: { o1: { v: '1', t: 'int' } }, msg: '<code>a = 1</code>：创建整数对象 1，把标签 a 贴上去。' },
    { names: { a: 'o1', b: 'o1' }, objs: { o1: { v: '1', t: 'int' } }, msg: '<code>b = a</code>：没有新对象！标签 b 贴到 a 所指的<b>同一个</b>对象上（a is b 为 True）。' },
    { names: { a: 'o2', b: 'o1' }, objs: { o1: { v: '1', t: 'int' }, o2: { v: '"Python"', t: 'str' } }, msg: '<code>a = "Python"</code>：创建字符串对象，把标签 a <b>撕下来</b>贴过去。b 仍然指向 1——改 a 不会影响 b。' },
    { names: { a: 'o2', b: 'o1', c: 'o3' }, objs: { o1: { v: '1', t: 'int' }, o2: { v: '"Python"', t: 'str' }, o3: { v: '[1, 2]', t: 'list' } }, msg: '<code>c = [1, 2]</code>：列表也是对象（第 7 课详细学）。' },
    { names: { a: 'o2', b: 'o1', c: 'o3', d: 'o3' }, objs: { o1: { v: '1', t: 'int' }, o2: { v: '"Python"', t: 'str' }, o3: { v: '[1, 2]', t: 'list' } }, msg: '<code>d = c</code>：d 和 c 贴在同一个列表上。' },
    { names: { a: 'o2', b: 'o1', c: 'o3', d: 'o3' }, objs: { o1: { v: '1', t: 'int' }, o2: { v: '"Python"', t: 'str' }, o3: { v: '[1, 2, 3]', t: 'list' } }, msg: '<code>d.append(3)</code>：列表是<b>无常（可变）</b>对象，通过 d 修改它，c 看到的也变了！整数、字符串是<b>有常（不可变）</b>对象，只能“换贴”不能“改值”。' },
  ];
  let k = 0;
  const svg = $('#memSvg');
  const drawCode = () => { $('#memCode').innerHTML = lines.map((l, i) => `<span style="${i === k - 1 ? 'background:#3d4458;display:block' : 'display:block;opacity:' + (i < k ? 1 : .45)}">${pyHighlight(l).trim()}</span>`).join(''); };
  const draw = () => {
    const s = states[k];
    svg.innerHTML = '';
    const defs = el('defs', {}, svg), mk = el('marker', { id: 'arr', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, defs);
    el('path', { d: 'M0,0 L10,5 L0,10 z', fill: '#3b5bdb' }, mk);
    el('text', { x: 50, y: 22, 'text-anchor': 'middle', fill: 'var(--muted)', 'font-size': 13 }, svg).textContent = '名字（量）';
    el('text', { x: 370, y: 22, 'text-anchor': 'middle', fill: 'var(--muted)', 'font-size': 13 }, svg).textContent = '对象（在内存里）';
    const objKeys = Object.keys(s.objs), oy = {};
    objKeys.forEach((key, i) => {
      const y = 60 + i * 70; oy[key] = y;
      const g = el('g', { class: 'pop' }, svg);
      el('rect', { x: 270, y: y - 24, width: 200, height: 48, rx: 12, fill: 'var(--gold-soft)', stroke: 'var(--gold)', 'stroke-width': 2 }, g);
      el('text', { x: 370, y: y + 2, 'text-anchor': 'middle', 'font-family': 'var(--mono)', 'font-size': 17, 'font-weight': 700 }, g).textContent = s.objs[key].v;
      el('text', { x: 370, y: y + 18, 'text-anchor': 'middle', 'font-size': 11, fill: 'var(--muted)' }, g).textContent = 'type: ' + s.objs[key].t;
    });
    Object.entries(s.names).forEach(([n, key], i) => {
      const y = 50 + i * 55;
      el('rect', { x: 20, y: y - 16, width: 60, height: 32, rx: 8, fill: 'var(--accent-soft)', stroke: 'var(--accent)', 'stroke-width': 2 }, svg);
      el('text', { x: 50, y: y + 6, 'text-anchor': 'middle', 'font-family': 'var(--mono)', 'font-size': 17, 'font-weight': 700 }, svg).textContent = n;
      const p = el('path', { d: `M80,${y} C170,${y} 180,${oy[key]} 268,${oy[key]}`, fill: 'none', stroke: '#3b5bdb', 'stroke-width': 2, 'marker-end': 'url(#arr)' }, svg);
      p.classList.add('fadein');
    });
    $('#memMsg').innerHTML = s.msg;
    drawCode();
  };
  $('#memNext').addEventListener('click', () => { if (k < lines.length) { k++; draw(); } });
  $('#memReset').addEventListener('click', () => { k = 0; draw(); });
  draw();
})();
PyRunner($('#r2'), {
  title: 'labels.py',
  code: `
a = 1
b = a
print(a is b, id(a), id(b))   # 同一个对象：id 相同
a = "Python"
print(a, b, type(a), type(b))
c = [1, 2]
d = c
d.append(3)
print(c)                      # c 也变了！
`,
});

/* ================= §3 operator playground ================= */
(() => {
  const isInt = s => /^-?\d+$/.test(s.trim());
  const pyRepr = (v, asFloat) => {
    if (!isFinite(v)) return '—';
    if (asFloat) { const s = String(v); return /[.e]/.test(s) ? s : s + '.0'; }
    return String(v);
  };
  const upd = () => {
    const sa = $('#opA').value, sb = $('#opB').value, a = parseFloat(sa), b = parseFloat(sb);
    if (isNaN(a) || isNaN(b)) { $('#opTable').innerHTML = '<div class="msg bad">请输入数字。</div>'; return; }
    const ints = isInt(sa) && isInt(sb);
    const rows = [
      ['+', '加法', a + b, !ints], ['-', '减法', a - b, !ints], ['*', '乘法', a * b, !ints],
      ['/', '除法（结果总是 float）', b === 0 ? NaN : a / b, true],
      ['//', '整除（向下取整）', b === 0 ? NaN : Math.floor(a / b), !ints],
      ['%', '取余（符号跟随除数）', b === 0 ? NaN : ((a % b) + b) % b, !ints],
      ['**', '乘方', Math.pow(a, b), !ints || b < 0],
    ];
    $('#opTable').innerHTML = table(null, {
      cls: 'dt', head: ['表达式', '含义', '结果', '类型'], alignLeft: [0, 1],
      rows: rows.map(([op, name, v, fl]) => [`${sa.trim()} ${op} ${sb.trim()}`, name, b === 0 && ['/', '//', '%'].includes(op) ? '<span class="hl-bad">ZeroDivisionError</span>' : pyRepr(+v.toPrecision(15), fl), fl ? 'float' : 'int']),
    });
  };
  $('#opA').addEventListener('input', upd); $('#opB').addEventListener('input', upd);
  upd();

  const examples = [
    { label: 'a + -b ** c（a,b,c = 1,2,3）', steps: ['1 + -2 ** 3', '1 + -(2 ** 3)', '1 + -8', '-7'], notes: ['代入 a=1, b=2, c=3', '** 优先级比负号还高：先算 2 ** 3', '2 ** 3 = 8，再取负', '最后做加法'] },
    { label: '2 + 3 * 4 ** 2 // 5', steps: ['2 + 3 * 4 ** 2 // 5', '2 + 3 * 16 // 5', '2 + 48 // 5', '2 + 9', '11'], notes: ['原式', '先乘方：4 ** 2 = 16', '* 和 // 同级，从左到右：3 * 16 = 48', '48 // 5 = 9（向下取整）', '最后加法'] },
    { label: '2 ** 3 ** 2', steps: ['2 ** 3 ** 2', '2 ** 9', '512'], notes: ['原式', '** 从右往左结合：先算 3 ** 2 = 9', '2 ** 9 = 512（不是 (2**3)**2 = 64）'] },
    { label: '(10 - 4) / 2 * 3', steps: ['(10 - 4) / 2 * 3', '6 / 2 * 3', '3.0 * 3', '9.0'], notes: ['原式', '括号最先', '/ 和 * 同级从左到右；/ 的结果是小数 3.0', 'float × int → float'] },
  ];
  const sel = $('#exSel');
  examples.forEach((e, i) => hel('option', { value: i }, esc(e.label), sel));
  let k = 0;
  const show = () => {
    const e = examples[+sel.value];
    $('#exStage').innerHTML = e.steps.slice(0, k + 1).map((s, i) => `<div class="fadein" style="${i === k ? 'color:var(--accent);font-weight:700' : 'color:var(--muted)'}">${i ? '= ' : '&nbsp; '}${esc(s)} <span style="font-family:var(--sans);font-size:13px;color:var(--muted);font-weight:400">　${e.notes[i]}</span></div>`).join('');
  };
  $('#exStep').addEventListener('click', () => { if (k < examples[+sel.value].steps.length - 1) k++; show(); });
  $('#exReset').addEventListener('click', () => { k = 0; show(); });
  sel.addEventListener('change', () => { k = 0; show(); });
  show();
})();
PyRunner($('#r3'), {
  title: 'numbers.py',
  code: `
print(7 / 2, 7 // 2, 7 % 2, 2 ** 10)
print(-7 // 2, -7 % 2)
print(0.1 + 0.2)
print(round(0.1 + 0.2, 2))
print(type(3), type(3.0), type(6 / 3))
x = 10
x += 5        # 等价于 x = x + 5
print(x)
print(2 ** 100)   # 整数可以任意大
`,
});

/* ================= §4 ================= */
PyRunner($('#r4'), {
  title: 'circle.py',
  code: `
import math

r = 3
area = math.pi * r ** 2
print("半径", r, "的圆面积 =", area)
print("保留两位：", round(area, 2))
print("√2 =", math.sqrt(2))
print("向上取整 ceil(2.1) =", math.ceil(2.1), "；向下取整 floor(2.9) =", math.floor(2.9))
`,
});

/* ================= §5 ================= */
PyRunner($('#r5'), {
  title: 'age.py',
  code: `
age_text = input("请输入你的年龄：")
print("你输入的是", repr(age_text), "，类型是", type(age_text))
age = int(age_text)          # 字符串 → 整数
print("明年你就", age + 1, "岁啦")
`,
});
(() => {
  const svg = $('#flowSvg');
  const box = (x, w, t, sub, fill, stroke) => {
    const g = el('g', { class: 'pop' }, svg);
    el('rect', { x, y: 30, width: w, height: 56, rx: 12, fill, stroke, 'stroke-width': 2 }, g);
    el('text', { x: x + w / 2, y: 55, 'text-anchor': 'middle', 'font-family': 'var(--mono)', 'font-size': 15, 'font-weight': 700 }, g).textContent = t;
    el('text', { x: x + w / 2, y: 75, 'text-anchor': 'middle', 'font-size': 12, fill: 'var(--muted)' }, g).textContent = sub;
    return g;
  };
  const arrow = (x1, x2, lab) => {
    el('line', { x1, y1: 58, x2: x2 - 6, y2: 58, stroke: 'var(--ink)', 'stroke-width': 2 }, svg);
    el('path', { d: `M${x2 - 8},52 L${x2},58 L${x2 - 8},64 z`, fill: 'var(--ink)' }, svg);
    el('text', { x: (x1 + x2) / 2, y: 46, 'text-anchor': 'middle', 'font-size': 12, fill: 'var(--accent)', 'font-family': 'var(--mono)' }, svg).textContent = lab;
  };
  box(10, 120, '键盘：18', '你敲的字', 'var(--paper)', 'var(--line)');
  arrow(130, 200, 'input()');
  box(200, 130, '"18"', 'str 字符串', 'var(--gold-soft)', 'var(--gold)');
  arrow(330, 400, 'int()');
  box(400, 110, '18', 'int 整数', 'var(--accent-soft)', 'var(--accent)');
  arrow(510, 580, '+ 1');
  box(580, 160, '19 → print', '输出又变回文字', 'var(--true-soft)', 'var(--true)');
})();
PyRunner($('#r6'), {
  title: 'print.py',
  code: `
print("2026", "12", "20")             # 默认用空格分隔
print("2026", "12", "20", sep="-")    # sep 指定分隔符
print("没有换行", end="")              # end 指定结尾（默认是换行）
print(" ← 接在后面")
bmi = 62 / 1.70 ** 2
print(f"BMI = {bmi:.1f}")
`,
});

/* ================= exercises ================= */
Quiz.mcqList($('#e1Box'), [
  { q: '<code>print(9 // 4, 9 % 4)</code> 输出？', options: ['2.25 1', '2 1', '2 0.25', '3 1'], answer: 1, explain: '9 = 4 × 2 + 1。' },
  { q: '<code>print(10 / 5)</code> 输出？', options: ['2', '2.0', '2.00', '报错'], answer: 1, explain: '/ 的结果总是 float。' },
  { q: '<code>x = 5; x *= 2 + 3; print(x)</code> 输出？', options: ['13', '25', '10', '15'], answer: 1, explain: '右边先算完：x = 5 * (2 + 3) = 25。' },
  { q: '<code>print("3" + "4")</code> 输出？', options: ['7', '34', '"34"', '报错'], answer: 1, explain: '两个字符串相加是拼接。' },
  { q: '<code>print(int(3.99))</code> 输出？', options: ['4', '3', '3.99', '报错'], answer: 1, explain: 'int() 直接截掉小数部分，不四舍五入。' },
], 'L2E1');

PyRunner($('#e2Run'), {
  title: 'bmi.py',
  code: `
weight = 62
height = 1.70
# 在下面计算 bmi，并打印 BMI = 21.5

`,
  solution: `
weight = 62
height = 1.70
bmi = weight / height ** 2
print(f"BMI = {bmi:.1f}")
`,
  pytest: `
assert 'bmi' in globals(), '没有找到变量 bmi'
assert abs(bmi - 62 / 1.70 ** 2) < 1e-6, f'bmi 的值不对：你算出的是 {bmi}'
`,
  check: ({ stdout }) => stdout.includes('BMI = 21.5') ? true : '打印格式应为：BMI = 21.5（注意等号两边的空格和 1 位小数）',
  prog: 'L2E2',
});

PyRunner($('#e3Run'), {
  title: 'swap.py',
  code: `
a = "苹果"
b = "香蕉"
# 用一行代码交换 a 和 b

print(a, b)
`,
  solution: `
a = "苹果"
b = "香蕉"
a, b = b, a
print(a, b)
`,
  pytest: `
assert a == "香蕉" and b == "苹果", f'交换后应为 a="香蕉", b="苹果"，现在 a={a!r}, b={b!r}'
`,
  prog: 'L2E3',
});

Quiz.parsons($('#e4Box'), {
  lines: ['c_text = input("摄氏温度：")', 'c = float(c_text)', 'f = c * 9 / 5 + 32', 'print(f"华氏温度为 {f:.1f}")'],
  explain: ' 输入 → 转换类型 → 计算 → 输出，几乎所有小程序都是这个套路。',
  prog: 'L2E4',
});

Quiz.mcqList($('#e5Box'), [
  { q: '<code>n = input()</code> 时用户输入 <code>5</code>，<code>n * 2</code> 的结果是？', options: ['10', '"55"', '报错', '5.0'], answer: 1, explain: 'n 是字符串 "5"，字符串乘 2 是重复两次。' },
  { q: '<code>int("3.5")</code> 的结果是？', options: ['3', '4', '3.5', 'ValueError 报错'], answer: 3, explain: 'int() 只认整数样子的字符串；应先 float("3.5")。' },
  { q: '<code>round(2.5)</code> 的结果是？', options: ['3', '2', '2.5', '报错'], answer: 1, explain: 'Python 采用“银行家舍入”：恰好一半时取偶数，round(2.5) = 2，round(3.5) = 4。算钱时要当心！' },
], 'L2E5');

PyRunner($('#e6Run'), {
  title: 'deposit.py',
  code: `
principal = 10000
rate = 0.0275
years = 3
# 计算复利本息和 total，并打印保留两位小数的结果

`,
  solution: `
principal = 10000
rate = 0.0275
years = 3
total = principal * (1 + rate) ** years
print("到期本息和：", round(total, 2), "元")
`,
  pytest: `
assert 'total' in globals(), '没有找到变量 total'
assert abs(total - 10000 * 1.0275 ** 3) < 0.01, f'total 不对：你的结果是 {total}，提示：复利是 (1 + rate) ** years'
`,
  check: ({ stdout }) => stdout.includes('10847.9') ? true : '请打印 round(total, 2) 的结果（应为 10847.9）',
  prog: 'L2E6',
});
