// Python Lesson 6 · 字符串与文件

/* ================= shared helpers ================= */
// Python-style repr of a string
const pyRepr = s => {
  const q = s.includes("'") && !s.includes('"') ? '"' : "'";
  return q + s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/\t/g, '\\t').replace(new RegExp(q, 'g'), '\\' + q) + q;
};
// indices selected by Python slice s[a:b:c] on a sequence of length n (a/b === null means omitted)
const pySliceIdx = (n, a, b, c) => {
  need(c !== 0, 'slice step cannot be zero');
  const lo = c > 0 ? 0 : -1, hi = c > 0 ? n : n - 1;
  const fix = (v, def) => v === null ? def : v < 0 ? Math.max(v + n, lo) : Math.min(v, hi);
  const s = fix(a, c > 0 ? lo : hi), e = fix(b, c > 0 ? hi : lo);
  const out = [];
  for (let i = s; c > 0 ? i < e : i > e; i += c) out.push(i);
  return { idx: out, s, e };
};
const sliceExpr = (a, b, c) => `[${a === null ? '' : a}:${b === null ? '' : b}${c === 1 ? '' : ':' + c}]`;
// render characters as cells; spaces as ·, newlines as ↵
const cellsHtml = (str, clsFn = () => '') => [...str].map((ch, i) => {
  const cls = (ch === ' ' ? 'sp ' : ch === '\n' ? 'nl ' : '') + clsFn(i);
  return `<span class="${cls}">${ch === ' ' ? '·' : ch === '\n' ? '↵' : esc(ch)}</span>`;
}).join('');

const SCORES_TXT = '张三 85\n李四 92\n王五 78\n赵六 66\n钱七 95\n孙八 79\n';
Py.addFile('scores.txt', SCORES_TXT);

/* ================= §1 slice ruler ================= */
(() => {
  const DEF = 'Python程序设计';
  const inS = $('#slS'), A = $('#slA'), B = $('#slB'), C = $('#slC'), Ao = $('#slAo'), Bo = $('#slBo');
  const svg = $('#slSvg');
  let clicked = null;
  const setRanges = () => {
    const n = [...inS.value].length;
    [A, B].forEach(r => { r.min = -n; r.max = n; r.value = Math.max(-n, Math.min(n, +r.value)); });
  };
  const draw = () => {
    const chars = [...inS.value], n = chars.length;
    $('#slLen').innerHTML = `len(s) = <b>${n}</b>`;
    const a = Ao.checked ? null : +A.value, b = Bo.checked ? null : +B.value, c = +C.value;
    $('#slAv').textContent = a === null ? '（空）' : a; $('#slBv').textContent = b === null ? '（空）' : b; $('#slCv').textContent = c;
    A.disabled = Ao.checked; B.disabled = Bo.checked;
    svg.innerHTML = '';
    if (!n) { $('#slMsg').innerHTML = '字符串是空的，先输入点什么。'; return; }
    const cw = Math.min(52, 700 / n), x0 = (760 - n * cw) / 2, yb = 58, hb = 48;
    const res = c === 0 ? null : pySliceIdx(n, a, b, c);
    const order = new Map(); if (res) res.idx.forEach((i, k) => order.set(i, k + 1));
    el('text', { x: 8, y: 42, 'font-size': 12, fill: 'var(--accent)' }, svg).textContent = '正向';
    el('text', { x: 8, y: yb + hb + 26, 'font-size': 12, fill: 'var(--pink)' }, svg).textContent = '反向';
    chars.forEach((ch, i) => {
      const x = x0 + i * cw, on = order.has(i);
      const g = el('g', { style: 'cursor:pointer' }, svg);
      el('rect', { x: x + 2, y: yb, width: cw - 4, height: hb, rx: 8, fill: on ? 'var(--gold-soft)' : '#fff', stroke: on ? 'var(--gold)' : (clicked === i ? 'var(--accent)' : 'var(--line)'), 'stroke-width': on || clicked === i ? 2.5 : 1.5 }, g);
      el('text', { x: x + cw / 2, y: yb + 31, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, 'font-family': 'var(--mono)', fill: ch === ' ' ? '#b8b3a5' : 'var(--ink)' }, g).textContent = ch === ' ' ? '·' : ch;
      el('text', { x: x + cw / 2, y: 42, 'text-anchor': 'middle', 'font-size': 13, 'font-family': 'var(--mono)', fill: 'var(--accent)' }, g).textContent = i;
      el('text', { x: x + cw / 2, y: yb + hb + 26, 'text-anchor': 'middle', 'font-size': 13, 'font-family': 'var(--mono)', fill: 'var(--pink)' }, g).textContent = i - n;
      if (on) {
        el('circle', { cx: x + cw - 8, cy: yb + 4, r: 9, fill: 'var(--gold)', class: 'pop' }, g);
        el('text', { x: x + cw - 8, y: yb + 8, 'text-anchor': 'middle', 'font-size': 11, fill: '#fff', 'font-weight': 700 }, g).textContent = order.get(i);
      }
      g.addEventListener('click', () => { clicked = i; draw(); });
    });
    if (res) {
      // start / stop markers (positions after normalisation)
      const px = i => c > 0 ? x0 + i * cw : x0 + i * cw + cw / 2;
      const sx = px(res.s), ex = px(res.e), ym = yb + hb + 44;
      el('path', { d: `M${sx},${yb + hb + 32} l-6,10 h12 z`, fill: 'var(--true)' }, svg);
      el('text', { x: sx, y: ym + 12, 'text-anchor': 'middle', 'font-size': 12, fill: 'var(--true)' }, svg).textContent = 'start';
      el('line', { x1: ex, x2: ex, y1: yb - 8, y2: yb + hb + 40, stroke: 'var(--false)', 'stroke-width': 2, 'stroke-dasharray': '5 4' }, svg);
      el('text', { x: ex, y: ym + 26, 'text-anchor': 'middle', 'font-size': 12, fill: 'var(--false)' }, svg).textContent = 'stop（不含）';
      el('text', { x: 380, y: 16, 'text-anchor': 'middle', 'font-size': 13, fill: 'var(--muted)' }, svg).textContent = c > 0 ? '从 start 向右走，每次跨 step 格，碰到 stop 线就停' : 'step 为负：从 start 向左走，碰到 stop 线就停';
    }
    let h;
    if (c === 0) h = `<code>s${sliceExpr(a, b, c)}</code> → <span class="hl-bad">ValueError: slice step cannot be zero</span>（步长不能为 0）`;
    else {
      const out = res.idx.map(i => chars[i]).join('');
      h = `<code>s${sliceExpr(a, b, c)}</code> → <b style="font-family:var(--mono);font-size:18px">${esc(pyRepr(out))}</b>　（取到 ${res.idx.length} 个字符：下标 ${res.idx.length ? res.idx.join(', ') : '无'}）`;
      if (!res.idx.length) h += '<br>取不到任何字符，得到空串。切片不会报错。';
    }
    if (clicked !== null && clicked < n) h += `<br>你点了第 ${clicked} 号格子：<code>s[${clicked}]</code> 和 <code>s[${clicked - n}]</code> 都是 <code>${esc(pyRepr(chars[clicked]))}</code>。`;
    $('#slMsg').innerHTML = h;
  };
  const presets = [[0, 8, 1], [null, 6, 1], [6, null, 1], [-1, -3, 1], [-3, -1, 1], [-4, null, 1], [null, -1, 1], [-10, 2, 1], [null, null, 2], [null, null, -1]];
  presets.forEach(([a, b, c]) => hel('button', {
    class: 'btn small', onclick: () => {
      inS.value = DEF; setRanges();
      Ao.checked = a === null; Bo.checked = b === null;
      if (a !== null) A.value = a; if (b !== null) B.value = b; C.value = c; clicked = null; draw();
    },
  }, `<code>s${sliceExpr(a, b, c)}</code>`, $('#slPresets')));
  inS.addEventListener('input', () => { setRanges(); clicked = null; draw(); });
  [A, B, C, Ao, Bo].forEach(x => x.addEventListener('input', draw));
  setRanges(); A.value = 0; B.value = 6; draw();
})();
PyRunner($('#r1'), {
  title: 'slice.py',
  code: `
s = "Python程序设计"      # 注意引号要用英文半角
print(len(s))             # 10：中文、英文都算 1 个字符
print(s[0], s[9], s[-1], s[-10])
print(s[0:8])             # 含头不含尾：下标 0~7
print(s[:6], s[6:])       # 前六个 / 跳过前六个
print(s[-4:], s[:-1])     # 最后四个 / 去掉最后一个
print(repr(s[-1:-3]))     # 空串：stop 必须在 start 的“前进方向”上
print(s[::2], s[::-1])    # 隔一个取一个 / 反转
`,
});

/* ================= §2 find / count ================= */
(() => {
  const upd = () => {
    const y = $('#fdY').value, x = $('#fdX').value;
    const chars = [...y], mark = new Map();
    let first = -1, cnt = 0;
    if (x !== '') {
      const xc = [...x];
      for (let i = 0; i + xc.length <= chars.length;) {
        if (chars.slice(i, i + xc.length).join('') === x) { if (first < 0) first = i; cnt++; for (let k = 0; k < xc.length; k++) mark.set(i + k, first === i ? 'first' : 'more'); i += xc.length; } else i++;
      }
    } else { first = 0; cnt = chars.length + 1; }
    $('#fdCells').innerHTML = cellsHtml(y, i => '').replace(/<span class="([^"]*)">/g, (m, cls, off) => m);
    // colour the matched cells
    $$('#fdCells span').forEach((sp, i) => {
      if (mark.get(i) === 'first') sp.style.cssText = 'background:var(--gold-soft);border-color:var(--gold)';
      else if (mark.get(i) === 'more') sp.style.cssText = 'background:var(--true-soft);border-color:var(--true)';
    });
    const found = x === '' || first >= 0;
    table($('#fdTable'), {
      head: ['表达式', '结果', '说明'], alignLeft: [0, 2],
      rows: [
        ['x in y', found ? 'True' : 'False', found ? 'x 是 y 的子串' : 'y 里找不到 x'],
        ['y.find(x)', String(first), first >= 0 ? `第一次出现在下标 ${first}（橙色）` : '找不到时返回 -1，不报错'],
        ['y.index(x)', first >= 0 ? String(first) : '<span class="hl-bad">ValueError</span>', first >= 0 ? '和 find 一样' : '和 find 不同：找不到直接报错'],
        ['y.count(x)', String(cnt), '不重叠地数出现次数（绿色是后面的几次）'],
        ['len(y)', String(chars.length), '空格和标点也算字符'],
        ['x + "!" * 3', esc(pyRepr(x + '!!!')), '+ 拼接，* 重复'],
      ].map(r => [`<code>${r[0]}</code>`, `<code>${r[1]}</code>`, r[2]]),
    });
  };
  $('#fdY').addEventListener('input', upd); $('#fdX').addEventListener('input', upd);
  upd();
})();
PyRunner($('#r2'), {
  title: 'operators.py',
  code: `
s1 = "Python"
s2 = "程序设计"
s = s1 + s2               # 拼接
print(s, len(s))
print(s1 * 3)             # 重复
print("程序" in s, "Java" in s)
print(s.find("程序"), s.find("Java"))
# s[0] = "p"              # 去掉行首的 # 再运行：字符串不能原地修改
s = "p" + s[1:]           # 想“改”只能造一个新字符串，再把名字 s 贴过去
print(s)
`,
});

/* ================= §3 method pipeline ================= */
(() => {
  const inS = $('#plS');
  let stack;
  const isWs = ch => /\s/.test(ch);
  const pyStrip = (s, chars, side) => {
    const inSet = chars === null ? isWs : ch => chars.includes(ch);
    const a = [...s]; let i = 0, j = a.length;
    if (side !== 'r') while (i < j && inSet(a[i])) i++;
    if (side !== 'l') while (j > i && inSet(a[j - 1])) j--;
    return a.slice(i, j).join('');
  };
  const pySplit = (s, sep) => {
    if (sep === null) return s.split(/\s+/).filter(t => t !== '');
    return s.split(sep);
  };
  const pyReplace = (s, o, nw) => o === '' ? nw + [...s].join(nw) + nw : s.split(o).join(nw);
  const reset = () => { stack = [{ t: 'str', v: inS.value, expr: 's' }]; render(); };
  const push = (t, v, expr) => { stack.push({ t, v, expr }); render(); };
  const top = () => stack[stack.length - 1];
  const optArg = inp => inp.value === '' ? null : inp.value;
  const ops = [
    { t: 'str', label: '.strip(', args: 1, ph: '空=空白', run: (v, [c], e) => ['str', pyStrip(v, c, 'both'), `${e}.strip(${c === null ? '' : pyRepr(c)})`] },
    { t: 'str', label: '.lstrip(', args: 0, run: (v, _, e) => ['str', pyStrip(v, null, 'l'), `${e}.lstrip(`] },
    { t: 'str', label: '.rstrip(', args: 0, run: (v, _, e) => ['str', pyStrip(v, null, 'r'), `${e}.rstrip(`] },
    { t: 'str', label: '.split(', args: 1, ph: '空=空白', def: [','], run: (v, [sep], e) => sep === '' ? ['err', 'ValueError: empty separator'] : ['list', pySplit(v, sep), `${e}.split(${sep === null ? '' : pyRepr(sep)})`] },
    { t: 'str', label: '.replace(', args: 2, def: [' ', ''], need: true, run: (v, [o, n], e) => ['str', pyReplace(v, o ?? '', n ?? ''), `${e}.replace(${pyRepr(o ?? '')}, ${pyRepr(n ?? '')})`] },
    { t: 'str', label: '.upper(', args: 0, run: (v, _, e) => ['str', v.toUpperCase(), `${e}.upper(`] },
    { t: 'list', label: '[x.strip() for x in …', args: 0, run: (v, _, e) => ['list', v.map(x => pyStrip(x, null, 'both')), `[x.strip() for x in ${e}]`] },
    { t: 'list', label: '"…".join(', args: 1, def: ['|'], run: (v, [sep], e) => ['str', v.join(sep ?? ''), `${pyRepr(sep ?? '')}.join(${e})`] },
    { t: 'list', label: '[ i ] 取第 i 个', args: 1, def: ['0'], run: (v, [i], e) => {
      const k = parseInt(i ?? '0', 10); need(!isNaN(k), 'index must be an integer');
      const j = k < 0 ? k + v.length : k;
      return j < 0 || j >= v.length ? ['err', 'IndexError: list index out of range'] : ['str', v[j], `${e}[${k}]`];
    } },
    { t: 'list', label: 'len(…', args: 0, run: (v, _, e) => ['int', v.length, `len(${e})`] },
  ];
  const btns = [];
  ops.forEach(op => {
    const g = hel('span', { class: 'mbtn' }, `<span>${esc(op.label)}</span>`, $('#plBtns'));
    const ins = [];
    for (let k = 0; k < op.args; k++) {
      if (k) hel('span', {}, ',', g);
      ins.push(hel('input', { value: op.def ? op.def[k] : '', placeholder: op.ph || '' }, null, g));
    }
    hel('span', {}, op.label.startsWith('[x') ? ']' : op.label.startsWith('[ i') ? '' : ')', g);
    const b = hel('button', { class: 'btn small primary' }, '▶', g);
    b.addEventListener('click', () => {
      const cur = top();
      const r = op.run(cur.v, ins.map(optArg), cur.expr);
      if (r[0] === 'err') { $('#plStages').insertAdjacentHTML('beforeend', `<div class="msg bad">${esc(r[1])}</div>`); return; }
      // .lstrip( / .rstrip( / .upper( / len(…  : close the parenthesis
      const expr = /\($/.test(r[2]) ? r[2] + ')' : r[2];
      push(r[0], r[1], expr);
    });
    btns.push([op, b, g]);
  });
  const showVal = st => st.t === 'str' ? `<div class="cells">${cellsHtml(st.v) || '<span class="sp">空串</span>'}</div>`
    : st.t === 'list' ? `<div class="lst">[ ${st.v.map(x => `<span class="it">${esc(pyRepr(x))}</span>`).join(', ')} ]</div>`
      : `<b style="font-size:22px;font-family:var(--mono)">${st.v}</b>`;
  function render() {
    const T = { str: 'str 字符串', list: 'list 列表', int: 'int 整数' };
    $('#plStages').innerHTML = stack.map((st, k) => `<div class="stg ${k === stack.length - 1 ? 'fadein' : ''}"><span class="ex-code">${pyHighlight(st.expr).trim()}</span><span>→</span>${showVal(st)}<span class="muted" style="font-size:12px">${T[st.t]}</span></div>`).join('');
    const t = top().t;
    btns.forEach(([op, b, g]) => { b.disabled = op.t !== t; g.style.opacity = op.t === t ? 1 : .4; });
  }
  $('#plUndo').addEventListener('click', () => { if (stack.length > 1) { stack.pop(); render(); } });
  $('#plReset').addEventListener('click', reset);
  inS.addEventListener('input', reset);
  reset();
})();
PyRunner($('#r3'), {
  title: 'clean.py',
  code: `
line = "  张三, 85 ,女,  北京 \\n"     # 从文件里读出的一行，末尾有换行符
print(repr(line.strip()))             # 去掉两头的空格和 \\n
parts = line.strip().split(",")
print(parts)                          # 每一块两头还有空格
name = parts[0].strip()
score = int(parts[1].strip())         # int() 其实能容忍两头空格，但养成 strip 的习惯
print(name, score + 5)
print("2026-12-20".replace("-", "/"))
print(" | ".join(["姓名", "性别", "城市"]))
print("a b   c".split())              # 不给参数：按任意空白切
`,
});

/* ================= §4 f-string bench ================= */
// Round-half-even fixed-point formatting, matching Python's format(x, '.pf') for doubles.
function pyFixed(x, p) {
  const a = Math.abs(x);
  need(a < 1e21, 'pyFixed: number too large for this demo');
  const full = a.toFixed(Math.min(100, p + 60));
  const dot = full.indexOf('.');
  const keep = full.slice(0, p ? dot + 1 + p : dot), rest = full.slice(dot + 1 + p);
  let r = a.toFixed(p);
  if (/^50*$/.test(rest)) { const last = +keep.replace('.', '').slice(-1); if (last % 2 === 0) r = keep; }
  return (x < 0 || Object.is(x, -0) ? '-' : '') + r;
}
const groupDigits = (s, g) => { const [i, f] = s.split('.'); return i.replace(/\B(?=(\d{3})+(?!\d))/g, g) + (f !== undefined ? '.' + f : ''); };
// Mini implementation of Python's format spec mini-language for int / float / str.
// Returns {out, parts} or {err} (a Python-style error message) or {unsupported}.
function pyFormat(val, spec) {
  const m = spec.match(/^(?:(.)?([<>^=]))?([+\- ])?(0)?(\d+)?([,_])?(?:\.(\d+))?([a-zA-Z%]?)$/);
  if (!m) return { err: `ValueError: Invalid format specifier '${spec}' for object of type '${val.t}'` };
  let [, fill, align, sign, zero, width, group, prec, type] = m;
  const parts = [];
  if (fill) parts.push(['填充', `“${fill}”`]);
  if (align) parts.push(['对齐', { '<': '< 左对齐', '>': '> 右对齐', '^': '^ 居中', '=': '= 符号后填充' }[align]]);
  if (sign) parts.push(['符号', sign === '+' ? '+ 正数也显示 +' : sign === ' ' ? '空格：正数前留空' : '- 只给负数加 -']);
  if (zero) parts.push(['补零', '0']);
  if (width) parts.push(['宽度', width + ' 格']);
  if (group) parts.push(['分组', group === ',' ? ', 千分位' : '_ 千分位']);
  if (prec !== undefined) parts.push(['精度', '.' + prec + (type === 's' || (!type && val.t === 'str') ? ' 最多保留几个字符' : ' 位小数')]);
  if (type) parts.push(['类型', { f: 'f 定点小数', d: 'd 整数', '%': '% 百分数', s: 's 字符串' }[type] || type]);
  if (type && !'fd%s'.includes(type)) return { unsupported: true, parts };
  let body, neg = false;
  if (val.t === 'str') {
    if (type && type !== 's') return { err: `ValueError: Unknown format code '${type}' for object of type 'str'`, parts };
    if (sign) return { err: 'ValueError: Sign not allowed in string format specifier', parts };
    if (group) return { err: `ValueError: Cannot specify '${group}' with 's'.`, parts };
    if (align === '=') return { err: "ValueError: '=' alignment not allowed in string format specifier", parts };
    body = prec !== undefined ? [...val.v].slice(0, +prec).join('') : val.v;
    if (zero && !fill) fill = '0';
  } else {
    if (type === 's') return { err: `ValueError: Unknown format code 's' for object of type '${val.t}'`, parts };
    if (val.t === 'float' && type === 'd') return { err: "ValueError: Unknown format code 'd' for object of type 'float'", parts };
    if (val.t === 'int' && (!type || type === 'd') && prec !== undefined) return { err: 'ValueError: Precision not allowed in integer format specifier', parts };
    if (val.t === 'float' && !type && prec !== undefined) return { unsupported: true, parts };
    if (zero && group) return { unsupported: true, parts };
    const v = val.v; neg = v < 0 || Object.is(v, -0);
    if (type === 'f') body = pyFixed(v, prec === undefined ? 6 : +prec);
    else if (type === '%') body = pyFixed(v * 100, prec === undefined ? 6 : +prec) + '%';
    else body = val.t === 'int' ? String(v) : val.raw;
    body = body.replace(/^-/, '');
    if (group) body = groupDigits(body, group);
    const sg = neg ? '-' : sign === '+' ? '+' : sign === ' ' ? ' ' : '';
    if (zero && !align) { fill = fill || '0'; align = '='; }
    const w = width ? +width : 0;
    if (align === '=' && w > sg.length + body.length) body = sg + (fill || ' ').repeat(w - sg.length - body.length) + body;
    else body = sg + body;
  }
  const w = width ? +width : 0, len = [...body].length;
  if (w > len) {
    const f = fill || ' ', padN = w - len;
    const al = align || (val.t === 'str' ? '<' : '>');
    if (al === '<') body = body + f.repeat(padN);
    else if (al === '>' || al === '=') body = f.repeat(padN) + body;
    else body = f.repeat(Math.floor(padN / 2)) + body + f.repeat(padN - Math.floor(padN / 2));
  }
  return { out: body, parts };
}
(() => {
  const vals = [
    { t: 'float', v: 1234567.891, raw: '1234567.891' }, { t: 'float', v: 0.8567, raw: '0.8567' }, { t: 'float', v: 3.14159, raw: '3.14159' },
    { t: 'float', v: -2.5, raw: '-2.5' }, { t: 'int', v: 42, raw: '42' }, { t: 'int', v: 9876543, raw: '9876543' },
    { t: 'str', v: 'Python', raw: '"Python"' }, { t: 'str', v: '张三', raw: '"张三"' },
  ];
  vals.forEach((v, i) => hel('option', { value: i }, esc(v.raw) + '（' + v.t + '）', $('#fsVal')));
  const presets = ['.2f', '.0f', '>8', '<8', '^8', '*^12', ',', ',.2f', '.1%', '08.2f', '+.1f', '>10.3f', 'd', '.3'];
  presets.forEach(p => hel('button', { class: 'btn small', onclick: () => { $('#fsSpec').value = p; upd(); } }, `<code>:${esc(p)}</code>`, $('#fsPresets')));
  const COLORS = { 填充: 'var(--meta-soft)', 对齐: 'var(--accent-soft)', 符号: 'var(--teal-soft)', 补零: 'var(--teal-soft)', 宽度: 'var(--gold-soft)', 分组: 'var(--true-soft)', 精度: 'var(--false-soft)', 类型: '#eee' };
  const cur = () => {
    const c = $('#fsCustom').value.trim();
    if (c === '') return vals[+$('#fsVal').value];
    if (/^-?\d+$/.test(c)) return { t: 'int', v: parseInt(c, 10), raw: c };
    if (/^-?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(c) && isFinite(+c)) return { t: 'float', v: +c, raw: String(+c).includes('.') || /e/.test(String(+c)) ? String(+c) : String(+c) + '.0' };
    return { t: 'str', v: c, raw: pyRepr(c) };
  };
  function upd() {
    const val = cur(), spec = $('#fsSpec').value;
    const r = pyFormat(val, spec);
    $('#fsCode').innerHTML = `x = ${esc(val.raw)}<br>f"{x${spec === '' ? '' : ':' + esc(spec)}}"  →`;
    $('#fsParts').innerHTML = (r.parts || []).map(([k, v]) => `<span class="specpart" style="background:${COLORS[k]}"><b>${k}</b> ${esc(v)}</span>`).join('') || '<span class="muted" style="font-size:13px">（没有格式说明：原样转成字符串）</span>';
    const msg = $('#fsMsg');
    if (r.err) { $('#fsCells').innerHTML = ''; msg.className = 'msg bad'; msg.innerHTML = 'Python 会报错：<code>' + esc(r.err) + '</code>'; }
    else if (r.unsupported) { $('#fsCells').innerHTML = ''; msg.className = 'msg warn'; msg.innerHTML = '这个组合本演示台没有实现（e/g 科学计数法、无类型的小数精度、0 与千分位同用等），请在下面的代码框里用真 Python 试。'; }
    else { $('#fsCells').innerHTML = cellsHtml(r.out); msg.className = 'msg ok'; msg.innerHTML = `结果 <code>${esc(pyRepr(r.out))}</code>，共 <b>${[...r.out].length}</b> 个字符${spec.match(/\d+/) && /[<>^=]|^0?\d/.test(spec) ? '（灰点是补上的空格）' : ''}。`; }
  }
  $('#fsVal').addEventListener('change', () => { $('#fsCustom').value = ''; upd(); });
  $('#fsCustom').addEventListener('input', upd); $('#fsSpec').addEventListener('input', upd);
  upd();
})();
PyRunner($('#r4'), {
  title: 'fstring.py',
  code: `
price = 1234567.891
rate = 0.8567
print(f"保留两位：{price:.2f}")
print(f"千分位：{price:,.2f}")
print(f"百分数：{rate:.1%}")
print(f"[{'Python':>10}]  [{'Python':<10}]  [{'Python':^10}]")
# 用宽度把成绩单排整齐（数字右对齐，小数点就对齐了）
names = ["Amy", "Bob", "Carol"]
scores = [92.5, 8, 77.25]
for i in range(3):
    print(f"{names[i]:<6}|{scores[i]:>7.2f}")
print(f"{2 / 3 = :.4f}")     # 小技巧：= 号会把表达式本身也打印出来
`,
});

/* ================= §5 read stepper ================= */
(() => {
  const code = ['total = 0', 'with open("scores.txt", encoding="utf-8") as f:', '    for line in f:', '        name, score = line.split()', '        total += int(score)', 'print("总分", total)'];
  const lines = SCORES_TXT.split('\n').filter(l => l).map(l => l + '\n');
  // build states
  const S = [{ ln: -1, cur: -1, v: {}, msg: '点击“执行下一步”。' }];
  let v = {};
  S.push({ ln: 0, cur: -1, v: v = { total: '0' }, msg: '准备一个累加器 total。' });
  S.push({ ln: 1, cur: -1, v: v = { ...v, f: '打开（读模式 "r"）' }, msg: '<code>open()</code> 打开文件，得到文件对象，贴上名字 f。<code>encoding="utf-8"</code> 告诉 Python 文件用 UTF-8 编码（中文必写）。' });
  let total = 0;
  lines.forEach((l, i) => {
    const [nm, sc] = l.split(/\s+/).filter(Boolean);
    S.push({ ln: 2, cur: i, v: v = { ...v, line: pyRepr(l) }, msg: `读到第 ${i + 1} 行：<code>line = ${esc(pyRepr(l))}</code>——注意末尾的 <code>\\n</code>，读进来的每一行都带着换行符。` });
    S.push({ ln: 3, cur: i, v: v = { ...v, name: pyRepr(nm), score: pyRepr(sc) }, msg: `<code>line.split()</code> 按空白切开（顺便扔掉了 \\n），得到两段，分别贴给 name 和 score。<b>score 还是字符串 ${esc(pyRepr(sc))}！</b>` });
    total += +sc;
    S.push({ ln: 4, cur: i, v: v = { ...v, total: String(total) }, msg: `<code>int(score)</code> 转成整数再累加：total = ${total}。` });
  });
  S.push({ ln: 2, cur: lines.length, v, msg: '文件读到头了，没有下一行，for 循环结束。' });
  S.push({ ln: 5, cur: -1, v: v = { ...v, f: '已自动关闭（f.closed == True）' }, msg: `离开 <code>with</code> 的缩进块时文件<b>自动关闭</b>；然后打印：<code>总分 ${total}</code>。` });
  let k = 0;
  const draw = () => {
    const s = S[k];
    $('#rdCode').innerHTML = code.map((l, i) => `<span style="display:block;${i === s.ln ? 'background:#3d4458' : ''}">${pyHighlight(l).trim() || ' '}</span>`).join('');
    $('#rdFile').innerHTML = lines.map((l, i) => `<span class="${i === s.cur ? 'cur' : ''}">${esc(l.slice(0, -1))}<span style="color:var(--pink)">↵</span></span>`).join('\n') + (s.cur === lines.length ? '\n<span class="cur">（文件末尾 EOF）</span>' : '');
    const ks = Object.keys(s.v);
    $('#rdVars').innerHTML = ks.length ? table(null, { cls: 'dt vars', head: ['名字', '当前的值'], alignLeft: [0, 1], rows: ks.map(n => [n, esc(s.v[n])]) }) : '';
    $('#rdMsg').innerHTML = s.msg;
  };
  $('#rdNext').addEventListener('click', () => { if (k < S.length - 1) { k++; draw(); } });
  $('#rdReset').addEventListener('click', () => { k = 0; draw(); });
  draw();
})();
PyRunner($('#r5'), {
  title: 'read.py',
  code: `
# 写法一：一次读成一个大字符串
with open("scores.txt", encoding="utf-8") as f:
    text = f.read()
print(repr(text[:16]), "……共", len(text), "个字符")

# 写法二：读成列表，每行一个元素
with open("scores.txt", encoding="utf-8") as f:
    rows = f.readlines()
print(rows[:2])

# 写法三（最常用）：逐行处理
best_name, best = "", -1
with open("scores.txt", encoding="utf-8") as f:
    for line in f:
        name, score = line.split()
        if int(score) > best:
            best_name, best = name, int(score)
print("最高分：", best_name, best)
print("文件关了吗？", f.closed)
`,
});

/* ================= §6 write modes ================= */
(() => {
  let content = null;
  const log = [];
  const show = (msgCls, msg) => {
    $('#wmFile').innerHTML = content === null ? '<span class="muted">（文件不存在）</span>' : (content === '' ? '<span class="muted">（空文件）</span>' : esc(content).replace(/\n/g, '<span style="color:var(--pink)">↵</span>\n'));
    $('#wmLog').innerHTML = log.map(l => pyHighlight(l)).join('') || '<span class="tk-com"># 还没有执行代码</span>';
    $('#wmMsg').className = 'msg ' + msgCls; $('#wmMsg').innerHTML = msg;
  };
  const txt = () => $('#wmText').value;
  const add = l => { log.push(l); if (log.length > 9) log.shift(); };
  $('#wmW').addEventListener('click', () => {
    const existed = content !== null;
    add(`with open("out.txt", "w", encoding="utf-8") as f:\n    f.write(${pyRepr(txt() + '\n')})`);
    content = txt() + '\n';
    show(existed ? 'warn' : 'ok', existed ? '"w" 模式<b>先把原来的内容清空</b>，再写入——之前写的都没了！' : '文件原本不存在，"w" 模式新建了它。');
  });
  $('#wmA').addEventListener('click', () => {
    const existed = content !== null;
    add(`with open("out.txt", "a", encoding="utf-8") as f:\n    f.write(${pyRepr(txt() + '\n')})`);
    content = (content ?? '') + txt() + '\n';
    show('ok', existed ? '"a" 模式把新内容<b>接在末尾</b>，原有内容保留。' : '文件不存在时 "a" 也会新建它。');
  });
  $('#wmR').addEventListener('click', () => {
    add('with open("out.txt", encoding="utf-8") as f:\n    print(f.read())');
    if (content === null) show('bad', '<code>FileNotFoundError: [Errno 2] No such file or directory: \'out.txt\'</code>——读模式要求文件必须已经存在。');
    else show('info', '读到的内容：<pre class="code" style="margin:6px 0 0">' + esc(content) + '</pre>');
  });
  $('#wmDel').addEventListener('click', () => { content = null; log.length = 0; show('info', '文件已删除。'); });
  show('info', '先点 "r" 试试读一个还不存在的文件，再分别用 "w" 和 "a" 各写几次。');
})();
PyRunner($('#r6'), {
  title: 'write.py',
  code: `
# 1) 读 scores.txt，算平均分
total, n = 0, 0
with open("scores.txt", encoding="utf-8") as f:
    for line in f:
        name, score = line.split()
        total += int(score)
        n += 1

# 2) 写进新文件 report.txt（"w"：没有就新建，有就清空重写）
with open("report.txt", "w", encoding="utf-8") as f:
    f.write("成绩报告\\n")                     # write 不会自动换行
    f.write(f"人数：{n}\\n")
    f.write(f"平均分：{total / n:.2f}\\n")

# 3) 再读回来检查
with open("report.txt", encoding="utf-8") as f:
    print(f.read())
`,
});

/* ================= exercises ================= */
Quiz.mcqList($('#e1Box'), [
  { q: '<code>s[2:5]</code>', options: ["'yth'", "'tho'", "'thon'", "'ytho'"], answer: 1, explain: '下标 2、3、4，不含 5。' },
  { q: '<code>s[-2:]</code>', options: ["'设'", "'设计'", "'计'", "'程序设计'"], answer: 1, explain: '从倒数第二个一直到尾。' },
  { q: '<code>s[::3]</code>', options: ["'Ph程计'", "'Pho设'", "'Ptn序'", "'Phn'"], answer: 0, explain: '下标 0、3、6、9：P、h、程、计。' },
  { q: '<code>s[6:2]</code>', options: ["'程noh'", "'noht'", "''（空串）", 'IndexError 报错'], answer: 2, explain: 'step 默认为 1（向右走），stop 在 start 左边，一个也取不到；切片不会报错。' },
  { q: '<code>s[1:-1:2]</code>', options: ["'yhn序'", "'yhn程设'", "'Pto程'", "'yhn程'"], answer: 0, explain: '从下标 1 出发每次跨 2：1、3、5、7（−1 即下标 9，不含）→ y、h、n、序。' },
], 'L6E1');

(() => {
  const box = $('#e2Box');
  const words = ['Hello, Python!', '数据分析与统计', 'statsmodels', '多元统计分析SPSS', 'DataFrame.head()'];
  const make = () => {
    box.innerHTML = '';
    const rng = RNG((Date.now() % 1e9) >>> 0);
    const s = rng.pick(words), n = [...s].length;
    let a, b, c, idx;
    do {
      c = rng.pick([1, 1, 1, 2, -1, 2, 3, -2]);
      a = rng.next() < 0.2 ? null : rng.int(-n, n - 1);
      b = rng.next() < 0.2 ? null : rng.int(-n, n);
      idx = pySliceIdx(n, a, b, c).idx;
    } while (idx.length < 1 || idx.length > 8);
    const ans = idx.map(i => [...s][i]).join('');
    Quiz.fill(box, {
      q: `<code>s = ${esc(pyRepr(s))}</code>，那么 <code>s${sliceExpr(a, b, c)}</code> 是什么？（直接写字符，引号可写可不写）`,
      answer: v => v.trim().replace(/^(['"])(.*)\1$/, '$2') === ans,
      explain: `答案是 <code>${esc(pyRepr(ans))}</code>，取的下标依次是 ${idx.join(', ')}。`,
      hint: '先把每个字符的正向下标写出来；负数下标加上长度 len(s) 换成正数；step 为负就从右往左走。',
      prog: 'L6E2', width: 200,
    });
    hel('button', { class: 'btn ghost small', onclick: make }, '换一题', box);
  };
  make();
})();

PyRunner($('#e3Run'), {
  title: 'names.py',
  code: `
raw = "  张三 , 李四,王五  , 赵六 "
# 得到 names = ['张三', '李四', '王五', '赵六']，并打印 张三、李四、王五、赵六
names = raw.split(",")

print(names)
`,
  solution: `
raw = "  张三 , 李四,王五  , 赵六 "
names = raw.replace(" ", "").split(",")   # 名字中间没有空格，可以把空格全部删掉
print("、".join(names))
`,
  pytest: `
assert 'names' in globals(), '没有找到变量 names'
assert names == ['张三', '李四', '王五', '赵六'], f'names 现在是 {names!r}；提示：每个名字两头还有空格吗？试试 replace(" ", "") 或对每一项 strip()'
`,
  check: ({ stdout }) => stdout.includes('张三、李四、王五、赵六') ? true : '最后请用 "、".join(names) 打印出 张三、李四、王五、赵六',
  prog: 'L6E3',
});

PyRunner($('#e4Run'), {
  title: 'pricelist.py',
  code: `
names = ["laptop", "mouse", "pen"]
prices = [5999, 89.5, 1299.99]
for i in range(3):
    print(names[i], prices[i])     # 改成 f-string：名字左对齐 6 格，价格右对齐 10 格、2 位小数、千分位
`,
  solution: `
names = ["laptop", "mouse", "pen"]
prices = [5999, 89.5, 1299.99]
for i in range(3):
    print(f"{names[i]:<6}{prices[i]:>10,.2f}")
`,
  check: ({ stdout }) => {
    const want = ['laptop  5,999.00', 'mouse      89.50', 'pen     1,299.99'];
    const got = stdout.split('\n').filter(l => l.trim() !== '').map(l => l.replace(/\s+$/, ''));
    if (got.length !== 3) return `应该恰好打印 3 行，你打印了 ${got.length} 行。`;
    for (let i = 0; i < 3; i++) if (got[i] !== want[i]) return `第 ${i + 1} 行应为 <code>${want[i].replace(/ /g, '·')}</code>，你的是 <code>${esc(got[i]).replace(/ /g, '·')}</code>（· 表示空格）。格式说明试试 <code>:&lt;6</code> 和 <code>:&gt;10,.2f</code>。`;
    return true;
  },
  prog: 'L6E4',
});

PyRunner($('#e5Run'), {
  title: 'report.py',
  code: `
n = 0
total = 0
# 1) 逐行读取 scores.txt，统计人数 n 和总分 total

avg = 0
# 2) 计算 avg，并把 "人数: 6, 平均分: 82.50" 写入 result.txt

`,
  solution: `
n = 0
total = 0
with open("scores.txt", encoding="utf-8") as f:
    for line in f:
        name, score = line.split()
        n += 1
        total += int(score)
avg = total / n
with open("result.txt", "w", encoding="utf-8") as f:
    f.write(f"人数: {n}, 平均分: {avg:.2f}\\n")
`,
  pytest: `
assert n == 6, f'人数 n 应为 6，你得到 {n}'
assert abs(avg - 82.5) < 1e-9, f'平均分 avg 应为 82.5，你得到 {avg}；记得 int(score) 再累加'
import os
assert os.path.exists("result.txt"), '没有找到 result.txt：用 open("result.txt", "w", encoding="utf-8") 写入'
with open("result.txt", encoding="utf-8") as _f:
    _txt = _f.read().strip()
assert _txt == "人数: 6, 平均分: 82.50", f'result.txt 的内容是 {_txt!r}，应为 "人数: 6, 平均分: 82.50"（冒号、逗号是英文的，后面各有一个空格）'
`,
  prog: 'L6E5',
});

Quiz.tf($('#e6Box'), [
  { s: '<code>len("数据ab")</code> 的结果是 4。', a: true, why: '中文、英文都按 1 个字符计。' },
  { s: '执行 <code>s.upper()</code> 之后，s 本身就变成大写了。', a: false, why: '字符串是有常对象，方法返回新字符串；要写 <code>s = s.upper()</code>。' },
  { s: '<code>"a,b,,c".split(",")</code> 得到 4 个元素。', a: true, why: "['a', 'b', '', 'c']——两个逗号之间是一个空串。" },
  { s: '用 <code>open("data.txt", "w")</code> 打开已有文件，原内容会保留，新内容写在后面。', a: false, why: '"w" 会先清空；要接着写用 "a"。' },
  { s: '<code>for line in f:</code> 读到的每个 line 末尾通常带有 <code>\\n</code>。', a: true, why: '所以处理前常用 <code>line.strip()</code>。' },
  { s: '<code>f"{0.5:.0%}"</code> 的结果是 <code>\'50%\'</code>。', a: true, why: '% 类型先乘 100 再加百分号，.0 表示不留小数。' },
], 'L6E6');
