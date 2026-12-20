// Lesson 7 · 多元回归、逐步回归与哑变量

// 教材例 6.6（表 6.10）：2009–2015 销售额 x1、流通费用 x2、利润额 y（万元）
const EX66_X = [[500, 350], [480, 315], [520, 360], [515, 355], [525, 351], [532, 367], [550, 374]];
const EX66_Y = [124, 142, 132, 134, 147, 140, 149];

// 教材例 6.7（表 5.1）：24 位数学家 [研究成果 x1, 工作时间 x2, 资助额 x3, 年工资 y]
const EX67 = [
  [3.5, 9, 4.0, 33.2], [5.3, 20, 6.0, 40.3], [5.1, 18, 5.9, 38.7], [5.8, 33, 6.4, 46.8],
  [4.2, 31, 5.0, 41.4], [6.0, 13, 6.7, 37.5], [6.8, 25, 7.5, 39.0], [5.5, 30, 6.0, 40.7],
  [3.1, 5, 3.5, 30.1], [7.2, 47, 8.0, 52.9], [4.5, 25, 5.0, 38.2], [4.9, 11, 5.8, 31.8],
  [8.0, 23, 8.3, 43.3], [6.5, 35, 7.0, 44.1], [6.6, 39, 7.4, 42.8], [3.7, 21, 4.3, 33.6],
  [6.2, 7, 7.0, 34.2], [7.0, 40, 7.6, 48.0], [4.0, 35, 4.9, 38.0], [4.5, 23, 5.0, 35.9],
  [5.9, 33, 6.4, 40.4], [5.6, 27, 6.1, 36.8], [4.8, 34, 5.5, 45.2], [3.9, 15, 4.4, 35.1],
];

// 教材例 6.8（表 6.21）：27 户家庭 [储蓄增加额 y(元), 家庭总收入 x1(万元), 高学历哑变量 x2(1=高,0=低)]
const EX68 = [
  [235, 2.3, 0], [346, 3.2, 1], [365, 2.8, 0], [468, 3.5, 1], [658, 2.6, 0], [867, 3.2, 1],
  [1085, 2.6, 0], [1236, 3.4, 1], [1238, 2.2, 0], [1345, 2.8, 1], [2365, 2.3, 0], [2365, 3.7, 1],
  [3256, 4.0, 1], [3256, 2.9, 0], [3256, 3.8, 1], [3256, 4.6, 1], [3567, 4.2, 1], [3658, 3.7, 1],
  [4588, 3.5, 0], [6436, 4.8, 1], [9047, 5.0, 1], [7985, 4.2, 0], [8950, 3.9, 0], [9865, 4.8, 0],
  [9866, 4.6, 0], [10235, 4.8, 0], [10140, 4.2, 0],
];

// 教材例 6.9（表 6.25）：美国 51 州 [教师工资 y, 公共支出 x, 地区 ('N'=东北和中北部, 'S'=南部, 'W'=西部)]
const EX69 = [
  [19583, 3346, 'N'], [20263, 3114, 'N'], [20235, 3554, 'N'], [26800, 4642, 'N'], [29470, 4669, 'N'],
  [26610, 4888, 'N'], [30678, 5710, 'N'], [27170, 5536, 'N'], [25853, 4168, 'N'], [24500, 3547, 'N'],
  [24274, 3159, 'N'], [27170, 3621, 'N'], [30168, 3782, 'N'], [26525, 4247, 'N'], [27360, 3982, 'N'],
  [21690, 3568, 'N'], [21974, 3155, 'N'], [20816, 3059, 'N'], [18095, 2967, 'N'], [20939, 3285, 'N'],
  [22644, 3914, 'N'],
  [24624, 4517, 'S'], [27186, 4349, 'S'], [33990, 5020, 'S'], [23382, 3594, 'S'], [20627, 2821, 'S'],
  [22795, 3366, 'S'], [21570, 2920, 'S'], [22080, 2980, 'S'], [22250, 3731, 'S'], [20940, 2853, 'S'],
  [21800, 2533, 'S'], [22934, 2729, 'S'], [18443, 2305, 'S'], [19538, 2642, 'S'], [20460, 3124, 'S'],
  [21419, 2752, 'S'], [25160, 3429, 'S'],
  [22482, 3947, 'W'], [20969, 2509, 'W'], [27224, 5440, 'W'], [25892, 4042, 'W'], [22644, 3402, 'W'],
  [24640, 2829, 'W'], [22341, 2297, 'W'], [25610, 2932, 'W'], [26015, 3705, 'W'], [25788, 4123, 'W'],
  [29132, 3608, 'W'], [41480, 8349, 'W'], [25845, 3766, 'W'],
];

// 两组固定的纯随机噪音列（用于 §2 与 §4）
const NOISE_COLS = (() => {
  const rng = RNG(202507);
  return [
    EX67.map(() => Math.round(rng.uniform(1, 100))),
    EX67.map(() => +(rng.uniform(0, 5)).toFixed(1)),
  ];
})();

/* ================= §1 Ex 6.6 SPSS 3 tables + predictor ================= */
(() => {
  const r = St.ols(EX66_X, EX66_Y);
  const names = ['销售额 x₁', '流通费用 x₂'];

  $('#s1Tables').innerHTML = `
    <table class="spss-out"><caption>① Model Summary（模型汇总 · 教材例 6.6）</caption>
      <tr><th>Model</th><th>R</th><th>R Square</th><th>Adjusted R Square</th><th>Std. Error of the Estimate</th></tr>
      <tr><td>1</td>
        <td>${fmt(r.r, 3)}</td>
        <td data-exp="判定系数 R² = ${fmt(r.r2, 3)}，说明销售额和流通费用共同解释了利润变异的 98.4%。">${fmt(r.r2, 3)}</td>
        <td class="key" data-exp="<b>多元回归重点看调整 R²！</b>它对自变量个数做了惩罚，防止“硬凑变量虚高 R²”。当前 = ${fmt(r.adjR2, 3)}，拟合度极高。">${fmt(r.adjR2, 3)}</td>
        <td data-exp="估计值的标准误差 = ${fmt(r.seEst, 3)} 万元，衡量预测残差的典型幅度。">${fmt(r.seEst, 3)}</td>
      </tr>
    </table>
    <table class="spss-out"><caption>② ANOVA（整体 F 检验：H₀: β₁ = β₂ = 0）</caption>
      <tr><th>Model</th><th>Sum of Squares</th><th>df</th><th>Mean Square</th><th>F</th><th>Sig.</th></tr>
      <tr><td class="l">Regression</td><td>${fmt(r.ssr, 3)}</td><td>${r.dfR}</td><td>${fmt(r.ssr / r.dfR, 3)}</td>
        <td data-exp="整体 F 统计量 = 回归均方 ÷ 残差均方 = ${fmt(r.F, 3)}。">${fmt(r.F, 3)}</td>
        <td class="key" data-exp="<b>整体显著性 p 值：</b>&lt; 0.05 说明至少有一个自变量对利润有显著影响，方程整体成立！">${fmtP(r.pF)}</td>
      </tr>
      <tr><td class="l">Residual</td><td>${fmt(r.sse, 3)}</td><td>${r.dfE}</td><td>${fmt(r.mse, 3)}</td><td></td><td></td></tr>
      <tr><td class="l">Total</td><td>${fmt(r.sst, 3)}</td><td>${r.n - 1}</td><td></td><td></td><td></td></tr>
    </table>
    <table class="spss-out"><caption>③ Coefficients（偏回归系数表）</caption>
      <tr><th>Model</th><th>B</th><th>Std. Error</th><th>Beta</th><th>t</th><th>Sig.</th><th>95% CI Lower</th><th>Upper</th></tr>
      <tr><td class="l">(Constant)</td>
        <td data-exp="常数项 b₀ = ${fmt(r.b[0], 3)}。常数项不显著（Sig. = 0.729）通常不影响模型使用。">${fmt(r.b[0], 3)}</td>
        <td>${fmt(r.se[0], 3)}</td><td></td><td>${fmt(r.t[0], 3)}</td><td>${fmtP(r.p[0])}</td>
        <td>${fmt(r.ci[0][0], 3)}</td><td>${fmt(r.ci[0][1], 3)}</td>
      </tr>
      ${names.map((nm, j) => `<tr><td class="l">${nm}</td>
        <td class="key" data-exp="<b>偏回归系数 B：</b>在<b>控制另一个变量不变</b>的条件下，${nm} 每增加 1 万元，利润平均变化 <b>${fmt(r.b[j + 1], 3)}</b> 万元。">${fmt(r.b[j + 1], 3)}</td>
        <td>${fmt(r.se[j + 1], 3)}</td>
        <td data-exp="<b>标准化系数 Beta：</b>消除单位后，比较两个变量谁的影响力更大。|${fmt(r.beta[j + 1], 3)}|，销售额影响力略大于流通费用。">${fmt(r.beta[j + 1], 3)}</td>
        <td>${fmt(r.t[j + 1], 3)}</td>
        <td class="key" data-exp="<b>单个变量的 t 检验 p 值：</b>&lt; 0.05 说明 ${nm} 在控制其他变量后依然显著影响利润！">${fmtP(r.p[j + 1])}</td>
        <td>${fmt(r.ci[j + 1][0], 3)}</td><td>${fmt(r.ci[j + 1][1], 3)}</td>
      </tr>`).join('')}
    </table>`;
  bindExplain($('#s1Tables'), $('#s1Exp'));
  $('#s1Exp').className = 'msg info';
  $('#s1Exp').innerHTML = '点击上方任意黄色格子查看解释。方程：<code>利润额 = −5.048 + 1.007 × 销售额 − 1.070 × 流通费用</code>。';

  const updPred = () => {
    const x1 = +$('#s1X1').value, x2 = +$('#s1X2').value;
    $('#s1X1V').textContent = x1 + ' 万元';
    $('#s1X2V').textContent = x2 + ' 万元';
    const yhat = r.predict([x1, x2]);
    $('#s1Pred').innerHTML = `预测利润额：<code>ŷ = ${fmt(r.b[0], 3)} + ${fmt(r.b[1], 3)} × ${x1} − ${fmt(Math.abs(r.b[2]), 3)} × ${x2}</code> = <b>${fmt(yhat, 2)} 万元</b>
      <span class="muted">（教材例 6.6 在 x₁=540, x₂=370 时 SPSS 精确预测值为 142.98 万元）</span>`;
  };
  $('#s1X1').addEventListener('input', updPred);
  $('#s1X2').addEventListener('input', updPred);
  $('#s1Reset').addEventListener('click', () => { $('#s1X1').value = 540; $('#s1X2').value = 370; updPred(); });
  updPred();
})();

/* ================= §2 variable checkboxes: R² vs Adj R² ================= */
(() => {
  const vars = [
    { name: '工作时间 x₂', col: EX67.map(r => r[1]), def: true, noise: false },
    { name: '研究成果 x₁', col: EX67.map(r => r[0]), def: true, noise: false },
    { name: '资助额 x₃', col: EX67.map(r => r[2]), def: false, noise: false },
    { name: '幸运数字（噪音）', col: NOISE_COLS[0], def: false, noise: true },
    { name: '咖啡杯数（噪音）', col: NOISE_COLS[1], def: false, noise: true },
  ];
  const y = EX67.map(r => r[3]);
  const bar = $('#s2Checks');
  const checks = vars.map((v, idx) => {
    const lab = hel('label', { class: 'ctl' }, '', bar);
    const cb = hel('input', { type: 'checkbox' }, null, lab);
    cb.checked = v.def;
    hel('span', { style: v.noise ? 'color:var(--muted)' : 'font-weight:600' }, v.name, lab);
    cb.addEventListener('change', () => {
      if (checks.every(c => !c.checked)) { cb.checked = true; return; }
      render();
    });
    return cb;
  });

  const P = Plot($('#s2Bar'), { w: 290, h: 250, x: [0, 3], y: [0, 1], xticks: [], ylabel: '拟合优度（0–1）', m: { l: 48, r: 12, t: 20, b: 36 } });

  const render = () => {
    const sel = vars.map((v, i) => (checks[i].checked ? i : -1)).filter(i => i >= 0);
    const X = y.map((_, row) => sel.map(j => vars[j].col[row]));
    const r = St.ols(X, y);

    P.clear();
    P.rect(0.45, 0, 1.35, r.r2, { fill: 'var(--accent)', opacity: .82 });
    P.text(0.9, Math.min(0.96, r.r2 + 0.04), fmt(r.r2, 3), { 'text-anchor': 'middle', fill: 'var(--accent)', 'font-weight': 700, 'font-size': 12 });
    P.text(0.9, -0.09, 'R²', { 'text-anchor': 'middle', 'font-weight': 600 });

    P.rect(1.65, 0, 2.55, Math.max(0, r.adjR2), { fill: 'var(--true)', opacity: .85 });
    P.text(2.1, Math.min(0.96, Math.max(0, r.adjR2) + 0.04), fmt(r.adjR2, 3), { 'text-anchor': 'middle', fill: 'var(--true)', 'font-weight': 700, 'font-size': 12 });
    P.text(2.1, -0.09, '调整 R²', { 'text-anchor': 'middle', 'font-weight': 600 });

    $('#s2Table').innerHTML = `
      <table class="spss-out"><caption>当前模型 Coefficients（k = ${sel.length} 个自变量，整体 F = ${fmt(r.F, 2)}，Sig. = ${fmtP(r.pF)}）</caption>
        <tr><th>变量</th><th>B</th><th>Beta</th><th>t</th><th>Sig.</th><th>VIF</th></tr>
        <tr><td class="l">(Constant)</td><td>${fmt(r.b[0], 3)}</td><td></td><td>${fmt(r.t[0], 2)}</td><td>${fmtP(r.p[0])}</td><td>—</td></tr>
        ${sel.map((vi, j) => `<tr><td class="l">${vars[vi].name}</td>
          <td>${fmt(r.b[j + 1], 3)}</td>
          <td>${fmt(r.beta[j + 1], 3)}</td>
          <td>${fmt(r.t[j + 1], 2)}</td>
          <td class="${r.p[j + 1] < 0.05 ? 'sig' : 'nsig'}">${fmtP(r.p[j + 1])}</td>
          <td class="${r.vif[j] > 10 ? 'nsig' : ''}">${fmt(r.vif[j], 2)}</td>
        </tr>`).join('')}
      </table>`;

    const hasNoise = sel.some(i => vars[i].noise);
    const hasCollinear = sel.includes(1) && sel.includes(2);
    const out = $('#s2Out');
    if (hasCollinear) {
      out.className = 'msg warn';
      out.innerHTML = `<b>⚠ 共线性现形！</b>“研究成果”与“资助额”高度相关（VIF = ${fmt(Math.max(...r.vif), 1)} &gt; 10），同时放入后两个变量的 Sig. 都变得不显著（&gt; 0.05），因为它们抢同一份功劳！`;
    } else if (hasNoise) {
      out.className = 'msg warn';
      out.innerHTML = `<b>看出来了吗？</b>加入纯噪音变量后，R² 仍小幅上升到了 <b>${fmt(r.r2, 3)}</b>，但<b>调整 R² = ${fmt(r.adjR2, 3)}</b> 反而被惩罚拉低了，且噪音变量的 Sig. 远大于 0.05！`;
    } else {
      out.className = 'msg ok';
      out.innerHTML = `当前模型：R² = <b>${fmt(r.r2, 3)}</b>，<b>调整 R² = ${fmt(r.adjR2, 3)}</b>，所有已选变量均简洁有效。`;
    }
  };
  render();
})();

/* ================= §3 Standardized Beta vs B (Ex 6.8) ================= */
(() => {
  const scales = {
    u1: { mult: 1, unit: '万元', label: '家庭总收入（万元）' },
    u2: { mult: 10, unit: '千元', label: '家庭总收入（千元）' },
    u3: { mult: 10000, unit: '元', label: '家庭总收入（元）' },
  };
  let cur = 'u1';
  const P = Plot($('#s3Plot'), { w: 270, h: 210, x: [0, 3], y: [0, 1.1], xticks: [], ylabel: '标准化影响力 |Beta|', m: { l: 48, r: 12, t: 18, b: 36 } });

  const render = () => {
    const sc = scales[cur];
    const X = EX68.map(r => [r[1] * sc.mult, r[2]]);
    const y = EX68.map(r => r[0]);
    const r = St.ols(X, y);

    $('#s3Table').innerHTML = `
      <table class="spss-out"><caption>教材例 6.8 · Coefficients（R² = ${fmt(r.r2, 3)}，F = ${fmt(r.F, 2)}）</caption>
        <tr><th>变量</th><th>非标准化 B</th><th>Std. Error</th><th>标准化 Beta</th><th>t</th><th>Sig.</th></tr>
        <tr><td class="l">(Constant)</td><td>${fmt(r.b[0], 3)}</td><td>${fmt(r.se[0], 3)}</td><td></td><td>${fmt(r.t[0], 3)}</td><td>${fmtP(r.p[0])}</td></tr>
        <tr><td class="l">${sc.label}</td><td class="key">${fmt(r.b[1], 3)}</td><td>${fmt(r.se[1], 3)}</td><td class="key">${fmt(r.beta[1], 3)}</td><td>${fmt(r.t[1], 3)}</td><td>${fmtP(r.p[1])}</td></tr>
        <tr><td class="l">家庭学历（1=高,0=低）</td><td>${fmt(r.b[2], 3)}</td><td>${fmt(r.se[2], 3)}</td><td class="key">${fmt(r.beta[2], 3)}</td><td>${fmt(r.t[2], 3)}</td><td>${fmtP(r.p[2])}</td></tr>
      </table>`;

    const b1 = Math.abs(r.beta[1]), b2 = Math.abs(r.beta[2]);
    P.clear();
    P.rect(0.45, 0, 1.35, b1, { fill: 'var(--accent)', opacity: .85 });
    P.text(0.9, b1 + 0.04, fmt(b1, 3), { 'text-anchor': 'middle', fill: 'var(--accent)', 'font-weight': 700, 'font-size': 12 });
    P.text(0.9, -0.1, '家庭收入', { 'text-anchor': 'middle', 'font-size': 12 });

    P.rect(1.65, 0, 2.55, b2, { fill: 'var(--gold)', opacity: .85 });
    P.text(2.1, b2 + 0.04, fmt(b2, 3), { 'text-anchor': 'middle', fill: 'var(--gold)', 'font-weight': 700, 'font-size': 12 });
    P.text(2.1, -0.1, '家庭学历', { 'text-anchor': 'middle', 'font-size': 12 });

    $('#s3Out').innerHTML = cur === 'u1'
      ? `当前收入以<b>万元</b>为单位，非标准化系数 B = <b>${fmt(r.b[1], 3)}</b>；试着点击上方按钮把单位换成“千元”或“元”，观察 B 如何成倍缩小，而标准化系数 <b>Beta = ${fmt(r.beta[1], 3)}</b> 与 <b>t = ${fmt(r.t[1], 3)}</b> 纹丝不动！`
      : `收入换算为<b>${sc.unit}</b>后，非标准化系数 B 骤降为 <b>${fmt(r.b[1], 3)}</b>（看起来比学历的 −3701.56 小得多！），但标准化系数 <b>Beta = ${fmt(r.beta[1], 3)}</b> 与 <b>t = ${fmt(r.t[1], 3)}</b> 纹丝不动——事实上，<b>收入对储蓄的相对影响力（|Beta|=0.921）明显大于学历（|Beta|=0.529）</b>。`;
  };

  [['#s3U1', 'u1'], ['#s3U2', 'u2'], ['#s3U3', 'u3']].forEach(([sel, k]) => {
    $(sel).addEventListener('click', () => {
      ['#s3U1', '#s3U2', '#s3U3'].forEach(s => $(s).classList.remove('sel'));
      $(sel).classList.add('sel');
      cur = k; render();
    });
  });
  render();
})();

/* ================= §4 Stepwise regression animation (Ex 6.7) ================= */
(() => {
  const y = EX67.map(r => r[3]);
  const Pin = 0.05, Pout = 0.10;

  function runStepwise(withNoise) {
    const pool = [
      { name: '研究成果 x₁', col: EX67.map(r => r[0]) },
      { name: '工作时间 x₂', col: EX67.map(r => r[1]) },
      { name: '资助额 x₃', col: EX67.map(r => r[2]) },
    ];
    if (withNoise) {
      pool.push({ name: '幸运数字（噪音）', col: NOISE_COLS[0] });
      pool.push({ name: '咖啡杯数（噪音）', col: NOISE_COLS[1] });
    }
    const steps = [];
    let active = [];
    steps.push({
      action: '初始状态：空模型（只有常数项）',
      active: [], model: null, candidates: [],
      detail: '准备从候选变量中挑选对“年工资 y”最显著（p 最小且 ≤ 0.05）的变量。',
    });

    for (let iter = 0; iter < pool.length * 2; iter++) {
      // Forward check: test each excluded variable
      const cands = [];
      for (let i = 0; i < pool.length; i++) {
        if (active.includes(i)) continue;
        const trial = [...active, i];
        const X = y.map((_, row) => trial.map(j => pool[j].col[row]));
        const m = St.ols(X, y);
        const idx = trial.length; // 1-based in m.p
        cands.push({ i, name: pool[i].name, t: m.t[idx], p: m.p[idx], adjR2: m.adjR2 });
      }
      cands.sort((a, b) => a.p - b.p);
      if (!cands.length || cands[0].p > Pin) {
        const curModel = active.length ? St.ols(y.map((_, row) => active.map(j => pool[j].col[row])), y) : null;
        steps.push({
          action: '停止筛选：无候选变量满足 p ≤ 0.05',
          active: active.slice(), model: curModel, candidates: cands,
          detail: cands.length
            ? `模型外最小 p 值为「${cands[0].name}」（p = ${fmtP(cands[0].p)} &gt; 0.05），无法进入。最终保留 ${active.map(j => pool[j].name).join('、')}。`
            : '所有候选变量均已进入模型。',
        });
        break;
      }
      const enter = cands[0];
      active.push(enter.i);
      const mIn = St.ols(y.map((_, row) => active.map(j => pool[j].col[row])), y);
      steps.push({
        action: `Model ${steps.length}：拉入「${enter.name}」（p = ${fmtP(enter.p)} ≤ 0.05）`,
        active: active.slice(), model: mIn, candidates: cands, entered: enter.i,
        detail: `候选变量中「${enter.name}」的进入 p 值最小（${fmtP(enter.p)}），加入模型！调整 R² 升至 <b>${fmt(mIn.adjR2, 3)}</b>。`,
      });

      // Backward check: remove worst if p >= Pout
      let worstIdx = -1, worstP = -1;
      active.forEach((vi, pos) => {
        if (mIn.p[pos + 1] >= Pout && mIn.p[pos + 1] > worstP) {
          worstP = mIn.p[pos + 1]; worstIdx = pos;
        }
      });
      if (worstIdx >= 0) {
        const rem = active.splice(worstIdx, 1)[0];
        const mOut = active.length ? St.ols(y.map((_, row) => active.map(j => pool[j].col[row])), y) : null;
        steps.push({
          action: `剔除「${pool[rem].name}」（p = ${fmtP(worstP)} ≥ 0.10）`,
          active: active.slice(), model: mOut, candidates: [],
          detail: `引入新变量后，「${pool[rem].name}」不再显著，按规则剔除。`,
        });
      }
    }
    return { pool, steps };
  }

  let state = runStepwise(false);
  let stepIdx = 0, timer = null;
  const P = Plot($('#s4Chart'), { w: 310, h: 250, x: [0, 3], y: [0, 1], xticks: [0, 1, 2, 3], xlabel: '逐步迭代步骤', ylabel: '调整 R²', m: { l: 48, r: 16, t: 18, b: 40 } });

  const stopPlay = () => { if (timer) { clearInterval(timer); timer = null; $('#s4Play').textContent = '自动播放 ⏩'; } };

  const render = () => {
    const st = state.steps[stepIdx];
    const maxS = state.steps.length - 1;
    $('#s4Prev').disabled = stepIdx === 0;
    $('#s4Next').disabled = stepIdx === maxS;

    // Progress chart of Adjusted R²
    P.setDomain([0, Math.max(2, maxS)], [0, 1]);
    P.drawAxes(); P.clear();
    const pts = [];
    for (let k = 0; k <= stepIdx; k++) {
      const m = state.steps[k].model;
      const val = m ? Math.max(0, m.adjR2) : 0;
      pts.push([k, val]);
    }
    if (pts.length > 1) P.line(pts, { stroke: 'var(--accent)', 'stroke-width': 2.5 });
    pts.forEach(([k, v], i) => {
      P.dot(k, v, { r: i === stepIdx ? 6.5 : 4.5, fill: i === stepIdx ? 'var(--true)' : 'var(--accent)', stroke: '#fff', 'stroke-width': 1.5 });
      P.text(k, v + 0.05, fmt(v, 3), { 'text-anchor': 'middle', 'font-size': 11, fill: 'var(--ink)' });
    });

    $('#s4Log').innerHTML = `<div class="msg ${stepIdx === maxS ? 'ok' : 'info'}">
      <b>步骤 ${stepIdx}/${maxS} · ${st.action}</b><br>${st.detail}</div>`;

    let html = '';
    if (st.model) {
      const m = st.model;
      html += `<table class="spss-out"><caption>当前模型内变量（R² = ${fmt(m.r2, 3)}，调整 R² = ${fmt(m.adjR2, 3)}，F = ${fmt(m.F, 2)}）</caption>
        <tr><th>变量</th><th>B</th><th>Beta</th><th>t</th><th>Sig.</th></tr>
        <tr><td class="l">(Constant)</td><td>${fmt(m.b[0], 3)}</td><td></td><td>${fmt(m.t[0], 2)}</td><td>${fmtP(m.p[0])}</td></tr>
        ${st.active.map((vi, j) => `<tr><td class="l">${state.pool[vi].name}</td><td>${fmt(m.b[j + 1], 3)}</td><td>${fmt(m.beta[j + 1], 3)}</td><td>${fmt(m.t[j + 1], 2)}</td><td class="sig">${fmtP(m.p[j + 1])}</td></tr>`).join('')}
      </table>`;
    }
    if (st.candidates.length) {
      html += `<table class="spss-out"><caption>本步候选变量检验（Excluded Variables）</caption>
        <tr><th>候选变量</th><th>若加入的 t</th><th>若加入的 Sig.</th><th>判定</th></tr>
        ${st.candidates.map(c => `<tr><td class="l">${c.name}</td><td>${fmt(c.t, 3)}</td><td class="${c.p <= Pin ? 'sig' : 'nsig'}">${fmtP(c.p)}</td>
          <td class="l">${c.i === st.entered ? '<b class="hl-ok">✓ 选入</b>' : c.p <= Pin ? '次优候补' : 'p > 0.05 淘汰'}</td></tr>`).join('')}
      </table>`;
    }
    $('#s4Table').innerHTML = html;
  };

  $('#s4Next').addEventListener('click', () => { stopPlay(); if (stepIdx < state.steps.length - 1) { stepIdx++; render(); } });
  $('#s4Prev').addEventListener('click', () => { stopPlay(); if (stepIdx > 0) { stepIdx--; render(); } });
  $('#s4Reset').addEventListener('click', () => { stopPlay(); stepIdx = 0; render(); });
  $('#s4Play').addEventListener('click', () => {
    if (timer) { stopPlay(); return; }
    if (stepIdx >= state.steps.length - 1) stepIdx = 0;
    $('#s4Play').textContent = '暂停 ⏸';
    render();
    timer = setInterval(() => {
      if (stepIdx < state.steps.length - 1) { stepIdx++; render(); }
      else stopPlay();
    }, 1500);
  });
  $('#s4WithNoise').addEventListener('change', e => {
    stopPlay();
    state = runStepwise(e.target.checked);
    stepIdx = 0; render();
  });
  render();
})();

/* ================= §5 Dummy variables & Reference Group (Ex 6.9) ================= */
(() => {
  const REGIONS = { N: '东北和中北部', S: '南部', W: '西部' };
  const COLORS = { N: PALETTE[0], S: PALETTE[1], W: PALETTE[2] };
  let ref = 'W'; // default matches textbook Ex 6.9 (West is reference)
  const P = Plot($('#s5Plot'), { w: 370, h: 270, x: [2000, 8800], y: [15000, 44000], xlabel: '地方公共教育支出 x（美元）', ylabel: '教师平均工资 y（美元）', m: { l: 58, r: 12, t: 14, b: 42 } });

  const render = () => {
    const others = ['N', 'S', 'W'].filter(k => k !== ref);
    const d1Key = others[0], d2Key = others[1];
    const X = EX69.map(r => [r[2] === d1Key ? 1 : 0, r[2] === d2Key ? 1 : 0, r[1]]);
    const y = EX69.map(r => r[0]);
    const m = St.ols(X, y);

    // Coding table
    $('#s5Code').innerHTML = `
      <table class="dt" style="width:100%"><caption>0/1 哑变量编码表（参照组：${REGIONS[ref]}）</caption>
        <tr><th class="l">原始地区类别</th><th>D₁ (${REGIONS[d1Key]})</th><th>D₂ (${REGIONS[d2Key]})</th></tr>
        <tr><td class="l"><b style="color:${COLORS[d1Key]}">● ${REGIONS[d1Key]}</b></td><td class="key">1</td><td>0</td></tr>
        <tr><td class="l"><b style="color:${COLORS[d2Key]}">● ${REGIONS[d2Key]}</b></td><td>0</td><td class="key">1</td></tr>
        <tr><td class="l"><b style="color:${COLORS[ref]}">● ${REGIONS[ref]}（参照组）</b></td><td>0</td><td>0</td></tr>
      </table>`;

    // Plot 3 parallel lines
    P.clear();
    const lines = [
      { k: ref, offset: 0 },
      { k: d1Key, offset: m.b[1] },
      { k: d2Key, offset: m.b[2] },
    ];
    EX69.forEach(([sal, exp, reg]) => P.dot(exp, sal, { r: 4, fill: COLORS[reg], 'fill-opacity': .65 }));
    lines.forEach(({ k, offset }) => {
      const y0 = m.b[0] + offset + m.b[3] * 2200, y1 = m.b[0] + offset + m.b[3] * 8500;
      P.seg(2200, y0, 8500, y1, { stroke: COLORS[k], 'stroke-width': k === ref ? 3 : 2.2, 'stroke-dasharray': k === ref ? '' : '6 3' });
    });

    // SPSS Coefficients table
    $('#s5Table').innerHTML = `
      <table class="spss-out"><caption>教材例 6.9 · Coefficients（R² = ${fmt(m.r2, 3)}，调整 R² = ${fmt(m.adjR2, 3)}，F = ${fmt(m.F, 3)}）</caption>
        <tr><th>变量</th><th>B</th><th>Std. Error</th><th>Beta</th><th>t</th><th>Sig.</th></tr>
        <tr><td class="l">(Constant)</td>
          <td class="key" data-exp="<b>参照组（${REGIONS[ref]}）的截距！</b>当 D₁=0, D₂=0 时方程退化为 ${REGIONS[ref]} 的直线。">${fmt(m.b[0], 3)}</td>
          <td>${fmt(m.se[0], 3)}</td><td></td><td>${fmt(m.t[0], 3)}</td><td>${fmtP(m.p[0])}</td>
        </tr>
        <tr><td class="l">D₁：${REGIONS[d1Key]}</td>
          <td class="key" data-exp="控制公共支出相同时，<b>${REGIONS[d1Key]}</b> 教师平均工资比参照组（${REGIONS[ref]}）${m.b[1] >= 0 ? '高' : '低'} <b>${fmt(Math.abs(m.b[1]), 2)}</b> 美元。">${fmt(m.b[1], 3)}</td>
          <td>${fmt(m.se[1], 3)}</td><td>${fmt(m.beta[1], 3)}</td><td>${fmt(m.t[1], 3)}</td>
          <td class="${m.p[1] < 0.05 ? 'sig' : 'nsig'}">${fmtP(m.p[1])}</td>
        </tr>
        <tr><td class="l">D₂：${REGIONS[d2Key]}</td>
          <td class="key" data-exp="控制公共支出相同时，<b>${REGIONS[d2Key]}</b> 教师平均工资比参照组（${REGIONS[ref]}）${m.b[2] >= 0 ? '高' : '低'} <b>${fmt(Math.abs(m.b[2]), 2)}</b> 美元。">${fmt(m.b[2], 3)}</td>
          <td>${fmt(m.se[2], 3)}</td><td>${fmt(m.beta[2], 3)}</td><td>${fmt(m.t[2], 3)}</td>
          <td class="${m.p[2] < 0.05 ? 'sig' : 'nsig'}">${fmtP(m.p[2])}</td>
        </tr>
        <tr><td class="l">公共支出 x</td>
          <td data-exp="<b>看！不管怎么换参照组，公共支出的斜率 B = ${fmt(m.b[3], 3)} 纹丝不动！</b>每增加 1 美元公共支出，教师工资平均上涨 3.289 美元。">${fmt(m.b[3], 3)}</td>
          <td>${fmt(m.se[3], 3)}</td><td>${fmt(m.beta[3], 3)}</td><td>${fmt(m.t[3], 3)}</td>
          <td class="sig">${fmtP(m.p[3])}</td>
        </tr>
      </table>`;
    bindExplain($('#s5Table'), $('#s5Exp'));
    $('#s5Exp').className = 'msg info';
    $('#s5Exp').innerHTML = '点击上方黄色格子查看参照组解读。';

    $('#s5Out').className = 'msg ok';
    $('#s5Out').innerHTML = `发现了吗？切换参照组只改变“和谁比”（截距与哑变量 B 值平移），<b>R²（0.722）、F（40.745）、支出斜率（3.289）和三条平行线本身完全不变！</b>`;
  };

  [['#s5RefW', 'W'], ['#s5RefS', 'S'], ['#s5RefN', 'N']].forEach(([sel, k]) => {
    $(sel).addEventListener('click', () => {
      ['#s5RefW', '#s5RefS', '#s5RefN'].forEach(s => $(s).classList.remove('sel'));
      $(sel).classList.add('sel');
      ref = k; render();
    });
  });
  render();
})();

/* ================= §6 Day 10 Friday Checklist ================= */
(() => {
  const tasks = [
    { t: '1. 单/双因子方差分析（复习 Day 6–7）', path: 'Analyze › Compare Means › One-Way ANOVA（或 General Linear Model › Univariate）', check: '看组间 F 检验 Sig. 是否 < 0.05；若是双因子，看交互项 Sig. 与折线图是否交叉。' },
    { t: '2. 相关分析（复习 Day 8）', path: 'Analyze › Correlate › Bivariate', check: '勾选 Pearson，先看自变量与因变量的相关方向，顺便检查自变量之间有没有过高相关（|r| > 0.8）。' },
    { t: '3. 一元线性回归（复习 Day 8）', path: 'Analyze › Regression › Linear（选 1 个核心自变量）', check: '记录 R²、ANOVA 的 F 与 Sig.、Coefficients 的截距与斜率 B，写出 1 句预测方程。' },
    { t: '4. 多元线性回归 · Enter 法（Day 9）', path: 'Analyze › Regression › Linear（放入 3–4 个自变量，Method: Enter）', check: '依次读：① 调整 R²；② 整体 F 的 Sig.；③ 每个自变量的 B、Beta 和 Sig.，写 2–3 句结论。' },
    { t: '5. 逐步回归 · Stepwise 法（Day 9）', path: 'Analyze › Regression › Linear（Method 改为 Stepwise）', check: '对比 Enter 与 Stepwise 留下的变量清单，看调整 R² 是升了还是降了。' },
    { t: '6. 分类变量转 0/1 哑变量并入模（Day 9）', path: 'Transform › Recode into Different Variables（为 k 类建 k−1 个 0/1 列）→ 放入 Linear Regression', check: '确认没放进模型的那一类是参照组，用“比参照组高/低多少”解释哑变量的 B 值。' },
  ];
  const box = $('#s6Checklist');
  const cbs = [];
  tasks.forEach(tk => {
    const row = hel('div', { style: 'padding:10px 12px;margin:8px 0;border:1px solid var(--line);border-radius:12px;background:#fffefb' }, '', box);
    const lab = hel('label', { style: 'display:flex;gap:10px;align-items:flex-start;cursor:pointer' }, '', row);
    const cb = hel('input', { type: 'checkbox', style: 'margin-top:5px;transform:scale(1.2)' }, null, lab);
    hel('div', {}, `<b>${tk.t}</b><br><span class="muted" style="font-size:13px">路径：<code>${tk.path}</code><br>盯住指标：${tk.check}</span>`, lab);
    cb.addEventListener('change', upd);
    cbs.push(cb);
  });
  function upd() {
    const done = cbs.filter(c => c.checked).length;
    const st = $('#s6Status');
    st.className = 'msg ' + (done === tasks.length ? 'ok' : 'info');
    st.innerHTML = done === tasks.length
      ? '🎉 <b>Day 10 周五上机 6 项实操全部打卡完成！</b>记得把你写的回归结论发给 AI 做一次规范性核对。'
      : `上机打卡进度：<b>${done} / ${tasks.length}</b> 项（每在 SPSS 里跑通并写完结论就勾掉一项）。`;
  }
  upd();
})();

/* ================= Exercises ================= */
(() => {
  const ok = { f: false, sigs: false, beta: false };
  const gen = () => {
    const rng = RNG(Math.floor(Math.random() * 1e9));
    const n = 30;
    const x1 = Array.from({ length: n }, () => rng.uniform(10, 50));
    const x2 = Array.from({ length: n }, () => rng.uniform(1, 10));
    const x3 = Array.from({ length: n }, () => rng.uniform(100, 500));
    const w = rng.shuffle([2.2, 0.02, -0.18]);
    const X = x1.map((_, i) => [x1[i], x2[i], x3[i]]);
    const y = X.map(([a, b, c]) => 50 + w[0] * a + w[1] * b * 8 + w[2] * c + rng.normal(0, 14));
    const r = St.ols(X, y);
    const vnames = ['广告投入 X₁', '促销天数 X₂', '竞品价格 X₃'];

    $('#e1Tables').innerHTML = `
      <table class="spss-out"><caption>Model Summary & ANOVA（n = ${n}）</caption>
        <tr><th>R</th><th>R Square</th><th>Adjusted R Square</th><th>F</th><th>ANOVA Sig.</th></tr>
        <tr><td>${fmt(r.r, 3)}</td><td>${fmt(r.r2, 3)}</td><td>${fmt(r.adjR2, 3)}</td><td>${fmt(r.F, 2)}</td><td>${fmtP(r.pF)}</td></tr>
      </table>
      <table class="spss-out"><caption>Coefficients</caption>
        <tr><th>变量</th><th>B</th><th>Std. Error</th><th>Beta</th><th>t</th><th>Sig.</th></tr>
        <tr><td class="l">(Constant)</td><td>${fmt(r.b[0], 3)}</td><td>${fmt(r.se[0], 3)}</td><td></td><td>${fmt(r.t[0], 2)}</td><td>${fmtP(r.p[0])}</td></tr>
        ${vnames.map((nm, j) => `<tr><td class="l">${nm}</td><td>${fmt(r.b[j + 1], 3)}</td><td>${fmt(r.se[j + 1], 3)}</td><td>${fmt(r.beta[j + 1], 3)}</td><td>${fmt(r.t[j + 1], 2)}</td><td>${fmtP(r.p[j + 1])}</td></tr>`).join('')}
      </table>`;

    ok.f = ok.sigs = ok.beta = false;
    const q = $('#e1Q'); q.innerHTML = '';
    const ask = (text, opts, right, key, hint) => {
      const box = hel('div', { style: 'margin:8px 0' }, `<p style="margin:4px 0"><b>${text}</b></p>`, q);
      const bar = hel('div', { class: 'toolbar' }, '', box), msg = hel('div', { class: 'msg' }, '', box);
      opts.forEach((o, i) => hel('button', {
        class: 'btn small', onclick: e => {
          $$('button', bar).forEach(b => b.classList.remove('choice', 'right', 'wrongc'));
          if (i === right) {
            e.currentTarget.classList.add('choice', 'right'); msg.className = 'msg ok'; msg.textContent = '✓ 对！';
            ok[key] = true; if (ok.f && ok.sigs && ok.beta) Progress.mark('L7E1');
          } else {
            e.currentTarget.classList.add('choice', 'wrongc'); msg.className = 'msg bad'; msg.textContent = '✗ ' + hint;
          }
        },
      }, o, bar));
    };

    const sigCount = [1, 2, 3].filter(j => r.p[j] < 0.05).length;
    const absBetas = [1, 2, 3].map(j => Math.abs(r.beta[j]));
    const maxBetaIdx = absBetas.indexOf(Math.max(...absBetas));

    ask('① 整体回归方程在 α = 0.05 下是否显著？', ['显著（ANOVA Sig. < 0.05）', '不显著（ANOVA Sig. ≥ 0.05）'], r.pF < 0.05 ? 0 : 1, 'f', '看上方表中的 ANOVA Sig. 是否小于 0.05。');
    ask('② 在 α = 0.05 下，有几个自变量的偏回归系数显著？', ['0 个', '1 个', '2 个', '3 个'], sigCount, 'sigs', '逐行数 Coefficients 表中三个自变量（不含 Constant）的 Sig. < 0.05 的个数。');
    ask('③ 消除单位后，哪个自变量对因变量的相对影响力最大？', vnames, maxBetaIdx, 'beta', '比较三个自变量标准化系数 Beta 的绝对值 |Beta|，而不是 B！');
  };
  $('#e1New').addEventListener('click', gen);
  gen();
})();

Quiz.mcq($('#e2Box'), {
  q: '比较两个自变量个数不同的多元回归模型时，为什么通常看“调整 R²（Adjusted R²）”而不是“R²”？',
  options: [
    '因为调整 R² 永远比 R² 大，写进报告更好看',
    '因为只要往模型里塞新变量（哪怕是纯随机噪音），R² 永远不会下降；而调整 R² 会对多余的自变量扣分惩罚',
    '因为 R² 只能用于一元回归，多元回归里算不出来',
    '因为调整 R² 可以直接代替 F 检验的 p 值',
  ],
  answer: 1,
  explain: '每增加一个自变量，残差平方和只会减少或不变，导致 R² 虚高；调整 R² 除以自由度 (n−k−1)，若新变量贡献太小，调整 R² 反而会下降。',
  prog: 'L7E2',
});

Quiz.mcqList($('#e3Box'), [
  {
    q: '一个分类自变量“城市等级”共有 4 类（一线、二线、三线、四线），放进线性回归时需要设置几个 0/1 哑变量？',
    options: ['1 个', '3 个', '4 个', '5 个'],
    answer: 1,
    explain: 'k 类变量只需 k − 1 = 3 个 0/1 哑变量，剩下 1 类自动作为参照组。',
  },
  {
    q: '在教材例 6.9 中，以西部为参照组得到 ŷ = 13266.72 − 1677.79·D₁ − 1143.76·D₂ + 3.289·x（D₁=1 为东北和中北部，D₂=1 为南部）。控制公共支出相同，东北和中北部教师平均工资比西部：',
    options: ['平均高 1677.79 美元', '平均低 1677.79 美元', '平均低 1143.76 美元', '无法比较'],
    answer: 1,
    explain: 'D₁ 的系数 B = −1677.79 表示在公共支出相同时，东北和中北部比参照组（西部）平均低 1677.79 美元。',
  },
], 'L7E3');

Quiz.tf($('#e4Box'), [
  { s: '多元回归的 ANOVA 整体 F 检验显著（p < 0.05），说明模型里每一个自变量都一定显著。', a: false, why: '整体 F 显著只说明“至少有一个自变量显著”，仍需在 Coefficients 表中逐个看每个变量的 t 检验 Sig.。' },
  { s: '把所有 3 个地区的 0/1 哑变量同时放进带常数项的回归方程，会引发完全多重共线性（哑变量陷阱）。', a: true, why: '因为 D₁ + D₂ + D₃ 恒等于 1，与常数项完全线性相关。' },
  { s: '在多元回归中，非标准化系数 B 绝对值越大的自变量，对因变量的相对影响力就一定越大。', a: false, why: 'B 受计量单位影响（万元改成元就缩小一万倍），比较相对影响力要看标准化系数 |Beta|。' },
  { s: '逐步回归（Stepwise）每拉进一个新变量后，还会回头检查原有变量是否变得不显著，不显著（默认 p ≥ 0.10）就会被剔除。', a: true, why: '这就是逐步回归区别于单纯前进法的地方：“有进有出”。' },
  { s: '多元回归中，切换分类变量的参照组会改变模型整体的 R² 和其他连续自变量的斜率。', a: false, why: '切换参照组只是改变比较基准，整体 R²、F 值、连续自变量斜率和每个样本的预测值完全不变。' },
], 'L7E4');

Quiz.fill($('#e5Box'), {
  answer: 142.83, tol: 0.25, placeholder: '例如 142.83',
  hint: '代入 −5.048 + 1.007 × 540 − 1.070 × 370 计算即可。',
  explain: '用三位小数方程手算得 −5.048 + 543.78 − 395.90 = 142.83 万元（SPSS 用未舍入的精确系数算得 142.98 万元，两者均正确）。',
  prog: 'L7E5',
});

Quiz.sort($('#e6Box'), {
  zones: [
    { id: 'anova', label: '方差分析 ANOVA', cls: 'a' },
    { id: 'corr', label: '相关分析', cls: 'c' },
    { id: 'reg', label: '一元/多元回归（Enter）', cls: 'd' },
    { id: 'adv', label: '逐步回归 / 哑变量回归', cls: 'b' },
  ],
  items: [
    { text: '比较东、中、西部三个地区居民平均年消费有无差异', zone: 'anova' },
    { text: '检验教学方法与性别对成绩是否有交互作用', zone: 'anova' },
    { text: '衡量学生数学成绩与物理成绩的线性关联强弱（不分自/因变量）', zone: 'corr' },
    { text: '控制年龄不变，看身高与肺活量的偏相关程度', zone: 'corr' },
    { text: '用销售额和流通费用共同建立利润预测方程', zone: 'reg' },
    { text: '用人均可支配收入预测人均消费支出并看斜率', zone: 'reg' },
    { text: '从 12 个候选经济指标中自动筛选出最精简的预测子集', zone: 'adv' },
    { text: '用工作年限 + 学历（本科/硕士/博士）预测员工年薪', zone: 'adv' },
  ],
  prog: 'L7E6',
});
