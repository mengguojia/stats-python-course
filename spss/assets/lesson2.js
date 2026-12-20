// lesson2.js — SPSS Lesson 2: Data Editing & Preprocessing
'use strict';

/* ==================== §1: Sort Cases & Select Cases Walkthrough + Interactive Preview ==================== */
(() => {
  const VARS = [
    { name: 'id', zh: '编号', m: 'nominal' },
    { name: 'gender', zh: '性别', m: 'nominal' },
    { name: 'edu', zh: '学历', m: 'ordinal' },
    { name: 'salary', zh: '当前工资', m: 'scale', hi: true },
    { name: 'jobcat', zh: '岗位', m: 'nominal' },
  ];

  SpssUI.walkthrough($('#wtSortSelect'), {
    steps: [
      {
        label: '菜单：数据排序 Sort Cases',
        type: 'menu',
        cfg: {
          topMenu: 'Data',
          path: 'Data 数据 › Sort Cases 排序个案...',
          columns: [
            [
              { en: 'Define Variable Properties...', zh: '定义变量属性' },
              { en: 'Sort Cases...', zh: '排序个案', hi: true, sep: true },
              { en: 'Transpose...', zh: '转置' },
              { en: 'Aggregate...', zh: '汇总' },
              { en: 'Split File...', zh: '拆分文件', sep: true },
              { en: 'Select Cases...', zh: '选择个案' },
            ],
          ],
        },
        note: '要按工资从低到高（或从高到低）重排行顺序，点击 <code>Data › Sort Cases...</code>。注意：如果只想生成排名新列（秩 <code>Rsalary</code>）而不打乱原行顺序，应改走 <code>Transform › Rank Cases...</code>（附录 A.3.1）。',
      },
      {
        label: 'Sort Cases 对话框设置',
        type: 'dialog',
        cfg: {
          title: 'Sort Cases（排序个案）',
          vars: VARS.map(v => v.name === 'salary' ? { ...v, dim: true, hi: false } : v),
          slots: [
            { label: 'Sort by', zh: '排序依据', vars: [{ name: 'salary', zh: '当前工资 (A)', m: 'scale', hi: true }], hi: true },
          ],
          arrowHi: 0,
          sub: {
            title: 'Sort Order 排序方向与保存选项',
            groups: [
              {
                title: 'Sort Order（排序顺序）',
                items: [
                  { type: 'radio', label: 'Ascending（升序：从小到大，默认）', on: true, hi: true },
                  { type: 'radio', label: 'Descending（降序：从大到小）', on: false },
                ],
              },
              {
                title: '可选保存',
                items: [
                  { type: 'check', label: 'Save file with sorted data（另存排序后的文件）', on: false },
                ],
              },
            ],
          },
          okHi: true,
        },
        note: '把 <code>salary</code> 移入右侧 <b>Sort by</b>，选 <b>Ascending（升序）</b> 或 <b>Descending（降序）</b>，点 <b>OK</b> 即可重排数据表。',
      },
      {
        label: '菜单：样本筛选 Select Cases',
        type: 'menu',
        cfg: {
          topMenu: 'Data',
          path: 'Data 数据 › Select Cases 选择个案...',
          columns: [
            [
              { en: 'Sort Cases...', zh: '排序个案' },
              { en: 'Transpose...', zh: '转置' },
              { en: 'Aggregate...', zh: '汇总' },
              { en: 'Split File...', zh: '拆分文件', sep: true },
              { en: 'Select Cases...', zh: '选择个案', hi: true },
            ],
          ],
        },
        note: '只想针对满足特定条件的子样本做分析（例如只分析年薪 ≥ 50000 的员工），点击 <code>Data › Select Cases...</code>。',
      },
      {
        label: 'Select Cases：条件表达式与过滤',
        type: 'dialog',
        cfg: {
          title: 'Select Cases（选择个案）',
          vars: VARS.map(v => ({ ...v, hi: false })),
          slots: [
            { label: 'Select 选择方式', zh: '选中条件筛选', text: '◉ If condition is satisfied（如果条件满足） → 点击 [If...]', hi: true },
            { label: 'Output 未选中个案处理', zh: '强烈推荐默认第一项', text: '◉ Filter out unselected cases（过滤掉未选中的个案）' },
          ],
          sub: {
            title: 'Select Cases: If（条件表达式子对话框）',
            groups: [
              {
                title: '输入逻辑表达式（支持 & 且、| 或、~ 非）',
                items: [
                  { type: 'input', label: '条件公式:', value: 'salary >= 50000', hi: true },
                  { type: 'check', label: '点 Continue 返回主对话框，再点 OK 执行', on: true },
                ],
              },
            ],
          },
          okHi: true,
        },
        note: '选中 <b>If condition is satisfied</b> → 点 <b>If...</b> 输入 <code>salary >= 50000</code> → 点 <b>Continue</b> → 确认 Output 选的是 <b>Filter out unselected cases</b> → 点 <b>OK</b>。SPSS 会自动新增 <code>filter_$</code> 列并把未选中行划掉。',
      },
    ],
  });

  // Live Select Cases interactive table preview
  const ROWS = [
    { id: 101, gender: 1, gTxt: '男', edu: 2, eTxt: '硕士', salary: 57000, job: '经理' },
    { id: 102, gender: 1, gTxt: '男', edu: 1, eTxt: '本科', salary: 40200, job: '职员' },
    { id: 103, gender: 2, gTxt: '女', edu: 2, eTxt: '硕士', salary: 48500, job: '技术员' },
    { id: 104, gender: 2, gTxt: '女', edu: 3, eTxt: '博士', salary: 66200, job: '经理' },
    { id: 105, gender: 1, gTxt: '男', edu: 1, eTxt: '本科', salary: 28900, job: '职员' },
    { id: 106, gender: 1, gTxt: '男', edu: 2, eTxt: '硕士', salary: 52000, job: '技术员' },
    { id: 107, gender: 2, gTxt: '女', edu: 1, eTxt: '本科', salary: 34500, job: '职员' },
  ];

  const preview = $('#selPreview');
  const countEl = $('#selCount');
  const thrInput = $('#salThr');
  const thrVal = $('#salThrVal');
  const presetBtns = $$('#selPresets button');
  let mode = 'sal50';
  let customThr = 50000;

  function checkRow(r) {
    if (mode === 'all') return true;
    if (mode === 'sal50') return r.salary >= 50000;
    if (mode === 'male45') return r.gender === 1 && r.salary >= 45000;
    if (mode === 'edu2') return r.edu >= 2;
    return r.salary >= customThr;
  }

  function renderPreview() {
    let kept = 0;
    const exprLabel = mode === 'all' ? 'All cases（无过滤）'
      : mode === 'sal50' ? 'salary >= 50000'
      : mode === 'male45' ? 'gender = 1 & salary >= 45000'
      : mode === 'edu2' ? 'edu >= 2'
      : `salary >= ${customThr}`;

    const trs = ROWS.map((r, i) => {
      const ok = checkRow(r);
      if (ok) kept++;
      return `<tr class="${ok ? '' : 'dim'}">
        <td class="rn">${ok ? (i + 1) : `/${i + 1}`}</td>
        <td class="num">${r.id}</td>
        <td>${r.gender} (${r.gTxt})</td>
        <td>${r.edu} (${r.eTxt})</td>
        <td class="num">${r.salary.toLocaleString()}</td>
        <td>${r.job}</td>
        <td class="num ${ok ? 'hi' : ''}">${ok ? 1 : 0}</td>
      </tr>`;
    }).join('');

    countEl.textContent = `保留 ${kept} / ${ROWS.length} 个案（划掉 ${ROWS.length - kept} 条）`;
    preview.innerHTML = `<div class="spss-win">
      <div class="spss-title"><span class="dots"><i></i><i></i><i></i></span>Data View — Select Cases 实时过滤效果<span class="sub">条件：${esc(exprLabel)}</span></div>
      <div style="overflow-x:auto"><table class="spss-grid">
        <thead><tr><th>行号</th><th>id</th><th>gender</th><th>edu</th><th>salary</th><th>jobcat</th><th class="hi">filter_$</th></tr></thead>
        <tbody>${trs}</tbody>
      </table></div>
    </div>`;
  }

  presetBtns.forEach(b => b.addEventListener('click', () => {
    mode = b.dataset.cond;
    presetBtns.forEach(x => x.classList.toggle('sel', x === b));
    renderPreview();
  }));
  thrInput.addEventListener('input', () => {
    customThr = +thrInput.value;
    thrVal.textContent = customThr;
    mode = 'custom';
    presetBtns.forEach(x => x.classList.remove('sel'));
    renderPreview();
  });
  renderPreview();
})();

/* ==================== §2: Split File & Aggregate Walkthrough + Before/After ==================== */
(() => {
  const VARS = [
    { name: 'gender', zh: '性别', m: 'nominal' },
    { name: 'jobcat', zh: '工作类别', m: 'nominal' },
    { name: 'salary', zh: '当前工资', m: 'scale' },
    { name: 'educ', zh: '受教育年限', m: 'scale' },
  ];

  SpssUI.walkthrough($('#wtSplitAgg'), {
    steps: [
      {
        label: '菜单：数据拆分 Split File',
        type: 'menu',
        cfg: {
          topMenu: 'Data',
          path: 'Data 数据 › Split File 拆分文件...',
          columns: [
            [
              { en: 'Sort Cases...', zh: '排序个案' },
              { en: 'Aggregate...', zh: '汇总' },
              { en: 'Split File...', zh: '拆分文件', hi: true, sep: true },
              { en: 'Select Cases...', zh: '选择个案' },
            ],
          ],
        },
        note: '想让后续的描述统计、相关、回归全部自动按“男 / 女”分别跑结果，点击 <code>Data › Split File...</code>。',
      },
      {
        label: 'Split File：Compare vs Organize',
        type: 'dialog',
        cfg: {
          title: 'Split File（拆分文件）',
          vars: VARS.map(v => v.name === 'gender' ? { ...v, dim: true } : v),
          slots: [
            { label: 'Groups Based on', zh: '分组依据变量', vars: [{ name: 'gender', zh: '性别', m: 'nominal', hi: true }], hi: true },
          ],
          arrowHi: 0,
          sub: {
            title: '拆分输出模式（二选一）',
            groups: [
              {
                title: '选择分组方式',
                items: [
                  { type: 'radio', label: 'Analyze all cases, do not create groups（不拆分，取消拆分时点这个）', on: false },
                  { type: 'radio', label: 'Compare groups（比较组：各组结果合并在同一张表，方便横向对比，推荐）', on: true, hi: true },
                  { type: 'radio', label: 'Organize output by groups（按组组织输出：每组单独出各自的一套表格）', on: false },
                ],
              },
            ],
          },
          okHi: true,
        },
        note: '日常分析最常用 <b>Compare groups（比较组）</b>，它把男女结果放在同一张大表里对照；选 <b>Organize output by groups</b> 则会按组分别出独立表格。',
      },
      {
        label: '菜单：分类汇总 Aggregate',
        type: 'menu',
        cfg: {
          topMenu: 'Data',
          path: 'Data 数据 › Aggregate 汇总...',
          columns: [
            [
              { en: 'Sort Cases...', zh: '排序个案' },
              { en: 'Transpose...', zh: '转置' },
              { en: 'Aggregate...', zh: '分类汇总', hi: true },
              { en: 'Split File...', zh: '拆分文件', sep: true },
            ],
          ],
        },
        note: '如果想按“性别 × 工作类别”直接生成每组的平均工资、最低/最高工资和员工数（教材附录 A.3.2），点击 <code>Data › Aggregate...</code>。',
      },
      {
        label: 'Aggregate：Break 与 Summaries',
        type: 'dialog',
        cfg: {
          title: 'Aggregate Data（汇总数据）',
          vars: VARS.map(v => ({ ...v, dim: v.name !== 'educ' })),
          slots: [
            { label: 'Break Variable(s)', zh: '分组变量（按哪些列分组）', vars: [{ name: 'gender', zh: '性别', m: 'nominal', hi: true }, { name: 'jobcat', zh: '工作类别', m: 'nominal', hi: true }], hi: true },
            { label: 'Summaries of Variable(s)', zh: '汇总变量与统计函数', text: 'salary_mean = MEAN(salary)<br>salary_min = MIN(salary)<br>salary_max = MAX(salary)', hi: true },
          ],
          arrowHi: true,
          sideBtns: [{ label: 'Function...', hi: true }, { label: 'Name & Label...' }],
          sub: {
            title: 'Aggregate Data: Aggregate Function（汇总函数）',
            groups: [
              {
                title: 'Summary Statistics',
                items: [
                  { type: 'radio', label: 'Mean of values（均值）', on: true, hi: true },
                  { type: 'radio', label: 'Minimum / Maximum（最小/最大值）', on: false },
                ],
              },
              {
                title: '主对话框底部选项',
                items: [
                  { type: 'check', label: 'Number of cases（输出每组个案数 N_BREAK）', on: true, hi: true },
                  { type: 'radio', label: 'Create a new dataset containing only the aggregated variables', on: true },
                ],
              },
            ],
          },
          okHi: true,
        },
        note: '将 <code>gender</code> 和 <code>jobcat</code> 放入 <b>Break Variable(s)</b>，将 <code>salary</code> 放入 <b>Summaries of Variable(s)</b> 并点 <b>Function...</b> 分别选 Mean / Minimum / Maximum，再勾选 <b>Number of cases</b>。',
      },
      {
        label: 'Aggregate 汇总前后对比',
        type: 'html',
        html: `<div class="row">
          <div class="col">
            <div class="spss-win">
              <div class="spss-title"><span class="dots"><i></i><i></i><i></i></span>汇总前：原始明细（474 行）</div>
              <table class="spss-grid"><thead><tr><th>id</th><th>gender</th><th>jobcat</th><th>salary</th></tr></thead>
              <tbody>
                <tr><td class="num">1</td><td>男(0)</td><td>经理(3)</td><td class="num">57000</td></tr>
                <tr><td class="num">2</td><td>男(0)</td><td>职员(1)</td><td class="num">40200</td></tr>
                <tr><td class="num">3</td><td>女(1)</td><td>职员(1)</td><td class="num">21450</td></tr>
                <tr><td colspan="4" style="text-align:center;color:#64748b">…… 共 474 名员工 ……</td></tr>
              </tbody></table>
            </div>
          </div>
          <div class="col">
            <div class="spss-win">
              <div class="spss-title"><span class="dots"><i></i><i></i><i></i></span>汇总后：分组结果表（附录 A.3.2）</div>
              <table class="spss-grid"><thead><tr><th>gender</th><th>jobcat</th><th class="hi">salary_mean</th><th>min</th><th>max</th><th class="hi">N_BREAK</th></tr></thead>
              <tbody>
                <tr class="newrow"><td>男(0)</td><td>经理(3)</td><td class="num hi">66243.24</td><td class="num">38700</td><td class="num">135000</td><td class="num hi">74</td></tr>
                <tr class="newrow"><td>男(0)</td><td>职员(1)</td><td class="num">31558.15</td><td class="num">18000</td><td class="num">80000</td><td class="num">157</td></tr>
                <tr class="newrow"><td>女(1)</td><td>经理(3)</td><td class="num">47213.50</td><td class="num">34350</td><td class="num">58125</td><td class="num">10</td></tr>
              </tbody></table>
            </div>
          </div>
        </div>`,
        note: '汇总后，474 行明细被直接压缩为每个“性别 × 岗位”组合的一行摘要（例如男性经理共 74 人，平均工资 66243.24，与教材 p.297 图 A.22 完全一致）。',
      },
    ],
  });
})();

/* ==================== §3: Compute Variable & Count Values within Cases ==================== */
(() => {
  const VARS = [
    { name: 'salary', zh: '当前工资', m: 'scale', hi: true },
    { name: 'salbegin', zh: '起薪', m: 'scale' },
    { name: 'educ', zh: '受教育年限', m: 'scale' },
    { name: 'jobtime', zh: '工作时长', m: 'scale' },
  ];

  SpssUI.walkthrough($('#wtCompute'), {
    steps: [
      {
        label: '菜单：计算变量 Compute',
        type: 'menu',
        cfg: {
          topMenu: 'Transform',
          path: 'Transform 转换 › Compute Variable 计算变量...',
          columns: [
            [
              { en: 'Compute Variable...', zh: '计算变量', hi: true },
              { en: 'Count Values within Cases...', zh: '对个案内的值计数' },
              { en: 'Recode into Same Variables...', zh: '重新编码为相同变量', sep: true },
              { en: 'Recode into Different Variables...', zh: '重新编码为不同变量' },
              { en: 'Rank Cases...', zh: '个案排秩', sep: true },
            ],
          ],
        },
        note: '凡是“根据旧列算新列”（对数变换、算总分、算增长率），全部在 <b>Transform</b> 菜单下找 <code>Compute Variable...</code>。',
      },
      {
        label: 'Compute：目标变量与表达式',
        type: 'dialog',
        cfg: {
          title: 'Compute Variable（计算变量）',
          vars: VARS,
          slots: [
            { label: 'Target Variable', zh: '目标新变量名', text: '<b>lnsal</b>', single: true, hi: true },
            { label: 'Numeric Expression', zh: '数值表达式（可点右侧函数组插入）', text: '<b>LN(salary)</b>', hi: true },
          ],
          arrowHi: 1,
          sideBtns: [{ label: 'Type & Label...' }, { label: 'If... (可选条件)' }],
          sub: {
            title: 'Function group（函数组）快捷插入',
            groups: [
              {
                title: '常用函数组与示例',
                items: [
                  { type: 'select', label: 'Arithmetic →', value: 'LN(?) / LG10(?) / SQRT(?)', hi: true },
                  { type: 'select', label: 'Statistical →', value: 'SUM(x1,x2,x3) / MEAN(x1,x2)' },
                  { type: 'input', label: '算增长率示例:', value: '(salary - salbegin) / salbegin' },
                ],
              },
            ],
          },
          okHi: true,
        },
        note: '在左上角 <b>Target Variable</b> 输入新变量名 <code>lnsal</code>，在右侧 <b>Numeric Expression</b> 写公式 <code>LN(salary)</code>（也可从 Function group 选 <code>Arithmetic › Ln</code> 双击插入），点 <b>OK</b> 立即在数据表最右侧新增一列。',
      },
      {
        label: '菜单：个案计数 Count',
        type: 'menu',
        cfg: {
          topMenu: 'Transform',
          path: 'Transform 转换 › Count Values within Cases...',
          columns: [
            [
              { en: 'Compute Variable...', zh: '计算变量' },
              { en: 'Count Values within Cases...', zh: '对个案内的值计数', hi: true },
              { en: 'Recode into Different Variables...', zh: '重新编码为不同变量', sep: true },
            ],
          ],
        },
        note: '想统计每个个案在指定变量（或多个题项）中落入某区间/取某值的次数（例如工资是否在 40000–50000 之间，或问卷选了几个“非常满意”），点击 <code>Transform › Count Values within Cases...</code>。',
      },
      {
        label: 'Count：定义计数区间',
        type: 'dialog',
        cfg: {
          title: 'Count Occurrences of Values within Cases（对个案内的值计数）',
          vars: VARS.map(v => v.name === 'salary' ? { ...v, dim: true, hi: false } : v),
          slots: [
            { label: 'Target Variable', zh: '新变量名', text: '<b>csal</b>', single: true, hi: true },
            { label: 'Numeric Variables', zh: '参与计数的变量', vars: [{ name: 'salary', zh: '当前工资', m: 'scale', hi: true }], hi: true },
          ],
          arrowHi: 1,
          sideBtns: [{ label: 'Define Values...', hi: true }, { label: 'If...' }],
          sub: {
            title: 'Count Values within Cases: Values to Count',
            groups: [
              {
                title: 'Value to Count（设置计数条件）',
                items: [
                  { type: 'radio', label: 'Value（单个指定值）', on: false },
                  { type: 'radio', label: 'Range（区间）:', value: '40000 through 50000', on: true, hi: true },
                  { type: 'check', label: '点击 Add 加入右侧 Values to Count 列表 → Continue', on: true },
                ],
              },
            ],
          },
          okHi: true,
        },
        note: '输入目标变量 <code>csal</code>，将 <code>salary</code> 移入 <b>Numeric Variables</b>，点 <b>Define Values...</b> 选中 <b>Range</b> 输入 <code>40000</code> 和 <code>50000</code> → <b>Add</b> → <b>Continue</b> → <b>OK</b>。',
      },
      {
        label: 'Data View 新增两列结果',
        type: 'html',
        html: `<div class="spss-win">
          <div class="spss-title"><span class="dots"><i></i><i></i><i></i></span>Data View — 自动在最右侧新增 lnsal 与 csal 列</div>
          <div style="overflow-x:auto"><table class="spss-grid">
            <thead><tr><th></th><th>salary</th><th>salbegin</th><th class="hi">lnsal = LN(salary)</th><th class="hi">csal (4万~5万)</th></tr></thead>
            <tbody>
              <tr><td class="rn">1</td><td class="num">57000</td><td class="num">27000</td><td class="num hi">10.95</td><td class="num">0</td></tr>
              <tr><td class="rn">2</td><td class="num">40200</td><td class="num">18750</td><td class="num hi">10.60</td><td class="num hi">1</td></tr>
              <tr><td class="rn">3</td><td class="num">48500</td><td class="num">21000</td><td class="num hi">10.79</td><td class="num hi">1</td></tr>
              <tr><td class="rn">4</td><td class="num">28900</td><td class="num">15000</td><td class="num hi">10.27</td><td class="num">0</td></tr>
            </tbody>
          </table></div>
        </div>`,
        note: '<code>lnsal</code> 保存了对数变换后的工资，<code>csal</code> 用 <code>1 / 0</code> 标出工资是否落在 40000–50000 区间内，接着就可以用 <code>Frequencies</code> 统计占比了。',
      },
    ],
  });
})();

/* ==================== §4: Recode into Different Variables Walkthrough + Simulator ==================== */
(() => {
  SpssUI.walkthrough($('#wtRecode'), {
    steps: [
      {
        label: '菜单：编码为不同变量',
        type: 'menu',
        cfg: {
          topMenu: 'Transform',
          path: 'Transform 转换 › Recode into Different Variables...',
          columns: [
            [
              { en: 'Compute Variable...', zh: '计算变量' },
              { en: 'Count Values within Cases...', zh: '对个案内的值计数' },
              { en: 'Recode into Same Variables...', zh: '重新编码为相同变量（会覆盖原列！）', sep: true },
              { en: 'Recode into Different Variables...', zh: '重新编码为不同变量（推荐）', hi: true },
            ],
          ],
        },
        note: '永远优先选择 <b>Recode into Different Variables</b>！它会新建一列存放分组结果，原始连续分数完好保留，改错了也不怕。',
      },
      {
        label: '命名输出变量并点 Change',
        type: 'dialog',
        cfg: {
          title: 'Recode into Different Variables（重新编码为不同变量）',
          vars: [
            { name: 'id', zh: '学号', m: 'nominal' },
            { name: 'score', zh: '考试成绩', m: 'scale', dim: true },
            { name: 'gender', zh: '性别', m: 'nominal' },
          ],
          slots: [
            { label: 'Numeric Variable -> Output Variable', zh: '原变量 → 新变量', text: '<b>score --> grade</b>', single: true, hi: true },
            { label: 'Output Variable（输出变量）', zh: '填完 Name 务必点 Change！', text: 'Name: <code>grade</code> &nbsp; Label: <code>成绩等级</code> &nbsp; <span class="spss-sbtn hi" style="display:inline-block;padding:1px 8px">Change 更改</span>', hi: true },
          ],
          arrowHi: 0,
          sideBtns: [{ label: 'Old and New Values...', hi: true }, { label: 'If...' }],
        },
        note: '新手最常卡壳的一步：把 <code>score</code> 移到中间框后，在右侧 Output Variable 输入新变量名 <code>grade</code>，<b>一定要点一下 Change 按钮</b>，确认中间框变成 <code>score --> grade</code>，再点 <b>Old and New Values...</b>！',
      },
      {
        label: '设置 Old and New Values 区间',
        type: 'dialog',
        cfg: {
          title: 'Recode into Different Variables',
          vars: [{ name: 'score', zh: '考试成绩', m: 'scale', dim: true }],
          slots: [{ label: 'Numeric Variable -> Output Variable', text: 'score --> grade', single: true }],
          sideBtns: [{ label: 'Old and New Values...', hi: true }],
          sub: {
            title: 'Recode into Different Variables: Old and New Values',
            groups: [
              {
                title: 'Old Value（旧值范围）→ New Value（新值）',
                items: [
                  { type: 'radio', label: 'Range, LOWEST through value:', value: '59  →  New Value: 1', on: true, hi: true },
                  { type: 'radio', label: 'Range:', value: '60 through 79  →  New Value: 2', on: false, hi: true },
                  { type: 'radio', label: 'Range, value through HIGHEST:', value: '80  →  New Value: 3', on: false, hi: true },
                ],
              },
              {
                title: 'Old --> New（已添加规则列表）',
                items: [
                  { type: 'check', label: 'Lowest thru 59 --> 1（不及格）', on: true },
                  { type: 'check', label: '60 thru 79 --> 2（良好）', on: true },
                  { type: 'check', label: '80 thru Highest --> 3（优秀）', on: true },
                ],
              },
            ],
          },
          okHi: true,
        },
        note: '每填完一组旧区间与新值，就点一次 <b>Add</b> 加入右侧列表。全部加完点 <b>Continue</b> 返回主对话框，最后点 <b>OK</b>。完成后记得去 Variable View 给 <code>grade</code> 补上值标签 <code>1=不及格, 2=良好, 3=优秀</code>。',
      },
    ],
  });

  // Interactive Recode Simulator
  const inp = $('#rcInput');
  const out = $('#rcOut');
  const tbl = $('#rcTable');
  const SAMPLES = [
    { id: 'S01', score: 48 },
    { id: 'S02', score: 59 },
    { id: 'S03', score: 60 },
    { id: 'S04', score: 72 },
    { id: 'S05', score: 80 },
    { id: 'S06', score: 95 },
  ];
  function recodeScore(s) {
    if (s <= 59) return { code: 1, lab: '不及格', rule: 'Lowest thru 59 --> 1' };
    if (s <= 79) return { code: 2, lab: '良好', rule: '60 thru 79 --> 2' };
    return { code: 3, lab: '优秀', rule: '80 thru Highest --> 3' };
  }
  function updateSim() {
    const v = parseFloat(inp.value);
    if (isNaN(v)) {
      out.innerHTML = '请输入 0–100 之间的数值。';
      return;
    }
    const r = recodeScore(v);
    out.innerHTML = `原值 <code>score = ${v}</code> 命中规则 <code>${r.rule}</code> → 新变量 <code>grade = ${r.code}</code>（<b>${r.lab}</b>）。`;
    const rows = SAMPLES.map((x, i) => {
      const m = recodeScore(x.score);
      const isCur = Math.abs(x.score - v) < 1e-6;
      return `<tr class="${isCur ? 'newrow' : ''}">
        <td class="rn">${i + 1}</td><td>${x.id}</td><td class="num">${x.score}</td>
        <td class="num ${isCur ? 'hi' : ''}">${m.code}</td><td>${m.lab}</td>
      </tr>`;
    }).join('');
    tbl.innerHTML = `<div class="spss-win">
      <div class="spss-title"><span class="dots"><i></i><i></i><i></i></span>重编码前后对照（保留原列 score，新增 grade）</div>
      <table class="spss-grid"><thead><tr><th></th><th>id</th><th>score（保留原值）</th><th class="hi">grade（新列）</th><th>值标签（手动补充）</th></tr></thead>
      <tbody>${rows}</tbody></table>
    </div>`;
  }
  inp.addEventListener('input', updateSim);
  $$('[data-sc]').forEach(b => b.addEventListener('click', () => { inp.value = b.dataset.sc; updateSim(); }));
  updateSim();
})();

/* ==================== §5: Transpose & Z-score Standardization ==================== */
(() => {
  SpssUI.walkthrough($('#wtTransZ'), {
    steps: [
      {
        label: '菜单：数据转置 Transpose',
        type: 'menu',
        cfg: {
          topMenu: 'Data',
          path: 'Data 数据 › Transpose 转置...',
          columns: [
            [
              { en: 'Sort Cases...', zh: '排序个案' },
              { en: 'Transpose...', zh: '转置（行列互换）', hi: true },
              { en: 'Aggregate...', zh: '汇总' },
            ],
          ],
        },
        note: '当导入的表格行和列反了（比如每行是一个指标、每列是一个年份），使用 <code>Data › Transpose...</code> 行列互换。',
      },
      {
        label: 'Transpose 对话框设置',
        type: 'dialog',
        cfg: {
          title: 'Transpose（转置）',
          vars: [
            { name: 'id', zh: '员工编号', m: 'nominal', dim: true },
            { name: 'salary', zh: '当前工资', m: 'scale', dim: true },
            { name: 'salbegin', zh: '起薪', m: 'scale', dim: true },
            { name: 'educ', zh: '受教育年限', m: 'scale', dim: true },
          ],
          slots: [
            { label: 'Variable(s)', zh: '要保留并转置的变量（未选入的会丢失！）', vars: [{ name: 'salary', m: 'scale', hi: true }, { name: 'salbegin', m: 'scale', hi: true }, { name: 'educ', m: 'scale', hi: true }], hi: true },
            { label: 'Name Variable', zh: '用哪一列作为转置后的新列名（可选）', vars: [{ name: 'id', zh: '员工编号', m: 'nominal', hi: true }], single: true },
          ],
          arrowHi: true,
          okHi: true,
        },
        note: '把需要转置的数值变量移入 <b>Variable(s)</b>（注意：未选入的变量转置后会丢失），把标识列 <code>id</code> 移入 <b>Name Variable</b>；转置后 SPSS 会自动生成 <code>CASE_LBL</code> 列记录原来的变量名。',
      },
      {
        label: '菜单：Z-score 标准化',
        type: 'menu',
        cfg: {
          topMenu: 'Analyze',
          path: 'Analyze 分析 › Descriptive Statistics 描述统计 › Descriptives 描述...',
          columns: [
            [
              { en: 'Reports', zh: '报告', arrow: true },
              { en: 'Descriptive Statistics', zh: '描述统计', arrow: true, hi: true },
              { en: 'Compare Means and Proportions', zh: '比较平均值和比例', arrow: true },
              { en: 'Correlate', zh: '相关', arrow: true },
            ],
            [
              { en: 'Frequencies...', zh: '频率' },
              { en: 'Descriptives...', zh: '描述（含 Z 标准化）', hi: true },
              { en: 'Explore...', zh: '探索' },
              { en: 'Crosstabs...', zh: '交叉表' },
            ],
          ],
        },
        note: 'SPSS 里做 <b>Z-score 标准化</b>最省事的入口不在 Transform，而在 <code>Analyze › Descriptive Statistics › Descriptives...</code>！',
      },
      {
        label: '关键一勾：Save standardized values',
        type: 'dialog',
        cfg: {
          title: 'Descriptives（描述）',
          vars: [
            { name: 'gender', zh: '性别', m: 'nominal' },
            { name: 'salary', zh: '当前工资', m: 'scale', dim: true },
            { name: 'educ', zh: '受教育年限', m: 'scale', dim: true },
          ],
          slots: [
            { label: 'Variable(s)', zh: '需要标准化的连续变量', vars: [{ name: 'salary', zh: '当前工资', m: 'scale', hi: true }, { name: 'educ', zh: '受教育年限', m: 'scale', hi: true }], hi: true },
          ],
          arrowHi: 0,
          sideBtns: [{ label: 'Options...' }],
          extraHtml: `<div class="spss-opt hi" style="margin-top:6px"><span class="mark">☑</span><span><b>Save standardized values as variables</b>（将标准化值另存为变量）</span></div>`,
          okHi: true,
        },
        note: '把需要消除量纲的连续变量放入 <b>Variable(s)</b>，勾上左下角 <b>Save standardized values as variables</b>，点 <b>OK</b>！',
      },
      {
        label: '自动生成 Z变量名 新列',
        type: 'html',
        html: `<div class="spss-win">
          <div class="spss-title"><span class="dots"><i></i><i></i><i></i></span>Data View — 自动生成 Zsalary 与 Zeduc（均值 = 0，标准差 = 1）</div>
          <div style="overflow-x:auto"><table class="spss-grid">
            <thead><tr><th></th><th>salary</th><th>educ</th><th class="hi">Zsalary</th><th class="hi">Zeduc</th></tr></thead>
            <tbody>
              <tr><td class="rn">1</td><td class="num">57000</td><td class="num">15</td><td class="num hi">+1.3224</td><td class="num hi">+0.5236</td></tr>
              <tr><td class="rn">2</td><td class="num">40200</td><td class="num">16</td><td class="num hi">+0.3385</td><td class="num hi">+0.8705</td></tr>
              <tr><td class="rn">3</td><td class="num">21450</td><td class="num">12</td><td class="num hi">-0.7595</td><td class="num hi">-0.5172</td></tr>
              <tr><td class="rn">4</td><td class="num">34420</td><td class="num">13.5</td><td class="num hi">+0.0000</td><td class="num hi">+0.0031</td></tr>
            </tbody>
          </table></div>
        </div>`,
        note: '数据视图最右侧自动新增 <code>Zsalary</code> 与 <code>Zeduc</code>，按公式 <code>Z = (x − x̄) / s</code> 计算：正值高于均值、负值低于均值，且单位全部消除，可直接送入聚类分析或主成分分析。',
      },
    ],
  });
})();

/* ==================== Exercises L2E1 - L2E5 ==================== */
Quiz.sort($('#e1Box'), {
  prog: 'L2E1',
  zones: [
    { id: 'data', label: 'Data（数据）菜单 —— 管个案与表结构', cls: 'a' },
    { id: 'trans', label: 'Transform（转换）菜单 —— 管变量派生与编码', cls: 'b' },
  ],
  items: [
    { text: 'Sort Cases（个案排序）', zone: 'data' },
    { text: 'Select Cases（样本筛选）', zone: 'data' },
    { text: 'Split File（拆分文件）', zone: 'data' },
    { text: 'Compute Variable（计算新变量）', zone: 'trans' },
    { text: 'Recode into Different Variables（重新编码）', zone: 'trans' },
    { text: 'Count Values within Cases（个案计数）', zone: 'trans' },
  ],
});

Quiz.tf($('#e2Box'), [
  { s: '在 Select Cases 中选择默认的 <code>Filter out unselected cases</code> 后，SPSS 会新增 <code>filter_$</code> 列并划掉未选中行，随时选回 <code>All cases</code> 就能恢复全样本。', a: true, why: '正确！Filter out 只是临时过滤，不破坏原始数据。' },
  { s: '如果误选了 <code>Delete unselected cases</code> 并点 OK，只要再回到 Select Cases 勾选 <code>All cases</code> 就能把删掉的行恢复回来。', a: false, why: '错误！Delete 会直接删除未选中的个案，无法通过 All cases 恢复，只能关闭不保存重开。' },
  { s: '做完 <code>Data › Split File</code>（按性别拆分）后，如果不手动取消拆分，接下来跑的所有统计分析都会继续按性别分组输出。', a: true, why: '正确！必须重新打开 Split File 并选 <code>Analyze all cases, do not create groups</code> 才会恢复全样本分析。' },
], 'L2E2');

Quiz.mcq($('#e3Box'), {
  prog: 'L2E3',
  q: '把连续变量 <code>score</code> 重新编码成 <code>1 / 2 / 3</code> 三个等级时，为什么强烈推荐用 <code>Recode into Different Variables</code> 而不是 <code>Same Variables</code>？',
  options: [
    '因为 Same Variables 只能处理字符型变量，不能处理数值型变量',
    '因为 Different Variables 会生成新列存放分组结果，完好保留原始连续分数，万一分组标准调整或填错区间可以随时重做',
    '因为 Same Variables 不支持设置 Range（区间）范围',
    '因为 Different Variables 会自动帮你写好中文值标签',
  ],
  answer: 1,
  explain: 'Same Variables 会直接覆盖原始数值，丢失精细信息且不可逆；养成始终用 Different Variables 的习惯是数据分析的基本安全规范。',
});

Quiz.mcq($('#e4Box'), {
  prog: 'L2E4',
  q: '在 SPSS 中，一键把多个连续变量做 Z-score 标准化并自动生成 <code>Z变量名</code> 新列的快捷操作路径是？',
  options: [
    '<code>Data › Sort Cases</code> → 勾选 Save standardized values',
    '<code>Transform › Recode into Different Variables</code> → 选 Z-score',
    '<code>Analyze › Descriptive Statistics › Descriptives...</code> → 勾选 <code>Save standardized values as variables</code>',
    '<code>Analyze › Descriptive Statistics › Frequencies...</code> → 勾选 Standardize',
  ],
  answer: 2,
  explain: '记住这个经典高频考点：<code>Analyze › Descriptive Statistics › Descriptives</code> 对话框左下角勾选 <code>Save standardized values as variables</code>。',
});

Quiz.parsons($('#e5Box'), {
  prog: 'L2E5',
  lines: [
    '1. 在 Variable View 设定缺失值代码（Missing），排除无效记录对计算的影响',
    '2. 用 Data › Select Cases (Filter out) 筛选出符合研究范围的有效子样本',
    '3. 用 Transform › Compute Variable 计算派生的连续新指标（如增长率或对数）',
    '4. 用 Transform › Recode into Different Variables 将需要分档的指标编码为新分组列',
    '5. 用 Analyze › Descriptive Statistics › Descriptives 勾选 Save standardized values 生成 Z 变量',
  ],
  explain: ' 先清缺失与样本范围，再派生/重编码指标，最后在建模前统一做 Z 标准化，每一步都清晰可追溯。',
});
