// Lesson 11 · 主成分分析（教材第 9 章，例 9.1 / 例 9.2）
const CO9 = ['荣丰控股', '三湘印象', '大名城', '华丽家族', '市北高新', '绿地控股', '华鑫', '嘉宝', '新黄浦', '金桥', '万业', '城投', '陆家嘴', '天地源', '中华', '光明', '上海实业', '世茂', '临港'];
// 教材表 9.1：x1 销售净利率 x2 资产净利率 x3 净资产收益率 x4 销售毛利率（%）
const X9 = [[-325.3121, -2.4395, -6.537, 72.1805], [14.0079, 6.8709, 15.123, 32.2961], [12.4428, 2.4066, 10.763, 44.8632], [12.1462, 1.9430, 3.492, 28.9605], [13.1194, 1.4307, 3.584, 40.6840], [3.8021, 1.4094, 13.182, 15.1131], [21.4702, 3.2809, 8.076, 63.5592], [12.3023, 2.4604, 7.164, 30.4326], [9.7632, 1.1112, 2.813, 17.8849], [41.9100, 3.4360, 6.951, 64.7769], [22.6692, 9.9545, 17.800, 31.6369], [22.9981, 4.9297, 9.625, 29.7932], [25.5259, 4.9430, 15.493, 47.1955], [6.0859, 1.2433, 8.285, 23.1907], [6.2539, 2.6485, 21.930, 29.1628], [5.5493, 2.3430, 12.062, 21.0993], [11.4827, 2.3953, 8.532, 32.9047], [19.9763, 3.7693, 9.783, 35.8432], [21.6048, 4.3894, 9.181, 56.8668]];
// 教材表 9.7 的排名（Ry1, Ry2, Ry），仅用于与本页实时计算结果核对
const TB97 = [[19, 6, 19], [2, 7, 2], [11, 8, 10], [16, 15, 16], [18, 12, 17], [6, 18, 12], [15, 2, 11], [12, 14, 14], [17, 19, 18], [14, 1, 9], [1, 4, 1], [5, 10, 5], [4, 5, 3], [13, 17, 15], [3, 11, 4], [7, 16, 8], [10, 13, 13], [8, 9, 7], [9, 3, 6]];
const VN9 = ['销售净利率', '资产净利率', '净资产收益率', '销售毛利率'];
const VS9 = ['x₁', 'x₂', 'x₃', 'x₄'];
const P9 = St.pca(X9);
const Z9 = St.standardize(X9);
const SUB = ['₁', '₂', '₃', '₄', '₅', '₆', '₇'];
const deg = Math.PI / 180;
const rankDesc = a => a.map(v => 1 + a.filter(w => w > v).length);
const pct = v => fmt(v * 100, 3);
// textbook-style principal component scores: y_j = Z · l_j  (= FAC_j × √λ_j)
const Y1 = P9.scores.map(s => s[0] * Math.sqrt(P9.values[0]));
const Y2 = P9.scores.map(s => s[1] * Math.sqrt(P9.values[1]));
const W1 = P9.values[0] / (P9.values[0] + P9.values[1]), W2 = 1 - W1;
const YC = Y1.map((v, i) => W1 * v + W2 * Y2[i]);
const RK = { y1: rankDesc(Y1), y2: rankDesc(Y2), y: rankDesc(YC) };
const ease = k => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);

/* ================= §1 rotating projection axis ================= */
(() => {
  const rng = RNG(1101), n = 60, r = 0.82;
  const D = St.standardize(Array.from({ length: n }, () => { const a = rng.normal(), b = rng.normal(); return [a, r * a + Math.sqrt(1 - r * r) * b]; }));
  const pc = St.pca(D);
  const best = ((Math.atan2(pc.vectors[1][0], pc.vectors[0][0]) / deg) % 180 + 180) % 180;
  const projVar = a => { const c = Math.cos(a * deg), s = Math.sin(a * deg); return St.variance(D.map(p => p[0] * c + p[1] * s)); };
  const P = Plot($('#prPlot'), { w: 400, h: 400, x: [-3.2, 3.2], y: [-3.2, 3.2], xlabel: '身高（标准化）', ylabel: '袖长（标准化）', m: { l: 44, b: 40 } });
  const C = Plot($('#prCurve'), { w: 480, h: 250, x: [0, 180], y: [0, 2], xticks: [0, 30, 60, 90, 120, 150, 180], xlabel: '轴的角度 θ（度）', ylabel: '投影方差', m: { l: 50, b: 40 } });
  const curve = [...Array(181).keys()].map(a => [a, projVar(a)]);
  let ang = 150;
  const draw = () => {
    $('#prAng').value = Math.round(ang); $('#prAngV').textContent = Math.round(ang) + '°';
    const c = Math.cos(ang * deg), s = Math.sin(ang * deg), L = 3.1;
    P.clear();
    P.seg(L * s, -L * c, -L * s, L * c, { stroke: '#d9d4c5', 'stroke-dasharray': '4 4' });
    P.seg(-L * c, -L * s, L * c, L * s, { stroke: 'var(--gold)', 'stroke-width': 2.5 });
    D.forEach(([x, y]) => { const t = x * c + y * s; P.seg(x, y, t * c, t * s, { stroke: '#b9c6f5', 'stroke-width': 1 }); });
    D.forEach(([x, y]) => P.dot(x, y, { r: 4, fill: 'var(--muted)', 'fill-opacity': 0.5 }));
    D.forEach(([x, y]) => { const t = x * c + y * s; P.dot(t * c, t * s, { r: 3.5, fill: 'var(--accent)', 'fill-opacity': 0.9 }); });
    const h = P.dot(2.9 * c, 2.9 * s, { r: 10, fill: 'var(--gold)', stroke: '#fff', 'stroke-width': 2, 'fill-opacity': 1 }, P.top);
    P.draggable(h, (x, y) => { let a = Math.atan2(y, x) / deg; a = ((a % 180) + 180) % 180; ang = a; draw(); });
    const v = projVar(ang), vp = projVar((ang + 90) % 180);
    C.clear();
    C.area([[0, 0], ...curve, [180, 0]], { fill: 'var(--accent-soft)', opacity: 0.6 });
    C.line(curve, { stroke: 'var(--accent)' });
    C.seg(best, 0, best, 2, { stroke: 'var(--true)', 'stroke-dasharray': '5 4' });
    C.text(best + 2, 1.9, `最大：第一主成分 ${fmt(best, 0)}°`, { fill: 'var(--true)', 'font-size': 11 });
    C.dot(ang, v, { r: 7, fill: 'var(--gold)', 'fill-opacity': 1 });
    C.dot((ang + 90) % 180, vp, { r: 5, fill: '#fff', stroke: 'var(--gold)', 'stroke-width': 2, 'fill-opacity': 1 });
    const hit = Math.abs(((ang - best + 90) % 180 + 180) % 180 - 90) < 1.5;
    const out = $('#prOut');
    out.className = 'msg ' + (hit ? 'ok' : 'info');
    out.innerHTML = `当前轴上的投影方差 = <b>${fmt(v, 3)}</b>，占总方差 2 的 <b>${fmt(v / 2 * 100, 1)}%</b>；与它垂直的轴（空心点）= ${fmt(vp, 3)}；两者之和 = ${fmt(v + vp, 3)}。` +
      (hit ? `<br>🎯 <b>找到了！</b>这就是<b>第一主成分</b>方向，它的投影方差 ${fmt(pc.values[0], 3)} 就是第一个<b>特征值</b> λ₁，贡献率 ${fmt(pc.prop[0] * 100, 1)}%——一根轴就保留了绝大部分个体差异。` : '<br>继续转动，让橙色点爬到曲线的最高处。');
  };
  const animateTo = target => {
    const a0 = ang; let d = target - a0; if (d > 90) d -= 180; if (d < -90) d += 180;
    const t0 = performance.now();
    const step = now => { const k = Math.min(1, (now - t0) / 800); ang = ((a0 + d * ease(k)) % 180 + 180) % 180; draw(); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  $('#prAng').addEventListener('input', e => { ang = +e.target.value; draw(); });
  $('#prBest').addEventListener('click', () => animateTo(best));
  $('#prPerp').addEventListener('click', () => animateTo((ang + 90) % 180));
  draw();
})();

/* ================= §2 correlation vs compressibility ================= */
(() => {
  const rng = RNG(1102), base = Array.from({ length: 90 }, () => [rng.normal(), rng.normal()]);
  const P = Plot($('#crPlot'), { w: 380, h: 380, x: [-3.3, 3.3], y: [-3.3, 3.3], xlabel: '指标 A（标准化）', ylabel: '指标 B（标准化）', m: { l: 44, b: 40 } });
  const B = Plot($('#crBar'), { w: 310, h: 300, x: [0, 3], y: [0, 2], xticks: [], ylabel: '特征值', m: { l: 46, b: 30 } });
  const upd = () => {
    const r = +$('#crR').value; $('#crRV').textContent = fmt(r, 2);
    const D = St.standardize(base.map(([a, b]) => [a, r * a + Math.sqrt(1 - r * r) * b]));
    const pc = St.pca(D), rs = St.corr(D.map(p => p[0]), D.map(p => p[1]));
    const v1 = [pc.vectors[0][0], pc.vectors[1][0]], v2 = [pc.vectors[0][1], pc.vectors[1][1]];
    const s1 = 2 * Math.sqrt(pc.values[0]), s2 = 2 * Math.sqrt(pc.values[1]);
    P.clear();
    const ell = [...Array(73).keys()].map(k => { const t = k * 5 * deg; return [s1 * Math.cos(t) * v1[0] + s2 * Math.sin(t) * v2[0], s1 * Math.cos(t) * v1[1] + s2 * Math.sin(t) * v2[1]]; });
    P.area(ell, { fill: 'var(--accent-soft)', opacity: 0.7 });
    D.forEach(([x, y]) => P.dot(x, y, { r: 3.5, fill: 'var(--muted)', 'fill-opacity': 0.6 }));
    P.seg(-s1 * v1[0], -s1 * v1[1], s1 * v1[0], s1 * v1[1], { stroke: 'var(--accent)', 'stroke-width': 3 });
    P.seg(-s2 * v2[0], -s2 * v2[1], s2 * v2[0], s2 * v2[1], { stroke: 'var(--gold)', 'stroke-width': 3 });
    P.text(s1 * v1[0] * 1.02, s1 * v1[1] * 1.02 + 0.15, 'PC1', { fill: 'var(--accent)', 'font-weight': 700 });
    P.text(s2 * v2[0] * 1.05, s2 * v2[1] * 1.05, 'PC2', { fill: 'var(--gold)', 'font-weight': 700 });
    B.clear();
    [[1, pc.values[0], 'var(--accent)', '主成分 1'], [2, pc.values[1], 'var(--gold)', '主成分 2']].forEach(([x, v, col, lab], j) => {
      B.rect(x - 0.32, 0, x + 0.32, v, { fill: col, opacity: 0.85 });
      B.text(x, v + 0.05, `${fmt(v, 2)}（${fmt(pc.prop[j] * 100, 0)}%）`, { 'text-anchor': 'middle', 'font-weight': 700, 'font-size': 12 });
      B.text(x, -0.12, lab, { 'text-anchor': 'middle', fill: 'var(--muted)' });
    });
    B.seg(0, 1, 3, 1, { stroke: 'var(--false)', 'stroke-dasharray': '5 4' });
    B.text(2.45, 1.04, 'λ = 1', { fill: 'var(--false)', 'font-size': 11 });
    const share = pc.prop[0], out = $('#crOut');
    out.className = 'msg ' + (share >= 0.8 ? 'ok' : share >= 0.65 ? 'info' : 'warn');
    out.innerHTML = `样本相关系数 r = <b>${fmt(rs, 3)}</b><br>λ₁ = <b>${fmt(pc.values[0], 3)}</b>，λ₂ = ${fmt(pc.values[1], 3)}（λ₁ + λ₂ = ${fmt(pc.values[0] + pc.values[1], 3)}）<br>第一主成分贡献率 = <b>${fmt(share * 100, 1)}%</b>（经验公式 (1+|r|)/2 = ${fmt((1 + Math.abs(rs)) / 2 * 100, 1)}%）<br>` +
      (share >= 0.8 ? '✅ 一个主成分就能代表两个指标，浓缩效果好。' : share >= 0.65 ? '🤔 一个主成分只能代表一部分信息，需要权衡。' : '⚠️ 两指标几乎不相关，椭圆接近圆形——<b>没有可浓缩的重叠信息</b>。');
  };
  $('#crR').addEventListener('input', upd);
  $('#crZero').addEventListener('click', () => { $('#crR').value = 0; upd(); });
  $('#crHigh').addEventListener('click', () => { $('#crR').value = 0.95; upd(); });
  upd();
})();

/* ================= §3 correlation matrix of Example 9.1 ================= */
(() => {
  const R = P9.R, n = X9.length;
  const cell = (i, j) => {
    const r = R[i][j];
    if (i === j) return `<td data-exp="变量和自己的相关系数永远是 1。" style="background:#f1efe7">1</td>`;
    const p = St.corrTest(r, n).p, star = p < 0.01 ? '**' : p < 0.05 ? '*' : '';
    const bg = r > 0 ? `rgba(59,91,219,${Math.abs(r) * 0.55})` : `rgba(224,49,49,${Math.abs(r) * 0.55})`;
    return `<td data-i="${i}" data-j="${j}" style="background:${bg}" data-exp="${VN9[i]} 与 ${VN9[j]}：r = ${fmt(r, 3)}，Sig.(2-tailed) = ${fmtP(p)}${p < 0.05 ? '，<b>显著相关</b>' : '，不显著'}。${r < 0 ? '负相关：一个高时另一个倾向于低。' : ''}右图是它们的散点图。">${fmt(r, 3)}${star}</td>`;
  };
  $('#cmTable').innerHTML = `<table class="spss-out"><caption>Correlations（Pearson Correlation，N = 19）</caption>
    <tr><th></th>${VN9.map((v, j) => `<th>${v}<br>${VS9[j]}</th>`).join('')}</tr>
    ${VN9.map((v, i) => `<tr><td class="l">${v} ${VS9[i]}</td>${VN9.map((_, j) => cell(i, j)).join('')}</tr>`).join('')}
    </table><p class="muted" style="font-size:12px;margin:0">* p &lt; 0.05，** p &lt; 0.01（双侧）。蓝色 = 正相关，红色 = 负相关，颜色越深 |r| 越大。</p>`;
  bindExplain($('#cmTable'), $('#cmExp'));
  const scatter = (i, j) => {
    const xs = X9.map(r => r[j]), ys = X9.map(r => r[i]);
    const pad = (a) => { const lo = Math.min(...a), hi = Math.max(...a), d = (hi - lo) * 0.08; return [lo - d, hi + d]; };
    const P = Plot($('#cmPlot'), { w: 440, h: 330, x: pad(xs), y: pad(ys), xlabel: `${VN9[j]} ${VS9[j]}（%）`, ylabel: `${VN9[i]} ${VS9[i]}（%）`, m: { l: 56, b: 42 } });
    xs.forEach((x, k) => { const c = P.dot(x, ys[k], { r: k === 0 ? 7 : 5, fill: k === 0 ? 'var(--false)' : 'var(--accent)' }); c.classList.add('pop'); c.style.animationDelay = k * 0.02 + 's'; });
    P.text(xs[0], ys[0], '  荣丰控股', { fill: 'var(--false)', 'font-size': 11, dy: -8 });
    const r0 = St.corr(xs.slice(1), ys.slice(1));
    P.text(P.x[0] + (P.x[1] - P.x[0]) * 0.03, P.y[1] - (P.y[1] - P.y[0]) * 0.06, `r = ${fmt(St.corr(xs, ys), 3)}（去掉荣丰控股后 r = ${fmt(r0, 3)}）`, { 'font-weight': 700 });
  };
  $$('td[data-i]', $('#cmTable')).forEach(td => td.addEventListener('click', () => scatter(+td.dataset.i, +td.dataset.j)));
  scatter(1, 2);
  $('#cmKmo').textContent = fmt(St.kmo(R), 3);
  $('#cmBart').textContent = fmtP(St.bartlett(R, n).p);
})();

/* ================= §4 Total Variance Explained + scree ================= */
(() => {
  const p = P9.p;
  let m = 2;
  const bar = $('#tvBtns');
  const btns = [1, 2, 3, 4].map(k => hel('button', { class: 'btn small' + (k === m ? ' sel' : ''), onclick: () => { m = k; btns.forEach((b, j) => b.classList.toggle('sel', j + 1 === m)); render(); } }, `m = ${k}`, bar));
  const render = () => {
    const S = Plot($('#tvScree'), { w: 360, h: 280, x: [0.5, 4.5], y: [0, 2.8], xticks: [1, 2, 3, 4], xlabel: 'Component Number', ylabel: 'Eigenvalue', m: { l: 46, b: 42 } });
    S.seg(0.5, 1, 4.5, 1, { stroke: 'var(--false)', 'stroke-dasharray': '5 4' });
    S.text(3.6, 1.07, '特征值 = 1', { fill: 'var(--false)', 'font-size': 11 });
    S.line(P9.values.map((v, k) => [k + 1, v]), { stroke: 'var(--ink)' });
    S.rect(0.6, 0, m + 0.4, 2.8, { fill: 'var(--accent)', opacity: 0.07 });
    P9.values.forEach((v, k) => { S.dot(k + 1, v, { r: 7, fill: k < m ? 'var(--accent)' : '#fff', stroke: 'var(--accent)', 'stroke-width': 2, 'fill-opacity': 1 }); S.text(k + 1.12, v + 0.1, fmt(v, 3), { 'font-size': 11 }); });
    S.text(2.6, 2.55, `保留前 ${m} 个`, { fill: 'var(--accent)', 'font-weight': 700 });
    const rows = P9.values.map((v, k) => {
      const ex = k < m;
      const keyCum = k === m - 1;
      return `<tr><td>${k + 1}</td>
        <td data-exp="第 ${k + 1} 个主成分的<b>特征值</b> λ${SUB[k]} = ${fmt(v, 3)}，即它的方差（能解释几个“原始变量的量”）。${v > 1 ? '大于 1：比单个原始变量的信息还多。' : '小于 1：还不如一个原始变量的信息多。'}">${fmt(v, 3)}</td>
        <td data-exp="贡献率 = λ${SUB[k]} ÷ p = ${fmt(v, 3)} ÷ ${p} = ${pct(P9.prop[k])}%。">${pct(P9.prop[k])}</td>
        <td class="${keyCum ? 'key' : ''}" data-exp="累计贡献率：前 ${k + 1} 个主成分共解释 ${pct(P9.cum[k])}% 的总方差。${P9.cum[k] >= 0.8 ? '已达到 80%。' : '还不到 80%。'}">${pct(P9.cum[k])}</td>
        ${ex ? `<td>${fmt(v, 3)}</td><td>${pct(P9.prop[k])}</td><td class="${keyCum ? 'key' : ''}" data-exp="提取（保留）的 ${m} 个主成分的累计贡献率——<b>最该盯的数字</b>。">${pct(P9.cum[k])}</td>` : '<td></td><td></td><td></td>'}</tr>`;
    }).join('');
    const comm = P9.loadings.map(r => r.slice(0, m).reduce((s, v) => s + v * v, 0));
    $('#tvTable').innerHTML = `<table class="spss-out"><caption>Total Variance Explained</caption>
      <tr><th rowspan="2">Component</th><th colspan="3">Initial Eigenvalues</th><th colspan="3">Extraction Sums of Squared Loadings</th></tr>
      <tr><th>Total</th><th>% of Variance</th><th>Cumulative %</th><th>Total</th><th>% of Variance</th><th>Cumulative %</th></tr>${rows}</table>
      <table class="spss-out"><caption>Communalities</caption><tr><th></th><th>Initial</th><th>Extraction</th></tr>
      ${VN9.map((v, i) => `<tr><td class="l">${v}</td><td>1.000</td><td class="${comm[i] < 0.5 ? 'key' : ''}" data-exp="共同度：保留的 ${m} 个主成分提取了“${v}” ${fmt(comm[i] * 100, 1)}% 的信息（= 该行载荷的平方和）。${comm[i] < 0.5 ? '<b>低于 0.5</b>：这个变量的信息大量丢失，应考虑增加主成分。' : ''}">${fmt(comm[i], 3)}</td></tr>`).join('')}</table>`;
    bindExplain($('#tvTable'), $('#tvExp'));
    const out = $('#tvOut'), cum = P9.cum[m - 1], nEig = P9.values.filter(v => v > 1).length, low = comm.filter(c => c < 0.5).length;
    out.className = 'msg ' + (m === 2 ? 'ok' : 'warn');
    out.innerHTML = `m = ${m}：累计贡献率 <b>${pct(cum)}%</b> ${cum >= 0.8 ? '≥' : '&lt;'} 80%；特征值 &gt; 1 的成分有 ${nEig} 个；共同度 &lt; 0.5 的变量 ${low} 个。` +
      (m === 1 ? ' → 按 SPSS 默认只提 1 个，但只解释约 61%，“销售毛利率”的共同度很低——<b>信息损失太多</b>（教材 p.204 的提醒）。' :
        m === 2 ? ' → <b>教材的选择</b>：2 个主成分累计 83.695%，碎石图在第 3 个点开始变平，所有共同度 &gt; 0.7。✅' :
          ' → 信息更多，但浓缩的意义变小了：主成分越多越难解释，碎石图拐点之后的成分基本是“碎石”。');
  };
  render();
})();

/* ================= §5 component matrix, loading plot, coefficients ================= */
(() => {
  const L = P9.loadings, lam = P9.values;
  let sel = -1;
  const P = Plot($('#cmxPlot'), { w: 400, h: 380, x: [-1.15, 1.15], y: [-1.15, 1.15], xlabel: 'Component 1（载荷）', ylabel: 'Component 2（载荷）', m: { l: 48, b: 40 } });
  const draw = () => {
    P.clear();
    P.line([...Array(73).keys()].map(k => [Math.cos(k * 5 * deg), Math.sin(k * 5 * deg)]), { stroke: '#d9d4c5', 'stroke-dasharray': '4 4' });
    P.seg(-1.15, 0, 1.15, 0, { stroke: '#bbb' }); P.seg(0, -1.15, 0, 1.15, { stroke: '#bbb' });
    L.forEach((r, i) => {
      const on = i === sel, col = i === 3 ? 'var(--gold)' : 'var(--accent)';
      P.seg(0, 0, r[0], r[1], { stroke: col, 'stroke-width': on ? 5 : 2.5, opacity: sel < 0 || on ? 1 : 0.35 });
      P.dot(r[0], r[1], { r: on ? 8 : 6, fill: col, 'fill-opacity': 1 });
      P.text(r[0] + (r[0] < 0 ? -0.1 : 0.04), r[1] + 0.07, `${VS9[i]} ${VN9[i]}`, { 'font-size': 12, 'font-weight': on ? 700 : 400, 'text-anchor': r[0] < 0 ? 'end' : 'start' });
    });
  };
  $('#cmxTable').innerHTML = `<table class="spss-out"><caption>Component Matrix<sup>a</sup></caption>
    <tr><th></th><th>1</th><th>2</th></tr>
    ${L.map((r, i) => `<tr><td class="l">${VS9[i]} ${VN9[i]}</td>${[0, 1].map(j => `<td data-row="${i}" class="${Math.abs(r[j]) > 0.7 ? 'key' : ''}" data-exp="“${VN9[i]}”与第 ${j + 1} 主成分的相关系数（载荷）= ${fmt(r[j], 3)}。${Math.abs(r[j]) > 0.7 ? '<b>绝对值很大</b>：这个指标是该主成分的主要成员。' : Math.abs(r[j]) < 0.3 ? '接近 0：关系很弱。' : '中等。'}${r[j] < 0 ? '负号：该指标越高，主成分得分越低。' : ''}">${fmt(r[j], 3)}</td>`).join('')}</tr>`).join('')}
    </table><p class="muted" style="font-size:12px;margin:0">Extraction Method: Principal Component Analysis. a. 2 components extracted.</p>`;
  bindExplain($('#cmxTable'), $('#cmxExp'));
  $$('td[data-row]', $('#cmxTable')).forEach(td => td.addEventListener('click', () => { sel = +td.dataset.row; draw(); }));
  draw();
  Quiz.mcq($('#cmxName'), {
    q: '<b>小测：</b>第一主成分在 x₁、x₂、x₃ 上载荷都在 0.8 以上，第二主成分主要由 x₄ 销售毛利率构成。第一主成分最适合叫什么？',
    options: ['公司的经营能力', '公司资产的获利能力', '公司的规模大小', '载荷有正有负，无法命名'],
    answer: 1, explain: '教材 p.204：第一主成分涵盖了三个“净利”类指标，命名为“公司资产的获利能力”；第二主成分主要是销售毛利率，命名为“公司的经营能力”。',
  });
  const sq = lam.slice(0, 2).map(Math.sqrt);
  const coef = L.map(r => [r[0] / sq[0], r[1] / sq[1]]);
  const term = (c, i, first) => `${c < 0 ? ' − ' : first ? '' : ' + '}${fmt(Math.abs(c), 3)}·Zx${SUB[i]}`;
  $('#coSteps').innerHTML = `
    <div class="step msg info">① 从总方差解释表读出特征值：λ₁ = ${fmt(lam[0], 3)}，λ₂ = ${fmt(lam[1], 3)}；开平方：√λ₁ = ${fmt(sq[0], 3)}，√λ₂ = ${fmt(sq[1], 3)}。</div>
    <div class="step msg info">② 每列载荷除以本列的 √λ。例如 x₁ 在第一主成分上：${fmt(L[0][0], 3)} ÷ ${fmt(sq[0], 3)} = <b>${fmt(coef[0][0], 3)}</b>（教材：0.849/√2.438 = 0.544）。</div>
    <div class="step"><table class="spss-out"><caption>主成分系数矩阵（教材表 9.6）</caption><tr><th></th><th>1</th><th>2</th></tr>
      ${coef.map((r, i) => `<tr><td class="l">${VS9[i]} ${VN9[i]}</td><td>${fmt(r[0], 3)}</td><td>${fmt(r[1], 3)}</td></tr>`).join('')}</table></div>
    <div class="step msg ok">③ 写出主成分表达式（Zx 为标准化变量）：<br>
      <b>y₁</b> = ${coef.map((r, i) => term(r[0], i, i === 0)).join('')}<br>
      <b>y₂</b> = ${coef.map((r, i) => term(r[1], i, i === 0)).join('')}</div>`;
  Quiz.steps($('#coSteps'), $('#coNext'), $('#coAll'));
})();

/* ================= §6 composite ranking ================= */
(() => {
  const lam = P9.values, sq = lam.slice(0, 2).map(Math.sqrt);
  const coef = P9.loadings.map(r => [r[0] / sq[0], r[1] / sq[1]]);
  $('#rkFormula').innerHTML = `y = λ₁/(λ₁+λ₂)·y₁ + λ₂/(λ₁+λ₂)·y₂ = ${fmt(lam[0], 3)}/${fmt(lam[0] + lam[1], 3)}·y₁ + ${fmt(lam[1], 3)}/${fmt(lam[0] + lam[1], 3)}·y₂ = <b>${fmt(W1, 3)}·y₁ + ${fmt(W2, 3)}·y₂</b>
    <br><span class="muted">权重就是两个主成分在“已提取信息”中的份额：第一主成分信息多，说话分量也大。</span>`;
  const vals = { y: YC, y1: Y1, y2: Y2 }, names = { y: '综合得分 y', y1: 'y₁', y2: 'y₂' };
  let key = 'y';
  const n = CO9.length;
  const show = i => {
    const z = Z9[i], t = TB97[i];
    $('#rkOut').className = 'msg info';
    $('#rkOut').innerHTML = `<b>${CO9[i]}</b>：标准化值 Zx = (${z.map(v => fmt(v, 3)).join(', ')})<br>
      y₁ = ${coef.map((c, j) => `${fmt(c[0], 3)}×(${fmt(z[j], 3)})`).join(' + ')} = <b>${fmt(Y1[i], 3)}</b><br>
      y₂ = ${coef.map((c, j) => `${fmt(c[1], 3)}×(${fmt(z[j], 3)})`).join(' + ')} = <b>${fmt(Y2[i], 3)}</b><br>
      y = ${fmt(W1, 3)}×${fmt(Y1[i], 3)} + ${fmt(W2, 3)}×${fmt(Y2[i], 3)} = <b>${fmt(YC[i], 3)}</b><br>
      名次：Ry₁ = ${RK.y1[i]}，Ry₂ = ${RK.y2[i]}，Ry = <b>${RK.y[i]}</b>（教材表 9.7：${t[0]}、${t[1]}、${t[2]}）`;
  };
  const render = () => {
    const v = vals[key], ord = [...Array(n).keys()].sort((a, b) => v[b] - v[a]);
    const lo = Math.min(0, ...v), hi = Math.max(0, ...v), pad = (hi - lo) * 0.06;
    const P = Plot($('#rkPlot'), { w: 450, h: 540, x: [lo - pad, hi + pad], y: [0, n], yticks: [], xlabel: names[key], m: { l: 76, b: 40, t: 8 } });
    P.seg(0, 0, 0, n, { stroke: '#999' });
    ord.forEach((i, k) => {
      const yy = n - k - 0.5;
      const b = P.rect(0, yy - 0.36, v[i], yy + 0.36, { fill: v[i] >= 0 ? 'var(--accent)' : 'var(--false)', opacity: 0.8 });
      b.style.cursor = 'pointer'; b.classList.add('fadein'); b.style.animationDelay = k * 0.02 + 's';
      b.addEventListener('click', () => show(i));
      P.text(P.x[0], yy, `${k + 1}. ${CO9[i]}`, { 'text-anchor': 'end', dx: -6, dy: 4, 'font-size': 11 });
      P.text(v[i], yy, fmt(v[i], 2), { 'font-size': 10, fill: 'var(--muted)', dx: v[i] >= 0 ? 4 : -4, dy: 3, 'text-anchor': v[i] >= 0 ? 'start' : 'end' });
    });
    let agree = 0;
    const rows = ord.map(i => {
      const ok = RK.y1[i] === TB97[i][0] && RK.y2[i] === TB97[i][1] && RK.y[i] === TB97[i][2]; if (ok) agree++;
      return `<tr><td class="l">${CO9[i]}</td><td>${RK.y1[i]}</td><td>${RK.y2[i]}</td><td><b>${RK.y[i]}</b></td><td>${TB97[i].join(' / ')}</td><td>${ok ? '✓' : '✗'}</td></tr>`;
    }).join('');
    $('#rkTable').innerHTML = `<table class="spss-out"><caption>本页实时计算的名次 vs 教材表 9.7（${agree}/${n} 家完全一致）</caption>
      <tr><th>公司</th><th>Ry₁</th><th>Ry₂</th><th>Ry</th><th>教材 Ry₁/Ry₂/Ry</th><th></th></tr>${rows}</table>`;
  };
  $$('button[data-k]', $('#s6')).forEach(b => b.addEventListener('click', () => {
    key = b.dataset.k; $$('button[data-k]', $('#s6')).forEach(x => x.classList.toggle('sel', x === b)); render();
  }));
  render();
})();

/* ================= exercises ================= */
(() => {
  const ok = { cum: false, eig: false };
  const gen = () => {
    const rng = RNG(Math.floor(Math.random() * 1e9));
    const p = rng.int(5, 7), k = rng.int(1, 3), n = 80;
    const load = Array.from({ length: p }, () => Array.from({ length: k }, () => rng.uniform(-0.2, 0.95)));
    const X = Array.from({ length: n }, () => { const f = Array.from({ length: k }, () => rng.normal()); return load.map(l => l.reduce((s, a, j) => s + a * f[j], 0) + rng.normal(0, rng.pick([0.4, 0.6, 0.8]))); });
    const pc = St.pca(X);
    const mCum = pc.cum.findIndex(c => c >= 0.8) + 1, mEig = pc.values.filter(v => v > 1).length;
    $('#e1Table').innerHTML = `<table class="spss-out"><caption>Total Variance Explained（${p} 个指标，基于相关矩阵）</caption>
      <tr><th rowspan="2">Component</th><th colspan="3">Initial Eigenvalues</th></tr><tr><th>Total</th><th>% of Variance</th><th>Cumulative %</th></tr>
      ${pc.values.map((v, j) => `<tr><td>${j + 1}</td><td>${fmt(v, 3)}</td><td>${pct(pc.prop[j])}</td><td>${pct(pc.cum[j])}</td></tr>`).join('')}</table>`;
    ok.cum = ok.eig = false;
    const q = $('#e1Q'); q.innerHTML = '';
    const ask = (text, right, key, hint) => {
      const box = hel('div', { style: 'margin:8px 0' }, `<p style="margin:4px 0"><b>${text}</b></p>`, q);
      const bar = hel('div', { class: 'toolbar' }, '', box), msg = hel('div', { class: 'msg' }, '', box);
      for (let m = 1; m <= p; m++) hel('button', {
        class: 'btn small', onclick: e => {
          $$('button', bar).forEach(b => b.classList.remove('choice', 'right', 'wrongc'));
          if (m === right) { e.currentTarget.classList.add('choice', 'right'); msg.className = 'msg ok'; msg.textContent = '✓ 对！'; ok[key] = true; if (ok.cum && ok.eig) Progress.mark('L11E1'); }
          else { e.currentTarget.classList.add('choice', 'wrongc'); msg.className = 'msg bad'; msg.textContent = '✗ ' + hint; }
        },
      }, `${m} 个`, bar);
    };
    ask('① 按“累计贡献率 ≥ 80%”准则，至少保留几个主成分？', mCum, 'cum', '从上往下看 Cumulative % 列，找第一次 ≥ 80 的那一行。');
    ask('② 按 SPSS 默认的“特征值 > 1”准则，会提取几个主成分？', mEig, 'eig', '数一数 Total 列里大于 1 的有几个。');
  };
  $('#e1New').addEventListener('click', gen);
  gen();
})();

Quiz.tf($('#e2Box'), [
  { s: '基于相关矩阵做主成分分析时，所有特征值之和等于指标个数 p。', a: true, why: '每个标准化变量方差为 1，总方差 = p，旋转坐标轴不改变总方差。' },
  { s: 'SPSS 成分矩阵（Component Matrix）中的数字可以直接当作主成分表达式的系数。', a: false, why: '那是载荷（相关系数），要除以 √特征值 才是系数。' },
  { s: '各指标两两几乎不相关时，主成分分析的降维效果最好。', a: false, why: '恰恰相反：不相关就没有重叠信息，每个主成分只能代表约 1/p 的信息。' },
  { s: '主成分之间互不相关。', a: true, why: '它们是互相垂直的坐标轴，这也是主成分回归能消除多重共线性的原因。' },
  { s: '累计贡献率已经超过 80%，就不必再看共同度了。', a: false, why: '还要看每个变量的共同度：某个变量共同度很低（如 &lt; 0.5），说明它的信息没被提取，需要考虑增加主成分。' },
  { s: '综合得分 y 用各主成分的特征值占比作权重，对主成分得分加权平均。', a: true, why: '教材例 9.2：y = λ₁/(λ₁+λ₂)·y₁ + λ₂/(λ₁+λ₂)·y₂。' },
], 'L11E2');

(() => {
  const l = +fmt(P9.loadings[1][1], 3), lam = +fmt(P9.values[1], 3);
  $('#e3Q').innerHTML = `例 9.1 中，x₂ 资产净利率在第 2 主成分上的载荷为 <b>${fmt(l, 3)}</b>，第 2 个特征值 λ₂ = <b>${fmt(lam, 3)}</b>。x₂ 在第二主成分表达式 y₂ 中的系数是多少？（保留三位小数）`;
  const ans = l / Math.sqrt(lam);
  Quiz.fill($('#e3Box'), { answer: ans, tol: 0.006, placeholder: '例如 0.123', prog: 'L11E3', hint: '系数 = 载荷 ÷ √特征值。', explain: `${fmt(l, 3)} ÷ √${fmt(lam, 3)} = ${fmt(l, 3)} ÷ ${fmt(Math.sqrt(lam), 3)} ≈ ${fmt(ans, 3)}，与教材表 9.6 一致。` });
})();

Quiz.sort($('#e4Box'), {
  zones: [{ id: 'yes', label: '适合做主成分分析', cls: 'c' }, { id: 'no', label: '不适合 / 用错方法', cls: 'b' }],
  items: [
    { text: '某市 12 项空气质量指标（PM2.5、PM10、SO₂…）彼此高度相关', zone: 'yes' },
    { text: '学生 8 门课成绩，想排出一个综合名次', zone: 'yes' },
    { text: '企业 10 个高度相关的财务指标，想压缩后再做回归', zone: 'yes' },
    { text: '31 个省份 6 项生活质量指标做综合评价', zone: 'yes' },
    { text: '身高、生日月份、手机尾号三个几乎不相关的变量', zone: 'no' },
    { text: '只想比较男生女生的平均身高有无差异', zone: 'no' },
    { text: '相关矩阵中所有非对角元素都接近 0', zone: 'no' },
    { text: '因变量是“买 / 不买”，想预测顾客是否购买', zone: 'no' },
  ],
  prog: 'L11E4',
});

(() => {
  const i = 12, y1 = +fmt(Y1[i], 3), y2 = +fmt(Y2[i], 3), l1 = +fmt(P9.values[0], 3), l2 = +fmt(P9.values[1], 3);
  $('#e5Q').innerHTML = `例 9.2 中，“${CO9[i]}”的主成分得分 y₁ = <b>${fmt(y1, 3)}</b>，y₂ = <b>${fmt(y2, 3)}</b>；特征值 λ₁ = ${fmt(l1, 3)}，λ₂ = ${fmt(l2, 3)}。它的综合得分 y = ？（保留三位小数）`;
  const ans = (y1 * l1 + y2 * l2) / (l1 + l2);
  Quiz.fill($('#e5Box'), { answer: ans, tol: 0.006, placeholder: '例如 0.456', prog: 'L11E5', hint: 'y = (y₁×λ₁ + y₂×λ₂) / (λ₁ + λ₂)。', explain: `(${fmt(y1, 3)}×${fmt(l1, 3)} + ${fmt(y2, 3)}×${fmt(l2, 3)}) / ${fmt(l1 + l2, 3)} ≈ ${fmt(ans, 3)}，在 19 家公司里排第 ${RK.y[i]}。` });
})();

Quiz.parsons($('#e6Box'), {
  lines: [
    'Analyze › Dimension Reduction › Factor，选入 x1–x4',
    'Extraction：勾选 Scree plot，先按“特征值>1”跑一次',
    '看总方差解释表：取累计≥80%，改 Fixed number=2 重跑',
    '读成分矩阵并命名；载荷 ÷ √特征值 = 系数',
    'Descriptives：勾选 Save standardized values',
    'Transform › Compute：算 y1、y2，再算综合得分 y',
    'Transform › Rank Cases：对 y 排名（Largest value）',
  ],
  prog: 'L11E6', explain: ' 先“决定几个主成分”，再“写表达式算得分”，最后“排名”。',
});
