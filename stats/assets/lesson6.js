// Lesson 6 · 一元线性回归
// 教材例 6.1（表 6.2）：10 户家庭每周可支配收入 x 与消费支出 y
const EX61_X = [80, 100, 120, 140, 160, 180, 200, 220, 240, 260];
const EX61_Y = [70, 65, 90, 95, 110, 115, 120, 140, 155, 150];

// 教材例 6.5（表 6.1）：2000-2015 年中国城镇居民人均可支配收入 x 与人均消费支出 y（元）
const EX65_X = [6280.0, 6859.6, 7702.8, 8472.2, 9421.6, 10493.0, 11759.5, 13785.8, 15780.8, 17174.7, 19109.4, 21809.8, 24564.7, 26467.0, 28844.0, 31195.0];
const EX65_Y = [4998.0, 5309.0, 6029.9, 6510.9, 7182.1, 7942.9, 8696.6, 9997.5, 11242.9, 12264.6, 13471.5, 15160.9, 16674.3, 18488.0, 19968.0, 21392.0];

/* ================= §1 manual fit vs OLS ================= */
(() => {
  const ols = St.simpleReg(EX61_X, EX61_Y);
  const mx = St.mean(EX61_X), my = St.mean(EX61_Y);
  const P = Plot($('#s1Plot'), { w: 480, h: 320, x: [60, 280], y: [40, 180], xlabel: '每周可支配收入 x（元）', ylabel: '消费支出 y（元）' });
  const B = Plot($('#s1Bar'), { w: 260, h: 320, x: [0, 3], y: [0, 4000], xticks: [], ylabel: '残差平方和 SSE', m: { l: 58, r: 14, t: 24, b: 42 } });

  let b0 = 50, b1 = 0.35, showOls = false;
  const xL = 80, xR = 260;

  const syncSliders = () => {
    $('#s1B0').value = Math.max(-40, Math.min(90, b0));
    $('#s1B1').value = Math.max(-0.2, Math.min(1.0, b1));
    $('#s1B0V').textContent = fmt(b0, 2);
    $('#s1B1V').textContent = fmt(b1, 3);
  };

  const render = () => {
    syncSliders();
    const sse = St.sum(EX61_X.map((x, i) => (EX61_Y[i] - (b0 + b1 * x)) ** 2));

    P.clear();
    // Optional OLS line
    if (showOls) {
      P.seg(60, ols.b[0] + ols.b[1] * 60, 280, ols.b[0] + ols.b[1] * 280, { stroke: 'var(--true)', 'stroke-width': 2.5, 'stroke-dasharray': '6 4' });
      P.text(66, ols.b[0] + ols.b[1] * 66 + 10, 'OLS 最小二乘线', { fill: 'var(--true)', 'font-weight': 700, 'font-size': 11 });
    }
    // Residual vertical segments
    EX61_X.forEach((x, i) => {
      const yhat = b0 + b1 * x;
      P.seg(x, EX61_Y[i], x, yhat, { stroke: 'var(--false)', 'stroke-width': 1.8, 'stroke-opacity': .65 });
    });
    // User line
    P.seg(60, b0 + b1 * 60, 280, b0 + b1 * 280, { stroke: 'var(--accent)', 'stroke-width': 3 });
    // Centroid marker
    P.dot(mx, my, { r: 6, fill: 'none', stroke: 'var(--gold)', 'stroke-width': 2.5 });
    P.text(mx + 6, my - 8, '重心 (170, 111)', { fill: 'var(--gold)', 'font-size': 11, 'font-weight': 600 });
    // Data points
    EX61_X.forEach((x, i) => P.dot(x, EX61_Y[i], { r: 5, fill: 'var(--ink)', 'fill-opacity': .85 }));

    // Two draggable handles on user line at xL and xR
    const yL = b0 + b1 * xL, yR = b0 + b1 * xR;
    const hL = P.dot(xL, Math.max(42, Math.min(178, yL)), { r: 8, fill: 'var(--accent)', stroke: '#fff', 'stroke-width': 2.5 }, P.top);
    const hR = P.dot(xR, Math.max(42, Math.min(178, yR)), { r: 8, fill: 'var(--accent)', stroke: '#fff', 'stroke-width': 2.5 }, P.top);
    P.draggable(hL, (_, ny) => {
      const curR = b0 + b1 * xR;
      b1 = (curR - ny) / (xR - xL);
      b0 = ny - b1 * xL;
      render();
    });
    P.draggable(hR, (_, ny) => {
      const curL = b0 + b1 * xL;
      b1 = (ny - curL) / (xR - xL);
      b0 = curL - b1 * xL;
      render();
    });

    // SSE bar comparison
    const top = Math.max(2000, Math.ceil(sse * 1.15 / 500) * 500);
    B.setDomain([0, 3], [0, top]);
    B.drawAxes();
    B.clear();
    B.rect(0.45, 0, 1.35, sse, { fill: 'var(--accent)', opacity: .82 });
    B.text(0.9, Math.min(top * 0.94, sse + top * 0.04), fmt(sse, 1), { 'text-anchor': 'middle', fill: 'var(--accent)', 'font-weight': 700, 'font-size': 12 });
    B.text(0.9, -top * 0.07, '你的直线', { 'text-anchor': 'middle', 'font-size': 12 });

    B.rect(1.65, 0, 2.55, ols.sse, { fill: 'var(--true)', opacity: .85 });
    B.text(2.1, ols.sse + top * 0.04, fmt(ols.sse, 1), { 'text-anchor': 'middle', fill: 'var(--true)', 'font-weight': 700, 'font-size': 12 });
    B.text(2.1, -top * 0.07, '最小二乘', { 'text-anchor': 'middle', 'font-size': 12 });

    const diff = sse - ols.sse;
    const out = $('#s1Out');
    const close = diff < 5;
    out.className = 'msg ' + (close ? 'ok' : 'info');
    out.innerHTML = `你的直线：<code>ŷ = ${fmt(b0, 2)} ${b1 >= 0 ? '+' : '−'} ${fmt(Math.abs(b1), 3)}x</code>，残差平方和 <b>SSE = ${fmt(sse, 2)}</b>；
      最小二乘最优解：<code>ŷ = ${fmt(ols.b[0], 2)} + ${fmt(ols.b[1], 3)}x</code>，最小 <b>SSE = ${fmt(ols.sse, 2)}</b>。
      ${close ? '🎉 太准了！已经几乎与最小二乘直线重合。' : `你的 SSE 比最优解多出 <b>${fmt(diff, 2)}</b>，继续微调试试看！`}`;
  };

  $('#s1B0').addEventListener('input', e => { b0 = +e.target.value; render(); });
  $('#s1B1').addEventListener('input', e => { b1 = +e.target.value; render(); });
  $('#s1Snap').addEventListener('click', () => { b0 = ols.b[0]; b1 = ols.b[1]; showOls = true; render(); });
  $('#s1ToggleOls').addEventListener('click', () => { showOls = !showOls; render(); });
  $('#s1Reset').addEventListener('click', () => { b0 = 50; b1 = 0.35; showOls = false; render(); });
  render();
})();

/* ================= §2 drag points -> slope / intercept / R² ================= */
(() => {
  const presets = {
    p1: EX61_X.map((x, i) => [x, EX61_Y[i]]),
    p2: [[80, 58], [100, 72], [120, 82], [140, 95], [160, 108], [180, 118], [200, 130], [220, 144], [240, 154], [260, 168]],
    p3: [[80, 162], [100, 148], [120, 136], [140, 130], [160, 115], [180, 104], [200, 92], [220, 85], [240, 72], [260, 62]],
    p4: [[80, 110], [100, 142], [120, 82], [140, 132], [160, 96], [180, 148], [200, 88], [220, 126], [240, 105], [260, 118]],
    p5: [...EX61_X.slice(0, 9).map((x, i) => [x, EX61_Y[i]]), [260, 58]],
  };
  let pts = presets.p1.map(p => p.slice());
  const P = Plot($('#s2Plot'), { w: 500, h: 320, x: [60, 280], y: [40, 180], xlabel: '自变量 x', ylabel: '因变量 y' });

  const render = () => {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const r = St.simpleReg(xs, ys);
    const corr = St.corr(xs, ys);
    P.clear();
    // Regression line
    const y0 = r.b[0] + r.b[1] * 60, y1 = r.b[0] + r.b[1] * 280;
    P.seg(60, y0, 280, y1, { stroke: 'var(--accent)', 'stroke-width': 3 });
    // Points
    pts.forEach((p, i) => {
      const c = P.dot(p[0], p[1], { r: 6.5, fill: 'var(--gold)', stroke: '#fff', 'stroke-width': 1.5 });
      P.draggable(c, (nx, ny) => {
        pts[i] = [Math.round(nx), Math.round(ny)];
        render();
      });
    });
    $('#s2Stats').innerHTML = `
      <table class="dt" style="width:100%"><caption>实时回归指标（n = ${pts.length}）</caption>
        <tr><td class="l">截距 b₀</td><td><b>${fmt(r.b[0], 2)}</b></td></tr>
        <tr><td class="l">斜率 b₁</td><td class="${r.b[1] >= 0 ? 'sig' : 'nsig'}"><b>${fmt(r.b[1], 3)}</b></td></tr>
        <tr><td class="l">相关系数 r</td><td>${fmt(corr, 3)}</td></tr>
        <tr><td class="l">判定系数 R²</td><td class="key">${fmt(r.r2, 3)}</td></tr>
        <tr><td class="l">F 统计量</td><td>${fmt(r.F, 2)}</td></tr>
        <tr><td class="l">显著性 Sig.</td><td>${pBadge(r.pF)}</td></tr>
      </table>
      <p class="muted" style="font-size:13px;margin:8px 0">方程：<code>ŷ = ${fmt(r.b[0], 2)} ${r.b[1] >= 0 ? '+' : '−'} ${fmt(Math.abs(r.b[1]), 3)}x</code><br>
      含义：x 每增加 1 单位，y 平均${r.b[1] >= 0 ? '增加' : '减少'} <b>${fmt(Math.abs(r.b[1]), 3)}</b> 单位。</p>`;
  };

  P.onClick((x, y, e) => {
    if (e.target.classList.contains('drag')) return;
    if (pts.length >= 25) return;
    pts.push([Math.round(x), Math.round(y)]);
    render();
  });

  const btns = [['#s2P1', 'p1'], ['#s2P2', 'p2'], ['#s2P3', 'p3'], ['#s2P4', 'p4'], ['#s2P5', 'p5']];
  btns.forEach(([sel, key]) => {
    $(sel).addEventListener('click', () => {
      btns.forEach(([s]) => $(s).classList.remove('sel'));
      $(sel).classList.add('sel');
      pts = presets[key].map(p => p.slice());
      render();
    });
  });
  render();
})();

/* ================= §3 R² decomposition (SST = SSR + SSE) ================= */
(() => {
  const rng = RNG(601);
  const xs = [80, 95, 110, 125, 140, 155, 170, 185, 200, 215, 230, 245, 260];
  const baseErr = xs.map(() => rng.normal(0, 1));
  let mode = 'res'; // res | reg | tot
  const P = Plot($('#s3Plot'), { w: 470, h: 300, x: [65, 275], y: [20, 210], xlabel: '收入 x', ylabel: '消费 y' });
  const B = Plot($('#s3Bar'), { w: 290, h: 300, x: [0, 3], y: [0, 100], xticks: [], ylabel: '占总变异 SST 的百分比（%）', m: { l: 50, r: 16, t: 22, b: 40 } });

  const render = () => {
    const sigma = +$('#s3Noise').value;
    $('#s3NoiseV').textContent = sigma;
    const ys = xs.map((x, i) => 25 + 0.52 * x + baseErr[i] * sigma);
    const r = St.simpleReg(xs, ys);
    const my = St.mean(ys);

    P.clear();
    // Horizontal mean line
    P.seg(65, my, 275, my, { stroke: 'var(--muted)', 'stroke-dasharray': '5 4', 'stroke-width': 1.8 });
    P.text(70, my + 5, `ȳ = ${fmt(my, 1)}`, { fill: 'var(--muted)', 'font-size': 11 });
    // Regression line
    P.seg(65, r.b[0] + r.b[1] * 65, 275, r.b[0] + r.b[1] * 275, { stroke: 'var(--accent)', 'stroke-width': 2.5 });
    // Vertical segments according to mode
    xs.forEach((x, i) => {
      const yhat = r.fitted[i];
      if (mode === 'res') P.seg(x, ys[i], x, yhat, { stroke: 'var(--false)', 'stroke-width': 2.2 });
      else if (mode === 'reg') P.seg(x, my, x, yhat, { stroke: 'var(--true)', 'stroke-width': 2.5 });
      else P.seg(x, my, x, ys[i], { stroke: 'var(--gold)', 'stroke-width': 2.2 });
      P.dot(x, ys[i], { r: 4.5, fill: 'var(--ink)' });
    });

    // Stacked bar chart (SSR% vs SSE%)
    B.clear();
    const pReg = r.r2 * 100, pRes = (1 - r.r2) * 100;
    B.rect(0.7, 0, 2.3, pReg, { fill: 'var(--true)', opacity: .82 });
    B.rect(0.7, pReg, 2.3, 100, { fill: 'var(--false)', opacity: .75 });
    if (pReg > 12) B.text(1.5, pReg / 2, `已解释 R² = ${fmt(pReg, 1)}%`, { 'text-anchor': 'middle', fill: '#fff', 'font-weight': 700, 'font-size': 12 });
    if (pRes > 12) B.text(1.5, pReg + pRes / 2, `未解释 ${fmt(pRes, 1)}%`, { 'text-anchor': 'middle', fill: '#fff', 'font-weight': 700, 'font-size': 12 });
    B.text(1.5, -9, 'SST = SSR + SSE', { 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 600 });

    const out = $('#s3Out');
    out.className = 'msg ' + (r.r2 >= 0.6 ? 'ok' : r.r2 >= 0.3 ? 'warn' : 'bad');
    out.innerHTML = `总平方和 <b>SST = ${fmt(r.sst, 1)}</b> = 回归平方和 <b>SSR = ${fmt(r.ssr, 1)}</b>（绿）+ 残差平方和 <b>SSE = ${fmt(r.sse, 1)}</b>（红）。
      因此 <b>R² = ${fmt(r.r2, 3)}</b>（解释了 <b>${fmt(pReg, 1)}%</b> 的总变异），F = ${fmt(r.F, 2)}，${pBadge(r.pF)}。`;
  };

  $('#s3Noise').addEventListener('input', render);
  const modeBtns = [['#s3ShowRes', 'res'], ['#s3ShowReg', 'reg'], ['#s3ShowTot', 'tot']];
  modeBtns.forEach(([sel, m]) => {
    $(sel).addEventListener('click', () => {
      modeBtns.forEach(([s]) => $(s).classList.remove('sel'));
      $(sel).classList.add('sel');
      mode = m; render();
    });
  });
  render();
})();

/* ================= §4 residuals & assumptions ================= */
(() => {
  const rng = RNG(604);
  const xs2 = Array.from({ length: 16 }, (_, i) => 10 + i * 6);
  const scenarios = {
    m1: {
      x: EX61_X, y: EX61_Y,
      msg: '<b>✓ 线性关系良好：</b>残差在 0 线上下随机散布、幅度均匀，没有弯弓也没有喇叭口，适合一元线性回归。',
      cls: 'ok',
    },
    m2: {
      x: xs2, y: xs2.map(x => 20 + 1.8 * x - 0.015 * x * x + rng.normal(0, 2.5)),
      msg: '<b>✗ 警告：残差呈明显“倒 U 形弯弓”！</b>说明真实关系是曲线，硬用直线拟合会系统性地两头高估、中间低估，需要加入二次项或做变量变换。',
      cls: 'bad',
    },
    m3: {
      x: xs2, y: xs2.map(x => 20 + 0.9 * x + rng.normal(0, 0.25 * (x - 5))),
      msg: '<b>⚠ 警告：残差呈“喇叭口”向右张开！</b>x 越大，预测误差越离散，违背了“同方差”假设（异方差）。第 8 课会教你如何诊断与处理。',
      cls: 'warn',
    },
  };
  let cur = 'm1';
  const L = Plot($('#s4Left'), { w: 420, h: 250, x: [0, 100], y: [0, 100], xlabel: '自变量 x', ylabel: '因变量 y' });
  const R = Plot($('#s4Right'), { w: 420, h: 250, x: [0, 100], y: [-20, 20], xlabel: '预测值 ŷ', ylabel: '残差 e = y − ŷ' });

  const render = () => {
    const sc = scenarios[cur];
    const r = St.simpleReg(sc.x, sc.y);
    const xmin = Math.min(...sc.x), xmax = Math.max(...sc.x), xpad = (xmax - xmin) * 0.1;
    const ymin = Math.min(...sc.y), ymax = Math.max(...sc.y), ypad = (ymax - ymin) * 0.12;
    L.setDomain([xmin - xpad, xmax + xpad], [ymin - ypad, ymax + ypad]);
    L.drawAxes(); L.clear();
    L.seg(xmin - xpad, r.b[0] + r.b[1] * (xmin - xpad), xmax + xpad, r.b[0] + r.b[1] * (xmax + xpad), { stroke: 'var(--accent)', 'stroke-width': 2.5 });
    sc.x.forEach((x, i) => {
      L.seg(x, sc.y[i], x, r.fitted[i], { stroke: 'var(--false)', 'stroke-width': 1.5, 'stroke-opacity': .65 });
      L.dot(x, sc.y[i], { r: 4.5, fill: 'var(--ink)' });
    });

    const fmin = Math.min(...r.fitted), fmax = Math.max(...r.fitted), fpad = (fmax - fmin) * 0.1;
    const emax = Math.max(...r.resid.map(Math.abs)) * 1.25;
    R.setDomain([fmin - fpad, fmax + fpad], [-emax, emax]);
    R.drawAxes(); R.clear();
    R.seg(fmin - fpad, 0, fmax + fpad, 0, { stroke: 'var(--muted)', 'stroke-dasharray': '5 4', 'stroke-width': 1.8 });
    r.fitted.forEach((fh, i) => {
      R.seg(fh, 0, fh, r.resid[i], { stroke: 'var(--false)', 'stroke-opacity': .45 });
      R.dot(fh, r.resid[i], { r: 5, fill: r.resid[i] >= 0 ? 'var(--accent)' : 'var(--false)' });
    });

    const out = $('#s4Out');
    out.className = 'msg ' + sc.cls;
    out.innerHTML = `${sc.msg}<br><span class="muted">残差之和 Σe = ${fmt(St.sum(r.resid), 4)}（恒为 0）；估计标准误 Std. Error = ${fmt(r.seEst, 2)}；R² = ${fmt(r.r2, 3)}。</span>`;
  };

  [['#s4M1', 'm1'], ['#s4M2', 'm2'], ['#s4M3', 'm3']].forEach(([sel, k]) => {
    $(sel).addEventListener('click', () => {
      ['#s4M1', '#s4M2', '#s4M3'].forEach(s => $(s).classList.remove('sel'));
      $(sel).classList.add('sel');
      cur = k; render();
    });
  });
  render();
})();

/* ================= §5 SPSS 3 tables (Ex 6.5 & Ex 6.1) ================= */
(() => {
  const datasets = {
    ex65: {
      title: '教材例 6.5（表 6.1：2000–2015 城镇居民收入与消费）',
      xName: '人均可支配收入', yName: '人均消费支出',
      x: EX65_X, y: EX65_Y,
      xDom: [4000, 33000], yDom: [4000, 23000],
    },
    ex61: {
      title: '教材例 6.1（表 6.2：10 户家庭周收入与消费）',
      xName: '每周可支配收入', yName: '每周消费支出',
      x: EX61_X, y: EX61_Y,
      xDom: [60, 280], yDom: [50, 170],
    },
  };
  let cur = 'ex65';
  const P = Plot($('#s5Plot'), { w: 320, h: 300, x: [4000, 33000], y: [4000, 23000], xlabel: '收入 x', ylabel: '消费 y', m: { l: 58, r: 12, t: 16, b: 42 } });

  const render = () => {
    const ds = datasets[cur];
    const r = St.simpleReg(ds.x, ds.y);

    P.setDomain(ds.xDom, ds.yDom);
    P.drawAxes(); P.clear();
    P.seg(ds.xDom[0], r.b[0] + r.b[1] * ds.xDom[0], ds.xDom[1], r.b[0] + r.b[1] * ds.xDom[1], { stroke: 'var(--accent)', 'stroke-width': 2.5 });
    ds.x.forEach((x, i) => P.dot(x, ds.y[i], { r: 4.5, fill: 'var(--gold)', stroke: 'var(--ink)', 'stroke-width': .8 }));

    $('#s5Tables').innerHTML = `
      <table class="spss-out"><caption>① Model Summary（模型汇总 · ${ds.title}）</caption>
        <tr><th>Model</th><th>R</th><th>R Square</th><th>Adjusted R Square</th><th>Std. Error of the Estimate</th></tr>
        <tr><td>1</td>
          <td data-exp="复相关系数 R：在一元回归中等于 |r|，反映预测值与真实值的线性相关程度。">${fmt(r.r, 3)}</td>
          <td class="key" data-exp="<b>判定系数 R²：</b>模型解释了因变量总变异的 <b>${fmt(r.r2 * 100, 1)}%</b>。越接近 1 拟合越好。">${fmt(r.r2, 3)}</td>
          <td data-exp="<b>调整 R²：</b>对自变量个数做了惩罚，多元回归比较模型时重点看它（第 7 课详讲）。">${fmt(r.adjR2, 3)}</td>
          <td data-exp="<b>估计值的标准误差：</b>残差的典型大小（≈ 残差的标准差）。值越小，预测越精准。">${fmt(r.seEst, 4)}</td>
        </tr>
      </table>
      <table class="spss-out"><caption>② ANOVA（方差分析：检验方程整体是否显著）</caption>
        <tr><th>Model</th><th>Sum of Squares</th><th>df</th><th>Mean Square</th><th>F</th><th>Sig.</th></tr>
        <tr><td class="l">Regression</td>
          <td data-exp="回归平方和 SSR：回归模型解释掉的变异。">${fmt(r.ssr, 3)}</td>
          <td>${r.dfR}</td>
          <td>${fmt(r.ssr / r.dfR, 3)}</td>
          <td data-exp="<b>F = 回归均方 ÷ 残差均方。</b>F 越大，说明“回归解释的”远大于“残差噪音”。">${fmt(r.F, 3)}</td>
          <td class="key" data-exp="<b>第一步看这里！</b>整体回归方程的 p 值。&lt; 0.05 说明方程显著成立，线性关系不是偶然的。">${fmtP(r.pF)}</td>
        </tr>
        <tr><td class="l">Residual</td>
          <td data-exp="残差平方和 SSE：模型没能解释的随机误差。">${fmt(r.sse, 3)}</td>
          <td>${r.dfE}</td>
          <td>${fmt(r.mse, 3)}</td>
          <td></td><td></td>
        </tr>
        <tr><td class="l">Total</td><td>${fmt(r.sst, 3)}</td><td>${r.n - 1}</td><td></td><td></td><td></td></tr>
      </table>
      <table class="spss-out"><caption>③ Coefficients（回归系数表：写方程就看这一张！）</caption>
        <tr><th>Model</th><th>B</th><th>Std. Error</th><th>Beta</th><th>t</th><th>Sig.</th><th>95% CI Lower</th><th>Upper</th></tr>
        <tr><td class="l">(Constant)</td>
          <td data-exp="<b>截距 b₀：</b>当 ${ds.xName} = 0 时，${ds.yName} 的预测起点（有时仅起数学定位作用）。">${fmt(r.b[0], 3)}</td>
          <td>${fmt(r.se[0], 3)}</td><td></td>
          <td>${fmt(r.t[0], 3)}</td>
          <td>${fmtP(r.p[0])}</td>
          <td>${fmt(r.ci[0][0], 3)}</td><td>${fmt(r.ci[0][1], 3)}</td>
        </tr>
        <tr><td class="l">${ds.xName}</td>
          <td class="key" data-exp="<b>最重要的系数 B（斜率 b₁）：</b>${ds.xName} 每增加 1 个单位，${ds.yName} 平均变化 <b>${fmt(r.b[1], 3)}</b> 个单位！">${fmt(r.b[1], 3)}</td>
          <td data-exp="斜率估计的标准误 SE(b₁)，用来算 t 值：t = B / Std. Error。">${fmt(r.se[1], 3)}</td>
          <td data-exp="标准化系数 Beta：在一元回归中等于相关系数 r。">${fmt(r.beta[1], 3)}</td>
          <td data-exp="t = B ÷ Std. Error = ${fmt(r.b[1], 3)} ÷ ${fmt(r.se[1], 3)}。注意在一元回归里 t² 恰好等于 ANOVA 表中的 F！">${fmt(r.t[1], 3)}</td>
          <td class="key" data-exp="<b>斜率显著性 p 值：</b>&lt; 0.05 说明 ${ds.xName} 对 ${ds.yName} 有显著线性影响。">${fmtP(r.p[1])}</td>
          <td data-exp="斜率 B 的 95% 置信区间下限（不含 0 即显著）。">${fmt(r.ci[1][0], 3)}</td>
          <td>${fmt(r.ci[1][1], 3)}</td>
        </tr>
      </table>`;
    bindExplain($('#s5Tables'), $('#s5Exp'));
    $('#s5Exp').className = 'msg info';
    $('#s5Exp').innerHTML = `点击上方任意黄色格子查看解释。回归方程：<code>${ds.yName} = ${fmt(r.b[0], 3)} + ${fmt(r.b[1], 3)} × ${ds.xName}</code>。`;
  };

  $('#s5Ex65').addEventListener('click', () => { cur = 'ex65'; $('#s5Ex65').classList.add('sel'); $('#s5Ex61').classList.remove('sel'); render(); });
  $('#s5Ex61').addEventListener('click', () => { cur = 'ex61'; $('#s5Ex61').classList.add('sel'); $('#s5Ex65').classList.remove('sel'); render(); });
  render();
})();

/* ================= §6 prediction intervals & extrapolation (Ex 6.4) ================= */
(() => {
  const r = St.simpleReg(EX61_X, EX61_Y);
  const mx = St.mean(EX61_X), n = EX61_X.length;
  const lxx = St.sum(EX61_X.map(x => (x - mx) ** 2));
  const tCrit = St.tInv(0.975, r.dfE);
  const seMean = x0 => r.seEst * Math.sqrt(1 / n + (x0 - mx) ** 2 / lxx);
  const seInd = x0 => r.seEst * Math.sqrt(1 + 1 / n + (x0 - mx) ** 2 / lxx);

  const P = Plot($('#s6Plot'), { w: 720, h: 290, x: [50, 370], y: [30, 240], xlabel: '每周可支配收入 x（样本观测范围：80–260）', ylabel: '消费支出 y（元）' });

  const render = () => {
    const x0 = +$('#s6X0').value;
    $('#s6X0V').textContent = x0 + ' 元';
    const yhat = r.b[0] + r.b[1] * x0;
    const dm = tCrit * seMean(x0), di = tCrit * seInd(x0);

    P.clear();
    // Shade observed range
    P.rect(80, 30, 260, 240, { fill: 'var(--true)', opacity: .05 });
    P.text(170, 228, '样本观测范围 [80, 260]', { 'text-anchor': 'middle', fill: 'var(--true)', 'font-size': 11 });
    P.text(315, 228, '⚠ 外推区', { 'text-anchor': 'middle', fill: 'var(--false)', 'font-size': 11, 'font-weight': 700 });

    const grid = Array.from({ length: 65 }, (_, i) => 50 + i * 5);
    // Individual 95% PI band
    const piTop = grid.map(x => [x, r.b[0] + r.b[1] * x + tCrit * seInd(x)]);
    const piBot = grid.slice().reverse().map(x => [x, r.b[0] + r.b[1] * x - tCrit * seInd(x)]);
    P.area([...piTop, ...piBot], { fill: 'var(--gold)', opacity: .18 });
    // Mean 95% CI band
    const ciTop = grid.map(x => [x, r.b[0] + r.b[1] * x + tCrit * seMean(x)]);
    const ciBot = grid.slice().reverse().map(x => [x, r.b[0] + r.b[1] * x - tCrit * seMean(x)]);
    P.area([...ciTop, ...ciBot], { fill: 'var(--accent)', opacity: .22 });
    // Regression line
    P.seg(50, r.b[0] + r.b[1] * 50, 370, r.b[0] + r.b[1] * 370, { stroke: 'var(--accent)', 'stroke-width': 2.5 });
    // Data points
    EX61_X.forEach((x, i) => P.dot(x, EX61_Y[i], { r: 4.5, fill: 'var(--ink)' }));

    // Highlight x0 intervals
    P.seg(x0, yhat - di, x0, yhat + di, { stroke: 'var(--gold)', 'stroke-width': 5, 'stroke-opacity': .8 });
    P.seg(x0, yhat - dm, x0, yhat + dm, { stroke: 'var(--accent)', 'stroke-width': 5 });
    P.dot(x0, yhat, { r: 6, fill: 'var(--false)', stroke: '#fff', 'stroke-width': 2 }, P.top);

    const extrap = x0 < 80 || x0 > 260;
    const out = $('#s6Out');
    out.className = 'msg ' + (extrap ? 'warn' : 'ok');
    out.innerHTML = `当 <b>x₀ = ${x0}</b> 时：点预测 <b>ŷ₀ = ${fmt(yhat, 2)}</b> 元；
      95% 均值置信区间（蓝带）= <b>[${fmt(yhat - dm, 2)}, ${fmt(yhat + dm, 2)}]</b>；
      95% 个体预测区间（黄带）= <b>[${fmt(yhat - di, 2)}, ${fmt(yhat + di, 2)}]</b>。
      ${extrap ? '<b>⚠ 已超出样本范围 [80, 260]！</b>区间明显变宽，且样本外线性规律未必继续成立。' : '处于样本观测范围内，预测区间相对紧凑可靠。'}`;
  };

  $('#s6X0').addEventListener('input', render);
  $('#s6Center').addEventListener('click', () => { $('#s6X0').value = 170; render(); });
  $('#s6Ex64').addEventListener('click', () => { $('#s6X0').value = 300; render(); });
  render();
})();

/* ================= Exercises ================= */
Quiz.mcq($('#e1Box'), {
  q: '关于一元线性回归的最小二乘法（OLS）与残差，下面哪项说法正确？',
  options: [
    '最小二乘法让所有残差的直接总和 Σ(yᵢ − ŷᵢ) 最小',
    '最小二乘法让所有残差的平方和 Σ(yᵢ − ŷᵢ)² 最小；若某点在直线上方，其残差为正',
    '残差越大说明拟合越好',
    '回归直线一定穿过所有样本点',
  ],
  answer: 1,
  explain: '所有残差的直接总和恒为 0，最小二乘法最小化的是残差平方和 SSE；点在直线上方时 yᵢ > ŷᵢ，残差 eᵢ = yᵢ − ŷᵢ > 0。',
  prog: 'L6E1',
});

(() => {
  const ok = { sig: false, dir: false, r2: false };
  const gen = () => {
    const rng = RNG(Math.floor(Math.random() * 1e9));
    const n = rng.int(18, 28);
    const trueSlope = rng.pick([-2.2, -1.5, 0.05, 1.4, 2.5]);
    const noise = Math.abs(trueSlope) < 0.2 ? 12 : rng.pick([5, 8, 12]);
    const x = Array.from({ length: n }, () => rng.uniform(10, 50));
    const y = x.map(v => 40 + trueSlope * v + rng.normal(0, noise));
    const r = St.simpleReg(x, y);

    $('#e2Tables').innerHTML = `
      <table class="spss-out"><caption>Model Summary（n = ${n}）</caption>
        <tr><th>Model</th><th>R</th><th>R Square</th><th>Adjusted R Square</th><th>Std. Error</th></tr>
        <tr><td>1</td><td>${fmt(r.r, 3)}</td><td>${fmt(r.r2, 3)}</td><td>${fmt(r.adjR2, 3)}</td><td>${fmt(r.seEst, 3)}</td></tr>
      </table>
      <table class="spss-out"><caption>ANOVA & Coefficients</caption>
        <tr><th>项</th><th>B</th><th>Std. Error</th><th>t</th><th>Sig.</th><th>整体 F (Sig.)</th></tr>
        <tr><td class="l">(Constant)</td><td>${fmt(r.b[0], 3)}</td><td>${fmt(r.se[0], 3)}</td><td>${fmt(r.t[0], 3)}</td><td>${fmtP(r.p[0])}</td>
          <td rowspan="2">F = ${fmt(r.F, 2)} (${fmtP(r.pF)})</td></tr>
        <tr><td class="l">自变量 X</td><td>${fmt(r.b[1], 3)}</td><td>${fmt(r.se[1], 3)}</td><td>${fmt(r.t[1], 3)}</td><td>${fmtP(r.p[1])}</td></tr>
      </table>`;

    ok.sig = ok.dir = ok.r2 = false;
    const q = $('#e2Q'); q.innerHTML = '';
    const ask = (text, opts, right, key, hint) => {
      const box = hel('div', { style: 'margin:8px 0' }, `<p style="margin:4px 0"><b>${text}</b></p>`, q);
      const bar = hel('div', { class: 'toolbar' }, '', box), msg = hel('div', { class: 'msg' }, '', box);
      opts.forEach((o, i) => hel('button', {
        class: 'btn small', onclick: e => {
          $$('button', bar).forEach(b => b.classList.remove('choice', 'right', 'wrongc'));
          if (i === right) {
            e.currentTarget.classList.add('choice', 'right'); msg.className = 'msg ok'; msg.textContent = '✓ 对！';
            ok[key] = true; if (ok.sig && ok.dir && ok.r2) Progress.mark('L6E2');
          } else {
            e.currentTarget.classList.add('choice', 'wrongc'); msg.className = 'msg bad'; msg.textContent = '✗ ' + hint;
          }
        },
      }, o, bar));
    };

    const pct = Math.round(r.r2 * 100);
    const wrong1 = Math.min(99, Math.max(1, pct + 23));
    const wrong2 = Math.min(99, Math.max(1, Math.abs(pct - 31)));
    const r2Opts = [`约 ${pct}%`, `约 ${wrong1}%`, `约 ${wrong2}%`];
    const shuf = [0, 1, 2].sort(() => rng.next() - 0.5);
    ask('① 在 α = 0.05 下，回归方程整体是否显著？', ['显著（p < 0.05）', '不显著（p ≥ 0.05）'], r.pF < 0.05 ? 0 : 1, 'sig', '看 F 检验的 Sig. 是否小于 0.05。');
    ask('② X 对 Y 的斜率方向是？', ['正向（X 增加，Y 倾向增加）', '负向（X 增加，Y 倾向减少）'], r.b[1] >= 0 ? 0 : 1, 'dir', '看 Coefficients 表中自变量 X 的 B 值正负号。');
    ask('③ X 大约解释了 Y 总变异的百分之多少？', shuf.map(i => r2Opts[i]), shuf.indexOf(0), 'r2', '看 Model Summary 中的 R Square，乘以 100% 即为解释比例。');
  };
  $('#e2New').addEventListener('click', gen);
  gen();
})();

Quiz.fill($('#e3Box'), {
  answer: 126.27, tol: 0.15, placeholder: '例如 126.27',
  hint: '把 x = 200 直接代入 24.47 + 0.509 × 200。',
  explain: 'ŷ = 24.47 + 0.509 × 200 = 126.27 元。表中该户实际支出为 120 元，因此残差 e = 120 − 126.27 = −6.27 元（比预测值低了 6.27 元）。',
  prog: 'L6E3',
});

Quiz.tf($('#e4Box'), [
  { s: '在一元线性回归中，R² 恰好等于 Pearson 相关系数 r 的平方。', a: true, why: '仅在一元线性回归中成立：R² = r²。' },
  { s: '回归显著（p < 0.05）就说明自变量 X 一定是因变量 Y 的“原因”。', a: false, why: '回归同样基于观测相关性，不能单靠统计显著性断言因果关系。' },
  { s: '最小二乘直线必定经过样本均值点 (x̄, ȳ)，且所有样本残差之和为 0。', a: true, why: '由正规方程组直接保证的性质。' },
  { s: '只要 R² 很高，就可以把远远超出样本范围的 x 值代入方程放心预测。', a: false, why: '超出样本范围属于“外推”，样本外可能不再是直线关系，预测风险极大。' },
  { s: '如果残差图呈现明显的 U 形或倒 U 形弯弓，说明直线模型拟合良好。', a: false, why: '弯弓说明存在非线性趋势，直线模型漏掉了弯曲规律。' },
], 'L6E4');

Quiz.mcq($('#e5Box'), {
  options: [
    '因为 p = 0，所以收入 100% 决定了消费支出。',
    '一元线性回归表明，城镇居民人均可支配收入对人均消费支出有显著正向影响（R² = 0.999，F(1, 14) = 25061.26，p < 0.001）；人均可支配收入每增加 1 元，人均消费支出平均增加 0.656 元（ŷ = 941.31 + 0.656x）。',
    '斜率 B = 0.656 大于 0.05，所以收入对消费没有显著影响。',
    '截距为 941.31，说明没收入的人每年也会恰好花 941.31 元。',
  ],
  answer: 1,
  explain: '规范回归结论 = 方向 + 整体拟合与 F 检验（R²、F、p）+ 斜率的现实含义（每增加 1 单位变化多少）+ 方程。',
  prog: 'L6E5',
});
