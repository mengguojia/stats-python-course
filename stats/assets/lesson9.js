// Lesson 9 · 聚类分析
// 教材例 7.4 / 例 7.5（p.161-171）：2015 年我国 31 个省市自治区 6 项经济指标
// [地区, 人均GDP(元/人), 财政收入(亿元), 固定资产投资(亿元), 年末总人口(万人), 人均消费支出(元), 社会消费品零售总额(亿元)]
const PROV = [
  ['北京', 106497, 4723.86, 7495.99, 2171, 33802.77, 10338.0],
  ['天津', 107960, 2667.11, 11831.99, 1547, 24162.46, 5257.3],
  ['河北', 40255, 2649.18, 29448.27, 7425, 13030.69, 12990.7],
  ['山西', 34919, 1642.35, 14074.15, 3664, 11729.05, 6033.7],
  ['内蒙古', 71101, 1964.48, 13702.22, 2511, 17178.53, 6107.7],
  ['辽宁', 65354, 2127.39, 17917.89, 4382, 17199.80, 12787.2],
  ['吉林', 51086, 1229.35, 12705.29, 2753, 13763.91, 6651.9],
  ['黑龙江', 39462, 1165.88, 10182.95, 3812, 13402.54, 7640.2],
  ['上海', 103796, 5519.50, 6352.70, 2415, 34783.55, 10131.5],
  ['江苏', 87995, 8028.59, 46246.87, 7976, 20555.56, 25876.8],
  ['浙江', 77644, 4809.94, 27323.32, 5539, 24116.88, 19784.7],
  ['安徽', 35997, 2454.30, 24385.97, 6144, 12840.11, 8908.0],
  ['福建', 67966, 2544.24, 21301.38, 3839, 18850.19, 10505.9],
  ['江西', 36724, 2165.74, 17388.13, 4566, 12403.37, 5925.5],
  ['山东', 64168, 5529.33, 48312.44, 9847, 14578.36, 27761.4],
  ['河南', 39123, 3016.05, 35660.35, 9480, 11835.13, 15740.4],
  ['湖北', 50654, 3005.53, 26563.90, 5852, 14316.50, 14003.2],
  ['湖南', 42754, 2515.43, 25045.08, 6783, 14267.34, 12024.0],
  ['广东', 67503, 9366.78, 30343.03, 10849, 20975.70, 31517.6],
  ['广西', 35190, 1515.16, 16227.78, 4796, 11401.00, 6348.1],
  ['海南', 40818, 627.70, 3451.22, 911, 13575.02, 1325.1],
  ['重庆', 52321, 2154.83, 14353.24, 3017, 15139.54, 6424.0],
  ['四川', 36775, 3355.44, 25525.90, 8204, 13632.10, 13877.7],
  ['贵州', 29847, 1503.38, 10945.54, 3530, 10413.75, 3283.0],
  ['云南', 28806, 1808.15, 13500.62, 4742, 11005.41, 5103.2],
  ['西藏', 31999, 137.13, 1295.68, 324, 8245.76, 408.5],
  ['陕西', 47626, 2059.95, 18582.24, 3793, 13087.22, 6578.1],
  ['甘肃', 26165, 743.86, 8754.23, 2600, 10950.76, 2907.2],
  ['青海', 41252, 267.13, 3210.63, 588, 13611.34, 691.0],
  ['宁夏', 43805, 373.45, 3505.45, 668, 13815.63, 789.6],
  ['新疆', 40036, 1330.85, 10813.03, 2360, 12867.40, 2606.0],
];
const PROV_VARS = ['人均GDP', '财政收入', '固定资产投资', '年末总人口', '人均消费支出', '社零总额'];

// Build dendrogram leaf order (no crossing branches) and node geometry.
function buildTree(merges, n, useCum = false) {
  const byId = {};
  merges.forEach(m => { byId[m.id] = m; });
  const order = [];
  const visit = id => {
    if (id < n) { order.push(id); return; }
    visit(byId[id].a);
    visit(byId[id].b);
  };
  if (merges.length) visit(merges[merges.length - 1].id);
  else for (let i = 0; i < n; i++) order.push(i);
  const pos = {}, height = {};
  order.forEach((leaf, idx) => { pos[leaf] = idx; height[leaf] = 0; });
  let cum = 0;
  merges.forEach(m => {
    cum += m.d;
    const h = useCum ? cum : Math.max(height[m.a], height[m.b], m.d);
    height[m.id] = h;
    pos[m.id] = (pos[m.a] + pos[m.b]) / 2;
  });
  return { order, pos, height, byId };
}

/* ================= §1 unsupervised intro ================= */
(() => {
  const pickIdx = [0, 8, 1, 9, 14, 18, 10, 16, 22, 26, 27, 25]; // 12 representative provinces
  const sub = pickIdx.map(i => PROV[i]);
  const pts = sub.map(r => [r[1] / 1000, r[3] / 1000]); // 人均GDP(千元), 固定资产投资(千亿元)
  const Z = St.standardize(pts);
  const merges = St.hclust(Z, 'ward');
  const P = Plot($('#s1Plot'), { w: 520, h: 320, x: [15, 120], y: [0, 54], xlabel: '人均 GDP（千元/人）', ylabel: '固定资产投资（千亿元）' });

  const upd = () => {
    const k = +$('#s1K').value;
    $('#s1KV').textContent = k;
    const labs = St.cutTree(merges, sub.length, k);
    P.clear();
    // draw soft ellipses/circles per cluster
    for (let c = 0; c < k; c++) {
      const mem = pts.filter((_, i) => labs[i] === c);
      const cx = St.mean(mem.map(p => p[0])), cy = St.mean(mem.map(p => p[1]));
      const rad = Math.max(8, ...mem.map(p => Math.hypot(P.sx(p[0]) - P.sx(cx), P.sy(p[1]) - P.sy(cy)))) + 14;
      el('circle', { cx: P.sx(cx), cy: P.sy(cy), r: rad, fill: PALETTE[c], 'fill-opacity': 0.1, stroke: PALETTE[c], 'stroke-dasharray': '4 3', 'stroke-opacity': 0.5 }, P.layer);
    }
    sub.forEach((r, i) => {
      const c = PALETTE[labs[i]];
      P.dot(pts[i][0], pts[i][1], { r: 6, fill: c, 'fill-opacity': 0.9 });
      P.text(pts[i][0] + 1.8, pts[i][1] + 0.9, r[0], { 'font-size': 12, fill: 'var(--ink)', 'font-weight': 600 });
    });
    const groups = Array.from({ length: k }, () => []);
    labs.forEach((c, i) => groups[c].push(sub[i][0]));
    $('#s1Groups').innerHTML = groups.map((g, c) =>
      `<div class="msg" style="background:${PALETTE[c]}18;border-left:4px solid ${PALETTE[c]};margin:8px 0"><b>第 ${c + 1} 群（${g.length} 个）：</b>${g.join('、')}</div>`
    ).join('');
    $('#s1Info').textContent = `当前把 12 个省市自动分成 ${k} 群（已标准化，Ward 法）`;
  };
  $('#s1K').addEventListener('input', upd);
  upd();
})();

/* ================= §2 why standardize ================= */
(() => {
  // 8 customers: [name, income(元), monthly orders(次)]
  const CUST = [
    ['小陈', 60000, 3], ['小周', 65000, 4],
    ['小吴', 62000, 21], ['小郑', 68000, 22],
    ['小王', 122000, 3], ['小李', 128000, 4],
    ['小张', 124000, 20], ['小刘', 130000, 22],
  ];
  const P = Plot($('#stdPlot'), { w: 460, h: 310, x: [45, 145], y: [0, 26], xlabel: '年收入（千元）', ylabel: '每月网购次数（次）' });
  let mode = 'raw';

  const getCoords = () => {
    if (mode === 'raw') return CUST.map(c => [c[1], c[2]]);
    if (mode === 'wan') return CUST.map(c => [c[1] / 10000, c[2]]);
    return St.standardize(CUST.map(c => [c[1], c[2]]));
  };

  const render = () => {
    const X = getCoords();
    const merges = St.hclust(X, 'complete');
    const labs = St.cutTree(merges, CUST.length, 2);
    P.clear();
    // Always plot in intuitive (千元, 次) so student sees the exact same 8 people change group membership!
    // Highlight distance comparison from 小陈(0) to 小吴(2) and 小王(4)
    const d02 = St.dist(X[0], X[2]), d04 = St.dist(X[0], X[4]);
    const closerIdx = d02 < d04 ? 2 : 4;
    P.seg(CUST[0][1] / 1000, CUST[0][2], CUST[2][1] / 1000, CUST[2][2], {
      stroke: closerIdx === 2 ? 'var(--true)' : 'var(--muted)', 'stroke-width': closerIdx === 2 ? 2.5 : 1.5, 'stroke-dasharray': '5 4',
    });
    P.seg(CUST[0][1] / 1000, CUST[0][2], CUST[4][1] / 1000, CUST[4][2], {
      stroke: closerIdx === 4 ? 'var(--true)' : 'var(--muted)', 'stroke-width': closerIdx === 4 ? 2.5 : 1.5, 'stroke-dasharray': '5 4',
    });
    CUST.forEach((c, i) => {
      const col = PALETTE[labs[i]];
      P.dot(c[1] / 1000, c[2], { r: 7, fill: col, 'fill-opacity': 0.9 });
      P.text(c[1] / 1000 + 2, c[2] + (i % 2 ? 1.1 : -1.4), c[0], { 'font-size': 12, 'font-weight': 600 });
    });

    // Variance/distance breakdown between 小陈(0) and 小张(6)
    const dx2 = (X[0][0] - X[6][0]) ** 2, dy2 = (X[0][1] - X[6][1]) ** 2, tot = dx2 + dy2;
    const pctX = (dx2 / tot * 100).toFixed(2), pctY = (dy2 / tot * 100).toFixed(2);
    const unitLabel = mode === 'raw' ? '元' : mode === 'wan' ? '万元' : 'Z分';
    $('#stdTable').innerHTML = `
      <table class="dt"><caption>小陈 vs 小吴 / 小王（尺度：${unitLabel}）</caption>
        <thead><tr><th class="l">比较对象</th><th>收入差</th><th>网购差</th><th>距离</th></tr></thead>
        <tbody>
          <tr><td class="l">小陈–小吴（同低收入）</td><td>${fmt(Math.abs(X[0][0] - X[2][0]), 1)}</td><td>${fmt(Math.abs(X[0][1] - X[2][1]), 1)}</td><td class="${d02 < d04 ? 'key' : ''}">${fmt(d02, 2)}</td></tr>
          <tr><td class="l">小陈–小王（同低频）</td><td>${fmt(Math.abs(X[0][0] - X[4][0]), 1)}</td><td>${fmt(Math.abs(X[0][1] - X[4][1]), 1)}</td><td class="${d04 < d02 ? 'key' : ''}">${fmt(d04, 2)}</td></tr>
        </tbody>
      </table>
      <p style="font-size:14px;margin:6px 0">小陈与小张的总平方距离中：<b>收入占 ${pctX}%</b>，<b>网购次数占 ${pctY}%</b>。</p>`;

    const msg = $('#stdMsg');
    if (mode === 'raw') {
      msg.className = 'msg bad';
      msg.innerHTML = '<b>灾难 1：</b>收入以“元”记，数值动辄上万，占了距离的 <b>99.99%+</b>！网购次数完全被淹没，系统只按收入一刀切（蓝=低收入，红=高收入）。';
    } else if (mode === 'wan') {
      msg.className = 'msg warn';
      msg.innerHTML = '<b>灾难 2：</b>只是把“元”改写成“万元”，收入数值缩小到 6~13，反而比网购次数（3~22）小！结果<b>小陈的最近邻突然从“小吴”翻转成“小王”</b>，分群变成纯按网购次数切！';
    } else {
      msg.className = 'msg ok';
      msg.innerHTML = '<b>正确做法：</b>Z-score 标准化后，两个指标的均值都是 0、标准差都是 1，距离权重各占约 <b>50%</b>，从此不管原来用元还是万元，聚类结果完全一致！';
    }
  };

  [['#stdRaw', 'raw'], ['#stdWan', 'wan'], ['#stdZ', 'z']].forEach(([sel, m]) => {
    $(sel).addEventListener('click', () => {
      mode = m;
      ['#stdRaw', '#stdWan', '#stdZ'].forEach(s => $(s).classList.toggle('sel', s === sel));
      render();
    });
  });
  render();
})();

/* ================= §3 linkage distance ================= */
(() => {
  const INIT_A = [[2.0, 2.2], [2.6, 3.6], [3.5, 2.5], [4.1, 3.8]];
  const INIT_B = [[6.5, 6.2], [7.3, 7.6], [8.2, 6.5], [8.8, 8.0]];
  let A = INIT_A.map(p => p.slice()), B = INIT_B.map(p => p.slice());
  let method = 'single';
  const P = Plot($('#linkPlot'), { w: 480, h: 330, x: [0, 10], y: [0, 10], xlabel: '指标 X₁', ylabel: '指标 X₂' });

  const TIPS = {
    single: '<b>最短距离法（Single linkage）：</b>只看 A 类和 B 类里<b>最近的那一对点</b>。缺点是只要中间有一两个“搭桥点”，就会把两团拉成一条长链（链式效应）。',
    complete: '<b>最长距离法（Complete linkage）：</b>看 A 类和 B 类里<b>最远的那一对点</b>。倾向于分出紧凑的小球，但容易受离群点拉扯。',
    average: '<b>类平均法（Average / Between-groups）：</b>把 A 类每个点到 B 类每个点的距离<b>全部算一遍再求平均</b>（共 4×4 = 16 条线）。SPSS 系统聚类默认项，表现稳健。',
    ward: '<b>Ward 法（离差平方和法）：</b>先算两类的重心，再衡量“把这两类合并后，类内离散程度（离差平方和）会增加多少”：ΔESS = [nₐn_b/(nₐ+n_b)] · d(重心)²。偏好大小均匀的紧凑类。',
  };

  const render = () => {
    P.clear();
    const pairs = [];
    A.forEach((a, i) => B.forEach((b, j) => pairs.push({ a, b, i, j, d: St.dist(a, b) })));
    const ca = [St.mean(A.map(p => p[0])), St.mean(A.map(p => p[1]))];
    const cb = [St.mean(B.map(p => p[0])), St.mean(B.map(p => p[1]))];
    let val = 0, label = '';

    if (method === 'single') {
      const best = pairs.reduce((m, p) => p.d < m.d ? p : m);
      val = best.d; label = `最短距离 = ${fmt(val, 2)}`;
      pairs.forEach(p => P.seg(p.a[0], p.a[1], p.b[0], p.b[1], { stroke: '#d8d4c8', 'stroke-width': 1 }));
      P.seg(best.a[0], best.a[1], best.b[0], best.b[1], { stroke: 'var(--false)', 'stroke-width': 3 });
      P.text((best.a[0] + best.b[0]) / 2, (best.a[1] + best.b[1]) / 2 + 0.35, fmt(val, 2), { fill: 'var(--false)', 'font-weight': 700, 'text-anchor': 'middle' });
    } else if (method === 'complete') {
      const best = pairs.reduce((m, p) => p.d > m.d ? p : m);
      val = best.d; label = `最长距离 = ${fmt(val, 2)}`;
      pairs.forEach(p => P.seg(p.a[0], p.a[1], p.b[0], p.b[1], { stroke: '#d8d4c8', 'stroke-width': 1 }));
      P.seg(best.a[0], best.a[1], best.b[0], best.b[1], { stroke: 'var(--meta)', 'stroke-width': 3 });
      P.text((best.a[0] + best.b[0]) / 2, (best.a[1] + best.b[1]) / 2 + 0.35, fmt(val, 2), { fill: 'var(--meta)', 'font-weight': 700, 'text-anchor': 'middle' });
    } else if (method === 'average') {
      val = St.mean(pairs.map(p => p.d)); label = `16 对距离的平均值 = ${fmt(val, 2)}`;
      pairs.forEach(p => P.seg(p.a[0], p.a[1], p.b[0], p.b[1], { stroke: 'var(--teal)', 'stroke-width': 1.2, 'stroke-opacity': 0.55, 'stroke-dasharray': '4 3' }));
    } else {
      const d2 = St.dist(ca, cb) ** 2;
      val = (A.length * B.length) / (A.length + B.length) * d2;
      label = `合并增加的离差平方和 ΔESS = ${fmt(val, 2)}（重心距 = ${fmt(Math.sqrt(d2), 2)}）`;
      A.forEach(p => P.seg(p[0], p[1], ca[0], ca[1], { stroke: PALETTE[0], 'stroke-opacity': 0.35 }));
      B.forEach(p => P.seg(p[0], p[1], cb[0], cb[1], { stroke: PALETTE[1], 'stroke-opacity': 0.35 }));
      P.seg(ca[0], ca[1], cb[0], cb[1], { stroke: 'var(--gold)', 'stroke-width': 3 });
      P.dot(ca[0], ca[1], { r: 6, fill: 'none', stroke: PALETTE[0], 'stroke-width': 2.5 });
      P.dot(cb[0], cb[1], { r: 6, fill: 'none', stroke: PALETTE[1], 'stroke-width': 2.5 });
      P.text((ca[0] + cb[0]) / 2, (ca[1] + cb[1]) / 2 + 0.4, `ΔESS = ${fmt(val, 1)}`, { fill: 'var(--gold)', 'font-weight': 700, 'text-anchor': 'middle' });
    }

    A.forEach((p, i) => {
      const c = P.dot(p[0], p[1], { r: 7, fill: PALETTE[0], 'fill-opacity': 0.9 });
      P.draggable(c, (x, y) => { A[i] = [x, y]; render(); });
    });
    B.forEach((p, i) => {
      const c = P.dot(p[0], p[1], { r: 7, fill: PALETTE[1], 'fill-opacity': 0.9 });
      P.draggable(c, (x, y) => { B[i] = [x, y]; render(); });
    });
    P.text(ca[0], Math.max(0.5, Math.min(...A.map(p => p[1])) - 0.7), 'A 类', { fill: PALETTE[0], 'font-weight': 700, 'text-anchor': 'middle' });
    P.text(cb[0], Math.min(9.5, Math.max(...B.map(p => p[1])) + 0.6), 'B 类', { fill: PALETTE[1], 'font-weight': 700, 'text-anchor': 'middle' });

    $('#linkMsg').innerHTML = `当前方法测得 A、B 两类距离：<b>${label}</b>（拖动任意圆点试试看！）`;
    $('#linkTip').innerHTML = TIPS[method];
  };

  $$('[data-link]').forEach(btn => btn.addEventListener('click', () => {
    method = btn.dataset.link;
    $$('[data-link]').forEach(b => b.classList.toggle('sel', b === btn));
    render();
  }));
  $('#linkReset').addEventListener('click', () => { A = INIT_A.map(p => p.slice()); B = INIT_B.map(p => p.slice()); render(); });
  render();
})();

/* ================= §4 interactive hierarchical clustering + growing dendrogram ================= */
(() => {
  const DEFAULT_PTS = [
    [1.8, 2.2], [2.4, 3.0], [3.1, 2.0],
    [7.2, 2.4], [8.1, 3.1], [7.8, 1.8],
    [4.4, 7.6], [5.3, 8.2],
  ];
  let pts = DEFAULT_PTS.map(p => p.slice());
  let method = 'ward';
  let step = 0; // how many merges have happened (0 .. pts.length - 1)
  let cutK = 3;
  let merges = [];
  let tree = null;
  let playing = false;

  const PS = Plot($('#hcScatter'), { w: 420, h: 320, x: [0, 10], y: [0, 10], xlabel: 'X₁', ylabel: 'X₂' });
  const PD = Plot($('#hcDendro'), { w: 440, h: 320, x: [-0.6, 8], y: [0, 10], xticks: [], ylabel: '合并距离', m: { l: 50, r: 16, t: 18, b: 36 } });

  const recompute = (keepEnd = false) => {
    const n = pts.length;
    merges = n >= 2 ? St.hclust(pts, method) : [];
    tree = buildTree(merges, n, false);
    const maxStep = Math.max(0, n - 1);
    if (keepEnd) step = maxStep;
    else step = Math.min(step, maxStep);
    const cutSlider = $('#hcCut');
    cutSlider.max = Math.max(1, n);
    cutK = Math.min(Math.max(1, cutK), Math.max(1, n));
    cutSlider.value = cutK;
    $('#hcCutV').textContent = `${cutK} 类`;
    render();
  };

  const currentLabels = () => {
    const n = pts.length;
    if (n === 0) return [];
    if (n === 1) return [0];
    // If all merges finished, use cutK; otherwise use current step (which yields n - step clusters)
    const g = step === n - 1 ? cutK : (n - step);
    return St.cutTree(merges, n, g);
  };

  const render = () => {
    const n = pts.length;
    const labs = currentLabels();
    const gCount = n === 0 ? 0 : (step === n - 1 ? cutK : n - step);

    // 1. Left scatter plot
    PS.clear();
    if (n > 0) {
      // group halos for multi-point clusters
      const byC = {};
      labs.forEach((c, i) => (byC[c] = byC[c] || []).push(i));
      Object.entries(byC).forEach(([c, idxs]) => {
        if (idxs.length < 2) return;
        const cx = St.mean(idxs.map(i => pts[i][0])), cy = St.mean(idxs.map(i => pts[i][1]));
        const rad = Math.max(14, ...idxs.map(i => Math.hypot(PS.sx(pts[i][0]) - PS.sx(cx), PS.sy(pts[i][1]) - PS.sy(cy)))) + 12;
        el('circle', { cx: PS.sx(cx), cy: PS.sy(cy), r: rad, fill: PALETTE[+c % PALETTE.length], 'fill-opacity': 0.12, stroke: PALETTE[+c % PALETTE.length], 'stroke-dasharray': '5 3', 'stroke-opacity': 0.65 }, PS.layer);
      });
      // highlight latest merge link if step > 0 and step < n - 1 (or just merged)
      if (step > 0 && step <= merges.length) {
        const lm = merges[step - 1];
        const mA = lm.a < n ? [lm.a] : tree.byId[lm.a].members;
        const mB = lm.b < n ? [lm.b] : tree.byId[lm.b].members;
        const cA = [St.mean(mA.map(i => pts[i][0])), St.mean(mA.map(i => pts[i][1]))];
        const cB = [St.mean(mB.map(i => pts[i][0])), St.mean(mB.map(i => pts[i][1]))];
        PS.seg(cA[0], cA[1], cB[0], cB[1], { stroke: 'var(--gold)', 'stroke-width': 2.5, 'stroke-dasharray': '4 3' });
      }
      pts.forEach((p, i) => {
        const col = PALETTE[labs[i] % PALETTE.length];
        const dot = PS.dot(p[0], p[1], { r: 7, fill: col, 'fill-opacity': 0.92, stroke: '#fff', 'stroke-width': 1.5 });
        PS.text(p[0] + 0.22, p[1] + 0.25, `P${i + 1}`, { 'font-size': 11, 'font-weight': 700, fill: 'var(--ink)' });
        PS.draggable(dot, (x, y) => { pts[i] = [x, y]; recompute(step === n - 1); });
      });
    }

    // 2. Right dendrogram
    const maxH = merges.length ? Math.max(1, tree.height[merges[merges.length - 1].id]) * 1.15 : 10;
    PD.setDomain([-0.6, Math.max(1.6, n - 0.4)], [0, maxH]);
    PD.drawAxes();
    PD.clear();
    if (n > 0) {
      // leaf labels along bottom
      tree.order.forEach((leaf, idx) => {
        const col = PALETTE[labs[leaf] % PALETTE.length];
        PD.dot(idx, 0, { r: 4.5, fill: col });
        el('text', { x: PD.sx(idx), y: PD.h - PD.m.b + 16, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: col }, PD.layer).textContent = `P${leaf + 1}`;
      });
      // draw merges up to `step`
      for (let s = 0; s < step; s++) {
        const m = merges[s];
        const xa = tree.pos[m.a], xb = tree.pos[m.b], ha = tree.height[m.a], hb = tree.height[m.b], hm = tree.height[m.id];
        const isLast = s === step - 1;
        const stroke = isLast ? 'var(--gold)' : 'var(--ink)';
        const sw = isLast ? 2.8 : 1.8;
        PD.seg(xa, ha, xa, hm, { stroke, 'stroke-width': sw });
        PD.seg(xb, hb, xb, hm, { stroke, 'stroke-width': sw });
        PD.seg(xa, hm, xb, hm, { stroke, 'stroke-width': sw });
      }
      // if fully merged, draw cut line corresponding to cutK
      if (step === n - 1 && merges.length > 0 && cutK >= 1 && cutK <= n) {
        let cutY;
        if (cutK === 1) cutY = tree.height[merges[merges.length - 1].id] * 1.07;
        else if (cutK === n) cutY = tree.height[merges[0].id] * 0.45;
        else {
          const hLo = tree.height[merges[n - cutK - 1].id];
          const hHi = tree.height[merges[n - cutK].id];
          cutY = (hLo + hHi) / 2;
        }
        PD.seg(-0.5, cutY, n - 0.5, cutY, { stroke: 'var(--false)', 'stroke-width': 2, 'stroke-dasharray': '6 4' });
        PD.text(n - 0.55, cutY + maxH * 0.03, `切成 ${cutK} 类`, { fill: 'var(--false)', 'font-weight': 700, 'text-anchor': 'end', 'font-size': 12 });
      }
    }

    // Status & message
    $('#hcStatus').textContent = n < 2 ? '请至少在左图点 2 个点' : `合并进度：第 ${step} / ${n - 1} 步（当前共 ${gCount} 类）`;
    const msg = $('#hcMsg');
    if (n < 2) {
      msg.className = 'msg warn';
      msg.textContent = '在左图空白处点击，添加至少 2 个样本点即可开始聚类。';
    } else if (step === 0) {
      msg.className = 'msg info';
      msg.textContent = `初始状态：${n} 个点各自为战（共 ${n} 类）。点击“下一步合并 ▶”看看哪两个点最先抱团！`;
    } else if (step < n - 1) {
      const m = merges[step - 1];
      const names = id => (id < n ? `P${id + 1}` : `{${tree.byId[id].members.map(i => `P${i + 1}`).join(',')}}`);
      msg.className = 'msg info';
      msg.innerHTML = `第 <b>${step}</b> 步合并：把 <b>${names(m.a)}</b> 与 <b>${names(m.b)}</b> 合并在一起（距离 = <b>${fmt(m.d, 2)}</b>），剩余 ${n - step} 类。`;
    } else {
      msg.className = 'msg ok';
      msg.innerHTML = `全部 ${n - 1} 步合并完成！现在树状图已经长成，拖动上方“切一刀”滑块（当前 <b>${cutK} 类</b>），看看不同高度切出的分组方案。`;
    }
  };

  PS.onClick((x, y, e) => {
    if (e.target.classList.contains('drag')) return;
    if (pts.length >= 14) return;
    pts.push([x, y]);
    recompute(false);
  });

  $('#hcMethod').addEventListener('change', e => { method = e.target.value; recompute(step === pts.length - 1); });
  $('#hcPrev').addEventListener('click', () => { playing = false; if (step > 0) { step--; render(); } });
  $('#hcNext').addEventListener('click', () => { playing = false; if (step < pts.length - 1) { step++; render(); } });
  $('#hcAll').addEventListener('click', () => { playing = false; step = Math.max(0, pts.length - 1); render(); });
  $('#hcPlay').addEventListener('click', async () => {
    if (playing) { playing = false; return; }
    if (step >= pts.length - 1) step = 0;
    playing = true;
    while (playing && step < pts.length - 1) {
      step++; render();
      await sleep(550);
    }
    playing = false;
  });
  $('#hcCut').addEventListener('input', e => {
    cutK = +e.target.value;
    $('#hcCutV').textContent = `${cutK} 类`;
    if (pts.length >= 2) step = pts.length - 1;
    render();
  });
  $('#hcReset').addEventListener('click', () => { playing = false; pts = DEFAULT_PTS.map(p => p.slice()); step = 0; cutK = 3; recompute(false); });
  $('#hcClear').addEventListener('click', () => { playing = false; pts = []; step = 0; recompute(false); });

  recompute(false);
})();

/* ================= §5 K-Means animation ================= */
(() => {
  const rng = RNG(905);
  const mkBlob = (cx, cy, n) => Array.from({ length: n }, () => [cx + rng.normal(0, 0.85), cy + rng.normal(0, 0.85)]);
  const PTS = [...mkBlob(2.4, 2.8, 12), ...mkBlob(7.5, 2.6, 12), ...mkBlob(4.9, 7.6, 12)];
  const P = Plot($('#kmPlot'), { w: 500, h: 350, x: [0, 10], y: [0, 10], xlabel: 'X₁', ylabel: 'X₂' });

  let k = 3;
  let initCenters = [];
  let frames = []; // { type: 'init'|'assign'|'update', iter, centers, labels, prevCenters? }
  let fi = 0;
  let playing = false;

  const buildFrames = () => {
    const res = St.kmeans(PTS, k, initCenters);
    frames = [{ type: 'init', iter: 0, centers: initCenters.map(c => c.slice()), labels: null }];
    res.history.forEach((h, idx) => {
      frames.push({ type: 'assign', iter: idx + 1, centers: h.centers.map(c => c.slice()), labels: h.labels.slice() });
      const nextCenters = idx + 1 < res.history.length ? res.history[idx + 1].centers : h.centers;
      frames.push({ type: 'update', iter: idx + 1, centers: nextCenters.map(c => c.slice()), prevCenters: h.centers.map(c => c.slice()), labels: h.labels.slice() });
    });
    fi = 0;
    $('#kmStep').disabled = false;
    $('#kmPlay').disabled = false;
    render();
  };

  const render = () => {
    P.clear();
    const f = frames[fi];
    const centers = f ? f.centers : initCenters;
    const labels = f ? f.labels : null;

    // Assignment dashed lines
    if (f && labels) {
      PTS.forEach((p, i) => {
        const c = centers[labels[i]];
        P.seg(p[0], p[1], c[0], c[1], { stroke: PALETTE[labels[i]], 'stroke-opacity': 0.25, 'stroke-width': 1 });
      });
    }
    // Center movement arrows on update step
    if (f && f.type === 'update' && f.prevCenters) {
      f.prevCenters.forEach((pc, j) => {
        const nc = centers[j];
        if (St.dist(pc, nc) > 1e-4) {
          P.dot(pc[0], pc[1], { r: 5, fill: 'none', stroke: PALETTE[j], 'stroke-dasharray': '2 2', 'stroke-width': 1.5 });
          P.seg(pc[0], pc[1], nc[0], nc[1], { stroke: PALETTE[j], 'stroke-width': 2.5 });
        }
      });
    }
    // Data points
    PTS.forEach((p, i) => {
      const col = labels ? PALETTE[labels[i]] : '#7b8190';
      P.dot(p[0], p[1], { r: 5, fill: col, 'fill-opacity': 0.85 });
    });
    // Centers (star/diamond marker)
    centers.forEach((c, j) => {
      const sx = P.sx(c[0]), sy = P.sy(c[1]);
      el('polygon', {
        points: `${sx},${sy - 10} ${sx + 9},${sy} ${sx},${sy + 10} ${sx - 9},${sy}`,
        fill: PALETTE[j], stroke: '#fff', 'stroke-width': 2,
      }, P.top);
      el('text', { x: sx, y: sy - 13, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 800, fill: PALETTE[j] }, P.top).textContent = `C${j + 1}`;
    });

    // Status text & WSS
    const msg = $('#kmMsg');
    if (initCenters.length < k) {
      msg.className = 'msg info';
      msg.innerHTML = `请在左图点击放置第 <b>${initCenters.length + 1} / ${k}</b> 个初始中心（◆），或点“随机放中心 🎲”。`;
      $('#kmStats').innerHTML = '';
      return;
    }
    const wss = labels ? St.sum(PTS.map((p, i) => St.dist(p, centers[labels[i]]) ** 2)) : null;
    const isEnd = fi === frames.length - 1;
    if (f.type === 'init') {
      msg.className = 'msg info';
      msg.innerHTML = `已放好 ${k} 个初始中心！点“下一步 ▶”开始第 1 轮<b>分配</b>。`;
    } else if (f.type === 'assign') {
      msg.className = 'msg info';
      msg.innerHTML = `<b>第 ${f.iter} 轮 · ① 分配：</b>把每个点划给离它最近的中心（看淡色虚线）。下一步将把中心移到各团重心。`;
    } else if (isEnd) {
      msg.className = 'msg ok';
      msg.innerHTML = `<b>第 ${f.iter} 轮 · ② 更新完成，已收敛！</b>中心不再移动，聚类结束。最终类内平方和 WSS = <b>${fmt(wss, 2)}</b>。`;
    } else {
      msg.className = 'msg warn';
      msg.innerHTML = `<b>第 ${f.iter} 轮 · ② 更新：</b>每个中心移动到本类所有点的平均位置（实线为移动轨迹）。点“下一步 ▶”继续重新分配。`;
    }
    $('#kmStats').innerHTML = wss !== null
      ? `<table class="dt"><thead><tr><th class="l">指标</th><th>当前值</th></tr></thead><tbody>
          <tr><td class="l">迭代步数</td><td>第 ${f.iter} 轮（${f.type === 'assign' ? '分配' : '更新'}）</td></tr>
          <tr><td class="l">类内平方和 WSS（越小越紧凑）</td><td class="key">${fmt(wss, 2)}</td></tr>
         </tbody></table>`
      : '';
  };

  P.onClick((x, y) => {
    if (initCenters.length >= k) return;
    initCenters.push([x, y]);
    if (initCenters.length === k) buildFrames();
    else render();
  });

  const clearCenters = () => {
    playing = false;
    initCenters = []; frames = []; fi = 0;
    $('#kmStep').disabled = true; $('#kmPlay').disabled = true;
    render();
  };

  $('#kmK').addEventListener('change', e => { k = +e.target.value; clearCenters(); });
  $('#kmReset').addEventListener('click', clearCenters);
  $('#kmRand').addEventListener('click', () => {
    playing = false;
    const r = RNG(Math.floor(Math.random() * 1e9));
    initCenters = Array.from({ length: k }, () => [r.uniform(1.2, 8.8), r.uniform(1.2, 8.8)]);
    buildFrames();
  });
  $('#kmBad').addEventListener('click', () => {
    playing = false;
    // Place all initial centers tightly in the upper-left corner
    initCenters = Array.from({ length: k }, (_, j) => [1.2 + j * 0.45, 8.5 - j * 0.35]);
    buildFrames();
  });
  $('#kmStep').addEventListener('click', () => { playing = false; if (fi < frames.length - 1) { fi++; render(); } });
  $('#kmPlay').addEventListener('click', async () => {
    if (playing) { playing = false; return; }
    if (fi >= frames.length - 1) fi = 0;
    playing = true;
    while (playing && fi < frames.length - 1) {
      fi++; render();
      await sleep(650);
    }
    playing = false;
  });

  render();
})();

/* ================= §6 SPSS textbook Ex 7.4 & 7.5 ================= */
(() => {
  const X = PROV.map(r => r.slice(1));
  const Z = St.standardize(X);
  const merges = St.hclust(Z, 'ward');
  const tree = buildTree(merges, PROV.length, true); // cumulative Ward ESS, matches SPSS Table 7.24

  // Build SPSS-style Agglomeration Schedule (first 4 + last 6 stages)
  let cum = 0;
  const rows = merges.map((m, i) => {
    cum += m.d;
    const rep = id => (id < PROV.length ? id + 1 : Math.min(...tree.byId[id].members) + 1);
    const c1 = Math.min(rep(m.a), rep(m.b)), c2 = Math.max(rep(m.a), rep(m.b));
    return { stage: i + 1, c1, c2, coef: cum, inc: m.d };
  });
  const shown = [...rows.slice(0, 4), null, ...rows.slice(-6)];
  let aggHtml = `<table class="spss-out"><caption>Agglomeration Schedule（例 7.4 · Ward 法，已标准化）</caption>
    <tr><th>Stage</th><th>Cluster 1</th><th>Cluster 2</th><th>Coefficients</th><th>本步增量</th></tr>`;
  shown.forEach(r => {
    if (!r) { aggHtml += `<tr><td colspan="5" style="text-align:center;color:var(--muted)">……（中间 20 步略）……</td></tr>`; return; }
    const isJump = r.stage >= 28;
    const exp = r.stage === 1
      ? `第 1 步合并距离最近的 <b>29 青海</b> 与 <b>30 宁夏</b>，类内离差平方和仅增加 ${fmt(r.inc, 3)}。`
      : r.stage === 27
      ? `第 27 步（合并后剩 <b>4 类</b>）：Coefficients 从 29.077 温和上升到 39.440，增幅不大，说明这一步合并很合理。`
      : r.stage === 28
      ? `<b>关键拐点！</b>第 28 步（强行把 4 类压成 3 类）：Coefficients 从 39.440 <b>猛跳到 70.103</b>（+30.66）！说明这两类其实差很远，停在合并前的 <b>4 类</b> 最合适。`
      : r.stage === 30
      ? `最后一步（第 30 步）：31 个省全部合为 1 类，总离差平方和 = 30 × 6 = <b>180.000</b>（正好等于教材表 7.24！）。`
      : `第 ${r.stage} 步：合并 ${PROV[r.c1 - 1][0]}(${r.c1}) 所在类与 ${PROV[r.c2 - 1][0]}(${r.c2}) 所在类，累积系数 = ${fmt(r.coef, 3)}。`;
    aggHtml += `<tr><td>${r.stage}</td><td>${r.c1} ${PROV[r.c1 - 1][0]}</td><td>${r.c2} ${PROV[r.c2 - 1][0]}</td>
      <td class="${isJump ? 'key' : ''}" data-exp="${exp}">${fmt(r.coef, 3)}</td><td>+${fmt(r.inc, 3)}</td></tr>`;
  });
  aggHtml += '</table>';
  $('#s6AggTable').innerHTML = aggHtml;
  bindExplain($('#s6AggTable'), $('#s6AggExp'));

  // Horizontal SPSS-style Dendrogram for 31 provinces
  const drawProvDendro = k => {
    const svg = $('#s6Dendro');
    const w = 430, rowH = 15, topM = 28, leftM = 66, rightM = 16, botM = 12;
    const h = topM + PROV.length * rowH + botM;
    svg.innerHTML = '';
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.setAttribute('width', w); svg.setAttribute('height', h);

    const maxC = tree.height[merges[merges.length - 1].id];
    const sx = v => leftM + (v / maxC) * (w - leftM - rightM);
    const sy = idx => topM + idx * rowH + rowH / 2;
    const labs = St.cutTree(merges, PROV.length, k);

    // Top axis (SPSS rescaled distance 0 .. 25)
    el('line', { x1: leftM, x2: w - rightM, y1: topM - 8, y2: topM - 8, stroke: '#9aa0aa' }, svg);
    [0, 5, 10, 15, 20, 25].forEach(t => {
      const x = leftM + (t / 25) * (w - leftM - rightM);
      el('line', { x1: x, x2: x, y1: topM - 12, y2: topM - 8, stroke: '#9aa0aa' }, svg);
      el('text', { x, y: topM - 15, 'text-anchor': 'middle', 'font-size': 10, fill: 'var(--muted)' }, svg).textContent = t;
    });
    el('text', { x: leftM - 6, y: topM - 15, 'text-anchor': 'end', 'font-size': 10, fill: 'var(--muted)' }, svg).textContent = '相对距离';

    // Leaf labels
    tree.order.forEach((leaf, idx) => {
      const col = PALETTE[labs[leaf] % PALETTE.length];
      el('text', { x: leftM - 6, y: sy(idx) + 3.5, 'text-anchor': 'end', 'font-size': 11, 'font-weight': 600, fill: col }, svg).textContent = PROV[leaf][0];
    });
    // Branches
    merges.forEach(m => {
      const ya = sy(tree.pos[m.a]), yb = sy(tree.pos[m.b]);
      const xa = sx(tree.height[m.a]), xb = sx(tree.height[m.b]), xm = sx(tree.height[m.id]);
      el('line', { x1: xa, x2: xm, y1: ya, y2: ya, stroke: 'var(--ink)', 'stroke-width': 1.2 }, svg);
      el('line', { x1: xb, x2: xm, y1: yb, y2: yb, stroke: 'var(--ink)', 'stroke-width': 1.2 }, svg);
      el('line', { x1: xm, x2: xm, y1: ya, y2: yb, stroke: 'var(--ink)', 'stroke-width': 1.2 }, svg);
    });
    // Vertical cut line
    const hLo = tree.height[merges[PROV.length - k - 1].id];
    const hHi = tree.height[merges[PROV.length - k].id];
    const cutX = sx((hLo + hHi) / 2);
    el('line', { x1: cutX, x2: cutX, y1: topM - 8, y2: h - botM, stroke: 'var(--false)', 'stroke-width': 2, 'stroke-dasharray': '5 4' }, svg);

    // Members summary
    const groups = Array.from({ length: k }, () => []);
    labs.forEach((c, i) => groups[c].push(PROV[i][0]));
    $('#s6Members').innerHTML = groups.map((g, c) =>
      `<div style="font-size:13px;margin:4px 0;padding:4px 8px;border-left:3px solid ${PALETTE[c]};background:${PALETTE[c]}14"><b>第 ${c + 1} 类（${g.length} 个）：</b>${g.join('、')}</div>`
    ).join('');
  };

  $('#s6Cut').addEventListener('input', e => {
    const k = +e.target.value;
    $('#s6CutV').textContent = `${k} 类`;
    drawProvDendro(k);
  });
  drawProvDendro(4);

  // Tab 2: K-Means on Ex 7.5 (use the 4 initial cases SPSS chose in Table 7.28: 广东18, 北京0, 浙江10, 西藏25)
  const kmInit = [18, 0, 10, 25].map(i => Z[i]);
  const km = St.kmeans(Z, 4, kmInit);
  const kmLabels = ['经济总量巨无霸（苏鲁粤）', '高人均高消费直辖市（京津沪）', '中等偏上经济大省', '发展中/西部省区'];
  let kmHtml = `<table class="spss-out"><caption>Final Cluster Centers（例 7.5 · Z-score 标准化后，迭代 ${km.history.length} 次收敛）</caption>
    <tr><th>指标（Z-score）</th><th>第 1 类</th><th>第 2 类</th><th>第 3 类</th><th>第 4 类</th></tr>`;
  PROV_VARS.forEach((v, j) => {
    kmHtml += `<tr><td class="l">${v}</td>`;
    km.centers.forEach((c, ci) => {
      const val = c[j];
      const cls = Math.abs(val) >= 1.5 ? 'key' : '';
      const exp = `<b>第 ${ci + 1} 类</b>的 <b>${v}</b> 标准化均值 = ${fmt(val, 2)}：${val > 0.5 ? '明显高于全国平均' : val < -0.5 ? '明显低于全国平均' : '接近全国平均'}。`;
      kmHtml += `<td class="${cls}" data-exp="${exp}">${fmt(val, 3)}</td>`;
    });
    kmHtml += '</tr>';
  });
  kmHtml += '</table>';
  $('#s6KmTable').innerHTML = kmHtml;
  bindExplain($('#s6KmTable'), $('#s6KmExp'));

  const kmGroups = Array.from({ length: 4 }, () => []);
  km.labels.forEach((c, i) => kmGroups[c].push(PROV[i][0]));
  $('#s6KmMembers').innerHTML = kmGroups.map((g, c) =>
    `<div class="msg" style="background:${PALETTE[c]}15;border-left:4px solid ${PALETTE[c]};margin:6px 0"><b>第 ${c + 1} 类 · ${kmLabels[c]}（${g.length} 个）：</b>${g.join('、')}</div>`
  ).join('');

  // Tab switch
  $('#tabHC').addEventListener('click', () => {
    $('#tabHC').classList.add('sel'); $('#tabKM').classList.remove('sel');
    $('#panelHC').style.display = ''; $('#panelKM').style.display = 'none';
  });
  $('#tabKM').addEventListener('click', () => {
    $('#tabKM').classList.add('sel'); $('#tabHC').classList.remove('sel');
    $('#panelKM').style.display = ''; $('#panelHC').style.display = 'none';
  });
})();

/* ================= exercises ================= */
Quiz.mcq($('#e1Box'), {
  q: '对 31 个省市的“人均 GDP（元）”和“人口增长率（%）”做聚类分析，如果不先标准化会怎样？',
  options: [
    'SPSS 会直接报错无法运行',
    '数值动辄几万的“人均 GDP”会主导欧氏距离，“人口增长率”几乎不起作用',
    '聚类速度会变慢十倍',
    '标准化只对 K-Means 有用，对系统聚类没有影响',
  ],
  answer: 1,
  explain: '欧氏距离直接把各维度的平方差相加，量级大的变量会以绝对优势压倒量级小的变量，系统聚类和 K-Means 都需要先标准化。',
  prog: 'L9E1',
});

// E2: random Agglomeration Schedule elbow reading
(() => {
  const gen = () => {
    const rng = RNG(Math.floor(Math.random() * 1e9));
    const bestK = rng.pick([2, 3, 4]); // optimal number of clusters
    // 20 samples => 19 stages; show stages 14..19 (remaining clusters 6,5,4,3,2,1)
    // Jump happens when merging bestK -> bestK-1, i.e., stage = 20 - bestK + 1
    const jumpStage = 20 - bestK + 1;
    let cur = rng.uniform(5, 9);
    const rows = [];
    for (let st = 14; st <= 19; st++) {
      const inc = st < jumpStage ? rng.uniform(1.5, 3.2) : rng.uniform(16, 28);
      cur += inc;
      rows.push({ st, rem: 20 - st, coef: cur, inc });
    }
    let h = `<table class="spss-out"><caption>Agglomeration Schedule（共 20 个样本，最后 6 步）</caption>
      <tr><th>Stage（步骤）</th><th>合并后剩余类数</th><th>Coefficients（聚类系数）</th><th>相比上一步增量</th></tr>`;
    rows.forEach(r => {
      h += `<tr><td>${r.st}</td><td>${r.rem} 类</td><td>${fmt(r.coef, 2)}</td><td>+${fmt(r.inc, 2)}</td></tr>`;
    });
    h += '</table>';
    $('#e2Table').innerHTML = h;
    $('#e2Q').innerHTML = '';
    Quiz.mcq($('#e2Q'), {
      q: '根据系数发生“大幅跳变”的位置，这 20 个样本最适合分成几类？',
      options: ['分成 2 类', '分成 3 类', '分成 4 类', '分成 5 类'],
      answer: bestK - 2,
      explain: `第 ${jumpStage} 步（把 ${bestK} 类强行压成 ${bestK - 1} 类）时系数突然猛增，说明应该停在合并之前，分成 <b>${bestK} 类</b>最合适。`,
      prog: 'L9E2',
    });
  };
  $('#e2New').addEventListener('click', gen);
  gen();
})();

Quiz.fill($('#e3Box'), {
  answer: 5,
  tol: 0.01,
  placeholder: '输入数字',
  hint: 'x 差 3，y 差 4，勾三股四弦五：√(3² + 4²) = ？',
  explain: '√[(4 − 1)² + (6 − 2)²] = √(9 + 16) = √25 = 5。这就是两点在平面上的直线距离。',
  prog: 'L9E3',
});

Quiz.tf($('#e4Box'), [
  { s: '聚类分析需要事先准备一个“因变量 Y（真实类别标签）”。', a: false, why: '聚类是无监督方法，没有因变量 Y；有标签的是下一课要学的判别分析。' },
  { s: 'K-Means 聚类必须由分析者提前指定分成几类（k）。', a: true, why: '这是 K-Means 与系统聚类最明显的区别之一。' },
  { s: 'K-Means 每次随机选不同的初始中心，最终结果一定完全相同。', a: false, why: 'K-Means 可能收敛到不同的局部最优解，所以初始中心会影响结果。' },
  { s: '最短距离法（Single linkage）容易出现把两团拉成一条细长链的“链式效应”。', a: true, why: '因为它只看两类最近的一对点，中间几个过渡点就会把两类粘在一起。' },
  { s: '如果有 50,000 条电商用户记录要分群，应优先选系统聚类而不是 K-Means。', a: false, why: '系统聚类要算两两距离且画树状图，样本很大时极慢；大样本应选 K-Means。' },
], 'L9E4');

Quiz.mcq($('#e5Box'), {
  q: '看上表：人均 GDP（+2.27）和人均消费支出（+2.43）远超全国平均，但年末总人口（−0.84）和固定资产投资（−0.80）偏低。这最可能是哪一类省市？',
  options: [
    '江苏、山东、广东（人口大省 + 经济总量巨无霸）',
    '北京、天津、上海（人均极高、消费极强、人口规模相对不大的直辖市）',
    '青海、宁夏、西藏（经济总量和人均都偏低的西部省区）',
    '河南、四川、河北（人口多、人均偏低的中西部/农业大省）',
  ],
  answer: 1,
  explain: 'Z-score > 0 表示高于全国平均，< 0 表示低于平均。人均双高（+2.27 / +2.43）而总人口偏少（−0.84），正是京津沪三大直辖市的典型画像！',
  prog: 'L9E5',
});
