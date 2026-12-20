// Lesson 10 · 判别分析
// 教材例 8.1（p.183-190）：13 个已知类别省市 + 3 个待判省（7 项经济效益指标）
// [地区, x1工业增加值率, x2总资产贡献率, x3资产负债率, x4流动资产周转次数, x5成本费用利润率, x6劳动生产率, x7产品销售率, 类别]
const EX81_TRAIN = [
  ['北京', 27.90, 5.22, 57.23, 1.31, 2.63, 2987.95, 98.10, 1],
  ['天津', 27.28, 8.12, 58.84, 1.85, 6.80, 8191.27, 99.35, 2],
  ['河北', 36.46, 8.12, 60.28, 1.49, 5.49, 2629.81, 98.90, 1],
  ['山西', 36.80, 5.41, 62.59, 0.88, 2.49, 4413.53, 97.97, 1],
  ['内蒙古', 38.09, 6.09, 57.37, 1.24, 2.31, 5129.88, 99.02, 1],
  ['辽宁', 28.15, 7.36, 59.49, 1.48, 4.67, 7955.68, 98.37, 2],
  ['吉林', 28.18, 8.28, 64.72, 1.28, 6.20, 141.03, 98.89, 2],
  ['上海', 29.29, 9.01, 47.48, 1.51, 7.21, 8816.16, 99.46, 2],
  ['江苏', 26.48, 8.58, 59.73, 1.68, 4.48, 6044.81, 98.26, 2],
  ['浙江', 26.48, 10.84, 55.04, 1.85, 6.67, 6785.21, 98.22, 2],
  ['安徽', 32.67, 7.35, 60.96, 1.36, 2.67, 5674.30, 99.11, 1],
  ['福建', 34.22, 10.89, 58.52, 1.85, 6.79, 1263.70, 97.84, 2],
  ['江西', 28.51, 6.40, 67.53, 1.19, 1.55, 9123.49, 98.11, 1],
];
const EX81_NEW = [
  ['山东', 32.60, 11.70, 61.54, 1.92, 8.42, 52621.24, 98.32],
  ['河南', 30.77, 7.39, 65.02, 1.23, 4.07, 29296.86, 98.31],
  ['湖北', 33.75, 7.46, 62.58, 1.23, 4.58, 49374.62, 101.23],
];

// Leave-one-out cross-validation for St.lda
function looCV(X, y) {
  const classes = [...new Set(y)].sort((a, b) => a - b);
  const conf = classes.map(() => classes.map(() => 0));
  const preds = [];
  for (let i = 0; i < X.length; i++) {
    const Xi = X.filter((_, j) => j !== i);
    const yi = y.filter((_, j) => j !== i);
    const p = St.lda(Xi, yi).predict(X[i]);
    preds.push(p);
    conf[classes.indexOf(y[i])][classes.indexOf(p)]++;
  }
  const right = preds.filter((p, i) => p === y[i]).length;
  return { classes, confusion: conf, accuracy: right / X.length, preds };
}

// Draw 2D LDA decision regions via fine grid + exact linear boundary for 2-class case
function drawLdaRegions(P, model, nx = 44, ny = 32) {
  const [x0, x1] = P.x, [y0, y1] = P.y;
  const dx = (x1 - x0) / nx, dy = (y1 - y0) / ny;
  for (let ix = 0; ix < nx; ix++) {
    for (let iy = 0; iy < ny; iy++) {
      const cx = x0 + (ix + 0.5) * dx, cy = y0 + (iy + 0.5) * dy;
      const cls = model.predict([cx, cy]);
      const ci = model.classes.indexOf(cls);
      P.rect(x0 + ix * dx, y0 + iy * dy, x0 + (ix + 1) * dx, y0 + (iy + 1) * dy, {
        fill: PALETTE[ci], opacity: 0.13, 'shape-rendering': 'crispEdges',
      });
    }
  }
  // Exact boundary line(s) for pairs of classes where those two are top scorers
  if (model.classes.length === 2) {
    const a = model.coef[0][0] - model.coef[1][0];
    const b = model.coef[0][1] - model.coef[1][1];
    const c = model.const0[0] - model.const0[1];
    // a*x + b*y + c = 0 -> clip to [x0,x1] x [y0,y1]
    const pts = [];
    if (Math.abs(b) > 1e-9) {
      [x0, x1].forEach(x => { const y = -(a * x + c) / b; if (y >= y0 && y <= y1) pts.push([x, y]); });
    }
    if (Math.abs(a) > 1e-9) {
      [y0, y1].forEach(y => { const x = -(b * y + c) / a; if (x > x0 && x < x1) pts.push([x, y]); });
    }
    if (pts.length >= 2) {
      P.seg(pts[0][0], pts[0][1], pts[1][0], pts[1][1], { stroke: 'var(--ink)', 'stroke-width': 2.2, 'stroke-dasharray': '6 4' });
    }
  }
}

// Draw a 5-point star marker at data coordinates (x, y)
function drawStar(P, x, y, fill, r = 10) {
  const cx = P.sx(x), cy = P.sy(y), pts = [];
  for (let i = 0; i < 10; i++) {
    const ang = -Math.PI / 2 + i * Math.PI / 5;
    const rad = i % 2 === 0 ? r : r * 0.45;
    pts.push(`${(cx + Math.cos(ang) * rad).toFixed(1)},${(cy + Math.sin(ang) * rad).toFixed(1)}`);
  }
  return el('polygon', { points: pts.join(' '), fill, stroke: '#fff', 'stroke-width': 1.8 }, P.top);
}

/* ================= §1 supervised intro (Ex 8.1 2D preview) ================= */
(() => {
  const X2 = EX81_TRAIN.map(r => [r[2], r[5]]); // x2 总资产贡献率, x5 成本费用利润率
  const y = EX81_TRAIN.map(r => r[8]);
  const model = St.lda(X2, y);
  const fullModel = St.lda(EX81_TRAIN.map(r => r.slice(1, 8)), y);
  const P = Plot($('#s1Plot'), { w: 500, h: 320, x: [4, 13], y: [0.5, 9.5], xlabel: '总资产贡献率 x₂（%）', ylabel: '成本费用利润率 x₅（%）' });
  let selIdx = null;

  const render = () => {
    P.clear();
    drawLdaRegions(P, model, 42, 30);
    EX81_TRAIN.forEach((r, i) => {
      const ci = r[8] - 1;
      P.dot(X2[i][0], X2[i][1], { r: 6, fill: PALETTE[ci], 'fill-opacity': 0.9, stroke: '#fff', 'stroke-width': 1.2 });
      P.text(X2[i][0] + 0.16, X2[i][1] + 0.14, r[0], { 'font-size': 11, fill: 'var(--ink)' });
    });
    // Legend labels
    P.text(4.3, 1.0, '第 1 类领地', { fill: PALETTE[0], 'font-weight': 700, 'font-size': 12 });
    P.text(12.7, 9.0, '第 2 类领地', { fill: PALETTE[1], 'font-weight': 700, 'font-size': 12, 'text-anchor': 'end' });

    const msg = $('#s1Msg');
    if (selIdx === null) {
      msg.className = 'msg info';
      msg.innerHTML = '蓝点 = 已知的第 1 类（6 省），红点 = 已知的第 2 类（7 省），虚线是 LDA 画出的分界线。点上方按钮，看看 3 个待判新省份落进哪块领地！';
    } else {
      const nr = EX81_NEW[selIdx];
      const p2 = model.predict([nr[2], nr[5]]);
      const p7 = fullModel.predict(nr.slice(1, 8));
      drawStar(P, nr[2], nr[5], PALETTE[p2 - 1], 11);
      P.text(nr[2] + 0.25, nr[5] - 0.35, `★ ${nr[0]}`, { fill: PALETTE[p2 - 1], 'font-weight': 800, 'font-size': 13 }, P.top);
      msg.className = 'msg ok';
      msg.innerHTML = `待判新样本 <b>${nr[0]}</b>（x₂ = ${nr[2]}%，x₅ = ${nr[5]}%）：落在<b>第 ${p2} 类领地</b>！用全部 7 项指标代入教材例 8.1 的完整判别函数，同样被判入<b>第 ${p7} 类</b>。`;
    }
  };

  $$('[data-prov]').forEach(btn => btn.addEventListener('click', () => {
    selIdx = +btn.dataset.prov;
    $$('[data-prov]').forEach(b => b.classList.toggle('sel', b === btn));
    render();
  }));
  $('#s1Clear').addEventListener('click', () => {
    selIdx = null;
    $$('[data-prov]').forEach(b => b.classList.remove('sel'));
    render();
  });
  render();
})();

/* ================= §2 interactive 2-class / 3-class LDA boundary ================= */
(() => {
  const DATA2 = {
    xlabel: '月收入（千元）', ylabel: '资产负债率（%）',
    x: [2, 22], y: [10, 90],
    names: ['正常还款', '违约风险'],
    pts: [
      [13.5, 26, 0], [15.2, 32, 0], [17.0, 22, 0], [18.5, 38, 0], [12.8, 35, 0], [16.4, 42, 0], [19.2, 28, 0], [14.5, 20, 0],
      [6.2, 68, 1], [7.8, 74, 1], [9.5, 62, 1], [5.4, 58, 1], [8.8, 78, 1], [10.4, 66, 1], [6.8, 82, 1], [11.2, 56, 1],
    ],
  };
  // 3-class scenario inspired by Ch8 Exercise 4 (饮料销售：畅销/平销/滞销)
  const DATA3 = {
    xlabel: '顾客口味评分（0–10）', ylabel: '品牌信任度评分（0–10）',
    x: [1, 10], y: [1, 10],
    names: ['畅销', '平销', '滞销'],
    pts: [
      [7.6, 8.2, 0], [8.4, 7.8, 0], [7.2, 7.3, 0], [8.8, 8.6, 0], [8.0, 6.9, 0], [6.9, 8.5, 0],
      [5.2, 5.6, 1], [6.1, 4.8, 1], [4.8, 6.2, 1], [5.8, 5.4, 1], [6.4, 5.9, 1], [5.0, 4.6, 1],
      [2.6, 3.2, 2], [3.4, 2.5, 2], [2.2, 4.1, 2], [3.8, 3.4, 2], [2.9, 2.2, 2], [4.1, 2.6, 2],
    ],
  };

  let mode = 2;
  let pts = DATA2.pts.map(r => r.slice());
  let query = [12.0, 50.0];
  let P = Plot($('#s2Plot'), { w: 500, h: 340, x: DATA2.x, y: DATA2.y, xlabel: DATA2.xlabel, ylabel: DATA2.ylabel });

  const cfg = () => (mode === 2 ? DATA2 : DATA3);

  const rebuildPlot = () => {
    const c = cfg();
    P = Plot($('#s2Plot'), { w: 500, h: 340, x: c.x, y: c.y, xlabel: c.xlabel, ylabel: c.ylabel });
    P.onClick((x, y, e) => {
      if (e.target.classList.contains('drag')) return;
      query = [x, y];
      render();
    });
  };

  const render = () => {
    const c = cfg();
    const X = pts.map(r => [r[0], r[1]]);
    const y = pts.map(r => r[2]);
    const model = St.lda(X, y);
    P.clear();
    drawLdaRegions(P, model, 46, 34);

    // Draw group centroids (+)
    model.means.forEach((m, k) => {
      const cx = P.sx(m[0]), cy = P.sy(m[1]);
      el('line', { x1: cx - 7, x2: cx + 7, y1: cy, y2: cy, stroke: PALETTE[k], 'stroke-width': 3 }, P.layer);
      el('line', { x1: cx, x2: cx, y1: cy - 7, y2: cy + 7, stroke: PALETTE[k], 'stroke-width': 3 }, P.layer);
    });

    // Draw draggable training points
    pts.forEach((r, i) => {
      const dot = P.dot(r[0], r[1], { r: 6.5, fill: PALETTE[r[2]], 'fill-opacity': 0.9, stroke: '#fff', 'stroke-width': 1.5 });
      P.draggable(dot, (nx, ny) => { pts[i][0] = nx; pts[i][1] = ny; render(); });
    });

    // Draw query point ★
    const pred = model.predict(query);
    const scores = model.scoreAll(query);
    drawStar(P, query[0], query[1], PALETTE[pred], 11);
    P.text(query[0], query[1] + (c.y[1] - c.y[0]) * 0.055, '★ 新样本', { 'text-anchor': 'middle', 'font-weight': 800, 'font-size': 12, fill: PALETTE[pred] }, P.top);

    const msg = $('#s2Msg');
    msg.className = 'msg ok';
    msg.innerHTML = `新样本位置 (${fmt(query[0], 1)}, ${fmt(query[1], 1)}) → <b>判入：${c.names[pred]}</b>（该类 Fisher 分类得分最高）。点击画布其他位置，或拖动圆点试试！`;

    let tbl = `<table class="dt"><caption>新样本代入各类 Fisher 线性分类函数的得分</caption>
      <thead><tr><th class="l">类别</th><th>分类函数得分 F</th><th>是否最高</th></tr></thead><tbody>`;
    c.names.forEach((nm, k) => {
      const win = k === pred;
      tbl += `<tr><td class="l"><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${PALETTE[k]};margin-right:6px"></span>${nm}</td>
        <td class="${win ? 'key' : ''}">${fmt(scores[k], 2)}</td>
        <td>${win ? '<b class="hl-ok">✓ 最高 → 归此类</b>' : '—'}</td></tr>`;
    });
    tbl += `</tbody></table><p class="muted" style="font-size:13px">训练样本自身回测正确率：<b>${(model.accuracy * 100).toFixed(1)}%</b></p>`;
    $('#s2Scores').innerHTML = tbl;
  };

  $('#s2Mode2').addEventListener('click', () => {
    mode = 2; pts = DATA2.pts.map(r => r.slice()); query = [12.0, 50.0];
    $('#s2Mode2').classList.add('sel'); $('#s2Mode3').classList.remove('sel');
    rebuildPlot(); render();
  });
  $('#s2Mode3').addEventListener('click', () => {
    mode = 3; pts = DATA3.pts.map(r => r.slice()); query = [5.5, 6.8];
    $('#s2Mode3').classList.add('sel'); $('#s2Mode2').classList.remove('sel');
    rebuildPlot(); render();
  });
  $('#s2Reset').addEventListener('click', () => {
    pts = cfg().pts.map(r => r.slice());
    query = mode === 2 ? [12.0, 50.0] : [5.5, 6.8];
    render();
  });

  rebuildPlot();
  render();
})();

/* ================= §3 confusion matrix & overlap lab ================= */
(() => {
  const N_PER = 18;
  let base0 = [], base1 = [];
  const makeBase = seed => {
    const rng = RNG(seed);
    base0 = Array.from({ length: N_PER }, () => [rng.normal(0, 1), rng.normal(0, 1)]);
    base1 = Array.from({ length: N_PER }, () => [rng.normal(0, 1), rng.normal(0, 1)]);
  };
  makeBase(1003);

  const P = Plot($('#s3Plot'), { w: 420, h: 300, x: [0, 10], y: [0, 10], xlabel: '指标 X₁', ylabel: '指标 X₂' });

  const render = () => {
    const sd = +$('#s3Overlap').value;
    $('#s3OverlapV').textContent = sd.toFixed(1);
    const X = [
      ...base0.map(([a, b]) => [3.5 + a * sd, 4.2 + b * sd]),
      ...base1.map(([a, b]) => [6.5 + a * sd, 5.8 + b * sd]),
    ];
    const y = [...new Array(N_PER).fill(0), ...new Array(N_PER).fill(1)];
    const model = St.lda(X, y);
    const cv = looCV(X, y);

    P.clear();
    drawLdaRegions(P, model, 38, 28);
    X.forEach((p, i) => {
      const wrong = model.pred[i] !== y[i];
      P.dot(p[0], p[1], { r: 5.5, fill: PALETTE[y[i]], 'fill-opacity': 0.88 });
      if (wrong) P.dot(p[0], p[1], { r: 9.5, fill: 'none', stroke: 'var(--false)', 'stroke-width': 2.2 });
    });

    const mkConf = (title, conf, acc) => `
      <table class="spss-out"><caption>${title}（整体正确率：${(acc * 100).toFixed(1)}%）</caption>
        <tr><th>实际 \\ 预测</th><th>预测为 A 类</th><th>预测为 B 类</th><th>本类正确率</th></tr>
        <tr><td class="l">实际 A 类</td><td class="key">${conf[0][0]}</td><td>${conf[0][1]}</td><td>${(conf[0][0] / N_PER * 100).toFixed(1)}%</td></tr>
        <tr><td class="l">实际 B 类</td><td>${conf[1][0]}</td><td class="key">${conf[1][1]}</td><td>${(conf[1][1] / N_PER * 100).toFixed(1)}%</td></tr>
      </table>`;

    $('#s3Tables').innerHTML = mkConf('Original 自身验证', model.confusion, model.accuracy) + mkConf('Cross-validated 留一交叉验证', cv.confusion, cv.accuracy);
    const msg = $('#s3Msg');
    const acc = cv.accuracy;
    msg.className = 'msg ' + (acc >= 0.85 ? 'ok' : acc >= 0.7 ? 'warn' : 'bad');
    msg.innerHTML = `当前交叉验证正确率 <b>${(acc * 100).toFixed(1)}%</b>（共 ${2 * N_PER} 人，判错 ${Math.round((1 - acc) * 2 * N_PER)} 人）。${
      acc >= 0.85 ? '两类分得较开，判别效果很好！' : acc >= 0.7 ? '两类有一定重叠，边界附近开始出现误判。' : '两类高度重叠，线性判别已经很难区分。'
    }`;
  };

  $('#s3Overlap').addEventListener('input', render);
  $('#s3Resample').addEventListener('click', () => { makeBase(Math.floor(Math.random() * 1e9)); render(); });
  render();
})();

/* ================= §4 SPSS Ex 8.1 real data ================= */
(() => {
  const X13 = EX81_TRAIN.map(r => r.slice(1, 8));
  const y13 = EX81_TRAIN.map(r => r[8]);
  const model = St.lda(X13, y13);
  const cv = looCV(X13, y13);
  const newPreds = EX81_NEW.map(r => {
    const x = r.slice(1, 8);
    return { name: r[0], pred: model.predict(x), scores: model.scoreAll(x) };
  });
  const ungrp = [newPreds.filter(p => p.pred === 1).length, newPreds.filter(p => p.pred === 2).length];
  const oc = model.confusion, cc = cv.confusion;
  const pct = (a, b) => (a / b * 100).toFixed(1);

  $('#s4ClassTable').innerHTML = `
    <table class="spss-out"><caption>Classification Results（教材表 8.5 · 实时计算）</caption>
      <tr><th colspan="2" rowspan="2"></th><th rowspan="2">group</th><th colspan="2">Predicted Group</th><th rowspan="2">Total</th></tr>
      <tr><th>1</th><th>2</th></tr>
      <tr><td class="l" rowspan="3"><b>Original</b><br><span class="muted">自身验证</span></td><td class="l" rowspan="3">Count</td>
        <td>1</td><td class="key" data-exp="自身验证中，实际第 1 类的 6 个省全部被判对（6/6 = 100%）。">${oc[0][0]}</td><td>${oc[0][1]}</td><td>${oc[0][0] + oc[0][1]}</td></tr>
      <tr><td>2</td><td>${oc[1][0]}</td><td class="key" data-exp="自身验证中，实际第 2 类的 7 个省全部被判对（7/7 = 100%）。">${oc[1][1]}</td><td>${oc[1][0] + oc[1][1]}</td></tr>
      <tr><td class="l">Ungrouped</td><td>${ungrp[0]}</td><td class="key" data-exp="<b>待判新样本！</b>山东、河南、湖北在数据表里 group 留空，SPSS 自动归入 Ungrouped cases，这里 3 个省全部被判入第 2 类。">${ungrp[1]}</td><td>${ungrp[0] + ungrp[1]}</td></tr>
      <tr><td class="l" rowspan="2"><b>Cross-validated</b><br><span class="muted">留一交叉验证</span></td><td class="l" rowspan="2">Count (%)</td>
        <td>1</td><td class="key" data-exp="<b>留一交叉验证：</b>每次藏起 1 个省，用另外 12 个省建规则来猜它。第 1 类 6 个省里只猜对 3 个（50.0%），错判 3 个！">${cc[0][0]} (${pct(cc[0][0], 6)}%)</td><td>${cc[0][1]} (${pct(cc[0][1], 6)}%)</td><td>6</td></tr>
      <tr><td>2</td><td>${cc[1][0]} (${pct(cc[1][0], 7)}%)</td><td class="key" data-exp="留一交叉验证中，第 2 类 7 个省猜对 6 个（85.7%），错判 1 个。">${cc[1][1]} (${pct(cc[1][1], 7)}%)</td><td>7</td></tr>
      <tr><td class="l" colspan="6" style="font-size:12px;background:#faf8f2">
        <span data-exp="自身验证总正确率 = (6+7)/13 = 100.0%。因为样本只有 13 个、变量却有 7 个，属于“开卷考原题”，虚高严重。">a. <b>${(model.accuracy * 100).toFixed(1)}%</b> of original grouped cases correctly classified.</span><br>
        <span data-exp="<b>最该盯住的数字！</b>留一交叉验证总正确率 = (3+6)/13 = 69.2%。比自身验证低了 30 个百分点，说明规则泛化能力一般。">c. <b>${(cv.accuracy * 100).toFixed(1)}%</b> of cross-validated grouped cases correctly classified.</span>
      </td></tr>
    </table>`;
  bindExplain($('#s4ClassTable'), $('#s4ClassExp'));

  let nt = `<table class="spss-out"><caption>3 个待判省的 Fisher 分类得分（表 8.3 函数）</caption>
    <tr><th class="l">待判省</th><th>第 1 类得分 F₁</th><th>第 2 类得分 F₂</th><th>判入类别</th></tr>`;
  newPreds.forEach(p => {
    nt += `<tr><td class="l"><b>${p.name}</b></td><td>${fmt(p.scores[0], 1)}</td><td class="key">${fmt(p.scores[1], 1)}</td><td><b>第 ${p.pred} 类</b></td></tr>`;
  });
  nt += '</table>';
  $('#s4NewTable').innerHTML = nt;
})();

/* ================= §5 cluster vs discriminant sorting game ================= */
Quiz.sort($('#s5Sort'), {
  zones: [
    { id: 'cl', label: '用聚类分析（无标签）', cls: 'a' },
    { id: 'da', label: '用判别分析（有标签）', cls: 'c' },
  ],
  items: [
    { text: '把 1000 名匿名网购用户按消费习惯自动分成 4 群', zone: 'cl' },
    { text: '根据历史“违约/正常”贷款记录，判断新申请人会不会违约', zone: 'da' },
    { text: '用 31 个省市的经济指标探索自然形成哪几个梯队', zone: 'cl' },
    { text: '医院已有“良性/恶性”病例库，据此给新患者的化验单归类', zone: 'da' },
    { text: '把 50 款奶茶按甜度、热量、价格自动归堆以便设计菜单', zone: 'cl' },
    { text: '已有“畅销/平销/滞销”产品数据，预测一款新品会属于哪一档', zone: 'da' },
    { text: '已知一批邮件是垃圾还是正常，建规则拦截新来的垃圾邮件', zone: 'da' },
    { text: '把全校 200 个社团按活跃度与成员构成自然划分类型', zone: 'cl' },
  ],
});

/* ================= exercises ================= */
Quiz.mcq($('#e1Box'), {
  q: '下面哪种情况最适合使用“判别分析”？',
  options: [
    '手里有 500 条用户消费数据，没有任何分类标签，想看看能分成几类人',
    '手里已有 200 家公司的财务指标及“ST 退市 / 正常经营”标签，想建规则预测新公司是否会退市',
    '想预测明年某城市的 GDP 具体数值（连续变量）',
    '想检验男生和女生的平均身高是否有显著差异',
  ],
  answer: 1,
  explain: '判别分析的前提是“已有明确的分类标签”，目的是建规则给新样本归类；A 是聚类，C 是回归，D 是 t 检验。',
  prog: 'L10E1',
});

// E2: random Classification Results reading
(() => {
  const ok = { acc: false, worst: false };
  const gen = () => {
    const rng = RNG(Math.floor(Math.random() * 1e9));
    // 3 classes, n=20 each, total=60
    const accs = [rng.int(16, 19), rng.int(10, 14), rng.int(15, 19)];
    // shuffle which class is worst so answer varies
    const perm = rng.shuffle([0, 1, 2]);
    const diag = perm.map(i => accs[i]);
    const mat = diag.map((d, r) => {
      const err = 20 - d;
      const e1 = rng.int(0, err), e2 = err - e1;
      const row = [0, 0, 0];
      row[r] = d;
      const others = [0, 1, 2].filter(c => c !== r);
      row[others[0]] = e1; row[others[1]] = e2;
      return row;
    });
    const totalRight = diag[0] + diag[1] + diag[2];
    const overallPct = (totalRight / 60 * 100).toFixed(1);
    const worstIdx = diag.indexOf(Math.min(...diag));
    const names = ['第 1 类', '第 2 类', '第 3 类'];

    $('#e2Table').innerHTML = `
      <table class="spss-out"><caption>Cross-validated Classification Results（共 60 个样本，每类 20 个）</caption>
        <tr><th>实际 \\ 预测</th><th>预测为第 1 类</th><th>预测为第 2 类</th><th>预测为第 3 类</th><th>Total</th></tr>
        ${mat.map((row, r) => `<tr><td class="l">实际 ${names[r]}</td>${row.map((v, c) => `<td class="${r === c ? 'key' : ''}">${v}</td>`).join('')}<td>20</td></tr>`).join('')}
      </table>`;

    ok.acc = ok.worst = false;
    const q = $('#e2Q'); q.innerHTML = '';
    const ask = (text, opts, right, key, hint) => {
      const box = hel('div', { style: 'margin:8px 0' }, `<p style="margin:4px 0"><b>${text}</b></p>`, q);
      const bar = hel('div', { class: 'toolbar' }, '', box);
      const msg = hel('div', { class: 'msg' }, '', box);
      opts.forEach((o, i) => hel('button', {
        class: 'btn small', onclick: e => {
          $$('button', bar).forEach(b => b.classList.remove('choice', 'right', 'wrongc'));
          if (i === right) {
            e.currentTarget.classList.add('choice', 'right');
            msg.className = 'msg ok'; msg.textContent = '✓ 对！';
            ok[key] = true;
            if (ok.acc && ok.worst) Progress.mark('L10E2');
          } else {
            e.currentTarget.classList.add('choice', 'wrongc');
            msg.className = 'msg bad'; msg.textContent = '✗ ' + hint;
          }
        },
      }, o, bar));
    };
    const wrongPcts = [((totalRight - 6) / 60 * 100).toFixed(1), ((totalRight + 5) / 60 * 100).toFixed(1), (diag[worstIdx] / 20 * 100).toFixed(1)];
    const accOpts = [overallPct + '%', ...wrongPcts];
    const order = rng.shuffle([0, 1, 2, 3]);
    ask('① 整体判别正确率是多少？（把主对角线 3 个黄色数字加起来除以 60）', order.map(i => accOpts[i]), order.indexOf(0), 'acc', `把 ${diag.join(' + ')} = ${totalRight} 除以 60。`);
    ask('② 哪一类最容易被错判（本类正确率最低）？', names, worstIdx, 'worst', '找主对角线上数字最小的那一行。');
  };
  $('#e2New').addEventListener('click', gen);
  gen();
})();

Quiz.tf($('#e3Box'), [
  { s: '自身验证（Original）的正确率往往比留一交叉验证（Cross-validated）更乐观、更容易虚高。', a: true, why: '自身验证用建规则的样本回测自己，相当于考做过的原题；交叉验证更真实。' },
  { s: '在 SPSS 判别分析输出中，Ungrouped cases 表示那些原始数据里“类别留空、等待预测归类”的新样本。', a: true, why: '例 8.1 里的山东、河南、湖北就是以 Ungrouped cases 出现在结果表里的。' },
  { s: '判别分析的因变量（Grouping Variable）可以是连续数值，比如身高（cm）。', a: false, why: '判别分析的因变量必须是离散的分类变量（如 1/2 类）；因变量连续时应做回归分析。' },
  { s: '把新样本代入各类的 Fisher 线性分类函数后，应该归入函数值最小的那一类。', a: false, why: '应该归入函数值<b>最大</b>的那一类！' },
  { s: '样本量很少却塞进很多自变量时，容易导致自身验证接近 100%、但交叉验证大幅下跌。', a: true, why: '这就是过拟合，例 8.1（13 个样本 7 个变量，100% 跌到 69.2%）正是典型案例。' },
], 'L10E3');

Quiz.fill($('#e4Box'), {
  answer: '1',
  placeholder: '输入 1 或 2',
  hint: '把 x₁ = 4, x₂ = 2 分别代入：F₁ = 2×4 + 2 − 5，F₂ = 4 + 3×2 − 8，谁大归谁！',
  explain: 'F₁ = 2×4 + 2 − 5 = 5，F₂ = 4 + 3×2 − 8 = 2。因为 F₁ > F₂，所以该新样本应判入第 1 类！',
  prog: 'L10E4',
});

// E5: Day 15 Friday SPSS lab checklist (covers L8 regression diagnostics, L9 clustering, L10 discriminant)
(() => {
  const TASKS = [
    {
      title: '① 回归诊断（第 8 课）：跑一次带共线性的多元回归，看 VIF 与残差图',
      detail: '路径：Analyze › Regression › Linear → Statistics 勾 Collinearity diagnostics（查 VIF 是否 > 10）→ Plots 把 ZRESID 放 Y、ZPRED 放 X（看散点是否呈喇叭口），顺便勾选 Durbin-Watson（看 DW 是否接近 2）。',
    },
    {
      title: '② 系统聚类（第 9 课）：先标准化再画树状图',
      detail: '路径：Analyze › Classify › Hierarchical Cluster → Method 选 Ward\'s method 且在 Standardize 勾选 Z scores → Plots 勾 Dendrogram → 观察 Agglomeration Schedule 末尾系数跳变决定分几类。',
    },
    {
      title: '③ K-Means 聚类（第 9 课）：先用 Descriptives 生成 Z 变量再聚类',
      detail: '先 Analyze › Descriptive Statistics › Descriptives 勾选 Save standardized values as variables → 再 Analyze › Classify › K-Means Cluster 选入 Z 变量、设定类数 k → 读懂 Final Cluster Centers 给每一类起名字。',
    },
    {
      title: '④ 判别分析（第 10 课）：留出几个待判样本，重点核对交叉验证正确率',
      detail: '路径：Analyze › Classify › Discriminant → Classify 必须同时勾 Summary table 和 Leave-one-out classification → 对比 Original 与 Cross-validated 正确率，并检查 Ungrouped cases 的归类结果。',
    },
  ];
  const list = $('#e5List');
  const alreadyDone = Progress.has('L10E5');
  const checks = [];
  TASKS.forEach((t, i) => {
    const row = hel('label', {
      style: 'display:flex;gap:10px;align-items:flex-start;padding:10px 12px;margin:8px 0;border:1px solid var(--line);border-radius:12px;background:#fff;cursor:pointer',
    }, '', list);
    const cb = hel('input', { type: 'checkbox', style: 'margin-top:4px;transform:scale(1.2);accent-color:var(--true)' }, null, row);
    if (alreadyDone) cb.checked = true;
    checks.push(cb);
    hel('div', {}, `<b>${t.title}</b><div class="muted" style="font-size:13px;margin-top:2px">${t.detail}</div>`, row);
  });

  const upd = () => {
    const n = checks.filter(c => c.checked).length;
    $('#e5Prog').textContent = `已完成 ${n} / ${TASKS.length} 项`;
    $('#e5Done').disabled = n < TASKS.length;
  };
  checks.forEach(cb => cb.addEventListener('change', upd));
  $('#e5Done').addEventListener('click', () => {
    Progress.mark('L10E5');
    const msg = $('#e5Msg');
    msg.className = 'msg ok';
    msg.textContent = '✓ 太棒了！Day 15 周五 SPSS 集中上机任务已全部完成并打卡！记得把你写好的 2–3 句统计结论交给 AI 帮忙审校一下。';
  });
  if (alreadyDone) {
    const msg = $('#e5Msg');
    msg.className = 'msg ok';
    msg.textContent = '✓ 已完成 Day 15 周五 SPSS 上机打卡！';
  }
  upd();
})();
