// Python Lesson 10 · pandas（一）：读表与概览

/* ================= 数据：校园调查 campus.csv（RNG 生成，80 行） ================= */
const COLS = ['学号', '性别', '年级', '专业', '月消费', '学习时长', '成绩'];
const NUMS = ['月消费', '学习时长', '成绩'];
function campusRows() {
  const R = RNG(20261212);
  const grades = ['大一', '大二', '大三', '大四'], majors = ['文科', '理科', '工科'];
  const rows = [];
  for (let i = 0; i < 80; i++) {
    const sex = R.next() < 0.5 ? '男' : '女';
    const g = R.int(0, 3), mj = R.int(0, 2);
    const spend = Math.round(R.normal(1500 + 120 * g + (sex === '女' ? 100 : 0), 350) / 10) * 10;
    const study = +Math.max(4, R.normal(18 + (mj === 2 ? 3 : 0) - g + (sex === '女' ? 2 : 0), 5)).toFixed(1);
    const score = Math.round(Math.min(99, Math.max(42, R.normal(58 + 1.1 * study, 7))));
    rows.push({ 学号: 'S' + String(i + 1).padStart(3, '0'), 性别: sex, 年级: grades[g], 专业: majors[mj], 月消费: spend, 学习时长: study, 成绩: score });
  }
  return rows;
}
const ROWS = campusRows();
const toCSV = rows => COLS.join(',') + '\n' + rows.map(r => COLS.map(c => r[c]).join(',')).join('\n') + '\n';
const CSV = toCSV(ROWS);
Py.addFile('campus.csv', CSV);

/* ---------- lesson-local helpers ---------- */
const colVals = c => ROWS.map(r => r[c]);
// pandas-like display of a value
const show = v => (typeof v === 'number' && !Number.isInteger(v) ? String(v) : String(v));
// Render rows as a DataFrame-looking table. opt: {idx: labels, cols, cellCls(i, c), rowCls(i), colCls(c)}
function dfHTML(rows, opt = {}) {
  const cols = opt.cols || COLS, idx = opt.idx || rows.map((_, i) => i);
  let h = `<table class="dt dfv"><thead><tr><th class="ix">${opt.idxName || ''}</th>`;
  cols.forEach(c => (h += `<th class="${opt.colCls ? opt.colCls(c) : ''}">${esc(c)}</th>`));
  h += '</tr></thead><tbody>';
  rows.forEach((r, i) => {
    h += `<tr class="${opt.rowCls ? opt.rowCls(i) : ''}"><th class="ix ${opt.ixCls ? opt.ixCls(i) : ''}">${esc(idx[i])}</th>`;
    cols.forEach(c => (h += `<td class="${opt.cellCls ? opt.cellCls(i, c) : ''}">${esc(show(r[c]))}</td>`));
    h += '</tr>';
  });
  return h + '</tbody></table>';
}
const codeHTML = s => pyHighlight(s).replace(/\n$/, '');

/* ================= §1 DataFrame 解剖图 ================= */
(() => {
  const rows = ROWS.slice(0, 6);
  const parts = {
    index: { code: 'df.index', cell: () => '', ix: () => 'sel', col: () => '', msg: '<b>行索引（index）</b>：每一行左边的“行号标签”。读 CSV 时 pandas 默认从 <b>0</b> 开始编号。它相当于 SPSS 数据视图最左边那一列灰色的个案编号。' },
    columns: { code: 'df.columns', cell: () => '', ix: () => '', col: () => 'sel', msg: '<b>列名（columns）</b>：表头那一行。每一列是一个<b>变量</b>，对应 SPSS 的“变量视图”里的一个变量名。' },
    series: { code: "df['成绩']", cell: (i, c) => (c === '成绩' ? 'sel' : ''), ix: () => '', col: c => (c === '成绩' ? 'sel' : ''), msg: '<b>一列 = 一个 Series</b>：用 <code>df[\'列名\']</code> 取出。Series 是“带行索引的一列数”，可以直接 <code>.mean()</code>、<code>.max()</code>。DataFrame 就是<b>很多个 Series 并排贴在一起</b>，共用同一套行索引。' },
    row: { code: 'df.loc[2]', cell: i => (i === 2 ? 'sel' : ''), ix: i => (i === 2 ? 'sel' : ''), col: () => '', msg: '<b>一行 = 一个个案（一个学生）</b>：用 <code>df.loc[2]</code> 按行索引取出（§5 细讲）。注意：取出的一行也是 Series，只不过它的“索引”变成了列名。' },
    values: { code: 'df.values   # 或 df.to_numpy()', cell: () => 'sel', ix: () => '', col: () => '', msg: '<b>值（values）</b>：去掉行索引和列名后剩下的“数据本体”，是一个二维数组（NumPy array）。scikit-learn 最后吃进去的就是它。' },
  };
  const render = key => {
    const p = parts[key];
    $('#anaTable').innerHTML = dfHTML(rows, { cellCls: p.cell, ixCls: p.ix, colCls: p.col });
    $('#anaCode').innerHTML = codeHTML(p.code);
    $('#anaMsg').innerHTML = p.msg;
    $$('#anaBtns button').forEach(b => b.classList.toggle('sel', b.dataset.k === key));
  };
  Object.entries({ index: '行索引 index', columns: '列名 columns', series: '一列 = Series', row: '一行', values: '值 values' }).forEach(([k, t]) =>
    hel('button', { class: 'btn small', 'data-k': k, onclick: () => render(k) }, t, $('#anaBtns')));
  render('series');
})();
PyRunner($('#r1'), {
  title: 'dataframe.py',
  code: `
import pandas as pd

# 用“字典”造一张小表：键 = 列名，值 = 这一列的数据（第 8 课的字典派上用场了）
df = pd.DataFrame({
    "姓名": ["小明", "小红", "小刚", "小美"],
    "性别": ["男", "女", "男", "女"],
    "成绩": [78, 92, 65, 88],
})
print(df)
print("-" * 20)
print(type(df))            # DataFrame
print(type(df["成绩"]))     # Series：一列
print(df.columns)          # 列名
print(df.index)            # 行索引
print("平均分：", df["成绩"].mean())
`,
});

/* ================= §2 read_csv ================= */
$('#rawCsv').textContent = CSV.split('\n').slice(0, 9).join('\n') + '\n……（共 80 行数据）';
(() => {
  const upd = () => {
    const n = +$('#headN').value, tail = $('#headMode').value === 'tail';
    $('#headNv').textContent = n;
    const rows = tail ? ROWS.slice(ROWS.length - n) : ROWS.slice(0, n);
    const idx = tail ? rows.map((_, i) => ROWS.length - n + i) : rows.map((_, i) => i);
    $('#headCode').innerHTML = codeHTML(`df.${tail ? 'tail' : 'head'}(${n})`);
    $('#headTable').innerHTML = dfHTML(rows, { idx });
  };
  $('#headN').addEventListener('input', upd); $('#headMode').addEventListener('change', upd);
  upd();
})();
PyRunner($('#r2'), {
  title: 'read_csv.py  ·  第 1 格（本页代码框共享变量，请按顺序运行）',
  group: 'L10',
  code: `
import pandas as pd

df = pd.read_csv("campus.csv")   # 本页已提供这个文件（校园调查，80 名学生）
df.head()                        # 最后一行是表达式，会自动显示成表格
`,
});

/* ================= §3 概览：shape / info / dtypes / describe ================= */
(() => {
  const stats = NUMS.map(c => {
    const a = colVals(c);
    return { c, count: a.length, mean: St.mean(a), std: St.sd(a), min: Math.min(...a), q1: St.quantile(a, .25), q2: St.median(a), q3: St.quantile(a, .75), max: Math.max(...a) };
  });
  const rowsDef = [
    ['count', 'count', s => String(s.count), '非缺失值个数。这里每列都是 80 → 没有缺失值。下一课会遇到 count 小于总行数的情况，那就说明有缺失。'],
    ['mean', 'mean', s => fmt(s.mean, 2), '平均数。对应 SPSS 描述统计里的 <b>Mean</b>。'],
    ['std', 'std', s => fmt(s.std, 2), '标准差，<b>分母是 n−1</b>（样本标准差），和 SPSS 的 <b>Std. Deviation</b> 完全一致。'],
    ['min', 'min', s => show(s.min), '最小值（SPSS：Minimum）。顺便检查有没有不合理的值，比如负的消费。'],
    ['25%', '25%', s => fmt(s.q1, 2), '下四分位数 Q1：25% 的人低于这个值。'],
    ['50%', '50%', s => fmt(s.q2, 2), '<b>中位数</b>：一半人高于它、一半人低于它。和均值差很多时，说明数据偏斜。'],
    ['75%', '75%', s => fmt(s.q3, 2), '上四分位数 Q3：75% 的人低于这个值。Q3 − Q1 就是箱线图里“箱子”的高度（统计课第 1 课）。'],
    ['max', 'max', s => show(s.max), '最大值（SPSS：Maximum）。'],
  ];
  let h = '<table class="spss-out"><caption>df.describe() 的输出（保留 2 位小数）</caption><thead><tr><th></th>' + stats.map(s => `<th>${s.c}</th>`).join('') + '</tr></thead><tbody>';
  rowsDef.forEach(([lab, , f, exp]) => {
    h += `<tr><td class="l" data-exp="${esc(exp)}"><b>${lab}</b></td>` + stats.map(s => `<td data-exp="${esc(`<b>${s.c}</b> 的 ${lab} = ${f(s)}。` + exp)}">${f(s)}</td>`).join('') + '</tr>';
  });
  h += '</tbody></table>';
  $('#descTable').innerHTML = h;
  bindExplain($('#descTable'), $('#descMsg'));
  // SPSS Descriptives counterpart
  $('#spssDesc').innerHTML = `<table class="spss-out"><caption>Descriptive Statistics（SPSS）</caption><thead><tr><th></th><th>N</th><th>Minimum</th><th>Maximum</th><th>Mean</th><th>Std. Deviation</th></tr></thead><tbody>` +
    stats.map(s => `<tr><td class="l">${s.c}</td><td>${s.count}</td><td>${fmt(s.min, 2)}</td><td>${fmt(s.max, 2)}</td><td>${fmt(s.mean, 2)}</td><td>${fmt(s.std, 3)}</td></tr>`).join('') +
    `<tr><td class="l">Valid N (listwise)</td><td>80</td><td></td><td></td><td></td><td></td></tr></tbody></table>`;

  // dtypes cards
  const dt = { 学号: 'object', 性别: 'object', 年级: 'object', 专业: 'object', 月消费: 'int64', 学习时长: 'float64', 成绩: 'int64' };
  const why = { object: '文字（字符串）。相当于 SPSS 的“字符串”变量。不能求平均。', int64: '整数。SPSS 里的“数值”变量，小数位数 0。', float64: '带小数的数。SPSS 里的“数值”变量。' };
  COLS.forEach(c => hel('span', { class: 'chip', onclick: () => { $('#dtMsg').className = 'msg info'; $('#dtMsg').innerHTML = `<code>${c}</code> 的类型是 <b>${dt[c]}</b>：${why[dt[c]]}`; } }, `${c} · <code>${dt[c]}</code>`, $('#dtChips')));
})();
PyRunner($('#r3'), {
  title: 'overview.py  ·  第 2 格',
  group: 'L10',
  code: `
print(df.shape)        # 属性：不加括号！(行数, 列数)
print(df.dtypes)       # 每列的类型
print("-" * 30)
df.info()              # 方法：要加括号。列名、非空个数、类型一览
df.describe()          # 数值列的描述统计
`,
});

/* ================= §4 选列 ================= */
(() => {
  const picked = new Set(['成绩']);
  let dbl = false;
  const upd = () => {
    $$('#colChips .chip').forEach(c => c.classList.toggle('picked', picked.has(c.dataset.c)));
    const cols = COLS.filter(c => picked.has(c));
    const rows = ROWS.slice(0, 5);
    if (!cols.length) { $('#colCode').innerHTML = codeHTML('# 请至少选一列'); $('#colOut').innerHTML = ''; $('#colKind').innerHTML = ''; return; }
    const isSeries = cols.length === 1 && !dbl;
    const code = isSeries ? `df['${cols[0]}']` : `df[[${cols.map(c => `'${c}'`).join(', ')}]]`;
    $('#colCode').innerHTML = codeHTML(code);
    $('#colDbl').disabled = cols.length !== 1;
    $('#colDbl').textContent = dbl ? '改回单层括号 [ ]' : '试试双层括号 [[ ]]';
    if (isSeries) {
      $('#colOut').innerHTML = `<pre class="code" style="background:#fbfaf6;color:var(--ink);display:inline-block;margin:6px 0">${rows.map((r, i) => `${i}    ${r[cols[0]]}`).join('\n')}\n...\nName: ${cols[0]}, Length: 80, dtype: ${NUMS.includes(cols[0]) ? (cols[0] === '学习时长' ? 'float64' : 'int64') : 'object'}</pre>`;
      $('#colKind').innerHTML = '结果是 <b>Series</b>（一列，没有表头框，最下面一行写着 Name 和 dtype）。';
      $('#colKind').className = 'msg info';
    } else {
      $('#colOut').innerHTML = dfHTML(rows, { cols }) + '<div class="muted" style="font-size:13px">……共 80 行 × ' + cols.length + ' 列</div>';
      $('#colKind').innerHTML = '结果是 <b>DataFrame</b>（一张小表，有表头）。' + (cols.length === 1 ? ' 即使只有一列，双层括号得到的也是 DataFrame！' : '');
      $('#colKind').className = 'msg ok';
    }
  };
  COLS.forEach(c => {
    const ch = hel('span', { class: 'chip', 'data-c': c, onclick: () => { picked.has(c) ? picked.delete(c) : picked.add(c); if (picked.size !== 1) dbl = false; upd(); } }, esc(c), $('#colChips'));
    ch.dataset.c = c;
  });
  $('#colDbl').addEventListener('click', () => { dbl = !dbl; upd(); });
  upd();
})();
PyRunner($('#r4'), {
  title: 'columns.py  ·  第 3 格',
  group: 'L10',
  code: `
s = df["成绩"]                  # 单层括号 → Series
print(type(s), s.mean(), s.max())

sub = df[["性别", "成绩"]]       # 双层括号（外层是“取”，内层是一个列表）→ DataFrame
print(type(sub), sub.shape)

print(df["月消费"].mean().round(1))     # 一列可以直接算统计量
sub.head(3)
`,
});

/* ================= §5 loc / iloc 行列选择器 ================= */
(() => {
  const N = 10, rows = ROWS.slice(0, N);
  const S = { mode: 'loc', useId: false };
  const sel = (id, opts, v) => { const s = $(id); s.innerHTML = opts.map(o => `<option value="${esc(o)}">${esc(o)}</option>`).join(''); s.value = v; };
  const idxLabels = () => (S.useId ? rows.map(r => r.学号) : rows.map((_, i) => String(i)));
  const cols = () => (S.useId ? COLS.slice(1) : COLS);
  const setupSelects = () => {
    const L = idxLabels(), C = cols();
    if (S.mode === 'loc') {
      sel('#rs', L, L[2]); sel('#re', L, L[5]);
      sel('#cs', C, C[S.useId ? 0 : 1]); sel('#ce', C, C[S.useId ? 2 : 3]);
    } else {
      const P = [...Array(N + 1).keys()].map(String), Q = [...Array(C.length + 1).keys()].map(String);
      sel('#rs', P, '2'); sel('#re', P, '5');
      sel('#cs', Q, '1'); sel('#ce', Q, '3');
    }
    $('#rsLab').textContent = S.mode === 'loc' ? '起始行标签' : '起始行位置';
    $('#reLab').textContent = S.mode === 'loc' ? '结束行标签（包含）' : '结束行位置（不包含）';
    $('#csLab').textContent = S.mode === 'loc' ? '起始列名' : '起始列位置';
    $('#ceLab').textContent = S.mode === 'loc' ? '结束列名（包含）' : '结束列位置（不包含）';
    upd();
  };
  const upd = () => {
    const L = idxLabels(), C = cols();
    let r0, r1, c0, c1, code;
    const q = s => (S.useId ? `'${s}'` : s);
    if (S.mode === 'loc') {
      r0 = L.indexOf($('#rs').value); r1 = L.indexOf($('#re').value) + 1;
      c0 = C.indexOf($('#cs').value); c1 = C.indexOf($('#ce').value) + 1;
      code = `${S.useId ? "df.set_index('学号')" : 'df'}.loc[${q($('#rs').value)}:${q($('#re').value)}, '${$('#cs').value}':'${$('#ce').value}']`;
    } else {
      r0 = +$('#rs').value; r1 = +$('#re').value; c0 = +$('#cs').value; c1 = +$('#ce').value;
      code = `${S.useId ? "df.set_index('学号')" : 'df'}.iloc[${r0}:${r1}, ${c0}:${c1}]`;
    }
    const nr = Math.max(0, r1 - r0), nc = Math.max(0, c1 - c0);
    const inR = i => i >= r0 && i < r1, inC = c => { const j = C.indexOf(c); return j >= c0 && j < c1; };
    let h = '<table class="dt dfv"><thead><tr><th class="ix pos"></th>' + C.map((c, j) => `<th class="pos">${j}</th>`).join('') + '</tr><tr><th class="ix">' + (S.useId ? '学号' : '') + '</th>' + C.map(c => `<th class="${inC(c) ? 'sel' : ''}">${esc(c)}</th>`).join('') + '</tr></thead><tbody>';
    rows.forEach((r, i) => {
      h += `<tr><th class="ix ${inR(i) ? 'sel' : ''}"><span class="pos">${i}</span> ${esc(L[i])}</th>` + C.map(c => `<td class="${inR(i) && inC(c) ? 'sel' : ''}">${esc(show(r[c]))}</td>`).join('') + '</tr>';
    });
    $('#selGrid').innerHTML = h + '</tbody></table>';
    $('#selCode').innerHTML = codeHTML(code);
    $('#selMsg').className = nr && nc ? 'msg ok' : 'msg warn';
    $('#selMsg').innerHTML = nr && nc ? `选中 <b>${nr} 行 × ${nc} 列</b>。` + (S.mode === 'loc' ? '注意 <b>loc 的切片两端都包含</b>（按“标签”数，像人说话：“从第 2 号到第 5 号”）。' : '注意 <b>iloc 的切片含头不含尾</b>（按“位置”数，和列表切片 <code>a[2:5]</code> 一样）。')
      : '选中区域为空：结束位置要在起始位置之后。';
  };
  $('#selMode').addEventListener('change', e => { S.mode = e.target.value; setupSelects(); });
  $('#selId').addEventListener('change', e => { S.useId = e.target.checked; setupSelects(); });
  ['#rs', '#re', '#cs', '#ce'].forEach(id => $(id).addEventListener('change', upd));
  setupSelects();
})();
PyRunner($('#r5'), {
  title: 'loc_iloc.py  ·  第 4 格',
  group: 'L10',
  code: `
print(df.loc[2:5, "性别":"专业"])     # loc：按标签，两端都包含 → 4 行
print(df.iloc[2:5, 1:4])             # iloc：按位置，含头不含尾 → 3 行
print(df.loc[[0, 3, 7], ["学号", "成绩"]])   # 也可以给“列表”挑几行几列

df2 = df.set_index("学号")           # 用学号当行索引
df2.loc["S003":"S006", ["成绩"]]
`,
});

/* ================= §6 value_counts ================= */
(() => {
  const upd = () => {
    const c = $('#vcCol').value, norm = $('#vcNorm').checked, bySort = $('#vcSort').value;
    const cnt = {};
    colVals(c).forEach(v => (cnt[v] = (cnt[v] || 0) + 1));
    let ent = Object.entries(cnt);
    // value_counts() 默认按次数从多到少；sort_index() 按类别名排序（pandas 对中文按 Unicode 码位排序）
    if (bySort === 'count') ent.sort((a, b) => b[1] - a[1]); else ent.sort((a, b) => (a[0] < b[0] ? -1 : 1));
    const svg = $('#vcSvg'); svg.innerHTML = '';
    const max = Math.max(...ent.map(e => e[1]));
    ent.forEach(([k, v], i) => {
      const y = 16 + i * 40, w = v / max * 360;
      const g = el('g', { class: 'pop' }, svg);
      el('text', { x: 70, y: y + 19, 'text-anchor': 'end', 'font-size': 15 }, g).textContent = k;
      el('rect', { x: 80, y, width: w, height: 28, rx: 6, fill: PALETTE[i % PALETTE.length], 'fill-opacity': .8 }, g);
      el('text', { x: 88 + w, y: y + 19, 'font-size': 14, 'font-family': 'var(--mono)' }, g).textContent = norm ? (v / 80).toFixed(4) : v;
    });
    svg.setAttribute('viewBox', `0 0 560 ${ent.length * 40 + 24}`); svg.setAttribute('height', ent.length * 40 + 24);
    $('#vcCode').innerHTML = codeHTML(`df['${c}'].value_counts(${norm ? 'normalize=True' : ''})${bySort === 'index' ? '.sort_index()' : ''}`);
  };
  ['#vcCol', '#vcNorm', '#vcSort'].forEach(id => $(id).addEventListener('change', upd));
  upd();
})();
PyRunner($('#r6'), {
  title: 'value_counts.py  ·  第 5 格',
  group: 'L10',
  code: `
print(df["年级"].value_counts())                  # 每个类别出现几次（SPSS：频率表）
print(df["性别"].value_counts(normalize=True))    # 比例
print(df["专业"].value_counts().sort_index())     # 按类别名排序
print("一共有", df["年级"].nunique(), "个年级")
`,
});

/* ================= exercises ================= */
Quiz.mcqList($('#e1Box'), [
  { q: '<code>df.shape</code> 为什么<b>不加</b>括号，而 <code>df.head()</code> 要加？', options: ['随便，加不加都行', 'shape 是属性（特征），head 是方法（动作）', 'shape 是函数，head 是变量', 'shape 只能在 Jupyter 里用'], answer: 1, explain: '第 9 课说过：属性 = 特征，直接读；方法 = 动作，要加括号调用。' },
  { q: '<code>df["成绩"]</code> 和 <code>df[["成绩"]]</code> 的区别是？', options: ['完全一样', '前者是 Series，后者是只有一列的 DataFrame', '前者是 DataFrame，后者是 Series', '后者会报错'], answer: 1, explain: '双层括号里面是一个列表，取出来的永远是 DataFrame。' },
  { q: '行索引是 0, 1, 2, …。<code>df.iloc[0:3]</code> 和 <code>df.loc[0:3]</code> 各取出几行？', options: ['3 行和 3 行', '3 行和 4 行', '4 行和 3 行', '4 行和 4 行'], answer: 1, explain: 'iloc 按位置，含头不含尾 → 0,1,2；loc 按标签，两端都包含 → 0,1,2,3。' },
  { q: '<code>df.describe()</code> 里的 <code>50%</code> 那一行是？', options: ['一半的数据个数', '中位数', '均值的一半', '缺失值比例'], answer: 1 },
  { q: '想知道“每个专业各有多少人”，最直接的写法是？', options: ['df["专业"].count()', 'df["专业"].value_counts()', 'len(df["专业"])', 'df["专业"].describe()'], answer: 1, explain: 'count() 只数非缺失值总个数；value_counts() 按类别分别计数。' },
], 'L10E1');

Quiz.sort($('#e2Box'), {
  zones: [{ id: 's', label: '得到 Series（一列/一行）', cls: 'a' }, { id: 'd', label: '得到 DataFrame（一张表）', cls: 'c' }],
  items: [
    { text: '<code>df["成绩"]</code>', zone: 's' }, { text: '<code>df[["成绩"]]</code>', zone: 'd' }, { text: '<code>df.loc[3]</code>', zone: 's' },
    { text: '<code>df.loc[3:5]</code>', zone: 'd' }, { text: '<code>df["性别"].value_counts()</code>', zone: 's' }, { text: '<code>df.head()</code>', zone: 'd' },
    { text: '<code>df.iloc[:, 1:3]</code>', zone: 'd' }, { text: '<code>df.iloc[:, 6]</code>', zone: 's' },
  ],
  prog: 'L10E2',
});

PyRunner($('#e3Run'), {
  title: 'overview_ex.py',
  code: `
import pandas as pd

# 1) 读入 campus.csv，存为 df
# 2) 用 shape 得到行数、列数，分别存为 n_rows、n_cols
# 3) 计算“学习时长”的平均值，存为 avg_study，并打印

`,
  solution: `
import pandas as pd

df = pd.read_csv("campus.csv")
n_rows, n_cols = df.shape
avg_study = df["学习时长"].mean()
print(n_rows, n_cols, round(avg_study, 2))
`,
  pytest: `
import pandas as _pd
_ref = _pd.read_csv("campus.csv")
assert 'df' in globals(), '没有找到变量 df：请用 df = pd.read_csv("campus.csv")'
assert 'n_rows' in globals() and 'n_cols' in globals(), '没有找到 n_rows / n_cols'
assert (n_rows, n_cols) == _ref.shape, f'行列数不对：应为 {_ref.shape}，你的是 {(n_rows, n_cols)}。提示：df.shape 是 (行, 列)'
assert 'avg_study' in globals(), '没有找到 avg_study'
assert abs(avg_study - _ref["学习时长"].mean()) < 1e-9, '平均学习时长不对：用 df["学习时长"].mean()'
`,
  prog: 'L10E3',
});

PyRunner($('#e4Run'), {
  title: 'iloc_ex.py',
  code: `
import pandas as pd
df = pd.read_csv("campus.csv")

# 用 iloc 取出“第 11 到第 20 个学生”（共 10 行）的“性别”和“成绩”两列，存为 sub
# 提示：第 11 个学生的位置是 10；“性别”在第 1 列，“成绩”在第 6 列（从 0 数）

sub
`,
  solution: `
import pandas as pd
df = pd.read_csv("campus.csv")

sub = df.iloc[10:20, [1, 6]]
sub
`,
  pytest: `
assert 'sub' in globals(), '没有找到变量 sub'
assert sub.shape == (10, 2), f'sub 应为 10 行 2 列，你的是 {sub.shape}'
assert list(sub.columns) == ["性别", "成绩"], f'列应为 ["性别", "成绩"]，你的是 {list(sub.columns)}'
assert list(sub.index) == list(range(10, 20)), f'行应为位置 10~19，你取到的行索引是 {list(sub.index)}。iloc 含头不含尾！'
`,
  prog: 'L10E4',
});

(() => {
  const a = colVals('月消费'), q3 = St.quantile(a, .75), md = St.median(colVals('成绩'));
  Quiz.fill($('#e5Box'), {
    q: `回到 §3 的 <code>describe()</code> 表（或自己在代码框里运行 <code>df["月消费"].describe()</code>）：<b>月消费的 75% 分位数</b>是多少元？（保留 2 位小数）`,
    answer: q3, tol: 0.01, placeholder: '例如 1234.50',
    hint: '找“75%”那一行、“月消费”那一列。',
    explain: `Q3 = ${fmt(q3, 2)}：75% 的同学每月花得比这少。（顺便：成绩的中位数是 ${fmt(md, 1)}。）`,
    prog: 'L10E5',
  });
})();
