// Python Lesson 14 · scikit-learn（二）：分类与三包串联

/* ================= 教材与结业数据集 ================= */
// 教材表 8.1：13 个已知类别省（group=1/2）+ 3 个待判省（group=0）的 7 项经济效益指标
const ECON_LDA = [
  ['北京', 27.90, 5.22, 57.23, 1.31, 2.63, 2987.95, 98.10, 1],
  ['天津', 27.28, 8.12, 58.84, 1.85, 6.80, 8191.27, 99.35, 2],
  ['河北', 36.46, 8.12, 60.28, 1.49, 5.49, 2629.81, 98.90, 1],
  ['山西', 36.80, 5.41, 62.59, 0.88, 2.49, 4413.53, 97.97, 1],
  ['内蒙古', 38.09, 6.09, 57.37, 1.24, 2.31, 5129.88, 99.02, 1],
  ['辽宁', 28.15, 7.36, 59.49, 1.48, 4.67, 7955.68, 98.37, 2],
  ['吉林', 28.18, 8.28, 64.72, 1.28, 6.20, 141.03, 98.89, 2],
  ['上海', 29.29, 9.01, 47.48, 1.51, 7.21, 8816.16, 99.46, 2],
  ['江苏', 26.48, 8.58, 59.73, 1.68, 4.48, 6044.81, 98.26, 2],
  ['浙江', 26.48, 10.84, 55.04, 1.85, 6.67, 6785.21, 98.22, 2],
  ['安徽', 32.67, 7.35, 60.96, 1.36, 2.67, 5674.30, 99.11, 1],
  ['福建', 34.22, 10.89, 58.52, 1.85, 6.79, 1263.70, 97.84, 2],
  ['江西', 28.51, 6.40, 67.53, 1.19, 1.55, 9123.49, 98.11, 1],
  ['山东', 32.60, 11.70, 61.54, 1.92, 8.42, 52621.24, 98.32, 0],
  ['河南', 30.77, 7.39, 65.02, 1.23, 4.07, 29296.86, 98.31, 0],
  ['湖北', 33.75, 7.46, 62.58, 1.23, 4.58, 49374.62, 101.23, 0],
];
const LDA_LABS = [
  'x1 工业增加值率(%)', 'x2 总资产贡献率(%)', 'x3 资产负债率(%)',
  'x4 流动资产周转次数', 'x5 成本费用利润率(%)', 'x6 劳动生产率', 'x7 产品销售率(%)',
];

// 教材表 13.9：28 位上班族公交出行调查
const COMMUTE = [
  [1, 18, 850, 0, 0], [2, 21, 1200, 0, 0], [3, 23, 850, 0, 1], [4, 23, 950, 0, 1],
  [5, 28, 1200, 0, 1], [6, 31, 850, 0, 0], [7, 36, 1500, 0, 1], [8, 42, 1000, 0, 1],
  [9, 46, 950, 0, 1], [10, 48, 1200, 0, 0], [11, 55, 1800, 0, 1], [12, 56, 2100, 0, 1],
  [13, 58, 1800, 0, 1], [14, 18, 850, 1, 0], [15, 20, 1000, 1, 0], [16, 25, 1200, 1, 0],
  [17, 27, 1300, 1, 0], [18, 28, 1500, 1, 0], [19, 30, 950, 1, 1], [20, 32, 1000, 1, 0],
  [21, 33, 1800, 1, 0], [22, 33, 1000, 1, 0], [23, 38, 1200, 1, 0], [24, 41, 1500, 1, 0],
  [25, 45, 1800, 1, 1], [26, 48, 1000, 1, 0], [27, 52, 1500, 1, 1], [28, 56, 1800, 1, 1],
];

// 结业项目模拟数据 customers.csv（60 条干净样本 + 3 条缺失 + 2 条重复 = 65 行）
const CUST_ROWS = (() => {
  const rng = RNG(202604);
  const clean = [];
  // 3 类客户群（高活VIP、稳健中坚、低活易流失），使 KMeans / PCA / Logistic 都有清晰信号
  for (let i = 0; i < 60; i++) {
    const g = i < 20 ? 0 : i < 40 ? 1 : 2;
    const f1 = g === 0 ? rng.normal(1.2, 0.55) : g === 1 ? rng.normal(0.0, 0.55) : rng.normal(-1.2, 0.55);
    const f2 = rng.normal(0, 1);
    const age = Math.round(Math.max(20, Math.min(62, 36 + 6 * f2 + (g === 2 ? -4 : g === 0 ? 4 : 0) + rng.normal(0, 3))));
    const income = +(Math.max(3.5, 12 + 4.5 * f1 + 1.2 * f2 + rng.normal(0, 1.2))).toFixed(1);
    const spend = +(Math.max(0.5, 3.8 + 1.9 * f1 + rng.normal(0, 0.5))).toFixed(2);
    const visits = Math.max(1, Math.round(12 + 5.5 * f1 - 0.8 * f2 + rng.normal(0, 2)));
    const tenure = Math.max(1, Math.round(24 + 10 * f1 + 4 * f2 + rng.normal(0, 4)));
    // 流失概率：消费低、访问少、在网时间短更容易流失
    const logit = 3.2 - 0.55 * spend - 0.14 * visits - 0.05 * tenure + 0.02 * age;
    const p = St.sigmoid(logit);
    const churn = rng.next() < p ? 1 : 0;
    clean.push([`C${String(i + 1).padStart(3, '0')}`, age, income, spend, visits, tenure, churn]);
  }
  const raw = clean.slice();
  // 插入 3 条缺失行（放靠前位置，预览就能看到）
  raw.splice(2, 0, ['C061', 29, '', 2.15, 7, 10, 1]);
  raw.splice(5, 0, ['C062', 41, 14.2, '', 15, 28, 0]);
  raw.splice(18, 0, ['C063', 33, 9.8, 3.10, '', 16, 1]);
  // 插入 2 条完全重复行
  raw.splice(4, 0, clean[0].slice());
  raw.splice(25, 0, clean[10].slice());
  return raw;
})();

Py.addFile('econ_lda.csv', 'region,x1,x2,x3,x4,x5,x6,x7,group\n' + ECON_LDA.map(r => r.join(',')).join('\n') + '\n');
Py.addFile('commute.csv', 'id,age,income,male,bus\n' + COMMUTE.map(r => r.join(',')).join('\n') + '\n');
Py.addFile('customers.csv', 'cid,age,income,spend,visits,tenure,churn\n' + CUST_ROWS.map(r => r.join(',')).join('\n') + '\n');

/* ================= §1 LDA 交互散点与判别边界 ================= */
(() => {
  const sx = $('#ldaX'), sy = $('#ldaY');
  LDA_LABS.forEach((l, i) => {
    hel('option', { value: i }, l, sx);
    hel('option', { value: i }, l, sy);
  });
  sx.value = '1'; sy.value = '4'; // x2 总资产贡献率 vs x5 成本费用利润率（最直观分离）

  const labeled = ECON_LDA.filter(r => r[8] > 0);
  const ungrouped = ECON_LDA.filter(r => r[8] === 0);
  let testPt = null; // [x, y] in current 2D coords
  let pickedName = '自定义测试点';

  const resetPt = () => {
    const ix = +sx.value, iy = +sy.value;
    testPt = [ungrouped[0][ix + 1], ungrouped[0][iy + 1]];
    pickedName = ungrouped[0][0] + '（待判）';
  };
  resetPt();

  const draw = () => {
    const ix = +sx.value, iy = +sy.value;
    const X2 = labeled.map(r => [r[ix + 1], r[iy + 1]]);
    const y2 = labeled.map(r => r[8]);
    const model = St.lda(X2, y2);

    const allX = ECON_LDA.map(r => r[ix + 1]), allY = ECON_LDA.map(r => r[iy + 1]);
    const dx = (Math.max(...allX) - Math.min(...allX)) * 0.14 || 1;
    const dy = (Math.max(...allY) - Math.min(...allY)) * 0.14 || 1;
    const domX = [Math.min(...allX) - dx, Math.max(...allX) + dx];
    const domY = [Math.min(...allY) - dy, Math.max(...allY) + dy];

    const P = Plot($('#ldaPlot'), {
      w: 460, h: 330, x: domX, y: domY,
      xlabel: LDA_LABS[ix], ylabel: LDA_LABS[iy], m: { l: 54, b: 42 },
    });

    // 画线性判别边界：(coef[1]-coef[0]) · x + (const0[1]-const0[0]) = 0
    const a = model.coef[1][0] - model.coef[0][0];
    const b = model.coef[1][1] - model.coef[0][1];
    const c = model.const0[1] - model.const0[0];
    const segs = [];
    if (Math.abs(b) > 1e-9) {
      [domX[0], domX[1]].forEach(x => { const y = -(a * x + c) / b; if (y >= domY[0] && y <= domY[1]) segs.push([x, y]); });
    }
    if (Math.abs(a) > 1e-9) {
      [domY[0], domY[1]].forEach(y => { const x = -(b * y + c) / a; if (x >= domX[0] && x <= domX[1]) segs.push([x, y]); });
    }
    if (segs.length >= 2) {
      P.seg(segs[0][0], segs[0][1], segs[1][0], segs[1][1], { stroke: 'var(--ink)', 'stroke-width': 2, 'stroke-dasharray': '6 4' });
    }

    // 已知 13 省
    labeled.forEach((r, i) => {
      const col = r[8] === 1 ? '#3b5bdb' : '#e03131';
      P.dot(r[ix + 1], r[iy + 1], { r: 5.5, fill: col, 'fill-opacity': 0.85 });
      P.text(r[ix + 1], r[iy + 1], ' ' + r[0], { 'font-size': 10.5, fill: col });
    });

    // 3 个待判省（可点击选中）
    ungrouped.forEach(r => {
      const x = r[ix + 1], y = r[iy + 1];
      const px = P.sx(x), py = P.sy(y);
      const d = el('path', { d: `M${px},${py - 7} L${px + 7},${py} L${px},${py + 7} L${px - 7},${py} Z`, fill: 'var(--gold)', stroke: '#6b4500', 'stroke-width': 1.5, style: 'cursor:pointer' }, P.top);
      d.addEventListener('click', () => { testPt = [x, y]; pickedName = r[0] + '（待判）'; draw(); });
      P.text(x, y, ' ' + r[0], { 'font-size': 11, 'font-weight': 700, fill: '#6b4500' }, P.top);
    });

    // 可拖动测试点 ★
    const star = P.dot(testPt[0], testPt[1], { r: 9, fill: 'var(--meta)', stroke: '#fff', 'stroke-width': 2.5, 'fill-opacity': 1 }, P.top);
    P.draggable(star, (x, y) => { testPt = [x, y]; pickedName = '拖动中的测试点 ★'; draw(); });

    const scores = model.scoreAll(testPt);
    const pred = model.predict(testPt);
    const msg = $('#ldaMsg');
    msg.className = 'msg ' + (pred === 1 ? 'info' : 'warn');
    msg.innerHTML = `当前测试点：<b>${pickedName}</b><br>` +
      `坐标：(${fmt(testPt[0], 2)}, ${fmt(testPt[1], 2)})<br>` +
      `两类判别得分：F₁ = <b>${fmt(scores[0], 2)}</b>，F₂ = <b>${fmt(scores[1], 2)}</b><br>` +
      `→ 判归 <b style="color:${pred === 1 ? '#3b5bdb' : '#e03131'}">第 ${pred} 类</b>（仅用当前 2 个指标的自身回判准确率 = ${fmt(model.accuracy * 100, 1)}%）。`;
  };

  sx.addEventListener('change', () => { resetPt(); draw(); });
  sy.addEventListener('change', () => { resetPt(); draw(); });
  $('#ldaReset').addEventListener('click', () => { resetPt(); draw(); });
  draw();
})();

PyRunner($('#r1'), {
  title: 'lda_provinces.py',
  code: `
import pandas as pd
from sklearn.discriminant_analysis import LinearDiscriminantAnalysis
from sklearn.model_selection import LeaveOneOut, cross_val_score

df = pd.read_csv("econ_lda.csv")
cols = ["x1", "x2", "x3", "x4", "x5", "x6", "x7"]
known = df[df["group"] > 0]        # 13 个已知类别省
new_df = df[df["group"] == 0]      # 山东、河南、湖北（待判）

# priors=[0.5, 0.5] 对齐 SPSS 默认的“All groups equal”
lda = LinearDiscriminantAnalysis(priors=[0.5, 0.5])
lda.fit(known[cols], known["group"])

print("自身回判准确率（对照教材表 8.5）：", round(lda.score(known[cols], known["group"]) * 100, 1), "%")
loo = cross_val_score(lda, known[cols], known["group"], cv=LeaveOneOut())
print("留一交叉验证准确率（对照教材表 8.5）：", round(loo.mean() * 100, 1), "%")

pred = lda.predict(new_df[cols])
for name, p in zip(new_df["region"], pred):
    print(f"待判省 {name} → 判入第 {p} 类")
`,
});

/* ================= §2 LogisticRegression S 型概率曲线 ================= */
const LG_MODEL = St.logistic(COMMUTE.map(r => [r[1], r[2], r[3]]), COMMUTE.map(r => r[4]));

(() => {
  const upd = () => {
    const age = +$('#lgAge').value, inc = +$('#lgInc').value, sex = +$('#lgSex').value;
    $('#lgAgeV').textContent = age + ' 岁';
    $('#lgIncV').textContent = inc + ' 元';

    const P = Plot($('#lgPlot'), {
      w: 460, h: 300, x: [15, 62], y: [-0.08, 1.08],
      yticks: [0, 0.25, 0.5, 0.75, 1],
      xlabel: '年龄 age（固定当前月收入）', ylabel: 'P(坐公交 y=1)', m: { l: 50, b: 42 },
    });
    P.seg(15, 0.5, 62, 0.5, { stroke: 'var(--false)', 'stroke-dasharray': '5 4' });
    P.text(16, 0.53, '阈值 0.5', { fill: 'var(--false)', 'font-size': 11 });

    // 画女性(蓝)与男性(红)两条 Sigmoid 曲线
    [0, 1].forEach(s => {
      const pts = [];
      for (let a = 16; a <= 60; a += 1) pts.push([a, LG_MODEL.predict([a, inc, s])]);
      P.line(pts, { stroke: s === 0 ? '#3b5bdb' : '#f08c00', 'stroke-width': s === sex ? 3 : 1.5, 'stroke-opacity': s === sex ? 1 : 0.4 });
    });
    P.text(54, LG_MODEL.predict([54, inc, 0]) + 0.06, '女', { fill: '#3b5bdb', 'font-weight': 700 });
    P.text(54, LG_MODEL.predict([54, inc, 1]) - 0.08, '男', { fill: '#f08c00', 'font-weight': 700 });

    // 真实 28 个样本点（y=0 在底，y=1 在顶）
    COMMUTE.forEach(r => {
      const sameSex = r[3] === sex;
      P.dot(r[1], r[4], { r: sameSex ? 5 : 3.5, fill: r[4] === 1 ? '#e03131' : '#3b5bdb', 'fill-opacity': sameSex ? 0.85 : 0.25 });
    });

    const prob = LG_MODEL.predict([age, inc, sex]);
    P.seg(age, 0, age, prob, { stroke: 'var(--meta)', 'stroke-dasharray': '3 3' });
    P.dot(age, prob, { r: 8, fill: 'var(--meta)', stroke: '#fff', 'stroke-width': 2, 'fill-opacity': 1 }, P.top);

    const cls = prob >= 0.5 ? 1 : 0;
    const msg = $('#lgMsg');
    msg.className = 'msg ' + (cls === 1 ? 'warn' : 'info');
    msg.innerHTML = `该上班族（${sex === 0 ? '女' : '男'}，${age} 岁，月薪 ${inc} 元）：<br>` +
      `<code>predict_proba</code> 算出坐公交概率 = <b>${fmt(prob * 100, 1)}%</b><br>` +
      `<code>predict</code>（按 0.5 阈值）→ 预测为 <b>y = ${cls}（${cls === 1 ? '坐公交' : '骑车'}）</b>。`;
  };
  $('#lgAge').addEventListener('input', upd);
  $('#lgInc').addEventListener('input', upd);
  $('#lgSex').addEventListener('change', upd);
  upd();
})();

PyRunner($('#r2'), {
  title: 'logistic_commute.py',
  code: `
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score

df = pd.read_csv("commute.csv")
X = df[["age", "income", "male"]]
y = df["bus"]

X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)

scaler = StandardScaler()
X_tr_s = scaler.fit_transform(X_tr)      # 训练集 fit + transform
X_te_s = scaler.transform(X_te)          # 测试集只 transform！

clf = LogisticRegression().fit(X_tr_s, y_tr)
y_pred = clf.predict(X_te_s)
proba = clf.predict_proba(X_te_s)[:, 1]

print("测试集真实值：", y_te.tolist())
print("测试集预测值：", y_pred.tolist())
print("预测为 1 的概率：", proba.round(3).tolist())
print("测试集准确率：", round(accuracy_score(y_te, y_pred) * 100, 1), "%")
`,
});

/* ================= §3 交互混淆矩阵 + 阈值条 ================= */
(() => {
  const yTrue = COMMUTE.map(r => r[4]);
  const probs = LG_MODEL.prob;

  const upd = () => {
    const th = +$('#cmTh').value;
    $('#cmThV').textContent = th.toFixed(2);
    let tn = 0, fp = 0, fn = 0, tp = 0;
    yTrue.forEach((y, i) => {
      const p = probs[i] >= th ? 1 : 0;
      if (y === 0 && p === 0) tn++;
      else if (y === 0 && p === 1) fp++;
      else if (y === 1 && p === 0) fn++;
      else tp++;
    });
    const acc = (tn + tp) / yTrue.length;
    const prec = tp + fp > 0 ? tp / (tp + fp) : NaN;
    const rec = tp + fn > 0 ? tp / (tp + fn) : NaN;

    $('#cmBox').innerHTML = `
      <table class="cm-grid">
        <tr><th></th><th>预测 0（骑车）</th><th>预测 1（公交）</th></tr>
        <tr>
          <th>真实 0<br>（骑车 ${tn + fp} 人）</th>
          <td class="cm-cell cm-ok" data-exp="<b>真阴性 TN = ${tn}</b>：本来骑车，模型也猜对是骑车。"><div class="num">${tn}</div><div class="lbl">TN · 猜对骑车</div></td>
          <td class="cm-cell cm-bad" data-exp="<b>假阳性 FP = ${fp}（误报）</b>：本来骑车，却被误判成坐公交。阈值调低时 FP 会增多。"><div class="num">${fp}</div><div class="lbl">FP · 误报公交</div></td>
        </tr>
        <tr>
          <th>真实 1<br>（公交 ${fn + tp} 人）</th>
          <td class="cm-cell cm-bad" data-exp="<b>假阴性 FN = ${fn}（漏报）</b>：本来坐公交，却被漏判成骑车。阈值调高时 FN 会增多。"><div class="num">${fn}</div><div class="lbl">FN · 漏报公交</div></td>
          <td class="cm-cell cm-ok" data-exp="<b>真阳性 TP = ${tp}</b>：本来坐公交，模型也猜对是坐公交。"><div class="num">${tp}</div><div class="lbl">TP · 猜对公交</div></td>
        </tr>
      </table>`;
    bindExplain($('#cmBox'), $('#cmExp'));

    $('#cmKpi').innerHTML = `
      <div class="kpi"><div class="k">准确率 Accuracy</div><div class="v">${fmt(acc * 100, 1)}%</div></div>
      <div class="kpi"><div class="k">精确率 Precision</div><div class="v">${isNaN(prec) ? '—' : fmt(prec * 100, 1) + '%'}</div></div>
      <div class="kpi"><div class="k">召回率 Recall</div><div class="v">${isNaN(rec) ? '—' : fmt(rec * 100, 1) + '%'}</div></div>`;

    // 概率分布条：按概率从小到大排，看阈值竖线切在哪里
    const S = Plot($('#cmStrip'), { w: 360, h: 170, x: [0, 1], y: [-0.3, 1.3], yticks: [0, 1], yfmt: v => (v === 1 ? '实1' : '实0'), xlabel: '模型预测概率 P(y=1)', m: { l: 42, b: 36, t: 16 } });
    S.rect(th, -0.3, 1, 1.3, { fill: 'var(--gold-soft)', opacity: 0.45 });
    S.seg(th, -0.3, th, 1.3, { stroke: 'var(--gold)', 'stroke-width': 2.5 });
    S.text(th, 1.22, '阈值 ' + th.toFixed(2), { 'text-anchor': 'middle', fill: '#6b4500', 'font-weight': 700, 'font-size': 11 });
    probs.forEach((p, i) => {
      const y = yTrue[i];
      const ok = (p >= th ? 1 : 0) === y;
      const jit = ((i % 5) - 2) * 0.055;
      S.dot(p, y + jit, { r: 4.5, fill: ok ? 'var(--true)' : 'var(--false)', 'fill-opacity': 0.85 });
    });
  };
  $('#cmTh').addEventListener('input', upd);
  $('#cmHalf').addEventListener('click', () => { $('#cmTh').value = 0.50; upd(); });
  $('#cmLow').addEventListener('click', () => { $('#cmTh').value = 0.30; upd(); });
  $('#cmHigh').addEventListener('click', () => { $('#cmTh').value = 0.70; upd(); });
  upd();
})();

PyRunner($('#r3'), {
  title: 'confusion_matrix.py',
  code: `
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, confusion_matrix

df = pd.read_csv("commute.csv")
X = df[["age", "income", "male"]]
y = df["bus"]

# C=1e9 关闭正则化，与 SPSS / statsmodels 一致
clf = LogisticRegression(C=1e9, max_iter=1000).fit(X, y)
proba = clf.predict_proba(X)[:, 1]

for th in [0.50, 0.30, 0.70]:
    pred = (proba >= th).astype(int)
    cm = confusion_matrix(y, pred)
    acc = accuracy_score(y, pred)
    print(f"阈值 {th:.2f} → 准确率 {acc*100:.1f}%，混淆矩阵 [[TN, FP], [FN, TP]] = {cm.tolist()}")
`,
});

/* ================= §4 statsmodels vs sklearn 对照表 ================= */
(() => {
  const rows = [
    ['主要用途', '统计推断、写课程报告/论文（关注“哪个变量显著、影响多大”）', '机器学习预测（关注“对新样本猜得准不准”）', '如果老师问“年龄对坐公交是否有显著影响、Exp(B) 是多少”，用 statsmodels；如果问“在测试集上准确率多高”，用 sklearn。'],
    ['公式与输入', '<code>smf.logit("y ~ x1 + x2", data=df).fit()</code>', '<code>LogisticRegression().fit(X_train, y_train)</code>', 'statsmodels 支持 R 风格公式字符串，自动加截距、自动处理分类变量；sklearn 需要自己先切出二维数组 X 和一维 y。'],
    ['看 p 值与显著性', '✅ <code>res.summary()</code> 自带 B、SE、z、p 值、95% CI', '❌ 不直接输出 p 值和置信区间', '写多元统计报告必须报 p 值和 Exp(B)，这是 statsmodels 的主场。'],
    ['看 Exp(B) 优势比', '<code>np.exp(res.params)</code>', '<code>np.exp(clf.coef_)</code>', '两者系数取指数都是优势比 Exp(B)：>1 促升，<1 抑制。'],
    ['默认正则化（坑！）', '无惩罚（纯极大似然，<b>与 SPSS 完全一致</b>）', '默认带 L2 惩罚 <code>C=1.0</code>（系数会被轻微压缩）', '所以直接跑 <code>LogisticRegression()</code> 看到的系数和 SPSS 不一样！设 <code>C=1e9</code> 就能对齐 SPSS。'],
    ['预测与混淆矩阵', '<code>(res.predict(df) >= 0.5).astype(int)</code>', '✅ <code>clf.predict(X_test)</code> + <code>confusion_matrix</code>', 'sklearn 配套了 <code>train_test_split</code>、<code>StandardScaler</code>、<code>accuracy_score</code> 等完整预测流水线。'],
  ];
  table($('#cmpTbl'), {
    cls: 'dt maptbl',
    head: ['对比维度', 'statsmodels (smf.logit)', 'scikit-learn (LogisticRegression)'],
    alignLeft: [0, 1, 2],
    rows: rows.map(([dim, sm, sk, exp]) => [
      `<span data-exp="${esc(exp)}" style="cursor:pointer;color:var(--accent);font-weight:700">${dim}</span>`,
      sm, sk,
    ]),
  });
  bindExplain($('#cmpTbl'), $('#cmpMsg'));
})();

PyRunner($('#r4'), {
  title: 'compare_sm_sk.py',
  code: `
import numpy as np
import pandas as pd
import statsmodels.formula.api as smf
from sklearn.linear_model import LogisticRegression

df = pd.read_csv("commute.csv")

# 1. statsmodels：无惩罚，与教材表 13.10 完全一致
res = smf.logit("bus ~ age + income + male", data=df).fit(disp=False)
sm_tbl = pd.DataFrame({
    "B (smf/SPSS)": res.params,
    "p 值": res.pvalues,
    "Exp(B)": np.exp(res.params),
})

# 2. sklearn：对比 C=1e9（无惩罚）与默认 C=1.0（带 L2 惩罚）
X, y = df[["age", "income", "male"]], df["bus"]
sk_nop = LogisticRegression(C=1e9, max_iter=1000).fit(X, y)
sk_def = LogisticRegression(max_iter=1000).fit(X, y)

sm_tbl["sklearn (C=1e9)"] = [sk_nop.intercept_[0], *sk_nop.coef_[0]]
sm_tbl["sklearn (默认 C=1)"] = [sk_def.intercept_[0], *sk_def.coef_[0]]
sm_tbl.round(4)
`,
});

/* ================= §5 三大包常用代码模板卡片墙 ================= */
(() => {
  const TEMPLATES = [
    {
      pkg: 'pd', pkgName: 'pandas', title: '读表、概览与清洗',
      code: `import pandas as pd
df = pd.read_csv("data.csv")
print(df.shape)
print(df.isna().sum())          # 查每列缺失数
df = df.drop_duplicates().dropna()  # 去重 + 删缺失`,
    },
    {
      pkg: 'pd', pkgName: 'pandas', title: '筛选、哑变量与分组汇总',
      code: `sub = df[df["score"] >= 60]     # 条件筛选
df = pd.get_dummies(df, columns=["city"], drop_first=True)
summary = df.groupby("cluster")[["x1", "x2"]].mean()`,
    },
    {
      pkg: 'sm', pkgName: 'statsmodels', title: '多元线性回归 OLS（对照 SPSS）',
      code: `import statsmodels.formula.api as smf
res = smf.ols("y ~ x1 + x2 + C(group)", data=df).fit()
print(res.summary())            # 看调整R²、F、B、p值、DW`,
    },
    {
      pkg: 'sm', pkgName: 'statsmodels', title: '二元 Logistic 回归 + Exp(B)',
      code: `import numpy as np, statsmodels.formula.api as smf
res = smf.logit("y ~ x1 + x2", data=df).fit(disp=False)
print(res.summary())
print("Exp(B):\\n", np.exp(res.params))`,
    },
    {
      pkg: 'sk', pkgName: 'scikit-learn', title: '标准化 + 切分训练/测试集',
      code: `from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
X_tr, X_te, y_tr, y_te = train_test_split(
    X, y, test_size=0.25, random_state=42, stratify=y)
sc = StandardScaler()
X_tr_s = sc.fit_transform(X_tr)
X_te_s = sc.transform(X_te)`,
    },
    {
      pkg: 'sk', pkgName: 'scikit-learn', title: 'K-Means 聚类（先标准化！）',
      code: `from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans
Z = StandardScaler().fit_transform(df[cols])
km = KMeans(n_clusters=4, n_init=10, random_state=0).fit(Z)
df["cluster"] = km.labels_      # 类别号从 0 开始`,
    },
    {
      pkg: 'sk', pkgName: 'scikit-learn', title: 'PCA 主成分降维与贡献率',
      code: `import numpy as np
from sklearn.decomposition import PCA
Z = StandardScaler().fit_transform(df[cols])
pca = PCA().fit(Z)
ratio = pca.explained_variance_ratio_
cum = np.cumsum(ratio)          # 累计贡献率 ≥ 0.8`,
    },
    {
      pkg: 'sk', pkgName: 'scikit-learn', title: 'LDA 判别分析（对应 Ch8）',
      code: `from sklearn.discriminant_analysis import LinearDiscriminantAnalysis
lda = LinearDiscriminantAnalysis(priors=[0.5, 0.5])
lda.fit(X_tr, y_tr)
y_pred = lda.predict(X_te)`,
    },
    {
      pkg: 'sk', pkgName: 'scikit-learn', title: 'LogisticRegression + 混淆矩阵',
      code: `from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, confusion_matrix
clf = LogisticRegression().fit(X_tr_s, y_tr)
y_pred = clf.predict(X_te_s)
print("准确率:", accuracy_score(y_te, y_pred))
print("混淆矩阵:\\n", confusion_matrix(y_te, y_pred))`,
    },
  ];

  const filterBar = $('#tplFilter'), grid = $('#tplGrid');
  let cur = 'all';
  const FILTERS = [['all', '全部（9 张）'], ['pd', 'pandas'], ['sm', 'statsmodels'], ['sk', 'scikit-learn']];

  const render = () => {
    grid.innerHTML = '';
    TEMPLATES.filter(t => cur === 'all' || t.pkg === cur).forEach(t => {
      const card = hel('div', { class: 'tpl-card' }, '', grid);
      const hd = hel('div', { class: 'hd' }, `<div><span class="pkg ${t.pkg}">${t.pkgName}</span> <b style="font-size:14px">${t.title}</b></div>`, card);
      const btn = hel('button', {
        class: 'btn small ghost',
        onclick: () => {
          navigator.clipboard.writeText(t.code).then(() => {
            btn.textContent = '✓ 已复制';
            setTimeout(() => { btn.textContent = '📋 复制'; }, 1400);
          });
        },
      }, '📋 复制', hd);
      hel('pre', { class: 'code' }, pyHighlight(t.code), card);
    });
  };

  FILTERS.forEach(([id, label]) => {
    hel('button', {
      class: 'btn small' + (id === 'all' ? ' sel' : ''),
      onclick: e => {
        cur = id;
        $$('.btn', filterBar).forEach(b => b.classList.remove('sel'));
        e.currentTarget.classList.add('sel');
        render();
      },
    }, label, filterBar);
  });
  render();
})();

/* ================= §6 结业数据预览 ================= */
(() => {
  table($('#capPreview'), {
    caption: 'customers.csv 原始数据前 7 行（含缺失值与重复行 C001）',
    cls: 'dt',
    head: ['cid', 'age', 'income', 'spend', 'visits', 'tenure', 'churn'],
    alignLeft: [0],
    rows: CUST_ROWS.slice(0, 7).map(r => r.map(v => v === '' ? '<span class="hl-bad">NaN</span>' : v)),
  });
})();

/* ================= 练习区（E1–E2 热身 + E3–E6 结业项目） ================= */
Quiz.mcqList($('#e1Box'), [
  { q: '在 2×2 混淆矩阵 <code>[[12, 2], [3, 11]]</code> 中，整体准确率（Accuracy）是多少？', options: ['12 / 28 = 42.9%', '(12 + 11) / 28 = 82.1%', '(2 + 3) / 28 = 17.9%', '11 / 14 = 78.6%'], answer: 1, explain: '主对角线（TN=12 和 TP=11）是预测正确的样本，共 23 人，23/28 ≈ 82.1%。' },
  { q: '在疾病筛查中，我们最怕“把真病人漏掉没查出来”（假阴性 FN）。此时应该把分类阈值从 0.5 往哪个方向调？', options: ['调低（如 0.3），宁可多复查几个健康人也别漏诊', '调高（如 0.8），只抓最确定的病人', '保持 0.5 不能改', '随机调整'], answer: 0, explain: '阈值调低 → 更多样本被判为 1（阳性）→ 漏报 FN 减少、召回率 Recall 提高。' },
  { q: '为什么直接用 <code>sklearn</code> 的 <code>LogisticRegression()</code> 跑出来的系数，和 SPSS / <code>statsmodels</code> 略有差别？', options: ['Python 浮点数精度不够', 'sklearn 默认开启了 L2 正则化（<code>C=1.0</code>），把系数向 0 压缩了一点', 'sklearn 不能做二分类', 'statsmodels 忘了加截距'], answer: 1, explain: '设 <code>C=1e9</code> 关闭正则化后，两者的系数就会与 SPSS 对齐。' },
], 'L15E1');

Quiz.sort($('#e2Box'), {
  zones: [
    { id: 'pd', label: '🐼 pandas（整理表格）', cls: 'a' },
    { id: 'sm', label: '📊 statsmodels（统计检验与报告）', cls: 'c' },
    { id: 'sk', label: '🤖 scikit-learn（分群/降维/预测）', cls: 'b' },
  ],
  items: [
    { text: '删除缺失值并按部门求平均工资', zone: 'pd' },
    { text: '跑多元回归并报告每个变量的 p 值与调整 R²', zone: 'sm' },
    { text: '看逻辑回归里年龄的 Exp(B) 是否显著', zone: 'sm' },
    { text: '把客户按消费习惯自动分成 4 群（K-Means）', zone: 'sk' },
    { text: '把 10 个财务指标用 PCA 浓缩成 2 个主成分', zone: 'sk' },
    { text: '切分训练/测试集并用混淆矩阵评估分类准确率', zone: 'sk' },
  ],
  prog: 'L15E2',
});

PyRunner($('#e3Run'), {
  title: 'capstone_step1_clean.py',
  group: 'capstone',
  code: `
import pandas as pd

raw = pd.read_csv("customers.csv")
print("原始行数：", len(raw))
print("每列缺失数：\\n", raw.isna().sum())

# 在下面完成去重与删除缺失值，存为 clean

`,
  solution: `
import pandas as pd

raw = pd.read_csv("customers.csv")
print("原始行数：", len(raw))
print("每列缺失数：\\n", raw.isna().sum())

clean = raw.drop_duplicates().dropna().reset_index(drop=True)
print("清洗后行数：", len(clean))
`,
  pytest: `
assert 'clean' in globals(), '请把清洗后的 DataFrame 存为变量 clean'
assert len(clean) == 60, f'清洗后应剩 60 行（去掉 2 条重复 + 3 条缺失），你的是 {len(clean)} 行'
assert int(clean.isna().sum().sum()) == 0, 'clean 中仍有缺失值，请调用 dropna()'
assert int(clean.duplicated().sum()) == 0, 'clean 中仍有重复行，请调用 drop_duplicates()'
`,
  prog: 'L15E3',
});

PyRunner($('#e4Run'), {
  title: 'capstone_step2_kmeans.py',
  group: 'capstone',
  code: `
from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans

cols = ["age", "income", "spend", "visits", "tenure"]
# 1. 对 clean[cols] 标准化得到 Z
# 2. 用 KMeans(n_clusters=3, n_init=10, random_state=0) 拟合得到 km
# 3. 把 km.labels_ 写入 clean["cluster"]，打印各群均值

`,
  solution: `
from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans

cols = ["age", "income", "spend", "visits", "tenure"]
Z = StandardScaler().fit_transform(clean[cols])
km = KMeans(n_clusters=3, n_init=10, random_state=0).fit(Z)
clean["cluster"] = km.labels_

print("各群人数：\\n", clean["cluster"].value_counts().sort_index())
print("\\n各群特征均值：")
clean.groupby("cluster")[cols + ["churn"]].mean().round(2)
`,
  pytest: `
assert 'clean' in globals(), '请先运行第 1 步（E3）生成 clean 表！'
assert 'Z' in globals(), '请把标准化后的矩阵存为变量 Z（第 3 步 PCA 还要用它）'
assert 'km' in globals(), '请把 KMeans 模型存为变量 km'
assert km.n_clusters == 3, f'应分 3 群，你的 n_clusters = {km.n_clusters}'
assert 'cluster' in clean.columns, '请把 km.labels_ 写入 clean["cluster"]'
assert km.inertia_ < 200, 'inertia_ 过大，检查是否忘了先用 StandardScaler 标准化'
`,
  prog: 'L15E4',
});

PyRunner($('#e5Run'), {
  title: 'capstone_step3_pca.py',
  group: 'capstone',
  code: `
import numpy as np
from sklearn.decomposition import PCA

# 对上一步的 Z 跑 PCA() 存为 pca，计算前 2 主成分累计贡献率存为 cum2

`,
  solution: `
import numpy as np
from sklearn.decomposition import PCA

pca = PCA().fit(Z)
ratio = pca.explained_variance_ratio_
cum = np.cumsum(ratio)
cum2 = float(cum[1])

for i, (r, c) in enumerate(zip(ratio, cum), 1):
    print(f"PC{i}: 贡献率 = {r*100:.1f}%，累计 = {c*100:.1f}%")
print(f"\\n前 2 个主成分累计解释了 {cum2*100:.1f}% 的方差。")
`,
  pytest: `
assert 'Z' in globals(), '请先运行第 2 步（E4）生成标准化矩阵 Z！'
assert 'pca' in globals(), '请把 PCA 模型存为变量 pca'
assert 'cum2' in globals(), '请把前 2 主成分累计方差贡献率存为变量 cum2'
expected = float(pca.explained_variance_ratio_[:2].sum())
assert abs(float(cum2) - expected) < 1e-4, f'cum2 不对：应为 {expected:.4f}，你的结果是 {cum2}'
assert float(cum2) > 0.70, '累计贡献率异常偏低，确认输入的是标准化后的 Z'
`,
  prog: 'L15E5',
});

PyRunner($('#e6Run'), {
  title: 'capstone_step4_logistic.py',
  group: 'capstone',
  code: `
import numpy as np
import statsmodels.formula.api as smf
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, confusion_matrix

# ① statsmodels：拟合逻辑回归存为 res，打印 p 值与 Exp(B)


# ② sklearn：切分数据(test_size=0.25, random_state=42, stratify=y)
#    标准化后训练 LogisticRegression，存测试集准确率 acc 与混淆矩阵 cm

`,
  solution: `
import numpy as np
import statsmodels.formula.api as smf
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, confusion_matrix

# ① statsmodels：看显著性与 Exp(B)
res = smf.logit("churn ~ age + income + spend + visits + tenure", data=clean).fit(disp=False)
print("=== statsmodels 报告（p 值与 Exp(B)） ===")
print(pd.DataFrame({"B": res.params, "p": res.pvalues, "Exp(B)": np.exp(res.params)}).round(4))

# ② sklearn：切分 + 标准化 + 预测评估
X = clean[["age", "income", "spend", "visits", "tenure"]]
y = clean["churn"]
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)
sc = StandardScaler()
X_tr_s = sc.fit_transform(X_tr)
X_te_s = sc.transform(X_te)

clf = LogisticRegression().fit(X_tr_s, y_tr)
y_pred = clf.predict(X_te_s)
acc = float(accuracy_score(y_te, y_pred))
cm = confusion_matrix(y_te, y_pred)
print(f"\\n=== sklearn 测试集评估 ===\\n准确率 = {acc*100:.1f}%\\n混淆矩阵 =\\n{cm}")
`,
  pytest: `
assert 'clean' in globals(), '请先运行第 1 步（E3）生成 clean 表！'
assert 'res' in globals() and hasattr(res, 'pvalues'), '请用 smf.logit(...).fit() 拟合统计模型并存为 res'
assert 'acc' in globals() and 0.5 <= float(acc) <= 1.0, f'请把测试集准确率存为 acc（0~1 之间），你的是 {globals().get("acc")}'
assert 'cm' in globals() and cm.shape == (2, 2), '请把 2×2 混淆矩阵存为 cm'
assert int(cm.sum()) == 15, f'test_size=0.25 时测试集应有 15 人，你的混淆矩阵总和是 {int(cm.sum())}'
`,
  prog: 'L15E6',
});
