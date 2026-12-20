// Lesson 13 · 列联表与卡方检验
// 教材例 13.1 / 表 13.1：不同性别对啤酒偏好的调查结果
const BEER = [[352, 284, 717], [293, 133, 210]];
const BEER_R = ['男性', '女性'], BEER_C = ['淡啤酒', '普通啤酒', '黑啤酒'];
const SEGC = ['#3b5bdb', '#f08c00', '#7a4b1e', '#2f9e44', '#ae3ec9'];
const L13 = { cur: null }; // current chi-square of the §2 table, shared with §3

// Pearson chi-square (St) + likelihood ratio G² + linear-by-linear association (SPSS's three rows)
function chiFull(tab) {
  const r = St.chi2Test(tab);
  let g2 = 0, sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0;
  tab.forEach((row, i) => row.forEach((o, j) => {
    if (o > 0) g2 += 2 * o * Math.log(o / r.expected[i][j]);
    const x = i + 1, y = j + 1;
    sx += o * x; sy += o * y; sxx += o * x * x; syy += o * y * y; sxy += o * x * y;
  }));
  const N = r.N, cv = sxy - sx * sy / N, vx = sxx - sx * sx / N, vy = syy - sy * sy / N;
  const rr = cv === 0 ? 0 : cv / Math.sqrt(vx * vy);
  const lbl = (N - 1) * rr * rr;
  return { ...r, g2, g2p: St.chi2P(g2, r.df), lbl, lblp: St.chi2P(lbl, 1), cells: r.expected.flat().length };
}
const margOK = tab => tab.every(r => St.sum(r) > 0) && tab[0].every((_, j) => St.sum(tab.map(r => r[j])) > 0);
// background for a cell: red = more than expected, blue = fewer; intensity ∝ sqrt(contribution share)
function heat(o, e, c, max) {
  if (max <= 0) return 'transparent';
  const a = 0.06 + 0.6 * Math.sqrt(c / max);
  return o >= e ? `rgba(224,49,49,${a.toFixed(3)})` : `rgba(59,91,219,${a.toFixed(3)})`;
}
const pctStr = v => (v === 0 ? '.0' : (v < 1 ? v.toFixed(1).replace(/^0/, '') : v.toFixed(1)));
const footA = r => `a. ${r.lowExpected} cells (${pctStr(r.lowExpected / r.cells * 100)}%) have expected count less than 5. The minimum expected count is ${fmt(r.minExpected, 2)}.`;
const stackBar = (parts, labels, colors) => `<div class="bar">${parts.map((p, j) => `<div style="flex:0 0 ${(p * 100).toFixed(2)}%;background:${colors[j]}" title="${labels[j]} ${(p * 100).toFixed(1)}%">${p > 0.07 ? (p * 100).toFixed(0) + '%' : ''}</div>`).join('')}</div>`;

/* ================= §1 independent vs associated ================= */
(() => {
  const base = St.chi2Test(BEER);
  const upd = () => {
    const t = +$('#mixT').value; $('#mixTV').textContent = t.toFixed(2);
    const tab = BEER.map((r, i) => r.map((o, j) => base.expected[i][j] + t * (o - base.expected[i][j])));
    const r = St.chi2Test(tab);
    $('#mixTable').innerHTML = `<table class="ct"><tr><th></th>${BEER_C.map(c => `<th>${c}</th>`).join('')}<th>合计</th></tr>
      ${tab.map((row, i) => `<tr><th>${BEER_R[i]}</th>${row.map(v => `<td>${fmt(v, 0)}</td>`).join('')}<td class="tot">${fmt(r.rowSums[i], 0)}</td></tr>`).join('')}
      <tr><th>合计</th>${r.colSums.map(v => `<td class="tot">${fmt(v, 0)}</td>`).join('')}<td class="tot">${fmt(r.N, 0)}</td></tr></table>`;
    $('#mixBars').innerHTML = tab.map((row, i) => `<div class="lab">${BEER_R[i]}（行百分比）</div>${stackBar(row.map(v => v / r.rowSums[i]), BEER_C, SEGC)}`).join('') +
      `<div class="lab">全体</div>${stackBar(r.colSums.map(v => v / r.N), BEER_C, SEGC)}`;
    const mk = tab[0][2] / r.rowSums[0] * 100, fk = tab[1][2] / r.rowSums[1] * 100;
    const out = $('#mixOut'); out.className = 'msg ' + (r.p < 0.05 ? 'ok' : 'warn');
    out.innerHTML = `男性中黑啤占 <b>${fmt(mk, 1)}%</b>，女性中占 <b>${fmt(fk, 1)}%</b>。χ² = <b>${fmt(r.chi2, 3)}</b>，df = ${r.df}，p = <b>${fmtP(r.p)}</b> → ` +
      (r.chi2 < 1e-9 ? '两行构成完全相同：性别与偏好<b>完全独立</b>。' : r.p < 0.05 ? '构成差异<b>不像抽样偶然</b>，判定两变量<b>有关联</b>。' : '差异还小，<b>可能只是抽样偶然</b>。');
  };
  $('#mixT').addEventListener('input', upd);
  [['#mix0', 0], ['#mix1', 1], ['#mix15', 1.5]].forEach(([s, v]) => $(s).addEventListener('click', () => { $('#mixT').value = v; upd(); }));
  $('#mixLegend').innerHTML = BEER_C.map((c, j) => `<span><i style="background:${SEGC[j]}"></i>${c}</span>`).join('');
  upd();
})();

/* ================= §2 editable crosstab ================= */
(() => {
  const PRESETS = {
    beer: { tab: BEER, rows: BEER_R, cols: BEER_C, step: 50 },
    indep: { tab: [[60, 40, 100], [30, 20, 50]], rows: ['城市', '农村'], cols: ['包子', '面包', '粥'], step: 10 },
    small: { tab: [[6, 3], [2, 7]], rows: ['吸烟', '不吸烟'], cols: ['咳嗽', '不咳嗽'], step: 1 },
  };
  let S;
  const load = k => { const p = PRESETS[k]; S = { tab: p.tab.map(r => r.slice()), rows: p.rows.slice(), cols: p.cols.slice(), step: p.step }; setStep(p.step); render(); };
  const setStep = v => { S.step = v; $$('[data-step]').forEach(b => b.classList.toggle('sel', +b.dataset.step === v)); };
  const warn = (html, cls = 'bad') => { const w = $('#ctWarn'); w.className = 'msg ' + cls; w.innerHTML = html; };
  const render = () => {
    const r = chiFull(S.tab), C = r.expected.map((row, i) => row.map((e, j) => (S.tab[i][j] - e) ** 2 / e));
    const max = Math.max(...C.flat());
    let h = `<table class="ct"><tr><th></th>${S.cols.map(c => `<th>${c}</th>`).join('')}<th>合计</th></tr>`;
    S.tab.forEach((row, i) => {
      h += `<tr><th>${S.rows[i]}</th>`;
      row.forEach((o, j) => {
        const e = r.expected[i][j];
        h += `<td class="cell ${e < 5 ? 'low' : ''}" style="background:${heat(o, e, C[i][j], max)}"><div class="o">${o}</div><div class="e">E = ${fmt(e, 2)}</div><div class="c">贡献 ${fmt(C[i][j], 2)}</div>
          <div class="pm"><button data-i="${i}" data-j="${j}" data-d="-1">−</button><button data-i="${i}" data-j="${j}" data-d="1">+</button></div></td>`;
      });
      h += `<td class="tot">${r.rowSums[i]}</td></tr>`;
    });
    h += `<tr><th>合计</th>${r.colSums.map(v => `<td class="tot">${v}</td>`).join('')}<td class="tot">${r.N}</td></tr></table>`;
    $('#ctTable').innerHTML = h;
    $('#ctStats').innerHTML = `<table class="spss-out"><caption>实时检验结果</caption>
      <tr><th>指标</th><th>值</th></tr>
      <tr><td class="l">Pearson χ²（各格贡献之和）</td><td><b>${fmt(r.chi2, 3)}</b></td></tr>
      <tr><td class="l">df = (${S.rows.length}−1)×(${S.cols.length}−1)</td><td>${r.df}</td></tr>
      <tr><td class="l">Asymp. Sig.（p 值）</td><td class="${r.p < 0.05 ? 'key' : ''}"><b>${fmtP(r.p)}</b></td></tr>
      <tr><td class="l">Cramer's V（关联强度）</td><td>${fmt(r.cramerV, 3)}</td></tr>
      <tr><td class="l">最小期望频数</td><td>${fmt(r.minExpected, 2)}</td></tr>
      <tr><td class="l">E &lt; 5 的格子</td><td>${r.lowExpected} / ${r.cells}</td></tr></table>
      <p style="margin:6px 0">${pBadge(r.p)}</p>`;
    L13.cur = { chi2: r.chi2, df: r.df };
    const lowPct = r.lowExpected / r.cells * 100;
    if (r.lowExpected) warn(`⚠ 有 <b>${r.lowExpected}</b> 个格子（${fmt(lowPct, 1)}%）期望频数 &lt; 5${lowPct > 20 || r.minExpected < 1 ? '，<b>超过 20% 门槛</b>：χ² 近似不可靠，p 值不要轻信（见 §4）。' : '，未超过 20%，尚可接受。'}`, lowPct > 20 || r.minExpected < 1 ? 'bad' : 'warn');
    else warn(`所有期望频数都 ≥ 5，检验可信。p = ${fmtP(r.p)} → ${r.p < 0.05 ? '<b>拒绝 H₀</b>：两个变量<b>有关联</b>。' : '<b>不能拒绝 H₀</b>：没有证据表明两变量有关联。'}`, r.p < 0.05 ? 'ok' : 'info');
  };
  const tryApply = (nt, msg) => { if (!margOK(nt)) { warn(msg); return; } S.tab = nt; render(); };
  $('#ctTable').addEventListener('click', e => {
    const b = e.target.closest('button[data-d]'); if (!b) return;
    const i = +b.dataset.i, j = +b.dataset.j, d = +b.dataset.d;
    const nt = S.tab.map(r => r.slice()); nt[i][j] = Math.max(0, nt[i][j] + d * S.step);
    tryApply(nt, '每一行、每一列的合计都至少要有 1 人，否则期望频数为 0、无法计算。换个格子减吧。');
  });
  $$('[data-preset]').forEach(b => b.addEventListener('click', () => { $$('[data-preset]').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); load(b.dataset.preset); }));
  $$('[data-step]').forEach(b => b.addEventListener('click', () => setStep(+b.dataset.step)));
  $('#ctAddR').addEventListener('click', () => { if (S.tab.length >= 4) return warn('最多 4 行。', 'warn'); S.tab.push(S.tab[S.tab.length - 1].slice()); S.rows.push('新行' + S.tab.length); render(); });
  $('#ctDelR').addEventListener('click', () => { if (S.tab.length <= 2) return warn('列联表至少要 2 行。', 'warn'); S.tab.pop(); S.rows.pop(); tryApply(S.tab, '删除后某列合计为 0，无法计算。'); });
  $('#ctAddC').addEventListener('click', () => { if (S.cols.length >= 5) return warn('最多 5 列。', 'warn'); S.tab.forEach(r => r.push(r[r.length - 1])); S.cols.push('新列' + S.cols.length + 1); S.cols[S.cols.length - 1] = '新列' + S.cols.length; render(); });
  $('#ctDelC').addEventListener('click', () => { if (S.cols.length <= 2) return warn('列联表至少要 2 列。', 'warn'); S.tab.forEach(r => r.pop()); S.cols.pop(); tryApply(S.tab, '删除后某行合计为 0，无法计算。'); });
  $('#ctX10').addEventListener('click', () => { if (Math.max(...S.tab.flat()) > 20000) return warn('数字已经很大了，不再放大。', 'warn'); tryApply(S.tab.map(r => r.map(v => v * 10)), ''); });
  $('#ctD10').addEventListener('click', () => tryApply(S.tab.map(r => r.map(v => Math.round(v / 10))), '÷10 后某一行或某一列合计变成 0 了，无法计算。'));
  load('beer');
})();

/* ================= §3 chi-square distribution ================= */
(() => {
  const P = Plot($('#cqPlot'), { w: 760, h: 270, x: [0, 30], y: [0, 0.5], xlabel: 'χ² 值（H₀ 为真时 χ² 的分布）', ny: 4, yfmt: v => v.toFixed(2) });
  let ext = null; // actual chi-square brought in from §2 (may exceed the slider range)
  const upd = () => {
    const df = +$('#cqDf').value, X = ext !== null ? ext : +$('#cqX').value;
    $('#cqDfV').textContent = df; $('#cqXV').textContent = fmt(X, 2);
    const xs = [...Array(600).keys()].map(i => 0.02 + i * 0.05);
    const ys = xs.map(x => St.chi2Pdf(x, df));
    const top = df <= 2 ? 0.5 : Math.max(...ys) * 1.2;
    P.setDomain([0, 30], [0, top]); P.drawAxes(); P.clear();
    const pts = xs.filter(x => x >= X).map(x => [x, Math.min(St.chi2Pdf(x, df), top)]);
    if (pts.length) P.area([[pts[0][0], 0], ...pts, [pts[pts.length - 1][0], 0]], { fill: 'var(--false)', opacity: .35 });
    P.line(xs.map((x, i) => [x, Math.min(ys[i], top)]), { stroke: 'var(--ink)' });
    const crit = St.chi2Inv(0.95, df);
    P.seg(crit, 0, crit, top * 0.92, { stroke: 'var(--gold)', 'stroke-dasharray': '6 4', 'stroke-width': 2 });
    P.text(crit + 0.25, top * 0.9, `临界值 χ²₀.₉₅(${df}) = ${fmt(crit, 3)}`, { fill: 'var(--gold)', 'font-size': 12 });
    if (X <= 30) { P.seg(X, 0, X, top * 0.7, { stroke: 'var(--accent)', 'stroke-width': 3 }); P.text(Math.min(X + 0.25, 24), top * 0.73, `χ² = ${fmt(X, 3)}`, { fill: 'var(--accent)', 'font-weight': 700 }); }
    else P.text(19, top * 0.73, `χ² = ${fmt(X, 3)}（远在画面右侧 →）`, { fill: 'var(--accent)', 'font-weight': 700 });
    const p = St.chi2P(X, df), out = $('#cqOut');
    out.className = 'msg ' + (p < 0.05 ? 'ok' : 'warn');
    out.innerHTML = `df = ${df}，χ² = ${fmt(X, 3)}；右尾面积 p = <b>${fmtP(p)}</b>。χ² ${X >= crit ? '≥' : '&lt;'} 临界值 ${fmt(crit, 3)} ⇔ p ${p < 0.05 ? '&lt;' : '≥'} 0.05 → ${p < 0.05 ? '<b>拒绝 H₀</b>（两变量有关联）' : '<b>不能拒绝 H₀</b>'}。两种判断方法永远一致。`;
  };
  $('#cqDf').addEventListener('input', () => { ext = null; upd(); });
  $('#cqX').addEventListener('input', () => { ext = null; upd(); });
  $('#cqFrom').addEventListener('click', () => {
    need(L13.cur, '§2 table has not been rendered');
    $('#cqDf').value = Math.min(L13.cur.df, 12); $('#cqX').value = Math.min(L13.cur.chi2, 30);
    ext = L13.cur.chi2; upd();
  });
  upd();
})();

/* ================= §4 low expected counts ================= */
(() => {
  const N0 = St.sum(BEER.flat());
  const upd = () => {
    const N = +$('#lowN').value; $('#lowNV').textContent = N;
    const tab = BEER.map(r => r.map(o => Math.round(o * N / N0)));
    need(margOK(tab), 'scaled table has an empty margin');
    const r = chiFull(tab);
    $('#lowTable').innerHTML = `<table class="ct"><tr><th></th>${BEER_C.map(c => `<th>${c}</th>`).join('')}<th>合计</th></tr>
      ${tab.map((row, i) => `<tr><th>${BEER_R[i]}</th>${row.map((o, j) => `<td class="${r.expected[i][j] < 5 ? 'low' : ''}">O = <b>${o}</b><br><span class="muted" style="font-size:12px">E = ${fmt(r.expected[i][j], 2)}</span></td>`).join('')}<td class="tot">${r.rowSums[i]}</td></tr>`).join('')}
      <tr><th>合计</th>${r.colSums.map(v => `<td class="tot">${v}</td>`).join('')}<td class="tot">${r.N}</td></tr></table>`;
    const pct = r.lowExpected / r.cells * 100, ok = pct <= 20 && r.minExpected >= 1;
    $('#lowFoot').innerHTML = `<table class="spss-out"><caption>Chi-Square Tests</caption>
      <tr><th></th><th>Value</th><th>df</th><th>Asymp. Sig. (2-sided)</th></tr>
      <tr><td class="l">Pearson Chi-Square</td><td>${fmt(r.chi2, 3)}<sup>a</sup></td><td>${r.df}</td><td>${fmtP(r.p)}</td></tr>
      <tr><td class="l">N of Valid Cases</td><td>${r.N}</td><td></td><td></td></tr></table>
      <p style="font-size:13px;font-family:var(--mono);margin:4px 0;color:${r.lowExpected ? 'var(--false)' : 'var(--muted)'}">${footA(r)}</p>
      <div class="msg ${ok ? 'ok' : 'bad'}">${ok ? `✓ E &lt; 5 的格子占 ${fmt(pct, 1)}%（≤ 20%），最小期望 ${fmt(r.minExpected, 2)} ≥ 1：可以放心读 Sig.` : `✗ ${pct > 20 ? `E &lt; 5 的格子占 ${fmt(pct, 1)}%，超过 20%` : ''}${pct > 20 && r.minExpected < 1 ? '；' : ''}${r.minExpected < 1 ? `最小期望 ${fmt(r.minExpected, 2)} &lt; 1` : ''}：χ² 近似不可靠，应合并类别或增大样本。`}</div>`;
  };
  $('#lowN').addEventListener('input', upd);
  [['#lowN1989', 1989], ['#lowN60', 60], ['#lowN25', 25]].forEach(([s, v]) => $(s).addEventListener('click', () => { $('#lowN').value = v; upd(); }));
  upd();
})();

/* ================= §5 SPSS output ================= */
(() => {
  let weighted = true;
  const rows = []; BEER.forEach((r, i) => r.forEach((o, j) => rows.push([i + 1, j + 1, o])));
  const render = () => {
    $('#dvTable').innerHTML = `<tr><th></th><th>性别</th><th>啤酒偏好</th><th>频数</th></tr>` +
      rows.map((r, k) => `<tr><th>${k + 1}</th><td>${r[0]}</td><td>${r[1]}</td><td class="${weighted ? 'w' : ''}">${r[2]}</td></tr>`).join('') +
      `<tr><td colspan="4" style="text-align:right;font-family:var(--sans);color:${weighted ? 'var(--true)' : 'var(--muted)'}">${weighted ? 'Weight On（状态栏）' : '（未加权）'}</td></tr>`;
    const tab = weighted ? BEER : BEER.map(r => r.map(() => 1));
    const r = chiFull(tab);
    const crossRows = tab.map((row, i) => `
      <tr><td class="l" rowspan="3">${BEER_R[i]}</td><td class="l">Count</td>${row.map((o, j) => `<td ${i === 0 && j === 2 ? `data-exp="观测频数：男性中偏好黑啤酒的有 ${o} 人。"` : ''}>${o}</td>`).join('')}<td>${r.rowSums[i]}</td></tr>
      <tr><td class="l">Expected Count</td>${row.map((o, j) => `<td ${j === 2 ? `data-exp="期望频数 = 行合计 × 列合计 ÷ N = ${r.rowSums[i]} × ${r.colSums[j]} ÷ ${r.N} = ${fmt(r.expected[i][j], 1)}。观测 ${o} ${o > r.expected[i][j] ? '多于' : '少于'}期望——${BEER_R[i]}${o > r.expected[i][j] ? '比“独立时”更' : '比“独立时”更不'}偏好黑啤。"` : ''}>${fmt(r.expected[i][j], 1)}</td>`).join('')}<td>${fmt(r.rowSums[i], 1)}</td></tr>
      <tr><td class="l">% within 性别</td>${row.map((o, j) => `<td ${j === 2 ? `data-exp="行百分比：${BEER_R[i]}中有 ${fmt(o / r.rowSums[i] * 100, 1)}% 偏好黑啤。<b>写结论时就比较这些百分比</b>。"` : ''}>${fmt(o / r.rowSums[i] * 100, 1)}%</td>`).join('')}<td>100.0%</td></tr>`).join('');
    $('#spssOut').innerHTML = `
      <table class="spss-out"><caption>性别 * 啤酒偏好 Crosstabulation</caption>
        <tr><th colspan="2"></th>${BEER_C.map(c => `<th>${c}</th>`).join('')}<th>Total</th></tr>
        ${crossRows}
        <tr><td class="l" colspan="2">Total　Count</td>${r.colSums.map(v => `<td>${v}</td>`).join('')}<td data-exp="有效个案总数 N。${weighted ? '加权后 = 1989，和教材一致。' : '<b>只有 6！</b>SPSS 把每一行数据当成 1 个人，频数列被忽略了。'}">${r.N}</td></tr>
      </table>
      <table class="spss-out"><caption>Chi-Square Tests</caption>
        <tr><th></th><th>Value</th><th>df</th><th>Asymp. Sig. (2-sided)</th></tr>
        <tr><td class="l">Pearson Chi-Square</td><td class="key" data-exp="<b>主角！</b>皮尔逊 χ² = Σ(O−E)²/E = ${fmt(r.chi2, 3)}。上标 a 指向下方脚注（期望频数门槛）。">${fmt(r.chi2, 3)}<sup>a</sup></td><td data-exp="df = (行数−1)×(列数−1) = (2−1)×(3−1) = 2。">${r.df}</td><td class="key" data-exp="<b>最重要的数字！</b>p 值 ${fmtP(r.p)}（教材显示为 0.000）。${r.p < 0.05 ? '&lt; 0.05 → 拒绝“性别与啤酒偏好独立”，二者<b>有关联</b>。' : '≥ 0.05 → 不能拒绝独立性假设。'}">${fmtP(r.p)}</td></tr>
        <tr><td class="l">Likelihood Ratio</td><td data-exp="似然比 χ²（G² = 2ΣO·ln(O/E)）。大样本时与 Pearson χ² 几乎相同，作为参照即可；初学者读 Pearson 那一行。">${fmt(r.g2, 3)}</td><td>${r.df}</td><td>${fmtP(r.g2p)}</td></tr>
        <tr><td class="l">Linear-by-Linear Association</td><td data-exp="线性趋势检验：把类别编码当成有顺序的数字（1、2、3）。只有两个变量都是<b>有序</b>类别（如满意度低/中/高）时才有意义；啤酒类型无顺序，忽略这一行。">${fmt(r.lbl, 3)}</td><td>1</td><td>${fmtP(r.lblp)}</td></tr>
        <tr><td class="l">N of Valid Cases</td><td>${r.N}</td><td></td><td></td></tr>
      </table>
      <p style="font-size:13px;font-family:var(--mono);margin:2px 0 10px" data-exp="<b>先看脚注再看 Sig.！</b>${r.lowExpected ? '期望频数 &lt; 5 的格子太多，χ² 结果不可信。' : '0 个格子期望频数 &lt; 5，最小期望频数也远大于 5：门槛满足。'}">${footA(r)}</p>
      <table class="spss-out"><caption>Symmetric Measures</caption>
        <tr><th></th><th></th><th>Value</th><th>Approx. Sig.</th></tr>
        <tr><td class="l" rowspan="2">Nominal by Nominal</td><td class="l">Phi</td><td>${fmt(Math.sqrt(r.chi2 / r.N), 3)}</td><td>${fmtP(r.p)}</td></tr>
        <tr><td class="l">Cramer's V</td><td data-exp="Cramer's V = √(χ² / (N·(min(行,列)−1)))，取值 0~1。${fmt(r.cramerV, 3)} 属于${r.cramerV < 0.1 ? '很弱' : r.cramerV < 0.3 ? '较弱' : r.cramerV < 0.5 ? '中等' : '较强'}的关联。<b>显著 ≠ 强</b>：大样本下很弱的关联也会显著。">${fmt(r.cramerV, 3)}</td><td>${fmtP(r.p)}</td></tr>
      </table>`;
    bindExplain($('#spssOut'), $('#spssExp'));
    const m = $('#spssOutMsg');
    if (weighted) { m.className = 'msg ok'; m.innerHTML = `结论：χ²(${r.df}, N = ${r.N}) = ${fmt(r.chi2, 3)}，p &lt; 0.001，性别与啤酒偏好<b>显著相关</b>。男性更偏好黑啤（${fmt(BEER[0][2] / r.rowSums[0] * 100, 1)}% vs ${fmt(BEER[1][2] / r.rowSums[1] * 100, 1)}%），女性更偏好淡啤（${fmt(BEER[1][0] / r.rowSums[1] * 100, 1)}% vs ${fmt(BEER[0][0] / r.rowSums[0] * 100, 1)}%）。和教材表 13.5 的 90.685 / 90.065 / 89.947 完全一致。`; }
    else { m.className = 'msg bad'; m.innerHTML = `✗ 没有报错，但每一格都只算了 1 人：N = ${r.N}，χ² = ${fmt(r.chi2, 3)}，p = ${fmtP(r.p)}——结论完全错误！这就是教材说的“命令仍会执行，但结果是错误的”。`; }
  };
  $('#wOn').addEventListener('click', () => { weighted = true; $('#wOn').classList.add('sel'); $('#wOff').classList.remove('sel'); $('#spssExp').className = 'msg'; $('#spssExp').innerHTML = ''; render(); });
  $('#wOff').addEventListener('click', () => { weighted = false; $('#wOff').classList.add('sel'); $('#wOn').classList.remove('sel'); $('#spssExp').className = 'msg'; $('#spssExp').innerHTML = ''; render(); });
  render();
})();

/* ================= §6 correspondence analysis ================= */
(() => {
  // 示意数据（虚构，仿教材第 11 章引例的结构）：学历 × 投票倾向
  const R = ['中学以下', '中学', '专科', '本科', '研究生'], C = ['布什', '佩罗', '克林顿'];
  const tab = [[60, 25, 160], [190, 120, 290], [170, 125, 215], [165, 70, 150], [70, 20, 130]];
  const chi = St.chi2Test(tab), N = chi.N;
  const r = chi.rowSums.map(v => v / N), c = chi.colSums.map(v => v / N);
  const Sm = tab.map((row, i) => row.map((o, j) => (o / N - r[i] * c[j]) / Math.sqrt(r[i] * c[j])));
  const eg = St.eigSym(St.mul(St.T(Sm), Sm));
  const totIn = St.sum(eg.values);
  const F = Sm.map((row, i) => [0, 1].map(k => St.sum(row.map((s, j) => s * eg.vectors[j][k])) / Math.sqrt(r[i])));
  const G = C.map((_, j) => [0, 1].map(k => eg.vectors[j][k] * Math.sqrt(eg.values[k]) / Math.sqrt(c[j])));
  const all = [...F, ...G], ext = Math.max(...all.flat().map(Math.abs)) * 1.35;
  const P = Plot($('#caPlot'), { w: 500, h: 420, x: [-ext, ext], y: [-ext * 0.84, ext * 0.84], xlabel: `维度 1（惯量 ${fmt(eg.values[0] / totIn * 100, 1)}%）`, ylabel: `维度 2（${fmt(eg.values[1] / totIn * 100, 1)}%）`, xfmt: v => v.toFixed(2), yfmt: v => v.toFixed(2) });
  let sel = -1;
  const draw = () => {
    P.clear();
    P.seg(-ext, 0, ext, 0, { stroke: 'var(--line)' }); P.seg(0, -ext, 0, ext, { stroke: 'var(--line)' });
    G.forEach((g, j) => {
      const s = 7, x = P.sx(g[0]), y = P.sy(g[1]);
      el('polygon', { points: `${x},${y - s} ${x - s},${y + s * 0.8} ${x + s},${y + s * 0.8}`, fill: 'var(--false)' }, P.layer);
      P.text(g[0], g[1], C[j], { dx: 10, dy: 4, fill: 'var(--false)', 'font-weight': 700 });
    });
    F.forEach((f, i) => {
      const d = P.dot(f[0], f[1], { r: sel === i ? 9 : 7, fill: 'var(--accent)', 'fill-opacity': sel === i ? 1 : .75, stroke: sel === i ? 'var(--ink)' : 'none', 'stroke-width': 2, style: 'cursor:pointer' });
      d.addEventListener('click', () => { sel = i; draw(); explain(); });
      P.text(f[0], f[1], R[i], { dx: 10, dy: -6, fill: 'var(--accent)', 'font-weight': sel === i ? 700 : 400 });
    });
  };
  const explain = () => {
    const prof = tab[sel].map(o => o / chi.rowSums[sel]);
    $('#caBars').innerHTML = `<div class="lab">${R[sel]} 的投票构成</div>${stackBar(prof, C, SEGC)}<div class="lab">全体平均构成</div>${stackBar(c, C, SEGC)}`;
    const ratio = prof.map((p, j) => p / c[j]); let jm = 0; ratio.forEach((v, j) => { if (v > ratio[jm]) jm = j; });
    $('#caOut').className = 'msg info';
    $('#caOut').innerHTML = `${R[sel]}：投给<b>${C[jm]}</b>的比例 ${fmt(prof[jm] * 100, 1)}%，高于平均的 ${fmt(c[jm] * 100, 1)}%（是平均的 ${fmt(ratio[jm], 2)} 倍），所以图上它被“拉向”${C[jm]}。离原点越远 = 构成越偏离平均；靠近原点 = 和平均差不多。`;
  };
  $('#caTable').innerHTML = `<table class="spss-out"><caption>先做卡方检验（示意数据）</caption><tr><th>Pearson χ²</th><th>df</th><th>Sig.</th><th>总惯量 = χ²/N</th></tr>
    <tr><td>${fmt(chi.chi2, 3)}</td><td>${chi.df}</td><td>${fmtP(chi.p)}</td><td>${fmt(totIn, 4)}</td></tr></table>`;
  $('#caBars').innerHTML = `<p class="muted" style="font-size:13px">↖ 点击图上蓝色的学历点</p><div class="legend">${C.map((x, j) => `<span><i style="background:${SEGC[j]}"></i>${x}</span>`).join('')}</div>`;
  draw();
})();

/* ================= §7 canonical correlation diagrams ================= */
(() => {
  const svg = $('#ccPlot'), W = 760, H = 250;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('width', W); svg.setAttribute('height', H);
  const box = (x, y, t, col, cls = 'pop') => {
    const g = el('g', { class: cls }, svg);
    el('rect', { x: x - 58, y: y - 17, width: 116, height: 34, rx: 8, fill: '#fff', stroke: col, 'stroke-width': 2 }, g);
    const tx = el('text', { x, y: y + 5, 'text-anchor': 'middle', 'font-size': 14, fill: col }, g); tx.textContent = t;
    return g;
  };
  const oval = (x, y, t, col) => { const g = el('g', { class: 'pop' }, svg); el('ellipse', { cx: x, cy: y, rx: 46, ry: 26, fill: col, 'fill-opacity': .15, stroke: col, 'stroke-width': 2 }, g); const tx = el('text', { x, y: y + 6, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 700, fill: col }, g); tx.textContent = t; };
  const line = (x1, y1, x2, y2, a = {}) => el('line', Object.assign({ x1, y1, x2, y2, stroke: 'var(--muted)', 'stroke-width': 1.5, class: 'fadein' }, a), svg);
  const label = (x, y, t, a = {}) => { const tx = el('text', Object.assign({ x, y, 'text-anchor': 'middle', 'font-size': 14, fill: 'var(--ink)', 'font-weight': 700 }, a), svg); tx.textContent = t; };
  const XS = ['研发人员', '研发经费', '基础设施'], YS = ['专利数', '科技论文', '新产品'];
  const X = '#3b5bdb', Y = '#2f9e44';
  const msgs = {
    1: '<b>简单相关</b>（第 5 章）：一个变量对一个变量，例如“研发经费”与“专利数”，用 Pearson r 衡量。',
    2: '<b>复相关</b>（第 6 章，回归的 R）：多个变量一起对<b>一个</b>变量，例如三个投入指标共同解释“专利数”，多元回归里的 R 就是复相关系数。',
    3: '<b>典型相关</b>（第 12 章）：<b>一组</b>对<b>一组</b>。先在投入组里造一个加权综合变量 U，在产出组里造 V，挑权重让 corr(U, V) 最大。U、V 叫<b>典型变量</b>，它们的相关叫<b>典型相关系数</b>。还可以继续找第二对（与第一对不相关）……',
  };
  const draw = m => {
    svg.innerHTML = '';
    if (m === 1) { box(200, 125, XS[1], X); box(560, 125, YS[0], Y); line(258, 125, 502, 125, { 'stroke-width': 3, stroke: 'var(--accent)' }); label(380, 112, '简单相关 r'); }
    if (m === 2) { XS.forEach((t, i) => { box(180, 55 + i * 70, t, X); line(238, 55 + i * 70, 502, 125, { 'marker-end': '' }); }); box(560, 125, YS[0], Y); label(380, 100, '复相关 R'); }
    if (m === 3) {
      XS.forEach((t, i) => { box(90, 55 + i * 70, t, X); line(148, 55 + i * 70, 244, 125); });
      YS.forEach((t, i) => { box(670, 55 + i * 70, t, Y); line(612, 55 + i * 70, 516, 125); });
      oval(290, 125, 'U₁', X); oval(470, 125, 'V₁', Y);
      line(336, 125, 424, 125, { 'stroke-width': 4, stroke: 'var(--false)' }); label(380, 105, '典型相关', { fill: 'var(--false)' }); label(380, 158, '最大化 corr(U₁,V₁)', { 'font-size': 12, 'font-weight': 400, fill: 'var(--muted)' });
      label(290, 220, '投入组的综合变量', { 'font-size': 12, 'font-weight': 400, fill: X }); label(470, 220, '产出组的综合变量', { 'font-size': 12, 'font-weight': 400, fill: Y });
    }
    $('#ccOut').innerHTML = msgs[m];
  };
  $$('[data-cc]').forEach(b => b.addEventListener('click', () => { $$('[data-cc]').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); draw(+b.dataset.cc); }));
  draw(1);
  Quiz.sort($('#ccSort'), {
    zones: [{ id: 'chi', label: '列联表卡方检验', cls: 'a' }, { id: 'ca', label: '对应分析', cls: 'c' }, { id: 'cc', label: '典型相关分析', cls: 'b' }],
    items: [
      { text: '性别与是否支持某项政策有没有关联（要一个 p 值）', zone: 'chi' },
      { text: '吸烟与否和是否患慢性支气管炎是否独立', zone: 'chi' },
      { text: '把 8 个手机品牌和 6 个形象词画在一张图上，看各品牌给人什么印象', zone: 'ca' },
      { text: '31 个省份与 4 类收入来源的对应关系，画成一张定位图', zone: 'ca' },
      { text: '3 个财政政策指标与 3 个经济增长指标之间的整体相关', zone: 'cc' },
      { text: '一组身体素质指标与一组运动成绩指标之间的关系', zone: 'cc' },
    ],
  });
})();

/* ================= exercises ================= */
Quiz.fill($('#e1Box'), { answer: +St.chi2Test(BEER).expected[1][0].toFixed(2), tol: 0.06, placeholder: '例如 123.45', explain: `E = 636 × 645 ÷ 1989 ≈ ${fmt(St.chi2Test(BEER).expected[1][0], 2)}。实际观测到 293 人，比期望多约 87 人——女性明显更偏好淡啤酒。`, prog: 'L13E1', hint: '期望频数 = 行合计 × 列合计 ÷ 总数。' });

(() => {
  const ok = { trust: false, concl: false };
  const ROWS = ['大一', '大二', '大三', '大四'], COLS = ['几乎不运动', '每周 1–2 次', '每周 3 次以上'];
  const gen = () => {
    const rng = RNG(Math.floor(Math.random() * 1e9));
    const nr = rng.pick([3, 4]), N = rng.pick([30, 40, 50, 300, 400, 500]), eff = rng.pick([0, 0, 0.6, 1]);
    const base = [0.35, 0.4, 0.25];
    let tab;
    do {
      tab = Array.from({ length: nr }, () => [0, 0, 0]);
      for (let k = 0; k < N; k++) {
        const i = rng.int(0, nr - 1), tilt = eff * (i / (nr - 1) - 0.5);
        const pr = [base[0] + tilt * 0.3, base[1], base[2] - tilt * 0.3];
        const u = rng.next(); tab[i][u < pr[0] ? 0 : u < pr[0] + pr[1] ? 1 : 2]++;
      }
    } while (!margOK(tab));
    const r = chiFull(tab), pct = r.lowExpected / r.cells * 100, trust = pct <= 20 && r.minExpected >= 1;
    $('#e2Table').innerHTML = `<table class="spss-out"><caption>年级 * 运动频率 Crosstabulation（Count）</caption>
      <tr><th></th>${COLS.map(c => `<th>${c}</th>`).join('')}<th>Total</th></tr>
      ${tab.map((row, i) => `<tr><td class="l">${ROWS[i]}</td>${row.map(v => `<td>${v}</td>`).join('')}<td>${r.rowSums[i]}</td></tr>`).join('')}
      <tr><td class="l">Total</td>${r.colSums.map(v => `<td>${v}</td>`).join('')}<td>${r.N}</td></tr></table>
      <table class="spss-out"><caption>Chi-Square Tests</caption><tr><th></th><th>Value</th><th>df</th><th>Asymp. Sig. (2-sided)</th></tr>
      <tr><td class="l">Pearson Chi-Square</td><td>${fmt(r.chi2, 3)}<sup>a</sup></td><td>${r.df}</td><td>${fmtP(r.p)}</td></tr>
      <tr><td class="l">Likelihood Ratio</td><td>${fmt(r.g2, 3)}</td><td>${r.df}</td><td>${fmtP(r.g2p)}</td></tr>
      <tr><td class="l">N of Valid Cases</td><td>${r.N}</td><td></td><td></td></tr></table>
      <p style="font-size:13px;font-family:var(--mono);margin:2px 0">${footA(r)}</p>`;
    ok.trust = ok.concl = false;
    const q = $('#e2Q'); q.innerHTML = '';
    const ask = (text, opts, right, key, bad) => {
      const bx = hel('div', { style: 'margin:8px 0' }, `<p style="margin:4px 0"><b>${text}</b></p>`, q);
      const bar = hel('div', { class: 'toolbar' }, '', bx), msg = hel('div', { class: 'msg' }, '', bx);
      opts.forEach((o, i) => hel('button', {
        class: 'btn small', onclick: e => {
          $$('button', bar).forEach(b => b.classList.remove('choice', 'right', 'wrongc'));
          if (i === right) { e.currentTarget.classList.add('choice', 'right'); msg.className = 'msg ok'; msg.textContent = '✓ 对！'; ok[key] = true; if (ok.trust && ok.concl) Progress.mark('L13E2'); }
          else { e.currentTarget.classList.add('choice', 'wrongc'); msg.className = 'msg bad'; msg.textContent = bad; }
        },
      }, o, bar));
    };
    ask('① 这次卡方检验的结果可信吗？', ['可信：期望频数门槛满足', '不可信：期望频数过小的格子太多'], trust ? 0 : 1, 'trust', '✗ 看脚注 a：E < 5 的格子是否超过 20%，最小期望频数是否 < 1。');
    ask('② 结论是？', ['年级与运动频率有显著关联', '没有证据表明两者有关联', '不能直接下结论：应合并类别或扩大样本'], trust ? (r.p < 0.05 ? 0 : 1) : 2, 'concl', '✗ 先确认可信，再看 Pearson Chi-Square 的 Sig.。');
  };
  $('#e2New').addEventListener('click', gen);
  gen();
})();

Quiz.tf($('#e3Box'), [
  { s: '卡方独立性检验的原假设 H₀ 是“两个分类变量相互独立（无关联）”。', a: true, why: '教材 p.266：H₀：pᵢⱼ = pᵢ·p·ⱼ，即独立。' },
  { s: 'χ² 值可以是负数，负值表示两个变量负相关。', a: false, why: 'χ² 是平方项之和，永远 ≥ 0；它只衡量“偏离独立”的程度，没有方向。' },
  { s: '某一格的观测频数为 0，就一定不能做卡方检验。', a: false, why: '门槛看的是期望频数 E，不是观测频数 O。' },
  { s: '百分比构成不变、样本量扩大 10 倍，χ² 也大约扩大 10 倍。', a: true, why: '每格 (O−E)²/E 都随 N 同比例放大。所以大样本下很小的差异也会显著，要配合 Cramer\'s V 看强弱。' },
  { s: '卡方检验显著，说明“性别导致了啤酒偏好不同”。', a: false, why: '卡方检验只说明“有关联”，关联 ≠ 因果。' },
  { s: '对应分析能给出“关联是否显著”的 p 值。', a: false, why: '对应分析是描述性方法，只画图不检验；显著性要靠卡方检验。' },
], 'L13E3');

Quiz.fill($('#e4Box'), { answer: 12, tol: 0, placeholder: '整数', explain: 'df = (4 − 1) × (5 − 1) = 3 × 4 = 12。', prog: 'L13E4', hint: 'df = (行数 − 1) × (列数 − 1)。' });

Quiz.mcq($('#e5Box'), {
  q: '把例 13.1 的汇总表（6 行，每行一种“性别 × 偏好”组合，外加一列“频数”）录入 SPSS 后，<b>没做 Weight Cases</b> 就直接跑 Crosstabs，会发生什么？',
  options: ['SPSS 报错，拒绝运行', '结果正确，只是运行慢一些', '命令照常执行，但每行只算 1 个人，N = 6，结果完全错误', 'SPSS 会自动识别“频数”列并加权'],
  answer: 2, explain: '教材 p.267 特别提醒：这一步“至关重要”，否则命令仍会执行但结果错误。§5 里切换开关就能看到 N 变成 6。', prog: 'L13E5',
});

Quiz.mcqList($('#e6Box'), [
  { q: '比较男生与女生的平均每月生活费是否不同。', options: ['独立样本 t 检验', '列联表卡方检验', '对应分析', '典型相关分析'], answer: 0, explain: '生活费是数值变量，比较两组均值 → t 检验。' },
  { q: '调查“专业类别（文/理/工）”与“是否打算考研（是/否）”是否有关。', options: ['独立样本 t 检验', '列联表卡方检验', '对应分析', '典型相关分析'], answer: 1, explain: '两个分类变量是否关联 → 卡方检验。' },
  { q: '想把 10 个奶茶品牌和 6 种口味印象画在一张图上，直观看各品牌的定位。', options: ['独立样本 t 检验', '列联表卡方检验', '对应分析', '典型相关分析'], answer: 2, explain: '类别多、想要“地图” → 对应分析。' },
  { q: '研究“家庭背景”一组指标（父母学历、收入、藏书量）与“学业表现”一组指标（GPA、竞赛获奖、论文数）的整体关系。', options: ['独立样本 t 检验', '列联表卡方检验', '对应分析', '典型相关分析'], answer: 3, explain: '一组数值变量 ↔ 另一组数值变量 → 典型相关。' },
], 'L13E6');
