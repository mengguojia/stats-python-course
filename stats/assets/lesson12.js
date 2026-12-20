// Lesson 12 · 因子分析
// 教材表 10.2：2015 年全国 31 个省市自治区 8 项经济指标
const VARS10 = [
  { code: 'x1', name: 'GDP', short: 'GDP' },
  { code: 'x2', name: '居民消费水平', short: '居民消费' },
  { code: 'x3', name: '固定资产投资', short: '固定投资' },
  { code: 'x4', name: '职工平均工资', short: '平均工资' },
  { code: 'x5', name: '货物周转量', short: '货物周转' },
  { code: 'x6', name: '居民消费价格指数', short: 'CPI' },
  { code: 'x7', name: '商品零售价格指数', short: '零售物价' },
  { code: 'x8', name: '工业企业主营业务总收入', short: '工业收入' },
];
const PROV10 = [
  ['北京', 23014.59, 33802.77, 7495.99, 111390, 901.41, 101.8, 98.5, 18864.90],
  ['天津', 16538.19, 24162.46, 11831.99, 80090, 2519.22, 101.7, 100.3, 27969.58],
  ['河北', 29806.11, 13030.69, 29448.27, 50921, 12007.28, 100.9, 100.2, 45648.10],
  ['山西', 12766.49, 11729.05, 14074.15, 51803, 3438.55, 100.6, 99.3, 14624.14],
  ['内蒙古', 17831.51, 17178.53, 13702.22, 57135, 4190.30, 101.1, 100.5, 18925.61],
  ['辽宁', 28669.02, 17199.80, 17917.89, 52332, 11711.92, 101.4, 100.5, 33243.29],
  ['吉林', 14063.13, 13763.91, 12705.29, 51558, 1425.35, 101.7, 99.8, 22321.96],
  ['黑龙江', 15083.67, 13402.54, 10182.95, 48881, 1545.35, 101.1, 100.1, 11719.03],
  ['上海', 25123.45, 34783.55, 6352.70, 109174, 19495.88, 102.4, 101.1, 34172.22],
  ['江苏', 70116.38, 20555.56, 46246.87, 66196, 8270.23, 101.7, 100.6, 147074.45],
  ['浙江', 42886.49, 24116.88, 27323.32, 66668, 9869.72, 101.4, 99.9, 63214.41],
  ['安徽', 22005.63, 12840.11, 24385.97, 55139, 10402.25, 101.3, 99.7, 39064.41],
  ['福建', 25979.82, 18850.19, 21301.38, 57628, 5447.49, 101.7, 99.9, 39591.28],
  ['江西', 16723.78, 12403.37, 17388.13, 50932, 3753.48, 101.5, 100.5, 32954.82],
  ['山东', 63002.33, 14578.36, 48312.44, 57270, 8418.04, 101.2, 100.2, 145628.87],
  ['河南', 37002.16, 11835.13, 35660.35, 45403, 6948.05, 101.3, 99.8, 73365.96],
  ['湖北', 29550.19, 14316.50, 26563.90, 54367, 5674.13, 101.5, 100.5, 43179.21],
  ['湖南', 28902.21, 14267.34, 25045.08, 52357, 3895.53, 101.4, 99.9, 35410.45],
  ['广东', 72812.55, 20975.70, 30343.03, 65788, 14882.21, 101.5, 99.6, 119157.86],
  ['广西', 16803.12, 11401.00, 16227.78, 52982, 4061.82, 101.5, 100.1, 20442.50],
  ['海南', 3702.76, 13575.02, 3451.22, 57600, 1181.73, 101.0, 99.8, 1661.72],
  ['重庆', 15717.27, 15139.54, 14353.24, 60543, 2709.53, 101.3, 100.2, 20902.24],
  ['四川', 30053.10, 13632.10, 25525.90, 58915, 2387.44, 101.5, 100.2, 38645.91],
  ['贵州', 10502.56, 10413.75, 10945.54, 59701, 1379.00, 101.8, 100.1, 9876.81],
  ['云南', 13619.17, 11005.41, 13500.62, 52564, 1500.27, 101.9, 100.8, 9829.69],
  ['西藏', 1026.39, 8245.76, 1295.68, 97849, 119.64, 102.0, 101.4, 136.38],
  ['陕西', 18021.86, 13087.22, 18582.24, 54994, 3263.52, 101.0, 99.8, 19690.66],
  ['甘肃', 6790.32, 10950.76, 8754.23, 52942, 2225.81, 101.6, 101.0, 8689.37],
  ['青海', 2417.05, 13611.34, 3210.63, 61090, 445.58, 102.6, 101.0, 2170.66],
  ['宁夏', 2911.77, 13815.63, 3505.45, 60380, 816.93, 101.1, 100.1, 3472.75],
  ['新疆', 9324.80, 12867.40, 10813.03, 60117, 1772.94, 100.6, 99.6, 8203.73],
];
const X10 = PROV10.map(r => r.slice(1));
const FA10 = St.factorAnalysis(X10, 3, true);
const FCOLORS = ['#3b5bdb', '#2f9e44', '#f08c00'];
const FNAMES = ['经济发展总量', '消费与收入水平', '物价水平'];

// Helper: draw an 8x8 correlation heatmap into an SVG
function drawCorrHeat(svg, R, labels, highlightIdx = null) {
  const n = R.length, cell = 32, padL = 62, padT = 32, w = padL + n * cell + 10, h = padT + n * cell + 10;
  svg.innerHTML = '';
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  svg.setAttribute('width', w); svg.setAttribute('height', h);
  for (let i = 0; i < n; i++) {
    const dim = highlightIdx && !highlightIdx.includes(i);
    el('text', { x: padL - 6, y: padT + i * cell + 20, 'text-anchor': 'end', 'font-size': 11, fill: dim ? '#bbb' : 'var(--ink)', 'font-weight': dim ? 400 : 600 }, svg).textContent = labels[i];
    el('text', { x: padL + i * cell + cell / 2, y: padT - 8, 'text-anchor': 'middle', 'font-size': 10, fill: dim ? '#bbb' : 'var(--muted)' }, svg).textContent = 'x' + (i + 1);
    for (let j = 0; j < n; j++) {
      const r = R[i][j], a = Math.min(1, Math.abs(r));
      const both = !highlightIdx || (highlightIdx.includes(i) && highlightIdx.includes(j));
      const fill = i === j ? '#eef1f6' : (r >= 0 ? `rgba(59,91,219,${(a * (both ? 0.85 : 0.15)).toFixed(2)})` : `rgba(224,49,49,${(a * (both ? 0.85 : 0.15)).toFixed(2)})`);
      el('rect', { x: padL + j * cell + 1, y: padT + i * cell + 1, width: cell - 2, height: cell - 2, rx: 4, fill }, svg);
      if (i !== j) {
        const txtCol = a > 0.55 && both ? '#fff' : (both ? 'var(--ink)' : '#bbb');
        el('text', { x: padL + j * cell + cell / 2, y: padT + i * cell + 20, 'text-anchor': 'middle', 'font-size': 9.5, fill: txtCol, 'font-family': 'var(--mono)' }, svg).textContent = r.toFixed(2).replace(/^0/, '').replace(/^-0/, '-');
      }
    }
  }
}

/* ================= §1 latent factors intuition ================= */
(() => {
  const svg = $('#s1Graph'), heat = $('#s1Heat'), info = $('#s1Info');
  // Order variables by dominant factor for clearer visual clustering
  const groups = [[0, 7, 2, 4], [1, 3], [6, 5]];
  const order = groups.flat();
  const Rord = order.map(i => order.map(j => FA10.pca.R[i][j]));
  const labOrd = order.map(i => VARS10[i].short);
  let active = 'all';

  const drawGraph = () => {
    const w = 440, h = 300;
    svg.innerHTML = '';
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.setAttribute('width', w); svg.setAttribute('height', h);
    const fx = 90, vx = 310;
    const fy = [65, 155, 240];
    const vy = order.map((_, k) => 24 + k * 36);

    // Draw edges
    order.forEach((vi, k) => {
      for (let f = 0; f < 3; f++) {
        const load = FA10.L[vi][f];
        if (Math.abs(load) < 0.30) continue;
        const on = active === 'all' || +active === f;
        const sw = Math.abs(load) >= 0.45 ? 1.5 + Math.abs(load) * 3 : 1;
        el('line', {
          x1: fx + 58, y1: fy[f], x2: vx - 58, y2: vy[k],
          stroke: FCOLORS[f], 'stroke-width': sw,
          'stroke-opacity': on ? (Math.abs(load) >= 0.45 ? 0.85 : 0.25) : 0.08,
          'stroke-dasharray': Math.abs(load) >= 0.45 ? '' : '4 3',
        }, svg);
        if (on && Math.abs(load) >= 0.45) {
          const mx = (fx + 58 + vx - 58) / 2 + (f === 1 ? 16 : -10);
          const my = (fy[f] + vy[k]) / 2;
          el('text', { x: mx, y: my - 2, 'font-size': 10, fill: FCOLORS[f], 'font-weight': 700, 'font-family': 'var(--mono)' }, svg).textContent = fmt(load, 2);
        }
      }
    });

    // Latent factor ellipses
    for (let f = 0; f < 3; f++) {
      const on = active === 'all' || +active === f;
      const g = el('g', { style: 'cursor:pointer', opacity: on ? 1 : 0.3 }, svg);
      el('ellipse', { cx: fx, cy: fy[f], rx: 62, ry: 24, fill: '#fff', stroke: FCOLORS[f], 'stroke-width': 2.5 }, g);
      el('text', { x: fx, y: fy[f] - 3, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: FCOLORS[f] }, g).textContent = `公因子 F${f + 1}`;
      el('text', { x: fx, y: fy[f] + 13, 'text-anchor': 'middle', 'font-size': 11, fill: 'var(--ink)' }, g).textContent = FNAMES[f];
      g.addEventListener('click', () => setActive(String(f)));
    }

    // Observable variable boxes
    order.forEach((vi, k) => {
      const dom = FA10.L[vi].reduce((b, v, f, a) => Math.abs(v) > Math.abs(a[b]) ? f : b, 0);
      const on = active === 'all' || +active === dom;
      el('rect', { x: vx - 58, y: vy[k] - 13, width: 136, height: 26, rx: 7, fill: on ? '#fff' : '#f4f2ec', stroke: on ? FCOLORS[dom] : '#ccc', 'stroke-width': on ? 1.8 : 1 }, svg);
      el('text', { x: vx + 10, y: vy[k] + 4, 'text-anchor': 'middle', 'font-size': 12, fill: on ? 'var(--ink)' : '#999', 'font-weight': on ? 600 : 400 }, svg).textContent = `${VARS10[vi].code} ${VARS10[vi].short}`;
    });

    const hi = active === 'all' ? null : groups[+active].map(vi => order.indexOf(vi));
    drawCorrHeat(heat, Rord, labOrd, hi);

    const descs = [
      '<b>F1（经济发展总量）</b>支配了 GDP、工业收入、固定资产投资、货物周转量 4 个指标——它们在右图左上角抱成一片深蓝色高相关块！',
      '<b>F2（消费与收入水平）</b>主要支配居民消费水平与职工平均工资（两者相关系数高达 ' + fmt(FA10.pca.R[1][3], 2) + '），反映居民富裕程度。',
      '<b>F3（物价水平）</b>主要支配商品零售价格指数与居民消费价格指数（CPI），刻画各省当年的物价变动。',
    ];
    info.innerHTML = active === 'all'
      ? '8 个表面经济指标，其实由 <b>3 个互不相关的潜在公因子</b>共同支配，解释了原始数据 <b>' + fmt(St.sum(FA10.prop) * 100, 1) + '%</b> 的总信息量。点击上方按钮或左侧椭圆可单独查看每个因子。'
      : descs[+active];
  };

  const setActive = f => {
    active = f;
    $$('button', $('#s1Btns')).forEach(b => b.classList.toggle('sel', b.dataset.f === f));
    drawGraph();
  };
  $$('button', $('#s1Btns')).forEach(b => b.addEventListener('click', () => setActive(b.dataset.f)));
  drawGraph();
})();

/* ================= §2 PCA vs FA communalities ================= */
(() => {
  const svg = $('#s2Plot');
  const upd = () => {
    const m = +$('#s2M').value;
    $('#s2MV').textContent = m;
    const fa = St.factorAnalysis(X10, m, m > 1);
    const cum = St.sum(fa.prop) * 100;
    $('#s2Stat').textContent = `前 ${m} 个因子累计解释总方差：${fmt(cum, 1)}%（特征值 λ_${m} = ${fmt(fa.pca.values[m - 1], 3)}）`;

    const w = 720, rowH = 30, padL = 138, padR = 90, padT = 26, h = padT + VARS10.length * rowH + 16;
    const barW = w - padL - padR;
    svg.innerHTML = '';
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.setAttribute('width', w); svg.setAttribute('height', h);

    // Legend
    el('rect', { x: padL, y: 4, width: 12, height: 12, rx: 3, fill: 'var(--accent)' }, svg);
    el('text', { x: padL + 16, y: 14, 'font-size': 11, fill: 'var(--ink)' }, svg).textContent = '共同度 h²（公因子解释）';
    el('rect', { x: padL + 170, y: 4, width: 12, height: 12, rx: 3, fill: '#e3dfd3' }, svg);
    el('text', { x: padL + 186, y: 14, 'font-size': 11, fill: 'var(--muted)' }, svg).textContent = '特殊方差 1−h²（独有/未解释）';
    // 0.8 threshold line
    const x80 = padL + 0.8 * barW;
    el('line', { x1: x80, x2: x80, y1: padT - 4, y2: h - 10, stroke: 'var(--gold)', 'stroke-dasharray': '4 3', 'stroke-width': 1.5 }, svg);
    el('text', { x: x80 + 3, y: padT - 6, 'font-size': 10, fill: 'var(--gold)', 'font-weight': 700 }, svg).textContent = '0.80 经验线';

    VARS10.forEach((v, i) => {
      const y = padT + i * rowH + 6, c = fa.communalities[i];
      el('text', { x: padL - 8, y: y + 14, 'text-anchor': 'end', 'font-size': 12, fill: 'var(--ink)' }, svg).textContent = `${v.code} ${v.short}`;
      el('rect', { x: padL, y, width: barW, height: 18, rx: 5, fill: '#ebe7dc' }, svg);
      el('rect', { x: padL, y, width: Math.max(0, c * barW), height: 18, rx: 5, fill: c >= 0.7 ? 'var(--accent)' : 'var(--gold)' }, svg);
      el('text', { x: padL + barW + 8, y: y + 14, 'font-size': 12, 'font-family': 'var(--mono)', fill: c >= 0.7 ? 'var(--ink)' : 'var(--false)', 'font-weight': 700 }, svg).textContent = `h²=${fmt(c, 3)}`;
    });

    const low = VARS10.filter((_, i) => fa.communalities[i] < 0.7).map(v => v.short);
    const msg = $('#s2Msg');
    msg.className = 'msg ' + (m === 3 ? 'ok' : (m < 3 ? 'warn' : 'info'));
    msg.innerHTML = m === 3
      ? `<b>教材默认提取 3 个因子（特征值均 &gt; 1）：</b>累计解释 <b>86.7%</b> 方差，8 个指标里 7 个共同度在 0.79 以上（仅货物周转量 0.629 略低），浓缩效果与信息保留达到最佳平衡。`
      : m < 3
        ? `只提 ${m} 个因子时，${low.join('、')} 的共同度偏低（大量信息落进了特殊因子 ε，丢失过多）。`
        : `提 ${m} 个因子虽然共同度更高，但第 ${m} 个因子的特征值只有 ${fmt(fa.pca.values[m - 1], 3)}（&lt; 1，解释力不如单个原始指标），失去降维意义。`;
  };
  $('#s2M').addEventListener('input', upd);
  upd();
})();

/* ================= §3 KMO & Bartlett lab ================= */
(() => {
  const Z0 = St.standardize(X10);
  const rng = RNG(1012);
  const NOISE = Z0.map(r => r.map(() => rng.normal(0, 1)));
  // A strongly structured 3-factor dataset (n=80, p=8) for "强结构" preset
  const STRONG = (() => {
    const r2 = RNG(2026), rows = [];
    for (let i = 0; i < 80; i++) {
      const f1 = r2.normal(), f2 = r2.normal(), f3 = r2.normal();
      rows.push([
        0.92 * f1 + 0.3 * r2.normal(), 0.90 * f1 + 0.35 * r2.normal(), 0.88 * f1 + 0.4 * r2.normal(),
        0.91 * f2 + 0.3 * r2.normal(), 0.89 * f2 + 0.35 * r2.normal(), 0.86 * f2 + 0.4 * r2.normal(),
        0.90 * f3 + 0.35 * r2.normal(), 0.88 * f3 + 0.4 * r2.normal(),
      ]);
    }
    return rows;
  })();

  let mode = 'mix';
  const render = () => {
    let X, n, title;
    if (mode === 'strong') {
      X = STRONG; n = STRONG.length; title = '强结构问卷模拟数据（n=80）';
    } else {
      const w = +$('#s3Noise').value / 100;
      $('#s3NoiseV').textContent = Math.round(w * 100) + '%';
      X = Z0.map((r, i) => r.map((v, j) => (1 - w) * v + w * NOISE[i][j]));
      n = X.length;
      title = w === 0 ? '教材表 10.2 原数据（n=31）' : `教材数据 + ${Math.round(w * 100)}% 独立噪声（n=31）`;
    }
    const R = St.corrMatrix(X), kmo = St.kmo(R), bt = St.bartlett(R, n);
    drawCorrHeat($('#s3Heat'), R, VARS10.map(v => v.short));

    const kmoGrade = kmo >= 0.9 ? '非常适合' : kmo >= 0.8 ? '适合' : kmo >= 0.7 ? '一般，可以做' : kmo >= 0.6 ? '勉强可以做' : kmo >= 0.5 ? '不太适合' : '不适合！';
    $('#s3Table').innerHTML = `
      <table class="spss-out"><caption>KMO and Bartlett's Test（${title}）</caption>
        <tr><th colspan="2" class="l">Kaiser-Meyer-Olkin Measure of Sampling Adequacy.</th><td class="key" data-exp="<b>KMO 统计量 = ${fmt(kmo, 3)}</b>（${kmoGrade}）。底线是 &gt; 0.6；如果 &lt; 0.5，说明变量间共同信息太少，不建议做因子分析。">${fmt(kmo, 3)}</td></tr>
        <tr><td class="l" rowspan="3">Bartlett's Test of Sphericity</td><td class="l">Approx. Chi-Square</td><td data-exp="巴特利特球形检验的近似卡方值。变量相关性越强，卡方值越大。">${fmt(bt.chi2, 3)}</td></tr>
        <tr><td class="l">df</td><td data-exp="自由度 = p(p−1)/2 = 8×7/2 = 28（即相关矩阵非对角线元素个数）。">${bt.df}</td></tr>
        <tr><td class="l">Sig.</td><td class="key" data-exp="<b>球形检验 p 值 = ${fmtP(bt.p)}</b>。原假设 H₀ 是“所有变量互不相关（相关阵为单位阵）”。需要 Sig. &lt; 0.05 才能通过安检。">${bt.p < 0.0005 ? '.000' : fmtP(bt.p)}</td></tr>
      </table>`;
    bindExplain($('#s3Table'), $('#s3Exp'));

    const pass = kmo > 0.6 && bt.p < 0.05;
    const vd = $('#s3Verdict');
    vd.className = 'msg ' + (kmo >= 0.7 && bt.p < 0.05 ? 'ok' : pass ? 'warn' : 'bad');
    vd.innerHTML = pass
      ? `<b>安检通过${kmo < 0.7 ? '（勉强过线）' : ''}：</b>KMO = <b>${fmt(kmo, 3)}</b>（&gt; 0.6，${kmoGrade}），且 Bartlett Sig. = <b>${fmtP(bt.p)}</b>（&lt; 0.05），可以继续提取公因子。`
      : `<b>安检未通过 ✗：</b>KMO = <b>${fmt(kmo, 3)}</b>${kmo <= 0.6 ? '（≤ 0.6）' : ''}，Bartlett Sig. = <b>${fmtP(bt.p)}</b>${bt.p >= 0.05 ? '（≥ 0.05，无法拒绝“变量互不相关”）' : ''}。指标间抱团太弱，不宜强行做因子分析！`;
  };

  $('#s3Noise').addEventListener('input', () => { mode = 'mix'; render(); });
  $('#s3Book').addEventListener('click', () => { mode = 'mix'; $('#s3Noise').value = 0; render(); });
  $('#s3Strong').addEventListener('click', () => { mode = 'strong'; render(); });
  $('#s3Weak').addEventListener('click', () => { mode = 'mix'; $('#s3Noise').value = 100; render(); });
  render();
})();

/* ================= §4 interactive 2D factor rotation ================= */
(() => {
  // 6 school subjects with clear 2-factor structure, initially rotated 38° away from axes (like unrotated PCA)
  const SUBJ = ['数学', '物理', '逻辑', '语文', '英语', '历史'];
  const TRUE_L = [[0.92, 0.12], [0.89, 0.18], [0.85, 0.24], [0.14, 0.91], [0.20, 0.87], [0.11, 0.84]];
  const initDeg = -38 * Math.PI / 180;
  const rotMat = a => [[Math.cos(a), -Math.sin(a)], [Math.sin(a), Math.cos(a)]];
  const L0 = St.mul(TRUE_L, rotMat(initDeg));
  const VMAX = St.varimax(L0);
  // Find exact Varimax angle relative to L0 (atan2 of rotation matrix)
  const autoDeg = Math.round(Math.atan2(VMAX.R[1][0], VMAX.R[0][0]) * 180 / Math.PI);

  const P = Plot($('#s4Plot'), { w: 360, h: 360, x: [-1.15, 1.15], y: [-1.15, 1.15], xticks: [-1, -0.5, 0, 0.5, 1], yticks: [-1, -0.5, 0, 0.5, 1], m: { l: 40, r: 16, t: 16, b: 36 } });

  const render = () => {
    const deg = +$('#s4Ang').value;
    $('#s4AngV').textContent = deg + '°';
    const th = deg * Math.PI / 180, c = Math.cos(th), s = Math.sin(th);
    // Rotate axes by +th -> coordinates in new basis: a1' = c*a1 + s*a2, a2' = -s*a1 + c*a2
    const Lr = L0.map(([x, y]) => [c * x + s * y, -s * x + c * y]);
    const ssq1 = St.sum(Lr.map(r => r[0] ** 2)), ssq2 = St.sum(Lr.map(r => r[1] ** 2));
    // Varimax criterion: sum of column variances of squared loadings
    const colVar = j => { const sq = Lr.map(r => r[j] ** 2), m = St.mean(sq); return St.mean(sq.map(v => (v - m) ** 2)); };
    const vScore = colVar(0) + colVar(1);

    P.clear();
    // Unit circle
    el('circle', { cx: P.sx(0), cy: P.sy(0), r: P.sx(1) - P.sx(0), fill: 'none', stroke: '#e3dfd3', 'stroke-dasharray': '3 3' }, P.layer);
    // Original axes (light dashed)
    P.seg(-1.1, 0, 1.1, 0, { stroke: '#bbb', 'stroke-dasharray': '5 4' });
    P.seg(0, -1.1, 0, 1.1, { stroke: '#bbb', 'stroke-dasharray': '5 4' });
    // Rotated axes
    P.seg(-1.08 * c, -1.08 * s, 1.08 * c, 1.08 * s, { stroke: 'var(--accent)', 'stroke-width': 2.5 });
    P.seg(1.08 * s, -1.08 * c, -1.08 * s, 1.08 * c, { stroke: 'var(--gold)', 'stroke-width': 2.5 });
    P.text(1.0 * c, 1.0 * s + 0.06, "F1'", { fill: 'var(--accent)', 'font-weight': 700, 'text-anchor': 'middle' });
    P.text(-1.0 * s, 1.0 * c + 0.06, "F2'", { fill: 'var(--gold)', 'font-weight': 700, 'text-anchor': 'middle' });

    // Variable points (fixed in space!) and projections onto rotated axes
    const lblOff = [[0.06, 0.08], [0.07, -0.02], [0.06, -0.10], [0.05, 0.08], [0.06, 0.0], [-0.18, -0.06]];
    L0.forEach(([x, y], i) => {
      const [u, v] = Lr[i];
      const col = i < 3 ? 'var(--accent)' : 'var(--gold)';
      // Projection onto F1' axis
      P.seg(x, y, u * c, u * s, { stroke: col, 'stroke-opacity': 0.25, 'stroke-dasharray': '2 2' });
      P.dot(x, y, { r: 6, fill: col });
      P.text(x + lblOff[i][0], y + lblOff[i][1], SUBJ[i], { fill: 'var(--ink)', 'font-weight': 600, 'font-size': 12 });
    });

    const cellCls = v => Math.abs(v) >= 0.6 ? 'key' : (Math.abs(v) < 0.3 ? 'muted' : '');
    let rows = Lr.map(([u, v], i) => {
      const h2 = u * u + v * v;
      return `<tr><td class="l">${SUBJ[i]}</td><td class="${cellCls(u)}">${fmt(u, 3)}</td><td class="${cellCls(v)}">${fmt(v, 3)}</td><td>${fmt(h2, 3)}</td></tr>`;
    }).join('');
    $('#s4Table').innerHTML = `
      <table class="spss-out"><caption>旋转后载荷矩阵（θ = ${deg}°）</caption>
        <tr><th>科目</th><th>F1'（蓝轴）</th><th>F2'（橙轴）</th><th>共同度 h²</th></tr>
        ${rows}
        <tr style="font-weight:700;background:#f7f5ef"><td class="l">平方和（方差贡献）</td><td>${fmt(ssq1, 3)}</td><td>${fmt(ssq2, 3)}</td><td>${fmt(ssq1 + ssq2, 3)}</td></tr>
      </table>`;

    const clearCount = Lr.filter(([u, v]) => (Math.abs(u) >= 0.7 && Math.abs(v) <= 0.3) || (Math.abs(v) >= 0.7 && Math.abs(u) <= 0.3)).length;
    const msg = $('#s4Msg');
    msg.className = 'msg ' + (clearCount === 6 ? 'ok' : 'info');
    msg.innerHTML = clearCount === 6
      ? `<b>黑白分明！</b>6 门课全部“一边倒”：数学/物理/逻辑紧紧贴在一条轴上，语文/英语/历史贴在另一条轴上，一眼就能命名为<b>“理科逻辑因子”</b>和<b>“文科语言因子”</b>！（注意：右侧共同度 h² 和总方差 ${fmt(ssq1 + ssq2, 3)} 从头到尾纹丝未动。）`
      : `当前有 <b>${clearCount}/6</b> 门课载荷分化清晰（两极分化指标 = ${fmt(vScore, 3)}）。试着把滑块转到 <b>${autoDeg}°</b> 左右，或直接点“一键 Varimax 旋转”。`;
  };

  $('#s4Ang').addEventListener('input', render);
  $('#s4Auto').addEventListener('click', () => { $('#s4Ang').value = autoDeg; render(); });
  $('#s4Reset').addEventListener('click', () => { $('#s4Ang').value = 0; render(); });
  render();
})();

/* ================= §5 Textbook SPSS tables & naming game ================= */
(() => {
  let rotated = true;
  const drawTables = () => {
    const L = rotated ? FA10.L : FA10.unrotated;
    // Sort by size (SPSS Options -> Sorted by size) when rotated
    const idx = [...Array(VARS10.length).keys()];
    if (rotated) {
      idx.sort((a, b) => {
        const da = L[a].reduce((k, v, j, arr) => Math.abs(v) > Math.abs(arr[k]) ? j : k, 0);
        const db = L[b].reduce((k, v, j, arr) => Math.abs(v) > Math.abs(arr[k]) ? j : k, 0);
        return da !== db ? da - db : Math.abs(L[b][db]) - Math.abs(L[a][da]);
      });
    }
    const rows = idx.map(i => {
      const cells = L[i].map((v, f) => {
        const big = Math.abs(v) >= 0.6;
        const exp = big
          ? `<b>高载荷！</b>${VARS10[i].name} 与第 ${f + 1} 个公因子的相关系数为 ${fmt(v, 3)}，说明它是命名 F${f + 1} 的核心依据。`
          : `${VARS10[i].name} 在 F${f + 1} 上的载荷为 ${fmt(v, 3)}（绝对值较小，关联较弱）。`;
        return `<td class="${big ? 'key' : ''}" data-exp="${exp}">${fmt(v, 3)}</td>`;
      }).join('');
      return `<tr><td class="l">${VARS10[i].name}</td>${cells}</tr>`;
    }).join('');

    $('#s5LoadTable').innerHTML = `
      <table class="spss-out"><caption>${rotated ? 'Rotated Component Matrix（表 10.10，按大小排序）' : 'Component Matrix（表 10.6，旋转前）'}</caption>
        <tr><th>原始指标</th><th>Component 1</th><th>Component 2</th><th>Component 3</th></tr>
        ${rows}
      </table>`;
    bindExplain($('#s5LoadTable'), $('#s5LoadExp'));
    $('#s5LoadExp').className = 'msg info';
    $('#s5LoadExp').innerHTML = rotated
      ? '旋转并按大小排序后，8 个指标自动排成了漂亮的“阶梯块”：前 4 项归 F1，中间 2 项归 F2，最后 2 项归 F3。点击任意格子看解读。'
      : '旋转前，居民消费水平在 F2(0.755)、F3(-0.435)、F1(0.398) 上都有不小的载荷，CPI 在 F2(0.763) 和 F3(0.460) 上也纠缠不清——这就是为什么要旋转！';
  };

  // Total Variance Explained table (Table 10.7)
  let cInit = 0, cRot = 0;
  const varRows = FA10.pca.values.map((lam, i) => {
    const pInit = lam / 8 * 100; cInit += pInit;
    const rotPart = i < 3
      ? (() => {
          const pR = FA10.prop[i] * 100; cRot += pR;
          return `<td data-exp="旋转后第 ${i + 1} 个因子的方差贡献（特征根）。算综合得分时用这列当权重！">${fmt(FA10.ssq[i], 3)}</td><td>${fmt(pR, 2)}%</td><td class="${i === 2 ? 'key' : ''}" data-exp="旋转后前 ${i + 1} 个因子的累计方差贡献率。注意第 3 行仍是 86.75%，与旋转前完全一致！">${fmt(cRot, 2)}%</td>`;
        })()
      : '<td></td><td></td><td></td>';
    return `<tr><td>${i + 1}</td><td class="${i < 3 ? 'key' : ''}" data-exp="初始特征值 ${fmt(lam, 3)}。${lam > 1 ? '&gt; 1，SPSS 默认保留该公因子。' : '&lt; 1，解释力不如单个指标，舍弃。'}">${fmt(lam, 3)}</td><td>${fmt(pInit, 2)}%</td><td>${fmt(cInit, 2)}%</td>${rotPart}</tr>`;
  }).join('');
  $('#s5VarTable').innerHTML = `
    <table class="spss-out"><caption>Total Variance Explained（表 10.7）</caption>
      <tr><th rowspan="2">因子</th><th colspan="3">初始特征值 / 旋转前</th><th colspan="3">旋转后载荷平方和</th></tr>
      <tr><th>Total</th><th>% Var</th><th>Cum %</th><th>Total</th><th>% Var</th><th>Cum %</th></tr>
      ${varRows}
    </table>`;
  bindExplain($('#s5VarTable'), $('#s5VarExp'));

  $('#s5Unrot').addEventListener('click', () => { rotated = false; $('#s5Unrot').classList.add('sel'); $('#s5Rot').classList.remove('sel'); drawTables(); });
  $('#s5Rot').addEventListener('click', () => { rotated = true; $('#s5Rot').classList.add('sel'); $('#s5Unrot').classList.remove('sel'); drawTables(); });
  drawTables();

  // Interactive factor naming game for the textbook dataset
  Quiz.mcqList($('#s5NameGame'), [
    {
      q: 'Component 1 在 <b>GDP (0.969)、工业总收入 (0.965)、固定资产投资 (0.925)、货物周转量 (0.717)</b> 上载荷最高，最适合命名为：',
      options: ['物价波动因子', '经济发展总量因子', '居民教育文化因子', '人口规模因子'],
      answer: 1, explain: '这 4 项全部刻画一个省市的宏观经济体量与工业投资规模，教材命名为“经济发展总量因子”。',
    },
    {
      q: 'Component 2 在 <b>居民消费水平 (0.921)、职工平均工资 (0.907)</b> 上载荷最高，最适合命名为：',
      options: ['居民消费与收入因子', '重工业产出因子', '物价指数因子', '交通运输因子'],
      answer: 0, explain: '工资收入与居民消费水平共同反映老百姓的富裕与消费能力（教材称“消费因子”）。',
    },
    {
      q: 'Component 3 在 <b>商品零售价格指数 (0.940)、居民消费价格指数 CPI (0.753)</b> 上载荷最高，最适合命名为：',
      options: ['经济增长速度因子', '居民储蓄因子', '物价（价格）因子', '外贸出口因子'],
      answer: 2, explain: '两项都是价格指数，直截了当命名为“价格因子”。',
    },
  ]);
})();

/* ================= §6 Factor scores scatter & ranking ================= */
(() => {
  const ssqSum = St.sum(FA10.ssq);
  const items = PROV10.map((r, i) => {
    const f = FA10.scores[i];
    const comp = (FA10.ssq[0] * f[0] + FA10.ssq[1] * f[1] + FA10.ssq[2] * f[2]) / ssqSum;
    return { name: r[0], f, comp, i };
  });
  const ranked = items.slice().sort((a, b) => b.comp - a.comp);
  ranked.forEach((it, k) => (it.rank = k + 1));

  const sel = $('#s6Prov');
  items.forEach((it, i) => hel('option', { value: i }, `${it.name}（综合第 ${it.rank} 名）`, sel));
  let cur = 18; // 广东
  sel.value = cur;
  let ax = [0, 1];

  const P = Plot($('#s6Plot'), { w: 460, h: 360, x: [-2, 3.6], y: [-2, 3.6], xlabel: 'F1 经济发展总量', ylabel: 'F2 消费与收入水平' });
  const axLabels = ['F1 经济发展总量', 'F2 消费与收入水平', 'F3 物价水平'];

  const render = () => {
    const [a, b] = ax;
    const xs = items.map(it => it.f[a]), ys = items.map(it => it.f[b]);
    const pad = 0.5;
    P.setDomain([Math.min(...xs) - pad, Math.max(...xs) + pad], [Math.min(...ys) - pad, Math.max(...ys) + pad]);
    P.drawAxes();
    P.clear();
    // Axis labels
    P.seg(P.x[0], 0, P.x[1], 0, { stroke: '#ccc', 'stroke-dasharray': '4 3' });
    P.seg(0, P.y[0], 0, P.y[1], { stroke: '#ccc', 'stroke-dasharray': '4 3' });
    P.text(P.x[1] - 0.1, 0.12, axLabels[a] + ' →', { 'text-anchor': 'end', fill: 'var(--muted)', 'font-size': 11 });
    P.text(0.1, P.y[1] - 0.15, '↑ ' + axLabels[b], { fill: 'var(--muted)', 'font-size': 11 });

    items.forEach(it => {
      const isCur = it.i === cur;
      const c = P.dot(it.f[a], it.f[b], {
        r: isCur ? 8 : 5,
        fill: isCur ? 'var(--false)' : 'var(--accent)',
        'fill-opacity': isCur ? 1 : 0.72,
        style: 'cursor:pointer',
      });
      c.addEventListener('click', () => { cur = it.i; sel.value = cur; render(); });
      if (isCur || Math.abs(it.f[a]) > 1.4 || Math.abs(it.f[b]) > 1.5) {
        P.text(it.f[a] + 0.08, it.f[b] + 0.06, it.name, {
          fill: isCur ? 'var(--false)' : 'var(--ink)',
          'font-weight': isCur ? 700 : 400,
          'font-size': isCur ? 13 : 11,
        });
      }
    });

    const it = items[cur];
    $('#s6Card').innerHTML = `
      <div class="def" style="margin-top:0">
        <b>${it.name}</b> · 综合排名 <b>第 ${it.rank} / 31 名</b>（综合分 <code>${fmt(it.comp, 3)}</code>）<br>
        • F1 经济总量：<b>${fmt(it.f[0], 3)}</b>（${it.f[0] >= 0 ? '高于' : '低于'}全国均值）<br>
        • F2 消费收入：<b>${fmt(it.f[1], 3)}</b>（${it.f[1] >= 0 ? '高于' : '低于'}全国均值）<br>
        • F3 物价水平：<b>${fmt(it.f[2], 3)}</b>（${it.f[2] >= 0 ? '高于' : '低于'}全国均值）
      </div>`;

    const topRows = ranked.slice(0, 8).map(r => [r.rank, r.name, fmt(r.f[0], 2), fmt(r.f[1], 2), fmt(r.f[2], 2), `<b>${fmt(r.comp, 3)}</b>`]);
    table($('#s6Top'), { caption: '综合得分前 8 名省市（旋转特征根加权）', head: ['排名', '省市', 'F1', 'F2', 'F3', '综合分'], rows: topRows, alignLeft: [1] });
  };

  sel.addEventListener('change', () => { cur = +sel.value; render(); });
  $$('button[data-ax]').forEach(b => b.addEventListener('click', () => {
    ax = b.dataset.ax.split(',').map(Number);
    $$('button[data-ax]').forEach(x => x.classList.toggle('sel', x === b));
    render();
  }));
  render();
})();

/* ================= Exercises ================= */
Quiz.mcq($('#e1Box'), {
  q: '准备对一份 10 题问卷做因子分析，SPSS 输出 KMO = 0.42，Bartlett 球形检验 Sig. = 0.21。正确的做法是？',
  options: [
    '直接继续提取公因子并做 Varimax 旋转',
    '两道安检都没过（KMO < 0.6 且 Bartlett p ≥ 0.05），说明变量间相关性太弱，不适合做因子分析',
    '只要把旋转方法换成 Quartimax 就能让 KMO 变大',
    '只要特征值大于 1 就一定能做因子分析',
  ],
  answer: 1,
  explain: 'KMO < 0.5 且 Bartlett 不显著，意味着原始变量各玩各的、没有共同结构；换旋转方法不会改变相关矩阵或 KMO。',
  prog: 'L12E1',
});

Quiz.tf($('#e2Box'), [
  { s: 'Varimax 正交旋转之后，每个变量的共同度 h² 会变大。', a: false, why: '正交旋转只重新分配各因子的方差贡献，变量的共同度 h² 与总累计贡献率都保持完全不变。' },
  { s: '因子分析比主成分分析更强调对公因子进行“旋转”和“现实意义命名”。', a: true, why: 'PCA 侧重数学降维合成指标，因子分析侧重挖掘并解释背后的潜在维度。' },
  { s: '旋转后某指标在 F1 上载荷 0.52、在 F2 上载荷 0.51，这是非常理想的“黑白分明”结构。', a: false, why: '这叫“跨载荷”，两边都沾边反而不好解释；理想结构是在一个因子上高（如 >0.7），其余接近 0。' },
  { s: '用旋转后的因子得分计算综合得分时，权重应使用旋转后的特征根（Rotation Sums of Squared Loadings）。', a: true, why: '旋转前后单个因子的方差贡献会重新分配，权重必须与所用的因子得分保持一致。' },
  { s: '在 SPSS 里勾选 Options → Sorted by size 可以让载荷矩阵按绝对值从大到小排序，方便快速命名。', a: true, why: '按大小排序后高载荷指标会自动聚成阶梯状，一眼看清每个因子包含哪些变量。' },
], 'L12E2');

(() => {
  table($('#e3Table'), {
    cls: 'spss-out',
    caption: 'Rotated Component Matrix（商场消费者满意度调查）',
    head: ['评价指标', 'Component 1', 'Component 2', 'Component 3'],
    rows: [
      ['店堂灯光与装修', '0.892', '0.114', '0.062'],
      ['走廊宽敞与卫生', '0.865', '0.153', '-0.041'],
      ['导购耐心与礼貌', '0.132', '0.910', '0.088'],
      ['退换货售后效率', '0.095', '0.874', '0.121'],
      ['商品定价合理性', '0.044', '0.072', '0.903'],
      ['促销折扣力度', '-0.052', '0.138', '0.881'],
    ],
    cellClass: (i, j, c) => j > 0 && Math.abs(parseFloat(c)) >= 0.7 ? 'key' : '',
  });
  Quiz.mcqList($('#e3Game'), [
    { q: 'Component 1 最适合命名为：', options: ['购物环境因子', '价格性价比因子', '员工服务因子'], answer: 0, explain: '灯光装修 + 宽敞卫生 → 购物环境。' },
    { q: 'Component 2 最适合命名为：', options: ['购物环境因子', '价格性价比因子', '服务质量因子'], answer: 2, explain: '导购态度 + 退换货售后 → 服务质量。' },
    { q: 'Component 3 最适合命名为：', options: ['购物环境因子', '价格性价比因子', '服务质量因子'], answer: 1, explain: '定价合理 + 促销折扣 → 价格性价比。' },
  ], 'L12E3');
})();

Quiz.fill($('#e4Box'), {
  answer: 0.73, tol: 0.005, placeholder: '例如 0.73',
  explain: 'h² = 0.80² + 0.30² = 0.64 + 0.09 = 0.73，说明这 2 个公因子一共解释了该变量 73% 的方差，剩下 27% 属于特殊因子。',
  hint: '共同度 = 各公因子载荷的平方和：0.80² + 0.30²。',
  prog: 'L12E4',
});

Quiz.sort($('#e5Box'), {
  zones: [
    { id: 'pca', label: '更适合主成分分析（PCA）', cls: 'a' },
    { id: 'fa', label: '更适合因子分析（FA）', cls: 'c' },
  ],
  items: [
    { text: '把 12 个高度相关的宏观指标压缩成 2 个不相关的综合指数，用于后续回归消除共线性', zone: 'pca' },
    { text: '设计了一份 20 题心理问卷，想验证背后是否真的存在“焦虑、抑郁、压力”三个潜在维度', zone: 'fa' },
    { text: '不需要给新变量起现实名字，只求用最少的新变量保留 85% 以上原始方差', zone: 'pca' },
    { text: '希望通过 Varimax 旋转让载荷黑白分明，再根据高载荷指标给每个维度命名', zone: 'fa' },
    { text: '认为每个表面指标都受“少数共同潜在特征 + 各自独有误差 ε”的影响', zone: 'fa' },
    { text: '直接用原始指标的精确线性组合给所有城市算一个综合发展得分并排名', zone: 'pca' },
  ],
  prog: 'L12E5',
});
