// Lesson 15 · 方法选型与综合实战

const METHODS = [
  {
    id: 'ttest', name: 't 检验（单样本/独立/配对）', cat: '均值比较', ch: 'Ch2', lesson: 2,
    problem: '比较 2 组平均值有没有差异（或与已知标准值比较）',
    data: '1 个二分类分组变量 + 1 个连续数值变量（或同一批人前后两次测量）',
    spssLink: { url: '../spss/lesson4.html', label: 'SPSS 第 4 课' },
    pyLink: { url: '../python/index.html', label: 'Python 课程' },
    keys: 'Levene 方差齐性 Sig.（决定读哪一行）、t 检验 Sig.(2-tailed) < 0.05',
    tip: '同一批人前后对比必须用配对 t 检验，不能当成独立样本！',
  },
  {
    id: 'anova', name: '方差分析 ANOVA（单/双因子）', cat: '均值比较', ch: 'Ch3', lesson: 3,
    problem: '比较 3 组及以上平均值有没有差异，或同时看两个因素及其交互作用',
    data: '1–2 个分类分组变量 + 1 个连续数值变量',
    spssLink: { url: '../spss/lesson4.html', label: 'SPSS 第 4 课' },
    pyLink: { url: '../python/lesson13.html', label: 'Python 第 13 课' },
    keys: '组间 F 检验 Sig. < 0.05、事后多重比较（LSD/Bonferroni）、交互折线图是否交叉',
    tip: '3 组以上切忌反复两两做 t 检验，否则假阳性率会飙升。',
  },
  {
    id: 'corr', name: '相关分析（Pearson / Spearman / 偏相关）', cat: '相关与回归', ch: 'Ch5', lesson: 5,
    problem: '看两个数值变量之间有没有同步变化关系（不区分谁预测谁）',
    data: '2 个数值变量（等级/偏态数据用 Spearman；控制第三变量用偏相关）',
    spssLink: { url: '../spss/lesson5.html', label: 'SPSS 第 5 课' },
    pyLink: { url: '../python/lesson11.html', label: 'Python 第 11 课' },
    keys: '相关系数 r 的正负与绝对值大小（|r| 越近 1 越强）、Sig. < 0.05',
    tip: '相关 ≠ 因果！看到强相关先想想背后有没有“第三变量”。',
  },
  {
    id: 'ols', name: '一元 / 多元线性回归（含哑变量与诊断）', cat: '相关与回归', ch: 'Ch6', lesson: 7,
    problem: '用多个因素解释或预测一个连续数值结果，量化每个因素的影响大小',
    data: '多个自变量（分类自变量转 0/1 哑变量）+ 1 个连续数值因变量',
    spssLink: { url: '../spss/lesson5.html', label: 'SPSS 第 5 课' },
    pyLink: { url: '../python/lesson13.html', label: 'Python 第 13 课' },
    keys: '调整 R²、ANOVA 整体 F 检验 Sig.、各变量 B 与 Sig.、共线性 VIF (<10)、DW (≈2)',
    tip: '建模后别忘排雷：VIF 查共线性、残差散点图看喇叭口（异方差）、DW 看自相关。',
  },
  {
    id: 'cluster', name: '聚类分析（系统聚类 / K-Means）', cat: '分类与分群', ch: 'Ch7', lesson: 9,
    problem: '没有事先标签，想按相似度自动把样本分成几群（无监督分群）',
    data: '多个数值指标（没有因变量 Y）',
    spssLink: { url: '../spss/lesson7.html', label: 'SPSS 第 7 课' },
    pyLink: { url: '../python/lesson14.html', label: 'Python 第 14 课' },
    keys: '聚类前务必先做 Z 标准化、树状图（层次聚类）或各类中心均值（K-Means）',
    tip: '不同指标量纲不同（如元 vs 百分比），不标准化会被大数字指标完全主导！',
  },
  {
    id: 'lda', name: '判别分析（LDA）', cat: '分类与分群', ch: 'Ch8', lesson: 10,
    problem: '已有明确的分类标签（2 类或 3+ 类），想建规则给新样本归类',
    data: '多个数值指标 + 1 个已知分类标签（有监督分类）',
    spssLink: { url: '../spss/lesson6.html', label: 'SPSS 第 6 课' },
    pyLink: { url: '../python/lesson15.html', label: 'Python 第 15 课' },
    keys: '分类结果表（混淆矩阵）的整体判别正确率与留一交叉验证准确率',
    tip: '有标签用判别，没标签用聚类——这是两者最本质的分界线。',
  },
  {
    id: 'pca', name: '主成分分析（PCA）', cat: '降维浓缩', ch: 'Ch9', lesson: 11,
    problem: '指标太多且高度相关，想浓缩成 2–3 个互不相关的综合得分或排名',
    data: '多个高度相关的连续数值指标（无因变量）',
    spssLink: { url: '../spss/lesson8.html', label: 'SPSS 第 8 课' },
    pyLink: { url: '../python/lesson14.html', label: 'Python 第 14 课' },
    keys: '特征值 > 1、总方差解释表累计贡献率（通常 ≥ 80%）、碎石图拐点、载荷 ÷ √特征值',
    tip: 'PCA 侧重数学降维、综合评价排名或消除回归共线性，不强求给主成分命名。',
  },
  {
    id: 'fa', name: '因子分析（FA）', cat: '降维浓缩', ch: 'Ch10', lesson: 12,
    problem: '从众多表面指标（如问卷题项）中挖掘背后的少数潜在维度并命名',
    data: '多个相关性较强的数值指标（需通过 KMO 与 Bartlett 检验）',
    spssLink: { url: '../spss/lesson8.html', label: 'SPSS 第 8 课' },
    pyLink: { url: '../python/lesson14.html', label: 'Python 第 14 课' },
    keys: 'KMO > 0.6、Bartlett Sig. < 0.05、共同度 h²、Varimax 旋转后因子载荷表（黑白分明）',
    tip: '算综合得分若用旋转后因子得分，权重必须同步使用旋转后的特征根！',
  },
  {
    id: 'chi2', name: '列联表卡方检验', cat: '定性数据', ch: 'Ch13.2', lesson: 13,
    problem: '看两个分类变量（如性别 × 消费偏好）之间是否存在关联',
    data: '2 个分类变量（整理成交叉计数表）',
    spssLink: { url: '../spss/lesson3.html', label: 'SPSS 第 3 课' },
    pyLink: { url: '../python/lesson11.html', label: 'Python 第 11 课' },
    keys: 'Pearson 卡方值与 Sig. < 0.05、期望频数 < 5 的格子比例（≤ 20%）、Cramer\'s V',
    tip: '若超过 20% 格子期望频数 < 5（或 2×2 表有 < 5），要看 Fisher 精确检验。',
  },
  {
    id: 'logit', name: '二元 Logistic 回归', cat: '定性数据', ch: 'Ch13.4', lesson: 14,
    problem: '用多个因素预测“是/否（0/1）”二分类结果，并量化各因素的促升/抑制作用',
    data: '多个自变量（数值或分类）+ 1 个 0/1 二分类因变量',
    spssLink: { url: '../spss/lesson6.html', label: 'SPSS 第 6 课' },
    pyLink: { url: '../python/lesson13.html', label: 'Python 第 13 课' },
    keys: 'Logistic 回归参数表的 B 正负、Sig. < 0.05、Exp(B)（>1 促升、<1 抑制）、分类正确率',
    tip: 'Exp(B) 是“优势比”不是“概率比”；模型默认预测 y = 1 的发生概率。',
  },
];
const METHOD_MAP = Object.fromEntries(METHODS.map(m => [m.id, m]));

/* ================= §1 Interactive Decision Tree ================= */
(() => {
  const NODES = {
    root: {
      q: '第一步：你的数据里有明确的“结果变量（因变量 Y）”吗？',
      opts: [
        { label: '有明确的结果 Y', sub: '想比较不同组的 Y、解释 Y 的成因，或预测 Y', next: 'y_type' },
        { label: '没有结果 Y（纯探索结构）', sub: '手头是一堆指标，想自动分群或降维浓缩', next: 'no_y' },
      ],
    },
    y_type: {
      q: '第二步：你要研究的变量（或结果 Y）长什么样？',
      opts: [
        { label: '连续数值变量', sub: '如成绩、工资、GDP、血压、销售额', next: 'y_num' },
        { label: '分类变量（定性 / 0-1）', sub: '如买/不买、坐公交/骑车、偏好 A/B/C', next: 'y_cat' },
      ],
    },
    y_num: {
      q: '第三步：自变量 X（影响因素）是什么类型，你想干什么？',
      opts: [
        { label: '1 个二分类分组（2 组比均值）', sub: '如男 vs 女、实验前 vs 实验后、或与固定标准值比', res: 'ttest' },
        { label: '1–2 个分类分组（3 组及以上比均值）', sub: '如三种教学法对比、性别×学历双因素交互', res: 'anova' },
        { label: '只看 2 个数值变量有没有关联', sub: '不区分谁预测谁，只想算相关强弱与方向', res: 'corr' },
        { label: '多个自变量，想预测 Y 或量化影响', sub: '含数值自变量和/或 0/1 哑变量', res: 'ols' },
      ],
    },
    y_cat: {
      q: '第三步：针对这个分类结果，你的核心任务是什么？',
      opts: [
        { label: '看 2 个分类变量是否有关联', sub: '如性别 × 奶茶口味偏好，交叉表频数检验', res: 'chi2' },
        { label: '用多个因素预测 0/1 发生概率', sub: '想看每个因素是促升还是抑制（Exp(B)）', res: 'logit' },
        { label: '已有 2 类或 3+ 类标签，建判别规则', sub: '给新样本归类，看判别正确率表', res: 'lda' },
      ],
    },
    no_y: {
      q: '第二步：你想对“样本（行）”分组，还是对“指标（列）”浓缩？',
      opts: [
        { label: '对样本（行）自动分群', sub: '把相似的城市/客户/学生聚成几类', res: 'cluster' },
        { label: '对指标（列）降维浓缩', sub: '把十几个高度相关的指标合并成少数几个维度', next: 'reduce_goal' },
      ],
    },
    reduce_goal: {
      q: '第三步：降维后的主要目的是什么？',
      opts: [
        { label: '综合打分排名 / 消除共线性', sub: '重在保留 ≥80% 方差，不强求给新变量起现实名字', res: 'pca' },
        { label: '挖掘潜在维度并给因子命名', sub: '通过 Varimax 旋转让载荷黑白分明，解释问卷/指标结构', res: 'fa' },
      ],
    },
  };

  let hist = [{ id: 'root', label: '起点' }];

  // Compact visual flowchart overview highlighting current node
  const drawTreeSvg = curId => {
    const svg = $('#s1TreeSvg');
    const w = 740, h = 155;
    svg.innerHTML = '';
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.setAttribute('width', w); svg.setAttribute('height', h);
    const pos = {
      root: [75, 78, '有无 Y?'],
      y_type: [215, 42, 'Y 类型?'],
      no_y: [215, 118, '分样本/缩指标?'],
      y_num: [380, 26, '数值 Y (4法)'],
      y_cat: [380, 68, '分类 Y (3法)'],
      cluster: [380, 108, '聚类分析'],
      reduce_goal: [380, 138, '降维目标?'],
      leaf_num: [590, 26, 't检验 · ANOVA · 相关 · 回归'],
      leaf_cat: [590, 68, '卡方 · Logistic · 判别'],
      leaf_red: [590, 138, 'PCA · 因子分析'],
    };
    const edges = [
      ['root', 'y_type'], ['root', 'no_y'],
      ['y_type', 'y_num'], ['y_type', 'y_cat'],
      ['no_y', 'cluster'], ['no_y', 'reduce_goal'],
      ['y_num', 'leaf_num'], ['y_cat', 'leaf_cat'], ['reduce_goal', 'leaf_red'],
    ];
    const visited = new Set(hist.map(h => h.id));
    if (['ttest', 'anova', 'corr', 'ols'].includes(curId)) visited.add('leaf_num');
    if (['chi2', 'logit', 'lda'].includes(curId)) visited.add('leaf_cat');
    if (['pca', 'fa'].includes(curId)) visited.add('leaf_red');
    if (curId === 'cluster') visited.add('cluster');

    edges.forEach(([a, b]) => {
      const on = visited.has(a) && visited.has(b);
      el('line', { x1: pos[a][0] + 45, y1: pos[a][1], x2: pos[b][0] - 50, y2: pos[b][1], stroke: on ? 'var(--accent)' : '#d5d0c3', 'stroke-width': on ? 2.5 : 1.5 }, svg);
    });
    Object.entries(pos).forEach(([k, [x, y, txt]]) => {
      const on = visited.has(k);
      const wide = k.startsWith('leaf_') ? 186 : 112;
      el('rect', { x: x - wide / 2, y: y - 13, width: wide, height: 26, rx: 8, fill: on ? 'var(--accent-soft)' : '#fff', stroke: on ? 'var(--accent)' : '#d5d0c3', 'stroke-width': on ? 2 : 1 }, svg);
      el('text', { x, y: y + 4, 'text-anchor': 'middle', 'font-size': 11, fill: on ? '#23336e' : 'var(--muted)', 'font-weight': on ? 700 : 400 }, svg).textContent = txt;
    });
  };

  const render = () => {
    const cur = hist[hist.length - 1];
    drawTreeSvg(cur.id);

    // Breadcrumb
    const cb = $('#s1Crumb');
    cb.innerHTML = '';
    hist.forEach((h, i) => {
      if (i > 0) hel('span', { class: 'muted' }, '›', cb);
      hel('span', {
        class: 'dtree-crumb',
        onclick: () => { hist = hist.slice(0, i + 1); render(); },
      }, h.label, cb);
    });
    if (hist.length > 1) {
      hel('button', { class: 'btn ghost small', style: 'margin-left:auto', onclick: () => { hist = [{ id: 'root', label: '起点' }]; render(); } }, '重新开始 ↺', cb);
    }

    const panel = $('#s1Panel');
    panel.innerHTML = '';
    if (METHOD_MAP[cur.id]) {
      const m = METHOD_MAP[cur.id];
      panel.innerHTML = `
        <div class="def" style="margin:8px 0">
          <div style="font-size:12px;font-weight:700;color:var(--accent)">推荐方法（${m.ch}）</div>
          <div style="font-size:20px;font-weight:800;margin:2px 0 6px">${m.name}</div>
          <p style="margin:4px 0"><b>适用问题：</b>${m.problem}</p>
          <p style="margin:4px 0"><b>数据要求：</b>${m.data}</p>
          <p style="margin:4px 0"><b>核心判断指标：</b><span style="background:var(--gold-soft);padding:1px 6px;border-radius:5px;color:#6b4500;font-weight:600">${m.keys}</span></p>
        </div>
        <div class="tip"><b>避坑提醒：</b>${m.tip}</div>
        <div class="toolbar">
          <a class="btn primary small" href="lesson${m.lesson}.html">直达第 ${m.lesson} 课复习 →</a>
          <a class="btn small" href="${m.spssLink.url}">📊 ${m.spssLink.label}</a>
          <a class="btn small" href="${m.pyLink.url}">🐍 ${m.pyLink.label}</a>
          <button class="btn small" id="s1BackBtn">← 返回上一步</button>
          <button class="btn ghost small" id="s1RestartBtn">再查一个问题</button>
        </div>`;
      $('#s1BackBtn').addEventListener('click', () => { hist.pop(); render(); });
      $('#s1RestartBtn').addEventListener('click', () => { hist = [{ id: 'root', label: '起点' }]; render(); });
    } else {
      const node = NODES[cur.id];
      hel('div', { class: 'dtree-q' }, node.q, panel);
      const grid = hel('div', { class: 'dtree-opts' }, '', panel);
      node.opts.forEach(o => {
        hel('button', {
          class: 'dtree-opt',
          onclick: () => {
            hist.push({ id: o.res || o.next, label: o.label });
            render();
          },
        }, `<b>${o.label}</b><span>${o.sub}</span>`, grid);
      });
    }
  };
  render();
})();

/* ================= §2 Filterable Method Quick-Reference Cards ================= */
(() => {
  let cat = 'all';
  const render = () => {
    const q = $('#s2Search').value.trim().toLowerCase();
    const list = METHODS.filter(m => {
      if (cat !== 'all' && m.cat !== cat) return false;
      if (!q) return true;
      return (m.name + m.problem + m.data + m.keys + m.tip + m.ch).toLowerCase().includes(q);
    });
    const grid = $('#s2Grid');
    grid.innerHTML = '';
    if (!list.length) {
      grid.innerHTML = '<div class="msg warn" style="grid-column:1/-1">没有匹配的方法，换个关键词试试（例如 KMO、VIF、卡方、均值）。</div>';
      return;
    }
    list.forEach(m => {
      hel('div', { class: 'mcard' }, `
        <div class="mhead"><span class="mcat">${m.cat} · ${m.ch}</span><a href="lesson${m.lesson}.html" style="font-size:12px;font-weight:700">第 ${m.lesson} 课 →</a></div>
        <h3 class="mtitle">${m.name}</h3>
        <div class="mmeta"><b>解决：</b>${m.problem}<br><b>数据：</b>${m.data}</div>
        <div class="mkey"><b>盯住：</b>${m.keys}</div>
        <div class="mmeta" style="font-size:12px"><b>对应实操课：</b><a href="${m.spssLink.url}">📊 ${m.spssLink.label}</a> · <a href="${m.pyLink.url}">🐍 ${m.pyLink.label}</a></div>
      `, grid);
    });
  };
  $$('button', $('#s2Filters')).forEach(b => b.addEventListener('click', () => {
    cat = b.dataset.cat;
    $$('button', $('#s2Filters')).forEach(x => x.classList.toggle('sel', x === b));
    render();
  }));
  $('#s2Search').addEventListener('input', render);
  render();
})();

/* ================= §3 Confusing Pairs Comparison ================= */
(() => {
  const PAIRS = [
    {
      rows: [
        ['适用组数', '独立/配对 t 检验：恰好 <b>2 组</b>', '单因子方差分析 ANOVA：<b>3 组及以上</b>'],
        ['为什么不能混用', '2 组时 F 检验与独立 t 检验完全等价（F = t²）', '3 组以上反复做 t 检验会让总体假阳性率飙升'],
        ['核心读表步骤', '独立 t 看 Levene Sig. 选行；配对 t 看差值 Sig.', '先看整体 F 检验 Sig.，显著后再看事后两两比较'],
      ],
      q: '想比较大一、大二、大三、大四四个年级学生的平均每周运动时长，应该用？',
      opts: ['做 6 次独立样本 t 检验', '单因子方差分析（One-Way ANOVA）+ 事后多重比较', '配对样本 t 检验'],
      ans: 1, why: '4 个独立组比均值，直接用单因子 ANOVA，整体显著再看事后比较。',
    },
    {
      rows: [
        ['变量地位', '相关分析：X 和 Y <b>平等对称</b>（r(X,Y)=r(Y,X)）', '线性回归：明确区分<b>自变量 X → 预测因变量 Y</b>'],
        ['输出核心', '只给相关系数 r（方向+强弱）与 Sig.', '给出定量方程 y = B₀ + B₁x、调整 R²、斜率 B 与预测值'],
        ['能否放多个因素', '简单相关一次只看 2 个变量', '多元回归可同时放入多个自变量并控制彼此影响'],
      ],
      q: '既想知道学习时长对成绩影响多大，还想根据学习时长和出勤率预测期末分数，应该用？',
      opts: ['Pearson 相关分析', '多元线性回归', '列联表卡方检验'],
      ans: 1, why: '需要建预测方程且有多个自变量，用多元线性回归。',
    },
    {
      rows: [
        ['有无现成标签', '聚类分析：<b>没有标签</b>（无监督，自己发现群组）', '判别分析：<b>已有已知分类标签</b>（有监督）'],
        ['核心产出', '给每个样本贴上新群组号（看树状图或类中心）', '建判别规则给未来新样本分类（看判别正确率表）'],
        ['生活类比', '拿到一筐没贴标签的水果，按形状颜色自己分堆', '先看标好“苹果/梨/橙子”的样本，再认新水果'],
      ],
      q: '银行手头有 500 份历史客户记录，每份都标好了“高/中/低风险”，现在想建规则给新申请客户定级，应该用？',
      opts: ['K-Means 聚类分析', '系统聚类', '判别分析（LDA）'],
      ans: 2, why: '历史数据已有明确多分类标签，目标是为新样本归类 → 判别分析。',
    },
    {
      rows: [
        ['主成分 PCA', '无因变量 Y；纯数学线性组合降维；重在<b>累计贡献率 ≥80%</b> 与综合排名', '不强求旋转与命名'],
        ['因子分析 FA', '无因变量 Y；探索潜在结构；必须看 <b>KMO > 0.6</b>，做 <b>Varimax 旋转</b>并命名', '有特殊因子 ε'],
        ['二元 Logistic', '<b>有 0/1 因变量 Y</b>；预测发生概率；看 <b>Sig.、Exp(B) 优势比与分类正确率</b>', '不是降维，是回归分类'],
      ],
      q: '手头有 15 道问卷打分题（无因变量），想提炼出背后的 3 个消费心理维度并分别命名，应该用？',
      opts: ['主成分分析（不旋转）', '因子分析（KMO 检验 + Varimax 旋转）', '二元 Logistic 回归'],
      ans: 1, why: '无因变量、探索潜在维度并命名 → 因子分析。',
    },
  ];

  const render = k => {
    const p = PAIRS[k], box = $('#s3Body');
    box.innerHTML = '';
    table(box, {
      cls: 'plan-table',
      head: ['对比项', '方法 A', '方法 B'],
      rows: p.rows,
      alignLeft: [0, 1, 2],
    });
    const qWrap = hel('div', { style: 'margin-top:10px' }, '', box);
    Quiz.mcq(qWrap, { q: '<b>小试身手：</b>' + p.q, options: p.opts, answer: p.ans, explain: p.why });
  };
  $$('button', $('#s3Tabs')).forEach(b => b.addEventListener('click', () => {
    $$('button', $('#s3Tabs')).forEach(x => x.classList.toggle('sel', x === b));
    render(+b.dataset.k);
  }));
  render(0);
})();

/* ================= §4 Random Scenario Arena ================= */
(() => {
  const SCENARIOS = [
    { text: '比较 40 名学生参加集训<b>前、后</b>的英语听力成绩是否显著提高。', m: '配对样本 t 检验', k: '差值均值与双侧 Sig. (< 0.05)' },
    { text: '对比 A、B、C 三种不同页面设计下，用户平均停留时长是否有显著差异。', m: '单因子方差分析 (ANOVA)', k: '组间 F 检验 Sig. 与事后两两比较表' },
    { text: '根据房屋面积、房龄、距地铁距离和是否学区房（0/1），预测二手房成交总价。', m: '多元线性回归', k: '调整 R²、各变量 B 与 Sig.、共线性 VIF' },
    { text: '调查 300 名大学生，检验“专业大类（文/理/工）”与“是否计划考研（是/否）”是否有关联。', m: '列联表卡方检验', k: 'Pearson 卡方值与 Sig.、期望频数检查' },
    { text: '根据用户月消费额、活跃天数、是否绑定银行卡，预测用户下月<b>是否流失（1=流失，0=留存）</b>。', m: '二元 Logistic 回归', k: 'Variables in the Equation 的 B、Sig.、Exp(B) 与分类正确率' },
    { text: '手里有 200 家网店的客单价、复购率、退款率等 6 项指标（<b>没有任何分类标签</b>），想把网店分成 4 个运营梯队。', m: '聚类分析（K-Means / 系统聚类）', k: '先做 Z 标准化，看各类中心均值或树状图' },
    { text: '某量表包含 18 个服务评价题项，想找出背后隐藏的 3–4 个潜在维度，并给每个维度起名字。', m: '因子分析', k: 'KMO (>0.6)、Bartlett Sig. (<0.05)、Varimax 旋转后载荷矩阵' },
    { text: '用 10 个高度相关的财务比率给 50 家上市公司算一个综合经营实力得分并排名（不强求维度命名）。', m: '主成分分析 (PCA)', k: '总方差解释表累计贡献率 (≥80%) 与碎石图' },
    { text: '已有 120 份标注好“正常 / 轻度异常 / 重度异常”的体检报告，想建规则给新体检者自动判别类别。', m: '判别分析 (LDA)', k: '分类结果表（混淆矩阵）的整体判别正确率' },
    { text: '检验男生组与女生组的平均月生活费是否存在显著差异（两组为不同学生）。', m: '独立样本 t 检验', k: '先看 Levene 方差齐性 Sig. 选行，再看该行 t 检验 Sig.' },
    { text: '只想知道“每日刷短视频时长”与“睡眠时长”之间是否存在负相关关系，不需要建立预测方程。', m: '相关分析', k: '相关系数 r 的正负、大小与 Sig.' },
    { text: '同时考察“广告类型（图文/视频）”和“投放时段（白天/夜间）”对点击率的主效应与交互作用。', m: '双因子方差分析', k: '两主效应与交互项的 F 检验 Sig.、交互折线图是否交叉' },
  ];
  const ALL_M = [...new Set(SCENARIOS.map(s => s.m))];
  const ALL_K = [...new Set(SCENARIOS.map(s => s.k))];
  const rng = RNG(Math.floor(Math.random() * 1e9));
  let idx = -1, done = 0, streak = 0;

  const draw = () => {
    idx = (idx + 1) % SCENARIOS.length;
    if (idx === 0) SCENARIOS.sort(() => rng.next() - 0.5);
    const sc = SCENARIOS[idx];
    const mOpts = rng.shuffle([sc.m, ...rng.shuffle(ALL_M.filter(x => x !== sc.m)).slice(0, 3)]);
    const kOpts = rng.shuffle([sc.k, ...rng.shuffle(ALL_K.filter(x => x !== sc.k)).slice(0, 3)]);
    let step1Ok = false, step2Ok = false, mistake = false;

    const card = $('#s4Card');
    card.innerHTML = `<div class="def" style="margin:8px 0"><b>场景描述：</b>${sc.text}</div>`;
    const ask = (title, opts, rightVal, onOk) => {
      const wrap = hel('div', { style: 'margin:10px 0' }, `<p style="margin:4px 0"><b>${title}</b></p>`, card);
      const msg = hel('div', { class: 'msg' });
      opts.forEach((o, i) => hel('button', {
        class: 'btn choice',
        onclick: e => {
          if (o === rightVal) {
            e.currentTarget.classList.add('right');
            msg.className = 'msg ok'; msg.textContent = '✓ 选对了！';
            onOk();
          } else {
            mistake = true;
            e.currentTarget.classList.add('wrongc', 'shake');
            msg.className = 'msg bad'; msg.textContent = '✗ 再仔细核对场景里的数据类型和研究目标。';
          }
        },
      }, `${String.fromCharCode(65 + i)}. ${o}`, wrap));
      wrap.appendChild(msg);
    };
    const updateScore = () => {
      if (step1Ok && step2Ok) {
        done++;
        streak = mistake ? 0 : streak + 1;
        $('#s4Score').textContent = `已闯关 ${done} 题 · 连续一次全对 ${streak} 题`;
      }
    };
    ask('① 优先选用哪种统计方法？', mOpts, sc.m, () => { if (!step1Ok) { step1Ok = true; updateScore(); } });
    ask('② 看到统计结果表后，最该盯住哪几个核心数字？', kOpts, sc.k, () => { if (!step2Ok) { step2Ok = true; updateScore(); } });
  };
  $('#s4Next').addEventListener('click', draw);
  draw();
})();

/* ================= §5 Full-Course Statistical Review Checklist (persisted) ================= */
(() => {
  const KEY = 'stats-review-checklist';
  const GROUPS = [
    {
      title: '模块 1 · 描述统计与均值比较（L1–L4）',
      hint: '正态性、方差齐性、t 检验、单/双因子 ANOVA 与交互效应',
      items: [
        ['m1', '能根据偏态/异常值选择“均值±标准差”还是“中位数与四分位距”描述分布'],
        ['m2', '能区分单样本、独立样本与配对样本 t 检验，并用 Levene 方差齐性检验选对结果行'],
        ['m3', '能用 F 检验 + 事后多重比较分析 3 组以上差异，并从折线图判断是否交叉（交互作用）'],
      ],
    },
    {
      title: '模块 2 · 相关分析与线性回归（L5–L8）',
      hint: '相关 ≠ 因果、调整 R²、哑变量解释、VIF 共线性与残差诊断',
      items: [
        ['r1', '能区分 Pearson、Spearman 与偏相关，写结论时严格避免把“相关”说成“因果”'],
        ['r2', '能完整读懂线性回归的调整 R²、整体 F 检验、各变量偏回归系数 B、Sig. 与哑变量参照组'],
        ['r3', '会用 VIF (<10) 排查多重共线性、残差图查异方差（喇叭口）、DW (≈2) 查自相关'],
      ],
    },
    {
      title: '模块 3 · 无监督聚类与有监督判别（L9–L10）',
      hint: 'Z 标准化、树状图 / K-Means、有无标签分界线与混淆矩阵',
      items: [
        ['c1', '牢记聚类前必须先做 Z 标准化，避免大数值量纲指标主导欧氏距离'],
        ['c2', '能对比系统聚类（树状图）与 K-Means（类中心均值），解释各群组的特征画像'],
        ['c3', '明确“无标签用聚类、有标签用判别”，会读判别分类结果表（混淆矩阵）与留一验证准确率'],
      ],
    },
    {
      title: '模块 4 · 降维浓缩：主成分与因子分析（L11–L12）',
      hint: '总方差解释表、载荷 ÷ √特征值、KMO/Bartlett 与 Varimax 旋转',
      items: [
        ['d1', '会用“累计贡献率 ≥ 80%、特征值 > 1、碎石图拐点”确定主成分个数，并用载荷 ÷ √特征值求系数'],
        ['d2', '做因子分析前先过两道安检：KMO > 0.6 且 Bartlett 球形检验 Sig. < 0.05'],
        ['d3', '理解 Varimax 旋转“共同度与总方差不变、载荷黑白分明”，并会用旋转后特征根加权算综合得分'],
      ],
    },
    {
      title: '模块 5 · 定性数据：卡方检验与 Logistic 回归（L13–L14）',
      hint: '期望频数门槛、S 形曲线、Exp(B) 优势比与分类阈值',
      items: [
        ['q1', '卡方检验先看期望频数 < 5 的格子占比（≤ 20%）与最小期望（≥ 1），再看 Pearson χ² 与 Cramer\'s V'],
        ['q2', '理解 S 形曲线为何适合 0/1 因变量，明确模型默认预测 y = 1 的发生概率'],
        ['q3', '能准确解读 Exp(B) 优势比（>1 促升、<1 抑制，不是概率倍数）与分类阈值对正判率的权衡'],
      ],
    },
  ];
  const ALL_IDS = GROUPS.flatMap(g => g.items.map(it => it[0]));
  const load = () => { const raw = localStorage.getItem(KEY); return raw ? JSON.parse(raw) : {}; };
  const save = st => localStorage.setItem(KEY, JSON.stringify(st));

  const render = () => {
    const st = load();
    const nDone = ALL_IDS.filter(id => st[id]).length;
    $('#s5ProgTxt').textContent = `已完成 ${nDone} / ${ALL_IDS.length} 条（${Math.round(nDone / ALL_IDS.length * 100)}%）`;
    $('#s5Bar').style.width = (nDone / ALL_IDS.length * 100) + '%';

    const list = $('#s5List');
    list.innerHTML = '';
    GROUPS.forEach(g => {
      const gDone = g.items.filter(([id]) => st[id]).length;
      const box = hel('div', { class: 'chk-group' }, `<h3><span>${g.title}</span><span class="pill">${gDone}/${g.items.length}</span></h3><div class="muted" style="font-size:12px;font-family:var(--mono);margin-bottom:6px">${g.hint}</div>`, list);
      g.items.forEach(([id, text]) => {
        const lab = hel('label', { class: 'chk-item' + (st[id] ? ' done-row' : '') }, '', box);
        const cb = hel('input', { type: 'checkbox' }, null, lab);
        cb.checked = !!st[id];
        cb.addEventListener('change', () => {
          const cur = load();
          cur[id] = cb.checked;
          save(cur);
          render();
        });
        hel('span', {}, text, lab);
      });
    });
  };
  $('#s5Clear').addEventListener('click', () => { localStorage.removeItem(KEY); render(); });
  render();
})();

/* ================= Exercises ================= */
Quiz.sort($('#e1Box'), {
  zones: [
    { id: 'mean', label: '均值比较（t / ANOVA）', cls: 'a' },
    { id: 'reg', label: '回归预测（线性 / Logistic）', cls: 'b' },
    { id: 'dim', label: '降维浓缩（PCA / 因子）', cls: 'c' },
    { id: 'cls', label: '分群 / 判别 / 卡方', cls: 'd' },
  ],
  items: [
    { text: '比较三种化肥对小麦平均亩产的影响', zone: 'mean' },
    { text: '比较同一批病人服药前后的血压均值', zone: 'mean' },
    { text: '用年龄、收入和性别预测是否购买保险（0/1）', zone: 'reg' },
    { text: '用广告费和门店面积预测月度销售额', zone: 'reg' },
    { text: '把 20 道满意度题项浓缩并旋转命名为 3 个维度', zone: 'dim' },
    { text: '把 12 个省市经济指标合成为综合发展指数排名', zone: 'dim' },
    { text: '没有标签，按消费行为把 500 名会员自动分成 3 群', zone: 'cls' },
    { text: '检验“学历等级”与“新闻阅读渠道”是否有关联', zone: 'cls' },
  ],
  prog: 'L15E1',
});

Quiz.mcqList($('#e2Box'), [
  {
    q: '因子分析输出 <code>KMO = 0.812</code>，<code>Bartlett Sig. = .000</code>，旋转后 3 个因子累计解释 84.3% 方差。结论是：',
    options: ['不适合做因子分析，因为 KMO 没超过 0.9', '非常适合做因子分析，3 个公因子保留了绝大部分原始信息', 'Bartlett Sig. = .000 说明变量互不相关'],
    answer: 1, explain: 'KMO > 0.8（适合）且 Bartlett p < 0.05（拒绝互不相关），累计贡献率 84.3% 很理想。',
  },
  {
    q: '列联表卡方检验输出 <code>Pearson Chi-Square = 14.62, df = 2, Sig. = 0.001</code>，且 0% 的格子期望频数小于 5。结论是：',
    options: ['两个分类变量之间存在显著关联', '两个分类变量相互独立、没有关联', '期望频数全部 ≥ 5 说明结果无效'],
    answer: 0, explain: '满足期望频数前提且 Sig. = 0.001 < 0.05，拒绝独立性原假设，两变量显著关联。',
  },
  {
    q: '二元 Logistic 回归预测“是否按时还款（1=按时，0=逾期）”，月收入（千元）的 <code>B = 0.35, Sig. = 0.008, Exp(B) = 1.419</code>。结论是：',
    options: ['月收入每加 1 千元，按时还款的优势显著下降 41.9%', '月收入对是否按时还款没有显著影响', '控制其他变量不变，月收入每加 1 千元，按时还款的优势变为原来的 1.419 倍（显著促升）'],
    answer: 2, explain: 'Sig. < 0.05 显著，Exp(B) = 1.419 > 1 为促升因素。',
  },
], 'L15E2');

Quiz.tf($('#e3Box'), [
  { s: '多元线性回归中，如果某个自变量的 VIF > 10，说明存在需要警惕的多重共线性问题。', a: true, why: 'Day 11 排雷口诀：VIF > 10 警惕多重共线性。' },
  { s: '做聚类分析前，如果各指标单位相差悬殊（如“年收入 100000 元”与“年龄 25 岁”），必须先做标准化处理。', a: true, why: '不标准化时欧氏距离会被大数值指标完全垄断。' },
  { s: '独立样本 t 检验中，Levene 方差齐性检验 Sig. = 0.012，说明方差齐，应读第一行。', a: false, why: 'Sig. < 0.05 说明方差不齐，应读第二行 Equal variances not assumed！' },
  { s: '两个变量 Pearson 相关系数 r = 0.85 且 p < 0.001，就证明前者是后者的原因。', a: false, why: '相关 ≠ 因果！可能存在共同的第三变量或反向因果。' },
  { s: '因变量只有 0 和 1 两种结果时，不能直接用普通线性回归，而应改用二元 Logistic 回归。', a: true, why: '直线会超出 [0, 1] 边界，Logistic 用 S 形曲线保证预测概率合法。' },
], 'L15E3');

Quiz.mcq($('#e4Box'), {
  q: '大创项目拿到一份包含 15 个高度相关财务指标 + 1 列“是否盈利（1=盈利，0=亏损）”的数据，想既消除指标冗余、又预测企业是否盈利。最合理的分析流水线是？',
  options: [
    '直接做单样本 t 检验',
    '先做主成分分析（PCA）或因子分析把 15 个指标浓缩成 3–4 个互不相关的综合得分，再用这些得分做二元 Logistic 回归预测 0/1 盈利',
    '先做列联表卡方检验，再做配对样本 t 检验',
    '直接用 K-Means 聚类预测 0/1 盈利标签',
  ],
  answer: 1,
  explain: '“降维去共线性（PCA/因子得分）→ 二元 Logistic 回归预测 0/1”正是多指标二分类的经典组合拳！',
  prog: 'L15E4',
});

Quiz.mcqList($('#e5Box'), [
  {
    q: '做<b>因子分析</b>前必须通过的两道“安检”，以及让因子载荷黑白分明的关键步骤分别是？',
    options: [
      'Levene 方差齐性检验；事后多重比较（LSD）',
      'KMO (> 0.6) 与 Bartlett 球形检验 (Sig. < 0.05)；Varimax 正交旋转',
      'VIF (< 10) 与 DW (≈ 2)；残差散点图诊断',
    ],
    answer: 1, explain: '因子分析先过 KMO 与 Bartlett 安检，再通过 Varimax 旋转让载荷向 0 和 ±1 两极分化以便命名。',
  },
  {
    q: '做<b>列联表卡方检验</b>时，检验结果是否可信的核心前提，以及衡量关联强弱的指标分别是？',
    options: [
      '期望频数 < 5 的格子不超过 20%（且无 < 1）；Cramer\'s V',
      '总方差累计贡献率 ≥ 80%；碎石图拐点',
      '调整 R² 接近 1；偏回归系数 B',
    ],
    answer: 0, explain: '卡方检验先看期望频数门槛，再读 Pearson χ² 的 Sig.，并用 Cramer\'s V（0–1）评估关联强弱。',
  },
  {
    q: '解读<b>二元 Logistic 回归参数表</b>时，判断变量显著性与促升/抑制方向的两个核心指标分别是？',
    options: [
      '方差贡献率与共同度 h²',
      '组间 F 值与类中心均值',
      'Wald 检验的 Sig. (< 0.05) 与优势比 Exp(B)（> 1 促升、< 1 抑制）',
    ],
    answer: 2, explain: 'Logistic 回归参数表的核心是 Wald Sig. 判断是否显著、Exp(B) 相对 1 的大小判断促升还是抑制，再配合分类表看预测准确率。',
  },
], 'L15E5');
