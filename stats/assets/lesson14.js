// Lesson 14 · 二元 Logistic 回归
// 教材例 13.3（表 13.9）：28 位工薪族 [年龄 x1, 月收入 x2, 性别 x3(1=男,0=女), 通勤 y(1=公交,0=自行车)]
const BUS13 = [
  [18, 850, 0, 0], [21, 1200, 0, 0], [23, 850, 0, 1], [23, 950, 0, 1], [28, 1200, 0, 1], [31, 850, 0, 0], [36, 1500, 0, 1],
  [42, 1000, 0, 1], [46, 950, 0, 1], [48, 1200, 0, 0], [55, 1800, 0, 1], [56, 2100, 0, 1], [58, 1800, 0, 1], [18, 850, 1, 0],
  [20, 1000, 1, 0], [25, 1200, 1, 0], [27, 1300, 1, 0], [28, 1500, 1, 0], [30, 950, 1, 1], [32, 1000, 1, 0], [33, 1800, 1, 0],
  [33, 1000, 1, 0], [38, 1200, 1, 0], [41, 1500, 1, 0], [45, 1800, 1, 1], [48, 1000, 1, 0], [52, 1500, 1, 1], [56, 1800, 1, 1],
];
const AGES = BUS13.map(r => r[0]);
const YBUS = BUS13.map(r => r[3]);
const LOG_AGE = St.logistic(AGES.map(a => [a]), YBUS);
const OLS_AGE = St.simpleReg(AGES, YBUS);
const LOG_FULL = St.logistic(BUS13.map(r => [r[0], r[1], r[2]]), YBUS);
const LOG_RED = St.logistic(BUS13.map(r => [r[0], r[2]]), YBUS);

/* ================= §1 Why not linear regression ================= */
(() => {
  const P = Plot($('#s1Plot'), { w: 720, h: 280, x: [0, 90], y: [-0.35, 1.35], yticks: [-0.25, 0, 0.25, 0.5, 0.75, 1, 1.25], xlabel: '年龄（岁）', ylabel: '预测值 / 坐公交概率' });
  let show = 'both';
  const render = () => {
    const xProbe = +$('#s1Age').value;
    $('#s1AgeV').textContent = xProbe + ' 岁';
    P.clear();
    // Out-of-bounds danger zones (y < 0 and y > 1)
    P.rect(0, -0.35, 90, 0, { fill: 'var(--false)', opacity: 0.08 });
    P.rect(0, 1, 90, 1.35, { fill: 'var(--false)', opacity: 0.08 });
    P.seg(0, 0, 90, 0, { stroke: '#999', 'stroke-dasharray': '4 3' });
    P.seg(0, 1, 90, 1, { stroke: '#999', 'stroke-dasharray': '4 3' });
    P.text(88, 1.18, '概率 > 1（荒谬区！）', { 'text-anchor': 'end', fill: 'var(--false)', 'font-size': 11, 'font-weight': 700 });
    P.text(88, -0.22, '概率 < 0（荒谬区！）', { 'text-anchor': 'end', fill: 'var(--false)', 'font-size': 11, 'font-weight': 700 });

    // Data points (slight vertical jitter only for overlapping ages)
    BUS13.forEach(([age, , , y], i) => {
      P.dot(age, y + ((i % 3) - 1) * 0.015, { r: 4.5, fill: y ? 'var(--false)' : 'var(--accent)', 'fill-opacity': 0.75 });
    });

    const xs = [...Array(91).keys()];
    if (show === 'both' || show === 'ols') {
      P.line(xs.map(x => [x, OLS_AGE.predict([x])]), { stroke: 'var(--false)', 'stroke-width': 2.5, 'stroke-dasharray': '7 4' });
    }
    if (show === 'both' || show === 'log') {
      P.line(xs.map(x => [x, LOG_AGE.predict([x])]), { stroke: 'var(--accent)', 'stroke-width': 3 });
    }

    // Probe line
    const yOls = OLS_AGE.predict([xProbe]), yLog = LOG_AGE.predict([xProbe]);
    P.seg(xProbe, -0.35, xProbe, 1.35, { stroke: 'var(--gold)', 'stroke-width': 2 });
    if (show === 'both' || show === 'ols') {
      const yc = Math.max(-0.33, Math.min(1.33, yOls));
      P.dot(xProbe, yc, { r: 6, fill: 'var(--false)', stroke: '#fff', 'stroke-width': 2 });
    }
    if (show === 'both' || show === 'log') {
      P.dot(xProbe, yLog, { r: 6, fill: 'var(--accent)', stroke: '#fff', 'stroke-width': 2 });
    }

    const bad = yOls < 0 || yOls > 1;
    const msg = $('#s1Msg');
    msg.className = 'msg ' + (bad ? 'bad' : 'info');
    msg.innerHTML = `在 <b>年龄 = ${xProbe} 岁</b>处：线性回归预测 <b>${fmt(yOls, 3)}</b>（${bad ? '<b>已经冲出 [0, 1] 边界，根本不是合法概率！</b>' : '勉强落在 0–1 内，但往左拉到 10 岁或往右拉到 80 岁就会越界'}）；
      Logistic 回归预测概率 <b>${fmt(yLog, 3)}</b>（永远稳稳待在 0 和 1 之间）。`;
  };
  $('#s1Age').addEventListener('input', render);
  [['#s1Both', 'both'], ['#s1Ols', 'ols'], ['#s1Log', 'log']].forEach(([sel, m]) => {
    $(sel).addEventListener('click', () => {
      show = m;
      ['#s1Both', '#s1Ols', '#s1Log'].forEach(s => $(s).classList.toggle('sel', s === sel));
      render();
    });
  });
  render();
})();

/* ================= §2 S-curve & B0/B1 explorer ================= */
(() => {
  const P = Plot($('#s2Plot'), { w: 720, h: 270, x: [10, 68], y: [-0.08, 1.08], yticks: [0, 0.25, 0.5, 0.75, 1], xlabel: '年龄 x₁（岁）', ylabel: '预测概率 p = P(y=1)' });
  const render = () => {
    const b0 = +$('#s2B0').value, b1 = +$('#s2B1').value;
    $('#s2B0V').textContent = fmt(b0, 2);
    $('#s2B1V').textContent = fmt(b1, 3);
    P.clear();
    P.seg(10, 0.5, 68, 0.5, { stroke: '#bbb', 'stroke-dasharray': '5 4' });
    const xs = [...Array(117).keys()].map(i => 10 + i * 0.5);
    P.line(xs.map(x => [x, St.sigmoid(b0 + b1 * x)]), { stroke: 'var(--accent)', 'stroke-width': 3 });

    // 0.5 decision boundary
    const xStar = Math.abs(b1) > 1e-4 ? -b0 / b1 : null;
    if (xStar !== null && xStar >= 10 && xStar <= 68) {
      P.seg(xStar, 0, xStar, 0.5, { stroke: 'var(--gold)', 'stroke-dasharray': '4 3', 'stroke-width': 2 });
      P.dot(xStar, 0.5, { r: 6, fill: 'var(--gold)' });
      P.text(xStar + 0.8, 0.54, `50% 分界点 x* = ${fmt(xStar, 1)}`, { fill: 'var(--gold)', 'font-weight': 700, 'font-size': 12 });
    }

    // Points & accuracy/log-likelihood
    let correct = 0, ll = 0;
    BUS13.forEach(([age, , , y], i) => {
      const p = St.sigmoid(b0 + b1 * age);
      const ok = (p >= 0.5 ? 1 : 0) === y;
      if (ok) correct++;
      const pc = Math.max(1e-12, Math.min(1 - 1e-12, p));
      ll += y ? Math.log(pc) : Math.log(1 - pc);
      P.dot(age, y + ((i % 3) - 1) * 0.015, { r: 5, fill: y ? 'var(--false)' : 'var(--accent)', stroke: ok ? '#fff' : 'var(--ink)', 'stroke-width': ok ? 1 : 2 });
    });

    const msg = $('#s2Msg');
    const bestM2ll = LOG_AGE.m2LL, curM2ll = -2 * ll;
    msg.className = 'msg ' + (Math.abs(curM2ll - bestM2ll) < 0.3 ? 'ok' : 'info');
    msg.innerHTML = `当前方程：<code>z = ${fmt(b0, 2)} ${b1 >= 0 ? '+' : '−'} ${fmt(Math.abs(b1), 3)}·x</code> → 分类正确率 <b>${correct}/28 (${fmt(correct / 28 * 100, 1)}%)</b>，−2 对数似然 = <b>${fmt(curM2ll, 2)}</b>（越小拟合越好，单变量最优 = ${fmt(bestM2ll, 2)}）。`;
  };
  $('#s2B0').addEventListener('input', render);
  $('#s2B1').addEventListener('input', render);
  $('#s2Fit').addEventListener('click', () => {
    $('#s2B0').value = LOG_AGE.b[0].toFixed(2);
    $('#s2B1').value = LOG_AGE.b[1].toFixed(3);
    render();
  });
  $('#s2Flip').addEventListener('click', () => {
    $('#s2B1').value = (-parseFloat($('#s2B1').value)).toFixed(3);
    render();
  });
  render();
})();

/* ================= §3 Exp(B) Odds Ratio translator ================= */
(() => {
  const svg = $('#s3Plot');
  const render = () => {
    const b = +$('#s3B').value, or = Math.exp(b);
    $('#s3BV').textContent = fmt(b, 2);
    const pct = (or - 1) * 100;
    const w = 680, h = 115;
    svg.innerHTML = '';
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.setAttribute('width', w); svg.setAttribute('height', h);

    // Visual ratio bar: baseline = 1.0, new = Exp(B) (capped visually at 6x)
    const maxScale = Math.max(2.5, Math.min(7.5, or * 1.15));
    const padL = 130, padR = 90, barW = w - padL - padR;
    const sx = v => padL + (Math.min(v, maxScale) / maxScale) * barW;

    el('text', { x: padL - 10, y: 36, 'text-anchor': 'end', 'font-size': 13, fill: 'var(--ink)' }, svg).textContent = '基准优势（x）';
    el('rect', { x: padL, y: 20, width: sx(1) - padL, height: 22, rx: 6, fill: '#adb5bd' }, svg);
    el('text', { x: sx(1) + 8, y: 36, 'font-size': 12, 'font-family': 'var(--mono)', fill: 'var(--muted)' }, svg).textContent = '1.00×';

    const col = Math.abs(b) < 0.01 ? '#868e96' : b > 0 ? 'var(--true)' : 'var(--false)';
    el('text', { x: padL - 10, y: 76, 'text-anchor': 'end', 'font-size': 13, fill: 'var(--ink)', 'font-weight': 700 }, svg).textContent = 'x 增加 1 单位后';
    el('rect', { x: padL, y: 60, width: Math.max(4, sx(or) - padL), height: 22, rx: 6, fill: col }, svg);
    el('text', { x: sx(or) + 8, y: 76, 'font-size': 13, 'font-family': 'var(--mono)', fill: col, 'font-weight': 700 }, svg).textContent = `Exp(B) = ${fmt(or, 3)}×`;

    // 1.0 reference line
    el('line', { x1: sx(1), x2: sx(1), y1: 10, y2: 96, stroke: 'var(--ink)', 'stroke-dasharray': '4 3', 'stroke-opacity': 0.45 }, svg);
    el('text', { x: sx(1), y: 108, 'text-anchor': 'middle', 'font-size': 11, fill: 'var(--muted)' }, svg).textContent = '分水岭 1.0（无变化）';

    const msg = $('#s3Msg');
    if (Math.abs(b) < 0.01) {
      msg.className = 'msg warn';
      msg.innerHTML = `B = 0 → <b>Exp(B) = 1.000</b>：x 增加 1 单位，事件发生的优势乘以 1（<b>几乎没有影响</b>）。`;
    } else if (b > 0) {
      msg.className = 'msg ok';
      msg.innerHTML = `B = +${fmt(b, 3)} &gt; 0 → <b>Exp(B) = ${fmt(or, 3)} &gt; 1（促升因素 ↑）</b>：控制其他变量不变时，x 每增加 1 单位，事件发生的优势变为原来的 <b>${fmt(or, 3)} 倍</b>（上升 <b>${fmt(pct, 1)}%</b>）。`;
    } else {
      msg.className = 'msg bad';
      msg.innerHTML = `B = ${fmt(b, 3)} &lt; 0 → <b>Exp(B) = ${fmt(or, 3)} &lt; 1（抑制因素 ↓）</b>：控制其他变量不变时，x 每增加 1 单位，事件发生的优势变为原来的 <b>${fmt(or, 3)} 倍</b>（下降 <b>${fmt(-pct, 1)}%</b>）。`;
    }
  };
  $('#s3B').addEventListener('input', render);
  $('#s3Age').addEventListener('click', () => { $('#s3B').value = 0.102; render(); });
  $('#s3Sex').addEventListener('click', () => { $('#s3B').value = -2.224; render(); });
  $('#s3Zero').addEventListener('click', () => { $('#s3B').value = 0; render(); });
  render();
})();

/* ================= §4 Textbook Ex 13.3 SPSS output tables ================= */
(() => {
  let mode = 'red';
  const render = () => {
    const isFull = mode === 'full';
    const M = isFull ? LOG_FULL : LOG_RED;
    const names = isFull
      ? ['年龄 x₁', '月收入 x₂', '性别 x₃ (男=1)', 'Constant (截距)']
      : ['年龄 x₁', '性别 x₃ (男=1)', 'Constant (截距)'];
    // Reorder so predictors come first, Constant last (SPSS Variables in the Equation convention)
    const idx = isFull ? [1, 2, 3, 0] : [1, 2, 0];

    $('#s4Summary').innerHTML = `
      <table class="spss-out"><caption>Model Summary（${isFull ? '完整模型' : '精简模型，表 13.11'}）</caption>
        <tr><th>Step</th><th>-2 Log likelihood</th><th>Cox &amp; Snell R Square</th><th>Nagelkerke R Square</th></tr>
        <tr><td>1</td>
          <td data-exp="−2 对数似然值：衡量模型拟合后的剩余误差，越小越好。">${fmt(M.m2LL, 3)}</td>
          <td data-exp="Cox &amp; Snell 伪 R²：模仿线性回归的 R²，但上限通常小于 1。">${fmt(M.coxSnell, 3)}</td>
          <td class="key" data-exp="<b>Nagelkerke 伪 R² = ${fmt(M.nagelkerke, 3)}</b>：修正到 0–1 之间的伪 R²，越大拟合越好（一般比线性回归 R² 低，0.466 属于中等拟合）。">${fmt(M.nagelkerke, 3)}</td>
        </tr>
      </table>`;

    const coefRows = idx.map((k, rowIdx) => {
      const label = names[rowIdx], sig = M.p[k] < 0.05, isConst = k === 0;
      const b = M.b[k], eb = M.expB[k];
      const bExp = isConst
        ? `常数项（截距）B₀ = ${fmt(b, 3)}，主要用来定 S 曲线的基准位置。`
        : `${label} 的回归系数 B = ${fmt(b, 3)}。${b > 0 ? '正号 → 促升（增大坐公交概率）。' : '负号 → 抑制（降低坐公交概率）。'}`;
      const sigExp = isConst
        ? `截距的显著性通常不做重点解读。`
        : `<b>重点看这格！</b>Wald 检验 p 值 = ${fmtP(M.p[k])}。${sig ? '&lt; 0.05，<b>影响显著！</b>' : '≥ 0.05，<b>不显著</b>（教材因此把月收入 x₂ 移出模型）。'}`;
      const ebExp = isConst
        ? `截距的 Exp(B₀)，一般不单独解读。`
        : `<b>优势比 Exp(B) = ${fmt(eb, 3)}</b>：${eb > 1 ? `&gt; 1，${label} 每增加 1 单位，坐公交的优势变为原来的 ${fmt(eb, 3)} 倍（+${fmt((eb - 1) * 100, 1)}%）。` : `&lt; 1，相比女性，男性坐公交的优势仅为女性的 ${fmt(eb, 3)} 倍（下降 ${fmt((1 - eb) * 100, 1)}%）。`}`;
      return `<tr><td class="l">${label}</td>
        <td data-exp="${bExp}">${fmt(b, 3)}</td>
        <td data-exp="回归系数的标准误 S.E. = ${fmt(M.se[k], 3)}。">${fmt(M.se[k], 3)}</td>
        <td data-exp="Wald 统计量 = (B / S.E.)² = ${fmt(M.wald[k], 3)}。类似于线性回归的 t²，越大越显著。">${fmt(M.wald[k], 3)}</td>
        <td>1</td>
        <td class="${!isConst ? 'key' : ''}" data-exp="${sigExp}">${fmtP(M.p[k])}</td>
        <td class="${!isConst ? 'key' : ''}" data-exp="${ebExp}">${fmt(eb, 3)}</td></tr>`;
    }).join('');

    $('#s4Coef').innerHTML = `
      <table class="spss-out"><caption>Variables in the Equation（${isFull ? '表 13.10' : '表 13.12'}）</caption>
        <tr><th>变量</th><th>B</th><th>S.E.</th><th>Wald</th><th>df</th><th>Sig.</th><th>Exp(B)</th></tr>
        ${coefRows}
      </table>`;
    bindExplain($('#s4Summary'), $('#s4CoefExp'));
    bindExplain($('#s4Coef'), $('#s4CoefExp'));

    $('#s4CoefExp').className = 'msg ' + (isFull ? 'warn' : 'ok');
    $('#s4CoefExp').innerHTML = isFull
      ? '在完整模型中，<b>月收入 x₂ 的 Sig. = 0.416（&gt; 0.05）最不显著</b>，且拖累了年龄 x₁（Sig. = 0.115）。点上方“第二步”看看删掉 x₂ 后发生了什么！'
      : '删去月收入 x₂ 后，<b>年龄 x₁（Sig. = .026，Exp(B) = 1.108）</b>和<b>性别 x₃（Sig. = .034，Exp(B) = 0.108）</b>全部显著！结论：年龄越大越倾向坐公交，男性比女性更倾向骑自行车。点击表格任意黄色格子看详细解读。';

    const t = M.table, p0 = t[0][0] / (t[0][0] + t[0][1]) * 100, p1 = t[1][1] / (t[1][0] + t[1][1]) * 100, pall = M.accuracy * 100;
    $('#s4Class').innerHTML = `
      <table class="spss-out"><caption>Classification Table（分类阈值 = 0.500${isFull ? '' : '，表 13.13'}）</caption>
        <tr><th rowspan="2">Observed 实际</th><th colspan="2">Predicted 预测</th><th rowspan="2">Percentage Correct</th></tr>
        <tr><th>0 (自行车)</th><th>1 (公交)</th></tr>
        <tr><td class="l">0 (自行车)</td><td data-exp="实际骑车、模型也预测骑车：判对 ${t[0][0]} 人。">${t[0][0]}</td><td data-exp="实际骑车、模型误判成坐公交：判错 ${t[0][1]} 人。">${t[0][1]}</td><td class="key" data-exp="0 类（骑车）的正判率 = ${t[0][0]}/${t[0][0] + t[0][1]} = ${fmt(p0, 1)}%。">${fmt(p0, 1)}%</td></tr>
        <tr><td class="l">1 (公交)</td><td data-exp="实际坐公交、模型误判成骑车：判错 ${t[1][0]} 人。">${t[1][0]}</td><td data-exp="实际坐公交、模型也预测坐公交：判对 ${t[1][1]} 人。">${t[1][1]}</td><td class="key" data-exp="1 类（公交）的正判率 = ${t[1][1]}/${t[1][0] + t[1][1]} = ${fmt(p1, 1)}%。">${fmt(p1, 1)}%</td></tr>
        <tr><td class="l" colspan="3"><b>Overall Percentage 总体正确率</b></td><td class="key" data-exp="总计判对 ${t[0][0] + t[1][1]} / 28 人，整体预测正确率 ${fmt(pall, 1)}%。"><b>${fmt(pall, 1)}%</b></td></tr>
      </table>`;
    bindExplain($('#s4Class'), $('#s4ClassExp'));
    $('#s4ClassExp').className = 'msg info';
    $('#s4ClassExp').innerHTML = '点击分类表里的任意数字，查看“判对/判错人数”与“正判率”的计算来源。';
  };
  $('#s4Full').addEventListener('click', () => { mode = 'full'; $('#s4Full').classList.add('sel'); $('#s4Red').classList.remove('sel'); render(); });
  $('#s4Red').addEventListener('click', () => { mode = 'red'; $('#s4Red').classList.add('sel'); $('#s4Full').classList.remove('sel'); render(); });
  render();
})();

/* ================= §5 Cut-value threshold & individual predictor ================= */
(() => {
  const P = Plot($('#s5Plot'), { w: 430, h: 250, x: [0, 1], y: [-0.4, 1.4], yticks: [0, 1], yfmt: v => (v === 1 ? '公交 1' : '骑车 0'), xlabel: '模型预测坐公交的概率 p̂', m: { l: 58, r: 16, t: 14, b: 42 } });
  const probs = LOG_RED.prob;
  const renderCut = () => {
    const cut = +$('#s5Cut').value;
    $('#s5CutV').textContent = fmt(cut, 2);
    P.clear();
    // Shaded prediction zones
    P.rect(0, -0.4, cut, 1.4, { fill: 'var(--accent)', opacity: 0.06 });
    P.rect(cut, -0.4, 1, 1.4, { fill: 'var(--false)', opacity: 0.06 });
    P.seg(cut, -0.4, cut, 1.4, { stroke: 'var(--gold)', 'stroke-width': 2.5, 'stroke-dasharray': '6 4' });
    P.text(cut, 1.32, `阈值 ${fmt(cut, 2)}`, { 'text-anchor': 'middle', fill: 'var(--gold)', 'font-weight': 700, 'font-size': 12 });

    let n00 = 0, n01 = 0, n10 = 0, n11 = 0;
    probs.forEach((p, i) => {
      const y = YBUS[i], pred = p >= cut ? 1 : 0, ok = pred === y;
      if (y === 0 && pred === 0) n00++; else if (y === 0 && pred === 1) n01++;
      else if (y === 1 && pred === 0) n10++; else n11++;
      const jy = y + ((i % 5) - 2) * 0.06;
      P.dot(p, jy, { r: 5.5, fill: y ? 'var(--false)' : 'var(--accent)', stroke: ok ? '#fff' : '#111', 'stroke-width': ok ? 1 : 2.2 });
    });

    const p0 = n00 / (n00 + n01) * 100, p1 = n11 / (n10 + n11) * 100, pall = (n00 + n11) / 28 * 100;
    $('#s5Tab').innerHTML = `
      <table class="spss-out"><caption>Classification Table（Cut = ${fmt(cut, 2)}）</caption>
        <tr><th>实际 \\ 预测</th><th>0 骑车</th><th>1 公交</th><th>正判率</th></tr>
        <tr><td class="l">0 骑车 (15人)</td><td>${n00}</td><td>${n01}</td><td>${fmt(p0, 1)}%</td></tr>
        <tr><td class="l">1 公交 (13人)</td><td>${n10}</td><td>${n11}</td><td>${fmt(p1, 1)}%</td></tr>
        <tr style="font-weight:700"><td class="l" colspan="3">总正确率</td><td class="key">${fmt(pall, 1)}%</td></tr>
      </table>`;
    const msg = $('#s5Msg');
    msg.className = 'msg info';
    msg.innerHTML = cut < 0.45
      ? `调低门槛到 <b>${fmt(cut, 2)}</b>：更多人都被预测成“坐公交”，所以 1 类召回率飙升到 <b>${fmt(p1, 1)}%</b>，但 0 类误判也变多了。`
      : cut > 0.55
        ? `调高门槛到 <b>${fmt(cut, 2)}</b>：模型变得很保守，0 类正判率高达 <b>${fmt(p0, 1)}%</b>，但漏掉了更多真正坐公交的人。`
        : `默认阈值 <b>0.50</b> 下，0 类正判率 <b>${fmt(p0, 1)}%</b>，1 类正判率 <b>${fmt(p1, 1)}%</b>，总正确率 <b>${fmt(pall, 1)}%</b>（黑边圆点为误判样本）。`;
  };
  $('#s5Cut').addEventListener('input', renderCut);
  $('#s5Reset').addEventListener('click', () => { $('#s5Cut').value = 0.50; renderCut(); });
  renderCut();

  // Individual predictor (Textbook p.280: 45yo female -> 0.8766)
  let sex = 0;
  const renderPred = () => {
    const age = +$('#s5PAge').value;
    $('#s5PAgeV').textContent = age + ' 岁';
    const z = LOG_RED.b[0] + LOG_RED.b[1] * age + LOG_RED.b[2] * sex;
    const p = St.sigmoid(z), odds = Math.exp(z);
    $('#s5PredOut').innerHTML = `<b>${age} 岁${sex === 0 ? '女性' : '男性'}</b>：线性得分 z = ${fmt(z, 3)} → 预测坐公交概率 <b>p̂ = ${fmt(p, 4)}（${fmt(p * 100, 1)}%）</b>，优势 Odds = <b>${fmt(odds, 2)}</b> → 归类为：<b>${p >= 0.5 ? '乘坐公交 (y=1)' : '骑自行车 (y=0)'}</b>。`;
  };
  $('#s5PAge').addEventListener('input', renderPred);
  $('#s5PF').addEventListener('click', () => { sex = 0; $('#s5PF').classList.add('sel'); $('#s5PM').classList.remove('sel'); renderPred(); });
  $('#s5PM').addEventListener('click', () => { sex = 1; $('#s5PM').classList.add('sel'); $('#s5PF').classList.remove('sel'); renderPred(); });
  renderPred();
})();

/* ================= §6 Quick pitfall check ================= */
Quiz.mcq($('#s6Check'), {
  q: '小测：某研究用 Logistic 回归分析“是否违约（1=违约，0=正常）”，发现负债率的 Exp(B) = 1.80，Sig. = 0.004。下面哪句解读<b>准确</b>？',
  options: [
    '负债率每增加 1 个单位，违约的概率直接变为原来的 1.80 倍',
    '在控制其他变量不变时，负债率每增加 1 个单位，违约的“优势（Odds）”变为原来的 1.80 倍（显著促升）',
    '负债率对违约有显著抑制作用',
    '模型的预测正确率是 80%',
  ],
  answer: 1,
  explain: '记住“优势比不是概率比”！Exp(B) = 1.80 > 1 且 Sig. < 0.05，说明是显著的促升因素，使违约优势变为 1.80 倍。',
});

/* ================= Exercises ================= */
Quiz.mcq($('#e1Box'), {
  q: '因变量 y 只有“0 = 未通过、1 = 通过”两个取值。为什么不能直接用普通一元/多元线性回归？',
  options: [
    '因为线性回归只能放一个自变量',
    '因为线性回归的直线会超出 [0, 1] 范围产生荒谬的“负概率”或“超过 100% 的概率”，且误差项不服从正态分布',
    '因为 SPSS 的线性回归菜单不接受 0 和 1 两个数字',
    '因为线性回归算不出 p 值',
  ],
  answer: 1,
  explain: '二元 Logistic 回归用 S 形曲线把预测概率稳稳限制在 (0, 1) 内，专门应对 0/1 二分类因变量。',
  prog: 'L14E1',
});

Quiz.mcq($('#e2Box'), {
  q: '在预测“是否购买课程（1=购买，0=不买）”的 Logistic 回归中，“价格（百元）”的 B = −0.693，Exp(B) = 0.500，Sig. = 0.012。这意味着：',
  options: [
    '价格对购买没有显著影响',
    '价格越高，越容易购买课程',
    '控制其他变量不变，价格每贵 100 元，购买课程的优势变为原来的 0.50 倍（显著抑制，优势减半）',
    '价格每贵 100 元，购买人数减少 69.3%',
  ],
  answer: 2,
  explain: 'B < 0 对应 Exp(B) = 0.50 < 1，且 Sig. = 0.012 < 0.05，说明价格是显著的抑制因素，每加 100 元购买优势减半。',
  prog: 'L14E2',
});

/* E3: Random SPSS Logistic table reader */
(() => {
  const ok = { sig: false, dir: false, acc: false };
  const gen = () => {
    const rng = RNG(Math.floor(Math.random() * 1e9));
    const n = 60, sigWhich = rng.pick([0, 1]), sign = rng.pick([1, -1]);
    const X = [], y = [];
    for (let i = 0; i < n; i++) {
      const x1 = rng.normal(0, 1), x2 = rng.normal(0, 1);
      const b1 = sigWhich === 0 ? sign * 1.6 : 0.05;
      const b2 = sigWhich === 1 ? sign * 1.6 : 0.05;
      const p = St.sigmoid(-0.1 + b1 * x1 + b2 * x2);
      X.push([x1, x2]); y.push(rng.next() < p ? 1 : 0);
    }
    const M = St.logistic(X, y);
    // Ensure exactly one predictor is clearly significant (<0.05) and the other is not (>=0.05)
    if (!((M.p[1] < 0.05) !== (M.p[2] < 0.05))) return gen();
    const sigIdx = M.p[1] < 0.05 ? 1 : 2;
    const sigName = sigIdx === 1 ? '活跃天数 x₁' : '弹窗广告次数 x₂';
    const isPos = M.b[sigIdx] > 0;
    const accStr = fmt(M.accuracy * 100, 1) + '%';

    const t = M.table;
    $('#e3Table').innerHTML = `
      <table class="spss-out"><caption>Variables in the Equation（n=${n}）</caption>
        <tr><th>变量</th><th>B</th><th>S.E.</th><th>Wald</th><th>df</th><th>Sig.</th><th>Exp(B)</th></tr>
        <tr><td class="l">活跃天数 x₁</td><td>${fmt(M.b[1], 3)}</td><td>${fmt(M.se[1], 3)}</td><td>${fmt(M.wald[1], 3)}</td><td>1</td><td>${fmtP(M.p[1])}</td><td>${fmt(M.expB[1], 3)}</td></tr>
        <tr><td class="l">弹窗广告次数 x₂</td><td>${fmt(M.b[2], 3)}</td><td>${fmt(M.se[2], 3)}</td><td>${fmt(M.wald[2], 3)}</td><td>1</td><td>${fmtP(M.p[2])}</td><td>${fmt(M.expB[2], 3)}</td></tr>
        <tr><td class="l">Constant</td><td>${fmt(M.b[0], 3)}</td><td>${fmt(M.se[0], 3)}</td><td>${fmt(M.wald[0], 3)}</td><td>1</td><td>${fmtP(M.p[0])}</td><td>${fmt(M.expB[0], 3)}</td></tr>
      </table>
      <table class="spss-out"><caption>Classification Table（Cut = 0.500）</caption>
        <tr><th>实际 \\ 预测</th><th>0 未购买</th><th>1 购买</th><th>正确率</th></tr>
        <tr><td class="l">0 未购买</td><td>${t[0][0]}</td><td>${t[0][1]}</td><td>${fmt(t[0][0] / (t[0][0] + t[0][1]) * 100, 1)}%</td></tr>
        <tr><td class="l">1 购买</td><td>${t[1][0]}</td><td>${t[1][1]}</td><td>${fmt(t[1][1] / (t[1][0] + t[1][1]) * 100, 1)}%</td></tr>
        <tr style="font-weight:700"><td class="l" colspan="3">Overall Percentage</td><td>${accStr}</td></tr>
      </table>`;

    ok.sig = ok.dir = ok.acc = false;
    const q = $('#e3Q'); q.innerHTML = '';
    const ask = (text, opts, right, key, hint) => {
      const box = hel('div', { style: 'margin:8px 0' }, `<p style="margin:4px 0"><b>${text}</b></p>`, q);
      const bar = hel('div', { class: 'toolbar' }, '', box), msg = hel('div', { class: 'msg' }, '', box);
      opts.forEach((o, i) => hel('button', {
        class: 'btn small', onclick: e => {
          $$('button', bar).forEach(b => b.classList.remove('choice', 'right', 'wrongc'));
          if (i === right) {
            e.currentTarget.classList.add('choice', 'right');
            msg.className = 'msg ok'; msg.textContent = '✓ 对！';
            ok[key] = true;
            if (ok.sig && ok.dir && ok.acc) Progress.mark('L14E3');
          } else {
            e.currentTarget.classList.add('choice', 'wrongc');
            msg.className = 'msg bad'; msg.textContent = '✗ ' + hint;
          }
        },
      }, o, bar));
    };
    ask('① 哪一个自变量对“购买会员”有显著影响（Sig. < 0.05）？', ['活跃天数 x₁', '弹窗广告次数 x₂'], sigIdx - 1, 'sig', '看 Sig. 列，找小于 0.05 的那一行。');
    ask(`② ${sigName} 对购买会员是促升还是抑制作用？`, ['促升作用（Exp(B) > 1）', '抑制作用（Exp(B) < 1）'], isPos ? 0 : 1, 'dir', '看该行的 B 正负或 Exp(B) 与 1 的大小关系。');
    ask('③ 模型的整体预测正确率（Overall Percentage）高于 65% 吗？', ['是（≥ 65%）', '否（< 65%）'], M.accuracy >= 0.65 ? 0 : 1, 'acc', '看 Classification Table 最底下一行 Overall Percentage。');
  };
  $('#e3New').addEventListener('click', gen);
  gen();
})();

Quiz.fill($('#e4Box'), {
  answer: 4, tol: 0.01, placeholder: '例如 4',
  explain: 'Odds = p / (1 − p) = 0.80 / (1 − 0.80) = 0.80 / 0.20 = 4，即“买”的机会是“不买”的 4 倍。',
  hint: '把 p = 0.8 代入 0.8 / (1 − 0.8)。',
  prog: 'L14E4',
});

Quiz.tf($('#e5Box'), [
  { s: '当自变量的 Exp(B) > 1 且 Sig. < 0.05 时，该变量对事件发生有显著的促升作用。', a: true, why: 'Exp(B) > 1 对应 B > 0，x 增大时事件发生的优势上升。' },
  { s: 'Variables in the Equation 表中，Wald 值越大，对应的 Sig. 越小，该变量越显著。', a: true, why: 'Wald = (B / S.E.)²，统计量越大，拒绝 H₀: B = 0 的证据越充分。' },
  { s: '二元 Logistic 回归的分类阈值（Cut Value）永远只能设为 0.5，不能修改。', a: false, why: '0.5 只是默认阈值；在医疗筛查、风控等场景常根据误报/漏报代价手动调低或调高阈值。' },
  { s: '把不显著的自变量从模型中删去后，其余自变量的显著性（Sig.）可能发生变化（如教材例 13.3 删去 x₂ 后 x₁ 变显著）。', a: true, why: '删去冗余或共线变量可减少标准误估计的膨胀，让真正有用的变量凸显出来。' },
  { s: 'Exp(B) = 2.0 意味着自变量每增加 1 单位，事件发生的“概率”变为原来的 2 倍。', a: false, why: '是“优势 Odds = p/(1−p)”变为原来的 2 倍，不是概率本身变为 2 倍！' },
], 'L14E5');
