// lesson8.js — SPSS Lesson 8: PCA & Factor Analysis (Ch. 9.4–9.5 & Ch. 10.6, Table 10.2–10.11)

(() => {
  const VARS_ALL = [
    { name: '地区', zh: '省市名·不选', m: 'nominal' },
    { name: 'x1_GDP', zh: '亿元', m: 'scale' },
    { name: 'x2_居民消费水平', zh: '元', m: 'scale' },
    { name: 'x3_固定资产投资', zh: '亿元', m: 'scale' },
    { name: 'x4_职工平均工资', zh: '元', m: 'scale' },
    { name: 'x5_货物周转量', zh: '亿吨公里', m: 'scale' },
    { name: 'x6_居民消费价格指数', zh: '%', m: 'scale' },
    { name: 'x7_商品零售价格指数', zh: '%', m: 'scale' },
    { name: 'x8_工业主营收入', zh: '亿元', m: 'scale' },
  ];
  const NUM_VARS = VARS_ALL.slice(1);

  const F_SIDE = [
    { label: 'Descriptives... 描述' },
    { label: 'Extraction... 提取' },
    { label: 'Rotation... 旋转' },
    { label: 'Scores... 得分' },
    { label: 'Options... 选项' },
  ];

  /* ================= S1: Unified Entry (Dimension Reduction -> Factor) ================= */
  SpssUI.walkthrough($('#s1Walk'), {
    prog: 'L8S1',
    steps: [
      {
        label: '打开统一菜单 Factor',
        type: 'menu',
        cfg: {
          topMenu: 'Analyze',
          path: 'Analyze › Dimension Reduction › Factor...',
          columns: [
            [
              { en: 'Descriptive Statistics', zh: '描述统计', arrow: true },
              { en: 'Compare Means and Proportions', zh: '比较平均值和比例', arrow: true },
              { en: 'Correlate', zh: '相关', arrow: true },
              { en: 'Regression', zh: '回归', arrow: true },
              { en: 'Classify', zh: '分类', arrow: true },
              { en: 'Dimension Reduction', zh: '降维 (旧版 Data Reduction)', hi: true, arrow: true, sep: true },
            ],
            [
              { en: 'Factor...', zh: '因子（PCA 与因子分析共用！）', hi: true },
              { en: 'Correspondence Analysis...', zh: '对应分析' },
              { en: 'Optimal Scaling...', zh: '最优尺度' },
            ],
          ],
        },
        note: '依次点击 <code>Analyze 分析</code> › <code>Dimension Reduction 降维</code> › <code>Factor 因子...</code>。<b>SPSS 中没有单独的 PCA 菜单</b>，主成分分析和因子分析都从这里进入！',
      },
      {
        label: '选入全部数值指标',
        type: 'dialog',
        cfg: {
          title: 'Factor Analysis（因子分析 · 主对话框）',
          vars: [
            VARS_ALL[0],
            ...NUM_VARS.map(v => ({ ...v, dim: true })),
          ],
          arrowHi: true,
          slots: [
            { label: 'Variables:', zh: '全部 8 项数值指标', vars: NUM_VARS.map(v => ({ ...v, hi: true })), hi: true },
          ],
          sideBtns: F_SIDE,
        },
        note: '把 8 项数值型经济指标（<code>x1</code>–<code>x8</code>）全部选入右侧 <code>Variables</code> 框；字符串列 <code>地区</code> 留在左侧不要选。接下来逐一配置右侧 5 个核心子对话框按钮！',
      },
    ],
  });

  /* ================= S2: Descriptives + Extraction + Table 10.3–10.5 ================= */
  const s2OutHtml = () => `
    <div class="spss-win">
      <div class="spss-title"><span class="dots"><i></i><i></i><i></i></span>SPSS Output Viewer · 教材表 10.3–10.5 安检与方差解释（点击黄色格解读）<span class="sub">31 省市 · 8 项指标</span></div>
      <div class="spss-viewer">
        <div class="spss-vtree">
          <div class="on">▸ Factor Analysis</div>
          <div>&nbsp;&nbsp;KMO and Bartlett's Test</div>
          <div>&nbsp;&nbsp;Communalities</div>
          <div>&nbsp;&nbsp;Total Variance Explained</div>
          <div>&nbsp;&nbsp;Scree Plot</div>
        </div>
        <div class="spss-vmain">
          <div style="font-weight:700;margin-bottom:5px">表 10.3 KMO 与 Bartlett 球形度检验（KMO and Bartlett's Test）</div>
          <table class="spss-out" style="margin-bottom:10px">
            <tbody>
              <tr>
                <td class="l" colspan="2">Kaiser-Meyer-Olkin Measure of Sampling Adequacy.</td>
                <td data-exp="<b>KMO = 0.649（通过安检）：</b>经验标准：&gt;0.9 极佳，0.8–0.9 良好，0.7–0.8 一般，0.6–0.7 勉强可做，&lt;0.5 不适合做因子分析。本例 0.649 达到可做门槛。">0.649</td>
              </tr>
              <tr>
                <td class="l" rowspan="3">Bartlett's Test of Sphericity</td>
                <td class="l">Approx. Chi-Square</td>
                <td>211.896</td>
              </tr>
              <tr><td class="l">df</td><td>28</td></tr>
              <tr>
                <td class="l">Sig.</td>
                <td data-exp="<b>Bartlett 球形度检验 Sig. = .000（p &lt; 0.001）：</b>强烈拒绝“相关矩阵为单位阵（各指标互相独立）”的原假设，说明 8 项指标间存在显著相关性，适合降维！">.000</td>
              </tr>
            </tbody>
          </table>

          <div style="font-weight:700;margin-bottom:5px">表 10.4 共同度（Communalities，节选） &amp; 表 10.5 解释的总方差（Total Variance Explained）</div>
          <table class="spss-out">
            <thead>
              <tr><th>Component</th><th>Initial Total（特征值）</th><th>% of Variance</th><th>Cumulative %</th><th>提取判定</th></tr>
            </thead>
            <tbody>
              <tr>
                <td>1</td>
                <td data-exp="<b>第 1 主成分特征值 = 3.385（&gt; 1）：</b>单独就能解释 3.385 / 8 = 42.307% 的总信息量。">3.385</td>
                <td>42.307%</td><td>42.307%</td><td><span class="hl-ok">✓ 提取</span></td>
              </tr>
              <tr>
                <td>2</td><td>2.239</td><td>27.988%</td><td>70.295%</td><td><span class="hl-ok">✓ 提取</span></td>
              </tr>
              <tr>
                <td>3</td>
                <td data-exp="<b>第 3 主成分特征值 = 1.316（&gt; 1）：</b>前 3 个公因子特征值均大于 1，且累计方差贡献率高达 <b>86.747%</b>（超过 80% 优秀线），提取 3 个因子非常合适！">1.316</td>
                <td>16.452%</td>
                <td data-exp="<b>累计方差贡献率 = 86.747%：</b>用 3 个公因子就保留了原来 8 个指标 86.75% 的总信息，且各变量共同度（表 10.4）在 0.629–0.960 之间，信息损失很小。">86.747%</td>
                <td><span class="hl-ok">✓ 提取</span></td>
              </tr>
              <tr>
                <td>4</td>
                <td data-exp="<b>第 4 成分特征值 = 0.553（&lt; 1）：</b>小于默认阈值 1，且在碎石图上从第 4 点开始趋于平缓，因此舍弃第 4–8 成分。">0.553</td>
                <td>6.916%</td><td>93.663%</td><td><span class="muted">舍弃</span></td>
              </tr>
            </tbody>
          </table>
          <div id="s2ExpMsg" class="msg info" style="margin-top:8px">👆 点击黄色高亮单元格，掌握 KMO、Bartlett、特征值与累计方差贡献率的快速判读标准。</div>
        </div>
      </div>
    </div>`;

  SpssUI.walkthrough($('#s2Walk'), {
    prog: 'L8S2',
    steps: [
      {
        label: 'Descriptives：勾 KMO 与 Bartlett',
        type: 'dialog',
        cfg: {
          title: 'Factor Analysis',
          vars: [VARS_ALL[0]],
          slots: [{ label: 'Variables:', vars: NUM_VARS }],
          sideBtns: F_SIDE.map(b => ({ ...b, hi: b.label.startsWith('Descriptives') })),
          sub: {
            title: 'Factor Analysis: Descriptives（描述）',
            groups: [
              {
                title: 'Statistics（统计量）',
                items: [
                  { type: 'check', label: 'Initial solution（初始解 · 默认已勾）', on: true, hi: true },
                  { type: 'check', label: 'Univariate descriptives（均值/标准差，可选）', on: false },
                ],
              },
              {
                title: 'Correlation Matrix（相关矩阵安检）',
                items: [
                  { type: 'check', label: 'Coefficients（输出相关系数矩阵，可选）', on: false },
                  { type: 'check', label: "KMO and Bartlett's test of sphericity（必勾！）", on: true, hi: true },
                  { type: 'check', label: 'Anti-image（反映像相关矩阵，排错时勾）', on: false },
                ],
              },
            ],
          },
        },
        note: '点击 <code>Descriptives...</code>：保持勾选 <code>Initial solution</code>，并<b>务必勾选 <code>KMO and Bartlett\'s test of sphericity</code></b>，这是降维分析报告里第一张必贴的“适用性检验表”。',
      },
      {
        label: 'Extraction：主成分法与碎石图',
        type: 'dialog',
        cfg: {
          title: 'Factor Analysis',
          vars: [VARS_ALL[0]],
          slots: [{ label: 'Variables:', vars: NUM_VARS }],
          sideBtns: F_SIDE.map(b => ({ ...b, hi: b.label.startsWith('Extraction') })),
          sub: {
            title: 'Factor Analysis: Extraction（提取）',
            groups: [
              {
                title: 'Method & Analyze',
                items: [
                  { type: 'select', label: 'Method', value: 'Principal components（默认）', hi: true },
                  { type: 'radio', label: 'Analyze: Correlation matrix（自动标准化！）', on: true, hi: true },
                  { type: 'radio', label: 'Analyze: Covariance matrix（仅同量纲时用）', on: false },
                ],
              },
              {
                title: 'Display（显示）',
                items: [
                  { type: 'check', label: 'Unrotated factor solution（未旋转解，默认）', on: true },
                  { type: 'check', label: 'Scree plot（碎石图 · 推荐勾选！）', on: true, hi: true },
                ],
              },
              {
                title: 'Extract（提取数量准则）',
                items: [
                  { type: 'radio', label: 'Based on Eigenvalue: Eigenvalues greater than', on: true, value: '1', hi: true },
                  { type: 'radio', label: 'Fixed number of factors（如教材例 9.1 固定提 2 个）', on: false, value: ' ' },
                ],
              },
            ],
          },
        },
        note: '点击 <code>Extraction...</code>：① Method 保持 <code>Principal components</code>；② Analyze 保持 <code>Correlation matrix</code>（自动标准化）；③ 勾选 <b><code>Scree plot</code></b>；④ 默认按 <code>Eigenvalue &gt; 1</code> 提取，若累计贡献率不够高可切到 <code>Fixed number of factors</code> 手动指定个数。',
      },
      {
        label: '读表 10.3–10.5 安检与方差表',
        type: 'html',
        html: s2OutHtml(),
        onRender(stage) {
          bindExplain(stage, $('#s2ExpMsg', stage));
        },
        note: '先看表 10.3：<b>KMO = 0.649（&gt; 0.6）、Bartlett Sig. = .000（&lt; 0.05）</b>，安检通过！再看表 10.5：前 3 个特征值 <code>3.385, 2.239, 1.316</code> 均大于 1，累计解释 <b>86.747%</b> 方差。',
      },
    ],
  });

  /* ================= S3: Rotation + Options + Table 10.10 Interactive ================= */
  const ROT_ROWS = [
    { name: 'GDP (x1)', v: [0.969, 0.111, -0.093], exp: '<b>F1 经济发展总量因子（旋转后贡献 41.47%）：</b>GDP(0.969)、工业主营收入(0.965)、固定资产投资(0.925)、货物周转量(0.717) 全部高度聚集在 F1 上，代表地区整体经济体量。', hiCol: 0 },
    { name: '工业企业主营业务总收入 (x8)', v: [0.965, 0.019, -0.020], hiCol: 0 },
    { name: '固定资产投资 (x3)', v: [0.925, -0.248, -0.127], hiCol: 0 },
    { name: '货物周转量 (x5)', v: [0.717, 0.323, 0.106], hiCol: 0 },
    { name: '居民消费水平 (x2)', v: [0.249, 0.921, -0.096], exp: '<b>F2 居民消费与收入因子（旋转后贡献 26.25%）：</b>居民消费水平(0.921) 与职工平均工资(0.907) 形成清晰的“民生与收入”维度，与体量因子 F1 完全正交独立。', hiCol: 1 },
    { name: '职工平均工资 (x4)', v: [-0.112, 0.907, 0.162], hiCol: 1 },
    { name: '商品零售价格指数 (x7)', v: [-0.037, -0.152, 0.940], exp: '<b>F3 价格指数因子（旋转后贡献 19.03%）：</b>商品零售价格指数(0.940) 与居民消费价格指数(0.753) 集中在 F3，刻画地区物价水平波动。', hiCol: 2 },
    { name: '居民消费价格指数 (x6)', v: [-0.045, 0.476, 0.753], hiCol: 2 },
  ];

  function renderRotTable(stage, suppress) {
    const body = $('#s3RotBody', stage);
    body.innerHTML = ROT_ROWS.map(r => {
      const cells = r.v.map((val, j) => {
        const small = Math.abs(val) < 0.4;
        if (suppress && small) return '<td class="load-dim"></td>';
        const txt = val.toFixed(3);
        if (j === r.hiCol && r.exp) return `<td data-exp="${esc(r.exp)}">${txt}</td>`;
        return `<td${small ? ' class="load-dim"' : ' style="font-weight:700"'}>${txt}</td>`;
      }).join('');
      return `<tr><td class="l">${r.name}</td>${cells}</tr>`;
    }).join('');
    bindExplain(stage, $('#s3ExpMsg', stage));
  }

  const s3OutHtml = () => `
    <div class="spss-win">
      <div class="spss-title"><span class="dots"><i></i><i></i><i></i></span>SPSS Output Viewer · 教材表 10.10 旋转并排序后的成分矩阵（Rotated Component Matrix）<span class="sub">Varimax · 4 次迭代收敛</span></div>
      <div class="spss-vmain">
        <div class="toolbar" style="margin-bottom:8px">
          <button class="btn small sel" id="s3BtnAll">显示全部载荷（表 10.10 原貌）</button>
          <button class="btn small" id="s3BtnSup">开启 Suppress &lt; 0.40（阶梯美化效果）</button>
        </div>
        <table class="spss-out">
          <thead>
            <tr><th class="l">原始指标（已按 Sorted by size 排序）</th><th>Component 1<br><span class="muted" style="font-weight:400">经济总量 (41.47%)</span></th><th>Component 2<br><span class="muted" style="font-weight:400">消费收入 (26.25%)</span></th><th>Component 3<br><span class="muted" style="font-weight:400">价格水平 (19.03%)</span></th></tr>
          </thead>
          <tbody id="s3RotBody"></tbody>
        </table>
        <div id="s3ExpMsg" class="msg info" style="margin-top:8px">👆 点击上方按钮体验 <b>Suppress &lt; 0.40</b> 的“一键变阶梯”效果，再点击黄色高亮载荷查看 3 个公因子的命名依据。</div>
      </div>
    </div>`;

  SpssUI.walkthrough($('#s3Walk'), {
    prog: 'L8S3',
    steps: [
      {
        label: 'Rotation：选 Varimax 正交旋转',
        type: 'dialog',
        cfg: {
          title: 'Factor Analysis',
          vars: [VARS_ALL[0]],
          slots: [{ label: 'Variables:', vars: NUM_VARS }],
          sideBtns: F_SIDE.map(b => ({ ...b, hi: b.label.startsWith('Rotation') })),
          sub: {
            title: 'Factor Analysis: Rotation（旋转）',
            groups: [
              {
                title: 'Method（旋转方法）',
                items: [
                  { type: 'radio', label: 'None（不旋转 · 默认，PCA 常用）', on: false },
                  { type: 'radio', label: 'Varimax（最大方差正交旋转 · 因子分析必选！）', on: true, hi: true },
                  { type: 'radio', label: 'Direct Oblimin / Promax（允许因子相关时用斜交）', on: false },
                ],
              },
              {
                title: 'Display（显示）',
                items: [
                  { type: 'check', label: 'Rotated solution（输出旋转后的载荷表 · 默认勾）', on: true, hi: true },
                  { type: 'check', label: 'Loading plot(s)（旋转后因子载荷散点图，可选）', on: true },
                ],
              },
            ],
          },
        },
        note: '点击 <code>Rotation...</code>：选中 <b><code>Varimax</code></b>（最大方差正交旋转），保持勾选 <code>Rotated solution</code>。旋转不会改变前 3 个因子的<b>累计方差贡献率（仍为 86.747%）</b>，而是把载荷向 0 和 ±1 两极拉开，方便命名！',
      },
      {
        label: 'Options：排序与隐藏小载荷',
        type: 'dialog',
        cfg: {
          title: 'Factor Analysis',
          vars: [VARS_ALL[0]],
          slots: [{ label: 'Variables:', vars: NUM_VARS }],
          sideBtns: F_SIDE.map(b => ({ ...b, hi: b.label.startsWith('Options') })),
          sub: {
            title: 'Factor Analysis: Options（选项）',
            groups: [
              {
                title: 'Coefficient Display Format（载荷表美化神器！）',
                items: [
                  { type: 'check', label: 'Sorted by size（按载荷绝对值从大到小排序）', on: true, hi: true },
                  { type: 'check', label: 'Suppress small coefficients（隐藏小载荷）', on: true, hi: true },
                  { type: 'input', label: 'Absolute value below（隐藏阈值）', value: '0.40', hi: true },
                ],
              },
              {
                title: 'Missing Values（缺失值处理）',
                items: [
                  { type: 'radio', label: 'Exclude cases listwise（默认）', on: true },
                ],
              },
            ],
          },
        },
        note: '点击 <code>Options...</code>：同时勾选 <b><code>Sorted by size</code></b> 和 <b><code>Suppress small coefficients</code></b>（阈值填 <code>0.4</code>，默认 0.1 太小不够干净）。这不会改变任何计算结果，只是让输出表一目了然！',
      },
      {
        label: '读表 10.10 旋转载荷表',
        type: 'html',
        html: s3OutHtml(),
        onRender(stage) {
          renderRotTable(stage, false);
          const bAll = $('#s3BtnAll', stage), bSup = $('#s3BtnSup', stage);
          bAll.addEventListener('click', () => { bAll.classList.add('sel'); bSup.classList.remove('sel'); renderRotTable(stage, false); });
          bSup.addEventListener('click', () => { bSup.classList.add('sel'); bAll.classList.remove('sel'); renderRotTable(stage, true); });
        },
        note: '切换上方“开启 Suppress &lt; 0.40”按钮看看：杂乱的小数字消失后，8 个指标清清楚楚排成 3 个梯队——<code>F1 经济总量</code>、<code>F2 消费收入</code>、<code>F3 价格水平</code>！',
      },
    ],
  });

  /* ================= S4: Scores + Data View + Compute F_total + Sort Cases ================= */
  const dataPreviewHtml = () => `
    <div class="spss-win">
      <div class="spss-title"><span class="dots"><i></i><i></i><i></i></span>SPSS Data Editor · Data View（点击 OK 后末尾自动新增 3 列因子得分！）<span class="sub">回归法估计 · 均值=0，标准差=1</span></div>
      <div style="overflow-x:auto">
        <table class="spss-grid">
          <thead>
            <tr><th></th><th>地区</th><th>x1_GDP</th><th>…</th><th>x8_工业收入</th><th class="hi">FAC1_1</th><th class="hi">FAC2_1</th><th class="hi">FAC3_1</th></tr>
          </thead>
          <tbody>
            <tr><td class="rn">1</td><td>北京</td><td class="num">23014.59</td><td class="num">…</td><td class="num">18864.90</td><td class="num hi">-0.328</td><td class="num hi">3.241</td><td class="num hi">-1.124</td></tr>
            <tr><td class="rn">9</td><td>上海</td><td class="num">25123.45</td><td class="num">…</td><td class="num">34172.22</td><td class="num hi">-0.118</td><td class="num hi">3.085</td><td class="num hi">0.942</td></tr>
            <tr><td class="rn">10</td><td>江苏</td><td class="num">70116.38</td><td class="num">…</td><td class="num">147074.45</td><td class="num hi">2.714</td><td class="num hi">0.312</td><td class="num hi">0.468</td></tr>
            <tr><td class="rn">19</td><td>广东</td><td class="num">72812.55</td><td class="num">…</td><td class="num">119157.86</td><td class="num hi">2.392</td><td class="num hi">0.548</td><td class="num hi">-0.531</td></tr>
            <tr><td class="rn">26</td><td>西藏</td><td class="num">1026.39</td><td class="num">…</td><td class="num">136.38</td><td class="num hi">-0.812</td><td class="num hi">0.365</td><td class="num hi">1.894</td></tr>
          </tbody>
        </table>
      </div>
      <div class="spss-sheet-tabs"><button class="on">Data View 数据视图</button><button>Variable View 变量视图</button></div>
    </div>`;

  SpssUI.walkthrough($('#s4Walk'), {
    prog: 'L8S4',
    steps: [
      {
        label: 'Scores：保存因子得分列',
        type: 'dialog',
        cfg: {
          title: 'Factor Analysis',
          vars: [VARS_ALL[0]],
          slots: [{ label: 'Variables:', vars: NUM_VARS }],
          sideBtns: F_SIDE.map(b => ({ ...b, hi: b.label.startsWith('Scores') })),
          okHi: true,
          sub: {
            title: 'Factor Analysis: Factor Scores（因子得分）',
            groups: [
              {
                title: '保存新变量与估计方法',
                items: [
                  { type: 'check', label: 'Save as variables（将因子得分存为新列 · 必勾！）', on: true, hi: true },
                  { type: 'radio', label: 'Method: Regression（回归法 · 默认且最常用）', on: true, hi: true },
                  { type: 'radio', label: 'Bartlett / Anderson-Rubin', on: false },
                ],
              },
              {
                title: '输出得分系数表',
                items: [
                  { type: 'check', label: 'Display factor score coefficient matrix（表 10.11）', on: true },
                ],
              },
            ],
          },
        },
        note: '点击 <code>Scores...</code>：勾选 <b><code>Save as variables</code></b>，Method 选 <b><code>Regression</code></b>，点 <code>Continue</code> 后在主对话框点击绿色 <b><code>OK</code></b> 运行！',
      },
      {
        label: '查看新增列 FAC1_1–FAC3_1',
        type: 'html',
        html: dataPreviewHtml(),
        note: '回到 Data View 拖到最右侧：SPSS 已经自动生成 <code>FAC1_1</code>、<code>FAC2_1</code>、<code>FAC3_1</code> 三列标准化因子得分（均值为 0，正值高于全国平均，负值低于平均）。',
      },
      {
        label: 'Compute 计算加权综合得分 F_total',
        type: 'dialog',
        cfg: {
          title: 'Compute Variable（Transform › Compute Variable...）',
          vars: [
            { name: 'FAC1_1', zh: '经济总量 (41.468%)', m: 'scale', hi: true },
            { name: 'FAC2_1', zh: '消费收入 (26.245%)', m: 'scale', hi: true },
            { name: 'FAC3_1', zh: '价格水平 (19.034%)', m: 'scale', hi: true },
          ],
          arrowHi: true,
          slots: [
            { label: 'Target Variable:', zh: '新综合得分列名', text: 'F_total', single: true, hi: true },
            { label: 'Numeric Expression:', zh: '按表 10.7 旋转后方差贡献率加权', text: '(41.468 * FAC1_1 + 26.245 * FAC2_1 + 19.034 * FAC3_1) / 86.747', hi: true },
          ],
          okHi: true,
        },
        note: '打开 <code>Transform 转换 › Compute Variable 计算变量...</code>：<code>Target Variable</code> 填 <code>F_total</code>，公式用表 10.7 <b>旋转后的方差贡献率</b>作权重再除以累计贡献率 <code>86.747</code>（等价于用旋转后特征根加权），点 OK 生成综合得分！',
      },
      {
        label: 'Sort Cases 降序出综合排名',
        type: 'dialog',
        cfg: {
          title: 'Sort Cases（Data › Sort Cases...）',
          vars: [
            VARS_ALL[0],
            { name: 'FAC1_1', m: 'scale' },
            { name: 'FAC2_1', m: 'scale' },
            { name: 'FAC3_1', m: 'scale' },
            { name: 'F_total', zh: '综合得分', m: 'scale', dim: true },
          ],
          arrowHi: true,
          slots: [
            { label: 'Sort by:', zh: '排序依据变量', vars: [{ name: 'F_total', zh: '综合得分', m: 'scale', hi: true }], single: true, hi: true },
          ],
          extraHtml: `<div class="spss-inline-grp">
            <div class="spss-inline-opt"><span>○</span><span>Ascending（升序 · 从小到大）</span></div>
            <div class="spss-inline-opt hi"><span>◉</span><span>Descending（降序 · 得分最高排第 1！）</span></div>
          </div>`,
          okHi: true,
        },
        note: '最后走 <code>Data 数据 › Sort Cases 排序个案...</code>：把 <code>F_total</code> 放入 <code>Sort by</code>，选 <b><code>Descending</code>（降序）</b>点 OK（也可以用 <code>Transform › Rank Cases</code> 并选 <code>Largest value</code> 直接生成排名列 <code>RF_total</code>）。大功告成！',
      },
    ],
  });

  /* ================= S5: PCA vs FA Table + Graduation Checklist ================= */
  table($('#s5Compare'), {
    head: ['Factor 子对话框', '主成分分析（PCA · 第 9 章）', '因子分析（FA · 第 10 章）'],
    rows: [
      ['<b>菜单入口</b>', '<code>Analyze › Dimension Reduction › Factor</code>', '<code>Analyze › Dimension Reduction › Factor</code>（完全相同！）'],
      ['<b>Descriptives...</b>', '看相关系数矩阵 <code>Coefficients</code>（可选勾 KMO）', '<b>必勾 <code>KMO and Bartlett\'s test of sphericity</code></b>'],
      ['<b>Extraction...</b>', 'Method 选 <code>Principal components</code>；看 <code>Scree plot</code> 与累计贡献率（常设 <code>Fixed number</code>）', 'Method 选 <code>Principal components</code>（或主轴因子/极大似然）；默认 <code>Eigenvalue &gt; 1</code> + <code>Scree plot</code>'],
      ['<b>Rotation...</b>', '<b>通常不旋转（保持 <code>None</code>）</b>，以保留第一主成分最大方差性质', '<b>强烈建议选 <code>Varimax</code> 正交旋转</b>，让载荷两极分化以便命名'],
      ['<b>Options...</b>', '默认即可', '<b>必勾 <code>Sorted by size</code> + <code>Suppress small coefficients (0.4)</code></b>'],
      ['<b>Scores...</b>', '勾 <code>Save as variables</code>（注意 SPSS 保存的 <code>FAC</code> 已标准化，教材 9.4 节乘以 √λ 即原始主成分得分）', '勾 <code>Save as variables</code> + <code>Regression</code>，再用旋转后贡献率加权求 <code>F_total</code>'],
    ],
    alignLeft: [0, 1, 2],
  });

  // Graduation checklist persisted in localStorage
  const CHK_KEY = 'spss-l8-grad-checklist';
  const CHK_ITEMS = [
    'L1 · 会在 Variable View 正确设置变量名、Type、Values 值标签与 Measure（标度/有序/名义），并导入 Excel/CSV',
    'L2 · 会用 Sort Cases、Select Cases、Compute Variable、Recode 与 Descriptives Z 标准化预处理数据',
    'L3 · 会跑 Frequencies / Descriptives / Explore / Crosstabs 卡方，并能画箱线图、散点图与直方图',
    'L4 · 会跑单样本/独立样本/配对样本 t 检验与 One-Way ANOVA（Levene 齐性检验 + LSD/Tamhane 事后比较）',
    'L5 · 会跑相关分析与 Linear 线性回归，并勾选 Collinearity diagnostics (VIF)、Durbin-Watson 与 ZRESID-ZPRED 残差图',
    'L6 · 会跑 Classify › Discriminant（留一法验证）与 Regression › Binary Logistic（读 Exp(B) 与分类表准确率）',
    'L7 · 会跑 Hierarchical Cluster（Method 勾 Z scores + Plots 勾 Dendrogram）与 K-Means（先手动生成 Z 变量 + ANOVA）',
    'L8 · 会跑 Dimension Reduction › Factor（KMO/Bartlett + 碎石图 + Varimax + 隐藏 <0.4 + 保存 FAC1_1 计算综合排名）',
  ];

  const savedChk = JSON.parse(localStorage.getItem(CHK_KEY) || '{}');
  const chkEl = $('#s5Checklist');
  const progTxt = $('#s5ProgTxt');
  const barEl = $('#s5Bar');

  function paintChecklist() {
    const doneCount = CHK_ITEMS.filter((_, i) => savedChk[i]).length;
    progTxt.textContent = `已掌握 ${doneCount} / ${CHK_ITEMS.length} 项`;
    barEl.style.width = `${(doneCount / CHK_ITEMS.length) * 100}%`;
    if (doneCount === CHK_ITEMS.length) Progress.mark('L8S5');
  }

  CHK_ITEMS.forEach((txt, i) => {
    const lab = hel('label', { class: `chk-item${savedChk[i] ? ' done-row' : ''}` }, '', chkEl);
    const cb = hel('input', { type: 'checkbox' }, null, lab);
    cb.checked = !!savedChk[i];
    hel('span', {}, txt, lab);
    cb.addEventListener('change', () => {
      savedChk[i] = cb.checked;
      lab.classList.toggle('done-row', cb.checked);
      localStorage.setItem(CHK_KEY, JSON.stringify(savedChk));
      paintChecklist();
    });
  });
  $('#s5Reset').addEventListener('click', () => {
    Object.keys(savedChk).forEach(k => delete savedChk[k]);
    localStorage.removeItem(CHK_KEY);
    $$('input[type="checkbox"]', chkEl).forEach(cb => { cb.checked = false; cb.closest('.chk-item').classList.remove('done-row'); });
    paintChecklist();
  });
  paintChecklist();

  /* ================= Exercises ================= */
  Quiz.sort($('#e1Box'), {
    prog: 'L8E1',
    zones: [
      { id: 'de', label: 'Descriptives / Extraction（安检与提取）', cls: 'a' },
      { id: 'rot', label: 'Rotation（因子旋转）', cls: 'b' },
      { id: 'sco', label: 'Scores（因子得分）', cls: 'c' },
      { id: 'opt', label: 'Options（输出美化）', cls: 'd' },
    ],
    items: [
      { text: "KMO and Bartlett's test of sphericity", zone: 'de' },
      { text: 'Scree plot（碎石图）与 Eigenvalue > 1', zone: 'de' },
      { text: 'Varimax（最大方差正交旋转）', zone: 'rot' },
      { text: 'Rotated solution（旋转后的载荷表）', zone: 'rot' },
      { text: 'Save as variables（生成 FAC1_1 等列）', zone: 'sco' },
      { text: 'Regression（回归法估计得分）', zone: 'sco' },
      { text: 'Sorted by size（按载荷大小排序）', zone: 'opt' },
      { text: 'Suppress small coefficients（隐藏 < 0.4）', zone: 'opt' },
    ],
  });

  Quiz.tf($('#e2Box'), [
    {
      s: '在 <code>Factor Analysis</code> 之前，只要原始指标单位不同（如亿元、元、%），就必须像 K-Means 那样先用 <code>Descriptives</code> 手动生成 Z 变量，否则无法分析。',
      a: false,
      why: '错！<code>Extraction...</code> 默认选 <code>Analyze: Correlation matrix</code>（相关系数矩阵），SPSS 已经<b>自动完成了标准化</b>。',
    },
    {
      s: '若输出表中 <code>KMO = 0.42</code> 且 Bartlett 球形度检验 <code>Sig. = 0.312</code>，说明变量间相关性很弱，不适合直接做因子分析。',
      a: true,
      why: '对！KMO 低于 0.5 且 Bartlett 不显著（p ≥ 0.05），安检未通过，说明指标之间缺乏共同因子结构。',
    },
    {
      s: '在 <code>Options...</code> 中勾选 <code>Sorted by size</code> 并设置 <code>Suppress small coefficients = 0.40</code>，会把小于 0.4 的载荷清零并重新计算因子得分。',
      a: false,
      why: '错！这只是<b>显示格式美化</b>（把绝对值 &lt; 0.4 的格子留白方便阅读与命名），不会改变底层数学计算或因子得分！',
    },
    {
      s: '使用 <code>Varimax</code> 正交旋转后，单个公因子的方差贡献率会重新分配，但前 m 个公因子的<b>累计方差贡献率保持不变</b>。',
      a: true,
      why: '对！正如教材表 10.7 所示，旋转前 3 个因子贡献率为 42.31%、27.99%、16.45%，旋转后变为 41.47%、26.25%、19.03%，合计始终是 86.747%。',
    },
  ], 'L8E2');

  Quiz.mcq($('#e3Box'), {
    prog: 'L8E3',
    q: '在 SPSS 的 <code>Analyze › Dimension Reduction › Factor...</code> 同一个对话框中，做“因子分析（找潜在维度并命名）”相比“纯主成分分析（PCA）”，最关键的额外勾选组合是哪一项？',
    options: [
      '把 <code>Extraction</code> 里的 <code>Correlation matrix</code> 改成 <code>Covariance matrix</code>',
      '在 <code>Descriptives</code> 勾 <code>KMO and Bartlett\'s test</code>，在 <code>Rotation</code> 选 <code>Varimax</code> 旋转，在 <code>Options</code> 勾 <code>Sorted by size</code> 与 <code>Suppress &lt; 0.4</code>',
      '必须把字符串列“地区”也选进 <code>Variables</code> 框',
      '在 <code>Scores</code> 里取消勾选 <code>Save as variables</code>',
    ],
    answer: 1,
    explain: 'PCA 通常不旋转（保持 None），而因子分析的核心目标是“解释并命名潜在公因子”，因此离不开 KMO 安检 + Varimax 旋转 + 载荷排序与隐藏小载荷。',
  });

  Quiz.parsons($('#e4Box'), {
    prog: 'L8E4',
    lines: [
      '1. 在 Factor Analysis 的 Scores... 子对话框中勾选 Save as variables（方法选 Regression）并点 OK',
      '2. 回到 Data View，确认数据表末尾已新增 FAC1_1、FAC2_1、FAC3_1 三列因子得分',
      '3. 记录输出表 Total Variance Explained 中旋转后的各因子方差贡献率（41.468%、26.245%、19.034%，累计 86.747%）',
      '4. 打开 Transform › Compute Variable，输入 Target Variable = F_total 及加权表达式并点 OK',
      '5. 打开 Data › Sort Cases，把 F_total 放入 Sort by 并选 Descending（降序），得到综合实力排名',
    ],
    explain: ' 记牢“存 FAC 列 → 查方差贡献率 → Compute 加权 → Sort 降序”四步闭环，任何综合评价题都能秒杀！',
  });

  Quiz.mcqList($('#e5Box'), [
    {
      q: '查看教材表 10.3：<code>KMO = 0.649</code>，Bartlett 球形度检验 <code>Approx. Chi-Square = 211.896, df = 28, Sig. = .000</code>。以下解读最准确的是：',
      options: [
        'KMO 未超过 0.9，因此绝对不能做因子分析',
        'KMO = 0.649（高于 0.6 门槛，勉强适合）且 Bartlett 检验 Sig. &lt; 0.001 极显著，可以继续做因子分析',
        'Bartlett 的 Sig. = .000 说明各变量完全独立，应该立刻放弃降维',
        'df = 28 说明样本量是 28 个省市',
      ],
      answer: 1,
      explain: '自由度 df = p(p−1)/2 = 8×7/2 = 28（不是样本量）；KMO > 0.6 且 Bartlett p < 0.05 即可开展因子分析。',
    },
    {
      q: '在教材表 10.10（旋转并排序后的载荷矩阵）中，<code>GDP (0.969)</code>、<code>工业企业主营业务总收入 (0.965)</code>、<code>固定资产投资 (0.925)</code>、<code>货物周转量 (0.717)</code> 四个指标在 Component 1 上载荷都很高，而在 Component 2 和 3 上绝对值均小于 0.35。这说明：',
      options: [
        '这 4 个指标应当删除，因为它们载荷太高了',
        'Component 1 高度浓缩了地区经济总量与投资物流信息，可命名为“经济发展总量因子”',
        '这 4 个指标共同度一定小于 0.5',
        '必须再做一次 K-Means 才能给 Component 1 命名',
      ],
      answer: 1,
      explain: '载荷绝对值越接近 1，说明该指标与该公因子的绑定越紧密，这正是给公因子赋予业务含义的直接依据！',
    },
  ], 'L8E5');
})();
