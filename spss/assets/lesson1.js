// lesson1.js — SPSS Lesson 1: Basic Interface & Data Import
'use strict';

/* ==================== §1: Three Core Windows & Menubar Explorer ==================== */
(() => {
  const stage = $('#winStage');
  const note = $('#winNote');
  const tabs = $$('#winTabs button');

  const VIEWS = {
    data: {
      note: '<b>Data Editor 数据编辑窗口（.sav）：</b>启动 SPSS 时的默认窗口，用于录入、编辑和管理数据。它同时包含 <b>Data View（数据视图）</b>和 <b>Variable View（变量视图）</b>两个标签页，保存为 <code>.sav</code> 才能完整保留变量属性。',
      render() {
        return `<div class="spss-win fadein">
          <div class="spss-title"><span class="dots"><i></i><i></i><i></i></span>employeedata.sav — IBM SPSS Statistics 32 (macOS) Data Editor<span class="sub">文件后缀：.sav</span></div>
          <div class="spss-menubar"><span class="mac-app"><svg style="width:12px;height:13px;vertical-align:-2px;fill:currentColor" viewBox="0 0 14 17"><path d="M11.6 9.1c0-2 1.6-3 1.7-3.1-.9-1.4-2.4-1.5-2.9-1.6-1.2-.1-2.4.7-3 .7-.6 0-1.6-.7-2.6-.7-1.3 0-2.6.8-3.3 2-1.4 2.4-.4 6 1 8 .7 1 1.4 2.1 2.5 2 1 0 1.4-.6 2.6-.6 1.2 0 1.5.6 2.6.6 1.1 0 1.8-1 2.4-1.9.8-1.1 1.1-2.2 1.1-2.2 0-.1-2.1-.8-2.1-3.2zM9.6 3.1c.5-.7.9-1.6.8-2.6-.8 0-1.7.5-2.3 1.2-.5.6-.9 1.5-.8 2.4.9.1 1.8-.4 2.3-1z"/></svg></span><span class="mac-app">IBM SPSS Statistics</span><span>File</span><span>Edit</span><span>View</span><span>Data</span><span>Transform</span><span>Analyze</span><span>Graphs</span><span>Utilities</span><span>Extensions</span><span>Window</span><span>Help</span></div>
          <div style="overflow-x:auto">
            <table class="spss-grid">
              <thead><tr><th></th><th>id</th><th>gender</th><th>edu</th><th>salary</th></tr></thead>
              <tbody>
                <tr><td class="rn">1</td><td class="num">101</td><td class="num">1</td><td class="num">2</td><td class="num">57000.00</td></tr>
                <tr><td class="rn">2</td><td class="num">102</td><td class="num">1</td><td class="num">1</td><td class="num">40200.00</td></tr>
                <tr><td class="rn">3</td><td class="num">103</td><td class="num">2</td><td class="num">2</td><td class="num">48500.00</td></tr>
              </tbody>
            </table>
          </div>
          <div class="spss-sheet-tabs"><button class="on" type="button">Data View</button><button type="button">Variable View</button></div>
        </div>`;
      },
    },
    output: {
      note: '<b>Output Viewer 结果输出窗口（.spv）：</b>所有统计表格、检验 p 值和统计图形都输出在这里。左侧是大纲导航树（点击可快速跳转或删除某项输出），右侧是结果区；<b>双击任意图表</b>可打开图形编辑器修改标题、字体与坐标轴。',
      render() {
        return `<div class="spss-win fadein">
          <div class="spss-title"><span class="dots"><i></i><i></i><i></i></span>Output1 [Document1] — IBM SPSS Statistics Viewer<span class="sub">文件后缀：.spv</span></div>
          <div class="spss-viewer">
            <div class="spss-vtree" id="ovTree">
              <div class="on" data-ov="freq">▸ Frequencies 频数表</div>
              <div data-ov="desc">▸ Descriptives 描述统计</div>
              <div data-ov="chart">▸ Bar Chart 柱状图</div>
            </div>
            <div class="spss-vmain" id="ovMain"></div>
          </div>
        </div>`;
      },
      after() {
        const main = $('#ovMain');
        const items = {
          freq: `<div style="font-weight:700;margin-bottom:6px">性别 (gender)</div>
            <table class="spss-grid"><thead><tr><th>类别</th><th>Frequency 频数</th><th>Percent %</th><th>Valid Percent</th></tr></thead>
            <tbody><tr><td>男</td><td class="num">258</td><td class="num">54.4</td><td class="num">54.4</td></tr>
            <tr><td>女</td><td class="num">216</td><td class="num">45.6</td><td class="num">45.6</td></tr>
            <tr><td><b>Total</b></td><td class="num"><b>474</b></td><td class="num"><b>100.0</b></td><td class="num"><b>100.0</b></td></tr></tbody></table>`,
          desc: `<div style="font-weight:700;margin-bottom:6px">Descriptive Statistics 描述统计</div>
            <table class="spss-grid"><thead><tr><th>变量</th><th>N</th><th>Minimum</th><th>Maximum</th><th>Mean</th><th>Std. Deviation</th></tr></thead>
            <tbody><tr><td>salary (当前工资)</td><td class="num">474</td><td class="num">15750</td><td class="num">135000</td><td class="num">34419.57</td><td class="num">17075.66</td></tr></tbody></table>`,
          chart: `<div style="font-weight:700;margin-bottom:6px">Bar Chart · 学历分布（双击可打开图形编辑器）</div>
            <div style="display:flex;align-items:flex-end;gap:16px;height:95px;padding:10px 14px;background:#f8fafc;border:1px solid #d5dce6;border-radius:6px">
              <div style="text-align:center"><div style="width:42px;height:66px;background:#3b5bdb;border-radius:4px 4px 0 0"></div><div style="font-size:11.5px;margin-top:3px">本科 62%</div></div>
              <div style="text-align:center"><div style="width:42px;height:32px;background:#0c8599;border-radius:4px 4px 0 0"></div><div style="font-size:11.5px;margin-top:3px">硕士 28%</div></div>
              <div style="text-align:center"><div style="width:42px;height:14px;background:#f08c00;border-radius:4px 4px 0 0"></div><div style="font-size:11.5px;margin-top:3px">博士 10%</div></div>
            </div>`,
        };
        const showOv = k => {
          $$('#ovTree div').forEach(d => d.classList.toggle('on', d.dataset.ov === k));
          main.innerHTML = items[k];
        };
        $$('#ovTree div').forEach(d => d.addEventListener('click', () => showOv(d.dataset.ov)));
        showOv('freq');
      },
    },
    syntax: {
      note: '<b>Syntax Editor 语法编辑窗口（.sps）：</b>记录可重复执行的 SPSS 命令语句。不用死记语法——在任意对话框配好选项后点击 <b>Paste（粘贴）</b>，SPSS 就会把对应命令自动写进这里，方便论文复现与批量重跑。',
      render() {
        return `<div class="spss-win fadein">
          <div class="spss-title"><span class="dots"><i></i><i></i><i></i></span>Syntax1.sps — IBM SPSS Statistics Syntax Editor<span class="sub">文件后缀：.sps</span></div>
          <div style="background:#1e293b;color:#e2e8f0;padding:14px 16px;font-family:var(--mono);font-size:13px;line-height:1.7">
            <div style="color:#94a3b8">* 通过对话框点击 Paste 自动生成的 SPSS 语法（每条命令以句点 . 结尾）.</div>
            <div><span style="color:#38bdf8">FREQUENCIES</span> VARIABLES=gender edu</div>
            <div>  /ORDER=ANALYSIS.</div>
            <div style="margin-top:6px"><span style="color:#38bdf8">DESCRIPTIVES</span> VARIABLES=salary</div>
            <div>  /STATISTICS=MEAN STDDEV MIN MAX.</div>
          </div>
          <div class="spss-foot">
            <span class="spss-fbtn hi">▶ Run Selection 运行选中命令</span>
            <span class="spss-fbtn">File › Save As (.sps)</span>
          </div>
        </div>`;
      },
    },
    workbook: {
      note: '<b>Workbook 工作簿模式（.spwb，SPSS 28–32 新增）：</b>类似 Jupyter Notebook，把<b>文字说明、语法块和统计输出表</b>整合在同一个窗口里。若习惯教材的传统分窗风格，可在右下角或 <code>IBM SPSS Statistics › Settings... › General › Application Mode</code> 切回 <b>Classic</b> 模式（<code>.spv</code>）。',
      render() {
        return `<div class="spss-win fadein">
          <div class="spss-title"><span class="dots"><i></i><i></i><i></i></span>Workbook1.spwb — IBM SPSS Statistics 32 Workbook<span class="sub">文件后缀：.spwb</span></div>
          <div style="padding:12px 14px;background:#fff;display:flex;flex-direction:column;gap:10px">
            <div style="border-left:3px solid var(--accent);padding:6px 10px;background:#f8fafc;border-radius:0 6px 6px 0">
              <div style="font-size:11.5px;color:#64748b">Text 段落块</div>
              <div><b>员工工资描述统计</b>：对比初始工资与当前工资分布。</div>
            </div>
            <div style="background:#1e293b;color:#e2e8f0;padding:8px 12px;border-radius:6px;font-family:var(--mono);font-size:12.5px">
              <span style="color:#38bdf8">DESCRIPTIVES</span> VARIABLES=salary salbegin /STATISTICS=MEAN STDDEV.
            </div>
            <div style="border:1px solid #d5dce6;border-radius:6px;padding:8px 10px">
              <div style="font-size:11.5px;color:#0c8599;font-weight:700;margin-bottom:4px">Output 嵌入输出块（支持右侧 AI Output Assistant 解读）</div>
              <table class="spss-grid"><thead><tr><th>变量</th><th>N</th><th>Mean</th><th>Std. Deviation</th></tr></thead>
              <tbody><tr><td>salary</td><td class="num">474</td><td class="num">34419.57</td><td class="num">17075.66</td></tr></tbody></table>
            </div>
          </div>
          <div class="spss-foot">
            <span class="spss-fbtn">Application Mode: Workbook ⇄ Classic</span>
          </div>
        </div>`;
      },
    },
  };

  function showWin(k) {
    tabs.forEach(b => b.classList.toggle('sel', b.dataset.win === k));
    stage.innerHTML = VIEWS[k].render();
    note.innerHTML = VIEWS[k].note;
    if (VIEWS[k].after) VIEWS[k].after();
  }
  tabs.forEach(b => b.addEventListener('click', () => showWin(b.dataset.win)));
  showWin('data');

  // Interactive Menubar Explorer (macOS IBM SPSS Statistics 32)
  const MENUS = [
    { id: 'IBM SPSS Statistics', zh: '应用', role: 'macOS 专属应用菜单：全局偏好设置、语言切换与工作模式', cmds: ['Settings...（⌘ + , 全局设置）', 'Settings › Language（中英文切换）', 'Settings › General › Application Mode（Classic / Workbook）', 'Quit SPSS Statistics（⌘ + Q）'] },
    { id: 'File', zh: '文件', role: '新建、打开、导入外部数据、保存与导出', cmds: ['New › Data / Output / Syntax / Workbook', 'Import Data › Excel / CSV Data（新版推荐）', 'Open › Data (.sav)', 'Save / Save As (.sav / .spv / .spwb)'] },
    { id: 'Edit', zh: '编辑', role: '复制粘贴、查找替换、插入变量/个案（亦含 Options 入口）', cmds: ['Undo / Redo（⌘Z / ⇧⌘Z）', 'Insert Variable / Insert Cases', 'Find / Replace（⌘F）', 'Options...（同左上角 Settings...）'] },
    { id: 'View', zh: '视图', role: '控制窗口外观与数据视图显示方式', cmds: ['Value Labels（切换显示 1/2 还是 男/女）', 'Toolbars › Customize（自定义工具栏）', 'Menu Editor（自定义菜单）', 'Grid Lines / Fonts'] },
    { id: 'Data', zh: '数据', role: '对“个案（行）”与整体数据表结构做整理（不改变量公式）', cmds: ['Sort Cases（个案排序）', 'Select Cases（样本筛选）', 'Split File（拆分文件分组分析）', 'Aggregate（分类汇总） / Transpose（转置）'] },
    { id: 'Transform', zh: '转换', role: '对“变量（列）”做数学变换、派生新列或重新编码', cmds: ['Compute Variable（公式计算新变量）', 'Recode into Different Variables（重编码为新变量）', 'Count Values within Cases（个案计数）', 'Rank Cases（生成秩次新变量）'] },
    { id: 'Analyze', zh: '分析', role: '核心统计分析主菜单，90% 的统计方法都在这里', cmds: ['Descriptive Statistics（频数/描述/探索/交叉表）', 'Compare Means and Proportions（三种 t 检验 / 单因子方差分析）', 'Correlate & Regression（相关与回归）', 'Classify（聚类/判别） / Dimension Reduction（因子分析）'] },
    { id: 'Graphs', zh: '图形', role: '绘制高质量统计图，支持可视化拖拽构建', cmds: ['Chart Builder（图形构建器）', 'Legacy Dialogs › Bar / Boxplot / Scatter / Histogram', '箱线图、散点图、直方图、折线图'] },
    { id: 'Extensions', zh: '扩展', role: 'SPSS 24–32 新增菜单：管理 Python / R 插件与扩展命令', cmds: ['Extension Hub（安装官方扩展插件）', 'Install Local Extension Bundle', 'Python / R 集成扩展'] },
  ];
  const bar = $('#menuExplorerBar');
  const body = $('#menuExplorerBody');
  bar.innerHTML = MENUS.map(m => `<span data-m="${m.id}" style="cursor:pointer">${m.id} <small style="opacity:.7">${m.zh}</small></span>`).join('');
  function showMenu(id) {
    const m = MENUS.find(x => x.id === id);
    $$('span', bar).forEach(s => s.classList.toggle('hi', s.dataset.m === id));
    body.innerHTML = `<div style="font-weight:700;font-size:15px;margin-bottom:4px">${m.id}（${m.zh}）菜单 —— ${m.role}</div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">${m.cmds.map(c => `<span style="background:#f1f5f9;border:1px solid #cbd5e1;border-radius:6px;padding:3px 9px;font-size:13px">${esc(c)}</span>`).join('')}</div>`;
  }
  $$('span', bar).forEach(s => s.addEventListener('click', () => showMenu(s.dataset.m)));
  showMenu('Analyze');
})();

/* ==================== §2: Interactive Data View / Variable View Switcher ==================== */
(() => {
  const wrap = $('#sheetMockup');
  const exp = $('#sheetExplain');
  const toggleBtn = $('#toggleValLabels');
  const dvTools = $('#dvTools');

  const DATA = [
    { id: 101, gender: 1, edu: 2, salary: 57000.00, jobcat: 3 },
    { id: 102, gender: 1, edu: 1, salary: 40200.00, jobcat: 1 },
    { id: 103, gender: 2, edu: 2, salary: 48500.00, jobcat: 2 },
    { id: 104, gender: 2, edu: 3, salary: 66200.00, jobcat: 3 },
    { id: 105, gender: 1, edu: 1, salary: 28900.00, jobcat: 1 },
    { id: 106, gender: 2, edu: 2, salary: 999999.00, jobcat: 2 },
  ];
  const VAL_MAP = {
    gender: { 1: '男', 2: '女' },
    edu: { 1: '本科及以下', 2: '硕士', 3: '博士' },
    jobcat: { 1: '职员', 2: '技术员', 3: '经理' },
  };
  const VARS = [
    { name: 'id', type: 'Numeric', width: 8, dec: 0, label: '员工编号', values: 'None', missing: 'None', m: 'nominal', mTxt: 'Nominal' },
    { name: 'gender', type: 'Numeric', width: 8, dec: 0, label: '性别', values: '{1, 男}...', missing: 'None', m: 'nominal', mTxt: 'Nominal' },
    { name: 'edu', type: 'Numeric', width: 8, dec: 0, label: '学历层次', values: '{1, 本科及以下}...', missing: 'None', m: 'ordinal', mTxt: 'Ordinal' },
    { name: 'salary', type: 'Numeric', width: 10, dec: 2, label: '当前年薪（元）', values: 'None', missing: '999999', m: 'scale', mTxt: 'Scale' },
    { name: 'jobcat', type: 'Numeric', width: 8, dec: 0, label: '岗位类别', values: '{1, 职员}...', missing: 'None', m: 'nominal', mTxt: 'Nominal' },
  ];
  const COL_INFO = {
    Name: '<b>Name（变量名）：</b>分析中引用变量的唯一标识。首字符可以是英文、中文或 <code>@</code>，<b>不能以数字开头</b>；英文不区分大小写；不能含 <code>! ? *</code> 或空格，不能以 <code>_</code> 或 <code>.</code> 结尾，也不能使用保留字（<code>ALL/BY/AND/NOT/OR/EQ</code>）。',
    Type: '<b>Type（变量类型）：</b>最常用三种基本类型：<b>Numeric（数值型）</b>、<b>String（字符型，不能做算术运算）</b>、<b>Date（日期型）</b>。数值型还可切换 Comma（千分位逗号）、Dollar（美元）、Scientific notation（科学计数法）等显示格式。',
    Width: '<b>Width（宽度）：</b>单元格最多显示的字符/数字总位数（含小数点），默认 8。数值较长或中文字符较多时需调大。',
    Decimals: '<b>Decimals（小数位数）：</b>控制数据视图中显示几位小数（默认 2）。像性别、学历这类整数代码通常改为 <code>0</code>。',
    Label: '<b>Label（变量标签）：</b>对简短英文变量名（如 <code>jobcat</code>）的详细中文说明，会在 Output 输出表格中直接显示，大幅提升可读性。',
    Values: '<b>Values（值标签）：</b>给定类/定序变量的数字代码贴上文字说明（如 <code>1=男, 2=女</code>）。开启 <code>View › Value Labels</code> 后，数据视图和输出结果都会自动显示“男/女”。',
    Missing: '<b>Missing（缺失值）：</b>声明哪些特殊数字（如 <code>999999</code> 或 <code>-1</code>）代表漏填/无效值。设置后 SPSS 在计算均值、回归时会自动排除它们，而不会把 999999 当真实工资算进去！',
    Measure: '<b>Measure（计量尺度）：</b>标明变量是 <b>Scale（标度，尺子图标）</b>、<b>Ordinal（有序，三柱图标）</b> 还是 <b>Nominal（名义，三圆图标）</b>，决定该变量适合哪些统计检验与图形。',
  };

  const ico16 = m => `<span style="display:inline-flex;width:16px;height:16px;flex:0 0 16px">${SpssUI.MEASURE_ICO[m]}</span>`;
  let mode = 'data';
  let showLabels = false;
  let activeCol = 'Values';

  function render() {
    dvTools.style.display = mode === 'data' ? 'flex' : 'none';
    toggleBtn.classList.toggle('sel', showLabels);

    let gridHtml = '';
    if (mode === 'data') {
      const headers = ['id', 'gender', 'edu', 'salary', 'jobcat'];
      const ths = headers.map(h => {
        const v = VARS.find(x => x.name === h);
        return `<th><span style="display:inline-flex;align-items:center;gap:4px">${ico16(v.m)}${h}</span></th>`;
      }).join('');
      const trs = DATA.map((r, i) => `<tr>
        <td class="rn">${i + 1}</td>
        <td class="num">${r.id}</td>
        <td class="${showLabels ? 'hi' : 'num'}">${showLabels ? VAL_MAP.gender[r.gender] : r.gender}</td>
        <td class="${showLabels ? 'hi' : 'num'}">${showLabels ? VAL_MAP.edu[r.edu] : r.edu}</td>
        <td class="num${r.salary === 999999 ? ' hi' : ''}" title="${r.salary === 999999 ? '用户自定义缺失值' : ''}">${r.salary.toFixed(2)}</td>
        <td class="${showLabels ? 'hi' : 'num'}">${showLabels ? VAL_MAP.jobcat[r.jobcat] : r.jobcat}</td>
      </tr>`).join('');
      gridHtml = `<table class="spss-grid"><thead><tr><th></th>${ths}</tr></thead><tbody>${trs}</tbody></table>`;
      exp.innerHTML = showLabels
        ? '<b>已开启 Value Labels（值标签显示）：</b>底层存的依然是数字 <code>1 / 2 / 3</code>，但界面直观显示为“男/女”“本科/硕士/博士”。注意第 6 行工资 <code>999999.00</code> 已在变量视图标为缺失值。'
        : '<b>Data View（数据视图）：</b>每一行 = 1 名员工（Case），每一列 = 1 个变量（Variable）。点上方“切换值标签显示”看看 1/2 变成文字的效果，或点左下角 <b>Variable View</b> 查看变量说明书。';
    } else {
      const cols = ['Name', 'Type', 'Width', 'Decimals', 'Label', 'Values', 'Missing', 'Measure'];
      const ths = cols.map(c => `<th class="${c === activeCol ? 'hi' : ''}" data-col="${c}" style="cursor:pointer" title="点击查看 ${c} 说明">${c} ▾</th>`).join('');
      const trs = VARS.map((v, i) => `<tr>
        <td class="rn">${i + 1}</td>
        <td class="${activeCol === 'Name' ? 'hi' : ''}"><b>${v.name}</b></td>
        <td class="${activeCol === 'Type' ? 'hi' : ''}">${v.type}</td>
        <td class="num${activeCol === 'Width' ? ' hi' : ''}">${v.width}</td>
        <td class="num${activeCol === 'Decimals' ? ' hi' : ''}">${v.dec}</td>
        <td class="${activeCol === 'Label' ? 'hi' : ''}">${v.label}</td>
        <td class="${activeCol === 'Values' ? 'hi' : ''}">${v.values}</td>
        <td class="${activeCol === 'Missing' ? 'hi' : ''}">${v.missing}</td>
        <td class="${activeCol === 'Measure' ? 'hi' : ''}"><span style="display:inline-flex;align-items:center;gap:5px">${ico16(v.m)}${v.mTxt}</span></td>
      </tr>`).join('');
      gridHtml = `<table class="spss-grid"><thead><tr><th></th>${ths}</tr></thead><tbody>${trs}</tbody></table>`;
      exp.innerHTML = COL_INFO[activeCol];
    }

    wrap.innerHTML = `<div class="spss-win">
      <div class="spss-title"><span class="dots"><i></i><i></i><i></i></span>employeedata.sav — ${mode === 'data' ? 'Data View（数据视图）' : 'Variable View（变量视图 · 点击列头看解释）'}<span class="sub">6 个案 × 5 变量</span></div>
      <div style="overflow-x:auto">${gridHtml}</div>
      <div class="spss-sheet-tabs">
        <button type="button" class="${mode === 'data' ? 'on' : ''}" data-tab="data">Data View 数据视图</button>
        <button type="button" class="${mode === 'var' ? 'on' : ''}" data-tab="var">Variable View 变量视图</button>
      </div>
    </div>`;

    $$('.spss-sheet-tabs button', wrap).forEach(b => b.addEventListener('click', () => { mode = b.dataset.tab; render(); }));
    $$('th[data-col]', wrap).forEach(th => th.addEventListener('click', () => { activeCol = th.dataset.col; render(); }));
  }

  toggleBtn.addEventListener('click', () => { showLabels = !showLabels; render(); });
  render();

  // Populate Measure reference table with crisp SPSS SVG icons
  const mRows = [
    { ico: ico16('scale'), name: 'Scale 标度（定距/定比）', mean: '真正的连续数值，加减乘除与差值都有意义', ops: '均值、标准差、t 检验、相关与回归', ex: '工资 salary、身高、年龄、受教育年限' },
    { ico: ico16('ordinal'), name: 'Ordinal 有序（定序）', mean: '类别之间有明确高低/先后顺序，但相邻间隔未必相等', ops: '排序、中位数、秩相关、非参数检验', ex: '满意度 1–5、学历层次（本科/硕士/博士）' },
    { ico: ico16('nominal'), name: 'Nominal 名义（定类）', mean: '纯分类标签，数字仅作代号，没有大小优劣之分', ops: '频数、百分比、众数、卡方检验', ex: '性别（1=男, 2=女）、城市、岗位类别' },
  ];
  $('#measureTable tbody').innerHTML = mRows.map(r =>
    `<tr><td><span style="display:inline-flex;align-items:center;gap:7px;font-weight:700">${r.ico}${r.name}</span></td><td>${r.mean}</td><td>${r.ops}</td><td>${r.ex}</td></tr>`
  ).join('');
})();

/* ==================== §3: Walkthrough — Manual Variable Creation & Data Entry ==================== */
(() => {
  const ico16 = m => `<span style="display:inline-flex;width:16px;height:16px;flex:0 0 16px">${SpssUI.MEASURE_ICO[m]}</span>`;
  SpssUI.walkthrough($('#wtManual'), {
    steps: [
      {
        label: '在变量视图建 3 个变量',
        type: 'html',
        html: `<div class="spss-win">
          <div class="spss-title"><span class="dots"><i></i><i></i><i></i></span>Untitled1 — Variable View<span class="sub">第 1 步：定义 Name / Type / Decimals / Label</span></div>
          <div style="overflow-x:auto"><table class="spss-grid">
            <thead><tr><th></th><th>Name</th><th>Type</th><th>Width</th><th>Decimals</th><th>Label</th><th>Values</th><th>Missing</th><th>Measure</th></tr></thead>
            <tbody>
              <tr class="newrow"><td class="rn">1</td><td class="hi">gender</td><td>Numeric</td><td class="num">8</td><td class="num hi">0</td><td class="hi">性别</td><td>None</td><td>None</td><td>Unknown</td></tr>
              <tr class="newrow"><td class="rn">2</td><td class="hi">salary</td><td>Numeric</td><td class="num">10</td><td class="num hi">2</td><td class="hi">当前工资</td><td>None</td><td>None</td><td>Unknown</td></tr>
              <tr class="newrow"><td class="rn">3</td><td class="hi">edu</td><td>Numeric</td><td class="num">8</td><td class="num hi">0</td><td class="hi">学历层次</td><td>None</td><td>None</td><td>Unknown</td></tr>
            </tbody>
          </table></div>
        </div>`,
        note: '先点击左下角 <b>Variable View</b>，在 <code>Name</code> 列依次输入 <code>gender</code>、<code>salary</code>、<code>edu</code>；把 <code>gender</code> 和 <code>edu</code> 的 <code>Decimals</code> 设为 <code>0</code>，并在 <code>Label</code> 列写清中文含义。',
      },
      {
        label: '设置 Values 值标签',
        type: 'html',
        html: `<div class="spss-win">
          <div class="spss-title"><span class="dots"><i></i><i></i><i></i></span>Value Labels（值标签对话框）<span class="sub">点击 gender 行的 Values 单元格右侧 "..." 按钮</span></div>
          <div class="spss-sub" style="margin:12px">
            <div class="spss-sub-hd"><span>Value Labels — gender (性别)</span><span>先点 Add 再点 OK</span></div>
            <div class="spss-sub-grid">
              <div class="spss-grp">
                <div class="spss-grp-t">输入代码与对应文字</div>
                <div class="spss-opt hi"><span class="mark">▸</span><span>Value (值): <span class="valbox">1</span></span></div>
                <div class="spss-opt hi"><span class="mark">▸</span><span>Label (标签): <span class="valbox">男</span></span></div>
                <div style="margin-top:8px"><span class="spss-sbtn hi" style="display:inline-block">Add 添加</span></div>
              </div>
              <div class="spss-grp">
                <div class="spss-grp-t">已添加的值标签列表</div>
                <div class="spss-opt"><span class="mark">✓</span><span><code>1.00 = "男"</code></span></div>
                <div class="spss-opt hi"><span class="mark">✓</span><span><code>2.00 = "女"</code></span></div>
              </div>
            </div>
          </div>
          <div class="spss-foot"><span class="spss-fbtn ok hi">OK 确定</span><span class="spss-fbtn">Cancel 取消</span></div>
        </div>`,
        note: '点击 <code>gender</code> 行 <code>Values</code> 单元格的 <code>...</code> 按钮打开 <b>Value Labels</b>：输入 Value=<code>1</code>、Label=<code>男</code> 后点 <b>Add</b>；再输入 <code>2</code> / <code>女</code> 点 <b>Add</b>，最后点 <b>OK</b>。同样方法给 <code>edu</code> 添加 <code>1=本科, 2=硕士, 3=博士</code>。',
      },
      {
        label: '设置 Missing 缺失值',
        type: 'html',
        html: `<div class="spss-win">
          <div class="spss-title"><span class="dots"><i></i><i></i><i></i></span>Missing Values（缺失值对话框）<span class="sub">点击 salary 行的 Missing 单元格 "..."</span></div>
          <div class="spss-sub" style="margin:12px">
            <div class="spss-sub-hd"><span>Missing Values — salary (当前工资)</span><span>排除无效代码</span></div>
            <div class="spss-sub-grid">
              <div class="spss-grp">
                <div class="spss-grp-t">选择缺失值定义方式</div>
                <div class="spss-opt"><span class="mark">○</span><span>No missing values（无缺失值，默认）</span></div>
                <div class="spss-opt hi"><span class="mark">◉</span><span>Discrete missing values（离散缺失值，最多 3 个）: <span class="valbox">999999</span> <span class="valbox">-1</span></span></div>
                <div class="spss-opt"><span class="mark">○</span><span>Range plus one optional discrete missing value（连续区间 + 1 个离散值）</span></div>
              </div>
            </div>
          </div>
          <div class="spss-foot"><span class="spss-fbtn ok hi">OK 确定</span><span class="spss-fbtn">Cancel 取消</span></div>
        </div>`,
        note: '点击 <code>salary</code> 行 <code>Missing</code> 单元格的 <code>...</code>，选中 <b>Discrete missing values</b>，填入约定的无效代号（如 <code>999999</code> 或 <code>-1</code>）。此后所有统计计算都会自动跳过这些值。',
      },
      {
        label: '选定 Measure 尺度',
        type: 'html',
        html: `<div class="spss-win">
          <div class="spss-title"><span class="dots"><i></i><i></i><i></i></span>Untitled1 — Variable View<span class="sub">变量结构全部就绪</span></div>
          <div style="overflow-x:auto"><table class="spss-grid">
            <thead><tr><th></th><th>Name</th><th>Label</th><th>Values</th><th>Missing</th><th>Measure</th></tr></thead>
            <tbody>
              <tr><td class="rn">1</td><td><b>gender</b></td><td>性别</td><td>{1, 男}...</td><td>None</td><td class="hi"><span style="display:inline-flex;align-items:center;gap:4px">${ico16('nominal')}Nominal</span></td></tr>
              <tr><td class="rn">2</td><td><b>salary</b></td><td>当前工资</td><td>None</td><td>999999, -1</td><td class="hi"><span style="display:inline-flex;align-items:center;gap:4px">${ico16('scale')}Scale</span></td></tr>
              <tr><td class="rn">3</td><td><b>edu</b></td><td>学历层次</td><td>{1, 本科}...</td><td>None</td><td class="hi"><span style="display:inline-flex;align-items:center;gap:4px">${ico16('ordinal')}Ordinal</span></td></tr>
            </tbody>
          </table></div>
        </div>`,
        note: '最后在 <code>Measure</code> 列下拉设置计量尺度：<code>gender → Nominal</code>、<code>salary → Scale</code>、<code>edu → Ordinal</code>。如果有多个结构相同的题项（如李克特量表），可以右键行号 <b>Copy → Paste</b> 批量复制属性。',
      },
      {
        label: '切到数据视图录入并保存 .sav',
        type: 'html',
        html: `<div class="spss-win">
          <div class="spss-title"><span class="dots"><i></i><i></i><i></i></span>my_survey.sav — Data View<span class="sub">File › Save As › *.sav</span></div>
          <div style="overflow-x:auto"><table class="spss-grid">
            <thead><tr><th></th><th>gender</th><th>salary</th><th>edu</th></tr></thead>
            <tbody>
              <tr class="newrow"><td class="rn">1</td><td class="num">1</td><td class="num">52000.00</td><td class="num">2</td></tr>
              <tr class="newrow"><td class="rn">2</td><td class="num">2</td><td class="num">43800.00</td><td class="num">1</td></tr>
              <tr class="newrow"><td class="rn">3</td><td class="num">2</td><td class="num">999999.00</td><td class="num">3</td></tr>
            </tbody>
          </table></div>
          <div class="spss-foot"><span class="spss-fbtn hi">File › Save As › my_survey.sav</span></div>
        </div>`,
        note: '切回 <b>Data View</b> 像填 Excel 一样逐行输入数字代码（直接敲 <code>1</code> / <code>2</code> 最快），录完后点 <code>File › Save As</code> 保存为 <code>.sav</code> 文件即可完整保留刚才配置的所有属性。',
      },
    ],
  });
})();

/* ==================== §4: Walkthrough — Importing Excel & CSV ==================== */
(() => {
  SpssUI.walkthrough($('#wtImport'), {
    steps: [
      {
        label: '菜单：导入 Excel',
        type: 'menu',
        cfg: {
          topMenu: 'File',
          path: 'File › Import Data › Excel...（或 File › Open › Data）',
          columns: [
            [
              { en: 'New', zh: '新建', arrow: true },
              { en: 'Open', zh: '打开', arrow: true },
              { en: 'Import Data', zh: '导入数据', arrow: true, hi: true },
              { en: 'Save', zh: '保存', sep: true },
              { en: 'Save As...', zh: '另存为' },
            ],
            [
              { en: 'Database', zh: '数据库', arrow: true },
              { en: 'Excel...', zh: 'Excel 文件 (.xlsx)', hi: true },
              { en: 'CSV Data...', zh: 'CSV 文件 (.csv)' },
              { en: 'Text Data...', zh: '文本文件 (.txt)' },
              { en: 'Stata...', zh: 'Stata (.dta)' },
            ],
          ],
        },
        note: '新版 SPSS 推荐直接走 <code>File › Import Data › Excel...</code>；经典路径（附录 A.2.3）是 <code>File › Open › Data...</code>，再把右下角 <b>Files of type</b> 改成 <code>Excel (*.xls, *.xlsx, *.xlsm)</code>。',
      },
      {
        label: 'Excel 导入选项（关键勾选）',
        type: 'html',
        html: `<div class="spss-win">
          <div class="spss-title"><span class="dots"><i></i><i></i><i></i></span>Read Excel File / Opening Excel Data Source<span class="sub">employeedata.xlsx</span></div>
          <div class="spss-sub" style="margin:12px">
            <div class="spss-sub-hd"><span>Excel 导入设置</span><span>勾选首行变量名</span></div>
            <div class="spss-sub-grid">
              <div class="spss-grp">
                <div class="spss-grp-t">工作表与变量名</div>
                <div class="spss-opt"><span class="mark">▸</span><span>Worksheet (工作表): <span class="valbox">Sheet1 [A1:E475]</span></span></div>
                <div class="spss-opt hi"><span class="mark">☑</span><span>Read variable names from first row of data（从第一行读取变量名）</span></div>
                <div class="spss-opt"><span class="mark">▸</span><span>Range (读取范围，留空读全表): <span class="valbox"></span></span></div>
              </div>
              <div class="spss-grp">
                <div class="spss-grp-t">Preview 预览（前 2 行）</div>
                <table class="spss-grid"><thead><tr><th>id</th><th>gender</th><th>salary</th></tr></thead>
                <tbody><tr><td class="num">1</td><td class="num">1</td><td class="num">57000</td></tr><tr><td class="num">2</td><td class="num">1</td><td class="num">40200</td></tr></tbody></table>
              </div>
            </div>
          </div>
          <div class="spss-foot"><span class="spss-fbtn ok hi">OK 确定</span><span class="spss-fbtn">Paste</span><span class="spss-fbtn">Cancel</span></div>
        </div>`,
        note: '<b>最关键的一勾：</b>确认勾选 <code>Read variable names from first row of data</code>，这样 Excel 第 1 行的表头才会变成变量名，否则表头会被当成第 1 条数据导致整列变成字符型！多工作表时在 <code>Worksheet</code> 里选对 Sheet。',
      },
      {
        label: '菜单：导入 CSV',
        type: 'menu',
        cfg: {
          topMenu: 'File',
          path: 'File › Import Data › CSV Data...',
          columns: [
            [
              { en: 'New', zh: '新建', arrow: true },
              { en: 'Open', zh: '打开', arrow: true },
              { en: 'Import Data', zh: '导入数据', arrow: true, hi: true },
              { en: 'Save As...', zh: '另存为', sep: true },
            ],
            [
              { en: 'Excel...', zh: 'Excel (.xlsx)' },
              { en: 'CSV Data...', zh: 'CSV 逗号分隔文件', hi: true },
              { en: 'Text Data...', zh: '通用文本向导' },
            ],
          ],
        },
        note: 'CSV 是纯文本表格，跨软件（Python / R / Excel）最通用。选择 <code>File › Import Data › CSV Data...</code> 选中你的 <code>.csv</code> 文件。',
      },
      {
        label: 'CSV 编码与分隔符防踩坑',
        type: 'html',
        html: `<div class="spss-win">
          <div class="spss-title"><span class="dots"><i></i><i></i><i></i></span>Read CSV File<span class="sub">survey_utf8.csv</span></div>
          <div class="spss-sub" style="margin:12px">
            <div class="spss-sub-hd"><span>CSV 解析参数</span><span>防中文乱码与列错位</span></div>
            <div class="spss-sub-grid">
              <div class="spss-grp">
                <div class="spss-grp-t">结构与分隔符</div>
                <div class="spss-opt hi"><span class="mark">☑</span><span>First line contains variable names（首行为变量名）</span></div>
                <div class="spss-opt hi"><span class="mark">▸</span><span>Delimiter between values（分隔符）: <span class="valbox">Comma (,)</span></span></div>
                <div class="spss-opt"><span class="mark">▸</span><span>Decimal Symbol（小数点）: <span class="valbox">Period (.)</span></span></div>
              </div>
              <div class="spss-grp">
                <div class="spss-grp-t">字符编码（中文乱码排查）</div>
                <div class="spss-opt hi"><span class="mark">▸</span><span>Character Encoding（编码）: <span class="valbox">UTF-8</span></span></div>
                <div class="spss-opt"><span class="mark">○</span><span>若预览中文变乱码，切换为 <code>GBK / Local Encoding</code></span></div>
              </div>
            </div>
          </div>
          <div class="spss-foot"><span class="spss-fbtn ok hi">OK 确定</span><span class="spss-fbtn">Paste</span><span class="spss-fbtn">Cancel</span></div>
        </div>`,
        note: '导入 CSV 盯住三项：① <code>First line contains variable names</code> 勾选；② <code>Delimiter</code> 选 <code>Comma (,)</code>（若预览全挤在一列，多半是分号或制表符分隔）；③ 中文乱码时在编码下拉框里切换 <b>UTF-8</b> 与 <b>Local/GBK</b>，看预览正常再点 OK。',
      },
      {
        label: '导入后必做 3 项体检',
        type: 'html',
        html: `<div class="spss-win">
          <div class="spss-title"><span class="dots"><i></i><i></i><i></i></span>导入完成体检清单 — Variable View<span class="sub">导入只是开始，检查完再分析</span></div>
          <div style="padding:12px 14px;background:#fff;line-height:1.8">
            <div>1️⃣ <b>查 Type：</b>本来是工资、分数的列有没有因为混进了一个汉字或空格被识别成 <code>String</code>？若是，清洗后改回 <code>Numeric</code>。</div>
            <div>2️⃣ <b>查 Measure 与 Values：</b>SPSS 经常把 1/2/3 编码的分组变量自动判成 <code>Scale</code>，记得手动改成 <code>Nominal / Ordinal</code> 并补上 <code>Values</code> 值标签。</div>
            <div>3️⃣ <b>另存为 .sav：</b>立即执行 <code>File › Save As</code> 保存为 <code>.sav</code>，以后直接打开 <code>.sav</code> 开展分析。</div>
          </div>
        </div>`,
        note: '导入成功后切到 <b>Variable View</b> 做完这 3 项体检并保存为 <code>.sav</code>，后续第 2–8 课的所有操作才不会报错。',
      },
    ],
  });
})();

/* ==================== Exercises L1E1 - L1E5 ==================== */
Quiz.sort($('#e1Box'), {
  prog: 'L1E1',
  zones: [
    { id: 'sav', label: 'Data Editor 数据编辑窗口 (.sav)', cls: 'a' },
    { id: 'spv', label: 'Output Viewer 结果输出窗口 (.spv)', cls: 'b' },
    { id: 'sps', label: 'Syntax Editor 语法编辑窗口 (.sps)', cls: 'c' },
  ],
  items: [
    { text: '扩展名 .sav', zone: 'sav' },
    { text: '包含 Data View 与 Variable View', zone: 'sav' },
    { text: '扩展名 .spv', zone: 'spv' },
    { text: '显示统计表与可双击编辑的图形', zone: 'spv' },
    { text: '扩展名 .sps', zone: 'sps' },
    { text: '通过对话框 Paste 按钮生成命令代码', zone: 'sps' },
  ],
});

Quiz.sort($('#e2Box'), {
  prog: 'L1E2',
  zones: [
    { id: 'nom', label: 'Nominal 名义（定类）', cls: 'a' },
    { id: 'ord', label: 'Ordinal 有序（定序）', cls: 'b' },
    { id: 'sca', label: 'Scale 标度（定距/定比）', cls: 'c' },
  ],
  items: [
    { text: '性别（1=男, 2=女）', zone: 'nom' },
    { text: '所在城市（北京/上海/广州）', zone: 'nom' },
    { text: '课程满意度（1 很不满意 ~ 5 非常满意）', zone: 'ord' },
    { text: '学历等级（本科/硕士/博士）', zone: 'ord' },
    { text: '员工年薪（元）', zone: 'sca' },
    { text: '每周学习时长（小时）', zone: 'sca' },
  ],
});

Quiz.tf($('#e3Box'), [
  { s: 'SPSS 变量名可以用中文或英文字母开头，但不能以数字开头（如 <code>1score</code> 不合法）。', a: true, why: '正确！首字符可以是英文、中文或 @，不能是数字。' },
  { s: '在 SPSS 中，<code>Salary</code> 和 <code>salary</code> 会被视为两个不同的变量。', a: false, why: '错误！SPSS 变量名不区分英文大小写，二者被视为同名。' },
  { s: 'SPSS 系统保留字（如 <code>ALL</code>、<code>AND</code>、<code>BY</code>、<code>NOT</code>）不能用作变量名。', a: true, why: '正确！保留字在语法中有特殊含义，不能作变量名。' },
  { s: '为了好看，可以把变量名写成 <code>score_</code>（以下划线结尾）。', a: false, why: '错误！下划线 <code>_</code> 和圆点 <code>.</code> 不能作为变量名的最后一个字符。' },
], 'L1E3');

Quiz.mcq($('#e4Box'), {
  prog: 'L1E4',
  q: '问卷中“性别”一列录入的是数字 <code>1</code> 和 <code>2</code>，为了让 Data View 和统计输出表都能直接显示“男 / 女”，正确做法是？',
  options: [
    '在 Variable View 的 <code>Label</code> 列填入“1=男, 2=女”',
    '在 Variable View 的 <code>Values</code> 单元格点 <code>...</code>，依次添加 Value=1/Label=男 与 Value=2/Label=女，点 Add 后点 OK',
    '把 <code>Type</code> 改成 String，然后手工把 500 个 1 和 2 全部改成汉字',
    '在 <code>Missing</code> 列把 1 和 2 设为离散值',
  ],
  answer: 1,
  explain: '<code>Label</code> 是给整个变量起说明名（如“性别”），给每个取值贴文字标签必须在 <code>Values</code> 里逐项 Add；保留数字编码既方便录入又方便后续统计分析。',
});

Quiz.parsons($('#e5Box'), {
  prog: 'L1E5',
  lines: [
    '1. 检查 Excel 表格：第 1 行为变量名，无合并单元格与底部汇总行',
    '2. 在 SPSS 中点击 File › Import Data › Excel... 选中 .xlsx 文件',
    '3. 在导入对话框确认勾选 Read variable names from first row of data 并选对 Worksheet',
    '4. 点击 OK 导入后，切到 Variable View 检查 Type、Measure 并补充 Values / Missing',
    '5. 执行 File › Save As 将整理好的数据保存为 .sav 文件',
  ],
  explain: ' 记住标准闭环：清洗源表 → 导入并勾首行变量名 → 变量视图体检 → 保存为 <code>.sav</code>。',
});
