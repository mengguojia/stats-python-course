// SPSS Lesson 3 · 基本统计功能：描述、交叉表与作图

/* ================= §1 Frequencies walkthrough ================= */
(() => {
  const vars = [
    { name: 'id', zh: '员工编号', m: 'scale' },
    { name: 'gender', zh: '性别', m: 'nominal' },
    { name: 'jobcat', zh: '工作类别', m: 'ordinal' },
    { name: 'salary', zh: '工资水平', m: 'scale' },
    { name: 'educ', zh: '受教育年限', m: 'scale' },
  ];

  SpssUI.walkthrough($('#wFreq'), {
    prog: 'L3S1',
    steps: [
      {
        label: '打开 Frequencies 菜单',
        type: 'menu',
        cfg: {
          topMenu: 'Analyze',
          path: 'Analyze › Descriptive Statistics › Frequencies...',
          columns: [
            [
              { en: 'Reports', zh: '报告', arrow: true },
              { en: 'Descriptive Statistics', zh: '描述统计', arrow: true, hi: true },
              { en: 'Compare Means and Proportions', zh: '比较平均值和比例', arrow: true },
              { en: 'General Linear Model', zh: '一般线性模型', arrow: true },
              { en: 'Correlate', zh: '相关', arrow: true },
              { en: 'Regression', zh: '回归', arrow: true },
            ],
            [
              { en: 'Frequencies...', zh: '频率', hi: true },
              { en: 'Descriptives...', zh: '描述' },
              { en: 'Explore...', zh: '探索' },
              { en: 'Crosstabs...', zh: '交叉表' },
            ],
          ],
        },
        note: '所有描述性统计都集中在 <code>Analyze › Descriptive Statistics</code> 下；分类变量看频数占比，点第一项 <b>Frequencies...</b>。',
      },
      {
        label: '选入目标变量',
        type: 'dialog',
        cfg: {
          title: 'Frequencies',
          vars: vars.map(v => ({ ...v, dim: v.name === 'jobcat' })),
          slots: [
            { label: 'Variable(s)', zh: '分析变量', vars: [{ name: 'jobcat', zh: '工作类别', m: 'ordinal', hi: true }], hi: true },
          ],
          arrowHi: 0,
          sideBtns: [
            { label: 'Statistics...' },
            { label: 'Charts...' },
            { label: 'Format...' },
            { label: 'Style...' },
          ],
          extraHtml: '<div class="spss-opt hi" style="margin-top:6px"><span class="mark">☑</span><span>Display frequency tables（显示频数表：分类变量保持勾选）</span></div>',
        },
        note: '将分类变量 <code>jobcat</code> 选入 <b>Variable(s)</b>。如果是教材例 1.1（连续变量 CPI <code>x1</code>、<code>x2</code>），也放进这里，但建议取消左下角频数表勾选。',
      },
      {
        label: '点 Statistics 勾统计量',
        type: 'dialog',
        cfg: {
          title: 'Frequencies',
          vars: vars.map(v => ({ ...v, dim: v.name === 'jobcat' })),
          slots: [{ label: 'Variable(s)', zh: '分析变量', vars: [{ name: 'jobcat', zh: '工作类别', m: 'ordinal' }] }],
          sideBtns: [
            { label: 'Statistics...', hi: true },
            { label: 'Charts...' },
            { label: 'Format...' },
          ],
          sub: {
            title: 'Frequencies: Statistics',
            groups: [
              {
                title: 'Percentile Values 百分位数',
                items: [
                  { type: 'check', label: 'Quartiles（四分位数 Q1/Q2/Q3）', on: true, hi: true },
                  { type: 'check', label: 'Cut points for: 10 equal groups', on: false },
                ],
              },
              {
                title: 'Central Tendency 集中趋势',
                items: [
                  { type: 'check', label: 'Mean（均值）', on: true, hi: true },
                  { type: 'check', label: 'Median（中位数）', on: true, hi: true },
                  { type: 'check', label: 'Mode（众数）', on: true, hi: true },
                ],
              },
              {
                title: 'Dispersion 离散程度',
                items: [
                  { type: 'check', label: 'Std. deviation（标准差）', on: true },
                  { type: 'check', label: 'Variance（方差，例 1.1）', on: true, hi: true },
                  { type: 'check', label: 'Minimum / Maximum', on: true },
                ],
              },
            ],
          },
        },
        note: '点右侧 <b>Statistics...</b> 即可按需勾选集中趋势、方差/标准差和四分位数；选完点 <b>Continue</b> 返回主框。',
      },
      {
        label: '点 Charts 勾图形并 OK',
        type: 'dialog',
        cfg: {
          title: 'Frequencies',
          vars: vars.map(v => ({ ...v, dim: v.name === 'jobcat' })),
          slots: [{ label: 'Variable(s)', zh: '分析变量', vars: [{ name: 'jobcat', zh: '工作类别', m: 'ordinal' }] }],
          sideBtns: [
            { label: 'Statistics...' },
            { label: 'Charts...', hi: true },
            { label: 'Format...' },
          ],
          sub: {
            title: 'Frequencies: Charts',
            groups: [
              {
                title: 'Chart Type 图形类型',
                items: [
                  { type: 'radio', label: 'None（无）', on: false },
                  { type: 'radio', label: 'Bar charts（条形图 · 分类变量首选）', on: true, hi: true },
                  { type: 'radio', label: 'Pie charts（饼图）', on: false },
                  { type: 'radio', label: 'Histograms（直方图 · 连续变量选此项）', on: false },
                  { type: 'check', label: 'Show normal curve on histogram', on: false },
                ],
              },
              {
                title: 'Chart Values 纵轴取值',
                items: [
                  { type: 'radio', label: 'Frequencies（频数）', on: false },
                  { type: 'radio', label: 'Percentages（百分比）', on: true, hi: true },
                ],
              },
            ],
          },
          okHi: true,
        },
        note: '分类变量在 <b>Charts</b> 里选 <b>Bar charts</b>（纵轴建议用 Percentages）；若分析的是连续变量则选 <b>Histograms</b> 并可叠加正态曲线。最后点 <b>OK</b>。',
      },
      {
        label: '查看 Output 输出表',
        type: 'html',
        html: `<div class="spss-win">
          <div class="spss-title"><span class="dots"><i></i><i></i><i></i></span>Output1 - IBM SPSS Statistics Viewer<span class="sub">点击黄色格子看解读</span></div>
          <div class="spss-viewer">
            <div class="spss-vtree">
              <div>▾ Frequencies</div>
              <div style="padding-left:14px">Notes</div>
              <div class="on" style="padding-left:14px">Statistics</div>
              <div class="on" style="padding-left:14px">jobcat 频数表</div>
              <div style="padding-left:14px">Bar Chart</div>
            </div>
            <div class="spss-vmain" id="freqOutBox">
              <table class="spss-out"><caption>Statistics（例 1.1：表 1.4 &amp; 表 1.5 合并示意）</caption>
                <tr><th></th><th>x1 (CPI)</th><th>x2 (商品零售价指数)</th></tr>
                <tr><td class="l">N · Valid</td><td data-exp="有效样本量 N = 4（A、B、C、D 四个城市均无缺失）。">4</td><td>4</td></tr>
                <tr><td class="l">N · Missing</td><td>0</td><td>0</td></tr>
                <tr><td class="l">Mean</td><td data-exp="样本均值：CPI 平均 104.4500，商品零售价格指数平均 103.5000（教材表 1.4）。">104.4500</td><td>103.5000</td></tr>
                <tr><td class="l">Variance</td><td data-exp="样本方差（除以 n−1 = 3）：3.53667 与 3.44667（教材表 1.5）。">3.53667</td><td>3.44667</td></tr>
              </table>
              <table class="spss-out" style="margin-top:10px"><caption>Employment Category (jobcat · 含 2 个缺失值示例)</caption>
                <tr><th></th><th>Frequency</th><th>Percent</th><th>Valid Percent</th><th>Cumulative Percent</th></tr>
                <tr><td class="l">Clerical（职员）</td><td>363</td><td>76.3</td><td data-exp="<b>有缺失值时一定要报 Valid Percent！</b>它用有效样本 474 做分母（363/474 = 76.6%），而左边 Percent 用含缺失的总数 476 做分母。">76.6</td><td>76.6</td></tr>
                <tr><td class="l">Custodial（保管员）</td><td>27</td><td>5.7</td><td>5.7</td><td>82.3</td></tr>
                <tr><td class="l">Manager（经理）</td><td>84</td><td>17.6</td><td>17.7</td><td data-exp="累计百分比：三类有效个案加满刚好 100.0%。">100.0</td></tr>
                <tr><td class="l"><b>Valid Total</b></td><td>474</td><td>99.6</td><td>100.0</td><td></td></tr>
                <tr><td class="l">Missing System</td><td data-exp="系统缺失值 2 条：报告样本量时应写明有效 N = 474，缺失 2。">2</td><td>0.4</td><td></td><td></td></tr>
              </table>
              <div class="msg" id="freqOutExp" style="margin-top:8px"></div>
            </div>
          </div>
        </div>`,
        onRender(stage) {
          bindExplain($('#freqOutBox', stage), $('#freqOutExp', stage));
        },
        note: '结果窗口会同时给出统计量汇总表和分类频数表。<b>重点盯住 <code>Valid Percent</code></b>：只要数据存在缺失值，汇报占比应使用有效百分比。',
      },
    ],
  });
})();

/* ================= §2A Descriptives walkthrough ================= */
(() => {
  const vars = [
    { name: 'gender', zh: '性别', m: 'nominal' },
    { name: 'educ', zh: '受教育年限', m: 'scale' },
    { name: 'salary', zh: '当前工资', m: 'scale' },
    { name: 'salbegin', zh: '初始工资', m: 'scale' },
    { name: 'jobtime', zh: '工作月数', m: 'scale' },
  ];

  SpssUI.walkthrough($('#wDesc'), {
    prog: 'L3S2A',
    steps: [
      {
        label: '打开 Descriptives',
        type: 'menu',
        cfg: {
          topMenu: 'Analyze',
          path: 'Analyze › Descriptive Statistics › Descriptives...',
          columns: [
            [
              { en: 'Descriptive Statistics', zh: '描述统计', arrow: true, hi: true },
              { en: 'Compare Means and Proportions', zh: '比较平均值和比例', arrow: true },
            ],
            [
              { en: 'Frequencies...', zh: '频率' },
              { en: 'Descriptives...', zh: '描述', hi: true },
              { en: 'Explore...', zh: '探索' },
              { en: 'Crosstabs...', zh: '交叉表' },
            ],
          ],
        },
        note: '需要把十几个连续指标放进一张紧凑的“均值 ± 标准差”表格，或者需要批量生成 <b>Z 标准化变量</b>，选 <b>Descriptives...</b>。',
      },
      {
        label: '选连续变量 + 勾 Z 标准化',
        type: 'dialog',
        cfg: {
          title: 'Descriptives',
          vars: vars.map(v => ({ ...v, dim: ['educ', 'salary', 'salbegin'].includes(v.name) })),
          slots: [
            {
              label: 'Variable(s)',
              zh: '连续数值变量',
              vars: [
                { name: 'educ', zh: '受教育年限', m: 'scale' },
                { name: 'salary', zh: '当前工资', m: 'scale', hi: true },
                { name: 'salbegin', zh: '初始工资', m: 'scale' },
              ],
              hi: true,
            },
          ],
          arrowHi: 0,
          sideBtns: [{ label: 'Options...' }, { label: 'Style...' }],
          extraHtml: '<div class="spss-opt hi" style="margin-top:6px"><span class="mark">☑</span><span>Save standardized values as variables（将标准化值另存为变量 → 自动生成 Zeduc / Zsalary / Zsalbegin）</span></div>',
        },
        note: '把连续标度变量移入 <b>Variable(s)</b>。勾选左下角 <code>Save standardized values as variables</code> 后，数据视图末尾会自动新增 <code>Zsalary</code> 等标准分数列（均值 0、标准差 1），后续聚类或回归直接调用！',
      },
      {
        label: '点 Options 勾偏度/峰度并 OK',
        type: 'dialog',
        cfg: {
          title: 'Descriptives',
          vars: vars.map(v => ({ ...v, dim: ['educ', 'salary', 'salbegin'].includes(v.name) })),
          slots: [
            {
              label: 'Variable(s)',
              zh: '连续数值变量',
              vars: [
                { name: 'educ', zh: '受教育年限', m: 'scale' },
                { name: 'salary', zh: '当前工资', m: 'scale' },
                { name: 'salbegin', zh: '初始工资', m: 'scale' },
              ],
            },
          ],
          sideBtns: [{ label: 'Options...', hi: true }, { label: 'Style...' }],
          sub: {
            title: 'Descriptives: Options',
            groups: [
              {
                title: 'Dispersion 离散与极值',
                items: [
                  { type: 'check', label: 'Mean（均值，默认勾选）', on: true },
                  { type: 'check', label: 'Std. deviation（标准差，默认）', on: true },
                  { type: 'check', label: 'Minimum / Maximum（默认）', on: true },
                  { type: 'check', label: 'S.E. mean（均值标准误）', on: false },
                ],
              },
              {
                title: 'Distribution 分布形态',
                items: [
                  { type: 'check', label: 'Kurtosis（峰度）', on: true, hi: true },
                  { type: 'check', label: 'Skewness（偏度）', on: true, hi: true },
                ],
              },
            ],
          },
          okHi: true,
        },
        note: '点 <b>Options...</b> 补勾 <b>Skewness（偏度）</b>与 <b>Kurtosis（峰度）</b>可快速判断分布是否右偏或尖峰。点 Continue → <b>OK</b> 即可输出单张紧凑表。',
      },
    ],
  });
})();

/* ================= §2B Explore walkthrough ================= */
(() => {
  const vars = [
    { name: 'gender', zh: '性别', m: 'nominal' },
    { name: 'jobcat', zh: '工作类别', m: 'ordinal' },
    { name: 'salary', zh: '当前工资', m: 'scale' },
    { name: 'educ', zh: '受教育年限', m: 'scale' },
  ];

  SpssUI.walkthrough($('#wExpl'), {
    prog: 'L3S2B',
    steps: [
      {
        label: '打开 Explore 菜单',
        type: 'menu',
        cfg: {
          topMenu: 'Analyze',
          path: 'Analyze › Descriptive Statistics › Explore...',
          columns: [
            [{ en: 'Descriptive Statistics', zh: '描述统计', arrow: true, hi: true }],
            [
              { en: 'Frequencies...', zh: '频率' },
              { en: 'Descriptives...', zh: '描述' },
              { en: 'Explore...', zh: '探索', hi: true },
              { en: 'Crosstabs...', zh: '交叉表' },
            ],
          ],
        },
        note: '想同时拿到<b>正态性检验（Shapiro-Wilk / K-S）</b>、<b>Q-Q 图</b>和<b>分组箱线图</b>，走 <code>Explore...</code>。',
      },
      {
        label: '填 Dependent 与 Factor',
        type: 'dialog',
        cfg: {
          title: 'Explore',
          vars: vars.map(v => ({ ...v, dim: v.name === 'salary' || v.name === 'jobcat' })),
          slots: [
            { label: 'Dependent List', zh: '因变量列表（连续）', vars: [{ name: 'salary', zh: '当前工资', m: 'scale', hi: true }], hi: true },
            { label: 'Factor List', zh: '因子列表（分组，可选）', vars: [{ name: 'jobcat', zh: '工作类别', m: 'ordinal', hi: true }], hi: true },
            { label: 'Label Cases by', zh: '异常值标注变量', single: true, vars: [] },
          ],
          arrowHi: true,
          sideBtns: [{ label: 'Statistics...' }, { label: 'Plots...' }, { label: 'Options...' }],
          extraHtml: '<div class="spss-opt"><span class="mark">◉</span><span>Display: <b>Both</b>（同时输出统计量与图形）</span></div>',
        },
        note: '连续变量 <code>salary</code> 放入 <b>Dependent List</b>；若想按类别分别做正态检验并画并排箱线图，把分类变量 <code>jobcat</code> 放入 <b>Factor List</b>。',
      },
      {
        label: '点 Plots 勾正态性检验并 OK',
        type: 'dialog',
        cfg: {
          title: 'Explore',
          vars: vars.map(v => ({ ...v, dim: v.name === 'salary' || v.name === 'jobcat' })),
          slots: [
            { label: 'Dependent List', zh: '因变量列表', vars: [{ name: 'salary', zh: '当前工资', m: 'scale' }] },
            { label: 'Factor List', zh: '因子列表', vars: [{ name: 'jobcat', zh: '工作类别', m: 'ordinal' }] },
          ],
          sideBtns: [{ label: 'Statistics...' }, { label: 'Plots...', hi: true }, { label: 'Options...' }],
          sub: {
            title: 'Explore: Plots',
            groups: [
              {
                title: 'Boxplots 箱线图',
                items: [
                  { type: 'radio', label: 'Factor levels together（各组并排比较）', on: true, hi: true },
                  { type: 'radio', label: 'Dependents together', on: false },
                  { type: 'radio', label: 'None', on: false },
                ],
              },
              {
                title: 'Descriptive & Normality',
                items: [
                  { type: 'check', label: 'Stem-and-leaf（茎叶图）', on: true },
                  { type: 'check', label: 'Histogram（直方图）', on: true },
                  { type: 'check', label: 'Normality plots with tests（带检验的正态图）', on: true, hi: true },
                ],
              },
            ],
          },
          okHi: true,
        },
        note: '<b>最关键的一勾：</b>点 <b>Plots...</b>，勾选 <b>Normality plots with tests</b>！它不仅画正态 Q-Q 图，还会输出 <code>Tests of Normality</code> 正态性检验表。',
      },
      {
        label: '读懂正态性检验表',
        type: 'html',
        html: `<div class="spss-win">
          <div class="spss-title"><span class="dots"><i></i><i></i><i></i></span>Output · Tests of Normality（点击黄色格子看解读）</div>
          <div class="spss-vmain" id="explOutBox">
            <table class="spss-out"><caption>Tests of Normality（按工作类别拆分，示例）</caption>
              <tr><th>工作类别</th><th colspan="3">Kolmogorov-Smirnov<sup>a</sup></th><th colspan="3">Shapiro-Wilk</th></tr>
              <tr><th></th><th>Statistic</th><th>df</th><th>Sig.</th><th>Statistic</th><th>df</th><th>Sig.</th></tr>
              <tr><td class="l">职员 (Clerical)</td><td>.152</td><td>24</td><td>.160</td><td>.938</td><td data-exp="样本量 n ≤ 50（通常小样本）优先看右侧 <b>Shapiro-Wilk</b>；大样本（n &gt; 50 或上百）常看左侧 K-S 或直接结合直方图/Q-Q 图判断。">24</td><td class="key" data-exp="<b>Sig. = .148 &gt; 0.05</b>：不能拒绝“服从正态分布”的原假设，可视为近似正态。">.148</td></tr>
              <tr><td class="l">经理 (Manager)</td><td>.219</td><td>24</td><td>.004</td><td>.861</td><td>24</td><td class="key" data-exp="<b>Sig. = .003 &lt; 0.05</b>：显著偏离正态（高管薪资常明显右偏），可考虑对数变换或改用非参数检验。">.003</td></tr>
            </table>
            <div class="msg" id="explOutExp" style="margin-top:8px"></div>
          </div>
        </div>`,
        onRender(stage) {
          bindExplain($('#explOutBox', stage), $('#explOutExp', stage));
        },
        note: '<b>正态性检验口诀：</b>原假设 H₀ 是“数据服从正态分布”，所以 <b>Sig. &gt; 0.05 才是好消息（近似正态）</b>！中小样本看 <b>Shapiro-Wilk</b>，大样本同时看 Q-Q 图与偏度峰度。',
      },
    ],
  });
})();

/* ================= §3 Crosstabs walkthrough & live Chi2 ================= */
(() => {
  const vars = [
    { name: 'gender', zh: '性别 (1男/2女)', m: 'nominal' },
    { name: 'beer', zh: '啤酒偏好 (1淡/2普/3黑)', m: 'nominal' },
    { name: 'freq', zh: '频数', m: 'scale' },
  ];

  SpssUI.walkthrough($('#wCross'), {
    prog: 'L3S3',
    steps: [
      {
        label: '汇总数据先 Weight Cases',
        type: 'dialog',
        cfg: {
          title: 'Weight Cases（Data › Weight Cases...）',
          vars: vars.map(v => ({ ...v, dim: v.name === 'freq' })),
          slots: [
            { label: 'Frequency Variable', zh: '频数加权变量', single: true, vars: [{ name: 'freq', zh: '频数', m: 'scale', hi: true }], hi: true },
          ],
          arrowHi: 0,
          extraHtml: '<div class="spss-opt hi" style="margin-top:6px"><span class="mark">◉</span><span>Weight cases by（个案加权依据）→ 选入 freq</span></div>',
          okHi: true,
        },
        note: '<b>教材 13.2.3 必踩坑提醒：</b>如果录入的是 6 行汇总频数表（图 13.1），必须先 <code>Data › Weight Cases</code> 用 <code>freq</code> 加权！若录入的是 1989 行原始个案（每人一行），则跳过此步。',
      },
      {
        label: '打开 Crosstabs 菜单',
        type: 'menu',
        cfg: {
          topMenu: 'Analyze',
          path: 'Analyze › Descriptive Statistics › Crosstabs...',
          columns: [
            [{ en: 'Descriptive Statistics', zh: '描述统计', arrow: true, hi: true }],
            [
              { en: 'Frequencies...', zh: '频率' },
              { en: 'Descriptives...', zh: '描述' },
              { en: 'Explore...', zh: '探索' },
              { en: 'Crosstabs...', zh: '交叉表', hi: true },
            ],
          ],
        },
        note: '接着从 <code>Analyze › Descriptive Statistics › Crosstabs...</code> 打开交叉表对话框。',
      },
      {
        label: '选入 Row(s) 与 Column(s)',
        type: 'dialog',
        cfg: {
          title: 'Crosstabs',
          vars: vars.map(v => ({ ...v, dim: v.name !== 'freq' })),
          slots: [
            { label: 'Row(s)', zh: '行变量（通常放分组/自变量）', vars: [{ name: 'gender', zh: '性别', m: 'nominal', hi: true }], hi: true },
            { label: 'Column(s)', zh: '列变量（通常放结果/因变量）', vars: [{ name: 'beer', zh: '啤酒偏好', m: 'nominal', hi: true }], hi: true },
          ],
          arrowHi: true,
          sideBtns: [
            { label: 'Exact...' },
            { label: 'Statistics...' },
            { label: 'Cells...' },
            { label: 'Format...' },
          ],
        },
        note: '按教材图 13.4，将 <code>gender</code> 放进 <b>Row(s)</b>，<code>beer</code> 放进 <b>Column(s)</b>。习惯上把“分组变量”放行、“结果变量”放列。',
      },
      {
        label: '点 Statistics 勾 Chi-square',
        type: 'dialog',
        cfg: {
          title: 'Crosstabs',
          vars: vars.map(v => ({ ...v, dim: v.name !== 'freq' })),
          slots: [
            { label: 'Row(s)', zh: '行变量', vars: [{ name: 'gender', zh: '性别', m: 'nominal' }] },
            { label: 'Column(s)', zh: '列变量', vars: [{ name: 'beer', zh: '啤酒偏好', m: 'nominal' }] },
          ],
          sideBtns: [
            { label: 'Exact...' },
            { label: 'Statistics...', hi: true },
            { label: 'Cells...' },
            { label: 'Format...' },
          ],
          sub: {
            title: 'Crosstabs: Statistics',
            groups: [
              {
                title: '独立性检验',
                items: [
                  { type: 'check', label: 'Chi-square（卡方检验 · 必勾！）', on: true, hi: true },
                  { type: 'check', label: 'Correlations', on: false },
                ],
              },
              {
                title: 'Nominal 名义关联强度',
                items: [
                  { type: 'check', label: "Phi and Cramer's V（推荐加勾，看关联强弱）", on: true, hi: true },
                  { type: 'check', label: 'Contingency coefficient', on: false },
                ],
              },
            ],
          },
        },
        note: '<b>不勾 Chi-square 就不会输出卡方检验表！</b>顺手勾上 <code>Phi and Cramer\'s V</code> 还能报告关联强度效应量。',
      },
      {
        label: '点 Cells 勾期望与百分比并 OK',
        type: 'dialog',
        cfg: {
          title: 'Crosstabs',
          vars: vars.map(v => ({ ...v, dim: v.name !== 'freq' })),
          slots: [
            { label: 'Row(s)', zh: '行变量', vars: [{ name: 'gender', zh: '性别', m: 'nominal' }] },
            { label: 'Column(s)', zh: '列变量', vars: [{ name: 'beer', zh: '啤酒偏好', m: 'nominal' }] },
          ],
          sideBtns: [
            { label: 'Exact...' },
            { label: 'Statistics...' },
            { label: 'Cells...', hi: true },
            { label: 'Format...' },
          ],
          sub: {
            title: 'Crosstabs: Cell Display',
            groups: [
              {
                title: 'Counts 频数',
                items: [
                  { type: 'check', label: 'Observed（观测频数，默认）', on: true },
                  { type: 'check', label: 'Expected（期望频数 · 检查是否 < 5）', on: true, hi: true },
                ],
              },
              {
                title: 'Percentages 百分比',
                items: [
                  { type: 'check', label: 'Row（行百分比 · 对比男女各自偏好）', on: true, hi: true },
                  { type: 'check', label: 'Column（列百分比）', on: false },
                  { type: 'check', label: 'Total（总百分比）', on: false },
                ],
              },
            ],
          },
          okHi: true,
        },
        note: '点 <b>Cells...</b> 勾选 <b>Expected</b>（看每个格子的理论频数）和 <b>Row</b>（行百分比，方便写“男性中 53.0% 偏爱黑啤，女性仅 33.0%”）。点 Continue → <b>OK</b>。',
      },
    ],
  });

  // Live Chi-square output table using St.chi2Test
  const CASES = {
    ex: {
      title: '教材例 13.1（表 13.4 & 13.5）',
      rows: ['男性', '女性'],
      cols: ['淡啤酒', '普通啤酒', '黑啤酒'],
      tab: [[352, 284, 717], [293, 133, 210]],
    },
    null: {
      title: '偏好无差异（不显著）',
      rows: ['男性', '女性'],
      cols: ['淡啤酒', '普通啤酒', '黑啤酒'],
      tab: [[134, 88, 178], [66, 42, 92]],
    },
    small: {
      title: '小样本期望 < 5 警告',
      rows: ['男性', '女性'],
      cols: ['淡啤酒', '普通啤酒', '黑啤酒'],
      tab: [[7, 4, 3], [2, 3, 9]],
    },
  };

  function renderChi(key) {
    const c = CASES[key];
    const r = St.chi2Test(c.tab);
    const totalCells = c.rows.length * c.cols.length;
    const lowPct = (r.lowExpected / totalCells) * 100;
    const crossRows = c.tab.map((row, i) => `
      <tr>
        <td class="l"><b>${c.rows[i]}</b>（Count / Expected / Row%）</td>
        ${row.map((v, j) => `<td>${v} <span class="muted">(${fmt(r.expected[i][j], 1)} / ${fmt((v / r.rowSums[i]) * 100, 1)}%)</span></td>`).join('')}
        <td><b>${r.rowSums[i]}</b> <span class="muted">(100%)</span></td>
      </tr>`).join('');

    $('#chiOut').innerHTML = `
      <table class="spss-out"><caption>性别 * 啤酒偏好 Crosstabulation（${c.title}）</caption>
        <tr><th></th>${c.cols.map(x => `<th>${x}</th>`).join('')}<th>Total</th></tr>
        ${crossRows}
        <tr><td class="l"><b>Total</b></td>${r.colSums.map(v => `<td><b>${v}</b></td>`).join('')}<td><b>${r.N}</b></td></tr>
      </table>
      <table class="spss-out" style="margin-top:8px"><caption>Chi-Square Tests</caption>
        <tr><th></th><th>Value</th><th>df</th><th>Asymp. Sig. (2-sided)</th></tr>
        <tr>
          <td class="l">Pearson Chi-Square</td>
          <td data-exp="皮尔逊卡方统计量 χ² = Σ(O−E)²/E = <b>${fmt(r.chi2, 3)}</b>。值越大，观测频数偏离“独立假设”越远。">${fmt(r.chi2, 3)}<sup>a</sup></td>
          <td data-exp="自由度 df = (行数 − 1)(列数 − 1) = (${c.rows.length} − 1)(${c.cols.length} − 1) = <b>${r.df}</b>。">${r.df}</td>
          <td class="key" data-exp="<b>最关键的 p 值！</b>当前 Asymp. Sig. = <b>${fmtP(r.p)}</b>。${r.p < 0.05 ? '&lt; 0.05 → 拒绝独立性原假设，两个分类变量存在显著关联。' : '≥ 0.05 → 不能拒绝原假设，尚无证据表明两变量有关联。'}">${fmtP(r.p)}</td>
        </tr>
        <tr>
          <td class="l">N of Valid Cases</td><td>${r.N}</td><td></td>
          <td data-exp="Cramer's V = <b>${fmt(r.cramerV, 3)}</b>（衡量关联强度，0 为无关，0.1 弱、0.3 中、0.5 强）。">Cramer's V = ${fmt(r.cramerV, 3)}</td>
        </tr>
      </table>
      <p class="muted" style="font-size:12.5px;margin:4px 0 0">a. <span data-exp="<b>卡方前提检查（必看底注！）：</b>如果超过 20% 的格子期望频数 &lt; 5，或最小期望频数 &lt; 1，皮尔逊卡方近似不准，应改用 <b>Fisher 精确检验（Exact）</b>。">${r.lowExpected} cells (${fmt(lowPct, 1)}%) have expected count less than 5. The minimum expected count is ${fmt(r.minExpected, 2)}.</span></p>`;
    bindExplain($('#chiOut'), $('#chiExp'));
    const v = $('#chiVerdict');
    if (lowPct > 20) {
      v.className = 'msg warn';
      v.innerHTML = `⚠️ <b>注意底注警告：</b>有 ${r.lowExpected}/${totalCells}（${fmt(lowPct, 1)}% &gt; 20%）个格子期望频数 &lt; 5（最小仅 ${fmt(r.minExpected, 2)}），皮尔逊卡方近似不可靠，应在 Crosstabs 中点 <b>Exact...</b> 看 Fisher 精确检验 p 值！`;
    } else if (r.p < 0.05) {
      v.className = 'msg ok';
      v.innerHTML = `✓ 前提满足（最小期望频数 = ${fmt(r.minExpected, 2)} ≥ 5），χ²(${r.df}) = ${fmt(r.chi2, 3)}，p = ${fmtP(r.p)} &lt; 0.05 → <b>性别与啤酒偏好显著相关</b>（Cramer's V = ${fmt(r.cramerV, 3)}）。`;
    } else {
      v.className = 'msg info';
      v.innerHTML = `前提满足（最小期望频数 = ${fmt(r.minExpected, 2)} ≥ 5），χ²(${r.df}) = ${fmt(r.chi2, 3)}，p = ${fmtP(r.p)} ≥ 0.05 → <b>差异不显著</b>，可视为性别与啤酒偏好相互独立。`;
    }
  }

  [['#chiEx', 'ex'], ['#chiNull', 'null'], ['#chiSmall', 'small']].forEach(([sel, key]) => {
    $(sel).addEventListener('click', e => {
      ['#chiEx', '#chiNull', '#chiSmall'].forEach(s => $(s).classList.remove('sel'));
      e.currentTarget.classList.add('sel');
      $('#chiExp').className = 'msg'; $('#chiExp').innerHTML = '';
      renderChi(key);
    });
  });
  renderChi('ex');
})();

/* ================= §4 Graphs Legacy Dialogs walkthrough ================= */
(() => {
  SpssUI.walkthrough($('#wGraph'), {
    prog: 'L3S4',
    steps: [
      {
        label: '打开 Legacy Dialogs',
        type: 'menu',
        cfg: {
          topMenu: 'Graphs',
          path: 'Graphs › Legacy Dialogs › Bar / Boxplot / Scatter/Dot / Histogram',
          columns: [
            [
              { en: 'Chart Builder...', zh: '图表构建器' },
              { en: 'Graphboard Template Chooser...', zh: '图形板模板' },
              { en: 'Legacy Dialogs', zh: '旧对话框', arrow: true, hi: true, sep: true },
            ],
            [
              { en: 'Bar...', zh: '条形图', hi: true },
              { en: 'Line...', zh: '折线图' },
              { en: 'Pie...', zh: '饼图' },
              { en: 'Boxplot...', zh: '箱图', hi: true, sep: true },
              { en: 'Scatter/Dot...', zh: '散点/点图', hi: true },
              { en: 'Histogram...', zh: '直方图', hi: true },
            ],
          ],
        },
        note: '教材 1.3.2 的四大统计图全在 <code>Graphs › Legacy Dialogs</code> 下，点击即可弹出对应的经典对话框。',
      },
      {
        label: '箱线图 Boxplot（例 1.3）',
        type: 'dialog',
        cfg: {
          title: 'Define Simple Boxplot: Summaries of Separate Variables',
          vars: [
            { name: 'id', zh: '学号', m: 'nominal' },
            { name: 'computer', zh: '计算机', m: 'scale', dim: true },
            { name: 'english', zh: '大学英语', m: 'scale', dim: true },
            { name: 'math', zh: '数学', m: 'scale', dim: true },
            { name: 'stat', zh: '统计学', m: 'scale', dim: true },
          ],
          slots: [
            {
              label: 'Boxes Represent',
              zh: '箱体表示（多门课程并排对比）',
              vars: [
                { name: 'computer', zh: '计算机', m: 'scale', hi: true },
                { name: 'english', zh: '大学英语', m: 'scale', hi: true },
                { name: 'math', zh: '数学', m: 'scale', hi: true },
                { name: 'stat', zh: '统计学', m: 'scale', hi: true },
              ],
              hi: true,
            },
            { label: 'Label Cases by', zh: '标注异常值编号', single: true, vars: [{ name: 'id', zh: '学号', m: 'nominal' }] },
          ],
          arrowHi: 0,
          sub: {
            title: '前置选择：Boxplot 引导窗',
            groups: [
              {
                title: '图表样式',
                items: [
                  { type: 'radio', label: 'Simple（简单箱线图）', on: true, hi: true },
                  { type: 'radio', label: 'Clustered（复式箱线图）', on: false },
                ],
              },
              {
                title: 'Data in Chart Are',
                items: [
                  { type: 'radio', label: 'Summaries for groups of cases（按分类变量分组）', on: false },
                  { type: 'radio', label: 'Summaries of separate variables（多变量并排，例 1.3）', on: true, hi: true },
                ],
              },
            ],
          },
        },
        note: '<b>箱线图两大模式：</b>比较“不同课程成绩”多个独立列 → 选 <code>Summaries of separate variables</code>（教材例 1.3）；比较“男女工资”按分类变量分组 → 选 <code>Summaries for groups of cases</code>。',
      },
      {
        label: '散点图 Scatter/Dot（例 1.2）',
        type: 'dialog',
        cfg: {
          title: 'Simple Scatterplot / Matrix Scatterplot',
          vars: [
            { name: 'educ', zh: '受教育年限', m: 'scale', dim: true },
            { name: 'salary', zh: '工资水平', m: 'scale', dim: true },
            { name: 'salbegin', zh: '初始工资', m: 'scale' },
            { name: 'jobtime', zh: '工作时间', m: 'scale' },
          ],
          slots: [
            { label: 'Y Axis', zh: '纵轴（结果变量）', single: true, vars: [{ name: 'salary', zh: '工资水平', m: 'scale', hi: true }], hi: true },
            { label: 'X Axis', zh: '横轴（解释变量）', single: true, vars: [{ name: 'educ', zh: '受教育年限', m: 'scale', hi: true }], hi: true },
            { label: 'Set Markers by', zh: '按分类变量分色（可选）', single: true, vars: [] },
          ],
          arrowHi: true,
          sub: {
            title: '前置选择：Scatter/Dot 引导窗',
            groups: [
              {
                title: '散点图类型',
                items: [
                  { type: 'radio', label: 'Simple Scatter（简单二维散点图 · 图 1.1）', on: true, hi: true },
                  { type: 'radio', label: 'Matrix Scatter（矩阵散点图 · 3+ 变量两两看，图 1.3）', on: false, hi: true },
                  { type: 'radio', label: '3-D Scatter（三维散点图 · 图 1.2）', on: false },
                ],
              },
            ],
          },
        },
        note: '两个连续变量选 <b>Simple Scatter</b>（X 放自变量、Y 放因变量）；3 个以上连续变量两两看关系，选 <b>Matrix Scatter</b> 把所有变量一起放进 <code>Matrix Variables</code>。',
      },
      {
        label: '直方图与复式条形图并 OK',
        type: 'dialog',
        cfg: {
          title: 'Histogram / Clustered Bar（例 1.2 图 1.5）',
          vars: [
            { name: 'salary', zh: '工资水平', m: 'scale', dim: true },
            { name: 'educ', zh: '受教育年限', m: 'scale', dim: true },
            { name: 'jobcat', zh: '工作类别', m: 'ordinal', dim: true },
          ],
          slots: [
            { label: 'Histogram › Variable', zh: '单连续变量直方图', single: true, vars: [{ name: 'salary', zh: '工资水平', m: 'scale', hi: true }], hi: true },
            { label: 'Clustered Bar › Category Axis', zh: '复式条形图横轴', single: true, vars: [{ name: 'educ', zh: '受教育年限', m: 'scale' }] },
            { label: 'Define Clusters by', zh: '分簇颜色（图 1.5）', single: true, vars: [{ name: 'jobcat', zh: '工作类别', m: 'ordinal' }] },
          ],
          extraHtml: '<div class="spss-opt hi" style="margin-top:6px"><span class="mark">☑</span><span>Histogram 中勾选 Display normal curve（叠加正态曲线，一眼看偏态）</span></div>',
          okHi: true,
        },
        note: '画单变量分布选 <code>Histogram...</code> 并勾选 <b>Display normal curve</b>；画分类汇总均值对比（如教材图 1.5 按学历和工作类别看平均工资）选 <code>Bar › Clustered › Other summary function</code>。',
      },
    ],
  });
})();

/* ================= Exercises L3E1 - L3E5 ================= */
(() => {
  // L3E1: Sort 4 descriptive menus
  Quiz.sort($('#e1Box'), {
    prog: 'L3E1',
    zones: [
      { id: 'freq', label: 'Frequencies 频率', cls: 'a' },
      { id: 'desc', label: 'Descriptives 描述', cls: 'b' },
      { id: 'expl', label: 'Explore 探索', cls: 'c' },
      { id: 'cros', label: 'Crosstabs 交叉表', cls: 'd' },
    ],
    items: [
      { text: '统计“学历”各类别的人数与有效百分比', zone: 'freq' },
      { text: '求“工资”的中位数、众数和四分位数', zone: 'freq' },
      { text: '一键把 6 个财务指标生成 Z 标准化新列', zone: 'desc' },
      { text: '在一张紧凑表里看 10 个连续变量的均值、标准差、偏度', zone: 'desc' },
      { text: '同时输出各组箱线图与 Shapiro-Wilk 正态性检验', zone: 'expl' },
      { text: '按性别拆分检查工资的 Q-Q 图和极端值清单', zone: 'expl' },
      { text: '检验“性别”与“啤酒偏好”是否相互独立', zone: 'cros' },
      { text: '输出两个分类变量的观测频数、期望频数与行百分比', zone: 'cros' },
    ],
  });

  // L3E2: Crosstabs TF
  Quiz.tf($('#e2Box'), [
    {
      s: '如果录入的是“汇总频数表”（每行一个组合 + 一列频数 freq），直接跑 Crosstabs 而不先做 Data → Weight Cases，卡方结果是错误的。',
      a: true,
      why: '对！不加权时 SPSS 会把每一行当成 N = 1 个样本，总样本量变成行数（如 6）而不是 1989。',
    },
    {
      s: '在 Crosstabs 主框选好 Row(s) 和 Column(s) 直接点 OK，SPSS 会默认输出 Chi-Square Tests 卡方检验表。',
      a: false,
      why: '错！默认只出交叉频数表；必须点右侧 <b>Statistics...</b> 勾选 <code>Chi-square</code> 才会出卡方检验表。',
    },
    {
      s: '要显示每个格子的理论期望频数（Expected）以及行/列百分比，应该点击 Crosstabs 右侧的 <b>Cells...</b> 按钮勾选。',
      a: true,
      why: '对！<code>Observed / Expected</code> 和 <code>Row / Column / Total Percentages</code> 都在 <code>Cells...</code> 子对话框里。',
    },
    {
      s: '把 Crosstabs 中的 Row(s) 和 Column(s) 两个变量互换位置，Pearson 卡方值和 p 值都会改变。',
      a: false,
      why: '错！行列互换只改变表格朝向和行/列百分比的基准，Pearson χ²、df 和 p 值完全不变。',
    },
  ], 'L3E2');

  // L3E3: Explore path MCQ
  Quiz.mcq($('#e3Box'), {
    prog: 'L3E3',
    options: [
      'Analyze › Descriptive Statistics › Descriptives › Options 勾 Normality',
      'Analyze › Descriptive Statistics › Explore › Dependent 放工资、Factor 放部门 › Plots 勾 Normality plots with tests',
      'Analyze › Descriptive Statistics › Frequencies › Charts 勾 Boxplot 与 Shapiro-Wilk',
      'Graphs › Legacy Dialogs › Boxplot › 勾 Normality test',
    ],
    answer: 1,
    explain: '正态性检验（Shapiro-Wilk / K-S）和分组箱线图都在 <b>Explore</b> 的 <code>Plots... › Normality plots with tests</code> 中一次输出。',
  });

  // L3E4: Graphs sort
  Quiz.sort($('#e4Box'), {
    prog: 'L3E4',
    zones: [
      { id: 'bar', label: 'Bar 条形图', cls: 'a' },
      { id: 'hist', label: 'Histogram 直方图', cls: 'b' },
      { id: 'box', label: 'Boxplot 箱线图', cls: 'c' },
      { id: 'scat', label: 'Scatter/Dot 散点图', cls: 'd' },
    ],
    items: [
      { text: '展示不同工作类别的员工人数或平均工资高低', zone: 'bar' },
      { text: '按学历和工作类别画复式条形图对比均值', zone: 'bar' },
      { text: '查看 474 名员工工资的分布形状并叠加正态曲线', zone: 'hist' },
      { text: '检查单个连续变量是否右偏或双峰', zone: 'hist' },
      { text: '直观识别 7 门课程成绩的中位数、离散度与异常值（○/*）', zone: 'box' },
      { text: '把 3 个部门的薪资分布用箱须图并排对比', zone: 'box' },
      { text: '观察受教育年限与工资水平是否呈线性正相关', zone: 'scat' },
      { text: '用矩阵图一次查看 4 个连续变量两两之间的关系', zone: 'scat' },
    ],
  });

  // L3E5: Random Chi2 output reading
  let seed = 310;
  function genE5() {
    seed += 17;
    const rng = RNG(seed);
    const strong = rng.next() > 0.45;
    const base = strong ? [[48, 22, 15], [18, 32, 42]] : [[32, 28, 30], [29, 26, 33]];
    const tab = base.map(r => r.map(v => Math.max(8, v + rng.int(-5, 5))));
    const res = St.chi2Test(tab);
    const sig = res.p < 0.05;

    $('#e5Table').innerHTML = `
      <table class="spss-out"><caption>门店类型 * 购买渠道 Crosstabulation</caption>
        <tr><th></th><th>线上</th><th>线下</th><th>混合</th><th>Total</th></tr>
        <tr><td class="l">一线城市</td><td>${tab[0][0]}</td><td>${tab[0][1]}</td><td>${tab[0][2]}</td><td>${res.rowSums[0]}</td></tr>
        <tr><td class="l">二三线城市</td><td>${tab[1][0]}</td><td>${tab[1][1]}</td><td>${tab[1][2]}</td><td>${res.rowSums[1]}</td></tr>
        <tr><td class="l">Total</td><td>${res.colSums[0]}</td><td>${res.colSums[1]}</td><td>${res.colSums[2]}</td><td>${res.N}</td></tr>
      </table>
      <table class="spss-out" style="margin-top:8px"><caption>Chi-Square Tests</caption>
        <tr><th></th><th>Value</th><th>df</th><th>Asymp. Sig. (2-sided)</th></tr>
        <tr><td class="l">Pearson Chi-Square</td><td>${fmt(res.chi2, 3)}<sup>a</sup></td><td>${res.df}</td><td><b>${fmtP(res.p)}</b></td></tr>
        <tr><td class="l">N of Valid Cases</td><td>${res.N}</td><td></td><td></td></tr>
      </table>
      <p class="muted" style="font-size:12.5px;margin:4px 0 0">a. ${res.lowExpected} cells (.0%) have expected count less than 5. The minimum expected count is ${fmt(res.minExpected, 2)}.</p>`;

    $('#e5Q').innerHTML = '';
    Quiz.mcqList($('#e5Q'), [
      {
        q: '该 2 × 3 交叉表的自由度与卡方检验前提是否正确？',
        options: [
          `df = 2，最小期望频数 ${fmt(res.minExpected, 2)} ≥ 5，满足皮尔逊卡方前提`,
          `df = 6，需要改用 Fisher 精确检验`,
          `df = 1，不满足前提`,
        ],
        answer: 0,
        explain: `df = (2−1)(3−1) = 2，且 0% 格子期望频数 &lt; 5，直接读 Pearson Chi-Square 即可。`,
      },
      {
        q: `在 α = 0.05 水平下，Asymp. Sig. = ${fmtP(res.p)}，应得出什么结论？`,
        options: [
          '拒绝 H₀：城市级别与购买渠道存在显著关联（不独立）',
          '不能拒绝 H₀：尚无证据表明城市级别与购买渠道有关联（相互独立）',
        ],
        answer: sig ? 0 : 1,
        explain: sig
          ? `p = ${fmtP(res.p)} &lt; 0.05，拒绝独立性原假设。`
          : `p = ${fmtP(res.p)} ≥ 0.05，不能拒绝独立性原假设。`,
      },
    ], 'L3E5');
  }
  $('#e5New').addEventListener('click', genE5);
  genE5();
})();
