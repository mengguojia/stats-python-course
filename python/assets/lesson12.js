// Python Lesson 12 · statsmodels：回归与统计报告

/* ================= 教材真实例题数据 ================= */
// 1. 教材例 6.7 / 例 6.14：24 位数学家 [x1 研究成果, x2 工作时间, x3 资助额, y 年工资]
const MATH = [
  [3.5, 9, 4, 33.2], [5.3, 20, 6, 40.3], [5.1, 18, 5.9, 38.7], [5.8, 33, 6.4, 46.8],
  [4.2, 31, 5, 41.4], [6, 13, 6.7, 37.5], [6.8, 25, 7.5, 39], [5.5, 30, 6, 40.7],
  [3.1, 5, 3.5, 30.1], [7.2, 47, 8, 52.9], [4.5, 25, 5, 38.2], [4.9, 11, 5.8, 31.8],
  [8, 23, 8.3, 43.3], [6.5, 35, 7, 44.1], [6.6, 39, 7.4, 42.8], [3.7, 21, 4.3, 33.6],
  [6.2, 7, 7, 34.2], [7, 40, 7.6, 48], [4, 35, 4.9, 38], [4.5, 23, 5, 35.9],
  [5.9, 33, 6.4, 40.4], [5.6, 27, 6.1, 36.8], [4.8, 34, 5.5, 45.2], [3.9, 15, 4.4, 35.1],
];
// 2. 教材例 6.8（表 6.21）：27 户家庭储蓄 [y 储蓄增加额/元, x1 家庭总收入/万元, x2 学历(1=高学历,0=中低学历)]
const SAV = [
  [235, 2.3, 0], [346, 3.2, 1], [365, 2.8, 0], [468, 3.5, 1], [658, 2.6, 0], [867, 3.2, 1],
  [1085, 2.6, 0], [1236, 3.4, 1], [1238, 2.2, 0], [1345, 2.8, 1], [2365, 2.3, 0], [2365, 3.7, 1],
  [3256, 4.0, 1], [3256, 2.9, 0], [3256, 3.8, 1], [3256, 4.6, 1], [3567, 4.2, 1], [3658, 3.7, 1],
  [4588, 3.5, 0], [6436, 4.8, 1], [9047, 5.0, 1], [7985, 4.2, 0], [8950, 3.9, 0], [9865, 4.8, 0],
  [9866, 4.6, 0], [10235, 4.8, 0], [10140, 4.2, 0],
];
// 3. 教材例 13.3（表 13.9）：28 名工薪族通勤方式 [age 年龄x1, income 月收入x2, male 性别x3(1男0女), bus 乘公交y]
const BUS = [
  [18, 850, 0, 0], [21, 1200, 0, 0], [23, 850, 0, 1], [23, 950, 0, 1], [28, 1200, 0, 1],
  [31, 850, 0, 0], [36, 1500, 0, 1], [42, 1000, 0, 1], [46, 950, 0, 1], [48, 1200, 0, 0],
  [55, 1800, 0, 1], [56, 2100, 0, 1], [58, 1800, 0, 1], [18, 850, 1, 0], [20, 1000, 1, 0],
  [25, 1200, 1, 0], [27, 1300, 1, 0], [28, 1500, 1, 0], [30, 950, 1, 1], [32, 1000, 1, 0],
  [33, 1800, 1, 0], [33, 1000, 1, 0], [38, 1200, 1, 0], [41, 1500, 1, 0], [45, 1800, 1, 1],
  [48, 1000, 1, 0], [52, 1500, 1, 1], [56, 1800, 1, 1],
];
// 4. 周五实操模拟 CSV：campus_reg.csv（60 行，含 4 个缺失值）
function makeCampusRegCSV() {
  const R = RNG(20261214);
  const lines = ['性别,月消费,学习时长,成绩'];
  for (let i = 0; i < 60; i++) {
    const sex = R.next() < 0.5 ? '男' : '女';
    const spend = Math.round(R.normal(1550 + (sex === '女' ? 80 : 0), 300) / 10) * 10;
    const study = +Math.max(5, R.normal(18 + (sex === '女' ? 1.8 : 0), 4.5)).toFixed(1);
    const score = +(Math.min(99, Math.max(45, 52 + 1.35 * study + 0.002 * spend + (sex === '女' ? 2.5 : 0) + R.normal(0, 4.5)))).toFixed(1);
    lines.push([sex, i === 4 || i === 31 ? '' : spend, i === 15 ? '' : study, i === 44 ? '' : score].join(','));
  }
  return lines.join('\n') + '\n';
}

Py.addFile('mathematicians.csv', 'x1,x2,x3,y\n' + MATH.map(r => r.join(',')).join('\n') + '\n');
Py.addFile('savings.csv', 'y,x1,x2,edu\n' + SAV.map(([y, x1, x2]) => `${y},${x1},${x2},${x2 === 1 ? '高学历' : '中低学历'}`).join('\n') + '\n');
Py.addFile('commute.csv', 'age,income,male,bus\n' + BUS.map(r => r.join(',')).join('\n') + '\n');
Py.addFile('campus_reg.csv', makeCampusRegCSV());

const codeHTML = s => pyHighlight(s).replace(/\n$/, '');

/* ================= §1 公式写法互动 ================= */
(() => {
  const names = ['x1', 'x2', 'x3'];
  const cnNames = ['x1（研究成果）', 'x2（工作时间）', 'x3（资助额）'];
  const y = MATH.map(r => r[3]);
  const cbs = $$('#fChecks input');
  const upd = () => {
    const idxs = cbs.filter(c => c.checked).map(c => +c.value);
    if (!idxs.length) {
      $('#olsCode').innerHTML = codeHTML('# 请至少勾选一个自变量');
      $('#olsOut').innerHTML = '';
      $('#olsMsg').className = 'msg warn';
      $('#olsMsg').textContent = '请至少勾选 1 个自变量。';
      return;
    }
    const formula = `y ~ ${idxs.map(i => names[i]).join(' + ')}`;
    $('#olsCode').innerHTML = codeHTML(`model = smf.ols("${formula}", data=df).fit()`);
    const X = MATH.map(r => idxs.map(i => r[i]));
    const r = St.ols(X, y);
    const rows = [
      ['Intercept（常数项）', fmt(r.b[0], 3), fmt(r.se[0], 3), fmt(r.t[0], 3), fmtP(r.p[0])],
      ...idxs.map((idx, j) => [cnNames[idx], fmt(r.b[j + 1], 3), fmt(r.se[j + 1], 3), fmt(r.t[j + 1], 3), fmtP(r.p[j + 1])]),
    ];
    $('#olsOut').innerHTML = table(null, {
      cls: 'spss-out',
      caption: `R² = ${fmt(r.r2, 3)}　|　Adj. R² = ${fmt(r.adjR2, 3)}　|　F = ${fmt(r.F, 3)}（p ${fmtP(r.pF)}）`,
      head: ['变量', 'coef (B)', 'std err', 't', 'P>|t| (Sig.)'],
      rows,
    });
    const eq = `ŷ = ${fmt(r.b[0], 3)}` + idxs.map((idx, j) => ` ${r.b[j + 1] >= 0 ? '+' : '−'} ${fmt(Math.abs(r.b[j + 1]), 3)}·${names[idx]}`).join('');
    const msg = $('#olsMsg');
    if (idxs.includes(0) && idxs.includes(2)) {
      msg.className = 'msg warn';
      msg.innerHTML = `回归方程：<code>${eq}</code>。<br>⚠ 注意看 <b>x1 和 x3 的 P&gt;|t| 都突然变大了</b>！这是因为 x1（研究成果）和 x3（资助额）高度共线，§4 我们用 VIF 把它揪出来。`;
    } else {
      msg.className = 'msg info';
      msg.innerHTML = `回归方程：<code>${eq}</code>。Adj. R² = <b>${fmt(r.adjR2, 3)}</b>，模型解释了年工资变异的 <b>${(r.adjR2 * 100).toFixed(1)}%</b>。`;
    }
  };
  cbs.forEach(c => c.addEventListener('change', upd));
  upd();
})();
PyRunner($('#r1'), {
  title: 'ols_basic.py  ·  第 1 格（共享变量）',
  group: 'L12',
  code: `
import pandas as pd
import statsmodels.formula.api as smf

# 教材例 6.7：24 位数学家年工资（x1=研究成果, x2=工作时间, x3=资助额, y=年工资）
df = pd.read_csv("mathematicians.csv")
model = smf.ols("y ~ x1 + x2", data=df).fit()
print(model.summary())
`,
});

/* ================= §2 summary() 逐项对照 SPSS 三张表 ================= */
(() => {
  const X = MATH.map(r => [r[0], r[1]]), y = MATH.map(r => r[3]);
  const r = St.ols(X, y);
  const exp = {
    r2: `<b>R-squared = ${fmt(r.r2, 3)}</b> ↔ SPSS 模型汇总的 <b>R Square</b>：模型能解释因变量总变异的 ${(r.r2 * 100).toFixed(1)}%。但只要往模型里塞新变量，R² 就会变大，所以多元回归更看重下面的 <b>Adj. R-squared</b>。`,
    adjr2: `<b>Adj. R-squared = ${fmt(r.adjR2, 3)}</b> ↔ SPSS 的 <b>Adjusted R Square</b>（调整判定系数）：扣除自变量个数惩罚后的解释力，写多元回归报告时<b>优先报这个数</b>！`,
    fstat: `<b>F-statistic = ${fmt(r.F, 2)}</b> 与 <b>Prob (F-statistic) = ${fmtP(r.pF)}</b> ↔ SPSS ANOVA 表的 <b>F</b> 和 <b>Sig.</b>：检验“整条回归方程有没有用”。p &lt; 0.05 说明至少有一个自变量真有用。`,
    coef: `<b>coef</b> ↔ SPSS 系数表的 <b>B（未标准化系数）</b>：控制其他变量不变，<code>x1</code> 每增 1 单位，年工资平均增 <b>${fmt(r.b[1], 3)}</b>；<code>x2</code> 每增 1 单位，年工资平均增 <b>${fmt(r.b[2], 3)}</b>。正负号决定影响方向！`,
    se: `<b>std err</b> ↔ SPSS 系数表的 <b>Std. Error（标准误）</b>：衡量系数的“晃动幅度”。标准误越小，系数估计越稳；多重共线性会把标准误撑得很大。`,
    tval: `<b>t</b> ↔ SPSS 系数表的 <b>t 统计量</b>：等于 <code>coef / std err</code>（比如 <code>${fmt(r.b[2], 3)} / ${fmt(r.se[2], 3)} = ${fmt(r.t[2], 3)}</code>）。|t| 越大，越说明系数不是偶然碰巧非零。`,
    pval: `<b>P&gt;|t|</b> ↔ SPSS 系数表的 <b>Sig.</b>：<b>最核心的一列！</b>p &lt; 0.05 说明该自变量对 y 有统计显著影响。这里 x1（p = ${fmtP(r.p[1])}）和 x2（p = ${fmtP(r.p[2])}）都显著。`,
    dw: `<b>Durbin-Watson = ${fmt(r.dw, 3)}</b> ↔ SPSS 模型汇总的 <b>Durbin-Watson</b>：检验残差有没有自相关。对<b>时间序列</b>数据，DW 越接近 <b>2</b> 越放心（1.5–2.5）；本例是 24 位独立数学家的<b>截面数据</b>（无时间先后），因此不需要按时间解读 DW。`,
  };
  const h = (k, text) => `<span class="sm-hot" data-key="${k}">${text}</span>`;
  const pad = (s, w) => String(s).padStart(w, ' ');
  $('#smSummary').innerHTML = [
    '                     OLS Regression Results',
    '================================================================',
    `Dep. Variable:            y   ${h('r2', 'R-squared:            ' + fmt(r.r2, 3))}`,
    `Model:                  OLS   ${h('adjr2', 'Adj. R-squared:       ' + fmt(r.adjR2, 3))}`,
    `Method:       Least Squares   ${h('fstat', 'F-statistic:          ' + fmt(r.F, 2))}`,
    `No. Obs:                 ${r.n}   ${h('fstat', 'Prob (F-stat):     ' + r.pF.toExponential(2))}`,
    '================================================================',
    `             ${h('coef', 'coef')}  ${h('se', 'std err')}       ${h('tval', 't')}   ${h('pval', 'P>|t|')}    [0.025    0.975]`,
    '----------------------------------------------------------------',
    `Intercept  ${h('coef', pad(fmt(r.b[0], 3), 6))}   ${h('se', pad(fmt(r.se[0], 3), 6))}  ${h('tval', pad(fmt(r.t[0], 3), 6))}   ${h('pval', pad(r.p[0] < 0.001 ? '0.000' : fmt(r.p[0], 3), 5))}    ${fmt(r.ci[0][0], 2)}    ${fmt(r.ci[0][1], 2)}`,
    `x1         ${h('coef', pad(fmt(r.b[1], 3), 6))}   ${h('se', pad(fmt(r.se[1], 3), 6))}  ${h('tval', pad(fmt(r.t[1], 3), 6))}   ${h('pval', pad(fmt(r.p[1], 3), 5))}     ${fmt(r.ci[1][0], 2)}     ${fmt(r.ci[1][1], 2)}`,
    `x2         ${h('coef', pad(fmt(r.b[2], 3), 6))}   ${h('se', pad(fmt(r.se[2], 3), 6))}  ${h('tval', pad(fmt(r.t[2], 3), 6))}   ${h('pval', pad(r.p[2] < 0.001 ? '0.000' : fmt(r.p[2], 3), 5))}     ${fmt(r.ci[2][0], 2)}     ${fmt(r.ci[2][1], 2)}`,
    '================================================================',
    `Omnibus:              2.882   ${h('dw', 'Durbin-Watson:        ' + fmt(r.dw, 3))}`,
    '================================================================',
  ].join('\n');

  // Render matching 3 SPSS tables
  const td = (k, v) => `<td class="hot" data-key="${k}">${v}</td>`;
  $('#spssTables').innerHTML = `
    <table class="spss-out" style="margin-bottom:8px"><caption>① Model Summary（模型汇总）</caption>
      <thead><tr><th>R</th><th>R Square</th><th>Adj. R Square</th><th>Durbin-Watson</th></tr></thead>
      <tbody><tr><td>${fmt(r.r, 3)}</td>${td('r2', fmt(r.r2, 3))}${td('adjr2', fmt(r.adjR2, 3))}${td('dw', fmt(r.dw, 3))}</tr></tbody>
    </table>
    <table class="spss-out" style="margin-bottom:8px"><caption>② ANOVA（方差分析）</caption>
      <thead><tr><th class="l">Model</th><th>df</th><th>Mean Square</th><th>F</th><th>Sig.</th></tr></thead>
      <tbody>
        <tr><td class="l">Regression</td><td>${r.dfR}</td><td>${fmt(r.ssr / r.dfR, 3)}</td>${td('fstat', fmt(r.F, 3))}${td('fstat', fmtP(r.pF))}</tr>
        <tr><td class="l">Residual</td><td>${r.dfE}</td><td>${fmt(r.mse, 3)}</td><td></td><td></td></tr>
      </tbody>
    </table>
    <table class="spss-out"><caption>③ Coefficients（回归系数）</caption>
      <thead><tr><th class="l">变量</th><th>B</th><th>Std. Error</th><th>t</th><th>Sig.</th></tr></thead>
      <tbody>
        <tr><td class="l">(Constant)</td>${td('coef', fmt(r.b[0], 3))}${td('se', fmt(r.se[0], 3))}${td('tval', fmt(r.t[0], 3))}${td('pval', fmtP(r.p[0]))}</tr>
        <tr><td class="l">x1 研究成果</td>${td('coef', fmt(r.b[1], 3))}${td('se', fmt(r.se[1], 3))}${td('tval', fmt(r.t[1], 3))}${td('pval', fmtP(r.p[1]))}</tr>
        <tr><td class="l">x2 工作时间</td>${td('coef', fmt(r.b[2], 3))}${td('se', fmt(r.se[2], 3))}${td('tval', fmt(r.t[2], 3))}${td('pval', fmtP(r.p[2]))}</tr>
      </tbody>
    </table>`;

  const selectKey = key => {
    $$('#smSummary .sm-hot').forEach(el => el.classList.toggle('on', el.dataset.key === key));
    $$('#spssTables [data-key]').forEach(el => el.classList.toggle('twin', el.dataset.key === key));
    $('#sumMsg').innerHTML = exp[key];
  };
  $$('#smSummary .sm-hot, #spssTables [data-key]').forEach(e => e.addEventListener('click', () => selectKey(e.dataset.key)));
  selectKey('adjr2');
})();
PyRunner($('#r2'), {
  title: 'extract_metrics.py  ·  第 2 格',
  group: 'L12',
  code: `
# 不用肉眼抄数字：直接从 model 对象取属性！
print("R² =", round(model.rsquared, 3), "，调整 R² =", round(model.rsquared_adj, 3))
print("整体 F =", round(model.fvalue, 3), "，p =", f"{model.f_pvalue:.2e}")
print("\\n系数与 p 值：")
print(pd.DataFrame({"coef": model.params, "p值": model.pvalues}).round(4))

# 用建好的模型预测：研究成果=6.0、工作时间=25 的数学家年工资
new_x = pd.DataFrame({"x1": [6.0], "x2": [25]})
print("\\n预测年工资：", round(model.predict(new_x).iloc[0], 2))
`,
});

/* ================= §3 C() 分类变量（教材例 6.8） ================= */
(() => {
  const P = Plot($('#cPlot'), { w: 430, h: 270, x: [2.0, 5.2], y: [0, 11500], xlabel: '家庭总收入 x1（万元）', ylabel: '储蓄增加额 y（元）', m: { l: 58, b: 40 } });
  const upd = () => {
    const refLow = $('#refSel').value === 'low';
    const refStr = refLow ? '中低学历' : '高学历';
    const otherStr = refLow ? '高学历' : '中低学历';
    $('#cCode').innerHTML = codeHTML(`smf.ols("y ~ x1 + C(edu, Treatment(reference='${refStr}'))", data=df_sav).fit()`);
    const X = SAV.map(([, x1, x2]) => [x1, refLow ? x2 : 1 - x2]);
    const y = SAV.map(([yv]) => yv);
    const r = St.ols(X, y);
    P.clear();
    // Draw points
    SAV.forEach(([yv, x1, x2]) => {
      P.dot(x1, yv, { r: 4.5, fill: x2 === 1 ? '#e03131' : '#3b5bdb', 'fill-opacity': 0.85 });
    });
    // Two parallel lines
    const linePts = d => [[2.1, r.predict([2.1, d])], [5.1, r.predict([5.1, d])]];
    P.line(linePts(refLow ? 0 : 1), { stroke: '#3b5bdb', 'stroke-width': 2.5 });
    P.line(linePts(refLow ? 1 : 0), { stroke: '#e03131', 'stroke-width': 2.5 });
    P.text(2.2, 10600, '● 蓝：中低学历', { fill: '#3b5bdb', 'font-weight': 700 });
    P.text(2.2, 9500, '● 红：高学历', { fill: '#e03131', 'font-weight': 700 });

    $('#cTable').innerHTML = table(null, {
      cls: 'spss-out',
      caption: `R² = ${fmt(r.r2, 3)}　|　Adj. R² = ${fmt(r.adjR2, 3)}　|　F = ${fmt(r.F, 3)}`,
      head: ['项', 'coef (B)', 't', 'P>|t|'],
      rows: [
        [`Intercept（基准：${refStr}）`, fmt(r.b[0], 3), fmt(r.t[0], 3), fmtP(r.p[0])],
        ['x1（家庭总收入）', fmt(r.b[1], 3), fmt(r.t[1], 3), fmtP(r.p[1])],
        [`C(edu)[T.${otherStr}]`, fmt(r.b[2], 3), fmt(r.t[2], 3), fmtP(r.p[2])],
      ],
    });
    $('#cMsg').innerHTML = refLow
      ? `以<b>中低学历</b>为基准：同收入下，高学历家庭年储蓄平均比中低学历<b>少 ${fmt(Math.abs(r.b[2]), 1)} 元</b>（与教材表 6.24 的 −3701.558 完全一致）。`
      : `切换以<b>高学历</b>为基准：哑变量系数只是<b>正负号翻转</b>（变成 +${fmt(r.b[2], 1)}），而 <code>x1</code> 的斜率（3825.765）、R²（0.879）和两条平行线<b>纹丝不动</b>！`;
  };
  $('#refSel').addEventListener('change', upd);
  upd();
})();
PyRunner($('#r3'), {
  title: 'categorical_C.py',
  code: `
import pandas as pd
import statsmodels.formula.api as smf

# 教材例 6.8：27 户家庭储蓄增加额（y）、家庭总收入（x1）、文化程度（edu）
df_sav = pd.read_csv("savings.csv")
m_sav = smf.ols("y ~ x1 + C(edu, Treatment(reference='中低学历'))", data=df_sav).fit()
print(m_sav.summary().tables[1])
print(f"R² = {m_sav.rsquared:.3f}, Adj. R² = {m_sav.rsquared_adj:.3f}, F = {m_sav.fvalue:.3f}")
`,
});

/* ================= §4 VIF 共线性体检（教材例 6.7 / 例 6.14） ================= */
(() => {
  const y = MATH.map(r => r[3]);
  let mode = 'full';
  const upd = () => {
    const idxs = mode === 'full' ? [0, 1, 2] : [0, 1];
    const labels = ['x1 研究成果', 'x2 工作时间', 'x3 资助额'];
    const X = MATH.map(r => idxs.map(i => r[i]));
    const r = St.ols(X, y);
    const maxV = Math.max(15, ...r.vif);
    $('#vifBars').innerHTML = idxs.map((idx, j) => {
      const v = r.vif[j], bad = v >= 10;
      const pct = Math.min(100, (v / maxV) * 100);
      return `<div class="vif-bar">
        <span class="vif-name">${labels[idx]}</span>
        <div class="vif-track"><div class="vif-fill" style="width:${pct.toFixed(1)}%;background:${bad ? 'var(--false)' : 'var(--true)'}"></div></div>
        <span class="vif-val" style="color:${bad ? 'var(--false)' : 'var(--true)'}">${fmt(v, 2)} ${bad ? '🔴' : '🟢'}</span>
      </div>`;
    }).join('') + `<div class="muted" style="font-size:12px;margin-top:8px">警戒线：VIF &gt; 10（严重共线性）</div>`;

    $('#vifCoef').innerHTML = table(null, {
      cls: 'spss-out',
      caption: '回归系数与 p 值变化',
      head: ['变量', 'coef', 'std err', 'P>|t|', 'VIF'],
      rows: idxs.map((idx, j) => [
        labels[idx], fmt(r.b[j + 1], 3), fmt(r.se[j + 1], 3),
        `<span class="${r.p[j + 1] < 0.05 ? 'hl-ok' : 'hl-bad'}">${fmtP(r.p[j + 1])}</span>`,
        fmt(r.vif[j], 2),
      ]),
    });
    const m = $('#vifMsg');
    if (mode === 'full') {
      m.className = 'msg warn';
      m.innerHTML = `🔴 <b>严重共线性警报：</b>x1 和 x3 的 VIF 高达 <b>${fmt(r.vif[0], 1)} / ${fmt(r.vif[2], 1)}</b>！结果把 x1 的标准误撑大到了 ${fmt(r.se[1], 2)}，让本来很重要的研究成果看起来 <code>p = ${fmtP(r.p[1])}</code>（假装不显著）。`;
    } else {
      m.className = 'msg ok';
      m.innerHTML = `🟢 <b>剔除 x3 后恢复健康：</b>x1 和 x2 的 VIF 全部降到 <b>${fmt(r.vif[0], 2)}</b>（远小于 10），x1 的标准误大幅缩小，<code>p = ${fmtP(r.p[1])}</code> 立刻恢复显著！`;
    }
    $('#vifFull').classList.toggle('sel', mode === 'full');
    $('#vifDrop').classList.toggle('sel', mode === 'drop');
  };
  $('#vifFull').addEventListener('click', () => { mode = 'full'; upd(); });
  $('#vifDrop').addEventListener('click', () => { mode = 'drop'; upd(); });
  upd();
})();
PyRunner($('#r4'), {
  title: 'vif_check.py',
  code: `
import pandas as pd
import statsmodels.formula.api as smf
from statsmodels.stats.outliers_influence import variance_inflation_factor

df = pd.read_csv("mathematicians.csv")

# 1. 全模型：直接用 m_full.model.exog（已经自带第 0 列 Intercept！）
m_full = smf.ols("y ~ x1 + x2 + x3", data=df).fit()
X = m_full.model.exog
names = m_full.model.exog_names

print("=== 全模型 VIF（注意 x1 和 x3 爆表！） ===")
for i in range(1, X.shape[1]):       # 跳过第 0 列 Intercept
    print(f"  {names[i]:>4}: VIF = {variance_inflation_factor(X, i):.2f}")

# 2. 剔除高度共线的 x3 后再查一次 VIF
m_ok = smf.ols("y ~ x1 + x2", data=df).fit()
X2 = m_ok.model.exog
print("\\n=== 剔除 x3 后的 VIF ===")
for i in range(1, X2.shape[1]):
    print(f"  {m_ok.model.exog_names[i]:>4}: VIF = {variance_inflation_factor(X2, i):.2f}")
`,
});

/* ================= §5 smf.logit 与 Exp(B)（教材例 13.3） ================= */
(() => {
  const X = BUS.map(r => [r[0], r[2]]), y = BUS.map(r => r[3]);
  const res = St.logistic(X, y);
  const rows = [
    ['Intercept（常数项）', 0, '截距项，一般不单独解释，用于把 S 形曲线定位到正确位置。'],
    ['age（年龄 x₁）', 1, `<b>B = ${fmt(res.b[1], 3)} &gt; 0，p = ${fmtP(res.p[1])}（显著）</b>。<code>Exp(B) = ${fmt(res.expB[1], 3)} &gt; 1</code>：年龄每增加 1 岁，乘公交的优势变为原来的 ${fmt(res.expB[1], 3)} 倍。`],
    ['male（男性 x₃）', 2, `<b>B = ${fmt(res.b[2], 3)} &lt; 0，p = ${fmtP(res.p[2])}（显著）</b>。<code>Exp(B) = ${fmt(res.expB[2], 3)} &lt; 1</code>：同龄男性乘公交的优势只有女性的 ${(res.expB[2] * 100).toFixed(1)}%（男性更倾向骑车）。`],
  ];
  const tb = $('#logitTable');
  tb.innerHTML = `<table class="spss-out"><caption>教材例 13.3（表 13.12）：bus ~ age + male（分类正确率 ${(res.accuracy * 100).toFixed(1)}%）</caption>
    <thead><tr><th class="l">变量</th><th>coef (B)</th><th>std err</th><th>Wald (z²)</th><th>P&gt;|z|</th><th>Exp(B)</th></tr></thead><tbody>` +
    rows.map(([nm, i, ex]) => `<tr>
      <td class="l">${nm}</td>
      <td data-exp="${esc(ex)}">${fmt(res.b[i], 3)}</td>
      <td>${fmt(res.se[i], 3)}</td>
      <td data-exp="SPSS 报告 <b>Wald = z² = ${fmt(res.wald[i], 3)}</b>；statsmodels 报告 <code>z = ${fmt(res.b[i] / res.se[i], 3)}</code>，两者给出的 p 值完全一致！">${fmt(res.wald[i], 3)}</td>
      <td data-exp="${esc(ex)}">${fmtP(res.p[i])}</td>
      <td class="${i > 0 ? 'key' : ''}" data-exp="${esc(ex)}">${fmt(res.expB[i], 3)}</td>
    </tr>`).join('') + '</tbody></table>';
  bindExplain(tb, $('#logitCellMsg'));

  const P = Plot($('#logitPlot'), { w: 400, h: 220, x: [16, 62], y: [-0.06, 1.08], xlabel: '年龄 age', ylabel: 'P(乘公交 = 1)', m: { l: 48, b: 38 } });
  const drawPred = () => {
    const age = +$('#ageSl').value, male = +$('#sexSel').value;
    $('#ageVal').textContent = age;
    P.clear();
    P.seg(16, 0.5, 62, 0.5, { stroke: 'var(--muted)', 'stroke-dasharray': '5 4' });
    // Two S-curves: female (0) and male (1)
    const curve = m => [...Array(45).keys()].map(k => { const a = 17 + k; return [a, res.predict([a, m])]; });
    P.line(curve(0), { stroke: '#ae3ec9', 'stroke-width': male === 0 ? 3 : 1.5, 'stroke-opacity': male === 0 ? 1 : 0.35 });
    P.line(curve(1), { stroke: '#3b5bdb', 'stroke-width': male === 1 ? 3 : 1.5, 'stroke-opacity': male === 1 ? 1 : 0.35 });
    BUS.forEach(([a, , m, bv]) => {
      if (m === male) P.dot(a, bv, { r: 3.5, fill: male === 0 ? '#ae3ec9' : '#3b5bdb', 'fill-opacity': 0.55 });
    });
    const prob = res.predict([age, male]);
    P.seg(age, 0, age, prob, { stroke: 'var(--gold)', 'stroke-dasharray': '3 3' });
    P.dot(age, prob, { r: 6.5, fill: 'var(--gold)', stroke: 'var(--ink)', 'stroke-width': 2 });
    const cls = prob >= 0.5 ? '乘公交（y = 1）' : '骑自行车（y = 0）';
    $('#predMsg').className = 'msg ' + (prob >= 0.5 ? 'ok' : 'info');
    $('#predMsg').innerHTML = `${age} 岁${male === 0 ? '女' : '男'}性：预测乘公交概率 <b>p̂ = ${(prob * 100).toFixed(1)}%</b> → 归类为 <b>${cls}</b>。`;
  };
  $('#ageSl').addEventListener('input', drawPred);
  $('#sexSel').addEventListener('change', drawPred);
  drawPred();
})();
PyRunner($('#r5'), {
  title: 'logit_commute.py',
  code: `
import numpy as np
import pandas as pd
import statsmodels.formula.api as smf

# 教材例 13.3：28 名工薪族通勤方式（bus=1 乘公交，0 骑自行车）
df_bus = pd.read_csv("commute.csv")
logit_m = smf.logit("bus ~ age + male", data=df_bus).fit(disp=False)
print(logit_m.summary())

# 计算 SPSS 里的 Exp(B)（优势比 OR）
report = pd.DataFrame({
    "B": logit_m.params,
    "p值": logit_m.pvalues,
    "Exp(B)": np.exp(logit_m.params),
}).round(3)
print("\\n=== 对照教材表 13.12 ===")
print(report)

# 分类正确率（阈值 0.5，对照教材表 13.13 的 75.0%）
pred = (logit_m.predict(df_bus) >= 0.5).astype(int)
print("\\n总体分类正确率：", f"{(pred == df_bus['bus']).mean():.1%}")

# 教材第 280 页预测：45 岁女性（age=45, male=0）乘公交的概率
p45 = logit_m.predict(pd.DataFrame({"age": [45], "male": [0]})).iloc[0]
print(f"45 岁女性乘公交的预测概率：{p45:.3f}")
`,
});

/* ================= §6 速查模板 ================= */
PyRunner($('#r6'), {
  title: 'report_template.py',
  code: `
import pandas as pd
import statsmodels.formula.api as smf

# 可收藏复用的“课程报告一键摘要”函数
def reg_report(formula, data):
    m = smf.ols(formula, data=data).fit()
    tbl = pd.DataFrame({
        "B (coef)": m.params,
        "Std.Err": m.bse,
        "t": m.tvalues,
        "Sig.(p)": m.pvalues,
    }).round(3)
    print(f"公式: {formula} | n={int(m.nobs)} | R²={m.rsquared:.3f} | 调整R²={m.rsquared_adj:.3f} | F={m.fvalue:.2f} (p={m.f_pvalue:.4f})")
    return tbl

df_m = pd.read_csv("mathematicians.csv")
reg_report("y ~ x1 + x2", df_m)
`,
});

/* ================= exercises ================= */
Quiz.mcqList($('#e1Box'), [
  { q: '在 <code>smf.ols(...).fit().summary()</code> 里，哪一列对应 SPSS 系数表的 <b>Sig.</b>（单个变量是否显著）？', options: ['<code>coef</code>', '<code>std err</code>', '<code>P&gt;|t|</code>', '<code>Prob (F-statistic)</code>'], answer: 2, explain: 'P>|t| 是单个自变量系数的 p 值；Prob (F-statistic) 对应 ANOVA 表的整体 Sig.。' },
  { q: '跑完 <code>res = smf.logit(...).fit()</code> 后，怎么算出 SPSS 报告里的 <b>Exp(B)</b>（优势比）？', options: ['<code>res.exp_b</code>', '<code>np.exp(res.params)</code>', '<code>np.log(res.params)</code>', '<code>res.params ** 2</code>'], answer: 1, explain: 'Exp(B) 就是 e 的 B 次方，用 np.exp(res.params) 一步算齐。' },
  { q: '计算 VIF 发现某个自变量的 VIF = 38.5，这说明什么？', options: ['模型拟合极好', '存在严重多重共线性（远超警戒线 10）', '样本存在自相关', '因变量不是 0/1'], answer: 1, explain: 'VIF > 10 表示该自变量与其他自变量高度线性相关。' },
  { q: '在 <code>smf.ols("y ~ x1 + C(region)", data=df)</code> 中，<code>C(region)</code> 的作用是？', options: ['把 region 居中标准化', '自动把 region 当作分类变量做哑变量编码（保留 k−1 列）', '删掉 region 列的缺失值', '计算 region 的相关系数'], answer: 1, explain: 'C() 告诉 statsmodels 这是分类变量，自动完成哑变量编码并留出基准组。' },
], 'L12E1');

Quiz.tf($('#e2Box'), [
  { s: '写 <code>smf.ols("y ~ x1 + x2", data=df)</code> 时，必须自己手动在公式里写 <code>+ 1</code>，否则没有截距项。', a: false, why: 'smf.ols 默认自动包含截距项（Intercept），不需要手动加 + 1。' },
  { s: '多元线性回归比较不同自变量数量的模型时，应优先看 <b>Adj. R-squared（调整 R²）</b> 而不是普通 R²。', a: true, why: '普通 R² 只要多塞变量就一定增大；调整 R² 会对多余变量施加惩罚。' },
  { s: '<code>Durbin-Watson</code> 统计量越接近 2，越说明残差没有自相关。', a: true, why: 'DW 取值在 0 到 4 之间，接近 2 表示无自相关。' },
  { s: '用 <code>variance_inflation_factor(X, i)</code> 计算 VIF 时，矩阵 <code>X</code> 可以不包含截距列，结果完全一样。', a: false, why: '不含截距列算出的 VIF 是错的！最稳妥的方法是直接用 model.model.exog（自带第 0 列 Intercept）。' },
  { s: '在 Logistic 回归里，如果某变量的 <code>Exp(B) = 0.25</code> 且显著，说明它对事件发生起<b>负向抑制</b>作用。', a: true, why: 'Exp(B) < 1 对应 B < 0，表示优势缩小为原来的 0.25 倍。' },
], 'L12E2');

PyRunner($('#e3Run'), {
  title: 'ex3_savings_ols.py',
  code: `
import pandas as pd
import statsmodels.formula.api as smf

df = pd.read_csv("savings.csv")
# 拟合 y ~ x1 + C(edu, Treatment(reference='中低学历'))
model = ...

# 提取调整 R² 到 adj_r2，提取 x1 的回归系数到 b_income
adj_r2 = ...
b_income = ...

print(f"调整 R² = {adj_r2:.3f}, 收入系数 = {b_income:.3f}")
`,
  solution: `
import pandas as pd
import statsmodels.formula.api as smf

df = pd.read_csv("savings.csv")
model = smf.ols("y ~ x1 + C(edu, Treatment(reference='中低学历'))", data=df).fit()
adj_r2 = model.rsquared_adj
b_income = model.params["x1"]
print(f"调整 R² = {adj_r2:.3f}, 收入系数 = {b_income:.3f}")
`,
  pytest: `
assert abs(adj_r2 - 0.86919) < 0.002, f"adj_r2 不对：你算出 {adj_r2}，教材表 6.22 为 0.869"
assert abs(b_income - 3825.765) < 0.5, f"b_income 不对：你算出 {b_income}，教材表 6.24 为 3825.765"
_edu_keys = [k for k in model.params.index if "edu" in k]
assert len(_edu_keys) == 1, "公式中缺少 C(edu, ...)"
assert abs(model.params[_edu_keys[0]] - (-3701.558)) < 0.5, "基准组请设为 '中低学历'（对应高学历系数 -3701.558）"
`,
  prog: 'L12E3',
});

PyRunner($('#e4Run'), {
  title: 'ex4_friday_reg_vif.py',
  code: `
import pandas as pd
import statsmodels.formula.api as smf
from statsmodels.stats.outliers_influence import variance_inflation_factor

# 1. 读入 campus_reg.csv 并用 dropna() 清理缺失行 -> df_clean
df_clean = ...

# 2. 拟合线性回归：成绩 ~ 学习时长 + 月消费 + C(性别) -> model
model = ...

# 3. 计算除截距外各变量的 VIF，存入字典 vifs = {变量名: VIF值}
X = model.model.exog
names = model.model.exog_names
vifs = ...

print("调整 R² =", round(model.rsquared_adj, 3))
print("各变量 VIF：", {k: round(v, 2) for k, v in vifs.items()})
`,
  solution: `
import pandas as pd
import statsmodels.formula.api as smf
from statsmodels.stats.outliers_influence import variance_inflation_factor

df_clean = pd.read_csv("campus_reg.csv").dropna()
model = smf.ols("成绩 ~ 学习时长 + 月消费 + C(性别)", data=df_clean).fit()
X = model.model.exog
names = model.model.exog_names
vifs = {names[i]: variance_inflation_factor(X, i) for i in range(1, X.shape[1])}

print("调整 R² =", round(model.rsquared_adj, 3))
print("各变量 VIF：", {k: round(v, 2) for k, v in vifs.items()})
`,
  pytest: `
import pandas as pd
import statsmodels.formula.api as smf
from statsmodels.stats.outliers_influence import variance_inflation_factor
_df = pd.read_csv("campus_reg.csv").dropna()
_m = smf.ols("成绩 ~ 学习时长 + 月消费 + C(性别)", data=_df).fit()
assert len(df_clean) == len(_df), f"df_clean 行数不对：应为 {len(_df)} 行（检查 dropna）"
assert abs(model.rsquared_adj - _m.rsquared_adj) < 1e-6, "回归模型公式或数据不对"
assert isinstance(vifs, dict) and len(vifs) == 3, f"vifs 应包含 3 个自变量（不含 Intercept），当前有 {len(vifs) if isinstance(vifs, dict) else type(vifs)}"
for i in range(1, _m.model.exog.shape[1]):
    nm = _m.model.exog_names[i]
    exp_v = variance_inflation_factor(_m.model.exog, i)
    assert nm in vifs, f"vifs 缺少键 {nm}"
    assert abs(vifs[nm] - exp_v) < 1e-4, f"{nm} 的 VIF 不对：你算出 {vifs[nm]}，应为 {exp_v:.4f}"
`,
  prog: 'L12E4',
});

PyRunner($('#e5Run'), {
  title: 'ex5_logit_expb.py',
  code: `
import numpy as np
import pandas as pd
import statsmodels.formula.api as smf

df = pd.read_csv("commute.csv")
# 1. 用 smf.logit 拟合 bus ~ age + male -> logit_m
logit_m = ...

# 2. 计算优势比 Exp(B) -> exp_b
exp_b = ...

# 3. 按 0.5 阈值计算分类正确率 -> acc
acc = ...

print("Exp(B)：")
print(exp_b.round(3))
print(f"分类正确率：{acc:.1%}")
`,
  solution: `
import numpy as np
import pandas as pd
import statsmodels.formula.api as smf

df = pd.read_csv("commute.csv")
logit_m = smf.logit("bus ~ age + male", data=df).fit(disp=False)
exp_b = np.exp(logit_m.params)
pred = (logit_m.predict(df) >= 0.5).astype(int)
acc = (pred == df["bus"]).mean()

print("Exp(B)：")
print(exp_b.round(3))
print(f"分类正确率：{acc:.1%}")
`,
  pytest: `
import numpy as np
assert abs(exp_b["age"] - 1.108) < 0.005, f"age 的 Exp(B) 不对：你算出 {exp_b['age']}，应约 1.108"
assert abs(exp_b["male"] - 0.108) < 0.005, f"male 的 Exp(B) 不对：你算出 {exp_b['male']}，应约 0.108"
assert abs(acc - 0.75) < 1e-4, f"分类正确率不对：你算出 {acc}，教材表 13.13 应为 0.75（75.0%）"
`,
  prog: 'L12E5',
});
