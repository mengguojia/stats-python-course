// lesson6.js — SPSS Practical Lesson 6: Discriminant Analysis & Binary Logistic Regression (Ch 8 & 13.4).
// Requires common/core.js, common/stats.js, and spss/assets/spss-ui.js.

/* ==================== §1 Discriminant Main Dialog ==================== */
(() => {
  const discVars = [
    { name: 'region', zh: '地区', m: 'nominal' },
    { name: 'x1', zh: '工业增加值率', m: 'scale' },
    { name: 'x2', zh: '总资产贡献率', m: 'scale' },
    { name: 'x3', zh: '资产负债率', m: 'scale' },
    { name: 'x4', zh: '流动资产周转', m: 'scale' },
    { name: 'x5', zh: '成本费用利润率', m: 'scale' },
    { name: 'x6', zh: '劳动生产率', m: 'scale' },
    { name: 'x7', zh: '产品销售率', m: 'scale' },
    { name: 'group', zh: '已知类别(1/2)', m: 'nominal' },
  ];

  SpssUI.walkthrough($('#wDiscMain'), {
    prog: 'L6S1',
    steps: [
      {
        label: 'Data View 待判留空',
        type: 'html',
        html: `<div class="spss-win">
          <div class="spss-title"><span class="dots"><i></i><i></i><i></i></span>SPSS Data Editor · Data View（例 8.1 节选）<span class="sub">13 个训练样本 + 3 个待判样本</span></div>
          <div style="overflow-x:auto">
            <table class="spss-grid">
              <thead><tr><th></th><th>region</th><th>x1</th><th>x2</th><th>…</th><th>x7</th><th class="hi">group</th></tr></thead>
              <tbody>
                <tr><td class="rn">1</td><td>北京</td><td class="num">27.90</td><td class="num">5.22</td><td class="num">…</td><td class="num">98.10</td><td class="num">1</td></tr>
                <tr><td class="rn">2</td><td>天津</td><td class="num">27.28</td><td class="num">8.12</td><td class="num">…</td><td class="num">99.35</td><td class="num">2</td></tr>
                <tr><td class="rn">13</td><td>江西</td><td class="num">28.51</td><td class="num">6.40</td><td class="num">…</td><td class="num">98.11</td><td class="num">1</td></tr>
                <tr class="newrow"><td class="rn">14</td><td><b>山东（待判）</b></td><td class="num">32.60</td><td class="num">11.70</td><td class="num">…</td><td class="num">98.32</td><td class="num hi">.</td></tr>
                <tr class="newrow"><td class="rn">15</td><td><b>河南（待判）</b></td><td class="num">30.77</td><td class="num">7.39</td><td class="num">…</td><td class="num">98.31</td><td class="num hi">.</td></tr>
                <tr class="newrow"><td class="rn">16</td><td><b>湖北（待判）</b></td><td class="num">33.75</td><td class="num">7.46</td><td class="num">…</td><td class="num">101.23</td><td class="num hi">.</td></tr>
              </tbody>
            </table>
          </div>
          <div class="spss-sheet-tabs"><button class="on">Data View</button><button>Variable View</button></div>
        </div>`,
        note: '先检查数据视图：前 13 行 <code>group</code> 填已知类别 <code>1</code> 或 <code>2</code>；第 14–16 行待判省（山东、河南、湖北）的 <code>group</code> 列<b>保持空白（系统缺失值 <code>.</code>）</b>，这样它们不参与建模，但会自动得到预测归类！',
      },
      {
        label: '打开判别分析菜单',
        type: 'menu',
        cfg: {
          topMenu: 'Analyze',
          path: 'Analyze › Classify › Discriminant...',
          columns: [
            [
              { en: 'Correlate', zh: '相关', arrow: true },
              { en: 'Regression', zh: '回归', arrow: true },
              { en: 'Classify', zh: '分类', arrow: true, hi: true },
              { en: 'Dimension Reduction', zh: '降维', arrow: true },
            ],
            [
              { en: 'TwoStep Cluster...', zh: '二阶聚类' },
              { en: 'K-Means Cluster...', zh: 'K 均值聚类' },
              { en: 'Hierarchical Cluster...', zh: '系统聚类' },
              { en: 'Discriminant...', zh: '判别', hi: true, sep: true },
            ],
          ],
        },
        note: '依次点击 <b>Analyze 分析 › Classify 分类 › Discriminant 判别</b>（注意判别分析在 <code>Classify</code> 下，不在 <code>Regression</code> 下）。',
      },
      {
        label: '设分组变量与 Define Range',
        type: 'dialog',
        cfg: {
          title: 'Discriminant Analysis（判别分析）',
          vars: discVars.map(v => v.name === 'group' ? { ...v, dim: true } : v),
          slots: [
            { label: 'Grouping Variable:', zh: '分组变量（离散整数）', single: true, text: 'group(1 2)', hi: true },
            { label: 'Independents:', zh: '判别自变量', vars: [] },
          ],
          extraHtml: `<div class="spss-opt hi" style="margin-top:2px"><span class="mark">▸</span><span>点击 <b>Define Range...</b> 后，<code>group(? ?)</code> 变为 <code>group(1 2)</code></span></div>`,
          arrowHi: 0,
          sideBtns: [{ label: 'Statistics...' }, { label: 'Method...' }, { label: 'Classify...' }, { label: 'Save...' }],
          sub: {
            title: 'Discriminant Analysis: Define Range（定义分组范围）',
            groups: [
              {
                title: '指定已知类别的整数编码范围',
                items: [
                  { type: 'input', label: 'Minimum（最小值）', value: '1', hi: true },
                  { type: 'input', label: 'Maximum（最大值）', value: '2', hi: true },
                ],
              },
            ],
          },
        },
        note: '把 <code>group</code> 移入 <b>Grouping Variable</b> 后会显示 <code>group(? ?)</code>，必须点下方 <b>Define Range...</b> 填入 <b>Minimum = 1</b>、<b>Maximum = 2</b> 并点 Continue，否则 OK 按钮不可用。',
      },
      {
        label: '放自变量与选择进入方式',
        type: 'dialog',
        cfg: {
          title: 'Discriminant Analysis（判别分析）',
          vars: [{ name: 'region', zh: '地区', m: 'nominal' }],
          slots: [
            { label: 'Grouping Variable:', zh: '分组变量', single: true, text: 'group(1 2)' },
            {
              label: 'Independents:',
              zh: '判别特征自变量（x1–x7）',
              vars: [
                { name: 'x1', zh: '工业增加值率', m: 'scale', hi: true },
                { name: 'x2', zh: '总资产贡献率', m: 'scale', hi: true },
                { name: 'x3..x7', zh: '其余 5 项经济指标', m: 'scale', hi: true },
              ],
              hi: true,
            },
          ],
          extraHtml: `<div class="spss-grp" style="margin-top:6px">
            <div class="spss-opt hi"><span class="mark">◉</span><span>Enter independents together（全部自变量一起进入，默认）</span></div>
            <div class="spss-opt"><span class="mark">○</span><span>Use stepwise method（使用逐步判别法）</span></div>
          </div>`,
          arrowHi: 1,
          sideBtns: [{ label: 'Statistics...' }, { label: 'Classify...' }, { label: 'Save...' }],
          okHi: true,
        },
        note: '把 <code>x1</code>–<code>x7</code> 全部移入 <b>Independents</b>，保持默认 <b>Enter independents together</b>（若指标过多需要筛选则选 <code>Use stepwise method</code>）。先别急着点 OK，接着去 §2 配好三个子对话框！',
      },
    ],
  });
})();

/* ==================== §2 Discriminant Sub-dialogs & Example 8.1 Output ==================== */
(() => {
  const baseSlots = [
    { label: 'Grouping Variable:', zh: '分组变量', single: true, text: 'group(1 2)' },
    { label: 'Independents:', zh: '自变量', vars: [{ name: 'x1..x7', zh: '7 项经济效益指标', m: 'scale' }] },
  ];

  SpssUI.walkthrough($('#wDiscSub'), {
    prog: 'L6S2',
    steps: [
      {
        label: 'Statistics 勾系数与检验',
        type: 'dialog',
        cfg: {
          title: 'Discriminant Analysis（判别分析）',
          vars: [{ name: 'region', zh: '地区', m: 'nominal' }],
          slots: baseSlots,
          sideBtns: [{ label: 'Statistics...', hi: true }, { label: 'Classify...' }, { label: 'Save...' }],
          sub: {
            title: 'Discriminant Analysis: Statistics（统计量与判别函数系数）',
            groups: [
              {
                title: 'Descriptives（描述与前提检验）',
                items: [
                  { type: 'check', label: 'Means（各组均值与标准差）', on: true, hi: true },
                  { type: 'check', label: 'Univariate ANOVAs（单变量方差分析）', on: true, hi: true },
                  { type: 'check', label: 'Box\'s M（协方差阵齐性检验）', on: true, hi: true },
                ],
              },
              {
                title: 'Function Coefficients（函数系数）',
                items: [
                  { type: 'check', label: 'Fisher\'s（贝叶斯线性分类函数系数）', on: true, hi: true },
                  { type: 'check', label: 'Unstandardized（未标准化典则判别系数）', on: true, hi: true },
                ],
              },
            ],
          },
        },
        note: '点 <b>Statistics...</b>：勾 <b>Means</b>、<b>Univariate ANOVAs</b>、<b>Box\'s M</b> 检查前提与单变量差异；在 Function Coefficients 中勾 <b>Fisher\'s</b>（即教材表 8.3 的贝叶斯分类函数，每类一个方程，谁值大归谁）和 <b>Unstandardized</b>（表 8.2 典则判别函数）。',
      },
      {
        label: 'Classify 勾留一验证',
        type: 'dialog',
        cfg: {
          title: 'Discriminant Analysis（判别分析）',
          vars: [{ name: 'region', zh: '地区', m: 'nominal' }],
          slots: baseSlots,
          sideBtns: [{ label: 'Statistics...' }, { label: 'Classify...', hi: true }, { label: 'Save...' }],
          sub: {
            title: 'Discriminant Analysis: Classification（分类与交叉验证）',
            groups: [
              {
                title: 'Prior Probabilities（先验概率）',
                items: [
                  { type: 'radio', label: 'All groups equal（所有组相等，默认）', on: true },
                  { type: 'radio', label: 'Compute from group sizes（按样本比例）', on: false },
                ],
              },
              {
                title: 'Display（输出显示）',
                items: [
                  { type: 'check', label: 'Casewise results（逐个样本判别结果）', on: true },
                  { type: 'check', label: 'Summary table（分类汇总表 · Original）', on: true, hi: true },
                  { type: 'check', label: 'Leave-one-out classification（留一交叉验证）', on: true, hi: true },
                ],
              },
            ],
          },
        },
        note: '点 <b>Classify...</b>：务必同时勾上 <b>Summary table</b>（自身回代正确率）和 <b>Leave-one-out classification</b>（逐个留一交叉验证正确率），再勾 <b>Casewise results</b> 可看到每个省的后验概率与马氏距离。',
      },
      {
        label: 'Save 保存新样本归类',
        type: 'dialog',
        cfg: {
          title: 'Discriminant Analysis（判别分析）',
          vars: [{ name: 'region', zh: '地区', m: 'nominal' }],
          slots: baseSlots,
          sideBtns: [{ label: 'Statistics...' }, { label: 'Classify...' }, { label: 'Save...', hi: true }],
          sub: {
            title: 'Discriminant Analysis: Save（保存新变量到 Data View）',
            groups: [
              {
                title: '勾选后在数据视图末尾自动新增列',
                items: [
                  { type: 'check', label: 'Predicted group membership（预测所属组 → Dis_1）', on: true, hi: true },
                  { type: 'check', label: 'Discriminant scores（判别得分 → Dis1_1）', on: true },
                  { type: 'check', label: 'Probabilities of group membership（后验概率 → Dis1_2, Dis2_2）', on: true },
                ],
              },
            ],
          },
          okHi: true,
        },
        note: '点 <b>Save...</b> 勾上 <b>Predicted group membership</b>，运行后 SPSS 会在数据视图右侧新增 <code>Dis_1</code> 列，直接把待判省（山东、河南、湖北）的归类结果写进表格！点击 <b>OK</b> 运行。',
      },
      {
        label: '读例 8.1 输出表',
        type: 'html',
        html: `<div class="spss-win">
          <div class="spss-title"><span class="dots"><i></i><i></i><i></i></span>Output Viewer · 例 8.1 核心输出（表 8.3 &amp; 表 8.5）<span class="sub">点击黄色高亮格看解读</span></div>
          <div class="spss-viewer">
            <div class="spss-vtree"><div>Canonical Coefficients</div><div class="on">Classification Functions</div><div class="on">Classification Results</div></div>
            <div class="spss-vmain">
              <table class="spss-out">
                <caption>① Classification Function Coefficients（表 8.3 · Fisher's 线性判别函数）</caption>
                <thead><tr><th class="l">变量</th><th>group = 1</th><th>group = 2</th></tr></thead>
                <tbody>
                  <tr><td class="l">x1 (工业增加值率)</td><td>−3.920</td><td>−4.684</td></tr>
                  <tr><td class="l">x2 (总资产贡献率)</td><td>92.565</td><td>93.285</td></tr>
                  <tr><td class="l">x3 (资产负债率)</td><td>7.815</td><td>7.895</td></tr>
                  <tr><td class="l">x4 (流动资产周转)</td><td>58.119</td><td>55.420</td></tr>
                  <tr><td class="l">x5 (成本费用利润率)</td><td>−163.500</td><td>−159.775</td></tr>
                  <tr><td class="l">x7 (产品销售率)</td><td>507.238</td><td>504.755</td></tr>
                  <tr><td class="l">(Constant)</td><td data-exp="<b>每类各有一个线性方程（F₁ 与 F₂）</b><br>把新样本山东的 x1–x7 分别代入两列算得 F₁ = 23126.21，F₂ = 23136.71；因为 F₂ &gt; F₁，所以判入第 2 组！">−25180</td><td>−24940</td></tr>
                </tbody>
              </table>
              <table class="spss-out" style="margin-top:10px">
                <caption>② Classification Results（表 8.5 · 自身回代 vs 留一交叉验证）</caption>
                <thead><tr><th class="l">验证方式</th><th class="l">Actual group</th><th>Predicted 1</th><th>Predicted 2</th><th>Total</th></tr></thead>
                <tbody>
                  <tr><td class="l" rowspan="3"><b>Original</b>（自身回代）</td><td class="l">1</td><td>6 (100%)</td><td>0 (0%)</td><td>6</td></tr>
                  <tr><td class="l">2</td><td>0 (0%)</td><td>7 (100%)</td><td>7</td></tr>
                  <tr><td class="l"><b>Ungrouped cases</b></td><td>0 (0%)</td><td data-exp="<b>待判新样本自动归类：3 个全入第 2 组！</b><br>山东、河南、湖北在 Data View 中 group 留空，SPSS 自动归入 Ungrouped cases 并全部判为第 2 组。">3 (100%)</td><td>3</td></tr>
                  <tr><td class="l" rowspan="2"><b>Cross-validated</b>（留一法）</td><td class="l">1</td><td data-exp="<b>第 1 组留一正确率仅 50.0%（3/6）</b><br>Original 回代 100% 存在过拟合假象！留一验证总正确率 = (3 + 6) / (6 + 7) = <b>69.2%</b>。">3 (50.0%)</td><td>3 (50.0%)</td><td>6</td></tr>
                  <tr><td class="l">2</td><td>1 (14.3%)</td><td>6 (85.7%)</td><td>7</td></tr>
                </tbody>
              </table>
              <div class="msg info" id="discExp" style="margin-top:8px">点击带底色的格子，重点看 <b>Ungrouped cases</b> 归类和 <b>Original 100% vs Cross-validated 69.2%</b> 的反差。</div>
            </div>
          </div>
        </div>`,
        onRender(stage) { bindExplain(stage, $('#discExp', stage)); },
        note: '表 8.5 下方附注明确给出：<code>100.0% of original grouped cases</code> vs <code>69.2% of cross-validated grouped cases</code>；同时 3 个待判省全部判入第 2 组。',
      },
    ],
  });
})();

/* ==================== §3 Binary Logistic Main Dialog ==================== */
(() => {
  const logVars = [
    { name: 'id', zh: '序号', m: 'scale' },
    { name: 'x1', zh: '年龄', m: 'scale' },
    { name: 'x2', zh: '月收入', m: 'scale' },
    { name: 'x3', zh: '性别 (0=女,1=男)', m: 'nominal' },
    { name: 'y', zh: '出行方式 (0=骑车,1=公交)', m: 'nominal' },
  ];

  SpssUI.walkthrough($('#wLogMain'), {
    prog: 'L6S3',
    steps: [
      {
        label: '打开二元 Logistic',
        type: 'menu',
        cfg: {
          topMenu: 'Analyze',
          path: 'Analyze › Regression › Binary Logistic...',
          columns: [
            [
              { en: 'Correlate', zh: '相关', arrow: true },
              { en: 'Regression', zh: '回归', arrow: true, hi: true },
              { en: 'Classify', zh: '分类', arrow: true },
            ],
            [
              { en: 'Linear...', zh: '线性' },
              { en: 'Curve Estimation...', zh: '曲线估计' },
              { en: 'Binary Logistic...', zh: '二元 Logistic', hi: true, sep: true },
              { en: 'Multinomial Logistic...', zh: '多项 Logistic' },
              { en: 'Probit...', zh: 'Probit 回归' },
            ],
          ],
        },
        note: '依次点击 <b>Analyze 分析 › Regression 回归 › Binary Logistic 二元 Logistic</b>（注意它在 <code>Regression</code> 下，不在 <code>Classify</code> 下）。',
      },
      {
        label: '放入 Dependent 与 Covariates',
        type: 'dialog',
        cfg: {
          title: 'Logistic Regression（二元 Logistic 回归 · 例 13.3）',
          vars: [{ name: 'id', zh: '序号', m: 'scale' }],
          slots: [
            { label: 'Dependent:', zh: '0/1 二分类因变量', single: true, vars: [{ name: 'y', zh: '出行方式 (0/1)', m: 'nominal', hi: true }], hi: true },
            {
              label: 'Covariates:',
              zh: '自变量（协变量，可混放数值与分类）',
              vars: [
                { name: 'x1', zh: '年龄', m: 'scale', hi: true },
                { name: 'x2', zh: '月收入', m: 'scale', hi: true },
                { name: 'x3', zh: '性别 (0=女,1=男)', m: 'nominal', hi: true },
              ],
              hi: true,
            },
          ],
          extraHtml: `<div class="spss-opt" style="margin-top:4px"><span class="mark">▾</span><span>Method（方法）: <span class="valbox">Enter</span>（也可切换 Forward: LR / Backward: LR）</span></div>`,
          arrowHi: true,
          sideBtns: [
            { label: 'Categorical...' },
            { label: 'Save...' },
            { label: 'Options...' },
          ],
        },
        note: '把 0/1 因变量 <code>y</code> 放入 <b>Dependent</b>，把所有自变量 <code>x1</code>、<code>x2</code>、<code>x3</code> 放入 <b>Covariates</b>（注意 Logistic 叫 <code>Covariates</code> 而不是 <code>Independent(s)</code>）。',
      },
      {
        label: 'Categorical 声明分类变量',
        type: 'dialog',
        cfg: {
          title: 'Logistic Regression（二元 Logistic 回归）',
          vars: [{ name: 'id', zh: '序号', m: 'scale' }],
          slots: [
            { label: 'Dependent:', zh: '因变量', single: true, vars: [{ name: 'y', zh: '出行方式 (0/1)', m: 'nominal' }] },
            { label: 'Covariates:', zh: '自变量', vars: [{ name: 'x1', zh: '年龄', m: 'scale' }, { name: 'x2', zh: '月收入', m: 'scale' }, { name: 'x3', zh: '性别', m: 'nominal' }] },
          ],
          sideBtns: [
            { label: 'Categorical...', hi: true },
            { label: 'Save...' },
            { label: 'Options...' },
          ],
          sub: {
            title: 'Logistic Regression: Define Categorical Variables（定义分类自变量）',
            groups: [
              {
                title: 'Categorical Covariates（已声明的分类自变量）',
                items: [
                  { type: 'input', label: '已移入变量', value: 'x3(Indicator(first))', hi: true },
                ],
              },
              {
                title: 'Change Contrast（设定哑变量编码与参照类）',
                items: [
                  { type: 'select', label: 'Contrast（对比方式）', value: 'Indicator（哑变量）', hi: true },
                  { type: 'radio', label: 'Reference Category: Last（末类为参照，默认）', on: false },
                  { type: 'radio', label: 'Reference Category: First（首类 0=女 为参照）', on: true, hi: true },
                  { type: 'input', label: '改完后必须点击右侧按钮生效', value: 'Change', hi: true },
                ],
              },
            ],
          },
        },
        note: '如果有分类自变量（特别是 3 分类以上如学历/地区），点 <b>Categorical...</b> 将其移入右侧，选 <code>Indicator</code> 和参照类（<code>First</code> 或 <code>Last</code>），<b>一定要点 <code>Change</code></b> 看到括号里更新后再点 Continue！（本例 <code>x3</code> 已是 0/1 编码，以 0=女性为参照，直接放入与声明 <code>First</code> 效果等价。）',
      },
    ],
  });
})();

/* ==================== §4 Binary Logistic Sub-dialogs & Example 13.3 Output ==================== */
(() => {
  const baseSlots = [
    { label: 'Dependent:', zh: '0/1 因变量', single: true, vars: [{ name: 'y', zh: '出行方式 (0/1)', m: 'nominal' }] },
    { label: 'Covariates:', zh: '最终入模自变量（删去不显著的 x2）', vars: [{ name: 'x1', zh: '年龄', m: 'scale' }, { name: 'x3', zh: '性别 (0=女,1=男)', m: 'nominal' }] },
  ];

  SpssUI.walkthrough($('#wLogSub'), {
    prog: 'L6S4',
    steps: [
      {
        label: 'Save 保存概率与分组',
        type: 'dialog',
        cfg: {
          title: 'Logistic Regression（例 13.3 复跑：保留 x1、x3）',
          vars: [{ name: 'x2', zh: '月收入（初跑 Sig=.416 已剔除）', m: 'scale' }],
          slots: baseSlots,
          sideBtns: [{ label: 'Categorical...' }, { label: 'Save...', hi: true }, { label: 'Options...' }],
          sub: {
            title: 'Logistic Regression: Save（保存预测变量到 Data View）',
            groups: [
              {
                title: 'Predicted Values（预测值）',
                items: [
                  { type: 'check', label: 'Probabilities（预测发生概率 p̂ → PRE_1）', on: true, hi: true },
                  { type: 'check', label: 'Group membership（预测分类 0/1 → PGR_1）', on: true, hi: true },
                ],
              },
              {
                title: 'Residuals（残差，按需）',
                items: [
                  { type: 'check', label: 'Unstandardized（未标准化残差）', on: false },
                  { type: 'check', label: 'Standardized（标准化残差）', on: false },
                ],
              },
            ],
          },
        },
        note: '点 <b>Save...</b>：勾 <b>Probabilities</b>（保存每个样本 <code>y = 1</code> 的预测概率 <code>PRE_1</code>）与 <b>Group membership</b>（保存按阈值归类的 0/1 结果 <code>PGR_1</code>）。新样本 <code>y</code> 留空同样会自动写出预测值！',
      },
      {
        label: 'Options 勾 HL 检验与 Exp(B) CI',
        type: 'dialog',
        cfg: {
          title: 'Logistic Regression（例 13.3）',
          vars: [{ name: 'x2', zh: '月收入', m: 'scale' }],
          slots: baseSlots,
          sideBtns: [{ label: 'Categorical...' }, { label: 'Save...' }, { label: 'Options...', hi: true }],
          sub: {
            title: 'Logistic Regression: Options（拟合优度、OR 置信区间与分类阈值）',
            groups: [
              {
                title: 'Statistics and Plots（统计量与图）',
                items: [
                  { type: 'check', label: 'Classification plots（分类图）', on: true, hi: true },
                  { type: 'check', label: 'Hosmer-Lemeshow goodness-of-fit（HL 拟合优度检验）', on: true, hi: true },
                  { type: 'check', label: 'CI for exp(B)（OR 值 95% 置信区间）', on: true, hi: true },
                ],
              },
              {
                title: 'Classification cutoff（分类截断阈值）',
                items: [
                  { type: 'input', label: 'Classification cutoff（默认 0.5）', value: '0.5', hi: true },
                  { type: 'radio', label: 'p̂ ≥ 0.5 判为 y = 1，否则判为 y = 0', on: true },
                ],
              },
            ],
          },
          okHi: true,
        },
        note: '点 <b>Options...</b>：勾上 <b>Classification plots</b>、<b>Hosmer-Lemeshow goodness-of-fit</b>（HL 检验 <code>p &gt; 0.05</code> 表示拟合良好）和 <b>CI for exp(B)</b>（论文报告 OR 值必备 95% CI）；确认 <b>Classification cutoff</b> 默认为 <b>0.5</b>，点 Continue → <b>OK</b>！',
      },
      {
        label: '读例 13.3 三张核心表',
        type: 'html',
        html: `<div class="spss-win">
          <div class="spss-title"><span class="dots"><i></i><i></i><i></i></span>Output Viewer · 例 13.3 二元 Logistic 三张核心表（表 13.11–13.13）<span class="sub">点击黄色高亮格看解读</span></div>
          <div class="spss-viewer">
            <div class="spss-vtree"><div class="on">Model Summary</div><div class="on">Classification Table</div><div class="on">Variables in the Equation</div></div>
            <div class="spss-vmain">
              <table class="spss-out">
                <caption>① Model Summary（表 13.11 模型摘要 · 伪 R²）</caption>
                <thead><tr><th>Step</th><th>−2 Log likelihood</th><th>Cox &amp; Snell R Square</th><th>Nagelkerke R Square</th></tr></thead>
                <tbody>
                  <tr><td>1</td><td>26.653</td><td>.349</td><td data-exp="<b>Nagelkerke R Square = 0.466</b><br>最常用的伪 R²（范围 0–1），0.466 说明年龄和性别解释了约 46.6% 的出行方式变异，拟合度中等。">.466</td></tr>
                </tbody>
              </table>
              <table class="spss-out" style="margin-top:10px">
                <caption>② Classification Table（表 13.13 分类表 · Cut value = .500）</caption>
                <thead><tr><th class="l">Observed (y)</th><th>Predicted 0 (骑车)</th><th>Predicted 1 (公交)</th><th>Percentage Correct</th></tr></thead>
                <tbody>
                  <tr><td class="l">0（骑自行车）</td><td>12</td><td>3</td><td>80.0%</td></tr>
                  <tr><td class="l">1（乘公共汽车）</td><td>4</td><td>9</td><td>69.2%</td></tr>
                  <tr><td class="l"><b>Overall Percentage</b></td><td></td><td></td><td data-exp="<b>总正确分类率 = 75.0%</b><br>28 名受访者中正确预测了 12 + 9 = 21 人（21 / 28 = 75.0%），模型分类效果较好。"><b>75.0%</b></td></tr>
                </tbody>
              </table>
              <table class="spss-out" style="margin-top:10px">
                <caption>③ Variables in the Equation（表 13.12 回归系数与 OR 值）</caption>
                <thead><tr><th class="l">Step 1</th><th>B</th><th>S.E.</th><th>Wald</th><th>df</th><th>Sig.</th><th>Exp(B)</th></tr></thead>
                <tbody>
                  <tr><td class="l">x1 (年龄)</td><td>.102</td><td>.046</td><td>4.986</td><td>1</td><td>.026</td><td data-exp="<b>Exp(B) = 1.108（OR &gt; 1，Sig. = 0.026）</b><br>控制性别后，年龄每增加 1 岁，乘公交上班的优势比（Odds）变为原来的 <b>1.108 倍</b>（增加 10.8%）。">1.108</td></tr>
                  <tr><td class="l">x3 (性别:男=1)</td><td>−2.224</td><td>1.048</td><td>4.506</td><td>1</td><td>.034</td><td data-exp="<b>Exp(B) = 0.108（OR &lt; 1，Sig. = 0.034）</b><br>以女性（0）为参照，男性（1）乘公交上班的优势比仅为女性的 <b>0.108 倍</b>（即男性更倾向骑自行车）。">.108</td></tr>
                  <tr><td class="l">Constant</td><td>−2.629</td><td>1.554</td><td>2.862</td><td>1</td><td>.091</td><td>.072</td></tr>
                </tbody>
              </table>
              <div class="msg info" id="logExp" style="margin-top:8px">点击三张表里带底色的数字，理解 <b>Nagelkerke R²</b>、<b>Overall Percentage</b> 与 <b>Exp(B)（OR 值）</b>。</div>
            </div>
          </div>
        </div>`,
        onRender(stage) { bindExplain(stage, $('#logExp', stage)); },
        note: '表 13.12 给出方程 <code>logit(p̂) = −2.629 + 0.102 x₁ − 2.224 x₃</code>：例如 45 岁女性（<code>x1=45, x3=0</code>）代入得 <code>p̂ = 0.877 ≥ 0.5</code>，预测为乘公交上下班！',
      },
    ],
  });
})();

/* ==================== Exercises L6E1–L6E5 ==================== */
// E1: Sort Discriminant vs Binary Logistic
Quiz.sort($('#e1Box'), {
  prog: 'L6E1',
  zones: [
    { id: 'disc', label: 'Discriminant 判别分析', cls: 'a' },
    { id: 'log', label: 'Binary Logistic 二元回归', cls: 'b' },
  ],
  items: [
    { text: '菜单：Analyze › Classify › Discriminant', zone: 'disc' },
    { text: '菜单：Analyze › Regression › Binary Logistic', zone: 'log' },
    { text: '放分组变量后必须点 Define Range... 填最小/最大值', zone: 'disc' },
    { text: '用 Categorical... 声明分类自变量并设参照类', zone: 'log' },
    { text: '在 Classify... 里勾 Leave-one-out 留一交叉验证', zone: 'disc' },
    { text: '在 Statistics... 里勾 Box\'s M 与 Fisher\'s 分类系数', zone: 'disc' },
    { text: '在 Options... 里勾 Hosmer-Lemeshow 与 CI for exp(B)', zone: 'log' },
    { text: '核心系数看 Wald 检验与优势比 OR 值 Exp(B)', zone: 'log' },
  ],
});

// E2: Discriminant sub-dialog locations
Quiz.mcqList($('#e2Box'), [
  {
    q: '在判别分析主对话框把 <code>group</code> 移入 <code>Grouping Variable</code> 后出现 <code>group(? ?)</code>，必须点击哪里填入 1 和 2？',
    options: ['Grouping Variable 框下方的 Define Range...', '右侧的 Statistics...', '右侧的 Classify...', '右侧的 Save...'],
    answer: 0,
    explain: '<code>Define Range...</code> 就在 Grouping Variable 框正下方，填完 Minimum/Maximum 后 OK 按钮才会亮起。',
  },
  {
    q: '要输出<b>留一交叉验证（Leave-one-out classification）</b>和<b>自身回代分类表（Summary table）</b>，应在哪个子对话框勾选？',
    options: ['Statistics...', 'Classify...', 'Save...', 'Method...'],
    answer: 1,
    explain: '<code>Summary table</code>、<code>Leave-one-out classification</code> 与 <code>Casewise results</code> 都在 <b>Classify...</b> 子对话框的 Display 区域。',
  },
  {
    q: '要输出 <b>Fisher\'s 分类函数系数</b>（表 8.3）以及检验各组协方差阵是否相等的 <b>Box\'s M</b>，应在哪个子对话框勾选？',
    options: ['Statistics...', 'Classify...', 'Save...', 'Options...'],
    answer: 0,
    explain: '<code>Means</code>、<code>Univariate ANOVAs</code>、<code>Box\'s M</code> 以及 <code>Fisher\'s</code> 均在 <b>Statistics...</b> 中勾选。',
  },
  {
    q: '想让 SPSS 把每个省的<b>预测所属组别（Dis_1）</b>直接作为新列写回 Data View，应在哪个子对话框勾选 <code>Predicted group membership</code>？',
    options: ['Statistics...', 'Classify...', 'Save...', 'Define Range...'],
    answer: 2,
    explain: '凡是把预测类别、得分或后验概率写回数据视图的选项，统一在 <b>Save...</b> 中勾选。',
  },
], 'L6E2');

// E3: Logistic TF
Quiz.tf($('#e3Box'), [
  {
    s: '在二元 Logistic 回归的 <code>Categorical...</code> 子对话框中改完 <code>Reference Category</code>（如改成 First）后，必须点一下 <b>Change</b> 按钮才会生效。',
    a: true,
    why: '正确！不点 Change 只点 Continue，参照类设置不会被保存，这是上机最高频的疏忽之一。',
  },
  {
    s: '想在二元 Logistic 输出表的 <code>Variables in the Equation</code> 中同时看到 <b>OR 值 Exp(B) 的 95% 置信区间</b>，需要到 <b>Options...</b> 中勾选 <code>CI for exp(B)</code>。',
    a: true,
    why: '正确！SPSS 默认只给 Exp(B) 点估计，不给 95% CI，必须在 Options... 手动勾上 <code>CI for exp(B)</code>。',
  },
  {
    s: '勾选 <code>Hosmer-Lemeshow goodness-of-fit</code> 后，如果 HL 检验的 <code>Sig. &lt; 0.05</code>，说明模型拟合非常优秀。',
    a: false,
    why: '刚好相反！HL 检验的原假设是“预测分布与实际观测一致”，因此 <b>Sig. &gt; 0.05</b> 才表示拟合良好。',
  },
  {
    s: '在 <code>Options...</code> 中，<code>Classification cutoff</code> 默认值是 <code>0.5</code>，表示预测概率 p̂ ≥ 0.5 时判为 y = 1。',
    a: true,
    why: '正确！当样本极度不平衡时才考虑调整该截断值，一般保持默认 0.5。',
  },
], 'L6E3');

// E4: How to enter unclassified new samples in Data View
Quiz.mcq($('#e4Box'), {
  prog: 'L6E4',
  q: '在例 8.1 中，已知 13 个省的类别为 <code>1</code> 或 <code>2</code>，现在新增山东、河南、湖北 3 个待判省。在 SPSS 的 <b>Data View</b> 中，这 3 行的 <code>group</code> 单元格应该怎么处理，才能既不干扰建模又自动输出它们的预测分类？',
  options: [
    '在 group 列填入 0，然后在 Define Range 里填 0 到 2',
    '把这 3 行的 x1–x7 录完，但 group 单元格保持空白（系统缺失值 .），Define Range 仍填 1 到 2',
    '在 group 列先随便填 1，跑完后再手动改',
    '不能放在同一个数据文件里，必须先删掉这 3 行，算完手工拿计算器代公式',
  ],
  answer: 1,
  explain: '留空（系统缺失值 <code>.</code>）是最标准的做法：SPSS 会用 group 在 [1, 2] 内的 13 行建立判别函数，同时自动对留空的 3 行（Ungrouped cases）输出预测归类和后验概率！',
});

// E5: Read Example 13.3 output tables
(() => {
  const box = $('#e5Box');
  let ok1 = false, ok2 = false;
  const checkDone = () => { if (ok1 && ok2) Progress.mark('L6E5'); };

  const f1 = Quiz.fill(box, {
    q: '<b>1.</b> 在例 13.3 的 <code>Classification Table</code>（表 13.13）中，该二元 Logistic 模型的<b>总正确分类率（Overall Percentage）</b>是多少？（填百分数数值，如 75.0）',
    answer: 75.0,
    tol: 0.2,
    placeholder: '例如 75.0',
    hint: '回到 §4 第 3 步的表 13.13，看最底行 Overall Percentage。',
    explain: '表 13.13 显示总正确率为 (12 + 9) / 28 = <b>75.0%</b>。',
  });
  f1.box.addEventListener('click', () => { if ($('.msg.ok', f1.box)) { ok1 = true; checkDone(); } });
  f1.input.addEventListener('keydown', e => { if (e.key === 'Enter') setTimeout(() => { if ($('.msg.ok', f1.box)) { ok1 = true; checkDone(); } }, 0); });

  const m2 = Quiz.mcq(box, {
    q: '<b>2.</b> 表 13.12（Variables in the Equation）中，性别 <code>x3</code>（1=男，0=女）的 <code>B = −2.224</code>、<code>Sig. = 0.034</code>、<code>Exp(B) = 0.108</code>。下面哪句解读最准确？',
    options: [
      '性别对出行方式没有显著影响（p &gt; 0.05）',
      '控制年龄后，男性乘公交上班的概率比女性高 10.8%',
      '控制年龄后，男性乘公交上班的优势比（Odds）显著低于女性，仅为女性的 0.108 倍（男性更倾向骑车）',
      '每增加 1 岁，乘公交的优势比减少到 0.108 倍',
    ],
    answer: 2,
    explain: '<code>B &lt; 0</code> 对应 <code>Exp(B) = 0.108 &lt; 1</code> 且 <code>Sig. = 0.034 &lt; 0.05</code>，说明在同等年龄下，男性（x3=1）相对女性（x3=0）乘公交的优势比仅为 0.108 倍。',
  });
  m2.addEventListener('click', () => { if ($('.choice.right', m2)) { ok2 = true; checkDone(); } });
})();
