// lesson7.js — SPSS Lesson 7: Hierarchical Cluster & K-Means Cluster (Ch. 7.6, Ex 7.4 & 7.5)

(() => {
  const VARS_RAW = [
    { name: '地区', zh: '省市名', m: 'nominal' },
    { name: '人均GDP', zh: '元/人', m: 'scale' },
    { name: '财政收入', zh: '亿元', m: 'scale' },
    { name: '固定资产投资', zh: '亿元', m: 'scale' },
    { name: '年末总人口', zh: '万人', m: 'scale' },
    { name: '人均消费支出', zh: '元', m: 'scale' },
    { name: '社会消费品零售总额', zh: '亿元', m: 'scale' },
  ];
  const NUM_VARS = VARS_RAW.slice(1);
  const Z_VARS = NUM_VARS.map(v => ({ name: 'Z' + v.name, zh: '标准化', m: 'scale' }));

  const H_SIDE = [
    { label: 'Statistics... 统计' },
    { label: 'Plots... 图' },
    { label: 'Method... 方法' },
    { label: 'Save... 保存' },
  ];

  /* ================= S1: Hierarchical Cluster Main Dialog ================= */
  SpssUI.walkthrough($('#s1Walk'), {
    prog: 'L7S1',
    steps: [
      {
        label: '打开菜单',
        type: 'menu',
        cfg: {
          topMenu: 'Analyze',
          path: 'Analyze › Classify › Hierarchical Cluster...',
          columns: [
            [
              { en: 'Descriptive Statistics', zh: '描述统计', arrow: true },
              { en: 'Compare Means and Proportions', zh: '比较平均值和比例', arrow: true },
              { en: 'Correlate', zh: '相关', arrow: true },
              { en: 'Regression', zh: '回归', arrow: true },
              { en: 'Classify', zh: '分类', hi: true, arrow: true, sep: true },
              { en: 'Dimension Reduction', zh: '降维', arrow: true },
            ],
            [
              { en: 'TwoStep Cluster...', zh: '二阶聚类' },
              { en: 'K-Means Cluster...', zh: 'K-均值聚类' },
              { en: 'Hierarchical Cluster...', zh: '系统聚类', hi: true },
              { en: 'Discriminant...', zh: '判别分析', sep: true },
            ],
          ],
        },
        note: '依次点击顶部菜单栏 <code>Analyze 分析</code> › <code>Classify 分类</code> › <code>Hierarchical Cluster 系统聚类...</code>。所有聚类和判别分析都集中在 <code>Classify</code> 子菜单下。',
      },
      {
        label: '放入变量与标签',
        type: 'dialog',
        cfg: {
          title: 'Hierarchical Cluster Analysis（系统聚类分析）',
          vars: [
            { ...VARS_RAW[0], dim: true },
            ...NUM_VARS.map(v => ({ ...v, dim: true })),
          ],
          arrowHi: true,
          slots: [
            { label: 'Variable(s):', zh: '参与聚类的指标', vars: NUM_VARS.map(v => ({ ...v, hi: true })), hi: true },
            { label: 'Label Cases by:', zh: '个案标注依据', vars: [{ ...VARS_RAW[0], hi: true }], single: true, hi: true },
          ],
          sideBtns: H_SIDE,
        },
        note: '把 6 项数值型经济指标选入 <code>Variable(s)</code>；把字符串变量 <code>地区</code> 选入下方的 <code>Label Cases by</code>，这样输出表格和树状图就会直接标出“北京、上海、江苏…”。',
      },
      {
        label: '选择 Q 型 vs R 型',
        type: 'dialog',
        cfg: {
          title: 'Hierarchical Cluster Analysis（系统聚类分析）',
          vars: VARS_RAW.map(v => ({ ...v, dim: true })),
          slots: [
            { label: 'Variable(s):', zh: '参与聚类的指标', vars: NUM_VARS },
            { label: 'Label Cases by:', zh: '个案标注依据', vars: [VARS_RAW[0]], single: true },
          ],
          extraHtml: `<div class="spss-inline-grp">
            <div class="gt">Cluster（聚类对象）</div>
            <div class="spss-inline-opt hi"><span>◉</span><span>Cases 个案（Q 型聚类 · 对 31 个省份分群，默认）</span></div>
            <div class="spss-inline-opt"><span>○</span><span>Variables 变量（R 型聚类 · 对 6 个指标归类）</span></div>
          </div>
          <div class="spss-inline-grp">
            <div class="gt">Display（输出内容）</div>
            <div class="spss-inline-opt"><span>☑</span><span>Statistics 统计</span>&emsp;<span>☑</span><span>Plots 图（默认全勾）</span></div>
          </div>`,
          sideBtns: H_SIDE,
        },
        note: '在 <code>Cluster</code> 组中保持默认 <b><code>Cases</code>（Q 型样品聚类）</b>，即把 31 个省市分成几类；如果想把相似的“指标”归并到一起，才切换为 <code>Variables</code>（R 型变量聚类）。',
      },
    ],
  });

  /* ================= S2: Hierarchical Sub-dialogs & Ex 7.4 Output ================= */
  const s2OutHtml = () => `
    <div class="spss-win">
      <div class="spss-title"><span class="dots"><i></i><i></i><i></i></span>SPSS Output Viewer · 例 7.4 系统聚类关键输出（点击黄色高亮格看解读）<span class="sub">Ward's Method + Z scores</span></div>
      <div class="spss-viewer">
        <div class="spss-vtree">
          <div class="on">▸ Hierarchical Cluster</div>
          <div>&nbsp;&nbsp;Agglomeration Schedule</div>
          <div>&nbsp;&nbsp;Cluster Membership</div>
          <div>&nbsp;&nbsp;Dendrogram (Ward)</div>
        </div>
        <div class="spss-vmain">
          <div style="font-weight:700;margin-bottom:6px">表 7.24 凝聚状态表（Agglomeration Schedule · 首尾关键步骤节选）</div>
          <table class="spss-out">
            <thead>
              <tr><th>Stage</th><th>Cluster 1</th><th>Cluster 2</th><th>Coefficients</th><th>Next Stage</th></tr>
            </thead>
            <tbody>
              <tr>
                <td>1</td><td>29 (青海)</td><td>30 (宁夏)</td>
                <td data-exp="<b>第 1 步合并（Coefficients = 0.009）：</b>青海与宁夏在 6 项标准化指标上距离最近，最先合并成第 1 个小类。Ward 法下 Coefficients 表示合并后离差平方和的累积增量。">0.009</td>
                <td>2</td>
              </tr>
              <tr>
                <td>2</td><td>21 (海南)</td><td>29 (含宁夏)</td><td>0.037</td><td>17</td>
              </tr>
              <tr><td colspan="5" style="text-align:center;color:var(--muted)">…… 中间步骤省略（第 3–26 步平滑增长） ……</td></tr>
              <tr>
                <td>27</td><td>3 (河北类)</td><td>5 (内蒙类)</td>
                <td data-exp="<b>第 27 步（Coefficients = 39.440，剩余 4 类）：</b>此时全国 31 省市恰好聚成 4 大类，离差平方和增量仍相对可控。">39.440</td>
                <td>28</td>
              </tr>
              <tr>
                <td>28</td><td>3 (第2类)</td><td>4 (第3类)</td>
                <td data-exp="<b>第 28 步（突增到 70.103！）：</b>强行从 4 类并成 3 类时，误差系数骤增 +30.66，说明这两类差异已经较大——这就是“肘部”信号，提示<b>分成 4 类最合理</b>！">70.103</td>
                <td>30</td>
              </tr>
              <tr>
                <td>29</td><td>1 (京津沪)</td><td>10 (苏鲁粤)</td>
                <td data-exp="<b>第 29 步（114.585）：</b>把“京津沪”与“苏鲁粤”强行并类，增量再飙升 +44.48。">114.585</td>
                <td>30</td>
              </tr>
              <tr>
                <td>30</td><td>1</td><td>3</td>
                <td data-exp="<b>第 30 步（180.000）：</b>所有 31 个省市最终合成 1 个总类。注意 31 个样本×6 个 Z 标准化变量的总离差平方和恰好为 30×6 = 180.000！">180.000</td>
                <td>0</td>
              </tr>
            </tbody>
          </table>

          <div class="dendro-box">
            <div style="font-weight:700;margin-bottom:4px;font-family:var(--sans)">图 7.16 树状图（Dendrogram · 0–25 相对距离标尺示意，纵切线选在 5–10 之间得 4 类）</div>
            <pre style="margin:0;line-height:1.45">Rescaled Distance:  0     5    10    15    20    25
                    +-----+-----+-----+-----+-----+
  第1类 (3): 京津沪 ──┐           │
                      ├───────────┴─────────┐
  第4类 (3): 苏鲁粤 ──┘                     │
                                            ├────── 总类
  第2类(10): 浙闽冀辽豫鄂湘皖川蒙 ──┐       │
                                    ├───────┘
  第3类(15): 晋吉黑赣桂琼渝云贵藏陕甘青宁新 ─┘
                          ▲ 在此处画竖线切断 4 条横线 → 得到 4 类</pre>
          </div>
          <div id="s2ExpMsg" class="msg info" style="margin-top:8px">👆 点击上方表格中任意黄色高亮单元格，查看凝聚状态表读数技巧。</div>
        </div>
      </div>
    </div>`;

  SpssUI.walkthrough($('#s2Walk'), {
    prog: 'L7S2',
    steps: [
      {
        label: 'Method：Ward 法与 Z 标准化',
        type: 'dialog',
        cfg: {
          title: 'Hierarchical Cluster Analysis',
          vars: VARS_RAW.map(v => ({ ...v, dim: true })),
          slots: [
            { label: 'Variable(s):', vars: NUM_VARS },
            { label: 'Label Cases by:', vars: [VARS_RAW[0]], single: true },
          ],
          sideBtns: H_SIDE.map(b => ({ ...b, hi: b.label.startsWith('Method') })),
          sub: {
            title: 'Hierarchical Cluster Analysis: Method（方法）',
            groups: [
              {
                title: 'Cluster Method（类间距离法）',
                items: [
                  { type: 'select', label: '下拉选择', value: "Ward's method", hi: true },
                  { type: 'radio', label: '默认是 Between-groups linkage（组间联接）', on: false },
                ],
              },
              {
                title: 'Measure（样品间距离）',
                items: [
                  { type: 'radio', label: 'Interval（连续变量）', on: true },
                  { type: 'select', label: '距离公式', value: 'Squared Euclidean distance', hi: true },
                ],
              },
              {
                title: 'Transform Values（关键防踩坑！）',
                items: [
                  { type: 'select', label: 'Standardize', value: 'Z scores', hi: true },
                  { type: 'radio', label: 'By: Variable（按变量列标准化）', on: true, hi: true },
                ],
              },
            ],
          },
        },
        note: '点击 <code>Method...</code>：① <code>Cluster Method</code> 选 <code>Ward\'s method</code>（或保留默认 <code>Between-groups linkage</code>）；② <code>Interval</code> 保持 <code>Squared Euclidean distance</code>；③ <b>最关键一步：<code>Transform Values → Standardize</code> 必须从 None 改成 <code>Z scores</code></b>，消除量纲差异！',
      },
      {
        label: 'Statistics：输出凝聚表与分类',
        type: 'dialog',
        cfg: {
          title: 'Hierarchical Cluster Analysis',
          vars: VARS_RAW.map(v => ({ ...v, dim: true })),
          slots: [
            { label: 'Variable(s):', vars: NUM_VARS },
            { label: 'Label Cases by:', vars: [VARS_RAW[0]], single: true },
          ],
          sideBtns: H_SIDE.map(b => ({ ...b, hi: b.label.startsWith('Statistics') })),
          sub: {
            title: 'Hierarchical Cluster Analysis: Statistics（统计）',
            groups: [
              {
                title: '基本输出',
                items: [
                  { type: 'check', label: 'Agglomeration schedule（凝聚状态表）', on: true, hi: true },
                  { type: 'check', label: 'Proximity matrix（距离矩阵，样本多时不建议勾）', on: false },
                ],
              },
              {
                title: 'Cluster Membership（输出窗口中显示类别）',
                items: [
                  { type: 'radio', label: 'None', on: false },
                  { type: 'radio', label: 'Single solution（指定单一类数）', on: false },
                  { type: 'radio', label: 'Range of solutions（类数范围）', on: true, hi: true },
                  { type: 'input', label: 'Minimum / Maximum', value: '2  到  4', hi: true },
                ],
              },
            ],
          },
        },
        note: '点击 <code>Statistics...</code>：保持勾选 <code>Agglomeration schedule</code>；在 <code>Cluster Membership</code> 选 <code>Range of solutions</code> 填 <code>2</code> 到 <code>4</code>，输出窗口就会列出表 7.25（各省在分 2/3/4 类时的归属）。',
      },
      {
        label: 'Plots：勾选树状图 Dendrogram',
        type: 'dialog',
        cfg: {
          title: 'Hierarchical Cluster Analysis',
          vars: VARS_RAW.map(v => ({ ...v, dim: true })),
          slots: [
            { label: 'Variable(s):', vars: NUM_VARS },
            { label: 'Label Cases by:', vars: [VARS_RAW[0]], single: true },
          ],
          sideBtns: H_SIDE.map(b => ({ ...b, hi: b.label.startsWith('Plots') })),
          sub: {
            title: 'Hierarchical Cluster Analysis: Plots（图）',
            groups: [
              {
                title: '核心图形',
                items: [
                  { type: 'check', label: 'Dendrogram（树状图 · 默认未勾，务必手动勾上！）', on: true, hi: true },
                ],
              },
              {
                title: 'Icicle（冰柱图）',
                items: [
                  { type: 'radio', label: 'All clusters（默认）', on: true },
                  { type: 'radio', label: 'None（不想看冰柱图可改选此项）', on: false },
                ],
              },
            ],
          },
        },
        note: '点击 <code>Plots...</code>：<b>必须手动勾选 <code>Dendrogram</code></b>！SPSS 默认只画难读的冰柱图（Icicle），不勾 Dendrogram 就看不到树状图。',
      },
      {
        label: 'Save：保存类别列并点 OK',
        type: 'dialog',
        cfg: {
          title: 'Hierarchical Cluster Analysis',
          vars: VARS_RAW.map(v => ({ ...v, dim: true })),
          slots: [
            { label: 'Variable(s):', vars: NUM_VARS },
            { label: 'Label Cases by:', vars: [VARS_RAW[0]], single: true },
          ],
          sideBtns: H_SIDE.map(b => ({ ...b, hi: b.label.startsWith('Save') })),
          okHi: true,
          sub: {
            title: 'Hierarchical Cluster Analysis: Save（保存新变量）',
            groups: [
              {
                title: 'Cluster Membership（写入数据视图末尾）',
                items: [
                  { type: 'radio', label: 'None', on: false },
                  { type: 'radio', label: 'Single solution（如只存 4 类 → CLU4_1）', on: false },
                  { type: 'radio', label: 'Range of solutions（存 2–4 类 → CLU4_1..CLU2_1）', on: true, hi: true },
                  { type: 'input', label: 'Minimum / Maximum', value: '2  到  4', hi: true },
                ],
              },
            ],
          },
        },
        note: '点击 <code>Save...</code>：选 <code>Single solution</code>（如填 4）或 <code>Range of solutions</code>（填 2 到 4），点 <code>Continue</code> 回到主对话框再点绿色 <b><code>OK</code></b>。SPSS 会在数据表末尾自动生成 <code>CLU4_1</code>、<code>CLU3_1</code>、<code>CLU2_1</code> 列！',
      },
      {
        label: '读例 7.4 输出表与树状图',
        type: 'html',
        html: s2OutHtml(),
        onRender(stage) {
          bindExplain(stage, $('#s2ExpMsg', stage));
        },
        note: '系统聚类怎么定“分几类”？一看表 7.24 <code>Coefficients</code> 从哪一步开始<b>突然跳升</b>（第 27 步 39.440 → 第 28 步 70.103），二看树状图最长的水平线区间画竖线切开，本例分成 4 类清晰合理。',
      },
    ],
  });

  /* ================= S3: K-Means Cluster (Ex 7.5) ================= */
  const K_SIDE = [
    { label: 'Iterate... 迭代' },
    { label: 'Save... 保存' },
    { label: 'Options... 选项' },
  ];

  const s3OutHtml = () => `
    <div class="spss-win">
      <div class="spss-title"><span class="dots"><i></i><i></i><i></i></span>SPSS Output Viewer · 例 7.5 K-Means 最终聚类中心与 ANOVA 表（点击黄色格解读）<span class="sub">k = 4 · 3 次迭代收敛</span></div>
      <div class="spss-viewer">
        <div class="spss-vtree">
          <div class="on">▸ Quick Cluster</div>
          <div>&nbsp;&nbsp;Initial Cluster Centers</div>
          <div>&nbsp;&nbsp;Iteration History</div>
          <div>&nbsp;&nbsp;Final Cluster Centers</div>
          <div>&nbsp;&nbsp;ANOVA</div>
        </div>
        <div class="spss-vmain">
          <div style="font-weight:700;margin-bottom:6px">表 7.30 最终聚类中心（Final Cluster Centers · 各指标 Z 均值）</div>
          <table class="spss-out">
            <thead>
              <tr><th class="l">标准化变量</th><th>Cluster 1<br><span class="muted" style="font-weight:400">(苏鲁粤·3)</span></th><th>Cluster 2<br><span class="muted" style="font-weight:400">(京津沪·3)</span></th><th>Cluster 3<br><span class="muted" style="font-weight:400">(中部沿海·9)</span></th><th>Cluster 4<br><span class="muted" style="font-weight:400">(西部东北·16)</span></th><th>ANOVA F / Sig.</th></tr>
            </thead>
            <tbody>
              <tr>
                <td class="l">Zscore(人均GDP)</td><td>0.864</td>
                <td data-exp="<b>第 2 类（京津沪）人均 GDP 达 +2.274 个标准差：</b>显著高于全国均值，同时总人口为负值（-0.844），典型“高人均、高消费直辖市”画像。">2.274</td>
                <td>-0.101</td><td>-0.531</td>
                <td data-exp="<b>F = 26.347, Sig. = .000：</b>说明人均 GDP 在 4 个类别之间存在极显著差异，该指标对分群贡献很大。">26.347 / .000</td>
              </tr>
              <tr>
                <td class="l">Zscore(财政收入)</td>
                <td data-exp="<b>第 1 类（江苏、山东、广东）总量全面领跑：</b>财政收入 +2.322、固投 +2.006、零售总额 +2.383、人口 +1.823，属于“经济体量超级大省”。">2.322</td>
                <td>0.761</td><td>0.124</td><td>-0.648</td><td>42.535 / .000</td>
              </tr>
              <tr>
                <td class="l">Zscore(固定资产投资)</td><td>2.006</td><td>-0.795</td><td>0.674</td><td>-0.606</td><td>35.570 / .000</td>
              </tr>
              <tr>
                <td class="l">Zscore(年末总人口)</td><td>1.823</td><td>-0.844</td><td>0.704</td><td>-0.579</td><td>24.486 / .000</td>
              </tr>
              <tr>
                <td class="l">Zscore(居民消费水平)</td><td>0.460</td>
                <td data-exp="<b>第 2 类居民消费水平 +2.434：</b>所有指标中最高的一项，与人均 GDP 一起把京津沪从其他省份清晰拉出。">2.434</td>
                <td>-0.047</td><td>-0.516</td><td>27.905 / .000</td>
              </tr>
              <tr>
                <td class="l">Zscore(社会消费品零售总额)</td><td>2.383</td><td>-0.142</td><td>0.473</td>
                <td data-exp="<b>第 4 类（16 省）全部 6 项 Z 均值均为负：</b>位于全国平均线以下，说明经济体量与人均消费均处于相对欠发达梯队。">-0.686</td>
                <td data-exp="<b>F = 71.625, Sig. = .000：</b>6 项指标中 F 值最大，说明“社会消费品零售总额”区分 4 类省份的能力最强。">71.625 / .000</td>
              </tr>
            </tbody>
          </table>
          <div id="s3ExpMsg" class="msg info" style="margin-top:8px">👆 点击黄色高亮格子，看如何结合 Final Cluster Centers 给每个类起名字、以及怎么看 ANOVA 表。</div>
        </div>
      </div>
    </div>`;

  SpssUI.walkthrough($('#s3Walk'), {
    prog: 'L7S3',
    steps: [
      {
        label: '前置：Descriptives 生成 Z 变量',
        type: 'dialog',
        cfg: {
          title: 'Descriptives（描述 · 前置必做 Z 标准化！）',
          vars: [{ ...VARS_RAW[0] }, ...NUM_VARS.map(v => ({ ...v, dim: true }))],
          slots: [
            { label: 'Variable(s):', zh: '需要标准化的 6 项指标', vars: NUM_VARS },
          ],
          extraHtml: `<div class="spss-inline-grp">
            <div class="spss-inline-opt hi"><span>☑</span><span>Save standardized values as variables（将标准化得分另存为变量）</span></div>
          </div>`,
          sideBtns: [{ label: 'Options... 选项' }],
          okHi: true,
        },
        note: '<b>第 0 步（千万别漏！）：</b>先走 <code>Analyze › Descriptive Statistics › Descriptives...</code>，选入 6 项指标并勾选左下角 <b><code>Save standardized values as variables</code></b>，点 OK。数据表末尾会自动多出 <code>Z人均GDP</code> 等 6 列标准化变量。',
      },
      {
        label: '打开 K-Means 菜单',
        type: 'menu',
        cfg: {
          topMenu: 'Analyze',
          path: 'Analyze › Classify › K-Means Cluster...',
          columns: [
            [
              { en: 'Descriptive Statistics', zh: '描述统计', arrow: true },
              { en: 'Compare Means and Proportions', zh: '比较平均值和比例', arrow: true },
              { en: 'Regression', zh: '回归', arrow: true },
              { en: 'Classify', zh: '分类', hi: true, arrow: true, sep: true },
              { en: 'Dimension Reduction', zh: '降维', arrow: true },
            ],
            [
              { en: 'TwoStep Cluster...', zh: '二阶聚类' },
              { en: 'K-Means Cluster...', zh: 'K-均值聚类', hi: true },
              { en: 'Hierarchical Cluster...', zh: '系统聚类' },
              { en: 'Discriminant...', zh: '判别分析', sep: true },
            ],
          ],
        },
        note: '生成 <code>Z变量</code> 后，点击 <code>Analyze 分析</code> › <code>Classify 分类</code> › <code>K-Means Cluster K-均值聚类...</code>。',
      },
      {
        label: '放入 Z 变量并指定类数 k',
        type: 'dialog',
        cfg: {
          title: 'K-Means Cluster Analysis（K-均值聚类）',
          vars: [
            { ...VARS_RAW[0], dim: true },
            ...NUM_VARS.slice(0, 2).map(v => ({ ...v, zh: '原始列·别选!' })),
            ...Z_VARS.map(v => ({ ...v, dim: true })),
          ],
          arrowHi: true,
          slots: [
            { label: 'Variables:', zh: '只放 Z 标准化变量！', vars: Z_VARS.map(v => ({ ...v, hi: true })), hi: true },
            { label: 'Label Cases by:', zh: '个案标注依据', vars: [{ ...VARS_RAW[0], hi: true }], single: true, hi: true },
          ],
          extraHtml: `<div class="spss-inline-grp">
            <div class="spss-inline-opt hi"><span>▸</span><span>Number of Clusters（聚类数 k）：<span class="valbox">4</span></span></div>
            <div class="spss-inline-opt"><span>◉</span><span>Method: Iterate and classify（迭代与分类，默认）</span></div>
          </div>`,
          sideBtns: K_SIDE,
        },
        note: '将 <b>6 个 <code>Z</code> 开头的标准化变量</b>选入 <code>Variables</code>（别选原始列！），<code>地区</code> 选入 <code>Label Cases by</code>，在 <code>Number of Clusters</code> 填入 <code>4</code>。',
      },
      {
        label: 'Iterate 与 Save 设置',
        type: 'dialog',
        cfg: {
          title: 'K-Means Cluster Analysis',
          vars: NUM_VARS.slice(0, 2),
          slots: [
            { label: 'Variables:', vars: Z_VARS },
            { label: 'Label Cases by:', vars: [VARS_RAW[0]], single: true },
          ],
          sideBtns: K_SIDE.map(b => ({ ...b, hi: b.label.startsWith('Iterate') || b.label.startsWith('Save') })),
          sub: {
            title: 'Iterate...（迭代） & Save...（保存）子对话框',
            groups: [
              {
                title: 'Iterate...（迭代控制）',
                items: [
                  { type: 'input', label: 'Maximum Iterations（最大迭代次数）', value: '10 (大样本可设 50)', hi: true },
                  { type: 'input', label: 'Convergence Criterion（收敛标准）', value: '0', on: true },
                ],
              },
              {
                title: 'Save...（保存结果列到数据视图）',
                items: [
                  { type: 'check', label: 'Cluster membership（保存类别 → QCL_1）', on: true, hi: true },
                  { type: 'check', label: 'Distance from cluster center（到类中心距离 → QCL_2）', on: true, hi: true },
                ],
              },
            ],
          },
        },
        note: '在 <code>Iterate...</code> 可把最大迭代次数从默认 10 调大（如 30–50，避免大样本未收敛）；在 <code>Save...</code> 勾选 <b><code>Cluster membership</code></b> 和 <b><code>Distance from cluster center</code></b>，结果会写入数据表末尾的 <code>QCL_1</code> 和 <code>QCL_2</code> 列。',
      },
      {
        label: 'Options 勾 ANOVA 并点 OK',
        type: 'dialog',
        cfg: {
          title: 'K-Means Cluster Analysis',
          vars: NUM_VARS.slice(0, 2),
          slots: [
            { label: 'Variables:', vars: Z_VARS },
            { label: 'Label Cases by:', vars: [VARS_RAW[0]], single: true },
          ],
          sideBtns: K_SIDE.map(b => ({ ...b, hi: b.label.startsWith('Options') })),
          okHi: true,
          sub: {
            title: 'K-Means Cluster Analysis: Options（选项）',
            groups: [
              {
                title: 'Statistics（输出统计表）',
                items: [
                  { type: 'check', label: 'Initial cluster centers（初始聚类中心）', on: true },
                  { type: 'check', label: 'ANOVA table（方差分析表 · 必勾！）', on: true, hi: true },
                  { type: 'check', label: 'Cluster information for each case（输出每个省的类别）', on: true },
                ],
              },
            ],
          },
        },
        note: '点击 <code>Options...</code>：勾选 <b><code>ANOVA table</code></b>（检验各指标在不同类别间的差异是否显著），点 <code>Continue</code> 后在主对话框点击绿色 <b><code>OK</code></b> 运行！',
      },
      {
        label: '读例 7.5 Final Cluster Centers',
        type: 'html',
        html: s3OutHtml(),
        onRender(stage) {
          bindExplain(stage, $('#s3ExpMsg', stage));
        },
        note: '先看 <code>Iteration History</code> 确认中心变化已归 <code>0.000</code>（例 7.5 仅 3 次迭代即收敛），再看 <b><code>Final Cluster Centers</code></b> 给每类贴业务标签，并用 <b><code>ANOVA</code></b> 表的 F 值和 Sig. 佐证分群区分度。',
      },
    ],
  });

  /* ================= S4: Comparison Table ================= */
  table($('#s4Table'), {
    head: ['对比维度', '系统聚类（Hierarchical Cluster）', 'K-Means 快速聚类（K-Means Cluster）'],
    rows: [
      ['<b>菜单路径</b>', '<code>Analyze › Classify › Hierarchical Cluster</code>', '<code>Analyze › Classify › K-Means Cluster</code>'],
      ['<b>适用样本量</b>', '中小样本（通常 <code>n ≤ 100</code>）', '中大样本（<code>n &gt; 100</code> 甚至上万条）'],
      ['<b>是否预先指定 k</b>', '不需要，一次给出 1 到 n 类的完整谱系', '<b>必须预先填好 <code>Number of Clusters</code></b>'],
      ['<b>Z 标准化位置</b>', '自带！在 <code>Method... → Transform Values → Z scores</code>', '<b>没有自带！</b>必须先走 <code>Descriptives</code> 生成 <code>Z变量</code>'],
      ['<b>核心图形/验证表</b>', '<code>Plots... → Dendrogram</code>（树状图）+ 凝聚表', '<code>Options... → ANOVA table</code> + 最终聚类中心表'],
      ['<b>Save 生成列名</b>', '<code>CLU4_1</code>（4 类方案）等', '<code>QCL_1</code>（类别）、<code>QCL_2</code>（到类中心距离）'],
    ],
    alignLeft: [0, 1, 2],
  });

  /* ================= Exercises ================= */
  Quiz.sort($('#e1Box'), {
    prog: 'L7E1',
    zones: [
      { id: 'h', label: '系统聚类（Hierarchical Cluster）', cls: 'a' },
      { id: 'k', label: 'K-Means 快速聚类（K-Means Cluster）', cls: 'b' },
    ],
    items: [
      { text: "Method... → Ward's method", zone: 'h' },
      { text: 'Plots... → Dendrogram（树状图）', zone: 'h' },
      { text: 'Method... → Transform Values → Z scores', zone: 'h' },
      { text: 'Cluster: Cases（Q型）vs Variables（R型）', zone: 'h' },
      { text: 'Number of Clusters（手动填 k）', zone: 'k' },
      { text: 'Iterate... → Maximum Iterations', zone: 'k' },
      { text: 'Options... → ANOVA table', zone: 'k' },
      { text: 'Save... → Distance from cluster center', zone: 'k' },
    ],
  });

  Quiz.mcq($('#e2Box'), {
    prog: 'L7E2',
    q: '在 SPSS 里对量纲不同的 6 项经济指标做聚类分析，关于 Z-score 标准化的操作，哪一项完全正确？',
    options: [
      '两种聚类都在 <code>Method... → Transform Values</code> 里勾选 <code>Z scores</code> 即可。',
      '系统聚类可在 <code>Method... → Transform Values</code> 选 <code>Z scores</code>；而 K-Means 没有自带标准化选项，必须先通过 <code>Descriptives</code> 勾选 <code>Save standardized values as variables</code> 生成 Z 变量再放进 K-Means。',
      '两种聚类都会像因子分析一样默认基于相关矩阵自动标准化，无需任何设置。',
      'K-Means 在 <code>Options...</code> 里勾选 <code>Z scores</code>，系统聚类需要提前用 <code>Descriptives</code> 标准化。',
    ],
    answer: 1,
    explain: '这是聚类上机最高频的考点和踩坑点：Hierarchical 自带 <code>Transform Values → Z scores</code>，而 K-Means 必须先在 <code>Descriptives</code> 生成 <code>Z变量</code>。',
  });

  Quiz.tf($('#e3Box'), [
    {
      s: '跑系统聚类时，只要在主对话框勾了 <code>Display: Plots</code>，SPSS 就会自动输出树状图（Dendrogram），不需要点进 <code>Plots...</code> 子对话框。',
      a: false,
      why: '错！SPSS 默认只勾了 <code>Icicle</code>（冰柱图），<b>默认不勾 <code>Dendrogram</code></b>，必须点进 <code>Plots...</code> 手动勾选。',
    },
    {
      s: '在系统聚类的 <code>Save...</code> 中选 <code>Single solution = 4</code> 并运行后，SPSS 会在数据视图末尾新增一列类别变量（如 <code>CLU4_1</code>），可直接拿去做单因素方差分析。',
      a: true,
      why: '对！<code>Statistics...</code> 只在输出窗口打印分类表，而 <code>Save...</code> 会真正把类别写回数据表。',
    },
    {
      s: '如果想对 6 个经济指标（变量本身）而不是 31 个省份做聚类，在系统聚类主对话框的 <code>Cluster</code> 组里应把 <code>Cases</code> 改成 <code>Variables</code>（R 型聚类）。',
      a: true,
      why: '对！<code>Cases</code> = Q 型样品聚类，<code>Variables</code> = R 型变量聚类。',
    },
    {
      s: 'K-Means 聚类的 <code>ANOVA table</code> 输出里，如果所有变量的 <code>Sig.</code> 都小于 0.05，说明这些变量在不同类别之间的差异显著，分群有较好区分度。',
      a: true,
      why: '对！同时 F 值越大的指标（如例 7.5 的社会消费品零售总额 F = 71.625），区分各类别的贡献越突出。',
    },
  ], 'L7E3');

  Quiz.mcqList($('#e4Box'), [
    {
      q: '在例 7.4 系统聚类表 7.24（Agglomeration Schedule）中，第 27 步到第 30 步的 <code>Coefficients</code> 依次为 <code>39.440 → 70.103 → 114.585 → 180.000</code>。从哪一步开始系数出现首次明显跳升，从而支持将 31 省分成 4 类？',
      options: [
        '第 1 步（0.009 → 0.037）',
        '第 27 步并到第 28 步（39.440 突增至 70.103，即从 4 类强行并成 3 类时）',
        '第 29 步并到第 30 步（114.585 → 180.000）',
        '无法从 Coefficients 判断，只能随便猜',
      ],
      answer: 1,
      explain: '31 个样本经历 27 次合并后恰好剩下 31 − 27 = 4 类；第 28 步要把 4 类并成 3 类时系数骤增 +30.66，因此停在 4 类最合适。',
    },
    {
      q: '在例 7.5 K-Means 的 <code>Final Cluster Centers</code>（表 7.30）中，Cluster 2 在 <code>Zscore(人均GDP) = +2.274</code>、<code>Zscore(居民消费水平) = +2.434</code>，而 <code>Zscore(年末总人口) = -0.844</code>。这一类最可能是哪组省市？',
      options: [
        '江苏、山东、广东（人口与经济总量超级大省）',
        '北京、天津、上海（高人均 GDP、高消费水平的直辖市）',
        '西藏、青海、宁夏（西部欠发达省区）',
        '河南、四川、湖北（人口大省）',
      ],
      answer: 1,
      explain: '正的超大 Z 值说明远高于全国均值，负值说明低于全国均值——人均极高、总人口偏少正是京津沪三市的鲜明特征。',
    },
  ], 'L7E4');

  Quiz.parsons($('#e5Box'), {
    prog: 'L7E5',
    lines: [
      '1. Analyze › Descriptive Statistics › Descriptives...，勾选 Save standardized values as variables 生成 Z 变量',
      '2. Analyze › Classify › K-Means Cluster... 打开快速聚类主对话框',
      '3. 将 Z 开头的标准化变量选入 Variables，将“地区”选入 Label Cases by，在 Number of Clusters 填 4',
      '4. 在 Iterate... 确认最大迭代次数，在 Save... 勾选 Cluster membership 与 Distance from cluster center',
      '5. 在 Options... 勾选 ANOVA table 与 Initial cluster centers，点击 OK 查看最终聚类中心与方差分析表',
    ],
    explain: ' 记住核心口诀：先做 Z 标准化，再进 K-Means 放 Z 变量、定 k 值、勾 Save 与 ANOVA！',
  });
})();
