// Lesson 4 · 多因子方差分析与协方差分析
// Textbook Example 3.3 (Table 3.15, p.48): Location (3) x Competitors (4) x 3 supermarkets
const LOC_NAMES = ['商业区', '居民区', '写字楼'];
const COMP_NAMES = ['0 个', '1 个', '2 个', '3 个以上'];
const EX33 = [
  [[410, 305, 450], [380, 310, 390], [590, 480, 510], [470, 415, 390]],
  [[265, 310, 220], [290, 350, 300], [445, 480, 500], [430, 428, 530]],
  [[180, 290, 330], [220, 170, 256], [290, 283, 260], [246, 275, 320]],
];

// Textbook Example 3.4 (Table 3.17, p.49): 24 employees, jobcat (职员/保管员/经理), salary & salbegin
const JOB_NAMES = ['职员', '保管员', '经理'];
const EX34 = [
  { y: [40.20, 21.45, 21.90, 45.00, 32.10, 36.00, 21.90, 27.90], x: [18.75, 12.00, 13.20, 21.00, 13.50, 18.75, 9.75, 12.75] },
  { y: [30.75, 30.75, 30.75, 30.00, 30.75, 30.75, 24.30, 30.75], x: [13.50, 14.10, 15.00, 15.00, 9.00, 15.00, 15.00, 15.00] },
  { y: [57.00, 103.75, 60.38, 135.00, 110.63, 92.00, 81.25, 60.00], x: [27.00, 27.51, 27.48, 79.98, 45.00, 39.99, 30.00, 23.73] },
];

/* ================= §1 Table 3.6 vs 3.7 demo ================= */
(() => {
  const P = Plot($('#ixDemoPlot'), { w: 400, h: 240, x: [0.5, 2.5], y: [0, 12], xticks: [1, 2], xfmt: v => (v === 1 ? 'B₁' : 'B₂'), ylabel: '指标 y', m: { l: 44, b: 36 } });
  const cases = {
    1: {
      vals: [[2, 7], [5, 10]],
      cap: '表 3.6 · 无交互作用',
      msg: '<b>两条线完全平行：</b>在 B₁ 时 A₂ 比 A₁ 高 3 分（5 − 2 = 3）；在 B₂ 时 A₂ 依然比 A₁ 高 3 分（10 − 7 = 3）。A 的效果不受 B 的水平影响 → <b>无交互作用</b>。',
    },
    2: {
      vals: [[2, 7], [5, 3]],
      cap: '表 3.7 · 有交互作用',
      msg: '<b>两条线交叉了：</b>在 B₁ 时 A₂ 比 A₁ 高 3 分（5 &gt; 2）；可到了 B₂，A₂ 反而比 A₁ 低 4 分（3 &lt; 7）！A 的好坏彻底取决于 B 是什么水平 → <b>有交互作用</b>。',
    },
  };
  const show = k => {
    const c = cases[k];
    P.clear();
    // Draw A1 and A2 lines
    [0, 1].forEach(i => {
      P.line([[1, c.vals[i][0]], [2, c.vals[i][1]]], { stroke: PALETTE[i], 'stroke-width': 3 });
      [0, 1].forEach(j => {
        P.dot(j + 1, c.vals[i][j], { r: 6, fill: PALETTE[i] });
        P.text(j + 1 + (j === 0 ? -0.14 : 0.14), c.vals[i][j] + 0.35, `A${i + 1}: ${c.vals[i][j]}`, { 'text-anchor': j === 0 ? 'end' : 'start', fill: PALETTE[i], 'font-weight': 700, 'font-size': 12 });
      });
    });
    $('#ixDemoTable').innerHTML = `
      <table class="spss-out"><caption>${c.cap}</caption>
        <tr><th></th><th>B₁</th><th>B₂</th><th>B₂ − B₁</th></tr>
        <tr><td class="l" style="color:${PALETTE[0]};font-weight:700">A₁</td><td>${c.vals[0][0]}</td><td>${c.vals[0][1]}</td><td>${c.vals[0][1] - c.vals[0][0] >= 0 ? '+' : ''}${c.vals[0][1] - c.vals[0][0]}</td></tr>
        <tr><td class="l" style="color:${PALETTE[1]};font-weight:700">A₂</td><td>${c.vals[1][0]}</td><td>${c.vals[1][1]}</td><td>${c.vals[1][1] - c.vals[1][0] >= 0 ? '+' : ''}${c.vals[1][1] - c.vals[1][0]}</td></tr>
        <tr><td class="l"><b>A₂ − A₁</b></td><td><b>${c.vals[1][0] - c.vals[0][0] >= 0 ? '+' : ''}${c.vals[1][0] - c.vals[0][0]}</b></td><td><b>${c.vals[1][1] - c.vals[0][1] >= 0 ? '+' : ''}${c.vals[1][1] - c.vals[0][1]}</b></td><td></td></tr>
      </table>`;
    $('#ixDemoMsg').innerHTML = c.msg;
  };
  $('#ixEx1').addEventListener('click', () => { $('#ixEx1').classList.add('sel'); $('#ixEx2').classList.remove('sel'); show(1); });
  $('#ixEx2').addEventListener('click', () => { $('#ixEx2').classList.add('sel'); $('#ixEx1').classList.remove('sel'); show(2); });
  show(1);
})();

/* ================= §2 2x2 interactive lab (St.anova2) ================= */
(() => {
  // Standardized 6 residuals per cell (mean 0, sd 1)
  const rng = RNG(404);
  const Z = [[0, 1], [0, 1]].map(r => r.map(() => {
    const a = Array.from({ length: 6 }, () => rng.normal(0, 1));
    const m = St.mean(a), s = St.sd(a);
    return a.map(v => (v - m) / s);
  }));
  const P = Plot($('#labPlot'), { w: 390, h: 250, x: [0.5, 2.5], y: [0, 100], xticks: [1, 2], xfmt: v => (v === 1 ? 'B₁' : 'B₂'), ylabel: '指标 y', m: { l: 44, b: 36 } });

  const upd = () => {
    const m00 = +$('#c00').value, m01 = +$('#c01').value, m10 = +$('#c10').value, m11 = +$('#c11').value, sd = +$('#cSd').value;
    $('#c00V').textContent = m00; $('#c01V').textContent = m01; $('#c10V').textContent = m10; $('#c11V').textContent = m11; $('#cSdV').textContent = sd;
    const ms = [[m00, m01], [m10, m11]];
    const cells = ms.map((row, i) => row.map((mu, j) => Z[i][j].map(z => mu + z * sd)));
    const r = St.anova2(cells);

    P.clear();
    [0, 1].forEach(i => {
      // Scatter points
      [0, 1].forEach(j => {
        cells[i][j].forEach((v, k) => {
          P.dot(j + 1 + (i === 0 ? -0.09 : 0.09) + ((k % 3) - 1) * 0.03, Math.max(2, Math.min(98, v)), { r: 3.5, fill: PALETTE[i], 'fill-opacity': 0.35 });
        });
      });
      // Mean line
      P.line([[1, r.cellMeans[i][0]], [2, r.cellMeans[i][1]]], { stroke: PALETTE[i], 'stroke-width': 3 });
      P.dot(1, r.cellMeans[i][0], { r: 6, fill: PALETTE[i] });
      P.dot(2, r.cellMeans[i][1], { r: 6, fill: PALETTE[i] });
      P.text(2.1, r.cellMeans[i][1] + (i === 0 ? -1 : 3), `A${i + 1}`, { fill: PALETTE[i], 'font-weight': 700 });
    });

    const row = (lab, o) => `<tr><td class="l">${lab}</td><td>${fmt(o.ss, 1)}</td><td>${o.df}</td><td>${fmt(o.ms, 1)}</td><td>${fmt(o.F, 2)}</td><td class="${o.p < 0.05 ? 'key' : ''}">${fmtP(o.p)}</td></tr>`;
    $('#labTable').innerHTML = `
      <table class="spss-out"><caption>Tests of Between-Subjects Effects（每格 n = 6）</caption>
        <tr><th>Source</th><th>SS</th><th>df</th><th>MS</th><th>F</th><th>Sig.</th></tr>
        ${row('因子 A（主效应）', r.A)}
        ${row('因子 B（主效应）', r.B)}
        ${row('A × B（交互作用）', r.AB)}
        <tr><td class="l">Error（误差）</td><td>${fmt(r.E.ss, 1)}</td><td>${r.E.df}</td><td>${fmt(r.E.ms, 1)}</td><td></td><td></td></tr>
      </table>`;

    const sA = r.A.p < 0.05, sB = r.B.p < 0.05, sAB = r.AB.p < 0.05;
    const out = $('#labOut');
    out.className = 'msg ' + (sAB ? 'warn' : (sA || sB ? 'ok' : 'info'));
    out.innerHTML = `<b>实时诊断：</b>A 主效应 ${sA ? '<b>显著</b>' : '不显著'}，B 主效应 ${sB ? '<b>显著</b>' : '不显著'}，<b>A × B 交互作用 ${sAB ? '显著！' : '不显著'}</b>。`
      + (sAB && !sA && !sB ? '<br>看！这就是经典的<b>纯交叉交互</b>：主效应互相抵消了，但两个因素配合起来影响极大！' : '');
  };

  const set = (a, b, c, d, s = 6) => { $('#c00').value = a; $('#c01').value = b; $('#c10').value = c; $('#c11').value = d; $('#cSd').value = s; upd(); };
  ['#c00', '#c01', '#c10', '#c11', '#cSd'].forEach(s => $(s).addEventListener('input', upd));
  $('#labP1').addEventListener('click', () => set(35, 35, 65, 65, 6));
  $('#labP2').addEventListener('click', () => set(30, 50, 55, 75, 6));
  $('#labP3').addEventListener('click', () => set(25, 75, 75, 25, 6));
  $('#labP4').addEventListener('click', () => set(30, 35, 35, 80, 6));
  upd();
})();

/* ================= §3 Textbook Ex 3.3 (3x4x3) ================= */
(() => {
  const r = St.anova2(EX33); // A = Location (3), B = Competitors (4)
  const modelSS = r.A.ss + r.B.ss + r.AB.ss, modelDf = r.A.df + r.B.df + r.AB.df;
  const modelMS = modelSS / modelDf, modelF = modelMS / r.E.ms, modelP = St.fP(modelF, modelDf, r.E.df);
  const r2 = modelSS / r.T.ss, adjR2 = 1 - (1 - r2) * r.T.df / r.E.df;

  let mode = 1;
  const P = Plot($('#ex33Plot'), { w: 430, h: 270, x: [0.5, 4.5], y: [180, 570], xticks: [1, 2, 3, 4], xfmt: v => COMP_NAMES[v - 1], ylabel: '平均销售额', m: { l: 50, b: 38, r: 78 } });

  const drawPlot = () => {
    P.clear();
    if (mode === 1) {
      P.setDomain([0.5, 4.5], [180, 570]);
      const p1 = Plot($('#ex33Plot'), { w: 430, h: 270, x: [0.5, 4.5], y: [180, 570], xticks: [1, 2, 3, 4], xfmt: v => COMP_NAMES[v - 1], ylabel: '平均销售额', m: { l: 50, b: 38, r: 70 } });
      LOC_NAMES.forEach((loc, i) => {
        const pts = [0, 1, 2, 3].map(j => [j + 1, r.cellMeans[i][j]]);
        p1.line(pts, { stroke: PALETTE[i], 'stroke-width': 2.5 });
        pts.forEach(([x, y]) => {
          p1.dot(x, y, { r: 5, fill: PALETTE[i] });
          if (i === 0 && x === 3) p1.text(x, y + 14, `最高 ${fmt(y, 1)}`, { 'text-anchor': 'middle', fill: PALETTE[0], 'font-weight': 700, 'font-size': 11 });
        });
        p1.text(4.12, pts[3][1] + (i === 1 ? 6 : 0), loc, { fill: PALETTE[i], 'font-weight': 700, 'font-size': 12 });
      });
    } else {
      const p2 = Plot($('#ex33Plot'), { w: 430, h: 270, x: [0.5, 3.5], y: [180, 570], xticks: [1, 2, 3], xfmt: v => LOC_NAMES[v - 1], ylabel: '平均销售额', m: { l: 50, b: 38, r: 70 } });
      COMP_NAMES.forEach((cn, j) => {
        const pts = [0, 1, 2].map(i => [i + 1, r.cellMeans[i][j]]);
        p2.line(pts, { stroke: PALETTE[j], 'stroke-width': 2.5 });
        pts.forEach(([x, y]) => p2.dot(x, y, { r: 5, fill: PALETTE[j] }));
        p2.text(3.08, pts[2][1] + (j === 2 ? -8 : j === 3 ? 8 : 0), cn, { fill: PALETTE[j], 'font-weight': 700, 'font-size': 11 });
      });
    }
  };

  $('#ex33Table').innerHTML = `
    <table class="spss-out"><caption>Tests of Between-Subjects Effects（教材表 3.23）</caption>
      <tr><th>Source</th><th>Type III SS</th><th>df</th><th>Mean Square</th><th>F</th><th>Sig.</th></tr>
      <tr><td class="l">Corrected Model</td><td>${fmt(modelSS, 3)}</td><td>${modelDf}</td><td>${fmt(modelMS, 3)}</td><td>${fmt(modelF, 3)}</td><td>${fmtP(modelP)}</td></tr>
      <tr><td class="l">竞争者</td>
        <td data-exp="竞争者数量主效应平方和（4 个水平，df = 3）。">${fmt(r.B.ss, 3)}</td><td>${r.B.df}</td><td>${fmt(r.B.ms, 3)}</td><td>${fmt(r.B.F, 3)}</td>
        <td class="key" data-exp="竞争者主效应 p &lt; 0.001（高度显著）：竞争者数量显著影响销售额。">${fmtP(r.B.p)}</td></tr>
      <tr><td class="l">地区</td>
        <td data-exp="超市位置主效应平方和（3 个位置，df = 2）。">${fmt(r.A.ss, 3)}</td><td>${r.A.df}</td><td>${fmt(r.A.ms, 3)}</td><td>${fmt(r.A.F, 3)}</td>
        <td class="key" data-exp="地区主效应 p &lt; 0.001（高度显著）：商业区整体明显高于居民区和写字楼。">${fmtP(r.A.p)}</td></tr>
      <tr><td class="l"><b>竞争者 * 地区</b></td>
        <td data-exp="交互作用平方和，自由度 = 3 × 2 = 6。">${fmt(r.AB.ss, 3)}</td><td>${r.AB.df}</td><td>${fmt(r.AB.ms, 3)}</td><td>${fmt(r.AB.F, 3)}</td>
        <td class="key" data-exp="<b>最先看这一行！</b>交互作用 Sig. = .017 &lt; 0.05，说明竞争者数量的效果因位置而异，必须结合组合均值找最优方案！">${fmtP(r.AB.p)}</td></tr>
      <tr><td class="l">Error</td><td>${fmt(r.E.ss, 3)}</td><td>${r.E.df}</td><td data-exp="组内误差均方 MS<sub>E</sub> = 2432.222，是上面三个 F 值的共同分母。">${fmt(r.E.ms, 3)}</td><td></td><td></td></tr>
      <tr><td class="l">Corrected Total</td><td>${fmt(r.T.ss, 3)}</td><td>${r.T.df}</td><td colspan="3" class="l" style="font-size:11px">R² = ${fmt(r2, 3)}（Adj R² = ${fmt(adjR2, 3)}）</td></tr>
    </table>`;
  bindExplain($('#ex33Table'), $('#ex33Exp'));

  $('#ex33X1').addEventListener('click', () => { mode = 1; $('#ex33X1').classList.add('sel'); $('#ex33X2').classList.remove('sel'); drawPlot(); });
  $('#ex33X2').addEventListener('click', () => { mode = 2; $('#ex33X2').classList.add('sel'); $('#ex33X1').classList.remove('sel'); drawPlot(); });
  drawPlot();
})();

/* ================= §4 ANCOVA Textbook Ex 3.4 (St.ols) ================= */
(() => {
  const ys = EX34.flatMap(g => g.y);
  const xs = EX34.flatMap(g => g.x);
  const gs = EX34.flatMap((g, gi) => g.y.map(() => gi));
  const xBar = St.mean(xs);

  // One-way ANOVA without covariate
  const a1 = St.anova1(EX34.map(g => g.y));

  // ANCOVA via St.ols: y ~ salbegin + D(保管员) + D(经理)
  const Xfull = xs.map((x, i) => [x, gs[i] === 1 ? 1 : 0, gs[i] === 2 ? 1 : 0]);
  const full = St.ols(Xfull, ys);
  const noX = St.ols(gs.map(g => [g === 1 ? 1 : 0, g === 2 ? 1 : 0]), ys);
  const noG = St.ols(xs.map(x => [x]), ys);
  const ssX = noX.sse - full.sse, fX = (ssX / 1) / full.mse, pX = St.fP(fX, 1, full.dfE);
  const ssG = noG.sse - full.sse, msG = ssG / 2, fG = msG / full.mse, pG = St.fP(fG, 2, full.dfE);

  // Adjusted means at grand mean xBar
  const adjMeans = [0, 1, 2].map(gi => full.predict([xBar, gi === 1 ? 1 : 0, gi === 2 ? 1 : 0]));
  const rawMeans = EX34.map(g => St.mean(g.y));

  let mode = 'adj';
  const P = Plot($('#ancPlot'), { w: 430, h: 280, x: [5, 85], y: [10, 145], xlabel: '初始工资 salbegin（千美元）', ylabel: '目前工资 salary（千美元）', m: { l: 50, b: 40 } });

  const render = () => {
    P.clear();
    // Points
    EX34.forEach((g, gi) => {
      g.y.forEach((yv, i) => P.dot(g.x[i], yv, { r: 4.5, fill: PALETTE[gi], 'fill-opacity': 0.8 }));
    });
    if (mode === 'raw') {
      rawMeans.forEach((m, gi) => {
        P.seg(6, m, 84, m, { stroke: PALETTE[gi], 'stroke-width': 2.2, 'stroke-dasharray': '5 4' });
        P.text(83, m + (gi === 1 ? -7 : 5), `${JOB_NAMES[gi]} 原始均值 ${fmt(m, 1)}`, { 'text-anchor': 'end', fill: PALETTE[gi], 'font-weight': 700, 'font-size': 11 });
      });
      $('#ancTable').innerHTML = `
        <table class="spss-out"><caption>普通单因子 ANOVA（未控制初始工资）</caption>
          <tr><th>Source</th><th>SS</th><th>df</th><th>MS</th><th>F</th><th>Sig.</th></tr>
          <tr><td class="l">jobcat（工作类别）</td><td>${fmt(a1.ssb, 2)}</td><td>${a1.dfb}</td><td>${fmt(a1.msb, 2)}</td><td>${fmt(a1.F, 3)}</td><td class="key" data-exp="不控制起薪时，jobcat 的 F 高达 ${fmt(a1.F, 1)}，把“起薪差距”也全算在了岗位头上。">${fmtP(a1.p)}</td></tr>
          <tr><td class="l">Error（误差）</td><td>${fmt(a1.ssw, 2)}</td><td>${a1.dfw}</td><td data-exp="没把初始工资拆出来时，误差均方 MS<sub>E</sub> 高达 ${fmt(a1.msw, 1)}（很大！）。">${fmt(a1.msw, 2)}</td><td></td><td></td></tr>
        </table>`;
      $('#ancOut').innerHTML = `<b>未控制初始工资：</b>经理原始均值（${fmt(rawMeans[2], 1)}）比职员（${fmt(rawMeans[0], 1)}）高出 <b>${fmt(rawMeans[2] - rawMeans[0], 1)}</b> 千美元——但其中一大块是因为经理入职时起薪本来就高！`;
    } else {
      // Vertical line at grand mean xBar
      P.seg(xBar, 10, xBar, 145, { stroke: 'var(--muted)', 'stroke-dasharray': '5 4', 'stroke-width': 1.8 });
      P.text(xBar + 1.5, 138, `统一起跑线 x̄ = ${fmt(xBar, 1)}`, { fill: 'var(--muted)', 'font-weight': 700, 'font-size': 11 });
      // Parallel ANCOVA regression lines
      const b1 = full.b[1];
      [0, 1, 2].forEach(gi => {
        const y0 = full.predict([8, gi === 1 ? 1 : 0, gi === 2 ? 1 : 0]);
        const y1 = full.predict([82, gi === 1 ? 1 : 0, gi === 2 ? 1 : 0]);
        P.line([[8, y0], [82, y1]], { stroke: PALETTE[gi], 'stroke-width': 2.2 });
        // Highlight adjusted mean on xBar
        P.rect(xBar - 1.3, adjMeans[gi] - 3, xBar + 1.3, adjMeans[gi] + 3, { fill: PALETTE[gi], stroke: '#fff', 'stroke-width': 1.5 });
        P.text(xBar + 2.5, adjMeans[gi] + (gi === 1 ? 8 : gi === 0 ? -9 : 5), `${JOB_NAMES[gi]} 调整后 ${fmt(adjMeans[gi], 1)}`, { fill: PALETTE[gi], 'font-weight': 700, 'font-size': 11 });
      });
      $('#ancTable').innerHTML = `
        <table class="spss-out"><caption>Tests of Between-Subjects Effects（教材表 3.27）</caption>
          <tr><th>Source</th><th>Type III SS</th><th>df</th><th>MS</th><th>F</th><th>Sig.</th></tr>
          <tr><td class="l">Corrected Model</td><td>${fmt(full.ssr, 3)}</td><td>${full.dfR}</td><td>${fmt(full.ssr / full.dfR, 3)}</td><td>${fmt(full.F, 3)}</td><td>${fmtP(full.pF)}</td></tr>
          <tr><td class="l"><b>salbegin（协变量）</b></td><td>${fmt(ssX, 3)}</td><td>1</td><td>${fmt(ssX, 3)}</td><td>${fmt(fX, 3)}</td>
            <td class="key" data-exp="协变量初始工资极显著（p &lt; 0.001），斜率 b = ${fmt(b1, 2)}：起薪每高 1 千美元，目前工资平均高约 ${fmt(b1, 2)} 千美元。说明把它作为协变量控制非常必要！">${fmtP(pX)}</td></tr>
          <tr><td class="l"><b>jobcat（工作类别）</b></td><td>${fmt(ssG, 3)}</td><td>2</td><td>${fmt(msG, 3)}</td><td>${fmt(fG, 3)}</td>
            <td class="key" data-exp="<b>扣除初始工资影响后</b>，工作类别依然高度显著（F = ${fmt(fG, 3)}, p = ${fmtP(pG)}）。">${fmtP(pG)}</td></tr>
          <tr><td class="l">Error</td><td>${fmt(full.sse, 3)}</td><td>${full.dfE}</td><td data-exp="引入协变量后，误差均方从 ${fmt(a1.msw, 1)} 骤降到 ${fmt(full.mse, 1)}，模型解释力 R² = ${fmt(full.r2, 3)}！">${fmt(full.mse, 3)}</td><td></td><td></td></tr>
        </table>`;
      $('#ancOut').innerHTML = `<b>拉平初始工资（统一在 ${fmt(xBar, 1)} 千美元）后：</b>经理调整后均值（${fmt(adjMeans[2], 1)}）比职员（${fmt(adjMeans[0], 1)}）的差距从 ${fmt(rawMeans[2] - rawMeans[0], 1)} 缩小到 <b>${fmt(adjMeans[2] - adjMeans[0], 1)}</b> 千美元，但依然显著（p = ${fmtP(pG)}）——剔除“起薪红利”后，岗位本身仍影响工资。`;
    }
    bindExplain($('#ancTable'), $('#ancExp'));
  };

  $('#ancRaw').addEventListener('click', () => { mode = 'raw'; $('#ancRaw').classList.add('sel'); $('#ancAdj').classList.remove('sel'); render(); });
  $('#ancAdj').addEventListener('click', () => { mode = 'adj'; $('#ancAdj').classList.add('sel'); $('#ancRaw').classList.remove('sel'); render(); });
  render();
})();

/* ================= §5 sorting game ================= */
Quiz.sort($('#sortGame'), {
  zones: [
    { id: 't', label: 't 检验（2 组）', cls: 'a' },
    { id: 'a1', label: '单因子方差分析', cls: 'b' },
    { id: 'a2', label: '双因子方差分析', cls: 'c' },
    { id: 'anc', label: '协方差分析 ANCOVA', cls: 'd' },
  ],
  items: [
    { text: '比较甲、乙两款手机电池续航时间', zone: 't' },
    { text: '比较 4 种教学软件对英语成绩的影响', zone: 'a1' },
    { text: '同时考察“广告形式（3 种）”和“城市等级（3 类）”对销量的影响及交互作用', zone: 'a2' },
    { text: '比较 3 种减肥方案的效果，但需要控制受试者“初始体重”的干扰', zone: 'anc' },
    { text: '同时考察“化肥种类”和“灌溉方式”对水稻产量的影响', zone: 'a2' },
    { text: '比较 3 个班的期末英语成绩，同时控制各自“入学摸底考成绩”的影响', zone: 'anc' },
  ],
});

/* ================= exercises ================= */
(() => {
  // E1: mini crossover SVG
  const P = Plot($('#e1Plot'), { w: 400, h: 200, x: [0.5, 2.5], y: [0, 12], xticks: [1, 2], xfmt: v => (v === 1 ? 'B₁ 白天' : 'B₂ 夜间'), ylabel: '点击率 (%)', m: { l: 48, b: 36 } });
  P.line([[1, 9], [2, 3]], { stroke: PALETTE[0], 'stroke-width': 3 });
  P.line([[1, 3], [2, 9]], { stroke: PALETTE[1], 'stroke-width': 3 });
  P.dot(1, 9, { r: 5, fill: PALETTE[0] }); P.dot(2, 3, { r: 5, fill: PALETTE[0] });
  P.dot(1, 3, { r: 5, fill: PALETTE[1] }); P.dot(2, 9, { r: 5, fill: PALETTE[1] });
  P.text(1.08, 9.5, 'A₁ 简约', { fill: PALETTE[0], 'font-weight': 700, 'font-size': 12 });
  P.text(1.08, 2.1, 'A₂ 醒目', { fill: PALETTE[1], 'font-weight': 700, 'font-size': 12 });

  Quiz.mcq($('#e1Box'), {
    options: [
      'A₁ 和 A₂ 两条线交叉，说明弹窗样式和访问时段完全没有关系。',
      '存在强烈的交互作用：白天用简约弹窗点击率高，夜间用醒目弹窗点击率高；如果只看总平均，A₁ 和 A₂ 都是 6%，会误以为弹窗样式没用！',
      'A₁ 简约样式在任何时段都优于 A₂ 醒目样式。',
      '两条线对称交叉，说明必须改用单因子方差分析。',
    ],
    answer: 1,
    explain: '典型的交叉交互：主效应被平均抵消（都是 6%），但搭配时段来看效果巨大，应当白天用 A₁、夜间用 A₂。',
    prog: 'L4E1',
  });
})();

(() => {
  const ok = { ab: false, a: false, next: false };
  const gen = () => {
    const rng = RNG(Math.floor(Math.random() * 1e9));
    const scenario = rng.pick(['noIx', 'ixOnly', 'both']);
    const base = scenario === 'noIx'
      ? [[40, 55], [60, 75]]
      : scenario === 'ixOnly'
        ? [[35, 70], [70, 35]]
        : [[30, 40], [45, 85]];
    const cells = base.map(row => row.map(mu => Array.from({ length: 6 }, () => rng.normal(mu, 7))));
    const r = St.anova2(cells);
    const sigAB = r.AB.p < 0.05, sigA = r.A.p < 0.05;
    const row = (lab, o) => `<tr><td class="l">${lab}</td><td>${fmt(o.ss, 2)}</td><td>${o.df}</td><td>${fmt(o.ms, 2)}</td><td>${fmt(o.F, 3)}</td><td>${fmtP(o.p)}</td></tr>`;
    $('#e2Table').innerHTML = `
      <table class="spss-out"><caption>Tests of Between-Subjects Effects（2 × 2，每格 n = 6）</caption>
        <tr><th>Source</th><th>Type III SS</th><th>df</th><th>Mean Square</th><th>F</th><th>Sig.</th></tr>
        ${row('因子 A', r.A)}
        ${row('因子 B', r.B)}
        ${row('A * B', r.AB)}
        <tr><td class="l">Error</td><td>${fmt(r.E.ss, 2)}</td><td>${r.E.df}</td><td>${fmt(r.E.ms, 2)}</td><td></td><td></td></tr>
      </table>`;
    ok.ab = ok.a = ok.next = false;
    const q = $('#e2Q'); q.innerHTML = '';
    const ask = (text, opts, right, key) => {
      const box = hel('div', { style: 'margin:8px 0' }, `<p style="margin:4px 0"><b>${text}</b></p>`, q);
      const bar = hel('div', { class: 'toolbar' }, '', box), msg = hel('div', { class: 'msg' }, '', box);
      opts.forEach((o, i) => hel('button', {
        class: 'btn small', onclick: e => {
          $$('button', bar).forEach(b => b.classList.remove('choice', 'right', 'wrongc'));
          if (i === right) { e.currentTarget.classList.add('choice', 'right'); msg.className = 'msg ok'; msg.textContent = '✓ 对！'; ok[key] = true; if (ok.ab && ok.a && ok.next) Progress.mark('L4E2'); }
          else { e.currentTarget.classList.add('choice', 'wrongc'); msg.className = 'msg bad'; msg.textContent = key === 'next' ? '✗ 交互显著时要看组合均值/交互折线图；不显著时再分别看主效应。' : '✗ 看对应那一行的 Sig. 是否 < 0.05。'; }
        },
      }, o, bar));
    };
    ask('① 交互作用 A * B 是否显著？', ['显著（Sig. < 0.05）', '不显著（Sig. ≥ 0.05）'], sigAB ? 0 : 1, 'ab');
    ask('② 因子 A 主效应是否显著？', ['显著（Sig. < 0.05）', '不显著（Sig. ≥ 0.05）'], sigA ? 0 : 1, 'a');
    ask('③ 根据交互作用结果，下一步最应该怎么做？', ['结合交互折线图与各组合格子的边际均值找最优搭配', '交互不显著，可以分别解读 A 和 B 的主效应'], sigAB ? 0 : 1, 'next');
  };
  $('#e2New').addEventListener('click', gen);
  gen();
})();

Quiz.tf($('#e3Box'), [
  { s: '交互折线图中两条线大致平行，说明两个因子之间基本没有交互作用。', a: true, why: '平行意味着一个因子的效应在不同水平下保持一致。' },
  { s: '只要 A × B 交互作用显著，就可以跳过组合均值，直接把 A 最好的水平和 B 最好的水平拼在一起。', a: false, why: '恰恰相反！交互显著时必须看各组合格子的边际均值，单独最优拼起来可能不是组合最优。' },
  { s: '如果每个水平组合只做 1 次试验（无重复，如教材例 3.2），就不能单独检验交互作用 A × B。', a: true, why: '每格只有 1 个数时没有组内重复误差，交互项和误差项混在一起，只能做无交互作用模型。' },
  { s: '协方差分析（ANCOVA）里的“协变量”通常是难以人为控制的连续数值干扰变量。', a: true, why: '如例 3.4 中的“初始工资”、实验前的“基础分”或“初始体重”。' },
  { s: '只有 2 组独立样本时，单因子方差分析的 p 值与方差齐独立样本 t 检验的 p 值完全相同，且 F = t²。', a: true, why: '单因子方差分析就是独立样本 t 检验向 3 组及以上的自然推广。' },
], 'L4E3');

Quiz.mcqList($('#e4Box'), [
  {
    q: '想比较 3 种促销方式在“一线城市”和“二线城市”的销量差异，并看促销方式的效果是否因城市而异。应选？',
    options: ['独立样本 t 检验', '单因子方差分析', '双因子方差分析（含交互作用）', '配对样本 t 检验'],
    answer: 2, explain: '2 个分类自变量（促销方式 × 城市等级）+ 1 个连续因变量（销量），且关心交互作用。',
  },
  {
    q: '想比较 3 种复习方法对期末成绩的影响，但担心同学们的“期中成绩”基础不同干扰结论。应选？',
    options: ['协方差分析（以期中成绩为协变量）', '单样本 t 检验', '无交互双因子方差分析', '配对样本 t 检验'],
    answer: 0, explain: '期中成绩是连续干扰变量，放入 Covariate(s) 框拉平起跑线。',
  },
  {
    q: '只想比较男生和女生（共 2 组）每月网购花费的平均值是否不同，没有其他变量。最简洁的是？',
    options: ['独立样本 t 检验', '双因子方差分析', '协方差分析', '配对样本 t 检验'],
    answer: 0, explain: '2 组独立样本直接用独立样本 t 检验最直观。',
  },
], 'L4E4');

Quiz.mcq($('#e5Box'), {
  options: [
    '因为 salbegin 的 Sig. = .000，说明初始工资完全决定了目前工资，工作类别没有影响。',
    'R² = 0.918 说明 91.8% 的员工是经理。',
    '在控制了初始工资（F = 43.465，p < 0.001）的显著影响后，不同工作类别的目前工资依然存在高度显著差异（F = 9.909，p = 0.001），模型整体解释了 91.8% 的工资变异。',
    'jobcat 的 F 值比 salbegin 小，所以工作类别不显著。',
  ],
  answer: 2,
  explain: 'ANCOVA 结论要同时交代：控制了什么协变量（及其是否显著）+ 因子在控制后是否仍显著 + 统计量与 p 值。',
  prog: 'L4E5',
});
