// Lesson 8 · 回归诊断：共线性（VIF）、异方差（残差图）、自相关（DW）
/* ================= data from the textbook ================= */
// 例 5.1 / 例 6.7 / 例 6.14：24 位数学家 [x1 研究成果, x2 工作时间, x3 资助额, y 年工资]
const MATH = [[3.5, 9, 4, 33.2], [5.3, 20, 6, 40.3], [5.1, 18, 5.9, 38.7], [5.8, 33, 6.4, 46.8], [4.2, 31, 5, 41.4], [6, 13, 6.7, 37.5], [6.8, 25, 7.5, 39], [5.5, 30, 6, 40.7], [3.1, 5, 3.5, 30.1], [7.2, 47, 8, 52.9], [4.5, 25, 5, 38.2], [4.9, 11, 5.8, 31.8], [8, 23, 8.3, 43.3], [6.5, 35, 7, 44.1], [6.6, 39, 7.4, 42.8], [3.7, 21, 4.3, 33.6], [6.2, 7, 7, 34.2], [7, 40, 7.6, 48], [4, 35, 4.9, 38], [4.5, 23, 5, 35.9], [5.9, 33, 6.4, 40.4], [5.6, 27, 6.1, 36.8], [4.8, 34, 5.5, 45.2], [3.9, 15, 4.4, 35.1]];
const MATH_NAMES = ['研究成果 x₁', '工作时间 x₂', '资助额 x₃'];
// 例 6.12：2015 年 31 地区城镇居民 [y 人均消费支出, x1 人均工资性收入, x2 其他收入]
const INC = [[24045.9, 27961.8, 13141.3], [20024.2, 21523.8, 11420.2], [12531.1, 13154.5, 8744.9], [12211.5, 14973.6, 7126.7], [17717.1, 16872.6, 7918.2], [16593.6, 14846.1, 11069.6], [14613.5, 13535.3, 8124.3], [12983.6, 11700.5, 7667.3], [26253.5, 31109.3, 13645.2], [18825.3, 20102.1, 12417.0], [21545.2, 22385.1, 15609.7], [15011.7, 14812.5, 8712.1], [18593.2, 19976.0, 10901.9], [12775.7, 13348.1, 7802.1], [15778.2, 19856.1, 8149.5], [13733.0, 13666.5, 8230.7], [14496.0, 14191.0, 8712.9], [14609.0, 13237.1, 9567.5], [22396.4, 23632.2, 10412.2], [14244.0, 14693.5, 8515.9], [14456.6, 14672.3, 8137.6], [16573.1, 15415.4, 9395.6], [15049.5, 14249.3, 8079.0], [12585.7, 12309.2, 7733.7], [13883.9, 14408.3, 8592.1], [11184.3, 17672.1, 2552.1], [15332.8, 15547.3, 7058.7], [12847.1, 12514.9, 5983.6], [12346.3, 12614.4, 7132.2], [14067.2, 13965.6, 7936.6], [13891.7, 14432.1, 5762.5]];
const INC_NAMES = '北京 天津 河北 山西 内蒙古 辽宁 吉林 黑龙江 上海 江苏 浙江 安徽 福建 江西 山东 河南 湖北 湖南 广东 广西 海南 重庆 四川 贵州 云南 西藏 陕西 甘肃 青海 宁夏 新疆'.split(' ');
// 例 6.13：1996—2014 年 GDP（亿元）与商品进口（亿美元）
const GDP = [71813.6, 79715.0, 85195.5, 90564.4, 100280.1, 110863.1, 121717.4, 137422.0, 161840.2, 187318.9, 219438.5, 270232.3, 319515.5, 349081.4, 413030.3, 489300.6, 540367.4, 595244.4, 643974.0];
const IMP = [1388.33, 1423.70, 1402.37, 1656.99, 2250.94, 2435.53, 2951.70, 4127.60, 5612.29, 6599.53, 7914.61, 9561.16, 11325.67, 10059.23, 13962.44, 17434.84, 18184.05, 19499.89, 19592.35];
const YEARS = GDP.map((_, i) => 1996 + i);

/* ================= helpers ================= */
// White test: auxiliary regression of e² on the given auxiliary regressors; nR² ~ χ²(df)
function whiteTest(aux, resid) {
  const e2 = resid.map(e => e * e), r = St.ols(aux, e2), n = resid.length, df = aux[0].length;
  const stat = n * r.r2;
  return { r2: r.r2, stat, df, crit: St.chi2Inv(0.95, df), p: St.chi2P(stat, df), n };
}
const whiteFull = (X, resid) => whiteTest(X.map(r => {
  const out = [...r, ...r.map(v => v * v)];
  for (let a = 0; a < r.length; a++) for (let b = a + 1; b < r.length; b++) out.push(r[a] * r[b]);
  return out;
}), resid);
// DW decision with table bounds dL, dU
function dwZone(dw, dL, dU) {
  if (dw < dL) return { cls: 'bad', txt: '正自相关', ok: false };
  if (dw <= dU) return { cls: 'warn', txt: '无法判定（灰色区）', ok: null };
  if (dw < 4 - dU) return { cls: 'ok', txt: '无自相关', ok: true };
  if (dw <= 4 - dL) return { cls: 'warn', txt: '无法判定（灰色区）', ok: null };
  return { cls: 'bad', txt: '负自相关', ok: false };
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// Draw SPSS-style ZRESID vs ZPRED scatter (with an optional spread envelope)
function residPlot(P, r, { envelope = false, color = 'var(--accent)', labels } = {}) {
  P.clear();
  const zp = St.zscore(r.fitted), zr = r.stdResid;
  P.seg(-3, 0, 3, 0, { stroke: 'var(--muted)', 'stroke-dasharray': '5 4' });
  [-2, 2].forEach(v => P.seg(-3, v, 3, v, { stroke: 'var(--line)', 'stroke-dasharray': '2 4' }));
  if (envelope) { // regress |z| on zp -> local sigma ≈ fit / 0.8; draw ±2σ
    const er = St.simpleReg(zp, zr.map(Math.abs)), a = er.b[0], b = er.b[1];
    const pts = [-2.6, 2.6].map(x => [x, Math.max(0.05, (a + b * x) / 0.8 * 2)]);
    P.line(pts, { stroke: 'var(--gold)', 'stroke-width': 2.5, 'stroke-dasharray': '7 5' });
    P.line(pts.map(([x, y]) => [x, -y]), { stroke: 'var(--gold)', 'stroke-width': 2.5, 'stroke-dasharray': '7 5' });
  }
  zp.forEach((x, i) => {
    const c = P.dot(clamp(x, -2.95, 2.95), clamp(zr[i], -3.9, 3.9), { r: 4.5, fill: color });
    if (labels) { const t = el('title', {}, c); t.textContent = labels[i]; }
  });
}
const coefRows = (r, names, extra = true) => names.map((nm, j) => {
  const i = j + 1;
  return `<tr><td class="l">${nm}</td><td>${fmt(r.b[i], 3)}</td><td data-exp="标准误：系数 B 的“晃动幅度”。共线性越严重，它越大（≈ 无共线时的 √VIF 倍）。">${fmt(r.se[i], 3)}</td><td>${fmt(r.beta[i], 3)}</td><td>${fmt(r.t[i], 3)}</td>
    <td class="${r.p[i] < 0.05 ? '' : ''}" data-exp="这个系数的 p 值。共线性会把标准误撑大、t 变小，使本来有用的变量“看起来不显著”。">${fmtP(r.p[i])}</td>
    ${extra ? `<td data-exp="容差 Tolerance = 1 − R²ⱼ = 1/VIF。越接近 0 越糟，≤ 0.1 为严重。">${fmt(r.tolerance[j], 3)}</td><td class="${r.vif[j] >= 10 ? 'key' : ''}" data-exp="<b>看这里！</b>VIF = 1/(1 − R²ⱼ) = ${fmt(r.vif[j], 3)}。${r.vif[j] >= 10 ? '≥ 10，<b>严重共线</b>：这个变量的信息几乎能被其他自变量“复制”出来。' : '&lt; 10，共线性不严重。'}">${fmt(r.vif[j], 3)}</td>` : ''}</tr>`;
}).join('');
const coefHead = `<tr><th rowspan="2"></th><th colspan="2">Unstandardized</th><th>Standardized</th><th rowspan="2">t</th><th rowspan="2">Sig.</th><th colspan="2">Collinearity Statistics</th></tr>
  <tr><th>B</th><th>Std. Error</th><th>Beta</th><th>Tolerance</th><th>VIF</th></tr>`;
const constRow = r => `<tr><td class="l">(Constant)</td><td>${fmt(r.b[0], 3)}</td><td>${fmt(r.se[0], 3)}</td><td></td><td>${fmt(r.t[0], 3)}</td><td>${fmtP(r.p[0])}</td><td></td><td></td></tr>`;

/* ================= §1 overview "health check" ================= */
(() => {
  const P = Plot($('#ovPlot'), { w: 460, h: 300, x: [-3, 3], y: [-4, 4], xlabel: 'Regression Standardized Predicted Value', ylabel: 'Std. Residual', m: { l: 46, b: 40 } });
  let kind = 'ok', seed = 7;
  const gen = () => {
    const rng = RNG(seed * 31 + { ok: 1, col: 2, het: 3, ac: 4 }[kind]), n = 40, X = [], y = [];
    let e = 0;
    for (let t = 0; t < n; t++) {
      const x1 = rng.uniform(1, 9), x2 = kind === 'col' ? x1 + rng.normal(0, 0.35) : rng.uniform(1, 9);
      const lin = 3 + 1.5 * x1 + x2;
      let err;
      if (kind === 'het') err = rng.normal(0, Math.max(0.15, 0.45 * (lin - 6)));
      else if (kind === 'ac') { e = 0.85 * e + rng.normal(0, 1.5); err = e; }
      else err = rng.normal(0, 1.5);
      X.push([x1, x2]); y.push(lin + err);
    }
    return { X, y };
  };
  const upd = () => {
    const { X, y } = gen(), r = St.ols(X, y), w = whiteFull(X, r.resid), vmax = Math.max(...r.vif);
    const dz = dwZone(r.dw, 1.39, 1.60); // n = 40, k = 2
    residPlot(P, r, { envelope: kind === 'het' });
    const light = (ok, warn) => ok ? '<span class="hl-ok">🟢 正常</span>' : warn ? '<span class="hl-bad" style="background:#fff3bf;color:#8a5a00">🟡 灰色区</span>' : '<span class="hl-bad">🔴 有问题</span>';
    $('#ovLights').innerHTML = table(null, {
      head: ['指示灯', '数值', '判断'], cls: 'dt', rows: [
        ['① 共线性：最大 VIF', fmt(vmax, 2), light(vmax < 10)],
        ['② 异方差：怀特检验 p', fmtP(w.p), light(w.p >= 0.05)],
        ['③ 自相关：Durbin-Watson', fmt(r.dw, 3), light(dz.ok === true, dz.ok === null)],
      ],
    });
    const msgs = {
      ok: '三盏灯全绿：残差像一条均匀的带子随机散布，VIF 接近 1，DW 接近 2。这才是可以放心读 p 值的回归。',
      col: '病例 A 是<b>多重共线性</b>：x₂ 几乎就是 x₁ 的复制品，VIF 冲到几十上百。注意残差图看起来<b>完全正常</b>——共线性只能靠 VIF 查出来！',
      het: '病例 B 是<b>异方差</b>：残差图左窄右宽，像一个喇叭（金色虚线是波动范围）。怀特检验 p &lt; 0.05。',
      ac: '病例 C 是<b>自相关</b>：数据按时间排序，误差有“惯性”，DW 远小于 2。残差图本身不明显，要看 DW 或按时间画残差。',
    };
    const out = $('#ovOut'); out.className = 'msg ' + (kind === 'ok' ? 'ok' : 'warn'); out.innerHTML = msgs[kind] + (kind !== 'ok' ? '' : '') + `<br><span class="muted">（换一批数据时偶尔会出现“假警报”：p 值本身就有 5% 的误报率。）</span>`;
  };
  $$('#ovBtns [data-case]').forEach(b => b.addEventListener('click', () => {
    kind = b.dataset.case; $$('#ovBtns [data-case]').forEach(x => x.classList.toggle('sel', x === b)); upd();
  }));
  $('#ovNew').addEventListener('click', () => { seed++; upd(); });
  upd();
})();

/* ================= §2 multicollinearity simulator ================= */
(() => {
  const PX = Plot($('#colXY'), { w: 310, h: 260, x: [-3.5, 3.5], y: [-3.5, 3.5], xlabel: 'x₁', ylabel: 'x₂', m: { l: 40, b: 38 } });
  const PB = Plot($('#colB'), { w: 410, h: 320, x: [-10, 14], y: [-10, 14], xlabel: 'b₁ 的估计值', ylabel: 'b₂ 的估计值', m: { l: 44, b: 40 } });
  let seed = 100, cloud = [], cur = null;
  const sample = (rho, s) => {
    const rng = RNG(s), X = [], y = [];
    for (let i = 0; i < 30; i++) {
      const z1 = rng.normal(), z2 = rng.normal(), x2 = rho * z1 + Math.sqrt(1 - rho * rho) * z2;
      X.push([z1, x2]); y.push(10 + 2 * z1 + 2 * x2 + rng.normal(0, 2));
    }
    return { X, y, r: St.ols(X, y) };
  };
  const drawB = () => {
    PB.clear();
    PB.rect(0, 0, 14, 14, { fill: 'none', stroke: 'var(--false)', 'stroke-width': 2, 'stroke-dasharray': '6 4' });
    PB.seg(-10, 0, 14, 0, { stroke: 'var(--muted)' }); PB.seg(0, -10, 0, 14, { stroke: 'var(--muted)' });
    cloud.forEach(([a, b]) => PB.dot(clamp(a, -9.8, 13.8), clamp(b, -9.8, 13.8), { r: 4, fill: (a < 0 || b < 0) ? 'var(--false)' : 'var(--accent)', 'fill-opacity': .55 }));
    if (cur) PB.dot(clamp(cur.r.b[1], -9.8, 13.8), clamp(cur.r.b[2], -9.8, 13.8), { r: 7, fill: 'var(--gold)', stroke: 'var(--ink)', 'stroke-width': 1.5, 'fill-opacity': 1 });
    PB.text(2, 2, '★', { 'font-size': 22, fill: 'var(--ink)', 'text-anchor': 'middle', dy: 8 });
    PB.text(0.4, 13, '两个系数都为正', { fill: 'var(--false)', 'font-size': 11 });
  };
  const render = () => {
    const rho = +$('#colRho').value; $('#colRhoV').textContent = rho.toFixed(3);
    const { X, r } = cur;
    PX.clear();
    X.forEach(([a, b]) => PX.dot(clamp(a, -3.4, 3.4), clamp(b, -3.4, 3.4), { r: 4, fill: 'var(--teal)' }));
    const rs = St.corr(X.map(v => v[0]), X.map(v => v[1]));
    PX.text(-3.3, 3.0, `样本 r = ${fmt(rs, 3)}`, { 'font-weight': 700, fill: 'var(--teal)' });
    drawB();
    $('#colTable').innerHTML = `<table class="spss-out"><caption>Coefficients（因变量 y，本次样本 n = 30）</caption>${coefHead}${constRow(r)}${coefRows(r, ['x₁', 'x₂'])}</table>`;
    bindExplain($('#colTable'), $('#colExp'));
    const flips = cloud.filter(([a, b]) => a < 0 || b < 0).length, sd1 = cloud.length > 2 ? St.sd(cloud.map(c => c[0])) : NaN;
    const out = $('#colOut'), bad = r.vif[0] >= 10;
    out.className = 'msg ' + (bad ? 'bad' : r.vif[0] >= 5 ? 'warn' : 'ok');
    out.innerHTML = `本次 VIF = <b>${fmt(r.vif[0], 2)}</b>（两个自变量时两者相同），b₁ 的标准误是无共线时的约 √VIF = <b>${fmt(Math.sqrt(r.vif[0]), 2)}</b> 倍。
      ${cloud.length ? `已抽 ${cloud.length} 次：b₁ 的实际波动（标准差）≈ <b>${isNaN(sd1) ? '—' : fmt(sd1, 2)}</b>，其中 <b>${flips}</b> 次至少有一个系数被估成了负数（真值明明都是 +2！）。` : ''}
      ${bad ? '<br>点云被拉成一条<b>斜向的长条</b>：b₁ 估大了，b₂ 就估小——软件分不清功劳该算给谁，只知道两者之和约为 4。' : ''}`;
  };
  const newCur = () => { seed++; cur = sample(+$('#colRho').value, seed); };
  $('#colRho').addEventListener('input', () => { cloud = []; newCur(); render(); });
  $('#colOne').addEventListener('click', () => { newCur(); cloud.push([cur.r.b[1], cur.r.b[2]]); render(); });
  $('#colMany').addEventListener('click', () => { for (let i = 0; i < 40; i++) { newCur(); cloud.push([cur.r.b[1], cur.r.b[2]]); } render(); });
  newCur(); for (let i = 0; i < 39; i++) { const s = sample(+$('#colRho').value, 5000 + i); cloud.push([s.r.b[1], s.r.b[2]]); }
  cloud.push([cur.r.b[1], cur.r.b[2]]);
  render();
})();

/* ================= §3 textbook example 6.14 ================= */
(() => {
  const P = Plot($('#mathXY'), { w: 280, h: 240, x: [2.5, 8.5], y: [3, 9], xlabel: '研究成果 x₁', ylabel: '资助额 x₃', m: { l: 40, b: 38 } });
  MATH.forEach(r => P.dot(r[0], r[2], { r: 4.5, fill: 'var(--gold)' }));
  P.text(2.7, 8.5, `r = ${fmt(St.corr(MATH.map(r => r[0]), MATH.map(r => r[2])), 3)}`, { 'font-weight': 700 });
  const boxes = $$('#mathVars input');
  const upd = changed => {
    let sel = boxes.filter(b => b.checked).map(b => +b.value);
    if (!sel.length) { changed.checked = true; sel = [+changed.value]; }
    const r = St.ols(MATH.map(row => sel.map(j => row[j])), MATH.map(row => row[3]));
    $('#mathTable').innerHTML = `<table class="spss-out"><caption>Model Summary</caption><tr><th>R</th><th>R Square</th><th>Adjusted R Square</th><th>F</th><th>Sig. F</th></tr>
      <tr><td>${fmt(r.r, 3)}</td><td data-exp="R²：方程整体解释了多少工资差异。共线性<b>不会</b>降低 R²——这正是它隐蔽的地方。">${fmt(r.r2, 3)}</td><td>${fmt(r.adjR2, 3)}</td><td>${fmt(r.F, 3)}</td><td>${fmtP(r.pF)}</td></tr></table>
      <table class="spss-out"><caption>Coefficients（Dependent Variable：年工资额）</caption>${coefHead}${constRow(r)}${coefRows(r, sel.map(j => MATH_NAMES[j]))}</table>`;
    bindExplain($('#mathTable'), $('#mathExp'));
    const both = sel.includes(0) && sel.includes(2), out = $('#mathOut');
    const pOf = j => r.p[sel.indexOf(j) + 1];
    if (both) {
      out.className = 'msg bad';
      out.innerHTML = `x₁ 与 x₃ 的 VIF 分别为 <b>${fmt(r.vif[sel.indexOf(0)], 3)}</b> 和 <b>${fmt(r.vif[sel.indexOf(2)], 3)}</b>，远超 10（教材表 6.34：64.745、65.899）。
        方程整体极显著（Sig. F = ${fmtP(r.pF)}），但研究成果 p = ${fmtP(pOf(0))}、资助额 p = ${fmtP(pOf(2))} 都不显著，资助额系数还是<b>负的</b>——典型的共线性症状。试着取消勾选“资助额”。`;
    } else {
      const k = sel.includes(0) ? 0 : sel.includes(2) ? 2 : null;
      out.className = 'msg ok';
      out.innerHTML = `现在 VIF 最大只有 <b>${fmt(Math.max(...r.vif), 3)}</b>，共线性解除。${k !== null ? `${MATH_NAMES[k]} 的系数为 ${fmt(r.b[sel.indexOf(k) + 1], 3)}（p = ${fmtP(pOf(k))}），终于变得<b>${pOf(k) < 0.05 ? '显著' : '不显著'}</b>且符号为正。` : ''}
        R² 只从 ${fmt(St.ols(MATH.map(row => [row[0], row[1], row[2]]), MATH.map(row => row[3])).r2, 3)} 变为 ${fmt(r.r2, 3)}——删掉一个“复制品”几乎不损失解释力。`;
    }
  };
  boxes.forEach(b => b.addEventListener('change', () => upd(b)));
  upd(boxes[0]);
})();

/* ================= §4 heteroscedasticity ================= */
(() => {
  const P = Plot($('#hetPlot'), { w: 500, h: 320, x: [-3, 3], y: [-4, 4], xlabel: 'ZPRED（标准化预测值）', ylabel: 'ZRESID（标准化残差）', m: { l: 46, b: 40 } });
  const rng = RNG(808), n = 60, xs = Array.from({ length: n }, () => rng.uniform(1, 10)), zs = xs.map(() => rng.normal());
  let mode = 'sim';
  const tableHTML = (w, auxDesc) => `<table class="spss-out"><caption>怀特检验（辅助回归：e² 对 ${auxDesc}）</caption>
    <tr><th>n</th><th>辅助回归 R²</th><th>nR²</th><th>df</th><th>χ²₀.₀₅ 临界值</th><th>Sig.</th></tr>
    <tr><td>${w.n}</td><td data-exp="辅助回归的 R²：残差平方能被 x 解释多少。同方差时它应接近 0。">${fmt(w.r2, 3)}</td>
    <td class="key" data-exp="检验统计量 nR² = ${w.n} × ${fmt(w.r2, 3)} = ${fmt(w.stat, 3)}，服从 χ²(${w.df})。">${fmt(w.stat, 3)}</td><td data-exp="自由度 = 辅助回归中解释变量的个数。">${w.df}</td>
    <td data-exp="χ² 分布的 95% 分位数。nR² 大于它 → 拒绝“同方差”。">${fmt(w.crit, 3)}</td>
    <td data-exp="p 值 &lt; 0.05 → 存在异方差。">${fmtP(w.p)}</td></tr></table>`;
  const upd = () => {
    let r, w, aux;
    if (mode === 'sim') {
      const g = +$('#hetG').value; $('#hetGV').textContent = g.toFixed(2);
      const y = xs.map((x, i) => 5 + 2 * x + zs[i] * 1.5 * (1 + g * (x - 1) / 3));
      r = St.simpleReg(xs, y); w = whiteFull(xs.map(x => [x]), r.resid); aux = 'x、x²';
      residPlot(P, r, { envelope: true });
    } else {
      r = St.ols(INC.map(v => [v[1], v[2]]), INC.map(v => v[0]));
      w = whiteTest(INC.map(v => [v[1], v[2], v[1] * v[1]]), r.resid); aux = 'x₁、x₂、x₁²';
      residPlot(P, r, { envelope: true, color: 'var(--teal)', labels: INC_NAMES });
    }
    $('#hetTable').innerHTML = tableHTML(w, aux);
    bindExplain($('#hetTable'), $('#hetExp'));
    const out = $('#hetOut'), het = w.p < 0.05;
    out.className = 'msg ' + (het ? 'bad' : 'ok');
    out.innerHTML = mode === 'sim'
      ? (het ? `残差带明显张开（金色虚线是 ±2 倍局部波动），nR² = ${fmt(w.stat, 2)} &gt; ${fmt(w.crit, 2)}，p = ${fmtP(w.p)} → <b>存在异方差</b>。` : `残差带宽度大致不变，nR² = ${fmt(w.stat, 2)}，p = ${fmtP(w.p)} → <b>没有证据表明存在异方差</b>。`)
      : `教材例 6.12：OLS 方程 ŷ = ${fmt(r.b[0], 3)} + ${fmt(r.b[1], 3)}x₁ + ${fmt(r.b[2], 3)}x₂，R² = ${fmt(r.r2, 3)}。残差图“可能存在一定的异方差，但不是很明显”（鼠标悬停可看地区名），
        怀特检验 nR² = ${fmt(w.stat, 3)} &gt; χ²₀.₀₅(3) = ${fmt(w.crit, 3)}（教材 9.827 vs 7.815）→ <b>存在异方差</b>，于是教材改用加权最小二乘。<b>启示：图看不太出来时，用检验补刀。</b>`;
  };
  const setMode = m => { mode = m; $('#hetSim').classList.toggle('sel', m === 'sim'); $('#hetBook').classList.toggle('sel', m === 'book'); $('#hetCtl').style.opacity = m === 'sim' ? 1 : .35; $('#hetG').disabled = m !== 'sim'; upd(); };
  $('#hetSim').addEventListener('click', () => setMode('sim'));
  $('#hetBook').addEventListener('click', () => setMode('book'));
  $('#hetG').addEventListener('input', upd);
  upd();
})();

/* ================= §5 autocorrelation ================= */
(() => {
  const PL = Plot($('#acLine'), { w: 460, h: 230, x: [0, 41], y: [-5, 5], xlabel: '时间 t', ylabel: '残差 eₜ', m: { l: 52, b: 38 } });
  const PG = Plot($('#acLag'), { w: 260, h: 230, x: [-5, 5], y: [-5, 5], xlabel: 'eₜ₋₁', ylabel: 'eₜ', m: { l: 46, b: 38 } });
  const GA = Plot($('#acGauge'), { w: 760, h: 86, x: [0, 4], y: [0, 1], yticks: [], xticks: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4], grid: false, xlabel: 'Durbin-Watson', m: { l: 20, r: 20, t: 8, b: 36 } });
  const rng = RNG(4242), n = 40, us = Array.from({ length: n }, () => rng.normal()), xn = Array.from({ length: n }, () => rng.normal(0, 1.5));
  let mode = 'sim';
  const upd = () => {
    let t, resid, dw, dL, dU, label;
    if (mode === 'sim') {
      const rho = +$('#acRho').value; $('#acRhoV').textContent = rho.toFixed(2);
      let e = us[0] / Math.sqrt(1 - rho * rho);
      const errs = us.map((u, i) => (i === 0 ? e : (e = rho * e + u)));
      const x = xn.map((v, i) => 10 + 0.5 * i + v), y = x.map((v, i) => 3 + 2 * v + 2 * errs[i]);
      const r = St.simpleReg(x, y); resid = r.resid; dw = r.dw; t = resid.map((_, i) => i + 1); dL = 1.44; dU = 1.54; label = `n = 40、1 个自变量`;
    } else if (mode === 'book') {
      const r = St.simpleReg(GDP, IMP); resid = r.resid; dw = r.dw; t = YEARS; dL = 1.18; dU = 1.40; label = `n = 19、1 个自变量（教材 d<sub>L</sub> = 1.18，d<sub>U</sub> = 1.40）`;
    } else {
      const ms = IMP.slice(1).map((v, i) => v - 0.374 * IMP[i]), gs = GDP.slice(1).map((v, i) => v - 0.374 * GDP[i]);
      const r = St.simpleReg(gs, ms); resid = r.resid; dw = r.dw; t = YEARS.slice(1); dL = 1.16; dU = 1.39; label = `差分后 n = 18（教材 d<sub>L</sub> = 1.16，d<sub>U</sub> = 1.39）；方程 m* = ${fmt(r.b[0], 3)} + ${fmt(r.b[1], 3)}·GDP*`;
    }
    const m = Math.max(...resid.map(Math.abs)) * 1.15;
    PL.setDomain([t[0] - 1, t[t.length - 1] + 1], [-m, m]); PL.drawAxes(); PL.clear();
    PG.setDomain([-m, m], [-m, m]); PG.drawAxes(); PG.clear();
    PL.seg(t[0] - 1, 0, t[t.length - 1] + 1, 0, { stroke: 'var(--muted)', 'stroke-dasharray': '5 4' });
    PL.line(t.map((v, i) => [v, resid[i]]), { stroke: 'var(--line)', 'stroke-width': 1.5 });
    t.forEach((v, i) => PL.dot(v, resid[i], { r: 4, fill: resid[i] >= 0 ? 'var(--accent)' : 'var(--false)' }));
    PG.rect(0, 0, m, m, { fill: 'var(--accent-soft)', opacity: .6 }); PG.rect(-m, -m, 0, 0, { fill: 'var(--accent-soft)', opacity: .6 });
    PG.text(m * 0.55, m * 0.82, 'Ⅰ', { 'font-weight': 700, fill: 'var(--accent)' }); PG.text(-m * 0.65, -m * 0.78, 'Ⅲ', { 'font-weight': 700, fill: 'var(--accent)' });
    PG.text(-m * 0.65, m * 0.82, 'Ⅱ', { 'font-weight': 700, fill: 'var(--muted)' }); PG.text(m * 0.55, -m * 0.78, 'Ⅳ', { 'font-weight': 700, fill: 'var(--muted)' });
    for (let i = 1; i < resid.length; i++) PG.dot(resid[i - 1], resid[i], { r: 4, fill: 'var(--teal)' });
    GA.clear();
    [[0, dL, '#ffc9c9'], [dL, dU, '#fff3bf'], [dU, 4 - dU, '#b2f2bb'], [4 - dU, 4 - dL, '#fff3bf'], [4 - dL, 4, '#ffc9c9']].forEach(([a, b, c]) => GA.rect(a, 0.25, b, 0.75, { fill: c }));
    GA.text(dL / 2, 0.45, '正自相关', { 'text-anchor': 'middle', 'font-size': 11 }); GA.text(2, 0.45, '无自相关', { 'text-anchor': 'middle', 'font-size': 11 }); GA.text(4 - dL / 2, 0.45, '负自相关', { 'text-anchor': 'middle', 'font-size': 11 });
    GA.seg(dw, 0.05, dw, 0.95, { stroke: 'var(--ink)', 'stroke-width': 3 });
    GA.text(clamp(dw, 0.25, 3.6) + 0.04, 0.88, `DW = ${fmt(dw, 3)}`, { 'font-weight': 700 });
    const z = dwZone(dw, dL, dU), rhoHat = St.corr(resid.slice(1), resid.slice(0, -1));
    const out = $('#acOut'); out.className = 'msg ' + z.cls;
    const tail = mode === 'book' ? '<br>教材结论：DW = 0.970 &lt; d<sub>L</sub>，存在<b>正自相关</b>；e<sub>t</sub>–e<sub>t−1</sub> 散点大多落在 Ⅰ、Ⅲ 象限。点“德宾两步法修正后”看看治疗效果。'
      : mode === 'fix' ? '<br>教材：用 ρ̂ = 0.374 做差分 m*ₜ = mₜ − 0.374mₜ₋₁、GDP*ₜ = GDPₜ − 0.374GDPₜ₋₁ 后再回归，DW = 1.449 &gt; d<sub>U</sub>，<b>自相关已消除</b>。' : '';
    out.innerHTML = `${label}：DW = <b>${fmt(dw, 3)}</b> → <b>${z.txt}</b>。由 DW ≈ 2(1 − ρ̂) 反推 ρ̂ ≈ ${fmt(1 - dw / 2, 2)}（直接算 eₜ 与 eₜ₋₁ 的相关 = ${fmt(rhoHat, 2)}）。${tail}`;
  };
  const setMode = m => {
    mode = m; [['acSim', 'sim'], ['acBook', 'book'], ['acFix', 'fix']].forEach(([id, k]) => $('#' + id).classList.toggle('sel', k === m));
    $('#acCtl').style.opacity = m === 'sim' ? 1 : .35; $('#acRho').disabled = m !== 'sim'; upd();
  };
  $('#acSim').addEventListener('click', () => setMode('sim'));
  $('#acBook').addEventListener('click', () => setMode('book'));
  $('#acFix').addEventListener('click', () => setMode('fix'));
  $('#acRho').addEventListener('input', upd);
  upd();
})();

/* ================= §6 SPSS model summary (例 6.13) + sorting game ================= */
(() => {
  const r = St.simpleReg(GDP, IMP);
  $('#dwTable').innerHTML = `<table class="spss-out"><caption>Model Summary（Dependent Variable：商品进口 m）</caption>
    <tr><th>Model</th><th>R</th><th>R Square</th><th>Adjusted R Square</th><th>Std. Error of the Estimate</th><th>Durbin-Watson</th></tr>
    <tr><td>1</td><td>${fmt(r.r, 3)}</td><td data-exp="R² = ${fmt(r.r2, 3)}：拟合得非常好。但 R² 高<b>不代表</b>没有诊断问题！">${fmt(r.r2, 3)}</td><td>${fmt(r.adjR2, 3)}</td>
    <td data-exp="估计标准误 = √MSE，残差的典型大小（亿美元）。ZRESID 就是残差除以它。">${fmt(r.seEst, 3)}</td>
    <td class="key" data-exp="<b>自相关看这里！</b>DW = ${fmt(r.dw, 3)}，明显小于 2；查表 n = 19 时 d<sub>L</sub> = 1.18，DW &lt; d<sub>L</sub> → 存在<b>正自相关</b>（教材 p.136）。DW 一列只有勾选 Statistics → Durbin-Watson 才会出现。">${fmt(r.dw, 3)}</td></tr></table>
    <table class="spss-out"><caption>Coefficients</caption><tr><th></th><th>B</th><th>Std. Error</th><th>t</th><th>Sig.</th></tr>
    <tr><td class="l">(Constant)</td><td>${fmt(r.b[0], 3)}</td><td>${fmt(r.se[0], 3)}</td><td>${fmt(r.t[0], 3)}</td><td>${fmtP(r.p[0])}</td></tr>
    <tr><td class="l">GDP</td><td data-exp="GDP 每增加 1 亿元，进口约增加 ${fmt(r.b[1], 3)} 亿美元（教材 m̂ = −796.787 + 0.035GDP）。但有自相关时，它的标准误和 Sig. 偏乐观。">${fmt(r.b[1], 4)}</td><td>${fmt(r.se[1], 4)}</td><td>${fmt(r.t[1], 3)}</td><td>${fmtP(r.p[1])}</td></tr></table>`;
  bindExplain($('#dwTable'), $('#dwExp'));
})();
Quiz.sort($('#sortGame'), {
  zones: [{ id: 'col', label: '多重共线性', cls: 'a' }, { id: 'het', label: '异方差', cls: 'c' }, { id: 'ac', label: '自相关', cls: 'b' }],
  items: [
    { text: '系数符号与常识相反，删掉一个变量后其他系数大变', zone: 'col' },
    { text: '某变量 VIF = 37.2', zone: 'col' },
    { text: '两个自变量的相关系数高达 0.98', zone: 'col' },
    { text: '残差图一头窄一头宽，像喇叭', zone: 'het' },
    { text: '怀特检验 nR² 大于 χ² 临界值', zone: 'het' },
    { text: '高收入家庭的消费差异远大于低收入家庭', zone: 'het' },
    { text: 'Durbin-Watson = 0.62', zone: 'ac' },
    { text: '按时间画残差：一长段为正、一长段为负', zone: 'ac' },
    { text: '逐月销售额数据，误差有“惯性”', zone: 'ac' },
  ],
});

/* ================= exercises ================= */
Quiz.mcqList($('#e1Box'), [
  { q: '想检查多重共线性，应该看 SPSS 输出的哪里？', options: ['Model Summary 的 R²', 'Coefficients 表最右边的 Tolerance / VIF', 'ANOVA 表的 F 值', '残差直方图'], answer: 1, explain: 'Statistics 里勾选 Collinearity diagnostics 后出现。' },
  { q: 'ZRESID–ZPRED 残差图呈“喇叭口”，说明什么？', options: ['自相关', '多重共线性', '异方差', '模型完美'], answer: 2, explain: '误差的波动随预测值变化。' },
  { q: 'Durbin-Watson = 1.98，说明什么？', options: ['存在严重正自相关', '基本不存在一阶自相关', '存在负自相关', '共线性严重'], answer: 1, explain: 'DW ≈ 2(1 − ρ̂)，接近 2 即 ρ̂ ≈ 0。' },
  { q: '经验上，VIF 多大开始算“严重共线”？', options: ['≥ 1', '≥ 2', '≥ 10', '≥ 100'], answer: 2, explain: '对应容差 Tolerance ≤ 0.1。' },
], 'L8E1');

(() => {
  const ok = { col: false, ac: false };
  const NAMES = ['广告费', '促销费', '季节指数'];
  const gen = () => {
    const rng = RNG(Math.floor(Math.random() * 1e9));
    const colBad = rng.next() < 0.5, ac = rng.pick(['pos', 'none', 'neg']), rho = { pos: 0.8, none: 0, neg: -0.8 }[ac];
    let r = null;
    for (let tries = 0; tries < 500 && !r; tries++) {
      const X = [], y = []; let e = 0;
      for (let t = 0; t < 50; t++) {
        const z1 = rng.normal(), rr = colBad ? 0.985 : 0.2, x2 = rr * z1 + Math.sqrt(1 - rr * rr) * rng.normal(), x3 = rng.normal();
        e = rho * e + rng.normal();
        X.push([10 + 2 * z1, 8 + 1.5 * x2, 3 + x3]); y.push(20 + 1.2 * X[t][0] + 0.8 * X[t][1] + 1.5 * X[t][2] + 1.5 * e);
      }
      const c = St.ols(X, y), vmax = Math.max(...c.vif);
      const vOK = colBad ? vmax >= 10 : vmax < 5, dOK = ac === 'pos' ? c.dw < 1.3 : ac === 'neg' ? c.dw > 2.7 : c.dw > 1.75 && c.dw < 2.25;
      if (vOK && dOK) r = c;
    }
    need(r, 'E2: could not generate a clear-cut example');
    $('#e2Table').innerHTML = `<table class="spss-out"><caption>Model Summary</caption><tr><th>R</th><th>R Square</th><th>Adjusted R Square</th><th>Std. Error of the Estimate</th><th>Durbin-Watson</th></tr>
      <tr><td>${fmt(r.r, 3)}</td><td>${fmt(r.r2, 3)}</td><td>${fmt(r.adjR2, 3)}</td><td>${fmt(r.seEst, 3)}</td><td>${fmt(r.dw, 3)}</td></tr></table>
      <table class="spss-out"><caption>Coefficients（因变量：销售额）</caption>${coefHead}${constRow(r)}${coefRows(r, NAMES)}</table>
      <p class="muted" style="font-size:13px">参考：n = 50、3 个自变量时，DW 表 d<sub>L</sub> = 1.42，d<sub>U</sub> = 1.67。</p>`;
    $$('#e2Table [data-exp]').forEach(td => td.removeAttribute('data-exp'));
    ok.col = ok.ac = false;
    const q = $('#e2Q'); q.innerHTML = '';
    const ask = (text, opts, right, key, wrongMsg) => {
      const box = hel('div', { style: 'margin:8px 0' }, `<p style="margin:4px 0"><b>${text}</b></p>`, q);
      const bar = hel('div', { class: 'toolbar' }, '', box), msg = hel('div', { class: 'msg' }, '', box);
      opts.forEach((o, i) => hel('button', {
        class: 'btn small', onclick: e => {
          $$('button', bar).forEach(b => b.classList.remove('choice', 'right', 'wrongc'));
          if (i === right) { e.currentTarget.classList.add('choice', 'right'); msg.className = 'msg ok'; msg.textContent = '✓ 对！'; ok[key] = true; if (ok.col && ok.ac) Progress.mark('L8E2'); }
          else { e.currentTarget.classList.add('choice', 'wrongc'); msg.className = 'msg bad'; msg.textContent = wrongMsg; }
        },
      }, o, bar));
    };
    ask('① 是否存在严重的多重共线性？', ['存在（有 VIF ≥ 10）', '不存在（VIF 都较小）'], colBad ? 0 : 1, 'col', '✗ 看最右边的 VIF 列，有没有 ≥ 10 的？');
    ask('② 误差有没有一阶自相关？', ['正自相关', '基本无自相关', '负自相关'], { pos: 0, none: 1, neg: 2 }[ac], 'ac', '✗ 看 Durbin-Watson：明显小于 2 → 正；接近 2 → 无；明显大于 2 → 负。');
  };
  $('#e2New').addEventListener('click', gen);
  gen();
})();

(() => {
  const rng = RNG(Math.floor(Math.random() * 1e9)), base = RNG(99);
  const kinds = rng.shuffle(['ok', 'fan', 'curve', 'outlier']);
  kinds.forEach((k, idx) => {
    const col = hel('div', { class: 'col', style: 'flex:0 1 230px' }, `<div class="stage"><svg></svg></div><p style="text-align:center;margin:4px 0;font-weight:700">${String.fromCharCode(65 + idx)}</p>`, $('#e3Plots'));
    const P = Plot($('svg', col), { w: 210, h: 170, x: [-3, 3], y: [-4, 4], m: { l: 28, b: 24, t: 8, r: 8 }, xticks: [-2, 0, 2], yticks: [-3, 0, 3] });
    P.seg(-3, 0, 3, 0, { stroke: 'var(--muted)', 'stroke-dasharray': '4 3' });
    for (let i = 0; i < 70; i++) {
      const x = base.uniform(-2.6, 2.6);
      let y = base.normal(0, 0.9);
      if (k === 'fan') y = base.normal(0, 0.15 + 0.5 * (x + 2.7));
      if (k === 'curve') y = 0.55 * (x * x - 2.2) + base.normal(0, 0.35);
      if (k === 'outlier' && i === 0) y = 3.7;
      P.dot(x, clamp(y, -3.9, 3.9), { r: 3, fill: 'var(--accent)' });
    }
  });
  Quiz.mcq($('#e3Box'), {
    options: ['A', 'B', 'C', 'D'], answer: kinds.indexOf('fan'),
    explain: `${String.fromCharCode(65 + kinds.indexOf('fan'))} 左窄右宽 = 喇叭口（递增型异方差）。另外：${String.fromCharCode(65 + kinds.indexOf('curve'))} 呈 U 形弯曲，说明漏了非线性项（如 x²）；${String.fromCharCode(65 + kinds.indexOf('outlier'))} 有一个远离 0 线的离群点（|ZRESID| &gt; 3）；${String.fromCharCode(65 + kinds.indexOf('ok'))} 是健康的均匀带。`,
    prog: 'L8E3',
  });
})();

Quiz.fill($('#e4Box'), { answer: 12.5, tol: 0.051, placeholder: '例如 3.2', explain: 'VIF = 1/(1 − 0.92) = 1/0.08 = 12.5 ≥ 10，严重共线；对应 Tolerance = 0.08。', prog: 'L8E4', hint: 'VIF = 1 / (1 − R²ⱼ)。' });

Quiz.tf($('#e5Box'), [
  { s: '自变量两两之间的相关系数都不大（&lt; 0.5），就一定不存在多重共线性。', a: false, why: '共线性可能来自“多个变量的组合”，两两相关小也可能 VIF 很大（教材 p.139）。所以要看 VIF。' },
  { s: '异方差会让 OLS 的标准误算错，从而使 t 检验和 p 值不可靠。', a: true, why: '这正是异方差的主要危害（教材 p.128）。' },
  { s: 'DW = 3.6 说明误差存在较强的负自相关。', a: true, why: 'DW ≈ 2(1 − ρ̂)，3.6 对应 ρ̂ ≈ −0.8。' },
  { s: '对 31 个省份同一年的截面数据，DW 检验是最重要的诊断。', a: false, why: 'DW 依赖观测的先后顺序，主要用于时间序列；截面数据的排列顺序是任意的。' },
  { s: '共线性严重时，可以用逐步回归（Stepwise）剔除冗余变量。', a: true, why: '逐步回归、手动剔除、主成分合成都是常用办法。' },
  { s: '残差图完全正常，就说明不存在多重共线性。', a: false, why: '共线性不影响残差，只能靠 VIF 发现（§1 病例 A）。' },
], 'L8E5');
