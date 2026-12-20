// Python Lesson 13 · scikit-learn（一）：套路、聚类与降维

/* ================= 教材数据集（例 7.4/7.5、例 9.1、例 13.3） ================= */
// 教材表 7.23：31 个地区 6 项经济指标（人均GDP、财政收入、固定资产投资、年末总人口、人均消费支出、社会消费品零售总额）
const PROV = [
  ['北京', 106497, 4723.86, 7495.99, 2171, 33802.77, 10338.0],
  ['天津', 107960, 2667.11, 11831.99, 1547, 24162.46, 5257.3],
  ['河北', 40255, 2649.18, 29448.27, 7425, 13030.69, 12990.7],
  ['山西', 34919, 1642.35, 14074.15, 3664, 11729.05, 6033.7],
  ['内蒙古', 71101, 1964.48, 13702.22, 2511, 17178.53, 6107.7],
  ['辽宁', 65354, 2127.39, 17917.89, 4382, 17199.80, 12787.2],
  ['吉林', 51086, 1229.35, 12705.29, 2753, 13763.91, 6651.9],
  ['黑龙江', 39462, 1165.88, 10182.95, 3812, 13402.54, 7640.2],
  ['上海', 103796, 5519.50, 6352.70, 2415, 34783.55, 10131.5],
  ['江苏', 87995, 8028.59, 46246.87, 7976, 20555.56, 25876.8],
  ['浙江', 77644, 4809.94, 27323.32, 5539, 24116.88, 19784.7],
  ['安徽', 35997, 2454.30, 24385.97, 6144, 12840.11, 8908.0],
  ['福建', 67966, 2544.24, 21301.38, 3839, 18850.19, 10505.9],
  ['江西', 36724, 2165.74, 17388.13, 4566, 12403.37, 5925.5],
  ['山东', 64168, 5529.33, 48312.44, 9847, 14578.36, 27761.4],
  ['河南', 39123, 3016.05, 35660.35, 9480, 11835.13, 15740.4],
  ['湖北', 50654, 3005.53, 26563.90, 5852, 14316.50, 14003.2],
  ['湖南', 42754, 2515.43, 25045.08, 6783, 14267.34, 12024.0],
  ['广东', 67503, 9366.78, 30343.03, 10849, 20975.70, 31517.6],
  ['广西', 35190, 1515.16, 16227.78, 4796, 11401.00, 6348.1],
  ['海南', 40818, 627.70, 3451.22, 911, 13575.02, 1325.1],
  ['重庆', 52321, 2154.83, 14353.24, 3017, 15139.54, 6424.0],
  ['四川', 36775, 3355.44, 25525.90, 8204, 13632.10, 13877.7],
  ['贵州', 29847, 1503.38, 10945.54, 3530, 10413.75, 3283.0],
  ['云南', 28806, 1808.15, 13500.62, 4742, 11005.41, 5103.2],
  ['西藏', 31999, 137.13, 1295.68, 324, 8245.76, 408.5],
  ['陕西', 47626, 2059.95, 18582.24, 3793, 13087.22, 6578.1],
  ['甘肃', 26165, 743.86, 8754.23, 2600, 10950.76, 2907.2],
  ['青海', 41252, 267.13, 3210.63, 588, 13611.34, 691.0],
  ['宁夏', 43805, 373.45, 3505.45, 668, 13815.63, 789.6],
  ['新疆', 40036, 1330.85, 10813.03, 2360, 12867.40, 2606.0],
];
const PROV_COLS = ['gdp_pc', 'revenue', 'invest', 'pop', 'consume', 'retail'];
const PROV_LABS = ['人均GDP(元)', '财政收入(亿元)', '固定资产投资(亿元)', '年末总人口(万人)', '人均消费(元)', '社零总额(亿元)'];
const PROV_X = PROV.map(r => r.slice(1));
const PROV_Z = St.standardize(PROV_X);

// 教材表 9.1：19 家房地产公司 4 项盈利指标
const COMP = [
  ['荣丰控股', -325.3121, -2.4395, -6.537, 72.1805],
  ['三湘印象', 14.0079, 6.8709, 15.123, 32.2961],
  ['大名城', 12.4428, 2.4066, 10.763, 44.8632],
  ['华丽家族', 12.1462, 1.9430, 3.492, 28.9605],
  ['市北高新', 13.1194, 1.4307, 3.584, 40.6840],
  ['绿地控股', 3.8021, 1.4094, 13.182, 15.1131],
  ['华鑫', 21.4702, 3.2809, 8.076, 63.5592],
  ['嘉宝', 12.3023, 2.4604, 7.164, 30.4326],
  ['新黄浦', 9.7632, 1.1112, 2.813, 17.8849],
  ['金桥', 41.9100, 3.4360, 6.951, 64.7769],
  ['万业', 22.6692, 9.9545, 17.800, 31.6369],
  ['城投', 22.9981, 4.9297, 9.625, 29.7932],
  ['陆家嘴', 25.5259, 4.9430, 15.493, 47.1955],
  ['天地源', 6.0859, 1.2433, 8.285, 23.1907],
  ['中华', 6.2539, 2.6485, 21.930, 29.1628],
  ['光明', 5.5493, 2.3430, 12.062, 21.0993],
  ['上海实业', 11.4827, 2.3953, 8.532, 32.9047],
  ['世茂', 19.9763, 3.7693, 9.783, 35.8432],
  ['临港', 21.6048, 4.3894, 9.181, 56.8668],
];
const COMP_X = COMP.map(r => r.slice(1));
const COMP_Z = St.standardize(COMP_X);
const COMP_P = St.pca(COMP_X);

// 教材表 13.9：28 位上班族公交出行调查（序号、年龄 x1、月收入 x2、性别 x3、是否坐公交 y）
const COMMUTE = [
  [1, 18, 850, 0, 0], [2, 21, 1200, 0, 0], [3, 23, 850, 0, 1], [4, 23, 950, 0, 1],
  [5, 28, 1200, 0, 1], [6, 31, 850, 0, 0], [7, 36, 1500, 0, 1], [8, 42, 1000, 0, 1],
  [9, 46, 950, 0, 1], [10, 48, 1200, 0, 0], [11, 55, 1800, 0, 1], [12, 56, 2100, 0, 1],
  [13, 58, 1800, 0, 1], [14, 18, 850, 1, 0], [15, 20, 1000, 1, 0], [16, 25, 1200, 1, 0],
  [17, 27, 1300, 1, 0], [18, 28, 1500, 1, 0], [19, 30, 950, 1, 1], [20, 32, 1000, 1, 0],
  [21, 33, 1800, 1, 0], [22, 33, 1000, 1, 0], [23, 38, 1200, 1, 0], [24, 41, 1500, 1, 0],
  [25, 45, 1800, 1, 1], [26, 48, 1000, 1, 0], [27, 52, 1500, 1, 1], [28, 56, 1800, 1, 1],
];

// 注册虚拟 CSV 文件供 PyRunner 使用
Py.addFile('provinces.csv', 'region,' + PROV_COLS.join(',') + '\n' + PROV.map(r => r.join(',')).join('\n') + '\n');
Py.addFile('companies.csv', 'company,x1,x2,x3,x4\n' + COMP.map(r => r.join(',')).join('\n') + '\n');
Py.addFile('commute.csv', 'id,age,income,male,bus\n' + COMMUTE.map(r => r.join(',')).join('\n') + '\n');

/* ================= §1 万能三步交互演示 ================= */
(() => {
  const MODELS = [
    {
      name: 'StandardScaler（标准化）',
      cls: 'StandardScaler',
      params: '（无必填超参数）',
      fitCall: 'scaler.fit(X)',
      learned: ['mean_ = [53083.8, ...]', 'scale_ = [22929.5, ...]'],
      actCall: 'Z = scaler.transform(X)',
      actKind: 'transform',
      outLabel: '标准化矩阵 Z (31×6)',
      lines: [
        'from sklearn.preprocessing import StandardScaler',
        'scaler = StandardScaler()   # ① 创建',
        'scaler.fit(X)               # ② 学习',
        'Z = scaler.transform(X)     # ③ 变换',
      ],
      msgs: [
        '点“下一步”，看 StandardScaler 如何走完万能三步。',
        '① <b>创建</b>：照图纸造出空白的 <code>scaler</code>。此时它还没见过数据，没有 <code>mean_</code> 属性。',
        '② <b>fit(X)</b>：扫一遍数据，记住每列的均值 <code>mean_</code> 和标准差 <code>scale_</code>（注意末尾下划线）。',
        '③ <b>transform(X)</b>：用记住的均值和标准差，把表格 <code>X</code> 变换为均值 0、标准差 1 的 <code>Z</code>。（也常合写成 <code>fit_transform(X)</code>。）',
      ],
    },
    {
      name: 'KMeans（聚类）',
      cls: 'KMeans',
      params: 'n_clusters=4, random_state=0',
      fitCall: 'km.fit(Z)',
      learned: ['cluster_centers_ (4×6)', 'labels_ = [1, 1, 2, ...]', 'inertia_ = 41.2'],
      actCall: 'km.predict(Z_new)',
      actKind: 'predict',
      outLabel: '新样本的类别号 [0..3]',
      lines: [
        'from sklearn.cluster import KMeans',
        'km = KMeans(n_clusters=4, random_state=0)',
        'km.fit(Z)                   # ② 迭代找中心',
        'lab = km.predict(Z_new)     # ③ 给新样本贴标签',
      ],
      msgs: [
        '点“下一步”，看 KMeans 如何走完万能三步。',
        '① <b>创建</b>：提前定好超参数 <code>n_clusters=4</code>（分 4 类）。此时还没有任何聚类中心。',
        '② <b>fit(Z)</b>：在标准化数据上反复“归队—挪中心”，学到 <code>cluster_centers_</code> 和每个样本的 <code>labels_</code>。',
        '③ <b>predict(Z_new)</b>：以后来了新地区，直接按离哪个中心最近给它贴标签（对训练样本本身直接读 <code>km.labels_</code> 即可）。',
      ],
    },
    {
      name: 'PCA（主成分降维）',
      cls: 'PCA',
      params: 'n_components=2',
      fitCall: 'pca.fit(Z)',
      learned: ['components_ (2×4)', 'explained_variance_ratio_'],
      actCall: 'scores = pca.transform(Z)',
      actKind: 'transform',
      outLabel: '降维得分矩阵 (19×2)',
      lines: [
        'from sklearn.decomposition import PCA',
        'pca = PCA(n_components=2)   # ① 保留 2 个主成分',
        'pca.fit(Z)                  # ② 找最大方差方向',
        'scores = pca.transform(Z)   # ③ 4 列浓缩成 2 列',
      ],
      msgs: [
        '点“下一步”，看 PCA 如何走完万能三步。',
        '① <b>创建</b>：定好保留 2 个主成分（也可以留空 <code>PCA()</code> 全部算出后再看碎石图决定）。',
        '② <b>fit(Z)</b>：算出主成分方向 <code>components_</code> 和方差贡献率 <code>explained_variance_ratio_</code>。',
        '③ <b>transform(Z)</b>：把每家公司投影到前 2 个主成分上，4 个指标浓缩为 2 个综合得分。',
      ],
    },
    {
      name: 'LogisticRegression（分类）',
      cls: 'LogisticRegression',
      params: 'max_iter=1000',
      fitCall: 'clf.fit(X_train, y_train)',
      learned: ['coef_ = [[0.08, ...]]', 'intercept_ = [-3.65]'],
      actCall: 'y_pred = clf.predict(X_test)',
      actKind: 'predict',
      outLabel: '预测类别 [0, 1, 0, ...]',
      lines: [
        'from sklearn.linear_model import LogisticRegression',
        'clf = LogisticRegression()  # ① 创建分类器',
        'clf.fit(X_train, y_train)   # ② 看题+答案学规则',
        'y_pred = clf.predict(X_test)# ③ 预测 0/1',
      ],
      msgs: [
        '点“下一步”，看下节课要用的分类模型——套路完全一样！',
        '① <b>创建</b>：造一个空白的逻辑回归分类器。',
        '② <b>fit(X_train, y_train)</b>：有监督学习需要同时给特征 <code>X</code> 和答案 <code>y</code>，学出系数 <code>coef_</code> 与截距 <code>intercept_</code>。',
        '③ <b>predict(X_test)</b>：对没见过答案的测试集输出预测标签 0/1（也可用 <code>predict_proba</code> 看概率）。',
      ],
    },
  ];

  let mi = 0, step = 0;
  const sel = $('#pipeSel'), svg = $('#pipeSvg');
  MODELS.forEach((m, i) => {
    hel('button', {
      class: 'btn small' + (i === 0 ? ' sel' : ''),
      onclick: () => { mi = i; step = 0; $$('.btn', sel).forEach((b, j) => b.classList.toggle('sel', j === i)); draw(); },
    }, m.name, sel);
  });

  const draw = () => {
    const m = MODELS[mi];
    $('#pipeCode').innerHTML = m.lines.map((l, i) => {
      const active = step > 0 && i === step;
      const done = i <= step;
      return `<span style="display:block;${active ? 'background:#3d4458;' : ''}opacity:${done ? 1 : 0.45}">${pyHighlight(l).trim()}</span>`;
    }).join('');
    $('#pipeMsg').innerHTML = m.msgs[step];

    svg.innerHTML = '';
    const defs = el('defs', {}, svg);
    const mk = el('marker', { id: 'pArr', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto' }, defs);
    el('path', { d: 'M0,0 L10,5 L0,10 z', fill: '#3b5bdb' }, mk);

    // Left: input data box
    if (step >= 2) {
      const g = el('g', { class: 'pop' }, svg);
      el('rect', { x: 14, y: 80, width: 112, height: 84, rx: 10, fill: 'var(--paper)', stroke: 'var(--line)', 'stroke-width': 2 }, g);
      el('text', { x: 70, y: 112, 'text-anchor': 'middle', 'font-weight': 700, 'font-size': 14 }, g).textContent = '数据表格 X';
      el('text', { x: 70, y: 134, 'text-anchor': 'middle', 'font-size': 12, fill: 'var(--muted)' }, g).textContent = m.actKind === 'predict' && mi === 3 ? '（+ 标签 y）' : '二维表格 (n×p)';
      el('line', { x1: 126, y1: 122, x2: 176, y2: 122, stroke: '#3b5bdb', 'stroke-width': 2, 'marker-end': 'url(#pArr)' }, g);
      el('text', { x: 151, y: 112, 'text-anchor': 'middle', 'font-family': 'var(--mono)', 'font-size': 11, fill: 'var(--accent)' }, g).textContent = 'fit()';
    }

    // Center: model object box
    const bx = 180, bw = 206;
    const gM = el('g', { class: step === 1 ? 'pop' : '' }, svg);
    const strokeCol = step === 0 ? 'var(--line)' : step === 1 ? 'var(--gold)' : 'var(--accent)';
    const fillCol = step === 0 ? '#f8f7f2' : step === 1 ? 'var(--gold-soft)' : 'var(--accent-soft)';
    el('rect', { x: bx, y: 26, width: bw, height: 196, rx: 14, fill: fillCol, stroke: strokeCol, 'stroke-width': 2.2 }, gM);
    el('text', { x: bx + bw / 2, y: 52, 'text-anchor': 'middle', 'font-family': 'var(--mono)', 'font-weight': 700, 'font-size': 15 }, gM).textContent = step === 0 ? '（尚未创建模型）' : m.cls + ' 对象';
    if (step >= 1) {
      el('text', { x: bx + bw / 2, y: 74, 'text-anchor': 'middle', 'font-size': 11, fill: 'var(--muted)' }, gM).textContent = '超参数：' + m.params;
      el('line', { x1: bx + 14, y1: 86, x2: bx + bw - 14, y2: 86, stroke: 'var(--line)' }, gM);
      el('text', { x: bx + 16, y: 106, 'font-size': 12, 'font-weight': 700, fill: step >= 2 ? 'var(--true)' : 'var(--muted)' }, gM).textContent = step >= 2 ? '✅ 已学到的属性（带 _）：' : '⏳ 还未 fit，无 _ 属性';
      if (step >= 2) {
        m.learned.forEach((s, idx) => {
          el('text', { x: bx + 18, y: 130 + idx * 24, 'font-family': 'var(--mono)', 'font-size': 12, fill: 'var(--ink)' }, gM).textContent = '· ' + s;
        });
      }
    }

    // Right: output box on step 3
    if (step >= 3) {
      const gO = el('g', { class: 'pop' }, svg);
      el('line', { x1: bx + bw, y1: 122, x2: 432, y2: 122, stroke: '#3b5bdb', 'stroke-width': 2, 'marker-end': 'url(#pArr)' }, gO);
      el('text', { x: 408, y: 110, 'text-anchor': 'middle', 'font-family': 'var(--mono)', 'font-size': 10.5, fill: 'var(--accent)' }, gO).textContent = m.actKind + '()';
      el('rect', { x: 436, y: 76, width: 114, height: 92, rx: 12, fill: 'var(--true-soft)', stroke: 'var(--true)', 'stroke-width': 2 }, gO);
      el('text', { x: 493, y: 110, 'text-anchor': 'middle', 'font-weight': 700, 'font-size': 13, fill: '#1b5e20' }, gO).textContent = m.actKind === 'transform' ? '变换后的数据' : '预测标签';
      el('text', { x: 493, y: 134, 'text-anchor': 'middle', 'font-size': 11, fill: 'var(--ink)' }, gO).textContent = m.outLabel;
    }
  };

  $('#pipeNext').addEventListener('click', () => { if (step < 3) { step++; draw(); } });
  $('#pipeReset').addEventListener('click', () => { step = 0; draw(); });
  draw();
})();

PyRunner($('#r1'), {
  title: 'three_steps.py',
  code: `
import pandas as pd
from sklearn.preprocessing import StandardScaler

df = pd.read_csv("provinces.csv")
X = df[["gdp_pc", "pop"]]          # 注意两层方括号：二维表格！

scaler = StandardScaler()          # ① 创建
print("fit 之前有 mean_ 吗？", hasattr(scaler, "mean_"))

scaler.fit(X)                      # ② 学习
print("fit 之后有 mean_ 吗？", hasattr(scaler, "mean_"))
print("学到的均值 mean_ =", scaler.mean_.round(2))

Z = scaler.transform(X)            # ③ 变换
print("前 3 个地区标准化结果：\\n", Z[:3].round(2))
`,
});

/* ================= §2 StandardScaler 邻居对比 ================= */
(() => {
  const sx = $('#zsX'), sy = $('#zsY');
  PROV_LABS.forEach((l, i) => {
    hel('option', { value: i }, l, sx);
    hel('option', { value: i }, l, sy);
  });
  sx.value = '0'; sy.value = '3'; // 人均GDP vs 年末总人口（量级差距最明显）

  // 教材表 7.27：描述统计表
  table($('#zsTable'), {
    caption: '31 个地区 6 项指标的原始量级（对应教材表 7.27）',
    cls: 'dt',
    head: ['指标', '最小值', '最大值', '均值', '标准差 (n−1)'],
    alignLeft: [0],
    rows: PROV_LABS.map((lab, j) => {
      const col = PROV_X.map(r => r[j]);
      return [lab, fmt(Math.min(...col), 2), fmt(Math.max(...col), 2), fmt(St.mean(col), 2), fmt(St.sd(col), 2)];
    }),
  });

  let picked = 0; // 默认选中北京
  const nearest = (pts, idx, k = 3) => pts.map((p, i) => [i, St.dist(p, pts[idx])])
    .filter(([i]) => i !== idx)
    .sort((a, b) => a[1] - b[1])
    .slice(0, k)
    .map(([i]) => i);

  const draw = () => {
    const ix = +sx.value, iy = +sy.value;
    const rawPts = PROV_X.map(r => [r[ix], r[iy]]);
    const stdPts = PROV_Z.map(r => [r[ix], r[iy]]);
    const nnRaw = nearest(rawPts, picked);
    const nnStd = nearest(stdPts, picked);

    // 左图：等比例坐标（让较大跨度决定两轴跨度，直观看到扁线）
    const xs = rawPts.map(p => p[0]), ys = rawPts.map(p => p[1]);
    const mx = (Math.min(...xs) + Math.max(...xs)) / 2, my = (Math.min(...ys) + Math.max(...ys)) / 2;
    const span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) * 0.58 || 1;
    const P1 = Plot($('#zsRaw'), {
      w: 360, h: 320, x: [mx - span, mx + span], y: [my - span, my + span],
      xlabel: PROV_LABS[ix], ylabel: PROV_LABS[iy], m: { l: 58, b: 42 },
      xfmt: v => Math.abs(v) >= 10000 ? (v / 10000).toFixed(1) + 'w' : fmt(v, 0),
      yfmt: v => Math.abs(v) >= 10000 ? (v / 10000).toFixed(1) + 'w' : fmt(v, 0),
    });
    nnRaw.forEach(j => P1.seg(rawPts[picked][0], rawPts[picked][1], rawPts[j][0], rawPts[j][1], { stroke: 'var(--false)', 'stroke-width': 2 }));
    rawPts.forEach(([x, y], i) => {
      const isP = i === picked, isN = nnRaw.includes(i);
      const d = P1.dot(x, y, {
        r: isP ? 7 : isN ? 6 : 4.5,
        fill: isP ? 'var(--gold)' : isN ? 'var(--false)' : 'var(--accent)',
        'fill-opacity': isP || isN ? 1 : 0.65,
        stroke: isP ? '#1f2430' : 'none', 'stroke-width': 1.5,
        style: 'cursor:pointer',
      }, isP || isN ? P1.top : P1.layer);
      d.addEventListener('click', () => { picked = i; draw(); });
      if (isP || isN) P1.text(x, y, ' ' + PROV[i][0], { 'font-size': 11, fill: isP ? '#6b4500' : 'var(--false)', 'font-weight': 700 }, P1.top);
    });

    // 右图：标准化 z 分数
    const P2 = Plot($('#zsStd'), {
      w: 360, h: 320, x: [-3.2, 3.2], y: [-3.2, 3.2],
      xlabel: 'Z(' + PROV_LABS[ix] + ')', ylabel: 'Z(' + PROV_LABS[iy] + ')', m: { l: 48, b: 42 },
    });
    P2.seg(-3.2, 0, 3.2, 0, { stroke: '#d6d1c4', 'stroke-dasharray': '4 4' });
    P2.seg(0, -3.2, 0, 3.2, { stroke: '#d6d1c4', 'stroke-dasharray': '4 4' });
    nnStd.forEach(j => P2.seg(stdPts[picked][0], stdPts[picked][1], stdPts[j][0], stdPts[j][1], { stroke: 'var(--true)', 'stroke-width': 2 }));
    stdPts.forEach(([x, y], i) => {
      const isP = i === picked, isN = nnStd.includes(i);
      const d = P2.dot(x, y, {
        r: isP ? 7 : isN ? 6 : 4.5,
        fill: isP ? 'var(--gold)' : isN ? 'var(--true)' : 'var(--accent)',
        'fill-opacity': isP || isN ? 1 : 0.65,
        stroke: isP ? '#1f2430' : 'none', 'stroke-width': 1.5,
        style: 'cursor:pointer',
      }, isP || isN ? P2.top : P2.layer);
      d.addEventListener('click', () => { picked = i; draw(); });
      if (isP || isN) P2.text(x, y, ' ' + PROV[i][0], { 'font-size': 11, fill: isP ? '#6b4500' : 'var(--true)', 'font-weight': 700 }, P2.top);
    });

    const same = nnRaw.filter(i => nnStd.includes(i)).length;
    $('#zsMsg').innerHTML = `当前选中：<b>${PROV[picked][0]}</b>（${PROV_LABS[ix]} = ${PROV[picked][ix + 1]}，${PROV_LABS[iy]} = ${PROV[picked][iy + 1]}）。<br>` +
      `原始距离最近的 3 个邻居：<b style="color:var(--false)">${nnRaw.map(i => PROV[i][0]).join('、')}</b>；` +
      `标准化后最近的 3 个邻居：<b style="color:var(--true)">${nnStd.map(i => PROV[i][0]).join('、')}</b>` +
      (same < 3 ? `（有 <b>${3 - same}</b> 个邻居换人了！因为原始数据里大单位的指标几乎垄断了距离。）` : '（这两个指标量级相近，3 个邻居相同。）');
  };

  sx.addEventListener('change', draw);
  sy.addEventListener('change', draw);
  draw();
})();

PyRunner($('#r2'), {
  title: 'standardize.py',
  code: `
import pandas as pd
from sklearn.preprocessing import StandardScaler

df = pd.read_csv("provinces.csv")
cols = ["gdp_pc", "revenue", "invest", "pop", "consume", "retail"]

scaler = StandardScaler()
Z = scaler.fit_transform(df[cols])       # fit + transform 一步到位
z_df = pd.DataFrame(Z, columns=cols, index=df["region"])

print("标准化后各列均值（都接近 0）：")
print(z_df.mean().round(4))
print("\\n标准化后各列标准差（总体标准差 ddof=0 精确为 1）：")
print(z_df.std(ddof=0).round(4))
z_df.head(5).round(3)
`,
});

/* ================= §3 train_test_split 演示 ================= */
(() => {
  const upd = () => {
    const ratio = +$('#ttsSize').value;
    $('#ttsSizeV').textContent = ratio.toFixed(2);
    const seed = parseInt($('#ttsSeed').value, 10) || 0;
    const strat = $('#ttsStrat').checked;
    const rng = RNG(seed * 97 + 13);
    const n = COMMUTE.length;
    const nTest = Math.round(n * ratio);
    let trainIdx = [], testIdx = [];

    if (strat) {
      const idx0 = rng.shuffle(COMMUTE.map((r, i) => i).filter(i => COMMUTE[i][4] === 0));
      const idx1 = rng.shuffle(COMMUTE.map((r, i) => i).filter(i => COMMUTE[i][4] === 1));
      const t1 = Math.round(idx1.length * ratio);
      const t0 = nTest - t1;
      testIdx = [...idx0.slice(0, t0), ...idx1.slice(0, t1)];
      trainIdx = [...idx0.slice(t0), ...idx1.slice(t1)];
    } else {
      const all = rng.shuffle(COMMUTE.map((_, i) => i));
      testIdx = all.slice(0, nTest);
      trainIdx = all.slice(nTest);
    }
    trainIdx.sort((a, b) => a - b);
    testIdx.sort((a, b) => a - b);

    const renderGroup = (elBox, elHead, title, idxs) => {
      const y1 = idxs.filter(i => COMMUTE[i][4] === 1).length;
      const pct = idxs.length ? (y1 / idxs.length * 100).toFixed(1) : '0.0';
      elHead.textContent = `${title}（${idxs.length} 人，公交 y=1 占 ${pct}%）`;
      elBox.innerHTML = idxs.map(i => `<span class="person y${COMMUTE[i][4]}" title="编号 ${COMMUTE[i][0]}，年龄 ${COMMUTE[i][1]}，y=${COMMUTE[i][4]}">${COMMUTE[i][0]}</span>`).join('');
      return { n: idxs.length, y1, pct: +pct };
    };
    const tr = renderGroup($('#ttsTrain'), $('#ttsTrainH'), '训练集 X_train', trainIdx);
    const te = renderGroup($('#ttsTest'), $('#ttsTestH'), '测试集 X_test', testIdx);
    const totY1 = COMMUTE.filter(r => r[4] === 1).length;
    const totPct = (totY1 / n * 100).toFixed(1);
    const diff = Math.abs(tr.pct - te.pct);
    $('#ttsMsg').className = 'msg ' + (diff > 18 ? 'warn' : 'info');
    $('#ttsMsg').innerHTML = `全体 28 人中坐公交（红）占 <b>${totPct}%</b>（${totY1}/28）。当前切分：训练集 ${tr.pct}% vs 测试集 ${te.pct}%。` +
      (strat ? ' ✅ 开启了 <code>stratify=y</code>，两边比例紧贴总体。' : (diff > 18 ? ' ⚠️ 没开分层抽样，测试集比例明显偏了！勾选 <code>stratify=y</code> 再试。' : ' 换几个 <code>random_state</code> 看看不分层时比例会不会跑偏。'));
  };
  $('#ttsSize').addEventListener('input', upd);
  $('#ttsSeed').addEventListener('input', upd);
  $('#ttsStrat').addEventListener('change', upd);
  $('#ttsGo').addEventListener('click', () => { $('#ttsSeed').value = (parseInt($('#ttsSeed').value, 10) || 0) + 1; upd(); });
  upd();
})();

PyRunner($('#r3'), {
  title: 'split.py',
  code: `
import pandas as pd
from sklearn.model_selection import train_test_split

df = pd.read_csv("commute.csv")
X = df[["age", "income", "male"]]
y = df["bus"]

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.25, random_state=42, stratify=y
)
print("训练集形状：", X_train.shape, "公交比例：", round(y_train.mean(), 3))
print("测试集形状：", X_test.shape,  "公交比例：", round(y_test.mean(), 3))
`,
});

/* ================= §4 K-Means 交互演示 + 肘部图 ================= */
(() => {
  const kx = $('#kmX'), ky = $('#kmY');
  PROV_LABS.forEach((l, i) => {
    hel('option', { value: i }, l, kx);
    hel('option', { value: i }, l, ky);
  });
  kx.value = '0'; ky.value = '5'; // 人均GDP vs 社零总额

  let centers = [], labels = null, phase = 'assign', iter = 0, converged = false, timer = null;
  let rngSeq = 1301;
  const getPts = () => { const ix = +kx.value, iy = +ky.value; return PROV_Z.map(r => [r[ix], r[iy]]); };
  const stopPlay = () => { if (timer) { clearInterval(timer); timer = null; $('#kmPlay').textContent = '⏵ 自动播放'; } };

  // 计算不同 k (1..6) 的最优 WSS（多起点取最小）绘制肘部图
  const drawElbow = () => {
    const pts = getPts(), curK = +$('#kmK').value;
    const wss = [];
    for (let k = 1; k <= 6; k++) {
      let best = Infinity;
      for (let t = 0; t < 8; t++) {
        const rng = RNG(k * 997 + t * 31 + 7);
        const init = rng.shuffle(pts).slice(0, k);
        const res = St.kmeans(pts, k, init);
        if (res.wss < best) best = res.wss;
      }
      wss.push([k, best]);
    }
    const maxW = wss[0][1] * 1.1;
    const E = Plot($('#kmElbow'), { w: 280, h: 260, x: [0.6, 6.4], y: [0, maxW], xticks: [1, 2, 3, 4, 5, 6], xlabel: '聚类数 k', ylabel: '组内平方和 inertia_', m: { l: 48, b: 38 } });
    E.line(wss, { stroke: 'var(--accent)', 'stroke-width': 2.2 });
    wss.forEach(([k, w]) => {
      const sel = k === curK;
      E.dot(k, w, { r: sel ? 7 : 4.5, fill: sel ? 'var(--gold)' : 'var(--accent)', stroke: sel ? '#1f2430' : '#fff', 'stroke-width': 1.5, 'fill-opacity': 1 });
      E.text(k, w + maxW * 0.04, fmt(w, 1), { 'text-anchor': 'middle', 'font-size': 10, fill: sel ? '#6b4500' : 'var(--muted)', 'font-weight': sel ? 700 : 400 });
    });
  };

  const drawPlot = () => {
    const pts = getPts(), k = +$('#kmK').value;
    $('#kmKV').textContent = k;
    const ix = +kx.value, iy = +ky.value;
    const P = Plot($('#kmPlot'), {
      w: 480, h: 320, x: [-2.2, 3.2], y: [-1.8, 3.2],
      xlabel: 'Z(' + PROV_LABS[ix] + ')', ylabel: 'Z(' + PROV_LABS[iy] + ')', m: { l: 46, b: 40 },
    });
    if (labels && centers.length === k) {
      pts.forEach(([x, y], i) => {
        const c = centers[labels[i]];
        P.seg(x, y, c[0], c[1], { stroke: PALETTE[labels[i]], 'stroke-opacity': 0.25, 'stroke-width': 1.2 });
      });
    }
    pts.forEach(([x, y], i) => {
      const col = labels ? PALETTE[labels[i]] : 'var(--muted)';
      P.dot(x, y, { r: 5, fill: col, 'fill-opacity': labels ? 0.85 : 0.55 });
      if (i === 0 || i === 8 || i === 9 || i === 14 || i === 18 || i === 25) {
        P.text(x + 0.08, y + 0.08, PROV[i][0], { 'font-size': 10, fill: 'var(--muted)' });
      }
    });
    centers.forEach(([cx, cy], j) => {
      const col = PALETTE[j];
      const sx = P.sx(cx), sy = P.sy(cy);
      el('path', { d: `M${sx},${sy - 9} L${sx + 9},${sy} L${sx},${sy + 9} L${sx - 9},${sy} Z`, fill: col, stroke: '#fff', 'stroke-width': 2 }, P.top);
      el('text', { x: sx, y: sy - 12, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: col }, P.top).textContent = 'C' + j;
    });
    P.onClick((x, y) => {
      if (centers.length >= k) return;
      centers.push([x, y]);
      labels = null; phase = 'assign'; iter = 0; converged = false;
      drawPlot(); updateMsg();
    });
  };

  const updateMsg = () => {
    const k = +$('#kmK').value, msg = $('#kmMsg');
    if (centers.length < k) {
      msg.className = 'msg warn';
      msg.innerHTML = `请在左图上点击放置初始中心：已放 <b>${centers.length} / ${k}</b> 个（或点“随机初始中心”）。`;
      return;
    }
    const pts = getPts();
    const wss = labels ? St.sum(pts.map((p, i) => St.dist(p, centers[labels[i]]) ** 2)) : null;
    if (converged) {
      const sizes = centers.map((_, j) => labels.filter(l => l === j).length);
      msg.className = 'msg ok';
      msg.innerHTML = `✅ 第 ${iter} 轮收敛！中心不再移动。组内平方和 inertia_ = <b>${fmt(wss, 2)}</b>，各类地区数：${sizes.map((n, j) => `<span style="color:${PALETTE[j]};font-weight:700">类${j}: ${n}个</span>`).join('，')}。`;
    } else if (!labels) {
      msg.className = 'msg info';
      msg.innerHTML = `已放好 ${k} 个初始中心。点“下一步”执行<b>① 归队</b>（把每个地区分给最近的中心）。`;
    } else if (phase === 'move') {
      msg.className = 'msg info';
      msg.innerHTML = `第 ${iter} 轮 · 已完成<b>① 归队</b>（当前 inertia_ = ${fmt(wss, 2)}）。再点“下一步”执行<b>② 挪中心</b>（把菱形移到本队均值处）。`;
    } else {
      msg.className = 'msg info';
      msg.innerHTML = `第 ${iter} 轮 · 已完成<b>② 挪中心</b>（当前 inertia_ = ${fmt(wss, 2)}）。再点“下一步”重新归队。`;
    }
  };

  const doStep = () => {
    const pts = getPts(), k = +$('#kmK').value;
    if (centers.length < k) { randInit(); return; }
    if (converged) { stopPlay(); return; }
    if (phase === 'assign') {
      iter++;
      labels = pts.map(p => { let b = 0; for (let j = 1; j < k; j++) if (St.dist(p, centers[j]) < St.dist(p, centers[b])) b = j; return b; });
      phase = 'move';
    } else {
      const nextC = centers.map((c, j) => {
        const mem = pts.filter((_, i) => labels[i] === j);
        return mem.length ? [St.mean(mem.map(m => m[0])), St.mean(mem.map(m => m[1]))] : c.slice();
      });
      const moved = Math.max(...nextC.map((c, j) => St.dist(c, centers[j])));
      centers = nextC;
      phase = 'assign';
      if (moved < 1e-4) { converged = true; stopPlay(); }
    }
    drawPlot(); updateMsg();
  };

  const randInit = () => {
    stopPlay();
    const pts = getPts(), k = +$('#kmK').value;
    const rng = RNG(rngSeq++);
    centers = rng.shuffle(pts).slice(0, k).map(p => p.slice());
    labels = null; phase = 'assign'; iter = 0; converged = false;
    drawPlot(); drawElbow(); updateMsg();
  };

  $('#kmRand').addEventListener('click', randInit);
  $('#kmStep').addEventListener('click', doStep);
  $('#kmPlay').addEventListener('click', () => {
    if (timer) { stopPlay(); return; }
    if (centers.length < +$('#kmK').value || converged) randInit();
    $('#kmPlay').textContent = '⏸ 暂停';
    timer = setInterval(doStep, 650);
  });
  $('#kmClear').addEventListener('click', () => { stopPlay(); centers = []; labels = null; iter = 0; converged = false; drawPlot(); updateMsg(); });
  kx.addEventListener('change', randInit);
  ky.addEventListener('change', randInit);
  $('#kmK').addEventListener('input', randInit);
  randInit();
})();

PyRunner($('#r4'), {
  title: 'kmeans_provinces.py',
  code: `
import pandas as pd
from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans

df = pd.read_csv("provinces.csv")
cols = ["gdp_pc", "revenue", "invest", "pop", "consume", "retail"]
Z = StandardScaler().fit_transform(df[cols])

km = KMeans(n_clusters=4, n_init=10, random_state=0)
km.fit(Z)
df["cluster"] = km.labels_

for c, g in df.groupby("cluster"):
    print(f"第 {c} 类（{len(g)} 个）：", "、".join(g["region"]))

print("\\n最终聚类中心（标准化单位，对照教材表 7.30）：")
pd.DataFrame(km.cluster_centers_, columns=cols).round(3)
`,
});

/* ================= §5 PCA 旋转投影 + 碎石图 ================= */
(() => {
  const deg = Math.PI / 180;
  // 教材例 9.1：资产净利率 x2 (col 1) vs 净资产收益率 x3 (col 2)，均已标准化
  const D2 = COMP_Z.map(r => [r[1], r[2]]);
  const p2 = St.pca(D2);
  const bestAng = ((Math.atan2(p2.vectors[1][0], p2.vectors[0][0]) / deg) % 180 + 180) % 180;
  const projVar = a => { const c = Math.cos(a * deg), s = Math.sin(a * deg); return St.variance(D2.map(p => p[0] * c + p[1] * s)); };

  const P = Plot($('#pcRot'), { w: 420, h: 360, x: [-3.2, 3.2], y: [-3.2, 3.2], xlabel: 'Z(资产净利率 x₂)', ylabel: 'Z(净资产收益率 x₃)', m: { l: 46, b: 40 } });
  let ang = 135;
  const drawRot = () => {
    const c = Math.cos(ang * deg), s = Math.sin(ang * deg), L = 3.0;
    P.clear();
    P.seg(L * s, -L * c, -L * s, L * c, { stroke: '#d9d4c5', 'stroke-dasharray': '4 4' });
    P.seg(-L * c, -L * s, L * c, L * s, { stroke: 'var(--gold)', 'stroke-width': 2.5 });
    D2.forEach(([x, y]) => {
      const t = x * c + y * s;
      P.seg(x, y, t * c, t * s, { stroke: '#b9c6f5', 'stroke-width': 1 });
      P.dot(x, y, { r: 4.5, fill: 'var(--muted)', 'fill-opacity': 0.55 });
      P.dot(t * c, t * s, { r: 3.5, fill: 'var(--accent)', 'fill-opacity': 0.9 });
    });
    const h = P.dot(2.75 * c, 2.75 * s, { r: 10, fill: 'var(--gold)', stroke: '#fff', 'stroke-width': 2, 'fill-opacity': 1 }, P.top);
    P.draggable(h, (x, y) => { ang = ((Math.atan2(y, x) / deg) % 180 + 180) % 180; drawRot(); });

    const v = projVar(ang), share = v / 2 * 100;
    const hit = Math.min(Math.abs(ang - bestAng), 180 - Math.abs(ang - bestAng)) < 2;
    const box = $('#pcRotMsg');
    box.className = 'msg ' + (hit ? 'ok' : 'info');
    box.innerHTML = `方向角 θ = <b>${fmt(ang, 1)}°</b><br>当前投影方差 = <b>${fmt(v, 3)}</b>（占总方差 2 的 <b>${fmt(share, 1)}%</b>）` +
      (hit ? `<br>🎯 <b>已对准第一主成分！</b>仅用这 1 个方向就装下了 ${fmt(p2.prop[0] * 100, 1)}% 的信息。` : '<br>拖动图上的橙色圆点，试着把投影方差调到最大。');
  };
  $('#pcSnap').addEventListener('click', () => {
    const a0 = ang; let d = bestAng - a0; if (d > 90) d -= 180; if (d < -90) d += 180;
    const t0 = performance.now();
    const tick = now => {
      const k = Math.min(1, (now - t0) / 600);
      ang = ((a0 + d * (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2)) % 180 + 180) % 180;
      drawRot();
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  drawRot();

  // 4 个指标碎石图与累计贡献率表
  const updScree = () => {
    const m = +$('#pcM').value;
    $('#pcMV').textContent = m;
    const S = Plot($('#pcScree'), { w: 360, h: 250, x: [0.5, 4.5], y: [0, 2.5], xticks: [1, 2, 3, 4], xlabel: '主成分序号', ylabel: '特征根 λ', m: { l: 44, b: 38 } });
    S.seg(0.5, 1, 4.5, 1, { stroke: 'var(--false)', 'stroke-dasharray': '5 4' });
    S.text(4.35, 1.07, 'λ = 1', { 'text-anchor': 'end', fill: 'var(--false)', 'font-size': 11 });
    S.line(COMP_P.values.map((v, i) => [i + 1, v]), { stroke: 'var(--accent)', 'stroke-width': 2.2 });
    COMP_P.values.forEach((v, i) => {
      const kept = i < m;
      S.rect(i + 1 - 0.22, 0, i + 1 + 0.22, v, { fill: kept ? 'var(--accent)' : '#d9d4c5', opacity: kept ? 0.35 : 0.45 });
      S.dot(i + 1, v, { r: 6, fill: kept ? 'var(--accent)' : 'var(--muted)', 'fill-opacity': 1 });
      S.text(i + 1, v + 0.1, fmt(v, 3), { 'text-anchor': 'middle', 'font-size': 11, 'font-weight': kept ? 700 : 400 });
    });

    table($('#pcTable'), {
      caption: '解释的总方差（对照教材表 9.4）',
      cls: 'spss-out',
      head: ['主成分', '特征根 λ', '方差贡献率 %', '累计贡献率 %'],
      alignLeft: [0],
      rows: COMP_P.values.map((v, i) => [`PC${i + 1}`, fmt(v, 3), fmt(COMP_P.prop[i] * 100, 2) + '%', fmt(COMP_P.cum[i] * 100, 2) + '%']),
      cellClass: (i, j) => (i < m && j === 3 ? 'key' : ''),
    });
    const cumPct = COMP_P.cum[m - 1] * 100;
    const msg = $('#pcMsg');
    msg.className = 'msg ' + (cumPct >= 80 ? 'ok' : 'warn');
    msg.innerHTML = `保留前 <b>${m}</b> 个主成分，累计方差贡献率 = <b>${fmt(cumPct, 2)}%</b>` +
      (cumPct >= 80 ? ' ≥ 80% ✅ 达到教材经验门槛，可以放心降维！' : ' &lt; 80%，信息损失偏多，再往右拖一格试试。');
  };
  $('#pcM').addEventListener('input', updScree);
  updScree();
})();

PyRunner($('#r5'), {
  title: 'pca_companies.py',
  code: `
import numpy as np
import pandas as pd
from sklearn.preprocessing import StandardScaler
from sklearn.decomposition import PCA

df = pd.read_csv("companies.csv")
Z = StandardScaler().fit_transform(df[["x1", "x2", "x3", "x4"]])

pca = PCA()                        # 不指定 n_components：全部算出
pca.fit(Z)

ratio = pca.explained_variance_ratio_
cum = np.cumsum(ratio)
for i, (r, c) in enumerate(zip(ratio, cum), 1):
    print(f"PC{i}: 贡献率 = {r*100:.2f}%，累计 = {c*100:.2f}%")
`,
});

/* ================= §6 sklearn ↔ SPSS 对照表 ================= */
(() => {
  const rows = [
    ['StandardScaler', '<code>mean_</code> / <code>scale_</code>', '描述统计 → Mean / Std. Deviation', '各列均值与标准差。注意 sklearn 默认分母为 n，SPSS 为 n−1，差一个常数倍，不影响后续聚类与 PCA 比例。'],
    ['KMeans', '<code>labels_</code>', 'Cluster Membership（QCL_1）', '每个样本所属的类别编号。sklearn 从 <b>0</b> 开始（0, 1, 2, 3），SPSS 从 1 开始，且类号顺序可能互换。'],
    ['KMeans', '<code>cluster_centers_</code>', 'Final Cluster Centers（表 7.30）', '各类在每个指标上的均值（中心点坐标），用来给每一类起名字（如“发达地区”“中等发达地区”）。'],
    ['KMeans', '<code>inertia_</code>', '各点到类中心的平方距离和', '组内平方和（WSS）。越小说明类内越紧凑，用来画“肘部图”挑选 k。'],
    ['PCA', '<code>explained_variance_ratio_</code>', 'Total Variance Explained → % of Variance', '每个主成分解释的方差比例（乘 100 就是 SPSS 里的百分比）。'],
    ['PCA', '<code>np.cumsum(explained_variance_ratio_)</code>', 'Total Variance Explained → Cumulative %', '累计方差贡献率，常用门槛 ≥ 80%。'],
    ['PCA', '<code>components_.T * np.sqrt(explained_variance_)</code>', 'Component Matrix 成分载荷矩阵（表 9.5）', '主成分与原始指标的相关系数（载荷）。<code>components_</code> 本身是单位特征向量，乘以 √特征根 才是载荷。'],
  ];
  table($('#mapTbl'), {
    cls: 'dt maptbl',
    head: ['模型', 'sklearn 属性 / 表达式', '对应 SPSS 结果表'],
    alignLeft: [0, 1, 2],
    rows: rows.map(([m, attr, spss, exp]) => [
      m,
      `<span data-exp="${esc(exp)}" style="cursor:pointer">${attr}</span>`,
      spss,
    ]),
  });
  bindExplain($('#mapTbl'), $('#mapMsg'));
  $('#mapMsg').className = 'msg info';
  $('#mapMsg').innerHTML = '👆 点击上表中间列任意一个蓝色属性，查看它与 SPSS 的对应细节。';
})();

PyRunner($('#r6'), {
  title: 'pca_loadings.py',
  code: `
import numpy as np
import pandas as pd
from sklearn.preprocessing import StandardScaler
from sklearn.decomposition import PCA

df = pd.read_csv("companies.csv")
cols = ["x1", "x2", "x3", "x4"]
Z = StandardScaler().fit_transform(df[cols])

pca = PCA(n_components=2).fit(Z)
# 载荷 = 特征向量 × √特征根（与教材表 9.5 对照，注意整列符号可能相反）
loadings = pca.components_.T * np.sqrt(pca.explained_variance_)
pd.DataFrame(loadings, index=cols, columns=["PC1", "PC2"]).round(3)
`,
});

/* ================= 练习区 ================= */
Quiz.mcqList($('#e1Box'), [
  { q: '在 scikit-learn 里，以下划线结尾的属性（如 <code>km.labels_</code>、<code>scaler.mean_</code>）什么时候才会出现？', options: ['创建模型对象时就有', '调用 <code>fit()</code> 训练之后才有', '调用 <code>predict()</code> 之后才有', '导入模块时就有'], answer: 1, explain: '这是 sklearn 的统一约定：带下划线结尾的属性表示“从数据中学出来的东西”，必须先 fit()。' },
  { q: '报错 <code>Expected 2D array, got 1D array instead</code>，最常见的原因是？', options: ['数据里有缺失值', '忘了先标准化', '只选了一列并写成了 <code>df["age"]</code>（1 维）而不是 <code>df[["age"]]</code>（2 维）', '样本数太少'], answer: 2, explain: 'sklearn 要求特征矩阵 X 永远是二维表格（行×列），单列要用两层方括号 <code>df[["age"]]</code>。' },
  { q: '为什么 <code>train_test_split</code> 里常写 <code>random_state=42</code>？', options: ['42 号算法准确率最高', '固定随机种子，让每次切分结果完全一样、可复现', '表示测试集占 42%', '不写会报错'], answer: 1, explain: '写任何固定整数都行（0、42、2026），作用是保证结果可复现。' },
  { q: '对测试集 <code>X_test</code> 做标准化时，正确的做法是？', options: ['在训练集上 <code>fit_transform</code>，测试集上只 <code>transform</code>', '测试集单独 <code>fit_transform</code>', '不用标准化测试集', '先对测试集 fit 再对训练集 transform'], answer: 0, explain: '测试集模拟未来新数据，必须用训练集学到的均值和标准差来变换，防止“偷看考试题”（数据泄露）。' },
], 'L14E1');

Quiz.sort($('#e2Box'), {
  zones: [
    { id: 'prep', label: '🧹 预处理 / 切分', cls: 'a' },
    { id: 'unsup', label: '🔍 无监督：聚类与降维', cls: 'c' },
    { id: 'sup', label: '🎯 有监督：分类预测', cls: 'b' },
  ],
  items: [
    { text: '<code>StandardScaler</code>', zone: 'prep' },
    { text: '<code>train_test_split</code>', zone: 'prep' },
    { text: '<code>KMeans</code>', zone: 'unsup' },
    { text: '<code>PCA</code>', zone: 'unsup' },
    { text: '<code>LinearDiscriminantAnalysis</code>', zone: 'sup' },
    { text: '<code>LogisticRegression</code>', zone: 'sup' },
  ],
  prog: 'L14E2',
});

PyRunner($('#e3Run'), {
  title: 'ex3_kmeans.py',
  code: `
import pandas as pd
from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans

df = pd.read_csv("provinces.csv")
cols = ["gdp_pc", "revenue", "invest", "pop", "consume", "retail"]

# 1. 标准化得到 Z
# 2. 用 KMeans(n_clusters=3, n_init=10, random_state=0) 拟合，存为 km
# 3. 把 km.labels_ 存进 df["cluster"]
# 4. 打印每一类有哪些地区

`,
  solution: `
import pandas as pd
from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans

df = pd.read_csv("provinces.csv")
cols = ["gdp_pc", "revenue", "invest", "pop", "consume", "retail"]

Z = StandardScaler().fit_transform(df[cols])
km = KMeans(n_clusters=3, n_init=10, random_state=0).fit(Z)
df["cluster"] = km.labels_

for c, g in df.groupby("cluster"):
    print(f"类 {c} ({len(g)} 个)：", "、".join(g["region"]))
`,
  pytest: `
assert 'km' in globals(), '没有找到变量 km'
assert km.n_clusters == 3, f'应分成 3 类，你的 n_clusters = {km.n_clusters}'
assert 'cluster' in df.columns, '没有把类别号存进 df["cluster"]'
assert len(df['cluster'].unique()) == 3, 'df["cluster"] 应包含 3 个类别'
assert km.inertia_ < 110, '看起来像是直接对未标准化的原始数据做了聚类，别忘了先用 StandardScaler！'
`,
  prog: 'L14E3',
});

PyRunner($('#e4Run'), {
  title: 'ex4_pca.py',
  code: `
import numpy as np
import pandas as pd
from sklearn.preprocessing import StandardScaler
from sklearn.decomposition import PCA

df = pd.read_csv("companies.csv")
cols = ["x1", "x2", "x3", "x4"]

# 1. 标准化后跑 PCA()
# 2. 存 ratio = pca.explained_variance_ratio_
# 3. 存 cum = np.cumsum(ratio)
# 4. 用代码算出累计 >= 0.8 最少需要几个主成分，存为整数 k80

`,
  solution: `
import numpy as np
import pandas as pd
from sklearn.preprocessing import StandardScaler
from sklearn.decomposition import PCA

df = pd.read_csv("companies.csv")
cols = ["x1", "x2", "x3", "x4"]

Z = StandardScaler().fit_transform(df[cols])
pca = PCA().fit(Z)
ratio = pca.explained_variance_ratio_
cum = np.cumsum(ratio)
k80 = int(np.argmax(cum >= 0.8) + 1)
print("方差贡献率：", ratio.round(4))
print("累计贡献率：", cum.round(4))
print("达到 80% 最少需要主成分数：", k80)
`,
  pytest: `
import numpy as np
assert 'ratio' in globals() and 'cum' in globals(), '请定义变量 ratio 和 cum'
assert abs(float(ratio[0]) - 0.6094) < 0.01, f'第 1 主成分贡献率应约为 0.6094，你的是 {ratio[0]:.4f}（是不是忘了标准化？）'
assert abs(float(cum[1]) - 0.8370) < 0.01, f'前 2 个累计贡献率应约为 0.8370，你的是 {cum[1]:.4f}'
assert 'k80' in globals(), '请定义变量 k80'
assert int(k80) == 2, f'k80 应为 2，你的结果是 {k80}'
`,
  prog: 'L14E4',
});

/* ================= E5 随机生成“解释的总方差”读表题 ================= */
(() => {
  const box = $('#e5Box');
  let seed = 1350;
  const gen = () => {
    const rng = RNG(seed++);
    // 生成 5 个递减特征根，总和 = 5
    const raw = [rng.uniform(2.0, 2.8), rng.uniform(1.0, 1.5), rng.uniform(0.5, 0.9), rng.uniform(0.25, 0.45), rng.uniform(0.1, 0.25)];
    const s = St.sum(raw);
    const vals = raw.map(v => v * 5 / s).sort((a, b) => b - a);
    const props = vals.map(v => v / 5);
    let c = 0;
    const cums = props.map(p => (c += p));
    const k80 = cums.findIndex(v => v >= 0.8) + 1;
    const pc2Pct = +(cums[1] * 100).toFixed(1);

    box.innerHTML = '';
    const bar = hel('div', { class: 'toolbar' }, '', box);
    hel('button', { class: 'btn small ghost', onclick: gen }, '🎲 换一张表', bar);
    const tblWrap = hel('div', {}, '', box);
    table(tblWrap, {
      caption: 'PCA 输出：解释的总方差（5 个标准化指标）',
      cls: 'spss-out',
      head: ['主成分', '特征根 λ', '方差贡献率 (%)', '累计贡献率 (%)'],
      alignLeft: [0],
      rows: vals.map((v, i) => [`PC${i + 1}`, fmt(v, 3), fmt(props[i] * 100, 1) + '%', fmt(cums[i] * 100, 1) + '%']),
    });
    const q1 = hel('div', {}, '', box), q2 = hel('div', {}, '', box);
    let ok1 = false, ok2 = false;
    const checkDone = () => { if (ok1 && ok2) Progress.mark('L14E5'); };

    const f1 = Quiz.fill(q1, {
      q: '① 前 2 个主成分累计解释了多少百分比的方差？（填数字，如 <code>75.2</code>，允许 ±0.2 误差）',
      answer: pc2Pct, tol: 0.25, placeholder: '例如 75.2',
      explain: `看第 2 行的“累计贡献率”：${fmt(cums[1] * 100, 1)}%。`,
    });
    f1.box.addEventListener('click', () => { if ($('.msg.ok', f1.box)) { ok1 = true; checkDone(); } });
    f1.input.addEventListener('keydown', e => { if (e.key === 'Enter') setTimeout(() => { if ($('.msg.ok', f1.box)) { ok1 = true; checkDone(); } }, 0); });

    const f2 = Quiz.fill(q2, {
      q: '② 按“累计方差贡献率 ≥ 80%”的经验门槛，最少应保留几个主成分？（填整数）',
      answer: k80, tol: 0.01, placeholder: '1–5',
      explain: `第 ${k80} 行累计贡献率首次达到 ${fmt(cums[k80 - 1] * 100, 1)}% ≥ 80%。`,
    });
    f2.box.addEventListener('click', () => { if ($('.msg.ok', f2.box)) { ok2 = true; checkDone(); } });
    f2.input.addEventListener('keydown', e => { if (e.key === 'Enter') setTimeout(() => { if ($('.msg.ok', f2.box)) { ok2 = true; checkDone(); } }, 0); });
  };
  gen();
})();

Quiz.parsons($('#e6Box'), {
  lines: [
    'df = pd.read_csv("provinces.csv")',
    'Z = StandardScaler().fit_transform(df[cols])',
    'km = KMeans(n_clusters=4, n_init=10, random_state=0).fit(Z)',
    'df["cluster"] = km.labels_',
    'print(df.groupby("cluster")[cols].mean())',
  ],
  explain: ' 先读表 → 标准化 → 聚类 fit → 写回标签列 → 按类汇总看画像，这就是标准的聚类分析流水线。',
  prog: 'L14E6',
});
