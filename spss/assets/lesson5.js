// lesson5.js — SPSS Practical Lesson 5: Correlation & Linear Regression (Ch 5–6).
// Requires common/core.js, common/stats.js, and spss/assets/spss-ui.js.

/* ==================== §1 Bivariate & Partial Correlation ==================== */
(() => {
  const vars5 = [
    { name: 'x1', zh: '研究成果', m: 'scale' },
    { name: 'x2', zh: '工作时间', m: 'scale' },
    { name: 'x3', zh: '资助额', m: 'scale' },
    { name: 'y', zh: '年工资额', m: 'scale' },
  ];

  // 1.1 Bivariate Correlations walkthrough (Example 5.1, Table 5.2)
  SpssUI.walkthrough($('#wBiv'), {
    steps: [
      {
        label: '打开菜单',
        type: 'menu',
        cfg: {
          topMenu: 'Analyze',
          path: 'Analyze › Correlate › Bivariate...',
          columns: [
            [
              { en: 'Descriptive Statistics', zh: '描述统计', arrow: true },
              { en: 'Compare Means and Proportions', zh: '比较平均值和比例', arrow: true },
              { en: 'General Linear Model', zh: '一般线性模型', arrow: true },
              { en: 'Correlate', zh: '相关', arrow: true, hi: true },
              { en: 'Regression', zh: '回归', arrow: true },
              { en: 'Classify', zh: '分类', arrow: true },
            ],
            [
              { en: 'Bivariate...', zh: '双变量', hi: true },
              { en: 'Partial...', zh: '偏相关' },
              { en: 'Distances...', zh: '距离' },
            ],
          ],
        },
        note: '依次点击顶部菜单 <b>Analyze 分析 › Correlate 相关 › Bivariate 双变量</b>，打开简单相关分析主对话框。',
      },
      {
        label: '选变量与系数',
        type: 'dialog',
        cfg: {
          title: 'Bivariate Correlations（双变量相关性）',
          vars: vars5.map(v => ({ ...v, dim: true })),
          slots: [
            { label: 'Variables:', zh: '分析变量', vars: vars5.map(v => ({ ...v, hi: true })), hi: true },
          ],
          arrowHi: 0,
          sideBtns: [{ label: 'Options...' }, { label: 'Style...' }, { label: 'Bootstrap...' }],
          sub: {
            title: '主对话框下方勾选区（Correlation Coefficients / Test of Significance）',
            groups: [
              {
                title: 'Correlation Coefficients（相关系数）',
                items: [
                  { type: 'check', label: 'Pearson（皮尔逊，数值变量默认）', on: true, hi: true },
                  { type: 'check', label: 'Kendall\'s tau-b（肯德尔）', on: false },
                  { type: 'check', label: 'Spearman（斯皮尔曼，等级/偏态）', on: false },
                ],
              },
              {
                title: 'Test of Significance（显著性检验）',
                items: [
                  { type: 'radio', label: 'Two-tailed（双侧检验，默认）', on: true, hi: true },
                  { type: 'radio', label: 'One-tailed（单侧检验）', on: false },
                  { type: 'check', label: 'Flag significant correlations（标记显著相关性）', on: true, hi: true },
                ],
              },
            ],
          },
          okHi: true,
        },
        note: '把 <code>x1</code>、<code>x2</code>、<code>x3</code>、<code>y</code> 全部移入 <b>Variables</b>；确认勾选 <b>Pearson</b>、<b>Two-tailed</b> 与 <b>Flag significant correlations</b>，点击 <b>OK</b>。',
      },
      {
        label: '读相关矩阵表',
        type: 'html',
        html: `<div class="spss-win">
          <div class="spss-title"><span class="dots"><i></i><i></i><i></i></span>Output Viewer · 表 5.2 Correlations（例 5.1，N = 24）<span class="sub">点击黄色高亮格看解读</span></div>
          <div class="spss-viewer">
            <div class="spss-vtree"><div class="on">Correlations</div><div>Notes</div></div>
            <div class="spss-vmain">
              <table class="spss-out">
                <caption>Correlations（Pearson 相关矩阵）</caption>
                <thead><tr><th class="l">变量</th><th class="l">统计量</th><th>研究成果 x1</th><th>工作时间 x2</th><th>资助额 x3</th><th>年工资额 y</th></tr></thead>
                <tbody>
                  <tr><td class="l" rowspan="2"><b>研究成果 x1</b></td><td class="l">Pearson r</td><td>1</td><td>.467*</td><td data-exp="<b>x1 与 x3：r = 0.992**（p &lt; .001）</b><br>研究成果与资助额几乎完全正相关！这是后面线性回归出现严重多重共线性（VIF &gt; 64）的直接信号。">.992**</td><td>.667**</td></tr>
                  <tr><td class="l">Sig. (2-tailed)</td><td></td><td>.021</td><td>.000</td><td>.000</td></tr>
                  <tr><td class="l" rowspan="2"><b>工作时间 x2</b></td><td class="l">Pearson r</td><td>.467*</td><td>1</td><td>.481*</td><td data-exp="<b>x2 与 y：r = 0.859**（p &lt; .001）</b><br>工作时间与年工资额呈高度正相关，在所有自变量中与 y 的相关系数最大。">.859**</td></tr>
                  <tr><td class="l">Sig. (2-tailed)</td><td>.021</td><td></td><td>.017</td><td>.000</td></tr>
                  <tr><td class="l" rowspan="2"><b>资助额 x3</b></td><td class="l">Pearson r</td><td>.992**</td><td>.481*</td><td>1</td><td data-exp="<b>x3 与 y：r = 0.673**（p &lt; .001）</b><br>表面看资助额与年工资额显著正相关，但这会不会是“研究成果高 → 资助多且工资高”造成的假象？请看下方偏相关！">.673**</td></tr>
                  <tr><td class="l">Sig. (2-tailed)</td><td>.000</td><td>.017</td><td></td><td>.000</td></tr>
                  <tr><td class="l" rowspan="2"><b>年工资额 y</b></td><td class="l">Pearson r</td><td>.667**</td><td>.859**</td><td>.673**</td><td>1</td></tr>
                  <tr><td class="l">Sig. (2-tailed)</td><td>.000</td><td>.000</td><td>.000</td><td></td></tr>
                </tbody>
              </table>
              <div class="msg info" id="bivExp" style="margin-top:8px">点击上方带底色的数字，查看 SPSS 输出表的读表要点。</div>
            </div>
          </div>
        </div>`,
        onRender(stage) { bindExplain(stage, $('#bivExp', stage)); },
        note: '相关矩阵关于主对角线对称，只需看上三角或下三角。<code>*</code> 表示 p &lt; 0.05，<code>**</code> 表示 p &lt; 0.01；注意 <code>x1</code> 与 <code>x3</code> 高达 <b>0.992**</b>。',
      },
    ],
  });

  // 1.2 Partial Correlations walkthrough (Example 5.2, Table 5.3)
  SpssUI.walkthrough($('#wPart'), {
    prog: 'L5S1',
    steps: [
      {
        label: '打开偏相关',
        type: 'menu',
        cfg: {
          topMenu: 'Analyze',
          path: 'Analyze › Correlate › Partial...',
          columns: [
            [
              { en: 'Descriptive Statistics', zh: '描述统计', arrow: true },
              { en: 'Correlate', zh: '相关', arrow: true, hi: true },
              { en: 'Regression', zh: '回归', arrow: true },
            ],
            [
              { en: 'Bivariate...', zh: '双变量' },
              { en: 'Partial...', zh: '偏相关', hi: true },
              { en: 'Distances...', zh: '距离' },
            ],
          ],
        },
        note: '点击 <b>Analyze 分析 › Correlate 相关 › Partial 偏相关</b>。',
      },
      {
        label: '放入变量与控制变量',
        type: 'dialog',
        cfg: {
          title: 'Partial Correlations（偏相关）',
          vars: vars5.map(v => ({ ...v, dim: true })),
          slots: [
            { label: 'Variables:', zh: '待测净相关的变量', vars: [{ name: 'y', zh: '年工资额', m: 'scale', hi: true }, { name: 'x3', zh: '资助额', m: 'scale', hi: true }], hi: true },
            { label: 'Controlling for:', zh: '被固定/剔除的控制变量', vars: [{ name: 'x1', zh: '研究成果', m: 'scale', hi: true }, { name: 'x2', zh: '工作时间', m: 'scale', hi: true }], hi: true },
          ],
          arrowHi: 1,
          sideBtns: [{ label: 'Options...' }],
          okHi: true,
        },
        note: '把要考察净关系的 <code>y</code> 和 <code>x3</code> 放入 <b>Variables</b>，把要剔除干扰的 <code>x1</code>、<code>x2</code> 放入 <b>Controlling for</b>，点击 <b>OK</b>。',
      },
      {
        label: '对照偏相关输出',
        type: 'html',
        html: `<div class="spss-win">
          <div class="spss-title"><span class="dots"><i></i><i></i><i></i></span>Output Viewer · 表 5.3 Partial Correlations（例 5.2）<span class="sub">点击高亮格看解读</span></div>
          <div class="spss-viewer">
            <div class="spss-vtree"><div class="on">Correlations</div><div>Notes</div></div>
            <div class="spss-vmain">
              <table class="spss-out">
                <caption>Correlations（Control Variables: 研究成果 &amp; 工作时间）</caption>
                <thead><tr><th class="l">Control Variables</th><th class="l">变量</th><th class="l">统计量</th><th>年工资额 y</th><th>资助额 x3</th></tr></thead>
                <tbody>
                  <tr><td class="l" rowspan="3">研究成果 &amp; 工作时间</td><td class="l" rowspan="3"><b>年工资额 y</b></td><td class="l">Correlation</td><td>1.000</td><td data-exp="<b>偏相关系数 r = −0.024</b><br>剔除研究成果与工作时间后，资助额与年工资额的相关从 0.673 骤降至 −0.024，几乎归零！">−.024</td></tr>
                  <tr><td class="l">Significance (2-tailed)</td><td>.</td><td data-exp="<b>Sig. = 0.914（≫ 0.05）</b><br>远不显著！说明原先 0.673 的高相关完全是“研究成果”牵连出来的伪相关。">.914</td></tr>
                  <tr><td class="l">df</td><td>0</td><td data-exp="<b>自由度 df = 20</b><br>公式为 df = N − 2 − k（N = 24，控制变量数 k = 2，所以 24 − 2 − 2 = 20）。">20</td></tr>
                </tbody>
              </table>
              <div class="msg info" id="partExp" style="margin-top:8px">点击上方带底色的数字，体会控制干扰变量后的巨大变化。</div>
            </div>
          </div>
        </div>`,
        onRender(stage) { bindExplain(stage, $('#partExp', stage)); },
        note: '控制 <code>x1</code> 和 <code>x2</code> 后，<code>y</code> 与 <code>x3</code> 的偏相关仅为 <b>−0.024（Sig. = 0.914）</b>，彻底揭示了“资助额本身并不直接提高工资”的真相。',
      },
    ],
  });
})();

/* ==================== §2 Linear Regression: Enter vs Stepwise ==================== */
(() => {
  const vars66 = [
    { name: 'year', zh: '年份', m: 'scale' },
    { name: 'x1', zh: '销售额', m: 'scale' },
    { name: 'x2', zh: '流通费用', m: 'scale' },
    { name: 'y', zh: '利润额', m: 'scale' },
  ];

  SpssUI.walkthrough($('#wLin'), {
    prog: 'L5S2',
    steps: [
      {
        label: '打开线性回归',
        type: 'menu',
        cfg: {
          topMenu: 'Analyze',
          path: 'Analyze › Regression › Linear...',
          columns: [
            [
              { en: 'Compare Means and Proportions', zh: '比较平均值和比例', arrow: true },
              { en: 'Correlate', zh: '相关', arrow: true },
              { en: 'Regression', zh: '回归', arrow: true, hi: true },
              { en: 'Classify', zh: '分类', arrow: true },
            ],
            [
              { en: 'Automatic Linear Modeling...', zh: '自动线性建模' },
              { en: 'Linear...', zh: '线性', hi: true },
              { en: 'Curve Estimation...', zh: '曲线估计' },
              { en: 'Binary Logistic...', zh: '二元 Logistic', sep: true },
              { en: 'Weight Estimation...', zh: '权重估计' },
            ],
          ],
        },
        note: '无论一元还是多元线性回归，统一点击 <b>Analyze 分析 › Regression 回归 › Linear 线性</b>。',
      },
      {
        label: '设因/自变量（Enter）',
        type: 'dialog',
        cfg: {
          title: 'Linear Regression（线性回归 · 例 6.6）',
          vars: [
            { name: 'year', zh: '年份', m: 'scale' },
            { name: 'x1', zh: '销售额', m: 'scale', dim: true },
            { name: 'x2', zh: '流通费用', m: 'scale', dim: true },
            { name: 'y', zh: '利润额', m: 'scale', dim: true },
          ],
          slots: [
            { label: 'Dependent:', zh: '因变量（只放 1 个）', single: true, vars: [{ name: 'y', zh: '利润额', m: 'scale', hi: true }], hi: true },
            { label: 'Independent(s):', zh: '自变量（1 个或多个）', vars: [{ name: 'x1', zh: '销售额', m: 'scale', hi: true }, { name: 'x2', zh: '流通费用', m: 'scale', hi: true }], hi: true },
          ],
          extraHtml: `<div class="spss-opt hi" style="margin-top:4px"><span class="mark">▾</span><span>Method（方法）: <span class="valbox">Enter</span>（强行进入，默认）</span></div>`,
          arrowHi: true,
          sideBtns: [
            { label: 'Statistics...' },
            { label: 'Plots...' },
            { label: 'Save...' },
            { label: 'Options...' },
          ],
          okHi: true,
        },
        note: '把 <code>利润额 y</code> 放入 <b>Dependent</b>，把 <code>销售额 x1</code>、<code>流通费用 x2</code> 放入 <b>Independent(s)</b>，<code>Method</code> 保持默认 <b>Enter</b> 即可一次纳入全部自变量。',
      },
      {
        label: '切换 Stepwise 与阈值',
        type: 'dialog',
        cfg: {
          title: 'Linear Regression（逐步回归 · 例 6.7）',
          vars: [
            { name: 'x1', zh: '研究成果', m: 'scale', dim: true },
            { name: 'x2', zh: '工作时间', m: 'scale', dim: true },
            { name: 'x3', zh: '资助额', m: 'scale', dim: true },
            { name: 'y', zh: '年工资额', m: 'scale', dim: true },
          ],
          slots: [
            { label: 'Dependent:', zh: '因变量', single: true, vars: [{ name: 'y', zh: '年工资额', m: 'scale' }] },
            { label: 'Independent(s):', zh: '候选自变量', vars: [{ name: 'x1', zh: '研究成果', m: 'scale' }, { name: 'x2', zh: '工作时间', m: 'scale' }, { name: 'x3', zh: '资助额', m: 'scale' }] },
          ],
          extraHtml: `<div class="spss-opt hi" style="margin-top:4px"><span class="mark">▾</span><span>Method（方法）: <span class="valbox">Stepwise</span>（逐步回归）</span></div>`,
          sideBtns: [
            { label: 'Statistics...' },
            { label: 'Plots...' },
            { label: 'Save...' },
            { label: 'Options...', hi: true },
          ],
          sub: {
            title: 'Linear Regression: Options（逐步回归进出标准）',
            groups: [
              {
                title: 'Stepping Method Criteria（步进方法标准）',
                items: [
                  { type: 'radio', label: 'Use probability of F（使用 F 概率）', on: true, hi: true },
                  { type: 'input', label: 'Entry（进入阈值）', value: '0.05', hi: true },
                  { type: 'input', label: 'Removal（剔除阈值）', value: '0.10', hi: true },
                ],
              },
              {
                title: '其他默认设置',
                items: [
                  { type: 'check', label: 'Include constant in equation（包含常数项）', on: true },
                  { type: 'radio', label: 'Exclude cases listwise（按列表排除缺失）', on: true },
                ],
              },
            ],
          },
        },
        note: '候选变量多且可能共线时（如例 6.7），把 <b>Method</b> 下拉改为 <b>Stepwise</b>。点 <b>Options...</b> 可见默认规则：F 检验 <b>p ≤ 0.05 进入</b>、<b>p ≥ 0.10 剔除</b>（所以共线的资助额 <code>x3</code> 会被自动挡在方程外）。',
      },
      {
        label: '读例 6.6 三张核心表',
        type: 'html',
        html: `<div class="spss-win">
          <div class="spss-title"><span class="dots"><i></i><i></i><i></i></span>Output Viewer · 例 6.6 线性回归三张核心输出表（表 6.13–6.15）<span class="sub">点击黄色高亮格看解读</span></div>
          <div class="spss-viewer">
            <div class="spss-vtree"><div class="on">Model Summary</div><div class="on">ANOVA</div><div class="on">Coefficients</div></div>
            <div class="spss-vmain">
              <table class="spss-out">
                <caption>① Model Summary（表 6.13 模型摘要）</caption>
                <thead><tr><th>Model</th><th>R</th><th>R Square</th><th>Adjusted R Square</th><th>Std. Error of the Estimate</th></tr></thead>
                <tbody>
                  <tr><td>1</td><td>.992</td><td data-exp="<b>R Square = 0.984</b><br>销售额与流通费用共同解释了利润额总变异的 98.4%。">.984</td><td data-exp="<b>Adjusted R Square = 0.975</b><br>多元回归务必看调整 R²，它对自变量个数做了惩罚，避免靠堆砌变量虚增拟合度。">.975</td><td>1.391</td></tr>
                </tbody>
              </table>
              <table class="spss-out" style="margin-top:10px">
                <caption>② ANOVA（表 6.14 方差分析）</caption>
                <thead><tr><th class="l">Model 1</th><th>Sum of Squares</th><th>df</th><th>Mean Square</th><th>F</th><th>Sig.</th></tr></thead>
                <tbody>
                  <tr><td class="l">Regression</td><td>461.691</td><td>2</td><td>230.846</td><td data-exp="<b>F = 119.342，Sig. = .000（p &lt; .001）</b><br>拒绝 H₀: β₁ = β₂ = 0，说明回归方程整体高度显著！">119.342</td><td data-exp="<b>Sig. = .000（写作 p &lt; .001）</b><br>整体 F 检验通过，可以继续看下面每个自变量的偏回归系数。">.000</td></tr>
                  <tr><td class="l">Residual</td><td>7.737</td><td>4</td><td>1.934</td><td></td><td></td></tr>
                  <tr><td class="l">Total</td><td>469.429</td><td>6</td><td></td><td></td><td></td></tr>
                </tbody>
              </table>
              <table class="spss-out" style="margin-top:10px">
                <caption>③ Coefficients（表 6.15 回归系数 · Dependent: 利润额）</caption>
                <thead><tr><th class="l">Model 1</th><th>B</th><th>Std. Error</th><th>Beta</th><th>t</th><th>Sig.</th></tr></thead>
                <tbody>
                  <tr><td class="l">(Constant)</td><td data-exp="<b>常数项 B₀ = −5.048</b><br>回归方程截距，但 Sig. = 0.729 不显著，通常仍保留在方程中。">−5.048</td><td>13.564</td><td></td><td>−.372</td><td>.729</td></tr>
                  <tr><td class="l">销售额 x1</td><td data-exp="<b>B₁ = 1.007（t = 15.399, p &lt; .001）</b><br>在流通费用不变时，销售额每增加 1 万元，利润平均增加 1.007 万元。">1.007</td><td>.065</td><td>2.566</td><td>15.399</td><td>.000</td></tr>
                  <tr><td class="l">流通费用 x2</td><td data-exp="<b>B₂ = −1.070（t = −13.728, p &lt; .001）</b><br>在销售额不变时，流通费用每增加 1 万元，利润平均减少 1.070 万元。">−1.070</td><td>.078</td><td>−2.288</td><td>−13.728</td><td>.000</td></tr>
                </tbody>
              </table>
              <div class="msg info" id="linExp" style="margin-top:8px">点击三张表里带底色的数字，查看各指标的业务与统计含义。</div>
            </div>
          </div>
        </div>`,
        onRender(stage) { bindExplain(stage, $('#linExp', stage)); },
        note: '由表 6.15 的 <b>B</b> 列直接写出回归方程：<code>ŷ = −5.048 + 1.007 x₁ − 1.070 x₂</code>，两项偏回归系数均高度显著（p &lt; .001）。',
      },
    ],
  });
})();

/* ==================== §3 Regression Diagnostics ==================== */
(() => {
  const vars614 = [
    { name: 'x1', zh: '研究成果', m: 'scale', dim: true },
    { name: 'x2', zh: '工作时间', m: 'scale', dim: true },
    { name: 'x3', zh: '资助额', m: 'scale', dim: true },
    { name: 'y', zh: '年工资额', m: 'scale', dim: true },
  ];

  SpssUI.walkthrough($('#wDiag'), {
    prog: 'L5S3',
    steps: [
      {
        label: '勾选 Statistics 诊断项',
        type: 'dialog',
        cfg: {
          title: 'Linear Regression（线性回归 · 例 6.14）',
          vars: vars614,
          slots: [
            { label: 'Dependent:', zh: '因变量', single: true, vars: [{ name: 'y', zh: '年工资额', m: 'scale' }] },
            { label: 'Independent(s):', zh: '自变量（Method: Enter）', vars: [{ name: 'x1', zh: '研究成果', m: 'scale' }, { name: 'x2', zh: '工作时间', m: 'scale' }, { name: 'x3', zh: '资助额', m: 'scale' }] },
          ],
          sideBtns: [
            { label: 'Statistics...', hi: true },
            { label: 'Plots...' },
            { label: 'Save...' },
            { label: 'Options...' },
          ],
          sub: {
            title: 'Linear Regression: Statistics（统计量与共线性/自相关诊断）',
            groups: [
              {
                title: 'Regression Coefficients & Fit',
                items: [
                  { type: 'check', label: 'Estimates（估计值，默认）', on: true },
                  { type: 'check', label: 'Confidence intervals（95% 置信区间）', on: true },
                  { type: 'check', label: 'Model fit（模型拟合，默认）', on: true },
                  { type: 'check', label: 'Collinearity diagnostics（共线性诊断 → VIF）', on: true, hi: true },
                ],
              },
              {
                title: 'Residuals（残差诊断）',
                items: [
                  { type: 'check', label: 'Durbin-Watson（DW 自相关检验）', on: true, hi: true },
                  { type: 'check', label: 'Casewise diagnostics（异常个案诊断）', on: false },
                ],
              },
            ],
          },
        },
        note: '点右侧 <b>Statistics...</b>：勾上 <b>Collinearity diagnostics</b>（输出 Tolerance 与 VIF 查共线性）以及 <b>Durbin-Watson</b>（输出 DW 值查序列自相关），然后点 <b>Continue</b>。',
      },
      {
        label: '设置 Plots 残差图',
        type: 'dialog',
        cfg: {
          title: 'Linear Regression（线性回归）',
          vars: vars614,
          slots: [
            { label: 'Dependent:', zh: '因变量', single: true, vars: [{ name: 'y', zh: '年工资额', m: 'scale' }] },
            { label: 'Independent(s):', zh: '自变量', vars: [{ name: 'x1', zh: '研究成果', m: 'scale' }, { name: 'x2', zh: '工作时间', m: 'scale' }, { name: 'x3', zh: '资助额', m: 'scale' }] },
          ],
          sideBtns: [
            { label: 'Statistics...' },
            { label: 'Plots...', hi: true },
            { label: 'Save...' },
            { label: 'Options...' },
          ],
          sub: {
            title: 'Linear Regression: Plots（残差散点图与正态性图）',
            groups: [
              {
                title: '残差散点图坐标轴（必记顺序！）',
                items: [
                  { type: 'input', label: 'Y 轴（纵轴）', value: '*ZRESID', hi: true },
                  { type: 'input', label: 'X 轴（横轴）', value: '*ZPRED', hi: true },
                ],
              },
              {
                title: 'Standardized Residual Plots（标准化残差图）',
                items: [
                  { type: 'check', label: 'Histogram（直方图）', on: true, hi: true },
                  { type: 'check', label: 'Normal probability plot（正态 P-P 图）', on: true, hi: true },
                ],
              },
            ],
          },
          okHi: true,
        },
        note: '再点 <b>Plots...</b>：把 <b>*ZRESID</b>（标准化残差）放 <b>Y</b> 轴、把 <b>*ZPRED</b>（标准化预测值）放 <b>X</b> 轴（检查异方差与非线性）；同时勾 <b>Histogram</b> 与 <b>Normal probability plot</b> 检查残差正态性。',
      },
      {
        label: '读例 6.14 共线性输出',
        type: 'html',
        html: `<div class="spss-win">
          <div class="spss-title"><span class="dots"><i></i><i></i><i></i></span>Output Viewer · 表 6.34 Coefficients（例 6.14 共线性诊断）<span class="sub">点击黄色高亮格看解读</span></div>
          <div class="spss-viewer">
            <div class="spss-vtree"><div>Model Summary (DW)</div><div>ANOVA</div><div class="on">Coefficients (VIF)</div><div>Charts (ZRESID-ZPRED)</div></div>
            <div class="spss-vmain">
              <table class="spss-out">
                <caption>Coefficients（Method = Enter · 含 Collinearity Statistics）</caption>
                <thead><tr><th class="l">Model 1</th><th>B</th><th>Std. Error</th><th>t</th><th>Sig.</th><th>Tolerance</th><th>VIF</th></tr></thead>
                <tbody>
                  <tr><td class="l">(Constant)</td><td>23.463</td><td>2.909</td><td>8.064</td><td>.000</td><td></td><td></td></tr>
                  <tr><td class="l">研究成果 x1</td><td>1.786</td><td>3.165</td><td>.564</td><td data-exp="<b>Sig. = 0.579（竟然不显著！）</b><br>明明单变量相关高达 0.667**，强行和 x3 一起放进回归后标准误膨胀到 3.165，导致 t 检验失效——这就是多重共线性的典型恶果。">.579</td><td>.015</td><td data-exp="<b>VIF = 64.745（≫ 10）</b><br>Tolerance = 1 / VIF = 0.015。远超警戒线 10，存在严重多重共线性！">64.745</td></tr>
                  <tr><td class="l">工作时间 x2</td><td>.342</td><td>.052</td><td>6.596</td><td>.000</td><td>.761</td><td data-exp="<b>VIF = 1.314（接近 1）</b><br>工作时间与其他自变量共线性很弱，系数估计稳定且高度显著。">1.314</td></tr>
                  <tr><td class="l">资助额 x3</td><td data-exp="<b>符号倒置：B = −0.346</b><br>简单相关是正的 0.673，进方程后反而变负且 Sig. = 0.914，说明 x3 与 x1 信息严重重叠。">−.346</td><td>3.163</td><td>−.109</td><td>.914</td><td>.015</td><td data-exp="<b>VIF = 65.899（最大！）</b><br>处理方案：按教材 6.5.3，改用 Stepwise 逐步回归，或优先剔除 VIF 最大的资助额 x3 后重新回归。">65.899</td></tr>
                </tbody>
              </table>
              <div class="msg info" id="diagExp" style="margin-top:8px">点击上方带底色的数字，看 VIF 暴增如何导致回归系数“符号倒置、t 检验失效”。（另：时序数据如例 6.13 还需看 Model Summary 右侧的 <code>Durbin-Watson = 0.970</code> 判断正自相关。）</div>
            </div>
          </div>
        </div>`,
        onRender(stage) { bindExplain(stage, $('#diagExp', stage)); },
        note: '强行用 <code>Enter</code> 把共线变量一起塞入时，<code>研究成果</code>（VIF = 64.745）和 <code>资助额</code>（VIF = 65.899）互相打架导致系数全部不显著；剔除 <code>x3</code> 或改用 <code>Stepwise</code> 后问题迎刃而解。',
      },
    ],
  });
})();

/* ==================== §4 Dummy Variables + Linear Regression ==================== */
(() => {
  SpssUI.walkthrough($('#wDummy'), {
    prog: 'L5S4',
    steps: [
      {
        label: '打开重编码菜单',
        type: 'menu',
        cfg: {
          topMenu: 'Transform',
          path: 'Transform › Recode into Different Variables...',
          columns: [
            [
              { en: 'Compute Variable...', zh: '计算变量' },
              { en: 'Recode into Same Variables...', zh: '重新编码为相同变量' },
              { en: 'Recode into Different Variables...', zh: '重新编码为不同变量', hi: true },
              { en: 'Create Dummy Variables', zh: '创建虚拟变量（新版快捷）' },
            ],
          ],
        },
        note: '回顾第 2 课：点击 <b>Transform 转换 › Recode into Different Variables 重新编码为不同变量</b>（永远不要覆盖原分类列！）。这里以教材 6.4.2 节美国 51 州 3 个地区（1=东北和中北部、2=南部、3=西部）为例。',
      },
      {
        label: '构造 k−1 个 0/1 变量',
        type: 'dialog',
        cfg: {
          title: 'Recode into Different Variables（构造哑变量 D1、D2）',
          vars: [
            { name: 'y', zh: '教师平均工资', m: 'scale' },
            { name: 'x', zh: '公立学校支出', m: 'scale' },
            { name: 'region', zh: '地区 (1/2/3)', m: 'nominal', dim: true },
          ],
          slots: [
            { label: 'Input Variable -> Output Variable:', zh: '输入变量 → 输出变量', single: true, text: 'region --> D1', hi: true },
          ],
          extraHtml: `<div class="spss-opt hi" style="margin-top:4px"><span class="mark">▸</span><span>Output Variable Name: <span class="valbox">D1</span>（点 <b>Change</b> 生效）</span></div>`,
          arrowHi: 0,
          sideBtns: [{ label: 'Old and New Values...', hi: true }],
          sub: {
            title: 'Old and New Values（旧值与新值映射 · 构造 D1）',
            groups: [
              {
                title: 'Old Value → New Value 规则',
                items: [
                  { type: 'input', label: 'Value = 1（东北和中北部）→ New Value', value: '1', hi: true },
                  { type: 'input', label: 'All other values（其余地区）→ New Value', value: '0', hi: true },
                ],
              },
              {
                title: '同类操作再建 D2（西部作为参照组）',
                items: [
                  { type: 'radio', label: 'D1 = 1（东北/中北），其余 = 0', on: true },
                  { type: 'radio', label: 'D2 = 1（南部），其余 = 0', on: true },
                  { type: 'radio', label: '西部地区：D1 = 0 且 D2 = 0（不建 D3！）', on: true, hi: true },
                ],
              },
            ],
          },
        },
        note: '3 个地区只需构造 <b>D1</b>（1=东北和中北部，0=其他）和 <b>D2</b>（1=南部，0=其他）；不建 <code>D3</code>，让 <code>D1=0, D2=0</code> 的“西部”作为参照组。',
      },
      {
        label: '将哑变量放入回归',
        type: 'dialog',
        cfg: {
          title: 'Linear Regression（含哑变量回归 · 教材 6.4.2）',
          vars: [
            { name: 'region', zh: '原地区列（切勿放入！）', m: 'nominal', dim: true },
            { name: 'y', zh: '教师工资', m: 'scale', dim: true },
            { name: 'x', zh: '学校支出', m: 'scale', dim: true },
            { name: 'D1', zh: '东北和中北部', m: 'nominal', dim: true },
            { name: 'D2', zh: '南部地区', m: 'nominal', dim: true },
          ],
          slots: [
            { label: 'Dependent:', zh: '因变量', single: true, vars: [{ name: 'y', zh: '教师工资', m: 'scale' }] },
            {
              label: 'Independent(s):',
              zh: '放入数值自变量 + k−1 个哑变量',
              vars: [
                { name: 'x', zh: '学校支出', m: 'scale' },
                { name: 'D1', zh: '东北和中北部 (0/1)', m: 'nominal', hi: true },
                { name: 'D2', zh: '南部地区 (0/1)', m: 'nominal', hi: true },
              ],
              hi: true,
            },
          ],
          arrowHi: 1,
          sideBtns: [{ label: 'Statistics...' }, { label: 'Plots...' }, { label: 'Save...' }],
          okHi: true,
        },
        note: '把 <code>x</code>、<code>D1</code>、<code>D2</code> 一起放入 <b>Independent(s)</b>，<b>千万不要再放原始的 <code>region</code> 列</b>。点击 <b>OK</b>。',
      },
      {
        label: '读哑变量回归系数',
        type: 'html',
        html: `<div class="spss-win">
          <div class="spss-title"><span class="dots"><i></i><i></i><i></i></span>Output Viewer · 表 6.28 Coefficients（参照组：西部地区）<span class="sub">点击高亮格看解读</span></div>
          <div class="spss-viewer">
            <div class="spss-vtree"><div>Model Summary (R²=.722)</div><div>ANOVA (F=40.745)</div><div class="on">Coefficients</div></div>
            <div class="spss-vmain">
              <table class="spss-out">
                <caption>Coefficients（Dependent Variable: 工资水平）</caption>
                <thead><tr><th class="l">Model 1</th><th>B</th><th>Std. Error</th><th>Beta</th><th>t</th><th>Sig.</th></tr></thead>
                <tbody>
                  <tr><td class="l">(Constant)</td><td data-exp="<b>截距 13266.720</b><br>当 D1 = 0 且 D2 = 0（即参照组“西部地区”）时的基准截距。">13266.720</td><td>1396.611</td><td></td><td>9.499</td><td>.000</td></tr>
                  <tr><td class="l">东北和中北部 D1</td><td data-exp="<b>B = −1677.789（Sig. = 0.042 &lt; 0.05）</b><br>在支出相同时，东北和中北部教师平均工资比参照组（西部）显著低 1677.79 美元。">−1677.789</td><td>802.063</td><td>−.199</td><td>−2.092</td><td>.042</td></tr>
                  <tr><td class="l">南部地区 D2</td><td data-exp="<b>B = −1143.763（Sig. = 0.191 &gt; 0.05）</b><br>南部地区与参照组（西部）的工资差异在统计上不显著。">−1143.763</td><td>862.078</td><td>−.130</td><td>−1.327</td><td>.191</td></tr>
                  <tr><td class="l">支出 x</td><td data-exp="<b>B = 3.289（p &lt; .001）</b><br>控制地区后，公共支出每增加 1 美元，教师平均工资上升 3.289 美元。">3.289</td><td>.318</td><td>.830</td><td>10.344</td><td>.000</td></tr>
                </tbody>
              </table>
              <div class="msg info" id="dumExp" style="margin-top:8px">点击系数格，理解每个哑变量系数都是“相对参照组（西部）的截距差”。</div>
            </div>
          </div>
        </div>`,
        onRender(stage) { bindExplain(stage, $('#dumExp', stage)); },
        note: '哑变量系数的解读永远是<b>“相比参照组高/低多少”</b>：<code>D1 = −1677.79 (p = .042)</code> 说明东北和中北部显著低于西部；<code>D2 (p = .191)</code> 说明南部与西部无显著差异。',
      },
    ],
  });
})();

/* ==================== Exercises L5E1–L5E5 ==================== */
// E1: Sort menu paths
Quiz.sort($('#e1Box'), {
  prog: 'L5E1',
  zones: [
    { id: 'biv', label: 'Correlate › Bivariate', cls: 'a' },
    { id: 'part', label: 'Correlate › Partial', cls: 'b' },
    { id: 'lin', label: 'Regression › Linear', cls: 'c' },
    { id: 'rec', label: 'Transform › Recode into Different', cls: 'd' },
  ],
  items: [
    { text: '同时看 4 个数值变量的 Pearson 两两相关矩阵', zone: 'biv' },
    { text: '计算两个满意度等级变量的 Spearman 相关', zone: 'biv' },
    { text: '固定“研究成果”与“工作时间”，看资助额与工资的净相关', zone: 'part' },
    { text: '用销售额和流通费用拟合利润的多元线性方程', zone: 'lin' },
    { text: '输出回归系数的 VIF 与 Durbin-Watson 检验值', zone: 'lin' },
    { text: '把 3 分类“地区”拆成 2 个 0/1 哑变量供线性回归使用', zone: 'rec' },
  ],
});

// E2: Which Linear Regression sub-dialog?
Quiz.mcqList($('#e2Box'), [
  {
    q: '要输出 <b>VIF（方差扩大因子）</b> 和 <b>Durbin-Watson</b> 自相关检验值，应该点 Linear 对话框右侧的哪个按钮？',
    options: ['Statistics...', 'Plots...', 'Save...', 'Options...'],
    answer: 0,
    explain: '<code>Collinearity diagnostics</code>（共线性诊断 → VIF）和 <code>Durbin-Watson</code> 都在 <b>Statistics...</b> 子对话框中。',
  },
  {
    q: '要画标准化残差散点图（<code>*ZRESID</code> 对 <code>*ZPRED</code>）和残差直方图 <code>Histogram</code>，应该点哪个按钮？',
    options: ['Statistics...', 'Plots...', 'Save...', 'Options...'],
    answer: 1,
    explain: '所有残差散点图、直方图与正态 P-P 图都在 <b>Plots...</b> 子对话框里设置。',
  },
  {
    q: '要把新样本的预测值 <code>PRE_1</code> 和个体 95% 预测区间 <code>LICI_1 / UICI_1</code> 存回数据视图，应该点哪个按钮？',
    options: ['Statistics...', 'Plots...', 'Save...', 'Options...'],
    answer: 2,
    explain: '把预测值、残差或预测区间作为新列写回 Data View，统一在 <b>Save...</b> 中勾选。',
  },
  {
    q: '想查看或修改 <code>Stepwise</code> 逐步回归的“进入阈值 0.05 / 剔除阈值 0.10”，应该点哪个按钮？',
    options: ['Statistics...', 'Plots...', 'Save...', 'Options...'],
    answer: 3,
    explain: '<code>Stepping Method Criteria (Entry / Removal)</code> 位于 <b>Options...</b> 子对话框。',
  },
], 'L5E2');

// E3: Stepwise vs Enter
Quiz.mcq($('#e3Box'), {
  prog: 'L5E3',
  q: '在例 6.7 中，候选自变量 <code>x1（研究成果）</code> 与 <code>x3（资助额）</code> 高度共线（r = 0.992）。下面关于 <code>Enter</code> 与 <code>Stepwise</code> 的说法，哪一项最准确？',
  options: [
    'Enter 会自动剔除 VIF &gt; 10 的变量，Stepwise 则强制保留全部变量',
    'Enter 把全部自变量一次纳入方程；Stepwise 按 F 检验概率（默认 ≤ 0.05 进入、≥ 0.10 剔除）逐个筛选，可自动筛掉冗余的共线变量',
    'Stepwise 只能用于一元线性回归，不能用于多元回归',
    'Enter 和 Stepwise 跑出的最终回归方程一定完全一样',
  ],
  answer: 1,
  explain: '<code>Enter</code> 是强行全进，共线变量会互相稀释导致 t 检验失效（如例 6.14）；<code>Stepwise</code> 会一步步引入显著变量并复检已入模变量，自动排除多余共线项。',
});

// E4: TF troubleshooting
Quiz.tf($('#e4Box'), [
  {
    s: '在线性回归的 <code>Plots...</code> 子对话框里画残差散点图检查异方差时，应把 <code>*ZPRED</code> 放在 Y 轴，把 <code>*ZRESID</code> 放在 X 轴。',
    a: false,
    why: '放反了！残差 <code>*ZRESID</code> 必须放在 <b>Y 轴（纵轴）</b>，预测值 <code>*ZPRED</code> 放在 <b>X 轴（横轴）</b>。',
  },
  {
    s: '勾选 <code>Collinearity diagnostics</code> 后，若某自变量的 <code>VIF ≥ 10</code>（等价于 Tolerance ≤ 0.1），说明存在严重多重共线性。',
    a: true,
    why: '正确！教材 6.5.3 节给出经验阈值 VIF ≥ 10 为严重共线性。',
  },
  {
    s: '某定性自变量“地区”有 4 个类别（东、南、西、北），在线性回归里应构造 4 个 0/1 哑变量并全部放进 <code>Independent(s)</code> 框。',
    a: false,
    why: '错！k 个类别只能放 <b>k − 1 = 3 个</b>哑变量，留 1 类作为参照组，否则会触发完全共线（哑变量陷阱）。',
  },
  {
    s: '<code>Durbin-Watson</code> 统计量越接近 2 越说明残差无一阶自相关；若像例 6.13 那样 DW = 0.970 远小于 2，提示存在正自相关。',
    a: true,
    why: '正确！DW ∈ [0, 4]，近似等于 2(1 − ρ̂)，接近 2 为无自相关，接近 0 为正自相关。',
  },
], 'L5E4');

// E5: Read output tables from Example 6.6
(() => {
  const box = $('#e5Box');
  let ok1 = false, ok2 = false;
  const checkDone = () => { if (ok1 && ok2) Progress.mark('L5E5'); };

  const f1 = Quiz.fill(box, {
    q: '<b>1.</b> 例 6.6 的 <code>Model Summary</code> 表中，用于评价多元回归拟合优度的<b>调整判定系数（Adjusted R Square）</b>是多少？（填小数，如 0.975）',
    answer: 0.975,
    tol: 0.002,
    placeholder: '例如 0.975',
    hint: '回到 §2 第 4 步的表 6.13，看 R Square 右边那一列。',
    explain: '表 6.13 显示 R² = 0.984，Adjusted R Square = <b>0.975</b>。',
  });
  f1.box.addEventListener('click', () => { if ($('.msg.ok', f1.box)) { ok1 = true; checkDone(); } });
  f1.input.addEventListener('keydown', e => { if (e.key === 'Enter') setTimeout(() => { if ($('.msg.ok', f1.box)) { ok1 = true; checkDone(); } }, 0); });

  const m2 = Quiz.mcq(box, {
    q: '<b>2.</b> 根据例 6.6 的 <code>Coefficients</code> 表（表 6.15），如果 2016 年销售额 <code>x1 = 540</code>、流通费用 <code>x2 = 370</code>，代入方程 <code>ŷ = −5.048 + 1.007x₁ − 1.070x₂</code> 预测利润额约为多少万元？',
    options: ['124.5 万元', '142.8 万元', '168.2 万元', '95.4 万元'],
    answer: 1,
    explain: '−5.048 + 1.007 × 540 − 1.070 × 370 = −5.048 + 543.78 − 395.90 ≈ <b>142.83 万元</b>（与教材 p.117 一致）。',
  });
  m2.addEventListener('click', () => { if ($('.choice.right', m2)) { ok2 = true; checkDone(); } });
})();
