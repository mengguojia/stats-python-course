// Lesson 5 · 相关分析
// 教材例 5.1：24 位数学家 [x1 研究成果, x2 工作时间, x3 资助额, y 年工资额]
const MATH = [[3.5, 9, 4.0, 33.2], [5.1, 18, 5.9, 38.7], [4.2, 31, 5.0, 41.4], [6.8, 25, 7.5, 39.0], [3.1, 5, 3.5, 30.1], [4.5, 25, 5.0, 38.2], [8.0, 23, 8.3, 43.3], [6.6, 39, 7.4, 42.8],
  [6.2, 7, 7.0, 34.2], [4.0, 35, 4.9, 38.0], [5.9, 33, 6.4, 40.4], [4.8, 34, 5.5, 45.2], [5.3, 20, 6.0, 40.3], [5.8, 33, 6.4, 46.8], [6.0, 13, 6.7, 37.5], [5.5, 30, 6.0, 40.7],
  [7.2, 47, 8.0, 52.9], [4.9, 11, 5.8, 31.8], [6.5, 35, 7.0, 44.1], [3.7, 21, 4.3, 33.6], [7.0, 40, 7.6, 48.0], [4.5, 23, 5.0, 35.9], [5.6, 27, 6.1, 36.8], [3.9, 15, 4.4, 35.1]];
const VN = ['研究成果', '工作时间', '资助额', '年工资额'];
const COL = j => MATH.map(r => r[j]);

// 教材 p.84 的强弱划分
function strength(r) {
  const a = Math.abs(r), k = a >= 0.8 ? 3 : a >= 0.5 ? 2 : a >= 0.3 ? 1 : 0;
  const word = ['极弱（可视为不相关）', '低度', '中度', '高度'][k];
  const dir = k === 0 ? '' : r > 0 ? '正' : '负';
  return { k, text: k === 0 ? word : `${word}${dir}相关` };
}
const stars = p => (p < 0.01 ? '**' : p < 0.05 ? '*' : '');

/* ================= §1 slider ================= */
(() => {
  let rng = RNG(51), Z = [];
  const gen = () => { Z = Array.from({ length: 80 }, () => [rng.normal(), rng.normal()]); };
  const P = Plot($('#rhoPlot'), { w: 400, h: 340, x: [-3.5, 3.5], y: [-3.5, 3.5], xlabel: 'X（标准化）', ylabel: 'Y（标准化）' });
  const clip = v => Math.max(-3.45, Math.min(3.45, v));
  const upd = () => {
    const rho = +$('#rhoS').value; $('#rhoV').textContent = rho.toFixed(2);
    const xs = Z.map(z => z[0]), ys = Z.map(z => rho * z[0] + Math.sqrt(Math.max(0, 1 - rho * rho)) * z[1]);
    const r = St.corr(xs, ys), s = strength(r);
    P.clear();
    xs.forEach((x, i) => P.dot(clip(x), clip(ys[i]), { r: 4.5, fill: r >= 0 ? 'var(--accent)' : 'var(--false)' }));
    $('#rhoOut').innerHTML = `样本相关系数 <b class="big">r = ${fmt(r, 3)}</b>　→　<b>${s.text}</b>`;
    $$('#rhoScale tbody tr').forEach(tr => { tr.style.background = +tr.dataset.k === s.k ? 'var(--gold-soft)' : ''; tr.style.fontWeight = +tr.dataset.k === s.k ? 700 : 400; });
  };
  $('#rhoS').addEventListener('input', upd);
  $('#rhoNew').addEventListener('click', () => { gen(); upd(); });
  gen(); upd();
})();

/* ================= §2 guess-r game ================= */
(() => {
  const rng = RNG(Math.floor(Math.random() * 1e9));
  const P = Plot($('#gPlot'), { w: 400, h: 340, x: [-3.5, 3.5], y: [-3.5, 3.5], xticks: [], yticks: [], m: { l: 16, b: 16 } });
  const hist = [];
  let r = 0, revealed = false;
  const clip = v => Math.max(-3.45, Math.min(3.45, v));
  const newRound = () => {
    const rho = rng.pick([-1, 1]) * Math.pow(rng.uniform(0, 1), 0.7) * 0.97;
    const Z = Array.from({ length: 40 }, () => [rng.normal(), rng.normal()]);
    const xs = Z.map(z => z[0]), ys = Z.map(z => rho * z[0] + Math.sqrt(1 - rho * rho) * z[1]);
    r = St.corr(xs, ys); revealed = false;
    P.clear();
    xs.forEach((x, i) => { const c = P.dot(clip(x), clip(ys[i]), { r: 5, fill: 'var(--teal)' }); c.classList.add('pop'); c.style.animationDelay = i * 0.01 + 's'; });
    $('#gOut').className = 'msg'; $('#gOut').textContent = '';
    $('#gReveal').disabled = false;
  };
  const showGuess = () => { $('#gGuessV').textContent = (+$('#gGuess').value).toFixed(2); };
  const drawHist = () => {
    if (!hist.length) { $('#gHist').innerHTML = ''; return; }
    const avg = St.mean(hist.map(h => Math.abs(h.g - h.r)));
    $('#gHist').innerHTML = table(null, { head: ['局', '你的猜测', '真实 r', '误差'], rows: hist.slice(-6).map((h, i) => [hist.length - Math.min(6, hist.length) + i + 1, fmt(h.g, 2), fmt(h.r, 2), fmt(Math.abs(h.g - h.r), 2)]), caption: `已玩 ${hist.length} 局，平均误差 ${fmt(avg, 3)}${hist.length >= 5 && avg < 0.1 ? ' 🏆 目测高手！' : ''}` });
  };
  $('#gGuess').addEventListener('input', showGuess);
  $('#gReveal').addEventListener('click', () => {
    if (revealed) return;
    revealed = true; $('#gReveal').disabled = true;
    const g = +$('#gGuess').value, e = Math.abs(g - r);
    hist.push({ g, r });
    const out = $('#gOut');
    out.className = 'msg ' + (e < 0.1 ? 'ok' : e < 0.25 ? 'warn' : 'bad');
    out.innerHTML = `真实 r = <b>${fmt(r, 3)}</b>（${strength(r).text}），你猜 ${fmt(g, 2)}，误差 ${fmt(e, 2)}。${e < 0.1 ? '太准了！' : e < 0.25 ? '接近了。' : (Math.sign(g) !== Math.sign(r) ? '方向猜反了，先看点云往哪边斜。' : '再观察一下点云的“胖瘦”。')}`;
    drawHist();
  });
  $('#gNext').addEventListener('click', newRound);
  showGuess(); newRound();
})();

/* ================= §3 Pearson vs Spearman ================= */
(() => {
  const BX = [1, 1.8, 2.5, 3.1, 3.9, 4.6, 5.2, 6, 6.7, 7.5, 8.2, 9], NZ = [0.6, -0.5, 0.9, -0.8, 0.3, -0.2, 0.8, -0.9, 0.4, -0.3, 0.7, -0.6];
  const presets = {
    base: () => BX.map((x, i) => [x, 0.8 * x + 1 + NZ[i]]),
    out: () => { const d = presets.base(); d[11] = [9.5, 0.3]; return d; },
    lever: () => [[1.5, 3.5], [2.2, 2], [3, 4.2], [3.4, 2.8], [4.1, 3.1], [4.8, 4.5], [5.5, 2.4], [2.6, 3.9], [3.8, 2.2], [5, 3.4], [4.4, 4.0], [9.6, 9.5]],
    curve: () => BX.map(x => [x, 0.3 + 9.4 * (x / 10) ** 5]),
    u: () => [0.5, 1.3, 2.1, 2.9, 3.7, 4.5, 5.5, 6.3, 7.1, 7.9, 8.7, 9.5].map(x => [x, 0.35 * (x - 5) ** 2 + 0.5]),
  };
  let D = presets.base(), tag = 'base';
  const P = Plot($('#psPlot'), { w: 400, h: 340, x: [0, 10], y: [0, 10], xlabel: 'X', ylabel: 'Y' });
  const R = Plot($('#psRank'), { w: 310, h: 300, x: [0, 13], y: [0, 13], xlabel: 'X 的名次', ylabel: 'Y 的名次', m: { l: 40, b: 40 } });
  const render = () => {
    const xs = D.map(d => d[0]), ys = D.map(d => d[1]);
    const rp = St.corr(xs, ys), rs = St.spearman(xs, ys), rx = St.ranks(xs), ry = St.ranks(ys);
    P.clear(); R.clear();
    // least-squares line for visual reference of "linear" fit
    const fit = St.simpleReg(xs, ys);
    P.line([[0, fit.b[0]], [10, fit.b[0] + 10 * fit.b[1]]].map(([x, y]) => [x, Math.max(-1, Math.min(11, y))]), { stroke: 'var(--accent)', 'stroke-dasharray': '6 4', 'stroke-width': 1.5, opacity: .6 });
    D.forEach((d, i) => {
      const c = P.dot(d[0], d[1], { r: 7, fill: 'var(--gold)', stroke: '#fff', 'stroke-width': 1.5, 'fill-opacity': .9 });
      P.draggable(c, (x, y) => { D[i] = [Math.round(x * 100) / 100, Math.round(y * 100) / 100]; tag = 'drag'; render(); });
      R.dot(rx[i], ry[i], { r: 5.5, fill: 'var(--meta)' });
    });
    const gap = Math.abs(rp - rs), out = $('#psOutMsg');
    out.className = 'msg ' + (gap > 0.15 ? 'warn' : 'info');
    const note = {
      base: '两者都很高且接近：数据大致在一条直线上时，两种系数几乎一样。',
      out: '一个“逆向”离群点就把 Pearson 拉低了一大截；Spearman 只看名次，下降得少一些。',
      lever: '原本几乎不相关的一团点，加上右上角<b>一个</b>极端点，Pearson 就被“造出”了中高度相关；Spearman 不受骗。',
      curve: '点完全单调上升（名次一一对应），Spearman = 1；但不是直线，Pearson 达不到 1。',
      u: 'y 完全由 x 决定，可两种系数都≈0——它们都只能发现单调关系！',
      drag: gap > 0.15 ? '两者差距明显——数据里可能有离群点或曲线关系。' : '两者接近。继续拖拖看，试着把某个点拖到很远的地方。',
    }[tag];
    out.innerHTML = `Pearson r = <b class="big">${fmt(rp, 3)}</b>　|　Spearman r<sub>s</sub> = <b class="big">${fmt(rs, 3)}</b><br>${note}`;
  };
  const use = k => { D = presets[k](); tag = k; render(); };
  $('#psReset').addEventListener('click', () => use('base'));
  $('#psOut').addEventListener('click', () => use(tag === 'out' ? 'lever' : 'out'));
  $('#psCurve').addEventListener('click', () => use('curve'));
  $('#psU').addEventListener('click', () => use('u'));
  render();
})();

/* ================= §4 correlation is not causation ================= */
(() => {
  const rng = RNG(4);
  const T = Array.from({ length: 120 }, () => rng.uniform(15, 36));
  const ICE = T.map(t => 10 + 6 * t + rng.normal(0, 16));
  const DRN = T.map(t => Math.max(0, Math.round(0.28 * t - 3.5 + rng.normal(0, 1.1))));
  const P = Plot($('#icPlot'), { w: 440, h: 340, x: [50, 270], y: [-0.5, 10], xlabel: '冰淇淋日销量（支）', ylabel: '溺水人数' });
  const color = t => { const u = (t - 15) / 21; return `rgb(${Math.round(40 + 200 * u)},${Math.round(90 + 20 * (1 - Math.abs(u - .5)))},${Math.round(220 - 190 * u)})`; };
  // causal diagram
  const dag = $('#icDag'); dag.setAttribute('viewBox', '0 0 380 150'); dag.setAttribute('width', 380); dag.setAttribute('height', 150);
  const defs = el('defs', {}, dag), mk = el('marker', { id: 'arr5', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto' }, defs);
  el('path', { d: 'M0,0 L10,5 L0,10 Z', fill: '#555' }, mk);
  const box = (x, y, t, fill) => { el('rect', { x: x - 52, y: y - 17, width: 104, height: 34, rx: 10, fill, stroke: '#555' }, dag); el('text', { x, y: y + 5, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700 }, dag).textContent = t; };
  el('line', { x1: 165, y1: 42, x2: 92, y2: 103, stroke: '#555', 'stroke-width': 2, 'marker-end': 'url(#arr5)' }, dag);
  el('line', { x1: 215, y1: 42, x2: 288, y2: 103, stroke: '#555', 'stroke-width': 2, 'marker-end': 'url(#arr5)' }, dag);
  const fake = el('line', { x1: 112, y1: 122, x2: 268, y2: 122, stroke: 'var(--false)', 'stroke-width': 2.5, 'stroke-dasharray': '6 5' }, dag);
  const fakeT = el('text', { x: 190, y: 116, 'text-anchor': 'middle', 'font-size': 13, fill: 'var(--false)', 'font-weight': 700 }, dag);
  box(190, 26, '🌡 气温', 'var(--gold-soft)'); box(60, 122, '🍦 冰淇淋', 'var(--accent-soft)'); box(320, 122, '🏊 溺水', 'var(--false-soft)');
  const upd = () => {
    const on = $('#icLayer').checked, t0 = +$('#icT').value; $('#icTV').textContent = `${fmt(t0 - 1.5, 1)}–${fmt(t0 + 1.5, 1)} ℃`;
    const inW = T.map(t => Math.abs(t - t0) <= 1.5);
    P.clear();
    T.forEach((t, i) => P.dot(ICE[i], DRN[i] + ((i * 37) % 9 - 4) * 0.035, { r: 5, fill: color(t), 'fill-opacity': !on || inW[i] ? .85 : .08 }));
    const r = St.corr(ICE, DRN), pr = St.partialCorr(ICE, DRN, T), pt = St.corrTest(pr, T.length, 1), rt = St.corrTest(r, T.length);
    let h = `全部 120 天：冰淇淋与溺水 r = <b>${fmt(r, 3)}</b>（${fmtP(rt.p) === '<.001' ? 'p &lt; .001' : 'p = ' + fmtP(rt.p)}），${strength(r).text}。<br>`;
    if (on) {
      const xi = ICE.filter((_, i) => inW[i]), yi = DRN.filter((_, i) => inW[i]);
      const rw = xi.length >= 5 && St.sd(yi) > 0 ? St.corr(xi, yi) : NaN;
      h += `气温固定在 ${fmt(t0 - 1.5, 1)}–${fmt(t0 + 1.5, 1)} ℃ 的 ${xi.length} 天里：r = <b>${isNaN(rw) ? '（点太少）' : fmt(rw, 3)}</b> → 关系基本消失！<br>`;
    }
    h += `偏相关（控制气温）r<sub>冰淇淋,溺水·气温</sub> = <b>${fmt(pr, 3)}</b>，${pBadge(pt.p)}。`;
    const out = $('#icOut'); out.className = 'msg ' + (on ? 'ok' : 'warn'); out.innerHTML = h;
    fake.setAttribute('stroke-opacity', on ? .25 : 1); fakeT.textContent = on ? '✗ 虚假相关' : '? 相关';
  };
  $('#icLayer').addEventListener('change', upd); $('#icT').addEventListener('input', upd);
  upd();
})();

/* ================= §5 partial correlation (例 5.2) ================= */
(() => {
  const P = Plot($('#pcPlot'), { w: 440, h: 340, x: [0, 1], y: [0, 1], xlabel: '', ylabel: '' });
  const residOn = (v, ctl) => ctl.length ? St.ols(MATH.map(r => ctl.map(j => r[j])), v).resid : v.map(a => a - St.mean(v));
  const lab = { svg: $('#pcPlot') };
  const draw = ctl => {
    const ex = residOn(COL(2), ctl), ey = residOn(COL(3), ctl);
    const r = St.corr(ex, ey), t = St.corrTest(r, MATH.length, ctl.length);
    const pad = (a) => { const lo = Math.min(...a), hi = Math.max(...a), d = (hi - lo) * 0.12; return [lo - d, hi + d]; };
    P.setDomain(pad(ex), pad(ey)); P.drawAxes(); P.clear();
    const fit = St.simpleReg(ex, ey);
    P.line([[P.x[0], fit.b[0] + fit.b[1] * P.x[0]], [P.x[1], fit.b[0] + fit.b[1] * P.x[1]]], { stroke: 'var(--accent)', 'stroke-dasharray': '6 4' });
    ex.forEach((x, i) => { const c = P.dot(x, ey[i], { r: 5.5, fill: 'var(--meta)' }); c.classList.add('pop'); c.style.animationDelay = i * 0.015 + 's'; });
    const cn = ctl.map(j => VN[j]).join(' + ');
    $$('text.lab', lab.svg).forEach(t => t.remove());
    el('text', { class: 'lab', x: 240, y: 334, 'text-anchor': 'middle' }, P.svg).textContent = ctl.length ? `资助额（扣除 ${cn} 后的残差）` : '资助额（减去均值）';
    el('text', { class: 'lab', x: 14, y: 150, 'text-anchor': 'middle', transform: 'rotate(-90 14 150)' }, P.svg).textContent = ctl.length ? '年工资额的残差' : '年工资额（减去均值）';
    let extra = '';
    if (ctl.length === 1) extra = `<br>用公式验算：St.partialCorr = ${fmt(St.partialCorr(COL(2), COL(3), COL(ctl[0])), 3)}（与残差法完全一致）。`;
    if (ctl.length === 2) extra = '<br>✓ 与教材表 5.3 一致：Correlation = −0.024，Significance = 0.914，df = 20。';
    const out = $('#pcOut'); out.className = 'msg ' + (t.p < 0.05 ? 'info' : 'ok');
    out.innerHTML = `${ctl.length ? `控制 <b>${cn}</b> 后的偏相关` : '简单相关'}：r = <b class="big">${fmt(r, 3)}</b>，df = ${t.df}，${pBadge(t.p)}。${extra}
      ${ctl.length === 0 ? '<br>看起来“资助越多工资越高”…点上面的按钮试试控制别的变量。' : ''}
      ${ctl.length && t.p >= 0.05 ? '<br><b>结论：</b>扣掉控制变量的影响后，资助额与年工资已没有显著关系——原来的 0.673 主要是研究成果“带出来”的。' : ''}`;
  };
  $$('#s5 [data-ctl]').forEach(b => b.addEventListener('click', () => {
    $$('#s5 [data-ctl]').forEach(x => x.classList.remove('sel')); b.classList.add('sel');
    draw(b.dataset.ctl === '' ? [] : b.dataset.ctl.split(',').map(Number));
  }));
  draw([]);
})();

/* ================= §6 correlation output tables ================= */
(() => {
  const n = MATH.length, cols = [0, 1, 2, 3].map(COL);
  const render = kind => {
    const f = kind === 'p' ? St.corr : St.spearman, lab = kind === 'p' ? 'Pearson Correlation' : 'Correlation Coefficient';
    let h = `<table class="spss-out"><caption>Correlations${kind === 's' ? "（Spearman's rho）" : ''}</caption><tr><th></th><th></th>${VN.map(v => `<th>${v}</th>`).join('')}</tr>`;
    VN.forEach((vi, i) => {
      const rs = VN.map((_, j) => (i === j ? 1 : f(cols[i], cols[j]))), ps = rs.map((r, j) => (i === j ? null : St.corrTest(r, n).p));
      h += `<tr><td class="l" rowspan="3"><b>${vi}</b></td><td class="l">${lab}</td>${rs.map((r, j) => {
        if (i === j) return `<td data-exp="变量和自己的相关永远是 1，没有信息量。">1</td>`;
        const s = strength(r);
        return `<td data-exp="${vi} 与 ${VN[j]} 的${kind === 'p' ? ' Pearson ' : ' Spearman 等级'}相关系数 = ${fmt(r, 3)}：${s.text}。${stars(ps[j]) ? `右上角 <b>${stars(ps[j])}</b> 表示在 ${stars(ps[j]) === '**' ? '0.01' : '0.05'} 水平下显著。` : '没有星号：不显著。'}${(i === 0 && j === 2) || (i === 2 && j === 0) ? '<br>⚠ 0.99 以上几乎是“同一个变量”，后面做回归会有严重共线性（第 8 课）。' : ''}">${fmt(r, 3)}${stars(ps[j])}</td>`;
      }).join('')}</tr>`;
      h += `<tr><td class="l">Sig. (2-tailed)</td>${ps.map((p, j) => (p === null ? '<td></td>' : `<td data-exp="检验 H₀：总体相关系数 ρ = 0 的双侧 p 值（教材式 5-3 的 t 检验，df = n − 2 = ${n - 2}）。${p < 0.05 ? '&lt; 0.05 → 拒绝 H₀，相关显著。' : '≥ 0.05 → 不能认为总体相关。'}${p < 0.001 ? ' 统计表常显示 .000，表示 p &lt; 0.0005。' : ''}">${p < 0.0005 ? '.000' : fmtP(p)}</td>`)).join('')}</tr>`;
      h += `<tr><td class="l">N</td>${VN.map(() => `<td>${n}</td>`).join('')}</tr>`;
    });
    h += `</table><p class="muted" style="font-size:12px;margin:0">** Correlation is significant at the 0.01 level (2-tailed).　* Correlation is significant at the 0.05 level (2-tailed).</p>`;
    $('#bvTable').innerHTML = h;
    bindExplain($('#bvTable'), $('#bvExp'));
    $('#bvExp').className = 'msg info';
    $('#bvExp').innerHTML = kind === 'p' ? '这就是教材表 5.2（数值由浏览器现算）。点黄色格子看解释。年工资与研究成果、工作时间、资助额的 r 分别为 0.667、0.859、0.673，都带 **。'
      : '同一份数据的 Spearman 结果：数值与 Pearson 略有不同，但结论一致——这份数据没有明显离群点。';
  };
  $('#bvP').addEventListener('click', () => { $('#bvP').classList.add('sel'); $('#bvS').classList.remove('sel'); render('p'); });
  $('#bvS').addEventListener('click', () => { $('#bvS').classList.add('sel'); $('#bvP').classList.remove('sel'); render('s'); });
  render('p');

  // partial correlation table (second order): via residuals on x1, x2
  const ctl = MATH.map(r => [r[0], r[1]]);
  const ey = St.ols(ctl, cols[3]).resid, ex = St.ols(ctl, cols[2]).resid;
  const pr = St.corr(ey, ex), t = St.corrTest(pr, n, 2);
  const cell = (v, e) => `<td data-exp="${e}">${v}</td>`;
  const eR = `控制研究成果和工作时间后，年工资额与资助额的<b>偏相关系数</b> = ${fmt(pr, 3)}，几乎为 0。对比简单相关 0.673，差别巨大。`;
  const eS = `偏相关的双侧 p 值 = ${fmtP(t.p)} ≥ 0.05 → 不显著：排除干扰后，资助额与年工资没有显著线性关系。`;
  const eD = `自由度 df = n − 2 − 控制变量个数 = 24 − 2 − 2 = ${t.df}。`;
  $('#ptTable').innerHTML = `<table class="spss-out"><caption>Correlations（Partial）</caption>
    <tr><th>Control Variables</th><th></th><th></th><th>年工资额</th><th>资助额</th></tr>
    <tr><td class="l" rowspan="6" data-exp="控制变量：计算偏相关前，先将它们对两个目标变量的线性影响“扣掉”。">研究成果 &amp; 工作时间</td><td class="l" rowspan="3"><b>年工资额</b></td><td class="l">Correlation</td><td>1.000</td>${cell(fmt(pr, 3), eR)}</tr>
    <tr><td class="l">Significance (2-tailed)</td><td>.</td>${cell(fmtP(t.p), eS)}</tr>
    <tr><td class="l">df</td><td>0</td>${cell(t.df, eD)}</tr>
    <tr><td class="l" rowspan="3"><b>资助额</b></td><td class="l">Correlation</td>${cell(fmt(pr, 3), eR)}<td>1.000</td></tr>
    <tr><td class="l">Significance (2-tailed)</td>${cell(fmtP(t.p), eS)}<td>.</td></tr>
    <tr><td class="l">df</td>${cell(t.df, eD)}<td>0</td></tr></table>`;
  bindExplain($('#ptTable'), $('#ptExp'));
  $('#ptOut').innerHTML = `✓ 与教材表 5.3 一致：r = ${fmt(pr, 3)}，Sig. = ${fmtP(t.p)}，df = ${t.df}。<b>结论</b>：资助额与年工资的高相关是“研究成果”这个第三变量造成的。`;
})();

/* ================= exercises ================= */
Quiz.sort($('#e1Box'), {
  zones: [{ id: 'p', label: 'Pearson 相关', cls: 'a' }, { id: 's', label: 'Spearman 等级相关', cls: 'c' }, { id: 'c', label: '列联表卡方检验（第 13 课）', cls: 'b' }],
  items: [
    { text: '成年男性的身高（cm）与体重（kg）', zone: 'p' },
    { text: '两位评委给 10 名选手排的名次', zone: 's' },
    { text: '顾客满意度（1–5 级）与回购意愿（1–5 级）', zone: 's' },
    { text: '各门店广告费（万元）与销售额（万元），散点呈直线', zone: 'p' },
    { text: '性别（男/女）与是否吸烟（是/否）', zone: 'c' },
    { text: '收入与消费，但样本里混进几位亿万富翁', zone: 's' },
    { text: '地区（东/中/西）与偏好的品牌（A/B/C）', zone: 'c' },
    { text: '学生的数学分数与物理分数（都近似正态）', zone: 'p' },
  ],
  prog: 'L5E1',
});

(() => {
  const ok = { a: false, b: false };
  const NAMES = [['广告费', '销售额', '门店数'], ['学习时长', '考试成绩', '睡眠时间'], ['气温', '用电量', '降雨量'], ['年龄', '收入', '运动时间']];
  const gen = () => {
    const rng = RNG(Math.floor(Math.random() * 1e9));
    const nm = rng.pick(NAMES), n = rng.int(12, 40);
    const c1 = rng.uniform(-0.9, 0.9), c2 = rng.uniform(-0.9, 0.9);
    const z = Array.from({ length: n }, () => [rng.normal(), rng.normal(), rng.normal()]);
    const V = [z.map(r => r[0]), z.map(r => c1 * r[0] + Math.sqrt(1 - c1 * c1) * r[1]), z.map(r => c2 * r[0] + Math.sqrt(1 - c2 * c2) * r[2])];
    const R = [0, 1, 2].map(i => [0, 1, 2].map(j => (i === j ? 1 : St.corr(V[i], V[j]))));
    const P = R.map((row, i) => row.map((r, j) => (i === j ? null : St.corrTest(r, n).p)));
    let h = `<table class="spss-out"><caption>Correlations（N = ${n}）</caption><tr><th></th><th></th>${nm.map(v => `<th>${v}</th>`).join('')}</tr>`;
    nm.forEach((v, i) => {
      h += `<tr><td class="l" rowspan="2"><b>${v}</b></td><td class="l">Pearson Correlation</td>${R[i].map((r, j) => `<td>${i === j ? '1' : fmt(r, 3) + stars(P[i][j])}</td>`).join('')}</tr>`;
      h += `<tr><td class="l">Sig. (2-tailed)</td>${P[i].map(p => `<td>${p === null ? '' : p < 0.0005 ? '.000' : fmtP(p)}</td>`).join('')}</tr>`;
    });
    $('#e2Table').innerHTML = h + '</table>';
    const pairs = [[0, 1], [0, 2], [1, 2]];
    const best = pairs.map(([i, j]) => Math.abs(R[i][j])).reduce((b, v, k, a) => (v > a[b] ? k : b), 0);
    ok.a = ok.b = false;
    const q = $('#e2Q'); q.innerHTML = '';
    const ask = (text, opts, right, key, wrongMsg) => {
      const box = hel('div', { style: 'margin:8px 0' }, `<p style="margin:4px 0"><b>${text}</b></p>`, q);
      const bar = hel('div', { class: 'toolbar' }, '', box), msg = hel('div', { class: 'msg' }, '', box);
      opts.forEach((o, i) => hel('button', {
        class: 'btn small', onclick: e => {
          $$('button', bar).forEach(b => b.classList.remove('choice', 'right', 'wrongc'));
          if (i === right) { e.currentTarget.classList.add('choice', 'right'); msg.className = 'msg ok'; msg.textContent = '✓ 对！'; ok[key] = true; if (ok.a && ok.b) Progress.mark('L5E2'); }
          else { e.currentTarget.classList.add('choice', 'wrongc'); msg.className = 'msg bad'; msg.textContent = wrongMsg; }
        },
      }, o, bar));
    };
    ask('① 哪一对变量的线性相关最强？', pairs.map(([i, j]) => `${nm[i]} 与 ${nm[j]}`), best, 'a', '✗ 比较相关系数的绝对值，负号只代表方向。');
    ask(`② ${nm[1]} 与 ${nm[2]} 的相关在 0.05 水平上显著吗？`, ['显著', '不显著'], P[1][2] < 0.05 ? 0 : 1, 'b', '✗ 看这一格对应的 Sig.(2-tailed) 是否小于 0.05（或有没有星号）。');
  };
  $('#e2New').addEventListener('click', gen);
  gen();
})();

Quiz.tf($('#e3Box'), [
  { s: 'r = −0.85 比 r = 0.60 表示的线性关系更强。', a: true, why: '强弱看绝对值，|−0.85| &gt; 0.60；负号只表示方向。' },
  { s: '两个变量的 Pearson r = 0，说明它们之间没有任何关系。', a: false, why: 'r = 0 只说明没有<b>线性</b>关系，可能存在 U 形等曲线关系（§3 的 U 形例子）。' },
  { s: '城市里医院数量与死亡人数高度正相关，说明医院导致死亡。', a: false, why: '第三变量是城市人口规模。相关 ≠ 因果。' },
  { s: '对“满意度 1–5 级”这类顺序变量，应优先使用 Spearman 等级相关。', a: true, why: 'Spearman 只用名次，适合顺序变量（教材 5.2.2）。' },
  { s: '控制 2 个变量的偏相关，n = 30 时检验的自由度为 28。', a: false, why: 'df = n − 2 − k = 30 − 2 − 2 = 26。' },
  { s: '一个离群点可以让本来几乎不相关的数据算出很高的 Pearson r。', a: true, why: '见 §3 第二次点击“拖出一个离群点”的例子；Spearman 受影响小得多。' },
], 'L5E3');

(() => {
  const ans = (0.6 - 0.5 * 0.7) / Math.sqrt((1 - 0.25) * (1 - 0.49));
  Quiz.fill($('#e4Box'), {
    answer: +ans.toFixed(2), tol: 0.011, placeholder: '例如 0.35', prog: 'L5E4',
    hint: '分子 = 0.6 − 0.5 × 0.7；分母 = √[(1 − 0.5²)(1 − 0.7²)]。',
    explain: `r = (0.6 − 0.35) / √(0.75 × 0.51) = 0.25 / ${fmt(Math.sqrt(0.75 * 0.51), 4)} ≈ ${fmt(ans, 3)}。排除学习时长后，数学与物理仍然正相关，但从 0.6 降到了约 0.40——原来的相关里有一部分是“都很用功”带来的。`,
  });
})();

Quiz.mcq($('#e5Box'), {
  options: ['资助额越多，年工资越高（r = 0.673），所以应多申请资助来涨工资。',
    '在控制研究成果和工作时间后，年工资额与资助额的偏相关很弱且不显著（r = −0.024，p = 0.914），二者的简单相关主要源于研究成果等第三变量。',
    '偏相关为负，说明资助额越多工资越低。',
    'Sig. = 0.914 &gt; 0.05，说明简单相关系数 0.673 也是不显著的。'],
  answer: 1, explain: '偏相关回答“排除干扰后还有没有关系”；−0.024 不显著，不能解读方向；简单相关本身仍是显著的，只是它“被带出来”了。', prog: 'L5E5',
});
