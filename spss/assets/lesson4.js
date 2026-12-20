// SPSS Lesson 4 · 均值比较与方差分析实操
// Exact textbook datasets (Ch. 2 & Ch. 3):
const SALARY = [57.00, 40.20, 45.00, 32.10, 36.00, 28.35, 27.75, 27.30, 40.80, 46.00, 103.75, 42.30, 21.45, 21.90, 21.90, 27.90, 24.00, 30.30, 35.10, 26.25];
const SALBEGIN = [27.00, 18.75, 21.00, 13.50, 18.75, 12.00, 14.25, 13.50, 15.00, 14.25, 27.51, 14.25, 12.00, 13.20, 9.75, 12.75, 13.50, 16.50, 16.80, 11.55];
const MALE = SALARY.slice(0, 12);
const FEMALE = SALARY.slice(12);
const EX31_LABELS = ['0 个', '1 个', '2 个', '3 个以上'];
const EX31 = [
  [410, 305, 450],
  [380, 310, 390],
  [590, 480, 510],
  [470, 415, 390],
];

/* ================= §1 One-Sample T Test ================= */
(() => {
  const vars = [
    { name: 'id', zh: '员工编号', m: 'scale' },
    { name: 'gender', zh: '性别', m: 'nominal' },
    { name: 'salary', zh: '工资水平', m: 'scale' },
    { name: 'salbegin', zh: '初始工资', m: 'scale' },
  ];
  const r = St.tTest1(SALARY, 36);

  SpssUI.walkthrough($('#wT1'), {
    prog: 'L4S1',
    steps: [
      {
        label: '打开 One-Sample T Test',
        type: 'menu',
        cfg: {
          topMenu: 'Analyze',
          path: 'Analyze › Compare Means and Proportions › One-Sample T Test...',
          columns: [
            [
              { en: 'Descriptive Statistics', zh: '描述统计', arrow: true },
              { en: 'Compare Means and Proportions', zh: '比较平均值和比例', arrow: true, hi: true },
              { en: 'General Linear Model', zh: '一般线性模型', arrow: true },
            ],
            [
              { en: 'Means...', zh: '均值' },
              { en: 'One-Sample T Test...', zh: '单样本 T 检验', hi: true },
              { en: 'Independent-Samples T Test...', zh: '独立样本 T 检验' },
              { en: 'Paired-Samples T Test...', zh: '配对样本 T 检验' },
              { en: 'One-Way ANOVA...', zh: '单因素 ANOVA' },
            ],
          ],
        },
        note: '三种 t 检验和单因子方差分析全都在 <code>Analyze › Compare Means and Proportions</code> 下。先点 <b>One-Sample T Test...</b>。',
      },
      {
        label: '选变量并改 Test Value = 36',
        type: 'dialog',
        cfg: {
          title: 'One-Sample T Test',
          vars: vars.map(v => ({ ...v, dim: v.name === 'salary' })),
          slots: [
            { label: 'Test Variable(s)', zh: '检验变量', vars: [{ name: 'salary', zh: '工资水平', m: 'scale', hi: true }], hi: true },
            { label: 'Test Value', zh: '检验值（默认 0，务必改为 36！）', single: true, text: '<b>36</b>', hi: true },
          ],
          arrowHi: 0,
          sideBtns: [{ label: 'Options...' }, { label: 'Bootstrap...' }],
        },
        note: '把 <code>salary</code> 选入 <b>Test Variable(s)</b>，并把 <b>Test Value</b> 从默认的 <code>0</code> 改成教材例 2.1 的 <code>36</code>（单位与数据列一致：千美元）。',
      },
      {
        label: '检查 Options 95% CI 并 OK',
        type: 'dialog',
        cfg: {
          title: 'One-Sample T Test',
          vars: vars.map(v => ({ ...v, dim: v.name === 'salary' })),
          slots: [
            { label: 'Test Variable(s)', zh: '检验变量', vars: [{ name: 'salary', zh: '工资水平', m: 'scale' }] },
            { label: 'Test Value', zh: '检验值', single: true, text: '36' },
          ],
          sideBtns: [{ label: 'Options...', hi: true }, { label: 'Bootstrap...' }],
          sub: {
            title: 'One-Sample T Test: Options',
            groups: [
              {
                title: 'Confidence Interval Percentage',
                items: [
                  { type: 'input', label: '置信区间百分比', value: '95 %', hi: true },
                ],
              },
              {
                title: 'Missing Values 缺失值处理',
                items: [
                  { type: 'radio', label: 'Exclude cases analysis by analysis（默认）', on: true },
                  { type: 'radio', label: 'Exclude cases listwise', on: false },
                ],
              },
            ],
          },
          okHi: true,
        },
        note: '<code>Options...</code> 默认 <b>95%</b>（对应 α = 0.05），通常无需改动；若题目要求 α = 0.01，改为 <code>99</code>%。确认后点 <b>OK</b>。',
      },
      {
        label: '读懂例 2.1 输出表',
        type: 'html',
        html: `<div class="spss-win">
          <div class="spss-title"><span class="dots"><i></i><i></i><i></i></span>Output · 例 2.1 单样本 t 检验（表 2.6 &amp; 2.7，点击黄色格子）</div>
          <div class="spss-vmain" id="t1OutBox">
            <table class="spss-out"><caption>One-Sample Statistics（表 2.6）</caption>
              <tr><th></th><th>N</th><th>Mean</th><th>Std. Deviation</th><th>Std. Error Mean</th></tr>
              <tr><td class="l">工资水平</td><td>${r.n}</td><td data-exp="样本均值 x̄ = 36.7675 千美元，略高于假设值 36。">${fmt(r.mean, 4)}</td><td>${fmt(r.sd, 5)}</td><td data-exp="均值标准误 SE = S/√n = 18.41829/√20 = 4.11845。">${fmt(r.se, 5)}</td></tr>
            </table>
            <table class="spss-out" style="margin-top:8px"><caption>One-Sample Test（Test Value = 36，表 2.7）</caption>
              <tr><th></th><th>t</th><th>df</th><th>Sig. (2-tailed)</th><th>Mean Difference</th><th>95% CI Lower</th><th>95% CI Upper</th></tr>
              <tr><td class="l">工资水平</td>
                <td data-exp="t = (36.7675 − 36) / 4.11845 = <b>0.186</b>。">${fmt(r.t, 3)}</td>
                <td data-exp="自由度 df = n − 1 = 19。">${r.df}</td>
                <td class="key" data-exp="<b>核心结果：Sig. = .854 ≥ 0.05</b> → 不能拒绝原假设，说明平均工资与 36 千美元<b>无显著差异</b>。">${fmtP(r.p)}</td>
                <td>${fmt(r.diff, 5)}</td>
                <td data-exp="均值差的 95% 置信区间 [−7.8525, 9.3875] <b>包含 0</b>，与 Sig. ≥ 0.05 结论完全一致。">${fmt(r.ci[0], 4)}</td>
                <td>${fmt(r.ci[1], 4)}</td>
              </tr>
            </table>
            <div class="msg" id="t1OutExp" style="margin-top:8px"></div>
          </div>
        </div>`,
        onRender(stage) {
          bindExplain($('#t1OutBox', stage), $('#t1OutExp', stage));
        },
        note: '先看 <b>Sig. (2-tailed) = .854 &gt; 0.05</b>（且差值 95% CI 跨越 0），结论：不能拒绝 H₀，20 名员工平均工资与 36 千美元无显著差异。',
      },
    ],
  });
})();

/* ================= §2 Independent-Samples T Test ================= */
(() => {
  const vars = [
    { name: 'gender', zh: '性别 (0男/1女)', m: 'nominal' },
    { name: 'salary', zh: '工资水平', m: 'scale' },
    { name: 'salbegin', zh: '初始工资', m: 'scale' },
  ];
  const r = St.tTestInd(MALE, FEMALE);

  SpssUI.walkthrough($('#wTind'), {
    prog: 'L4S2',
    steps: [
      {
        label: '打开 Independent-Samples T Test',
        type: 'menu',
        cfg: {
          topMenu: 'Analyze',
          path: 'Analyze › Compare Means and Proportions › Independent-Samples T Test...',
          columns: [
            [{ en: 'Compare Means and Proportions', zh: '比较平均值和比例', arrow: true, hi: true }],
            [
              { en: 'One-Sample T Test...', zh: '单样本 T 检验' },
              { en: 'Independent-Samples T Test...', zh: '独立样本 T 检验', hi: true },
              { en: 'Paired-Samples T Test...', zh: '配对样本 T 检验' },
              { en: 'One-Way ANOVA...', zh: '单因素 ANOVA' },
            ],
          ],
        },
        note: '两组独立对象（如男员工 vs 女员工）比均值，选 <b>Independent-Samples T Test...</b>。',
      },
      {
        label: '选 Test 与 Grouping 变量',
        type: 'dialog',
        cfg: {
          title: 'Independent-Samples T Test',
          vars: vars.map(v => ({ ...v, dim: v.name === 'salary' || v.name === 'gender' })),
          slots: [
            { label: 'Test Variable(s)', zh: '检验变量（连续）', vars: [{ name: 'salary', zh: '工资水平', m: 'scale', hi: true }], hi: true },
            { label: 'Grouping Variable', zh: '分组变量（此时带问号！）', single: true, text: '<b>gender(? ?)</b>', hi: true },
          ],
          arrowHi: true,
          sideBtns: [{ label: 'Options...' }, { label: 'Bootstrap...' }],
          extraHtml: '<div class="spss-sbtn hi" style="margin-top:4px;max-width:170px">Define Groups...（必点！）</div>',
        },
        note: '把 <code>salary</code> 放入 <b>Test Variable(s)</b>，把 <code>gender</code> 放入 <b>Grouping Variable</b>。注意此时出现 <code>gender(? ?)</code>，必须立刻点 <b>Define Groups...</b>。',
      },
      {
        label: 'Define Groups 填 0 和 1 并 OK',
        type: 'dialog',
        cfg: {
          title: 'Independent-Samples T Test',
          vars: vars.map(v => ({ ...v, dim: v.name === 'salary' || v.name === 'gender' })),
          slots: [
            { label: 'Test Variable(s)', zh: '检验变量', vars: [{ name: 'salary', zh: '工资水平', m: 'scale' }] },
            { label: 'Grouping Variable', zh: '分组变量（已定义）', single: true, text: '<b>gender(0 1)</b>' },
          ],
          sideBtns: [{ label: 'Options...' }],
          sub: {
            title: 'Define Groups',
            groups: [
              {
                title: '分组方式',
                items: [
                  { type: 'radio', label: 'Use specified values（使用指定值 · 常用）', on: true, hi: true },
                  { type: 'input', label: 'Group 1（男性编码）', value: '0', hi: true },
                  { type: 'input', label: 'Group 2（女性编码）', value: '1', hi: true },
                  { type: 'radio', label: 'Cut point（按割点二分连续变量）', on: false },
                ],
              },
            ],
          },
          okHi: true,
        },
        note: '在 <b>Define Groups</b> 中填入数据视图里的真实编码（例 2.2 为 <code>0</code> 和 <code>1</code>），点 Continue 后变为 <code>gender(0 1)</code>，<b>OK</b> 亮起，点击运行。',
      },
      {
        label: '两步读表法（例 2.2）',
        type: 'html',
        html: `<div class="spss-win">
          <div class="spss-title"><span class="dots"><i></i><i></i><i></i></span>Output · 例 2.2 独立样本 t 检验（表 2.8 &amp; 2.9，点击黄色格子）</div>
          <div class="spss-vmain" id="tindOutBox">
            <table class="spss-out"><caption>Group Statistics（表 2.8）</caption>
              <tr><th>性别</th><th>N</th><th>Mean</th><th>Std. Deviation</th><th>Std. Error Mean</th></tr>
              <tr><td class="l">男性 (0)</td><td>${r.g1.n}</td><td>${fmt(r.g1.mean, 4)}</td><td>${fmt(r.g1.sd, 5)}</td><td>${fmt(r.g1.se, 5)}</td></tr>
              <tr><td class="l">女性 (1)</td><td>${r.g2.n}</td><td>${fmt(r.g2.mean, 4)}</td><td>${fmt(r.g2.sd, 5)}</td><td>${fmt(r.g2.se, 5)}</td></tr>
            </table>
            <table class="spss-out" style="margin-top:8px"><caption>Independent Samples Test（表 2.9）</caption>
              <tr><th></th><th colspan="2">Levene's Test</th><th colspan="6">t-test for Equality of Means</th></tr>
              <tr><th></th><th>F</th><th>Sig.</th><th>t</th><th>df</th><th>Sig. (2-tailed)</th><th>Mean Diff.</th><th>95% CI Lower</th><th>Upper</th></tr>
              <tr>
                <td class="l"><b>Equal variances assumed</b></td>
                <td rowspan="2">${fmt(r.levene.F, 3)}</td>
                <td rowspan="2" class="key" data-exp="<b>第①步必看！</b>Levene 方差齐性检验 Sig. = <b>.140 ≥ 0.05</b> → 方差齐，本例应读<b>第一行</b>（Equal variances assumed）。">${fmtP(r.levene.p)}</td>
                <td>${fmt(r.equal.t, 3)}</td>
                <td>${r.equal.df}</td>
                <td class="key" data-exp="<b>第②步看这里！</b>第一行双侧 Sig. = <b>.030 &lt; 0.05</b> → 拒绝 H₀，男女员工平均工资<b>差异显著</b>（男比女高 17.779 千美元）。">${fmtP(r.equal.p)}</td>
                <td>${fmt(r.equal.diff, 3)}</td><td>${fmt(r.equal.ci[0], 3)}</td><td>${fmt(r.equal.ci[1], 3)}</td>
              </tr>
              <tr>
                <td class="l muted">Equal variances not assumed</td>
                <td class="muted">${fmt(r.welch.t, 3)}</td>
                <td class="muted">${fmt(r.welch.df, 3)}</td>
                <td class="muted" data-exp="只有当 Levene Sig. &lt; 0.05（方差不齐）时才读这一行（Welch 校正自由度 df = 12.718）。本例 Levene = .140，不读此行。">${fmtP(r.welch.p)}</td>
                <td class="muted">${fmt(r.welch.diff, 3)}</td><td class="muted">${fmt(r.welch.ci[0], 3)}</td><td class="muted">${fmt(r.welch.ci[1], 3)}</td>
              </tr>
            </table>
            <div class="msg" id="tindOutExp" style="margin-top:8px"></div>
          </div>
        </div>`,
        onRender(stage) {
          bindExplain($('#tindOutBox', stage), $('#tindOutExp', stage));
        },
        note: '<b>两步读表口诀：</b>① 先看 Levene <code>Sig.</code>（≥0.05 读第一行，&lt;0.05 读第二行）；② 再看选定行的 <code>Sig. (2-tailed)</code>（&lt;0.05 则均值差异显著）。',
      },
    ],
  });
})();

/* ================= §3 Paired-Samples T Test ================= */
(() => {
  const vars = [
    { name: 'id', zh: '员工编号', m: 'scale' },
    { name: 'salary', zh: '目前工资', m: 'scale' },
    { name: 'salbegin', zh: '初始工资', m: 'scale' },
  ];
  const r = St.tTestPaired(SALARY, SALBEGIN);
  const rTest = St.corrTest(r.r, SALARY.length);

  SpssUI.walkthrough($('#wTpair'), {
    prog: 'L4S3',
    steps: [
      {
        label: '打开 Paired-Samples T Test',
        type: 'menu',
        cfg: {
          topMenu: 'Analyze',
          path: 'Analyze › Compare Means and Proportions › Paired-Samples T Test...',
          columns: [
            [{ en: 'Compare Means and Proportions', zh: '比较平均值和比例', arrow: true, hi: true }],
            [
              { en: 'One-Sample T Test...', zh: '单样本 T 检验' },
              { en: 'Independent-Samples T Test...', zh: '独立样本 T 检验' },
              { en: 'Paired-Samples T Test...', zh: '配对样本 T 检验', hi: true },
              { en: 'One-Way ANOVA...', zh: '单因素 ANOVA' },
            ],
          ],
        },
        note: '同一批员工的“初始工资”与“目前工资”一一配对，选 <b>Paired-Samples T Test...</b>。',
      },
      {
        label: '选入 Variable1 与 Variable2 并 OK',
        type: 'dialog',
        cfg: {
          title: 'Paired-Samples T Test',
          vars: vars.map(v => ({ ...v, dim: v.name !== 'id' })),
          slots: [
            {
              label: 'Paired Variables（Pair 1）',
              zh: '差值方向 = Variable1 − Variable2',
              text: '<b>Pair 1：</b> Variable1 = <code>salary</code>（目前工资）　|　Variable2 = <code>salbegin</code>（初始工资）',
              hi: true,
            },
          ],
          arrowHi: 0,
          sideBtns: [{ label: 'Options...' }, { label: 'Bootstrap...' }],
          okHi: true,
        },
        note: '把 <code>salary</code> 放入 <b>Variable1</b>，<code>salbegin</code> 放入 <b>Variable2</b>（这样差值为正数，更好解读）。确认后直接点 <b>OK</b>。',
      },
      {
        label: '读懂例 2.3 三张输出表',
        type: 'html',
        html: `<div class="spss-win">
          <div class="spss-title"><span class="dots"><i></i><i></i><i></i></span>Output · 例 2.3 配对样本 t 检验（表 2.10–2.12，点击黄色格子）</div>
          <div class="spss-vmain" id="tpairOutBox">
            <table class="spss-out"><caption>Paired Samples Statistics（表 2.10） &amp; Correlations（表 2.11）</caption>
              <tr><th>Pair 1</th><th>Mean</th><th>N</th><th>Std. Deviation</th><th>Std. Error Mean</th><th>Correlation (r)</th><th>Sig.</th></tr>
              <tr><td class="l">目前工资 (salary)</td><td>${fmt(r.g1.mean, 4)}</td><td>${r.g1.n}</td><td>${fmt(r.g1.sd, 5)}</td><td>${fmt(r.g1.se, 5)}</td>
                <td rowspan="2" data-exp="前后工资相关系数 r = <b>.837</b>（p &lt; .001），说明个体基线高度相关，正体现了必须用配对 t 检验抵消个体差异的必要性！">${fmt(r.r, 3)}</td>
                <td rowspan="2">${fmtP(rTest.p)}</td></tr>
              <tr><td class="l">初始工资 (salbegin)</td><td>${fmt(r.g2.mean, 4)}</td><td>${r.g2.n}</td><td>${fmt(r.g2.sd, 5)}</td><td>${fmt(r.g2.se, 5)}</td></tr>
            </table>
            <table class="spss-out" style="margin-top:8px"><caption>Paired Samples Test（表 2.12）</caption>
              <tr><th>Pair 1</th><th>Mean Diff.</th><th>Std. Dev.</th><th>SE Mean</th><th>95% CI Lower</th><th>Upper</th><th>t</th><th>df</th><th>Sig. (2-tailed)</th></tr>
              <tr><td class="l">salary − salbegin</td>
                <td data-exp="平均涨薪 <b>20.977 千美元</b>（36.7675 − 15.7905）。">${fmt(r.diff, 5)}</td>
                <td>${fmt(r.sd, 5)}</td><td>${fmt(r.se, 5)}</td>
                <td>${fmt(r.ci[0], 5)}</td><td>${fmt(r.ci[1], 5)}</td>
                <td data-exp="t = 20.977 / 3.279 = <b>6.397</b>，df = 20 − 1 = 19。">${fmt(r.t, 3)}</td>
                <td>${r.df}</td>
                <td class="key" data-exp="<b>Sig. &lt; .001</b>（教材表显示 .000）：拒绝 H₀，目前工资<b>显著高于</b>初始工资！">${fmtP(r.p)}</td>
              </tr>
            </table>
            <div class="msg" id="tpairOutExp" style="margin-top:8px"></div>
          </div>
        </div>`,
        onRender(stage) {
          bindExplain($('#tpairOutBox', stage), $('#tpairOutExp', stage));
        },
        note: '配对 t 检验会出三张表：描述表、相关表（<code>r = .837</code>）、检验表（<code>t = 6.397, df = 19, Sig. &lt; .001</code>）。',
      },
    ],
  });
})();

/* ================= §4 One-Way ANOVA ================= */
(() => {
  const vars = [
    { name: 'sales', zh: '年销售额 (y)', m: 'scale' },
    { name: 'comp', zh: '竞争者数量 (1~4)', m: 'ordinal' },
  ];
  const a1 = St.anova1(EX31);
  const lev = St.leveneTest(EX31);
  const ph = St.postHoc(EX31, 'lsd');

  SpssUI.walkthrough($('#wAnova1'), {
    prog: 'L4S4',
    steps: [
      {
        label: '打开 One-Way ANOVA',
        type: 'menu',
        cfg: {
          topMenu: 'Analyze',
          path: 'Analyze › Compare Means and Proportions › One-Way ANOVA...',
          columns: [
            [{ en: 'Compare Means and Proportions', zh: '比较平均值和比例', arrow: true, hi: true }],
            [
              { en: 'One-Sample T Test...', zh: '单样本 T 检验' },
              { en: 'Independent-Samples T Test...', zh: '独立样本 T 检验' },
              { en: 'Paired-Samples T Test...', zh: '配对样本 T 检验' },
              { en: 'One-Way ANOVA...', zh: '单因素 ANOVA', hi: true },
            ],
          ],
        },
        note: '单个分类自变量有 3 组及以上（例 3.1 竞争者 4 组），选 <b>One-Way ANOVA...</b>。',
      },
      {
        label: '选 Dependent List 与 Factor',
        type: 'dialog',
        cfg: {
          title: 'One-Way ANOVA',
          vars: vars.map(v => ({ ...v, dim: true })),
          slots: [
            { label: 'Dependent List', zh: '因变量列表（连续指标）', vars: [{ name: 'sales', zh: '年销售额', m: 'scale', hi: true }], hi: true },
            { label: 'Factor', zh: '因子（分组变量）', single: true, vars: [{ name: 'comp', zh: '竞争者数量', m: 'ordinal', hi: true }], hi: true },
          ],
          arrowHi: true,
          sideBtns: [
            { label: 'Contrasts...' },
            { label: 'Post Hoc...' },
            { label: 'Options...' },
          ],
        },
        note: '连续指标 <code>sales</code> 进 <b>Dependent List</b>，分类分组 <code>comp</code> 进 <b>Factor</b>。接下来一定要点右侧 <b>Post Hoc...</b> 和 <b>Options...</b>！',
      },
      {
        label: '点 Post Hoc 勾多重比较',
        type: 'dialog',
        cfg: {
          title: 'One-Way ANOVA',
          vars: vars.map(v => ({ ...v, dim: true })),
          slots: [
            { label: 'Dependent List', zh: '因变量列表', vars: [{ name: 'sales', zh: '年销售额', m: 'scale' }] },
            { label: 'Factor', zh: '因子', single: true, vars: [{ name: 'comp', zh: '竞争者数量', m: 'ordinal' }] },
          ],
          sideBtns: [
            { label: 'Contrasts...' },
            { label: 'Post Hoc...', hi: true },
            { label: 'Options...' },
          ],
          sub: {
            title: 'One-Way ANOVA: Post Hoc Multiple Comparisons',
            groups: [
              {
                title: 'Equal Variances Assumed（方差齐时）',
                items: [
                  { type: 'check', label: 'LSD（最灵敏，教材常用）', on: true, hi: true },
                  { type: 'check', label: 'Bonferroni（保守，控制假阳性）', on: true, hi: true },
                  { type: 'check', label: 'Tukey / Duncan', on: false },
                ],
              },
              {
                title: 'Equal Variances Not Assumed（方差不齐时）',
                items: [
                  { type: 'check', label: "Tamhane's T2", on: false },
                  { type: 'check', label: 'Games-Howell（方差不齐首选）', on: true, hi: true },
                ],
              },
            ],
          },
        },
        note: '方差分析 F 检验显著只说明“至少有两组不同”。在 <b>Post Hoc</b> 里勾上 <b>LSD / Bonferroni</b>（方差齐看）和 <b>Games-Howell</b>（方差不齐看），一次跑完不返工！',
      },
      {
        label: '点 Options 勾齐性与 Welch 并 OK',
        type: 'dialog',
        cfg: {
          title: 'One-Way ANOVA',
          vars: vars.map(v => ({ ...v, dim: true })),
          slots: [
            { label: 'Dependent List', zh: '因变量列表', vars: [{ name: 'sales', zh: '年销售额', m: 'scale' }] },
            { label: 'Factor', zh: '因子', single: true, vars: [{ name: 'comp', zh: '竞争者数量', m: 'ordinal' }] },
          ],
          sideBtns: [
            { label: 'Contrasts...' },
            { label: 'Post Hoc...' },
            { label: 'Options...', hi: true },
          ],
          sub: {
            title: 'One-Way ANOVA: Options',
            groups: [
              {
                title: 'Statistics 必勾三件套',
                items: [
                  { type: 'check', label: 'Descriptive（各组 N / 均值 / 标准差）', on: true, hi: true },
                  { type: 'check', label: 'Homogeneity of variance test（Levene 方差齐性检验）', on: true, hi: true },
                  { type: 'check', label: 'Welch（方差不齐时的稳健 ANOVA 替代）', on: true, hi: true },
                  { type: 'check', label: 'Means plot（均值折线图，可选）', on: true },
                ],
              },
            ],
          },
          okHi: true,
        },
        note: '<b>Options 必勾三件套：</b><code>Descriptive</code> + <code>Homogeneity of variance test</code> + <code>Welch</code>。如果 Levene 不齐（p &lt; 0.05），就直接读 Welch 表而不是标准 ANOVA 表。点 Continue → <b>OK</b>。',
      },
      {
        label: '读懂例 3.1 输出表',
        type: 'html',
        html: `<div class="spss-win">
          <div class="spss-title"><span class="dots"><i></i><i></i><i></i></span>Output · 例 3.1 单因子方差分析（表 3.19，点击黄色格子）</div>
          <div class="spss-vmain" id="a1OutBox">
            <table class="spss-out"><caption>Test of Homogeneity of Variances（Levene 检验）</caption>
              <tr><th>Levene Statistic</th><th>df1</th><th>df2</th><th>Sig.</th></tr>
              <tr><td>${fmt(lev.F, 3)}</td><td>${lev.df1}</td><td>${lev.df2}</td><td class="key" data-exp="<b>第①步看齐性：</b>Levene Sig. = <b>${fmtP(lev.p)} ≥ 0.05</b> → 各组方差齐，可以放心读下面的标准 ANOVA 表和 LSD/Bonferroni 事后比较！">${fmtP(lev.p)}</td></tr>
            </table>
            <table class="spss-out" style="margin-top:8px"><caption>ANOVA · 销售额（表 3.19）</caption>
              <tr><th></th><th>Sum of Squares</th><th>df</th><th>Mean Square</th><th>F</th><th>Sig.</th></tr>
              <tr><td class="l">Between Groups</td><td>${fmt(a1.ssb, 3)}</td><td>${a1.dfb}</td><td>${fmt(a1.msb, 3)}</td><td data-exp="F = 组间均方 ÷ 组内均方 = 15905.556 ÷ 3104.167 = <b>5.124</b>。">${fmt(a1.F, 3)}</td><td class="key" data-exp="<b>第②步看总 F 检验：</b>Sig. = <b>.029 &lt; 0.05</b> → 拒绝 H₀，不同竞争者数量下的超市销售额存在显著差异！">${fmtP(a1.p)}</td></tr>
              <tr><td class="l">Within Groups</td><td>${fmt(a1.ssw, 3)}</td><td>${a1.dfw}</td><td>${fmt(a1.msw, 3)}</td><td></td><td></td></tr>
              <tr><td class="l">Total</td><td>${fmt(a1.sst, 3)}</td><td>${a1.dft}</td><td></td><td></td><td></td></tr>
            </table>
            <table class="spss-out" style="margin-top:8px"><caption>Multiple Comparisons (LSD 显著配对摘要)</caption>
              <tr><th>(I) 竞争者</th><th>(J) 竞争者</th><th>Mean Diff (I−J)</th><th>Std. Error</th><th>Sig.</th></tr>
              ${ph.filter(x => x.p < 0.05).map(x => `<tr><td class="l">${EX31_LABELS[x.i]}</td><td class="l">${EX31_LABELS[x.j]}</td><td>${fmt(x.diff, 2)}*</td><td>${fmt(x.se, 2)}</td><td data-exp="第③步定位差异：<b>${EX31_LABELS[x.i]}</b> 与 <b>${EX31_LABELS[x.j]}</b> 两组均值差异显著（p = ${fmtP(x.p)} &lt; 0.05）。">${fmtP(x.p)}</td></tr>`).join('')}
            </table>
            <div class="msg" id="a1OutExp" style="margin-top:8px"></div>
          </div>
        </div>`,
        onRender(stage) {
          bindExplain($('#a1OutBox', stage), $('#a1OutExp', stage));
        },
        note: '读表三步走：① Levene 齐性（p = ' + fmtP(lev.p) + ' ≥ 0.05）；② ANOVA 总表（F = 5.124, Sig. = .029 &lt; 0.05）；③ Post Hoc 定位到“2 个竞争者”显著高于 0 个和 1 个。',
      },
    ],
  });
})();

/* ================= §5 GLM Univariate walkthrough & Ex 3.3 / 3.4 tables ================= */
(() => {
  const vars = [
    { name: 'sales', zh: '年销售额 (y)', m: 'scale' },
    { name: 'comp', zh: '竞争者数量', m: 'ordinal' },
    { name: 'loc', zh: '超市位置', m: 'nominal' },
    { name: 'salbegin', zh: '初始工资 (例3.4协变量)', m: 'scale' },
  ];

  SpssUI.walkthrough($('#wGlm'), {
    prog: 'L4S5',
    steps: [
      {
        label: '打开 GLM › Univariate',
        type: 'menu',
        cfg: {
          topMenu: 'Analyze',
          path: 'Analyze › General Linear Model › Univariate...',
          columns: [
            [
              { en: 'Compare Means and Proportions', zh: '比较平均值和比例', arrow: true },
              { en: 'General Linear Model', zh: '一般线性模型', arrow: true, hi: true },
              { en: 'Correlate', zh: '相关', arrow: true },
            ],
            [
              { en: 'Univariate...', zh: '单变量（多因子 ANOVA / ANCOVA）', hi: true },
              { en: 'Multivariate...', zh: '多变量' },
              { en: 'Repeated Measures...', zh: '重复测量' },
            ],
          ],
        },
        note: '只要超过 1 个分类因子（多因子方差分析），或要放入连续协变量（协方差分析 ANCOVA），都从 <code>General Linear Model › Univariate...</code> 进。',
      },
      {
        label: '选 Dependent / Fixed / Covariate',
        type: 'dialog',
        cfg: {
          title: 'Univariate',
          vars: vars.map(v => ({ ...v, dim: v.name !== 'salbegin' })),
          slots: [
            { label: 'Dependent Variable', zh: '因变量（连续）', single: true, vars: [{ name: 'sales', zh: '年销售额', m: 'scale', hi: true }], hi: true },
            {
              label: 'Fixed Factor(s)',
              zh: '固定因子（分类自变量）',
              vars: [
                { name: 'comp', zh: '竞争者数量', m: 'ordinal', hi: true },
                { name: 'loc', zh: '超市位置', m: 'nominal', hi: true },
              ],
              hi: true,
            },
            { label: 'Covariate(s)', zh: '协变量（例 3.4 把连续变量 salbegin 放这里！）', vars: [] },
          ],
          arrowHi: true,
          sideBtns: [
            { label: 'Model...' },
            { label: 'Plots...' },
            { label: 'Post Hoc...' },
            { label: 'Options...' },
          ],
        },
        note: '例 3.3 双因子分析把 <code>comp</code> 和 <code>loc</code> 放进 <b>Fixed Factor(s)</b>；若做例 3.4 协方差分析，只需把工作类别 <code>jobcat</code> 放 Fixed Factor，把连续协变量 <code>salbegin</code> 放进 <b>Covariate(s)</b>！',
      },
      {
        label: 'Model 选全因子或仅主效应',
        type: 'dialog',
        cfg: {
          title: 'Univariate',
          vars: vars.map(v => ({ ...v, dim: v.name !== 'salbegin' })),
          slots: [
            { label: 'Dependent Variable', zh: '因变量', single: true, vars: [{ name: 'sales', zh: '年销售额', m: 'scale' }] },
            { label: 'Fixed Factor(s)', zh: '固定因子', vars: [{ name: 'comp', zh: '竞争者数量', m: 'ordinal' }, { name: 'loc', zh: '超市位置', m: 'nominal' }] },
          ],
          sideBtns: [
            { label: 'Model...', hi: true },
            { label: 'Plots...' },
            { label: 'Post Hoc...' },
            { label: 'Options...' },
          ],
          sub: {
            title: 'Univariate: Model',
            groups: [
              {
                title: 'Specify Model 模型设定',
                items: [
                  { type: 'radio', label: 'Full factorial（全因子：主效应 + 交互项，例 3.3 默认）', on: true, hi: true },
                  { type: 'radio', label: 'Custom › Main effects（无交互时选此项，例 3.2）', on: false },
                ],
              },
            ],
          },
        },
        note: '<b>Model 按钮控制要不要交互项：</b>有重复观测、想检验交互作用（例 3.3）直接保留默认 <b>Full factorial</b>；若无交互作用（例 3.2）则选 <b>Custom → Main effects</b>。',
      },
      {
        label: 'Plots 画交互折线图 + Options 齐性并 OK',
        type: 'dialog',
        cfg: {
          title: 'Univariate',
          vars: vars.map(v => ({ ...v, dim: v.name !== 'salbegin' })),
          slots: [
            { label: 'Dependent Variable', zh: '因变量', single: true, vars: [{ name: 'sales', zh: '年销售额', m: 'scale' }] },
            { label: 'Fixed Factor(s)', zh: '固定因子', vars: [{ name: 'comp', zh: '竞争者数量', m: 'ordinal' }, { name: 'loc', zh: '超市位置', m: 'nominal' }] },
          ],
          sideBtns: [
            { label: 'Model...' },
            { label: 'Plots...', hi: true },
            { label: 'Post Hoc...' },
            { label: 'Options...', hi: true },
          ],
          sub: {
            title: 'Plots（交互折线图） & Options（齐性与边际均值）',
            groups: [
              {
                title: 'Univariate: Profile Plots',
                items: [
                  { type: 'input', label: 'Horizontal Axis（水平轴）', value: 'comp', hi: true },
                  { type: 'input', label: 'Separate Lines（分开线条）', value: 'loc', hi: true },
                  { type: 'select', label: '点 Add 加入 Plots 列表', value: 'comp*loc', hi: true },
                ],
              },
              {
                title: 'Univariate: Options',
                items: [
                  { type: 'check', label: 'Display Means for: comp, loc, comp*loc（例 3.3 表 3.24–3.26）', on: true, hi: true },
                  { type: 'check', label: 'Descriptive statistics & Estimates of effect size', on: true },
                  { type: 'check', label: 'Homogeneity tests（Levene 方差齐性检验 · 必勾）', on: true, hi: true },
                ],
              },
            ],
          },
          okHi: true,
        },
        note: '<b>画交互折线图必会动作：</b>在 <code>Plots...</code> 中把一个因子放 <code>Horizontal Axis</code>、另一个放 <code>Separate Lines</code>，<b>千万别忘点 Add</b>！再到 <code>Options...</code> 勾 <b>Homogeneity tests</b> 与边际均值，最后点 <b>OK</b>。',
      },
    ],
  });

  // Textbook Ex 3.3 (Table 3.23) & Ex 3.4 (Table 3.27) tables
  function renderGlm(which) {
    $('#glmExp').className = 'msg'; $('#glmExp').innerHTML = '';
    if (which === '33') {
      $('#glmOut').innerHTML = `
        <table class="spss-out"><caption>Tests of Between-Subjects Effects · 例 3.3 双因子有交互（教材表 3.23）</caption>
          <tr><th>Source</th><th>Type III SS</th><th>df</th><th>Mean Square</th><th>F</th><th>Sig.</th></tr>
          <tr><td class="l">Corrected Model</td><td>330592.667<sup>a</sup></td><td>11</td><td>30053.879</td><td>12.357</td><td>.000</td></tr>
          <tr><td class="l">竞争者 (A)</td><td>108662.222</td><td>3</td><td>36220.741</td><td>14.892</td><td data-exp="主效应 A（竞争者数量）高度显著（Sig. &lt; .001）。但因为下方交互项也显著，汇报时应结合交互边际均值（表 3.26）一起解读。">.000</td></tr>
          <tr><td class="l">地区 (B)</td><td>174008.000</td><td>2</td><td>87004.000</td><td>35.771</td><td data-exp="主效应 B（超市位置）高度显著（Sig. &lt; .001）。">.000</td></tr>
          <tr><td class="l"><b>竞争者 * 地区 (A×B)</b></td><td>47922.444</td><td>6</td><td>7987.074</td><td>3.284</td><td class="key" data-exp="<b>多因子表先看交互项！</b>Sig. = <b>.017 &lt; 0.05</b>，说明竞争者数量的影响会随“商业区/居民区/写字楼”位置不同而改变（折线不平行）。选最优组合要看 <code>竞争者*地区</code> 交互边际均值表：商业区 + 2 个竞争者最高（526.67）。">.017</td></tr>
          <tr><td class="l">Error</td><td>58373.333</td><td>24</td><td>2432.222</td><td></td><td></td></tr>
          <tr><td class="l">Corrected Total</td><td>388966.000</td><td>35</td><td></td><td></td><td></td></tr>
        </table>
        <p class="muted" style="font-size:12.5px;margin:4px 0 0">a. R Squared = .850 (Adjusted R Squared = .781).</p>`;
    } else {
      $('#glmOut').innerHTML = `
        <table class="spss-out"><caption>Tests of Between-Subjects Effects · 例 3.4 协方差分析 ANCOVA（教材表 3.27）</caption>
          <tr><th>Source</th><th>Type III SS</th><th>df</th><th>Mean Square</th><th>F</th><th>Sig.</th></tr>
          <tr><td class="l">Corrected Model</td><td>21645.051<sup>a</sup></td><td>3</td><td>7215.017</td><td>74.513</td><td>.000</td></tr>
          <tr><td class="l"><b>salbegin（协变量 X）</b></td><td>4208.736</td><td>1</td><td>4208.736</td><td>43.465</td><td class="key" data-exp="<b>协变量高度显著（F = 43.465, Sig. &lt; .001）！</b>说明初始工资确实强烈影响目前工资，将其纳入 Covariate(s) 消除干扰非常必要。">.000</td></tr>
          <tr><td class="l"><b>jobcat（固定因子 A）</b></td><td>1918.876</td><td>2</td><td>959.438</td><td>9.909</td><td class="key" data-exp="<b>扣除初始工资影响后，工作类别依然高度显著（F = 9.909, Sig. = .001 &lt; 0.01）</b>：即使起薪相同，职员/保管员/经理的目前工资仍有显著差异。">.001</td></tr>
          <tr><td class="l">Error</td><td>1936.587</td><td>20</td><td>96.829</td><td></td><td></td></tr>
          <tr><td class="l">Corrected Total</td><td>23581.639</td><td>23</td><td></td><td></td><td></td></tr>
        </table>
        <p class="muted" style="font-size:12.5px;margin:4px 0 0">a. R Squared = .918 (Adjusted R Squared = .906).</p>`;
    }
    bindExplain($('#glmOut'), $('#glmExp'));
  }

  $('#glmEx33').addEventListener('click', e => {
    $('#glmEx33').classList.add('sel'); $('#glmEx34').classList.remove('sel');
    renderGlm('33');
  });
  $('#glmEx34').addEventListener('click', e => {
    $('#glmEx34').classList.add('sel'); $('#glmEx33').classList.remove('sel');
    renderGlm('34');
  });
  renderGlm('33');
})();

/* ================= Exercises L4E1 - L4E5 ================= */
(() => {
  // L4E1: Sort 5 mean-comparison menus
  Quiz.sort($('#e1Box'), {
    prog: 'L4E1',
    zones: [
      { id: 't1', label: 'One-Sample T', cls: 'a' },
      { id: 'tind', label: 'Independent T', cls: 'b' },
      { id: 'tpair', label: 'Paired T', cls: 'c' },
      { id: 'a1', label: 'One-Way ANOVA', cls: 'd' },
      { id: 'glm', label: 'GLM Univariate', cls: 'a' },
    ],
    items: [
      { text: '检验 20 名员工平均工资是否等于行业标准 36 千美元', zone: 't1' },
      { text: '检验某批电池平均续航是否达到标称的 10 小时', zone: 't1' },
      { text: '比较男性员工与女性员工的平均工资差异', zone: 'tind' },
      { text: '比较 A、B 两个独立班级的数学期末平均分', zone: 'tind' },
      { text: '比较同一批 20 名员工的初始工资与目前工资', zone: 'tpair' },
      { text: '比较同一批患者服药前与服药后的血压变化', zone: 'tpair' },
      { text: '比较 4 种竞争者数量（0/1/2/3+）下的超市销售额', zone: 'a1' },
      { text: '比较 3 种不同促销方案下的单店日均销量', zone: 'a1' },
      { text: '同时分析“竞争者数量 × 超市位置”的主效应与交互作用', zone: 'glm' },
      { text: '控制连续变量“初始工资”后，比较 3 类岗位的目前工资', zone: 'glm' },
    ],
  });

  // L4E2: Define Groups troubleshooting MCQ
  Quiz.mcq($('#e2Box'), {
    prog: 'L4E2',
    options: [
      '样本量太小，独立样本 t 检验要求每组至少 30 人',
      'Define Groups 里填的分组编码（0 和 1）与数据里的真实编码（1 和 2）不匹配，导致“0 组”里 0 个人（空组）',
      '应该把性别放到 Test Variable(s) 里，把工资放到 Grouping Variable 里',
      '忘记在 Options 里勾选 Homogeneity of variance test',
    ],
    answer: 1,
    explain: '数据里只有 1 和 2，没有 0，所以 SPSS 按 0 找不到任何样本，直接报错“at least one of the groups is empty”。改成 <code>Group 1 = 1, Group 2 = 2</code> 即可。',
  });

  // L4E3: One-Way ANOVA TF
  Quiz.tf($('#e3Box'), [
    {
      s: '在 One-Way ANOVA 中，Levene 方差齐性检验（Homogeneity of variance test）和 Welch 稳健检验都在右侧的 <b>Options...</b> 子对话框中勾选。',
      a: true,
      why: '对！<code>Options...</code> 里必勾三件套：Descriptive、Homogeneity of variance test、Welch。',
    },
    {
      s: '做完 One-Way ANOVA 后，只要想看具体哪两组均值不同，应该点右侧的 <b>Post Hoc...</b> 勾选 LSD、Bonferroni（方差齐）或 Games-Howell（方差不齐）。',
      a: true,
      why: '对！方差分析总表只告诉你“不全相等”，事后多重比较（Post Hoc）才定位到具体组对。',
    },
    {
      s: '如果 Levene 方差齐性检验的 Sig. = 0.008（&lt; 0.05，方差不齐），仍然可以直接按标准 ANOVA 表的 F 值和 LSD 表下结论。',
      a: false,
      why: '错！方差不齐时应改读 <b>Welch</b> 稳健检验表，事后比较改读 <b>Games-Howell</b> 或 Tamhane\'s T2。',
    },
    {
      s: '比较 4 个组的均值时，可以用 Independent-Samples T Test 反复两两比较 6 次来代替 One-Way ANOVA，结果完全一样。',
      a: false,
      why: '错！两两做 6 次 t 检验会让总体假阳性率膨胀到约 1 − 0.95⁶ ≈ 26.5%，必须先用 One-Way ANOVA 做总体 F 检验。',
    },
  ], 'L4E3');

  // L4E4: GLM Univariate Parsons
  Quiz.parsons($('#e4Box'), {
    prog: 'L4E4',
    lines: [
      '1. 点击 Analyze › General Linear Model › Univariate...',
      '2. 将因变量选入 Dependent Variable，将两个分类因子选入 Fixed Factor(s)',
      '3. 打开 Model... 确认保持默认的 Full factorial（包含主效应与交互项）',
      '4. 打开 Plots... 把一个因子放 Horizontal Axis、另一个放 Separate Lines，并点击 Add',
      '5. 打开 Options... 勾选 Homogeneity tests 与边际均值，返回主框点击 OK',
    ],
    explain: ' 记住第 4 步放完轴和线条后一定要点 <b>Add</b>，否则不会生成交互折线图！',
  });

  // L4E5: Random Independent-Samples T Test reading
  let seed = 415;
  function genE5() {
    seed += 23;
    const rng = RNG(seed);
    const unequalVar = rng.next() > 0.5;
    const realDiff = rng.next() > 0.45;
    const g1 = Array.from({ length: 14 }, () => rng.normal(50, unequalVar ? 4 : 8));
    const g2 = Array.from({ length: 14 }, () => rng.normal(realDiff ? 62 : 52, unequalVar ? 18 : 8));
    const r = St.tTestInd(g1, g2);
    const eq = r.levene.p >= 0.05;
    const use = eq ? r.equal : r.welch;
    const sig = use.p < 0.05;

    $('#e5Table').innerHTML = `
      <table class="spss-out"><caption>Independent Samples Test（随机生成）</caption>
        <tr><th></th><th colspan="2">Levene's Test</th><th colspan="6">t-test for Equality of Means</th></tr>
        <tr><th></th><th>F</th><th>Sig.</th><th>t</th><th>df</th><th>Sig. (2-tailed)</th><th>Mean Diff.</th><th>95% CI Lower</th><th>Upper</th></tr>
        <tr>
          <td class="l">Equal variances assumed</td>
          <td rowspan="2">${fmt(r.levene.F, 3)}</td>
          <td rowspan="2"><b>${fmtP(r.levene.p)}</b></td>
          <td>${fmt(r.equal.t, 3)}</td><td>${r.equal.df}</td><td><b>${fmtP(r.equal.p)}</b></td>
          <td>${fmt(r.equal.diff, 2)}</td><td>${fmt(r.equal.ci[0], 2)}</td><td>${fmt(r.equal.ci[1], 2)}</td>
        </tr>
        <tr>
          <td class="l">Equal variances not assumed</td>
          <td>${fmt(r.welch.t, 3)}</td><td>${fmt(r.welch.df, 2)}</td><td><b>${fmtP(r.welch.p)}</b></td>
          <td>${fmt(r.welch.diff, 2)}</td><td>${fmt(r.welch.ci[0], 2)}</td><td>${fmt(r.welch.ci[1], 2)}</td>
        </tr>
      </table>`;

    $('#e5Q').innerHTML = '';
    Quiz.mcqList($('#e5Q'), [
      {
        q: `第①步：Levene 检验的 Sig. = ${fmtP(r.levene.p)}，本表应该读哪一行？`,
        options: [
          '第一行：Equal variances assumed（方差齐）',
          '第二行：Equal variances not assumed（方差不齐）',
        ],
        answer: eq ? 0 : 1,
        explain: eq
          ? `Levene Sig. = ${fmtP(r.levene.p)} ≥ 0.05 → 方差齐，读第一行。`
          : `Levene Sig. = ${fmtP(r.levene.p)} &lt; 0.05 → 方差不齐，读第二行（Welch 校正行）。`,
      },
      {
        q: `第②步：在所选行中，Sig. (2-tailed) = ${fmtP(use.p)}，两组均值是否存在显著差异（α = 0.05）？`,
        options: [
          '是：p < 0.05，拒绝 H₀，两组均值差异显著',
          '否：p ≥ 0.05，不能拒绝 H₀，两组均值差异不显著',
        ],
        answer: sig ? 0 : 1,
        explain: sig
          ? `所选行 Sig. = ${fmtP(use.p)} &lt; 0.05，差异显著。`
          : `所选行 Sig. = ${fmtP(use.p)} ≥ 0.05，差异不显著。`,
      },
    ], 'L4E5');
  }
  $('#e5New').addEventListener('click', genE5);
  genE5();
})();
