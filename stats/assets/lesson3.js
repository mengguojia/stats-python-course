// Lesson 3 · 单因子方差分析
// Textbook Example 3.1 (Table 3.1, p.32): Supermarket annual sales by number of competitors
const EX31_LABELS = ['0 个', '1 个', '2 个', '3 个以上'];
const EX31 = [
  [410, 305, 450],
  [380, 310, 390],
  [590, 480, 510],
  [470, 415, 390],
];

/* ================= §1 multiple testing inflation ================= */
(() => {
  const P = Plot($('#mcPlot'), { w: 480, h: 240, x: [1.5, 10.5], y: [0, 100], xlabel: '比较的组数 g', ylabel: '至少误判一次的概率 (%)', xticks: [2, 3, 4, 5, 6, 7, 8, 9, 10], yticks: [0, 20, 40, 60, 80, 100] });
  const draw = () => {
    const g = +$('#mcG').value;
    $('#mcGV').textContent = g + ' 组';
    const k = g * (g - 1) / 2;
    const fwer = (1 - Math.pow(0.95, k)) * 100;
    P.clear();
    P.seg(1.5, 5, 10.5, 5, { stroke: 'var(--true)', 'stroke-dasharray': '6 4', 'stroke-width': 2 });
    P.text(8.2, 8.5, 'ANOVA 总体 5%', { fill: 'var(--true)', 'font-weight': 700, 'font-size': 11 });
    const pts = [];
    for (let x = 2; x <= 10; x++) {
      const m = x * (x - 1) / 2;
      pts.push([x, (1 - Math.pow(0.95, m)) * 100]);
    }
    P.line(pts, { stroke: 'var(--false)', 'stroke-width': 2.5 });
    pts.forEach(([x, y]) => P.dot(x, y, { r: x === g ? 7 : 4, fill: x === g ? 'var(--false)' : 'var(--gold)' }));
    P.seg(g, 0, g, fwer, { stroke: 'var(--false)', 'stroke-dasharray': '3 3' });
    P.text(Math.min(g + 0.25, 7.6), Math.min(fwer + 5, 93), `${fmt(fwer, 1)}%（${k} 次检验）`, { fill: 'var(--false)', 'font-weight': 700 });
    $('#mcOut').innerHTML = `<b>${g} 组</b>两两配对共有 <b>${k}</b> 对。<br>
      若每对都按 α = 0.05 做独立样本 t 检验，即便所有组总体均值<b>完全相等</b>，至少误判一对显著的概率也高达 <b>${fmt(fwer, 1)}%</b>（近似 1 − 0.95<sup>${k}</sup>）！`;
  };
  let simCount = 0;
  $('#mcSim').addEventListener('click', () => {
    simCount++;
    const g = +$('#mcG').value;
    const rng = RNG(3030 + simCount * 97 + g);
    let tFalse = 0, aFalse = 0;
    const trials = 200;
    for (let t = 0; t < trials; t++) {
      const groups = Array.from({ length: g }, () => Array.from({ length: 10 }, () => rng.normal(50, 10)));
      if (St.anova1(groups).p < 0.05) aFalse++;
      let anyT = false;
      for (let i = 0; i < g && !anyT; i++) {
        for (let j = i + 1; j < g; j++) {
          if (St.tTestInd(groups[i], groups[j]).equal.p < 0.05) { anyT = true; break; }
        }
      }
      if (anyT) tFalse++;
    }
    const out = $('#mcSimOut');
    out.className = 'msg info';
    out.innerHTML = `<b>200 次实测结果（${g} 组真实均值完全相同）：</b><br>
      • 两两 t 检验至少错一次：<b>${tFalse}/200 = ${fmt(tFalse / 2, 1)}%</b><br>
      • 单因子 ANOVA 总体错判：<b>${aFalse}/200 = ${fmt(aFalse / 2, 1)}%</b>（稳稳守住 ~5%）`;
  });
  $('#mcG').addEventListener('input', () => { $('#mcSimOut').className = 'msg'; $('#mcSimOut').innerHTML = ''; draw(); });
  draw();
})();

/* ================= §2 between vs within variance lab ================= */
(() => {
  // Fixed standardized within-group residuals (6 points per group, mean 0, sd 1) so sliders change means/sd cleanly
  const BASE_Z = [
    [-1.25, -0.70, -0.15, 0.25, 0.65, 1.20],
    [-1.10, -0.65, -0.25, 0.15, 0.70, 1.15],
    [-1.30, -0.55, -0.20, 0.30, 0.55, 1.20],
    [-1.15, -0.60, -0.30, 0.20, 0.65, 1.20],
  ].map(a => { const m = St.mean(a), s = St.sd(a); return a.map(v => (v - m) / s); });

  const PG = Plot($('#fGroupPlot'), { w: 460, h: 250, x: [0.3, 4.7], y: [100, 750], xticks: [1, 2, 3, 4], xfmt: v => `A${v}`, ylabel: '指标值 y', m: { l: 50, b: 36 } });
  const PD = Plot($('#fDistPlot'), { w: 460, h: 250, x: [0, 12], y: [0, 0.8], xlabel: 'F 值（df₁ = 3, df₂ = 20）', ny: 4, m: { l: 44, b: 36 } });

  const upd = () => {
    const ms = [0, 1, 2, 3].map(i => +$(`#fM${i}`).value);
    const sd = +$('#fSd').value;
    ms.forEach((v, i) => ($(`#fM${i}V`).textContent = v));
    $('#fSdV').textContent = sd;
    const groups = ms.map((m, i) => BASE_Z[i].map(z => m + z * sd));
    const r = St.anova1(groups);

    // Left plot: groups
    PG.clear();
    PG.seg(0.3, r.grand, 4.7, r.grand, { stroke: 'var(--muted)', 'stroke-dasharray': '6 4', 'stroke-width': 1.8 });
    PG.text(4.65, r.grand + 12, `总均值 ${fmt(r.grand, 0)}`, { 'text-anchor': 'end', fill: 'var(--muted)', 'font-size': 11 });
    groups.forEach((g, i) => {
      const cx = i + 1;
      // Between-group deviation bar
      PG.seg(cx, r.grand, cx, r.means[i], { stroke: PALETTE[i], 'stroke-width': 4, 'stroke-opacity': 0.35 });
      g.forEach((v, j) => {
        const yv = Math.max(105, Math.min(745, v));
        PG.dot(cx + ((j % 3) - 1) * 0.12, yv, { r: 4.5, fill: PALETTE[i], 'fill-opacity': 0.8 });
      });
      PG.seg(cx - 0.3, r.means[i], cx + 0.3, r.means[i], { stroke: PALETTE[i], 'stroke-width': 3 });
    });

    // Right plot: F distribution
    PD.clear();
    const xmax = Math.max(10, Math.min(25, Math.ceil(r.F + 2)));
    PD.setDomain([0, xmax], [0, 0.8]); PD.drawAxes();
    const xs = Array.from({ length: 241 }, (_, i) => i * xmax / 240);
    const crit = St.fInv(0.95, r.dfb, r.dfw);
    if (r.F < xmax) {
      const tailPts = xs.filter(x => x >= r.F).map(x => [x, St.fPdf(x, r.dfb, r.dfw)]);
      if (tailPts.length) PD.area([[tailPts[0][0], 0], ...tailPts, [xmax, 0]], { fill: 'var(--false)', opacity: 0.38 });
    }
    PD.line(xs.map(x => [x, St.fPdf(x, r.dfb, r.dfw)]), { stroke: 'var(--ink)' });
    PD.seg(crit, 0, crit, 0.72, { stroke: 'var(--gold)', 'stroke-dasharray': '5 4', 'stroke-width': 2 });
    PD.text(crit + 0.15, 0.72, `临界值 ${fmt(crit, 2)}`, { fill: 'var(--gold)', 'font-size': 11 });
    if (r.F <= xmax) {
      PD.seg(r.F, 0, r.F, 0.56, { stroke: 'var(--accent)', 'stroke-width': 3 });
      PD.text(Math.min(r.F + 0.15, xmax - 2.2), 0.58, `F = ${fmt(r.F, 2)}`, { fill: 'var(--accent)', 'font-weight': 700 });
    } else {
      PD.text(xmax - 3.6, 0.58, `F = ${fmt(r.F, 2)}（远超画面）`, { fill: 'var(--accent)', 'font-weight': 700 });
    }

    const sig = r.p < 0.05;
    const out = $('#fOut');
    out.className = 'msg ' + (sig ? 'ok' : 'warn');
    out.innerHTML = `组间均方 MSB = <b>${fmt(r.msb, 1)}</b>，组内均方 MSW = <b>${fmt(r.msw, 1)}</b> →
      F = ${fmt(r.msb, 1)} ÷ ${fmt(r.msw, 1)} = <b>${fmt(r.F, 3)}</b>，p = <b>${fmtP(r.p)}</b> →
      ${sig ? '<b>显著（p &lt; 0.05）</b>：组间信号压过了组内噪音，各组均值不全相等。' : '<b>不显著（p ≥ 0.05）</b>：组间差异不够突出，可能只是随机波动。'}`;
  };

  const setVals = (ms, sd) => { ms.forEach((v, i) => ($(`#fM${i}`).value = v)); $('#fSd').value = sd; upd(); };
  ['#fM0', '#fM1', '#fM2', '#fM3', '#fSd'].forEach(s => $(s).addEventListener('input', upd));
  $('#fPre1').addEventListener('click', () => setVals([340, 380, 540, 440], 40));
  $('#fPre2').addEventListener('click', () => setVals([420, 430, 440, 415], 55));
  $('#fPre3').addEventListener('click', () => setVals([340, 380, 540, 440], 135));
  upd();
})();

/* ================= §3 homogeneity of variances (Levene) ================= */
(() => {
  const rng = RNG(307);
  const g1 = Array.from({ length: 10 }, () => 50 + rng.normal(0, 6));
  const g2 = Array.from({ length: 10 }, () => 55 + rng.normal(0, 6));
  const g3Base = Array.from({ length: 10 }, () => rng.normal(0, 6));
  const m3Base = St.mean(g3Base);
  const g3Z = g3Base.map(v => v - m3Base);

  const P = Plot($('#lvPlot'), { w: 400, h: 240, x: [0.4, 3.6], y: [5, 115], xticks: [1, 2, 3], xfmt: v => `第 ${v} 组`, ylabel: '观测值', m: { l: 46, b: 36 } });
  const upd = () => {
    const mul = +$('#lvMul').value;
    $('#lvMulV').textContent = mul.toFixed(1) + '×';
    const g3 = g3Z.map(z => 60 + z * mul);
    const groups = [g1, g2, g3];
    const lev = St.leveneTest(groups);

    P.clear();
    groups.forEach((g, i) => {
      const cx = i + 1, m = St.mean(g), s = St.sd(g);
      P.rect(cx - 0.22, Math.max(6, m - s), cx + 0.22, Math.min(114, m + s), { fill: PALETTE[i], opacity: 0.14 });
      P.seg(cx - 0.26, m, cx + 0.26, m, { stroke: PALETTE[i], 'stroke-width': 2.5 });
      g.forEach((v, j) => P.dot(cx + ((j % 5) - 2) * 0.07, Math.max(7, Math.min(113, v)), { r: 4.5, fill: PALETTE[i], 'fill-opacity': 0.85 }));
      P.text(cx, 10, `S = ${fmt(s, 1)}`, { 'text-anchor': 'middle', fill: PALETTE[i], 'font-weight': 700, 'font-size': 11 });
    });

    const ok = lev.p >= 0.05;
    $('#lvTable').innerHTML = `
      <table class="spss-out"><caption>Test of Homogeneity of Variances</caption>
        <tr><th>Levene Statistic</th><th>df1</th><th>df2</th><th>Sig.</th></tr>
        <tr>
          <td data-exp="Levene 检验统计量 F：把每个数换成它到本组均值的绝对距离 |y − ȳ|，再做一次单因子方差分析。">${fmt(lev.F, 3)}</td>
          <td data-exp="分子自由度 df1 = 组数 − 1 = 2。">${lev.df1}</td>
          <td data-exp="分母自由度 df2 = 总样本量 − 组数 = 27。">${lev.df2}</td>
          <td class="key" data-exp="<b>方差齐性门槛！</b>Sig. ≥ 0.05 → 通过（方差齐，可用普通 ANOVA）；Sig. &lt; 0.05 → 未通过（方差不齐，改看 Welch 检验）。当前 = ${fmtP(lev.p)}。">${fmtP(lev.p)}</td>
        </tr>
      </table>`;
    bindExplain($('#lvTable'), $('#lvExp'));
    const out = $('#lvOut');
    out.className = 'msg ' + (ok ? 'ok' : 'bad');
    out.innerHTML = ok
      ? `Levene Sig. = <b>${fmtP(lev.p)} ≥ 0.05</b> → 满足方差齐性前提，可以放心读取常规 ANOVA 表。`
      : `Levene Sig. = <b>${fmtP(lev.p)} &lt; 0.05</b> → <b>方差不齐！</b>第 3 组明显比前两组分散，常规 F 检验可能失真，应改用 Welch 稳健检验。`;
  };
  $('#lvMul').addEventListener('input', upd);
  $('#lvOk').addEventListener('click', () => { $('#lvMul').value = 1.0; upd(); });
  $('#lvBad').addEventListener('click', () => { $('#lvMul').value = 3.8; upd(); });
  upd();
})();

/* ================= §4 textbook Ex 3.1 interactive ANOVA ================= */
(() => {
  let groups = EX31.map(g => g.slice());
  const P = Plot($('#exPlot'), { w: 390, h: 320, x: [0.4, 4.6], y: [200, 660], xticks: [1, 2, 3, 4], xfmt: v => EX31_LABELS[v - 1], ylabel: '年销售额', m: { l: 52, b: 36 } });

  const render = () => {
    const r = St.anova1(groups);
    const lev = St.leveneTest(groups);
    P.clear();
    P.seg(0.4, r.grand, 4.6, r.grand, { stroke: 'var(--muted)', 'stroke-dasharray': '5 4', 'stroke-width': 1.5 });
    P.text(0.48, r.grand + 10, `总均值 ${fmt(r.grand, 1)}`, { 'text-anchor': 'start', fill: 'var(--muted)', 'font-size': 11 });
    groups.forEach((g, gi) => {
      const cx = gi + 1, mu = r.means[gi];
      P.seg(cx - 0.3, mu, cx + 0.3, mu, { stroke: PALETTE[gi], 'stroke-width': 3 });
      P.text(cx, mu + 12, fmt(mu, 1), { 'text-anchor': 'middle', fill: PALETTE[gi], 'font-weight': 700, 'font-size': 11 });
      g.forEach((v, i) => {
        const c = P.dot(cx + (i - 1) * 0.14, v, { r: 6.5, fill: PALETTE[gi], 'fill-opacity': 0.85 });
        P.draggable(c, (_x, y) => { groups[gi][i] = Math.round(y); render(); });
      });
    });

    const descRows = groups.map((g, i) => {
      const gs = St.groupStats(g);
      return `<tr><td class="l">${EX31_LABELS[i]}</td><td>${gs.n}</td><td>${fmt(gs.mean, 2)}</td><td>${fmt(gs.sd, 2)}</td><td>${fmt(gs.se, 2)}</td></tr>`;
    }).join('');
    $('#exTable').innerHTML = `
      <table class="spss-out"><caption>Descriptives（销售额）</caption>
        <tr><th>竞争者</th><th>N</th><th>Mean</th><th>Std. Dev.</th><th>Std. Error</th></tr>
        ${descRows}
        <tr><td class="l"><b>Total</b></td><td>${groups.flat().length}</td><td>${fmt(r.grand, 2)}</td><td>${fmt(St.sd(groups.flat()), 2)}</td><td>${fmt(St.sd(groups.flat()) / Math.sqrt(groups.flat().length), 2)}</td></tr>
      </table>
      <table class="spss-out"><caption>ANOVA（销售额 · 教材表 3.19）</caption>
        <tr><th></th><th>Sum of Squares</th><th>df</th><th>Mean Square</th><th>F</th><th>Sig.</th></tr>
        <tr><td class="l">Between Groups</td>
          <td data-exp="组间平方和 SS<sub>B</sub>：各组均值与总均值偏差的平方和（教材记作 S<sub>A</sub>）。反映竞争者数量带来的差异。">${fmt(r.ssb, 3)}</td>
          <td data-exp="组间自由度 df<sub>B</sub> = 组数 − 1 = 4 − 1 = 3。">${r.dfb}</td>
          <td data-exp="组间均方 MS<sub>B</sub> = SS<sub>B</sub> ÷ df<sub>B</sub> = ${fmt(r.ssb, 2)} ÷ ${r.dfb}。">${fmt(r.msb, 3)}</td>
          <td data-exp="<b>检验统计量 F</b> = MS<sub>B</sub> ÷ MS<sub>W</sub> = ${fmt(r.msb, 2)} ÷ ${fmt(r.msw, 2)}。F 越大，组间差异越显著。">${fmt(r.F, 3)}</td>
          <td class="key" data-exp="<b>最核心的数字！</b>双尾/右尾 p 值。&lt; 0.05 → 拒绝 H₀（至少有两组销售额均值不同）。教材例 3.1 原值 = .029。">${fmtP(r.p)}</td>
        </tr>
        <tr><td class="l">Within Groups</td>
          <td data-exp="组内平方和 SS<sub>W</sub>：同一组内不同超市围绕本组均值的波动（随机误差，教材记作 S<sub>e</sub>）。">${fmt(r.ssw, 3)}</td>
          <td data-exp="组内自由度 df<sub>W</sub> = 总样本量 − 组数 = 12 − 4 = 8。">${r.dfw}</td>
          <td data-exp="组内均方 MS<sub>W</sub> = SS<sub>W</sub> ÷ df<sub>W</sub> = ${fmt(r.ssw, 2)} ÷ ${r.dfw}，它是 F 值的分母（噪音基线）。">${fmt(r.msw, 3)}</td>
          <td></td><td></td>
        </tr>
        <tr><td class="l">Total</td>
          <td data-exp="总平方和 SS<sub>T</sub> = SS<sub>B</sub> + SS<sub>W</sub>。">${fmt(r.sst, 3)}</td>
          <td data-exp="总自由度 = N − 1 = 11。">${r.dft}</td>
          <td></td><td></td><td></td>
        </tr>
      </table>`;
    bindExplain($('#exTable'), $('#exExp'));

    const sig = r.p < 0.05;
    const out = $('#exOut');
    out.className = 'msg ' + (sig ? 'ok' : 'warn');
    out.innerHTML = `Levene Sig. = ${fmtP(lev.p)}（${lev.p >= 0.05 ? '方差齐' : '方差不齐'}）；
      F(${r.dfb}, ${r.dfw}) = <b>${fmt(r.F, 3)}</b>，Sig. = <b>${fmtP(r.p)}</b> →
      ${sig ? '<b>差异显著！</b>竞争者数量对超市年销售额有显著影响（η² = ' + fmt(r.eta2, 2) + '）。' : '<b>差异不显著。</b>目前数据不足以说明竞争者数量影响销售额。'}`;
  };

  $('#exReset').addEventListener('click', () => { groups = EX31.map(g => g.slice()); render(); });
  $('#exFlat').addEventListener('click', () => {
    const gm = St.mean(EX31.flat());
    groups = EX31.map(g => { const m = St.mean(g); return g.map(v => Math.round(v - m + gm)); });
    render();
  });
  render();
})();

/* ================= §5 Post-hoc LSD vs Bonferroni ================= */
(() => {
  let method = 'lsd';
  const P = Plot($('#phPlot'), { w: 390, h: 270, x: [0.4, 4.6], y: [280, 620], xticks: [1, 2, 3, 4], xfmt: v => EX31_LABELS[v - 1], ylabel: '组均值（销售额）', m: { l: 50, b: 36 } });
  const r = St.anova1(EX31);

  const draw = () => {
    const pairs = St.postHoc(EX31, method);
    P.clear();
    r.means.forEach((m, i) => {
      const cx = i + 1;
      P.rect(cx - 0.28, 280, cx + 0.28, m, { fill: PALETTE[i], opacity: 0.75 });
      P.text(cx, m + 8, fmt(m, 1), { 'text-anchor': 'middle', fill: 'var(--ink)', 'font-weight': 700, 'font-size': 11 });
    });
    // Draw brackets for significant pairs
    let level = 0;
    pairs.filter(p => p.p < 0.05).forEach(p => {
      const y = 555 + level * 26; level++;
      const x1 = p.i + 1, x2 = p.j + 1;
      P.seg(x1, y - 8, x1, y, { stroke: 'var(--false)', 'stroke-width': 2 });
      P.seg(x1, y, x2, y, { stroke: 'var(--false)', 'stroke-width': 2 });
      P.seg(x2, y - 8, x2, y, { stroke: 'var(--false)', 'stroke-width': 2 });
      P.text((x1 + x2) / 2, y + 5, `p = ${fmtP(p.p)} *`, { 'text-anchor': 'middle', fill: 'var(--false)', 'font-weight': 700, 'font-size': 11 });
    });

    const rows = pairs.map(p => {
      const sig = p.p < 0.05;
      return `<tr>
        <td class="l">${EX31_LABELS[p.i]} vs ${EX31_LABELS[p.j]}</td>
        <td data-exp="均值差 = ${EX31_LABELS[p.i]}均值 − ${EX31_LABELS[p.j]}均值。带 * 表示在 0.05 水平显著。">${fmt(p.diff, 2)}${sig ? '*' : ''}</td>
        <td data-exp="共用组内均方 MS<sub>W</sub> 算出的标准误 = √(MS<sub>W</sub> × (1/nᵢ + 1/nⱼ)) = ${fmt(p.se, 2)}。">${fmt(p.se, 2)}</td>
        <td class="${sig ? 'key' : ''}" data-exp="${method === 'lsd' ? 'LSD 法直接用 t 分布算出的双侧 p 值（未校正）。' : 'Bonferroni 法将 LSD 的 p 值乘以比较对数 6（上限 1），显著性门槛更严。'}当前 = ${fmtP(p.p)}。">${fmtP(p.p)}</td>
      </tr>`;
    }).join('');
    $('#phTable').innerHTML = `
      <table class="spss-out"><caption>Multiple Comparisons（${method === 'lsd' ? 'LSD' : 'Bonferroni'}）</caption>
        <tr><th>组别配对 (I − J)</th><th>Mean Diff.</th><th>Std. Error</th><th>Sig.</th></tr>
        ${rows}
      </table>`;
    bindExplain($('#phTable'), $('#phExp'));
  };

  $('#phLsd').addEventListener('click', () => { method = 'lsd'; $('#phLsd').classList.add('sel'); $('#phBonf').classList.remove('sel'); draw(); });
  $('#phBonf').addEventListener('click', () => { method = 'bonferroni'; $('#phBonf').classList.add('sel'); $('#phLsd').classList.remove('sel'); draw(); });
  draw();
})();

/* ================= §6 sorting game ================= */
Quiz.sort($('#sortGame'), {
  zones: [
    { id: 't', label: '独立 / 配对 t 检验', cls: 'a' },
    { id: 'a1', label: '单因子方差分析 (One-Way ANOVA)', cls: 'c' },
  ],
  items: [
    { text: '比较 4 种不同化肥对小麦亩产量的影响', zone: 'a1' },
    { text: '比较男生和女生平均每天运动时长', zone: 't' },
    { text: '比较大一、大二、大三、大四学生的平均绩点', zone: 'a1' },
    { text: '同一批顾客改版前后的 App 满意度评分', zone: 't' },
    { text: '比较华东、华北、华南三个片区的门店日均营业额', zone: 'a1' },
    { text: '比较 5 个不同包装颜色对饮料销量的影响', zone: 'a1' },
  ],
});

/* ================= exercises ================= */
Quiz.mcq($('#e1Box'), {
  q: '要比较 5 个班级的数学平均分，如果两两做独立样本 t 检验（α = 0.05），一共要做几次？当 5 个班真实均值完全相等时，至少误判一对显著的概率约为多少？',
  options: [
    '5 次；约 22.6%',
    '10 次；约 40.1%（1 − 0.95¹⁰）',
    '10 次；仍然是 5%',
    '20 次；约 64.2%',
  ],
  answer: 1,
  explain: '5 组两两组合有 C(5, 2) = 5×4/2 = 10 对；至少错一次的概率 ≈ 1 − 0.95¹⁰ ≈ 40.1%，这就是为什么必须用方差分析先总体把关。',
  prog: 'L3E1',
});

(() => {
  const ok = { lev: false, sig: false };
  const gen = () => {
    const rng = RNG(Math.floor(Math.random() * 1e9));
    const n = rng.int(8, 12);
    const shift = rng.pick([0, 0, 8, 12]);
    const sd4 = rng.pick([5, 5, 16, 18]);
    const gs = [
      Array.from({ length: n }, () => rng.normal(50, 5)),
      Array.from({ length: n }, () => rng.normal(50 + shift * 0.4, 5)),
      Array.from({ length: n }, () => rng.normal(50 + shift, 5)),
      Array.from({ length: n }, () => rng.normal(50 + shift * 0.2, sd4)),
    ];
    const r = St.anova1(gs), lev = St.leveneTest(gs);
    const levOk = lev.p >= 0.05, sig = r.p < 0.05;
    $('#e2Table').innerHTML = `
      <table class="spss-out"><caption>Test of Homogeneity of Variances</caption>
        <tr><th>Levene Statistic</th><th>df1</th><th>df2</th><th>Sig.</th></tr>
        <tr><td>${fmt(lev.F, 3)}</td><td>${lev.df1}</td><td>${lev.df2}</td><td>${fmtP(lev.p)}</td></tr>
      </table>
      <table class="spss-out"><caption>ANOVA（4 组，每组 n = ${n}）</caption>
        <tr><th></th><th>Sum of Squares</th><th>df</th><th>Mean Square</th><th>F</th><th>Sig.</th></tr>
        <tr><td class="l">Between Groups</td><td>${fmt(r.ssb, 3)}</td><td>${r.dfb}</td><td>${fmt(r.msb, 3)}</td><td>${fmt(r.F, 3)}</td><td>${fmtP(r.p)}</td></tr>
        <tr><td class="l">Within Groups</td><td>${fmt(r.ssw, 3)}</td><td>${r.dfw}</td><td>${fmt(r.msw, 3)}</td><td></td><td></td></tr>
        <tr><td class="l">Total</td><td>${fmt(r.sst, 3)}</td><td>${r.dft}</td><td></td><td></td><td></td></tr>
      </table>`;
    ok.lev = ok.sig = false;
    const q = $('#e2Q'); q.innerHTML = '';
    const ask = (text, opts, right, key) => {
      const box = hel('div', { style: 'margin:8px 0' }, `<p style="margin:4px 0"><b>${text}</b></p>`, q);
      const bar = hel('div', { class: 'toolbar' }, '', box), msg = hel('div', { class: 'msg' }, '', box);
      opts.forEach((o, i) => hel('button', {
        class: 'btn small', onclick: e => {
          $$('button', bar).forEach(b => b.classList.remove('choice', 'right', 'wrongc'));
          if (i === right) { e.currentTarget.classList.add('choice', 'right'); msg.className = 'msg ok'; msg.textContent = '✓ 对！'; ok[key] = true; if (ok.lev && ok.sig) Progress.mark('L3E2'); }
          else { e.currentTarget.classList.add('choice', 'wrongc'); msg.className = 'msg bad'; msg.textContent = key === 'lev' ? '✗ 看 Levene 表的 Sig. 是否 ≥ 0.05。' : '✗ 看 ANOVA 表 Between Groups 的 Sig. 是否 < 0.05。'; }
        },
      }, o, bar));
    };
    ask('① 方差齐性检验是否通过？', ['通过（方差齐，Sig. ≥ 0.05）', '未通过（方差不齐，应改看 Welch）'], levOk ? 0 : 1, 'lev');
    ask('② 按 ANOVA 表判断，4 组均值是否显著不同、是否需要看事后比较？', ['显著（Sig. < 0.05），需要做事后多重比较', '不显著（Sig. ≥ 0.05），无需再做事后比较'], sig ? 0 : 1, 'sig');
  };
  $('#e2New').addEventListener('click', gen);
  gen();
})();

Quiz.fill($('#e3Box'), {
  answer: 4, tol: 0.01, placeholder: '例如 3.5',
  explain: 'MS_组间 = 300 / 3 = 100，MS_组内 = 400 / 16 = 25，所以 F = 100 / 25 = 4。',
  hint: '先分别用“平方和 ÷ 自由度”算出组间均方和组内均方，再相除。',
  prog: 'L3E3',
});

Quiz.tf($('#e4Box'), [
  { s: '单因子方差分析的 F 检验显著，说明任意两组之间的均值都存在显著差异。', a: false, why: 'F 检验显著只说明“不全相等”（至少有一对不同），具体哪几对不同要看事后多重比较。' },
  { s: '在同样的组均值差距下，组内数据越分散（MSW 越大），F 值越小，越不容易显著。', a: true, why: 'F = MSB / MSW，组内噪音变大会直接拉低 F 值。' },
  { s: 'Bonferroni 法比 LSD 法更保守，不容易出现假阳性。', a: true, why: 'Bonferroni 把 p 值乘以比较对数，显著门槛更严。' },
  { s: '如果总体 F 检验的 Sig. = 0.28（不显著），仍然可以去 LSD 表里挑 p < 0.05 的组写进结论。', a: false, why: '总体检验未通过时，再挑两两比较会重新掉进多重比较“假阳性”陷阱。' },
  { s: '如果 Levene 方差齐性检验 Sig. = 0.008，说明方差不齐，应考虑 Welch 稳健检验。', a: true, why: 'Sig. < 0.05 拒绝方差齐性假设。' },
], 'L3E4');

Quiz.mcq($('#e5Box'), {
  options: [
    'F = 5.124 大于 0.05，所以 4 组超市销售额完全不同。',
    '单因子方差分析表明，不同竞争者数量下超市年销售额存在显著差异（F(3, 8) = 5.124，p = 0.029）；LSD 事后比较显示，2 个竞争者组的销售额（526.67）显著高于 0 个（388.33，p = 0.016）和 1 个（360.00，p = 0.006）竞争者组。',
    'Levene Sig. = 0.554 大于 0.05，说明竞争者数量对销售额没有显著影响。',
    '4 组均值各不相同，说明竞争者越多销售额越高。',
  ],
  answer: 1,
  explain: '规范结论 = 总体检验结果（F、自由度、p 值）+ 事后比较具体指出谁高于谁。',
  prog: 'L3E5',
});
