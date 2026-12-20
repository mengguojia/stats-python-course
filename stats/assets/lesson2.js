// Lesson 2 · 假设检验与 t 检验
const SALARY = [57.00, 40.20, 45.00, 32.10, 36.00, 28.35, 27.75, 27.30, 40.80, 46.00, 103.75, 42.30, 21.45, 21.90, 21.90, 27.90, 24.00, 30.30, 35.10, 26.25];
const SALBEGIN = [27.00, 18.75, 21.00, 13.50, 18.75, 12.00, 14.25, 13.50, 15.00, 14.25, 27.51, 14.25, 12.00, 13.20, 9.75, 12.75, 13.50, 16.50, 16.80, 11.55];
const MALE = SALARY.slice(0, 12), FEMALE = SALARY.slice(12);

/* ================= §1 sampling machine ================= */
(() => {
  const rng = RNG(2024);
  // right-skewed population with mean exactly 36 (like salaries)
  let pop = Array.from({ length: 3000 }, () => Math.exp(rng.normal(0, 0.45)));
  const m0 = St.mean(pop); pop = pop.map(v => v / m0 * 36);
  const dots = Plot($('#smpDots'), { w: 460, h: 180, x: [0, 110], y: [0, 1], yticks: [], xlabel: '工资（千美元）', m: { l: 20, b: 40 } });
  const hist = Plot($('#smpHist'), { w: 460, h: 180, x: [20, 52], y: [0, 10], xlabel: '样本均值', m: { l: 34, b: 40 } });
  let means = [];
  const drawHist = () => {
    hist.clear();
    const bins = new Array(32).fill(0);
    means.forEach(m => { const b = Math.floor(m - 20); if (b >= 0 && b < 32) bins[b]++; });
    const top = Math.max(10, ...bins);
    hist.setDomain([20, 52], [0, top]); hist.drawAxes();
    bins.forEach((c, b) => c && hist.rect(20 + b + 0.06, 0, 21 + b - 0.06, c, { fill: 'var(--accent)', opacity: .75 }));
    hist.seg(36, 0, 36, top, { stroke: 'var(--false)', 'stroke-dasharray': '5 4' });
    $('#smpInfo').textContent = means.length ? `已抽 ${means.length} 次；样本均值的标准差 ≈ ${means.length > 1 ? fmt(St.sd(means), 2) : '—'}（理论标准误 ≈ ${fmt(St.sd(pop) / Math.sqrt(20), 2)}）` : '';
  };
  const drawOne = (s, animate) => {
    dots.clear();
    s.forEach((v, i) => { const c = dots.dot(v, 0.15 + ((i * 37) % 70) / 100, { r: 5, fill: 'var(--gold)' }); if (animate) { c.classList.add('pop'); c.style.animationDelay = i * 0.02 + 's'; } });
    const m = St.mean(s);
    dots.seg(36, 0, 36, 1, { stroke: 'var(--false)', 'stroke-dasharray': '5 4' });
    dots.seg(m, 0, m, 1, { stroke: 'var(--accent)', 'stroke-width': 3 });
    dots.text(m + 1, 0.93, `x̄ = ${fmt(m, 2)}`, { fill: 'var(--accent)', 'font-weight': 700 });
  };
  const draw = () => { const s = Array.from({ length: 20 }, () => rng.pick(pop)); means.push(St.mean(s)); return s; };
  $('#smpOne').addEventListener('click', () => { drawOne(draw(), true); drawHist(); });
  $('#smpMany').addEventListener('click', () => { let s; for (let i = 0; i < 100; i++) s = draw(); drawOne(s, false); drawHist(); });
  $('#smpReset').addEventListener('click', () => { means = []; dots.clear(); drawHist(); });
  drawHist();
})();

/* ================= §2 p-value explorer ================= */
(() => {
  const P = Plot($('#pvPlot'), { w: 760, h: 260, x: [-6, 6], y: [0, 0.42], xlabel: 't 值（H₀ 为真时 t 的分布）', ny: 4 });
  const upd = () => {
    const xb = +$('#pvMean').value, s = +$('#pvSd').value, n = +$('#pvN').value, mu0 = 36;
    $('#pvMeanV').textContent = xb.toFixed(1); $('#pvSdV').textContent = s.toFixed(1); $('#pvNV').textContent = n;
    const df = n - 1, se = s / Math.sqrt(n), t = (xb - mu0) / se, p = St.tPTwo(t, df), crit = St.tInv(0.975, df);
    P.clear();
    const xs = [...Array(241).keys()].map(i => -6 + i * 0.05);
    const T = Math.min(Math.abs(t), 6);
    const tail = (a, b) => { const pts = xs.filter(x => x >= a && x <= b).map(x => [x, St.tPdf(x, df)]); if (pts.length) P.area([[pts[0][0], 0], ...pts, [pts[pts.length - 1][0], 0]], { fill: 'var(--false)', opacity: .35 }); };
    tail(-6, -T); tail(T, 6);
    P.line(xs.map(x => [x, St.tPdf(x, df)]), { stroke: 'var(--ink)' });
    [-crit, crit].forEach(c => { P.seg(c, 0, c, 0.4, { stroke: 'var(--gold)', 'stroke-dasharray': '6 4', 'stroke-width': 2 }); });
    P.text(crit + 0.1, 0.39, `临界值 ±${fmt(crit, 2)}`, { fill: 'var(--gold)', 'font-size': 12 });
    if (Math.abs(t) <= 6) {
      P.seg(t, 0, t, 0.3, { stroke: 'var(--accent)', 'stroke-width': 3 });
      P.text(t + (t > 0 ? 0.12 : -1.6), 0.31, `t = ${fmt(t, 2)}`, { fill: 'var(--accent)', 'font-weight': 700 });
    } else P.text(t > 0 ? 3.6 : -5.9, 0.31, `t = ${fmt(t, 2)}（超出画面）`, { fill: 'var(--accent)', 'font-weight': 700 });
    const out = $('#pvOut');
    out.className = 'msg ' + (p < 0.05 ? 'ok' : 'warn');
    out.innerHTML = `H₀：μ = 36。标准误 = ${fmt(s, 1)}/√${n} = <b>${fmt(se, 3)}</b>；t = (${xb.toFixed(1)} − 36)/${fmt(se, 3)} = <b>${fmt(t, 3)}</b>，df = ${df}；
      红色阴影面积 p = <b>${fmtP(p)}</b> → ${p < 0.05 ? '<b>p &lt; 0.05，拒绝 H₀</b>：均值与 36 有显著差异。' : '<b>p ≥ 0.05，不能拒绝 H₀</b>：差异可能只是抽样运气。'}`;
  };
  ['#pvMean', '#pvSd', '#pvN'].forEach(s => $(s).addEventListener('input', upd));
  upd();
})();

/* ================= §3 one-sample ================= */
(() => {
  const P = Plot($('#t1Plot'), { w: 500, h: 200, x: [15, 110], y: [0, 1], yticks: [], xlabel: '工资（千美元）', m: { l: 20, b: 40 } });
  const upd = () => {
    const mu = +$('#t1Mu').value; $('#t1MuV').textContent = mu.toFixed(1);
    const r = St.tTest1(SALARY, mu);
    P.clear();
    SALARY.forEach((v, i) => P.dot(v, 0.2 + ((i * 41) % 50) / 100, { r: 5, fill: 'var(--gold)' }));
    const lo = r.mean - (r.diff - r.ci[0]), hi = r.mean + (r.ci[1] - r.diff);
    P.rect(lo, 0.78, hi, 0.88, { fill: 'var(--accent-soft)', stroke: 'var(--accent)' });
    P.seg(r.mean, 0.74, r.mean, 0.92, { stroke: 'var(--accent)', 'stroke-width': 3 });
    P.text(hi + 1, 0.86, `均值的 95% 置信区间 [${fmt(lo, 1)}, ${fmt(hi, 1)}]`, { fill: 'var(--accent)', 'font-size': 11 });
    P.seg(mu, 0, mu, 1, { stroke: 'var(--false)', 'stroke-width': 2, 'stroke-dasharray': '6 4' });
    P.text(mu + 1, 0.06, `μ₀ = ${mu}`, { fill: 'var(--false)', 'font-weight': 700 });
    $('#t1Table').innerHTML = `
      <table class="spss-out"><caption>One-Sample Statistics</caption>
        <tr><th></th><th>N</th><th>Mean</th><th>Std. Deviation</th><th>Std. Error Mean</th></tr>
        <tr><td class="l">工资水平</td><td>${r.n}</td><td data-exp="样本均值 x̄：20 人工资的平均数。">${fmt(r.mean, 4)}</td><td data-exp="样本标准差 S：数据的分散程度。">${fmt(r.sd, 5)}</td><td data-exp="均值的标准误 = S/√n = ${fmt(r.sd, 3)}/√20。它衡量“样本均值会因抽样而晃动多少”，是 t 值的分母。">${fmt(r.se, 5)}</td></tr>
      </table>
      <table class="spss-out"><caption>One-Sample Test（Test Value = ${mu}）</caption>
        <tr><th></th><th>t</th><th>df</th><th>Sig. (2-tailed)</th><th>Mean Difference</th><th>95% CI Lower</th><th>95% CI Upper</th></tr>
        <tr><td class="l">工资水平</td><td data-exp="t = 均值差 ÷ 标准误 = ${fmt(r.diff, 3)} ÷ ${fmt(r.se, 3)}。|t| 越大，差异越“不像运气”。">${fmt(r.t, 3)}</td>
        <td data-exp="自由度 df = n − 1 = 19。决定用哪条 t 分布曲线。">${r.df}</td>
        <td data-exp="<b>最重要的数字！</b>双侧 p 值。&lt; 0.05 → 拒绝 H₀（均值与 ${mu} 有显著差异）。">${fmtP(r.p)}</td>
        <td data-exp="均值差 = x̄ − μ₀ = ${fmt(r.mean, 3)} − ${mu}。">${fmt(r.diff, 5)}</td>
        <td data-exp="“均值差”的 95% 置信区间下限。若区间包含 0，则差异不显著——和看 Sig. 结论一致。">${fmt(r.ci[0], 4)}</td><td data-exp="“均值差”的 95% 置信区间上限。">${fmt(r.ci[1], 4)}</td></tr>
      </table>`;
    bindExplain($('#t1Table'), $('#t1Exp'));
    const out = $('#t1Out'), sig = r.p < 0.05;
    out.className = 'msg ' + (sig ? 'ok' : 'warn');
    out.innerHTML = `Sig. = ${fmtP(r.p)} ${sig ? '&lt;' : '≥'} 0.05 → ${sig ? `拒绝 H₀：平均工资与 ${mu} 千美元<b>有显著差异</b>。` : `不能拒绝 H₀：平均工资与 ${mu} 千美元<b>无显著差异</b>。`}
      注意图中：μ₀ 落在蓝色置信区间${(mu >= r.mean - (r.diff - r.ci[0]) && mu <= r.mean + (r.ci[1] - r.diff)) ? '<b>之内</b>' : '<b>之外</b>'}，两种判断方法结论一致。`;
  };
  $('#t1Mu').addEventListener('input', upd);
  upd();
})();

/* ================= §4 independent samples ================= */
(() => {
  let data = { m: MALE.slice(), f: FEMALE.slice() };
  const P = Plot($('#indPlot'), { w: 380, h: 360, x: [0, 3], y: [0, 115], xticks: [], ylabel: '工资（千美元）', m: { l: 50, b: 30 } });
  const xs = { m: 1, f: 2 };
  const render = () => {
    P.clear();
    P.text(1, 4, '男性', { 'text-anchor': 'middle', 'font-weight': 700, fill: PALETTE[0] });
    P.text(2, 4, '女性', { 'text-anchor': 'middle', 'font-weight': 700, fill: PALETTE[1] });
    ['m', 'f'].forEach((g, gi) => {
      const mu = St.mean(data[g]);
      P.seg(xs[g] - 0.35, mu, xs[g] + 0.35, mu, { stroke: PALETTE[gi], 'stroke-width': 3 });
      P.text(xs[g] + 0.37, mu + 1, fmt(mu, 1), { fill: PALETTE[gi], 'font-size': 11 });
      data[g].forEach((v, i) => {
        const c = P.dot(xs[g] + ((i % 5) - 2) * 0.09, v, { r: 6, fill: PALETTE[gi], 'fill-opacity': .8 });
        P.draggable(c, (x, y) => { data[g][i] = Math.round(y * 100) / 100; render(); });
      });
    });
    table2();
  };
  const table2 = () => {
    const r = St.tTestInd(data.m, data.f), eq = r.levene.p >= 0.05, use = eq ? r.equal : r.welch;
    const row = (lab, o, key) => `<tr><td class="l">${lab}</td>${key === 'eq' ? `<td rowspan="2" data-exp="Levene 检验的 F 值：检验“两组方差相等”。">${fmt(r.levene.F, 3)}</td><td rowspan="2" class="${eq ? '' : 'key'}" data-exp="<b>第一步看这里！</b>Levene 检验的 p 值。≥ 0.05 → 方差齐，读第一行；&lt; 0.05 → 方差不齐，读第二行。当前 = ${fmtP(r.levene.p)} → 读第${eq ? '一' : '二'}行。">${fmtP(r.levene.p)}</td>` : ''}
      <td>${fmt(o.t, 3)}</td><td>${key === 'eq' ? o.df : fmt(o.df, 3)}</td><td class="${(key === 'eq') === eq ? 'key' : ''}" data-exp="这一行的双侧 p 值。${(key === 'eq') === eq ? '<b>这就是本次该读的 Sig.</b>' : '本次不该读这一行。'}">${fmtP(o.p)}</td><td>${fmt(o.diff, 3)}</td><td>${fmt(o.se, 3)}</td><td>${fmt(o.ci[0], 3)}</td><td>${fmt(o.ci[1], 3)}</td></tr>`;
    $('#indTable').innerHTML = `
      <table class="spss-out"><caption>Group Statistics</caption>
        <tr><th>性别</th><th>N</th><th>Mean</th><th>Std. Deviation</th><th>Std. Error Mean</th></tr>
        <tr><td class="l">男性</td><td>${r.g1.n}</td><td>${fmt(r.g1.mean, 4)}</td><td>${fmt(r.g1.sd, 5)}</td><td>${fmt(r.g1.se, 5)}</td></tr>
        <tr><td class="l">女性</td><td>${r.g2.n}</td><td>${fmt(r.g2.mean, 4)}</td><td>${fmt(r.g2.sd, 5)}</td><td>${fmt(r.g2.se, 5)}</td></tr>
      </table>
      <table class="spss-out"><caption>Independent Samples Test</caption>
        <tr><th></th><th colspan="2">Levene's Test</th><th colspan="7">t-test for Equality of Means</th></tr>
        <tr><th></th><th>F</th><th>Sig.</th><th>t</th><th>df</th><th>Sig. (2-tailed)</th><th>Mean Diff.</th><th>Std. Error Diff.</th><th>95% CI Lower</th><th>Upper</th></tr>
        ${row('Equal variances assumed', r.equal, 'eq')}${row('Equal variances not assumed', r.welch, 'ne')}
      </table>`;
    bindExplain($('#indTable'), $('#indExp'));
    const out = $('#indOut'), sig = use.p < 0.05;
    out.className = 'msg ' + (sig ? 'ok' : 'warn');
    out.innerHTML = `① Levene Sig. = ${fmtP(r.levene.p)} ${eq ? '≥ 0.05，方差齐 → 读<b>第一行</b>' : '&lt; 0.05，方差不齐 → 读<b>第二行</b>'}；
      ② 该行 Sig. = ${fmtP(use.p)} → ${sig ? '男女平均工资<b>差异显著</b>。' : '男女平均工资<b>差异不显著</b>。'}`;
  };
  $('#indReset').addEventListener('click', () => { data = { m: MALE.slice(), f: FEMALE.slice() }; render(); });
  $('#indSpread').addEventListener('click', () => { const mu = St.mean(data.f); data.f = data.f.map(v => Math.max(1, Math.min(114, mu + (v - mu) * 3.5))); render(); });
  $('#indClose').addEventListener('click', () => { const mm = St.mean(data.m), mf = St.mean(data.f), mid = (mm + mf) / 2; data.m = data.m.map(v => v - (mm - mid) * 0.8); data.f = data.f.map(v => v - (mf - mid) * 0.8); render(); });
  render();
})();

/* ================= §5 paired ================= */
(() => {
  const P = Plot($('#prPlot'), { w: 500, h: 340, x: [0, 3], y: [0, 110], xticks: [], ylabel: '工资（千美元）', m: { l: 50, b: 30 } });
  const r = St.tTestPaired(SALARY, SALBEGIN), wrong = St.tTestInd(SALARY, SALBEGIN);
  let view = 1;
  const draw = () => {
    P.clear();
    if (view === 1) {
      P.setDomain([0, 3], [0, 110]); P.drawAxes();
      SALARY.forEach((v, i) => {
        const l = P.seg(1, SALBEGIN[i], 2, v, { stroke: 'var(--accent)', 'stroke-opacity': .5, 'stroke-width': 1.5 });
        l.classList.add('fadein'); l.style.animationDelay = i * 0.03 + 's';
        P.dot(1, SALBEGIN[i], { r: 4, fill: 'var(--muted)' }); P.dot(2, v, { r: 4, fill: 'var(--gold)' });
      });
      P.text(1, 3, '初始工资', { 'text-anchor': 'middle', 'font-weight': 700 }); P.text(2, 3, '目前工资', { 'text-anchor': 'middle', 'font-weight': 700 });
    } else {
      P.setDomain([0, 3], [-10, 80]); P.drawAxes();
      P.seg(0, 0, 3, 0, { stroke: 'var(--false)', 'stroke-dasharray': '6 4', 'stroke-width': 2 });
      P.text(0.1, 2, 'H₀：差值均值 = 0', { fill: 'var(--false)' });
      r.d.forEach((d, i) => { const c = P.dot(1.5 + ((i * 7) % 11 - 5) * 0.08, d, { r: 5, fill: 'var(--teal)' }); c.classList.add('pop'); c.style.animationDelay = i * 0.03 + 's'; });
      P.rect(1.0, r.ci[0], 2.0, r.ci[1], { fill: 'var(--accent)', opacity: .15 });
      P.seg(0.9, r.mean, 2.1, r.mean, { stroke: 'var(--accent)', 'stroke-width': 3 });
      P.text(2.15, r.mean, `d̄ = ${fmt(r.mean, 2)}`, { fill: 'var(--accent)', 'font-weight': 700 });
      P.text(2.15, r.ci[0] - 3, `95% CI [${fmt(r.ci[0], 1)}, ${fmt(r.ci[1], 1)}]`, { fill: 'var(--accent)', 'font-size': 11 });
    }
  };
  $('#prTable').innerHTML = `
    <table class="spss-out"><caption>Paired Samples Correlations</caption>
      <tr><th></th><th>N</th><th>Correlation</th><th>Sig.</th></tr>
      <tr><td class="l">目前工资 & 初始工资</td><td>20</td><td data-exp="两次测量的相关系数。高相关说明数据确实“成对”：起薪高的人现在工资也高。">${fmt(r.r, 3)}</td><td>${fmtP(St.corrTest(r.r, 20).p)}</td></tr>
    </table>
    <table class="spss-out"><caption>Paired Samples Test</caption>
      <tr><th></th><th>Mean</th><th>Std. Deviation</th><th>Std. Error Mean</th><th>95% CI Lower</th><th>Upper</th><th>t</th><th>df</th><th>Sig. (2-tailed)</th></tr>
      <tr><td class="l">目前 − 初始</td><td data-exp="20 个差值的平均数：平均涨了约 21 千美元。">${fmt(r.mean, 5)}</td><td data-exp="差值的标准差。">${fmt(r.sd, 5)}</td><td>${fmt(r.se, 5)}</td><td>${fmt(r.ci[0], 5)}</td><td>${fmt(r.ci[1], 5)}</td>
      <td data-exp="t = 差值均值 ÷ 差值的标准误 = ${fmt(r.mean, 3)} ÷ ${fmt(r.se, 3)}。">${fmt(r.t, 3)}</td><td>${r.df}</td><td class="key" data-exp="p 值 &lt; 0.001（SPSS 显示为 .000，意思是“小于 0.0005”，<b>不是</b>概率为零）。目前工资与初始工资差异显著。">${r.p < 0.0005 ? '.000' : fmtP(r.p)}</td></tr>
    </table>
    <div class="msg warn">如果<b>错误地</b>把这两列当成独立样本：t = ${fmt(wrong.equal.t, 3)}，自由度 ${wrong.equal.df}，标准误 ${fmt(wrong.equal.se, 3)}（配对时只有 ${fmt(r.se, 3)}）。分母变大，检验变迟钝——个体差异把信号淹没了。</div>`;
  bindExplain($('#prTable'), $('#prExp'));
  $('#prView1').addEventListener('click', () => { view = 1; $('#prView1').classList.add('sel'); $('#prView2').classList.remove('sel'); draw(); });
  $('#prView2').addEventListener('click', () => { view = 2; $('#prView2').classList.add('sel'); $('#prView1').classList.remove('sel'); draw(); });
  draw();
})();

/* ================= §6 sorting game ================= */
Quiz.sort($('#sortGame'), {
  zones: [{ id: 'one', label: '单样本 t 检验', cls: 'a' }, { id: 'ind', label: '独立样本 t 检验', cls: 'c' }, { id: 'pair', label: '配对样本 t 检验', cls: 'b' }],
  items: [
    { text: '某品牌薯片标称 100g，抽 30 包检验是否足量', zone: 'one' },
    { text: '比较男生与女生的平均身高', zone: 'ind' },
    { text: '同一批学生期中与期末成绩比较', zone: 'pair' },
    { text: '30 名病人服药前后的血压', zone: 'pair' },
    { text: '本校学生平均每天上网时间是否等于全国的 4.5 小时', zone: 'one' },
    { text: '城市与农村家庭月消费比较', zone: 'ind' },
    { text: '每位顾客分别试吃 A、B 两款蛋糕并打分', zone: 'pair' },
    { text: '使用新教学法的 A 班与传统教学的 B 班成绩比较', zone: 'ind' },
  ],
});

/* ================= exercises ================= */
Quiz.mcq($('#e1Box'), {
  q: '独立样本 t 检验得到 Sig.(2-tailed) = 0.03。下面哪种说法正确？',
  options: ['两组均值相等的概率是 3%', '有 97% 的把握认为两组均值不同', '如果两组总体均值真的相等，抽到差距这么大（或更大）的样本的概率约为 3%', '两组均值相差 3%'],
  answer: 2, explain: 'p 值是在“H₀ 为真”的条件下计算的，它不是 H₀ 本身为真的概率。', prog: 'L2E1',
});

(() => {
  const ok = { row: false, sig: false };
  let r, eq, use;
  const gen = () => {
    const rng = RNG(Math.floor(Math.random() * 1e9));
    const n1 = rng.int(10, 20), n2 = rng.int(10, 20), sd2 = rng.pick([4, 5, 12, 14]), shift = rng.pick([0, 1, 3, 5]);
    const a = Array.from({ length: n1 }, () => rng.normal(50 + shift, 5)), b = Array.from({ length: n2 }, () => rng.normal(50, sd2));
    r = St.tTestInd(a, b); eq = r.levene.p >= 0.05; use = eq ? r.equal : r.welch;
    const row = (lab, o, first) => `<tr><td class="l">${lab}</td>${first ? `<td rowspan="2">${fmt(r.levene.F, 3)}</td><td rowspan="2">${fmtP(r.levene.p)}</td>` : ''}<td>${fmt(o.t, 3)}</td><td>${first ? o.df : fmt(o.df, 2)}</td><td>${fmtP(o.p)}</td><td>${fmt(o.diff, 3)}</td></tr>`;
    $('#e2Table').innerHTML = `<table class="spss-out"><caption>Independent Samples Test（A 组 n=${n1}，B 组 n=${n2}）</caption>
      <tr><th></th><th>Levene F</th><th>Levene Sig.</th><th>t</th><th>df</th><th>Sig. (2-tailed)</th><th>Mean Diff.</th></tr>
      ${row('Equal variances assumed', r.equal, true)}${row('Equal variances not assumed', r.welch, false)}</table>`;
    ok.row = ok.sig = false;
    const q = $('#e2Q'); q.innerHTML = '';
    const ask = (text, opts, right, key) => {
      const box = hel('div', { style: 'margin:8px 0' }, `<p style="margin:4px 0"><b>${text}</b></p>`, q);
      const bar = hel('div', { class: 'toolbar' }, '', box), msg = hel('div', { class: 'msg' }, '', box);
      opts.forEach((o, i) => hel('button', {
        class: 'btn small', onclick: e => {
          $$('button', bar).forEach(b => b.classList.remove('choice', 'right', 'wrongc'));
          if (i === right) { e.currentTarget.classList.add('choice', 'right'); msg.className = 'msg ok'; msg.textContent = '✓ 对！'; ok[key] = true; if (ok.row && ok.sig) Progress.mark('L2E2'); }
          else { e.currentTarget.classList.add('choice', 'wrongc'); msg.className = 'msg bad'; msg.textContent = key === 'row' ? '✗ 先看 Levene 的 Sig. 是否 ≥ 0.05。' : '✗ 要看你选定那一行的 Sig.(2-tailed)。'; }
        },
      }, o, bar));
    };
    ask('① 应该读哪一行？', ['第一行 Equal variances assumed', '第二行 Equal variances not assumed'], eq ? 0 : 1, 'row');
    ask('② 结论是？', ['两组均值差异显著', '两组均值差异不显著'], use.p < 0.05 ? 0 : 1, 'sig');
  };
  $('#e2New').addEventListener('click', gen);
  gen();
})();

Quiz.tf($('#e3Box'), [
  { s: 'Sig. = .000 表示 p 值恰好等于 0。', a: false, why: 'SPSS 只显示三位小数，.000 表示 p &lt; 0.0005，应写成 p &lt; 0.001。' },
  { s: '样本量越大，同样的均值差越容易显著。', a: true, why: '标准误 S/√n 随 n 增大而变小，t 值随之变大。' },
  { s: '“不能拒绝 H₀”就等于“证明了两组均值相等”。', a: false, why: '没有足够证据说明不同 ≠ 证明相同，就像“证据不足”不等于“证明无罪”。' },
  { s: '比较同一组人训练前后的体重，应使用配对样本 t 检验。', a: true, why: '同一对象两次测量，数据成对相关。' },
  { s: '独立样本 t 检验中，Levene 检验 Sig. = 0.01，应该读第一行（方差相等）。', a: false, why: 'Sig. &lt; 0.05 说明方差不齐，应读第二行 Equal variances not assumed。' },
], 'L2E3');

Quiz.fill($('#e4Box'), { answer: -1.67, tol: 0.011, placeholder: '例如 2.35', explain: 't = (6.5 − 7) / (1.2/√16) = −0.5 / 0.3 ≈ −1.67。|t| 小于 t₀.₀₂₅(15) = 2.131，不显著。以后这种计算统统交给 SPSS！', prog: 'L2E4', hint: '√16 = 4，所以标准误 = 1.2 / 4。' });

Quiz.mcq($('#e5Box'), {
  options: ['p = 0，目前工资和初始工资完全不同。', '配对样本 t 检验显示，员工目前工资显著高于初始工资（平均高 20.98 千美元，t(19) = 6.40，p < 0.001）。', 't = 6.397 大于 0.05，所以显著。', '两组工资相关系数很高，所以没有差异。'],
  answer: 1, explain: '规范结论 = 方向 + 大小 + 统计量 + p 值。', prog: 'L2E5',
});
