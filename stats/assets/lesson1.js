// Lesson 1 · 描述统计与数据可视化
// 教材数据：employee data 前 10 名员工（同例 3.4 同源）、例 1.1 CPI、例 1.3 七门课成绩
const EMP = [
  // id, gender(0男1女), educ, jobcat(1职员 2保管员 3经理), salary, salbegin
  [1, 0, 15, 3, 57000, 27000], [2, 0, 16, 1, 40200, 18750], [3, 1, 12, 1, 21450, 12000], [4, 1, 8, 1, 21900, 13200],
  [5, 0, 15, 1, 45000, 21000], [6, 0, 15, 1, 32100, 13500], [7, 0, 15, 1, 36000, 18750], [8, 1, 12, 1, 21900, 9750],
  [9, 1, 15, 1, 27900, 12750], [10, 1, 12, 1, 24000, 13500],
];
const CPI = [[106.3, 104.8], [102.5, 101.4], [103.2, 102.5], [105.8, 105.3]]; // 例 1.1：A–D 市
const SCORES = { // 例 1.3 表 1.3
  计算机: [86, 81, 95, 70, 67, 82, 72, 80, 81, 77], 大学英语: [81, 98, 71, 70, 93, 86, 83, 78, 85, 81], 数学: [67, 51, 74, 78, 63, 91, 82, 75, 71, 55],
  管理学: [93, 76, 88, 66, 79, 83, 92, 78, 86, 78], 市场营销: [74, 85, 69, 90, 80, 77, 84, 91, 74, 70], 财务管理: [68, 70, 84, 73, 60, 76, 81, 88, 68, 75], 统计学: [58, 68, 73, 84, 81, 70, 69, 94, 62, 71],
};
const money = v => '$' + v.toLocaleString('en-US');

// Shared: draw one Tukey-style box plot (whiskers, ○ outliers, * extremes) centred at x.
function drawBox(P, x, data, { w = 0.5, color = 'var(--accent)', caseLabels = false } = {}) {
  const b = St.boxStats(data);
  P.seg(x, b.lo, x, b.q1, { stroke: 'var(--ink)' }); P.seg(x, b.q3, x, b.hi, { stroke: 'var(--ink)' });
  P.seg(x - w / 4, b.lo, x + w / 4, b.lo, { stroke: 'var(--ink)' }); P.seg(x - w / 4, b.hi, x + w / 4, b.hi, { stroke: 'var(--ink)' });
  P.rect(x - w / 2, b.q1, x + w / 2, b.q3, { fill: color, 'fill-opacity': .18, stroke: color, 'stroke-width': 1.5 });
  P.seg(x - w / 2, b.median, x + w / 2, b.median, { stroke: color, 'stroke-width': 3 });
  data.forEach((v, i) => {
    const lab = caseLabels ? String(i + 1) : '';
    if (b.outliers.includes(v)) { P.dot(x, v, { r: 4.5, fill: 'none', stroke: 'var(--ink)', 'stroke-width': 1.5 }); if (lab) P.text(x + 0.07, v + 0.8, lab, { 'font-size': 10, fill: 'var(--muted)' }); }
    if (b.extremes.includes(v)) { P.text(x, v, '*', { 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': 20, 'font-weight': 700 }); if (lab) P.text(x + 0.07, v + 0.8, lab, { 'font-size': 10, fill: 'var(--muted)' }); }
  });
  return b;
}

/* ================= §1 data matrix & variable attributes ================= */
(() => {
  const VARS = [
    { name: 'id', type: '整数编码', label: '员工编号', values: '唯一标识', ok: ['nominal'], init: 'scale', why: '编号只是一个“名字”，算编号的平均数毫无意义，概念上属于定类（Nominal）。' },
    { name: 'gender', type: '分类编码', label: '性别', values: '0 = 男，1 = 女', ok: ['nominal'], init: 'nominal', why: '0/1 只是类别代码，没有大小之分，属于定类（Nominal）。' },
    { name: 'educ', type: '连续数值', label: '受教育年限', values: '单位：年', ok: ['scale'], init: 'scale', why: '年数是真正的数值（定比尺度），16 年比 12 年多 4 年，差值与比值都有意义。' },
    { name: 'jobcat', type: '分类编码', label: '工作类别', values: '1 = 职员，2 = 保管员，3 = 经理', ok: ['nominal', 'ordinal'], init: 'ordinal', why: '1/2/3 是类别代码，“3 − 1 = 2”没有意义，绝不能当连续数值。（按职级可看作定序，看作定类也合理。）' },
    { name: 'salary', type: '连续数值', label: '目前工资水平', values: '单位：美元', ok: ['scale'], init: 'scale', why: '工资是连续数值（定比尺度），可以加减乘除、求平均与方差。' },
    { name: 'salbegin', type: '连续数值', label: '初始工资水平', values: '单位：美元', ok: ['scale'], init: 'scale', why: '同 salary，是连续数值（定比尺度）。' },
  ];
  const measure = VARS.map(v => v.init);
  let view = 'data', labels = false;
  const COLEXP = {
    Name: '变量名（列标题）：标识数据矩阵中的某一列，如 salary、educ。',
    Label: '中文含义：说明该变量测量的实际内容，阅读结果表时最关键。',
    Type: '存储形态：区分“连续数值”与“分类编码”。注意：分类变量也常存成数字代码。',
    Values: '编码与单位说明：对分类变量给出代码含义（0 = 男，1 = 女）；对数值变量注明计量单位。',
  };
  const scaleLabel = { scale: '📏 连续数值（定距/定比）', ordinal: '📶 定序（有序）', nominal: '🏷 定类（名义）' };
  const editor = () => {
    const head = `<div style="background:#2b3040;color:#e6ebf5;padding:5px 12px;border-radius:10px 10px 0 0;font-size:13px">📋 员工数据矩阵（n = 10 行观测样本 × p = 6 列变量）</div>`;
    if (view === 'data') {
      const lab = (j, v) => {
        if (j === 1) return labels ? (v ? '女' : '男') : v;
        if (j === 3) return labels ? ['', '职员', '保管员', '经理'][v] : v;
        if (j >= 4) return money(v);
        return v;
      };
      return head + `<table class="spss-out" style="margin:0"><tr><th>样本 i</th>${VARS.map(v => `<th>${v.name}</th>`).join('')}</tr>
        ${EMP.map((r, i) => `<tr><th>#${i + 1}</th>${r.map((v, j) => `<td>${lab(j, v)}</td>`).join('')}</tr>`).join('')}</table>`;
    }
    const opt = i => ['scale', 'ordinal', 'nominal'].map(m => `<option value="${m}" ${measure[i] === m ? 'selected' : ''}>${scaleLabel[m]}</option>`).join('');
    return head + `<table class="spss-out" style="margin:0"><tr><th>列 j</th><th>变量名</th><th>中文含义</th><th>存储形态</th><th>编码 / 单位</th><th>测量尺度</th></tr>
      ${VARS.map((v, i) => `<tr><th>${i + 1}</th><td class="l" data-exp="${COLEXP.Name}">${v.name}</td>
        <td class="l" data-exp="${COLEXP.Label}">${v.label}</td>
        <td data-exp="${COLEXP.Type}">${v.type}</td>
        <td class="l" data-exp="${COLEXP.Values}">${v.values}</td>
        <td data-exp="测量尺度：决定这个变量能参与哪些统计运算。下拉修改试试。"><select class="txt" data-i="${i}" style="font-size:12px;padding:2px 4px">${opt(i)}</select></td></tr>`).join('')}</table>`;
  };
  const render = () => {
    $('#dataWin').innerHTML = editor();
    if (view === 'var') {
      bindExplain($('#dataWin'), $('#dataExp'));
      $$('select', $('#dataWin')).forEach(s => s.addEventListener('change', () => {
        const i = +s.dataset.i, v = VARS[i]; measure[i] = s.value;
        const ok = v.ok.includes(s.value), msg = $('#dataExp');
        msg.className = 'msg ' + (ok ? 'ok' : 'bad');
        msg.innerHTML = `${ok ? '✓' : '✗'} <b>${v.name}</b>（${v.label}）设为 <b>${scaleLabel[s.value]}</b>：${ok ? v.why : (s.value === 'scale' ? `设成连续数值后，就可以对它求平均——比如“平均${v.label} = ${fmt(St.mean(EMP.map(r => r[i])), 2)}”，这个数字没有任何实际意义！` : '') + v.why}`;
      }));
    }
    $('#tabData').classList.toggle('sel', view === 'data'); $('#tabVar').classList.toggle('sel', view === 'var');
    $('#dvLabels').disabled = view !== 'data';
  };
  $('#tabData').addEventListener('click', () => { view = 'data'; render(); });
  $('#tabVar').addEventListener('click', () => { view = 'var'; render(); });
  $('#dvLabels').addEventListener('click', () => { labels = !labels; $('#dvLabels').textContent = labels ? '显示原始编码（男/女 → 0/1）' : '显示类别标签（0/1 → 男/女）'; render(); });
  render();
})();

/* ================= §2 measure sorting game ================= */
Quiz.sort($('#measureGame'), {
  zones: [{ id: 'scale', label: '📏 连续数值（定距/定比）', cls: 'a' }, { id: 'ordinal', label: '📶 定序（有序）', cls: 'c' }, { id: 'nominal', label: '🏷 定类（名义）', cls: 'b' }],
  items: [
    { text: '月工资（元）', zone: 'scale' }, { text: '身高（cm）', zone: 'scale' }, { text: '受教育年限', zone: 'scale' }, { text: '摄氏温度（℃）', zone: 'scale' },
    { text: '满意度（1 很不满意 … 5 非常满意）', zone: 'ordinal' }, { text: '学历（初中/高中/本科/研究生）', zone: 'ordinal' }, { text: '职称（助教/讲师/副教授/教授）', zone: 'ordinal' }, { text: '比赛名次', zone: 'ordinal' },
    { text: '性别（0 = 男，1 = 女）', zone: 'nominal' }, { text: '工作类别（1/2/3）', zone: 'nominal' }, { text: '所在城市', zone: 'nominal' }, { text: '血型', zone: 'nominal' },
  ],
});

/* ================= §3 mean & variance ================= */
(() => {
  let d = SCORES.数学.slice();
  const P = Plot($('#mvDots'), { w: 540, h: 270, x: [0, 100], y: [0.3, 10.7], yticks: [], xlabel: '数学成绩（分）——左右拖动圆点', m: { l: 54, b: 40 } });
  const Q = Plot($('#mvSq'), { w: 540, h: 200, x: [0.4, 10.6], y: [0, 500], xticks: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], xlabel: '学生编号', ylabel: '(x − x̄)²', m: { l: 54, b: 40 } });
  const render = () => {
    const m = St.mean(d), md = St.median(d), v = St.variance(d), s = Math.sqrt(v), dev = d.map(x => x - m);
    P.clear();
    d.forEach((x, i) => {
      const yy = i + 1;
      P.text(1, yy - 0.12, `学生${i + 1}`, { 'font-size': 10, fill: 'var(--muted)' }).setAttribute('x', 8);
      P.seg(m, yy, x, yy, { stroke: x >= m ? 'var(--accent)' : 'var(--false)', 'stroke-width': 3, 'stroke-opacity': .55 });
      const c = P.dot(x, yy, { r: 7, fill: 'var(--gold)', 'fill-opacity': .9 });
      P.draggable(c, nx => { d[i] = Math.round(nx); render(); });
    });
    P.seg(m, 0.3, m, 10.7, { stroke: 'var(--accent)', 'stroke-width': 2.5 });
    P.seg(md, 0.3, md, 10.7, { stroke: 'var(--true)', 'stroke-width': 2, 'stroke-dasharray': '6 4' });
    P.text(m + 1, 10.45, `均值 ${fmt(m, 1)}`, { fill: 'var(--accent)', 'font-weight': 700 });
    P.text(md + 1, 0.55, `中位数 ${fmt(md, 1)}`, { fill: 'var(--true)', 'font-weight': 700 });
    const sq = dev.map(e => e * e), top = Math.max(500, Math.max(...sq) * 1.12);
    Q.clear(); Q.setDomain([0.4, 10.6], [0, top]); Q.drawAxes();
    sq.forEach((q, i) => Q.rect(i + 1 - 0.32, 0, i + 1 + 0.32, q, { fill: dev[i] >= 0 ? 'var(--accent)' : 'var(--false)', opacity: .55 }));
    Q.seg(0.4, v, 10.6, v, { stroke: 'var(--gold)', 'stroke-width': 2.5, 'stroke-dasharray': '6 4' });
    Q.text(7.2, v + top * 0.03, `s² = Σ ÷ (n−1) = ${fmt(v, 1)}`, { fill: 'var(--gold)', 'font-weight': 700 });
    $('#mvTable').innerHTML = `<table class="spss-out"><caption>Statistics：数学成绩</caption>
      <tr><td class="l">N　Valid</td><td>${d.length}</td></tr><tr><td class="l">　　Missing</td><td>0</td></tr>
      <tr><td class="l">Mean</td><td class="key" data-exp="均值 = 所有成绩之和 ÷ 10 = ${St.sum(d)} ÷ 10。它是上图蓝线的位置，也是“跷跷板的支点”。">${fmt(m, 2)}</td></tr>
      <tr><td class="l">Median</td><td data-exp="中位数：排好序后正中间的值（10 个数取第 5、6 个的平均）。它不怕极端值。">${fmt(md, 2)}</td></tr>
      <tr><td class="l">Std. Deviation</td><td data-exp="标准差 s = √方差 = √${fmt(v, 2)}。单位和原数据相同（分），可以理解为“典型地离均值多远”。">${fmt(s, 3)}</td></tr>
      <tr><td class="l">Variance</td><td data-exp="样本方差 = 下图所有柱子的总高度 ${fmt(St.sum(sq), 1)} ÷ (10 − 1)。单位是“分²”，所以不太直观。">${fmt(v, 3)}</td></tr>
      <tr><td class="l">Minimum</td><td>${Math.min(...d)}</td></tr><tr><td class="l">Maximum</td><td>${Math.max(...d)}</td></tr></table>`;
    bindExplain($('#mvTable'), $('#mvExp'));
    const pos = St.sum(dev.filter(e => e > 0)), neg = St.sum(dev.filter(e => e < 0));
    $('#mvOut').className = 'msg info';
    $('#mvOut').innerHTML = `右边（蓝）偏差之和 <b>+${fmt(pos, 1)}</b>，左边（红）偏差之和 <b>${fmt(neg, 1)}</b>，合计 <b>${fmt(Math.abs(pos + neg) < 1e-9 ? 0 : pos + neg, 1)}</b>——永远为 0。
      均值与中位数相差 ${fmt(Math.abs(m - md), 1)} 分${Math.abs(m - md) > 3 ? '：<b>差得这么多，说明有极端值把均值“拽”走了</b>。' : '。'}`;
  };
  $('#mvReset').addEventListener('click', () => { d = SCORES.数学.slice(); render(); });
  $('#mvTypo').addEventListener('click', () => { d = SCORES.数学.slice(); d[5] = 9; render(); });
  $('#mvSame').addEventListener('click', () => { d = d.map(v => Math.round(75 + (v - 75) * 0.2)); render(); });
  render();
})();

/* ================= §4 covariance & correlation ================= */
(() => {
  let pts, dom, mode = 'book';
  const P = Plot($('#cvPlot'), { w: 460, h: 400, x: [100, 108], y: [99, 107], m: { l: 50, b: 42 } });
  const presets = {
    book: () => ({ pts: CPI.map(p => p.slice()), dom: [[100, 108], [99, 107]], xl: '消费者物价指数 CPI', yl: '商品零售价格指数' }),
    pos: () => gen(0.85), none: () => gen(0), neg: () => gen(-0.8),
    curve: () => { const rng = RNG(Date.now() % 1e6); return { pts: Array.from({ length: 21 }, (_, i) => { const x = 10 + i * 4; return [x, Math.round((88 - (x - 50) ** 2 / 20 + rng.normal(0, 3)) * 10) / 10]; }), dom: [[0, 100], [0, 100]], xl: 'x', yl: 'y' }; },
  };
  function gen(rho) {
    const rng = RNG(Math.floor(Math.random() * 1e9));
    return { pts: Array.from({ length: 20 }, () => { const x = rng.normal(50, 14), y = 50 + rho * (x - 50) + Math.sqrt(1 - rho * rho) * rng.normal(0, 14); return [Math.round(Math.min(97, Math.max(3, x)) * 10) / 10, Math.round(Math.min(97, Math.max(3, y)) * 10) / 10]; }), dom: [[0, 100], [0, 100]], xl: 'x', yl: 'y' };
  }
  let labs = {};
  const load = k => { mode = k; const p = presets[k](); pts = p.pts; dom = p.dom; labs = p; P.setDomain(dom[0], dom[1]); render(); };
  const render = () => {
    const unit = $('#cvUnit').checked ? 10 : 1;
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), mx = St.mean(xs), my = St.mean(ys), n = pts.length;
    P.svg.querySelector('.axes').innerHTML = '';
    P.drawAxes();
    P.clear();
    let posA = 0, negA = 0;
    pts.forEach(([x, y]) => {
      const a = (x - mx) * (y - my), c = a >= 0 ? 'var(--accent)' : 'var(--false)';
      if (a >= 0) posA += a; else negA += a;
      P.rect(mx, my, x, y, { fill: c, 'fill-opacity': .13, stroke: c, 'stroke-opacity': .5 });
    });
    P.seg(mx, dom[1][0], mx, dom[1][1], { stroke: 'var(--muted)', 'stroke-dasharray': '5 4' });
    P.seg(dom[0][0], my, dom[0][1], my, { stroke: 'var(--muted)', 'stroke-dasharray': '5 4' });
    P.text(mx, dom[1][1] - (dom[1][1] - dom[1][0]) * 0.03, ' x̄', { fill: 'var(--muted)' });
    P.text(dom[0][1] - (dom[0][1] - dom[0][0]) * 0.06, my, 'ȳ', { fill: 'var(--muted)', dy: -4 });
    pts.forEach((p, i) => {
      const c = P.dot(p[0], p[1], { r: 7, fill: 'var(--gold)', 'fill-opacity': .95, stroke: '#fff' });
      P.draggable(c, (x, y) => { pts[i] = [Math.round(x * 10) / 10, Math.round(y * 10) / 10]; render(); });
      if (mode === 'book') P.text(p[0], p[1], ' ' + 'ABCD'[i] + '市', { dx: 8, dy: -8, 'font-size': 12, 'font-weight': 700 });
    });
    const xu = xs.map(v => v * unit), vx = St.variance(xu), vy = St.variance(ys), cv = St.cov(xu, ys);
    const okR = vx > 0 && vy > 0, r = okR ? cv / Math.sqrt(vx * vy) : NaN, p = okR ? St.corrTest(r, n).p : NaN;
    const vn = mode === 'book' ? ['CPI', '零售价格'] : ['x', 'y'];
    $('#cvTable').innerHTML = `
      <table class="spss-out"><caption>Inter-Item Covariance Matrix${unit > 1 ? '（x 已 ×10）' : ''}</caption>
        <tr><th></th><th>${vn[0]}</th><th>${vn[1]}</th></tr>
        <tr><td class="l">${vn[0]}</td><td data-exp="对角线是方差：x 自己和自己的协方差。">${fmt(vx, 3)}</td><td class="key" data-exp="协方差 = 所有矩形带符号面积之和 ÷ (n−1) = (${fmt(posA * unit, 2)} ${negA < 0 ? '− ' + fmt(-negA * unit, 2) : '+ 0'}) ÷ ${n - 1}。正 → 同向变化；负 → 反向变化。它的大小受单位影响。">${fmt(cv, 3)}</td></tr>
        <tr><td class="l">${vn[1]}</td><td data-exp="协方差矩阵是对称的：Cov(x,y) = Cov(y,x)。">${fmt(cv, 3)}</td><td data-exp="y 的方差。">${fmt(vy, 3)}</td></tr></table>
      <table class="spss-out"><caption>Correlations</caption>
        <tr><th></th><th></th><th>${vn[0]}</th><th>${vn[1]}</th></tr>
        <tr><td class="l" rowspan="3">${vn[0]}</td><td class="l">Pearson Correlation</td><td>1</td><td class="key" data-exp="相关系数 r = 协方差 ÷ (s_x · s_y)，范围 −1 ~ +1，与单位无关。${mode === 'book' ? '教材表 1.7 中为 0.972。' : ''}">${okR ? fmt(r, 3) + (p < 0.05 ? '*' : '') : '—'}</td></tr>
        <tr><td class="l">Sig. (2-tailed)</td><td></td><td data-exp="检验“总体相关系数 = 0”的 p 值。&lt; 0.05 → 相关显著（通常在 r 旁边标 *）。注意：n 很小时，即使 r 很大也可能不显著。">${okR ? fmtP(p) : '—'}</td></tr>
        <tr><td class="l">N</td><td>${n}</td><td>${n}</td></tr></table>`;
    bindExplain($('#cvTable'), $('#cvExp'));
    const out = $('#cvOut');
    if (!okR) { out.className = 'msg warn'; out.innerHTML = '某个变量的所有值都一样（方差 = 0），相关系数无法计算。把点拖开一点。'; return; }
    out.className = 'msg ' + (Math.abs(r) >= 0.7 ? 'ok' : 'info');
    out.innerHTML = `蓝色矩形面积 <b>+${fmt(posA * unit, 2)}</b>，红色 <b>${fmt(negA * unit, 2)}</b>，合计 ${fmt((posA + negA) * unit, 2)} ÷ ${n - 1} = 协方差 <b>${fmt(cv, 3)}</b>；
      r = ${fmt(cv, 3)} ÷ (${fmt(Math.sqrt(vx), 3)} × ${fmt(Math.sqrt(vy), 3)}) = <b>${fmt(r, 3)}</b>，
      ${Math.abs(r) >= 0.7 ? '强' : Math.abs(r) >= 0.4 ? '中等' : Math.abs(r) >= 0.2 ? '弱' : '几乎没有'}${r >= 0 ? '正' : '负'}相关。${mode === 'curve' ? ' <b>但看图——关系其实非常强，只是不是直线！</b>' : ''}`;
  };
  $$('[data-cv]').forEach(b => b.addEventListener('click', () => { $$('[data-cv]').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); load(b.dataset.cv); }));
  $('#cvUnit').addEventListener('change', render);
  load('book');
})();

/* ================= §5 box plots ================= */
(() => {
  const names = Object.keys(SCORES);
  let data = Object.fromEntries(names.map(k => [k, SCORES[k].slice()])), sel = '数学';
  const P = Plot($('#bxPlot'), { w: 620, h: 400, x: [0.3, 7.7], y: [20, 115], xticks: [], ylabel: '成绩（分）', m: { l: 50, b: 30 } });
  names.forEach(k => hel('button', { class: 'btn small' + (k === sel ? ' sel' : ''), 'data-k': k, onclick: e => { sel = k; $$('#bxPick button').forEach(b => b.classList.toggle('sel', b.dataset.k === k)); render(); } }, k, $('#bxPick')));
  const render = () => {
    P.clear();
    names.forEach((k, i) => {
      const x = i + 1, on = k === sel;
      drawBox(P, x, data[k], { w: 0.45, color: on ? 'var(--gold)' : PALETTE[0], caseLabels: true });
      P.text(x, 23, k, { 'text-anchor': 'middle', 'font-weight': on ? 700 : 400, fill: on ? 'var(--gold)' : 'var(--ink)' });
    });
    const i0 = names.indexOf(sel) + 1;
    data[sel].forEach((v, j) => {
      const c = P.dot(i0 + 0.34 + (j % 2) * 0.08, v, { r: 5, fill: 'var(--gold)', 'fill-opacity': .9, stroke: '#fff' });
      P.draggable(c, (x, y) => { data[sel][j] = Math.round(y); render(); });
    });
    const b = St.boxStats(data[sel]);
    const sds = names.map(k => [k, St.sd(data[k])]).sort((a, c) => a[1] - c[1]);
    const iqrs = names.map(k => [k, St.boxStats(data[k]).iqr]).sort((a, c) => a[1] - c[1]);
    $('#bxOut').className = 'msg info';
    $('#bxOut').innerHTML = `<b>${sel}</b>：中位数 ${fmt(b.median, 1)}，Q1 = ${fmt(b.q1, 2)}，Q3 = ${fmt(b.q3, 2)}，IQR = ${fmt(b.iqr, 2)}；
      须线范围 ${b.lo}–${b.hi}；○ 异常值：${b.outliers.length ? b.outliers.join('、') : '无'}；* 极端值：${b.extremes.length ? b.extremes.join('、') : '无'}。<br>
      全部 7 门课中，按标准差：<b>${sds[sds.length - 1][0]}</b> 最分散（${fmt(sds[sds.length - 1][1], 2)}），<b>${sds[0][0]}</b> 最集中（${fmt(sds[0][1], 2)}）；
      按箱子高度 IQR：${iqrs[iqrs.length - 1][0]} 最高，${iqrs[0][0]} 最矮。（教材原数据的结论：数学差异最大、市场营销差异最小。）`;
  };
  $('#bxReset').addEventListener('click', () => { data = Object.fromEntries(names.map(k => [k, SCORES[k].slice()])); render(); });
  render();
  // annotated legend
  const L = $('#bxLegend');
  const t = (x, y, s, a = {}) => { const e = el('text', Object.assign({ x, y, 'font-size': 12, fill: 'var(--ink)' }, a), L); e.textContent = s; };
  el('line', { x1: 60, y1: 40, x2: 60, y2: 80, stroke: 'var(--ink)' }, L); el('line', { x1: 60, y1: 160, x2: 60, y2: 205, stroke: 'var(--ink)' }, L);
  el('line', { x1: 48, y1: 40, x2: 72, y2: 40, stroke: 'var(--ink)' }, L); el('line', { x1: 48, y1: 205, x2: 72, y2: 205, stroke: 'var(--ink)' }, L);
  el('rect', { x: 35, y: 80, width: 50, height: 80, fill: 'var(--accent-soft)', stroke: 'var(--accent)', 'stroke-width': 1.5 }, L);
  el('line', { x1: 35, y1: 125, x2: 85, y2: 125, stroke: 'var(--accent)', 'stroke-width': 3 }, L);
  el('circle', { cx: 60, cy: 22, r: 4.5, fill: 'none', stroke: 'var(--ink)', 'stroke-width': 1.5 }, L);
  t(60, 236, '*', { 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700 });
  t(95, 26, '○ 异常值：距箱子 > 1.5 IQR'); t(95, 44, '须线顶端：非异常的最大值'); t(95, 84, 'Q3（第 75 百分位）');
  t(95, 129, '中位数（第 50 百分位）'); t(95, 164, 'Q1（第 25 百分位）'); t(95, 208, '须线底端：非异常的最小值'); t(95, 238, '* 极端值：距箱子 > 3 IQR');
  t(8, 124, 'IQR', { fill: 'var(--accent)', 'font-weight': 700 });
})();

/* ================= §6 distribution shape & summary table ================= */
(() => {
  const rng = RNG(106);
  const SHAPES = {
    sym: {
      title: '对称分布（近似正态）',
      unit: '分',
      vals: Array.from({ length: 120 }, () => Math.max(20, Math.min(98, 60 + rng.normal(0, 12)))),
      note: '数据左右基本对称，<b>均值 ≈ 中位数</b>，偏度接近 0。此时“均值 ± 标准差”就能准确概括中心与离散程度。',
    },
    right: {
      title: '右偏分布（如员工工资）',
      unit: '千元',
      vals: Array.from({ length: 120 }, () => Math.min(98, 12 + Math.exp(rng.normal(2.6, 0.58)))),
      note: '右侧拖着一条长尾巴（少数高薪个体）。<b>均值被拽向右侧（均值 &gt; 中位数）</b>，偏度明显为正。此时应优先看中位数与 IQR。',
    },
    left: {
      title: '左偏分布（如简单考试）',
      unit: '分',
      vals: Array.from({ length: 120 }, () => Math.max(5, 98 - Math.exp(rng.normal(2.4, 0.6)))),
      note: '大多数人得分很高，少数人考得很低把尾巴拖向左侧。<b>均值被拉低（均值 &lt; 中位数）</b>，偏度明显为负。',
    },
    bimodal: {
      title: '双峰分布（两类人群混合）',
      unit: '分',
      vals: Array.from({ length: 120 }, (_, i) => Math.max(5, Math.min(98, (i < 60 ? 35 : 75) + rng.normal(0, 7)))),
      note: '均值和中位数都落在两个山峰中间的“低谷”里，<b>几乎没人处于平均水平</b>！遇到双峰，应该先按潜在类别拆组再分别描述。',
    },
  };
  const P = Plot($('#shPlot'), { w: 460, h: 270, x: [0, 100], y: [0, 30], xlabel: '取值', ylabel: '频数', m: { l: 44, b: 38 } });
  const skewness = arr => {
    const m = St.mean(arr), s = St.sd(arr), n = arr.length;
    return arr.reduce((a, v) => a + ((v - m) / s) ** 3, 0) * n / ((n - 1) * (n - 2));
  };
  const show = key => {
    const sh = SHAPES[key], vals = sh.vals;
    const m = St.mean(vals), md = St.median(vals), s = St.sd(vals), b = St.boxStats(vals), sk = skewness(vals);
    const bins = new Array(20).fill(0);
    vals.forEach(v => { const idx = Math.min(19, Math.max(0, Math.floor(v / 5))); bins[idx]++; });
    const top = Math.max(12, Math.max(...bins) + 4);
    P.setDomain([0, 100], [0, top]); P.drawAxes(); P.clear();
    bins.forEach((c, i) => {
      if (c) P.rect(i * 5 + 0.3, 0, (i + 1) * 5 - 0.3, c, { fill: 'var(--accent)', opacity: .55, stroke: 'var(--accent)', 'stroke-width': 1 });
    });
    P.seg(m, 0, m, top * 0.94, { stroke: 'var(--accent)', 'stroke-width': 2.8 });
    P.seg(md, 0, md, top * 0.84, { stroke: 'var(--true)', 'stroke-width': 2.5, 'stroke-dasharray': '6 4' });
    P.text(Math.min(m + 1.5, 78), top * 0.93, `均值 ${fmt(m, 1)}`, { fill: 'var(--accent)', 'font-weight': 700, 'font-size': 12 });
    P.text(Math.max(md - 1.5, 22), top * 0.81, `中位数 ${fmt(md, 1)}`, { 'text-anchor': md <= m ? 'end' : 'start', fill: 'var(--true)', 'font-weight': 700, 'font-size': 12 });

    $('#shTable').innerHTML = `<table class="spss-out"><caption>描述统计汇总表：${sh.title}</caption>
      <tr><td class="l">N（样本量）</td><td>${vals.length}</td></tr>
      <tr><td class="l">Mean（均值）</td><td class="key" data-exp="算术平均数。容易受长尾或极端值牵引：右偏时偏大，左偏时偏小。">${fmt(m, 2)} ${sh.unit}</td></tr>
      <tr><td class="l">Median（中位数）</td><td class="key" data-exp="第 50 百分位数。把排序后的数据一分为二，不受极端值影响。">${fmt(md, 2)} ${sh.unit}</td></tr>
      <tr><td class="l">Std. Deviation（标准差）</td><td data-exp="围绕均值的平均偏离幅度。对称分布时与均值配对使用。">${fmt(s, 2)}</td></tr>
      <tr><td class="l">IQR（四分位距 Q3 − Q1）</td><td data-exp="中间 50% 数据的跨度（${fmt(b.q1, 1)} ~ ${fmt(b.q3, 1)}）。偏态分布时与中位数配对使用。">${fmt(b.iqr, 2)}</td></tr>
      <tr><td class="l">Skewness（偏度）</td><td class="key" data-exp="衡量分布不对称的方向与程度：≈ 0 对称；&gt; 0 右偏（长尾在右）；&lt; 0 左偏（长尾在左）。">${fmt(sk, 2)}</td></tr>
      <tr><td class="l">Min ~ Max</td><td>${fmt(Math.min(...vals), 1)} ~ ${fmt(Math.max(...vals), 1)}</td></tr></table>`;
    bindExplain($('#shTable'), $('#shExp'));
    $('#shOut').className = 'msg ' + (Math.abs(sk) > 0.6 || key === 'bimodal' ? 'warn' : 'ok');
    $('#shOut').innerHTML = sh.note;
  };
  $$('[data-sh]').forEach(b => b.addEventListener('click', () => {
    $$('[data-sh]').forEach(x => x.classList.remove('sel')); b.classList.add('sel');
    show(b.dataset.sh);
  }));
  show('sym');
})();

/* ================= exercises ================= */
Quiz.mcqList($('#e1Box'), [
  { q: '“顾客满意度：1 = 很不满意 … 5 = 非常满意”', options: ['定类（名义）', '定序（有序）', '连续数值（定距/定比）'], answer: 1, explain: '有顺序，但“很不满意→不满意”和“一般→比较满意”的间隔未必相等。' },
  { q: '“所在省份”（用 1–34 的代码存储）', options: ['定类（名义）', '定序（有序）', '连续数值（定距/定比）'], answer: 0, explain: '代码之间没有大小顺序。' },
  { q: '“月收入（元）”', options: ['定类（名义）', '定序（有序）', '连续数值（定距/定比）'], answer: 2, explain: '真正的数值（定比尺度），可以求平均、方差和倍数。' },
  { q: '“员工编号 id”', options: ['定类（名义）', '定序（有序）', '连续数值（定距/定比）'], answer: 0, explain: '编号只是名字，算它的平均值没有意义。' },
], 'L1E1');

(() => {
  let right = 0, answered = false;
  const gen = () => {
    const rng = RNG(Math.floor(Math.random() * 1e9));
    const rho = rng.pick([-0.95, -0.7, -0.4, 0, 0.4, 0.7, 0.95]);
    const pts = Array.from({ length: 40 }, () => { const x = rng.normal(0, 1); return [x, rho * x + Math.sqrt(1 - rho * rho) * rng.normal(0, 1)]; });
    const r = St.corr(pts.map(p => p[0]), pts.map(p => p[1]));
    const cands = [-0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9];
    const correct = cands.reduce((a, c) => (Math.abs(c - r) < Math.abs(a - r) ? c : a));
    const opts = rng.shuffle([correct, ...rng.shuffle(cands.filter(c => Math.abs(c - correct) >= 0.55)).slice(0, 3)]);
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const P = Plot($('#e2Plot'), { w: 320, h: 300, x: [Math.min(...xs) - 0.3, Math.max(...xs) + 0.3], y: [Math.min(...ys) - 0.3, Math.max(...ys) + 0.3], xticks: [], yticks: [], m: { l: 16, b: 16, t: 10, r: 10 } });
    pts.forEach(([x, y], i) => { const c = P.dot(x, y, { r: 4.5, fill: 'var(--accent)' }); c.classList.add('pop'); c.style.animationDelay = i * 0.01 + 's'; });
    answered = false;
    const box = $('#e2Opts'); box.innerHTML = '<b style="margin-right:6px">r 最接近：</b>';
    $('#e2Msg').className = 'msg'; $('#e2Msg').innerHTML = '';
    opts.forEach(o => hel('button', {
      class: 'btn', onclick: e => {
        if (answered) return;
        answered = true;
        const ok = o === correct;
        e.currentTarget.classList.add('choice', ok ? 'right' : 'wrongc');
        if (ok) right++;
        $('#e2Msg').className = 'msg ' + (ok ? 'ok' : 'bad');
        $('#e2Msg').innerHTML = `${ok ? '✓ 对！' : `✗ 应选 ${correct.toFixed(1)}。`} 这张图的实际 r = <b>${fmt(r, 3)}</b>。${ok ? '' : '提示：先看点是往右上还是右下走（正负），再看点云是“细长”还是“圆胖”（强弱）。'}`;
        $('#e2Score').textContent = `已答对 ${right} 次`;
        if (right >= 3) Progress.mark('L1E2');
      },
    }, o.toFixed(1), box));
  };
  $('#e2New').addEventListener('click', gen);
  gen();
})();

(() => {
  const ok = { n: false, m: false };
  const gen = () => {
    const rng = RNG(Math.floor(Math.random() * 1e9));
    let data, b, opts;
    for (let tries = 0; ; tries++) {
      need(tries < 200, 'E3: could not generate a box plot with distinct options');
      data = Array.from({ length: 15 }, () => Math.round(rng.normal(70, 7)));
      const b0 = St.boxStats(data), k = rng.int(0, 3);
      for (let j = 0; j < k; j++) data.push(Math.round(rng.pick([b0.q3 + rng.uniform(1.8, 5) * b0.iqr, b0.q1 - rng.uniform(1.8, 5) * b0.iqr])));
      b = St.boxStats(data);
      opts = [b.median, b.q1, b.q3, Math.max(...data)].map(v => Math.round(v));
      if (new Set(opts).size === 4 && b.iqr > 0) break;
    }
    const lo = Math.min(...data), hi = Math.max(...data), pad = (hi - lo) * 0.1 + 2;
    const P = Plot($('#e3Plot'), { w: 340, h: 340, x: [0, 2], y: [lo - pad, hi + pad], xticks: [], ylabel: '得分', m: { l: 50, b: 20 } });
    drawBox(P, 1, data, { w: 0.6, color: 'var(--teal)' });
    ok.n = ok.m = false;
    const q = $('#e3Q'); q.innerHTML = '';
    const nOut = b.outliers.length + b.extremes.length;
    const ask = (text, labels, right, key, why) => {
      const box = hel('div', { style: 'margin:8px 0' }, `<p style="margin:4px 0"><b>${text}</b></p>`, q);
      const bar = hel('div', { class: 'toolbar' }, '', box), msg = hel('div', { class: 'msg' }, '', box);
      labels.forEach((o, i) => hel('button', {
        class: 'btn small', onclick: e => {
          $$('button', bar).forEach(x => x.classList.remove('choice', 'right', 'wrongc'));
          if (i === right) { e.currentTarget.classList.add('choice', 'right'); msg.className = 'msg ok'; msg.innerHTML = '✓ ' + why; ok[key] = true; if (ok.n && ok.m) Progress.mark('L1E3'); }
          else { e.currentTarget.classList.add('choice', 'wrongc'); msg.className = 'msg bad'; msg.textContent = '✗ 再看看图。'; }
        },
      }, o, bar));
    };
    ask('① 图中一共有几个 ○ 或 * 点？', ['0', '1', '2', '3'], Math.min(nOut, 3), 'n', `共 ${nOut} 个（○ ${b.outliers.length} 个，* ${b.extremes.length} 个）。`);
    const sh = rng.shuffle([0, 1, 2, 3]);
    ask('② 中位数大约是多少？', sh.map(i => String(opts[i])), sh.indexOf(0), 'm', `中位数是箱子中间那条粗线，约 ${fmt(b.median, 1)}。另外几个选项分别是 Q1、Q3 和最大值。`);
  };
  $('#e3New').addEventListener('click', gen);
  gen();
})();

Quiz.tf($('#e4Box'), [
  { s: '协方差 = 120 的一对变量，一定比协方差 = 2 的一对变量关系更强。', a: false, why: '协方差受单位影响，比较关系强弱要看相关系数 r。' },
  { s: '相关系数 r = 0，说明两个变量之间没有任何关系。', a: false, why: 'r 只衡量直线关系，U 形关系的 r 也可能接近 0。' },
  { s: '把工资单位从“美元”换成“千美元”，工资与受教育年限的相关系数不变。', a: true, why: 'r 是去掉单位后的协方差，单位变换不影响它。' },
  { s: '箱线图的箱子里装着中间 50% 的数据。', a: true, why: '箱子从 Q1（25%）到 Q3（75%）。' },
  { s: '在统计数据矩阵中，每一行代表一个变量，每一列代表一个观测样本。', a: false, why: '正好相反：数据矩阵中<b>一行 = 一个观测样本（个案）</b>，<b>一列 = 一个变量</b>。' },
], 'L1E4');

Quiz.fill($('#e5Box'), { answer: 6.67, tol: 0.011, placeholder: '例如 3.14', explain: '均值 = 5；偏差 −3, −1, 1, 3；平方 9, 1, 1, 9，和为 20；20 ÷ (4 − 1) ≈ 6.67。', prog: 'L1E5', hint: '先求均值，再算每个数与均值之差的平方，加起来除以 n − 1 = 3。' });

Quiz.mcqList($('#e6Box'), [
  { q: '某公司月薪汇总表显示：均值 = 18,500 元，中位数 = 11,200 元，偏度 = +2.4。最合理的解读是？', options: ['数据呈右偏分布（少数高薪拉高了均值），宜用中位数与 IQR 描述典型水平', '数据左右完全对称，均值和中位数可以互换', '数据呈左偏分布，说明大多数人薪资高于 18,500 元', '说明数据录入一定有错误，必须删除高薪样本'], answer: 0, explain: '偏度 > 0 且均值明显大于中位数，是典型的右偏分布；中位数与四分位距更能反映普通员工的典型水平。' },
  { q: '想比较两对单位完全不同的变量（如“身高 cm 与体重 kg” vs “收入千元与消费元”）谁的线性关系更强，应该看？', options: ['样本方差 s²', '样本协方差 Cov(x, y)', '相关系数 r', '四分位距 IQR'], answer: 2, explain: '协方差受量纲影响，相关系数 r 去掉了单位并落在 [−1, 1]，适合跨单位比较强弱。' },
  { q: '箱线图中某样本点被标为 *（极端值），它距离箱子上下沿（Q1 或 Q3）超过了多少？', options: ['0.5 个 IQR', '1.0 个 IQR', '1.5 个 IQR', '3.0 个 IQR'], answer: 3, explain: '超过 1.5 IQR 记为 ○（异常值），超过 3 IQR 记为 *（极端值）。' },
  { q: '“摄氏温度（℃）”属于哪种测量尺度？为什么不能说“20℃ 是 10℃ 的两倍热”？', options: ['定类尺度；温度没有大小顺序', '定序尺度；温度不能做减法', '定距尺度；0℃ 不是绝对零点，差值有意义但比值无意义', '定比尺度；可以自由做除法'], answer: 2, explain: '0℃ 只是人为规定的冰点，并非没有热量；定距尺度支持加减和均值，但不支持“几倍”的比值解释。' },
], 'L1E6');
