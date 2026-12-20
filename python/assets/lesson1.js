// Python Lesson 1 · AI 工具通用使用前置课与环境配置（Day 1–2）

/* ---------- local helper: persisted checklist ---------- */
function checklist(container, items, key, prog) {
  const store = 'python-l1-' + key;
  const raw = localStorage.getItem(store);
  const state = raw ? JSON.parse(raw) : items.map(() => false);
  need(state.length === items.length, 'checklist state length mismatch for ' + key);
  const bar = hel('div', { style: 'height:10px;background:#f1efe7;border-radius:99px;overflow:hidden;margin:6px 0 10px' }, '', container);
  const fill = hel('div', { style: 'height:100%;width:0;background:var(--true);transition:width .3s' }, '', bar);
  const list = hel('div', {}, '', container);
  const msg = hel('div', { class: 'msg' }, '', container);
  const paint = () => {
    const n = state.filter(Boolean).length;
    fill.style.width = (100 * n / items.length) + '%';
    if (n === items.length) {
      msg.className = 'msg ok';
      msg.innerHTML = `✓ ${items.length} 项全部完成，打卡成功！`;
      if (prog) Progress.mark(prog);
    } else {
      msg.className = 'msg info';
      msg.innerHTML = `已完成 ${n} / ${items.length} 项。`;
    }
  };
  items.forEach((it, i) => {
    const row = hel('label', { style: 'display:flex;gap:10px;align-items:flex-start;padding:8px 6px;border-bottom:1px dashed var(--line);cursor:pointer' }, '', list);
    const cb = hel('input', { type: 'checkbox', style: 'margin-top:6px;width:18px;height:18px;accent-color:var(--true);flex:none' }, null, row);
    cb.checked = state[i];
    hel('div', {}, `<b>${it.t}</b>${it.d ? `<div class="muted" style="font-size:14px">${it.d}</div>` : ''}`, row);
    cb.addEventListener('change', () => {
      state[i] = cb.checked;
      localStorage.setItem(store, JSON.stringify(state));
      paint();
    });
  });
  paint();
}

/* ================= §1 AI tools + 4-element prompt comparator & builder ================= */
(() => {
  const tools = [
    { icon: '💬', name: '网页对话型 AI', use: '概念拆解、报告提纲、英文精读、备考规划、模拟小测', tip: '多轮追问最顺手，记得给清四要素。' },
    { icon: '📄', name: '长文档 / PDF 阅读型', use: '通读教材目录、提炼论文/长报告要点、整理会议纪要', tip: '适合先传 96175473.pdf 目录理清全书脉络。' },
    { icon: '📊', name: '演示 / 办公辅助型', use: '把逐页大纲转成 PPT 初稿、辅助排版与配图建议', tip: '先定逐页结构再出稿，最后人工微调版式。' },
    { icon: '💻', name: '编程助手型', use: '解释陌生代码、定位报错行号、生成模拟 CSV 造数脚本', tip: '坚持“只要思路提示、不直接抄成品”。' },
  ];
  const grid = $('#toolGrid');
  tools.forEach(t => {
    hel('div', {
      class: 'col',
      style: 'flex:1 1 200px;border:1.5px solid var(--line);border-radius:14px;padding:12px 14px;background:#fffefb',
    }, `<div style="font-weight:700;font-size:15px;margin-bottom:4px">${t.icon} ${t.name}</div><div style="font-size:14px;margin-bottom:6px">${t.use}</div><div class="muted" style="font-size:13px">${t.tip}</div>`, grid);
  });

  const tagStyle = {
    role: 'background:var(--accent-soft);color:#23336e;border-bottom:2px solid var(--accent);padding:1px 4px;border-radius:4px;font-weight:600',
    ctx: 'background:var(--gold-soft);color:#6b4500;border-bottom:2px solid var(--gold);padding:1px 4px;border-radius:4px;font-weight:600',
    task: 'background:var(--true-soft);color:#1b5e20;border-bottom:2px solid var(--true);padding:1px 4px;border-radius:4px;font-weight:600',
    fmt: 'background:var(--meta-soft);color:#6b1d7a;border-bottom:2px solid var(--meta);padding:1px 4px;border-radius:4px;font-weight:600',
  };

  const examples = [
    {
      label: '日常概念拆解',
      bad: '多元回归是什么？',
      badWhy: '没有说明你的基础水平、场景和期望篇幅，AI 往往直接甩出满屏矩阵公式，越看越懵。',
      role: '我是大一/大二零基础本科生，',
      ctx: '刚接触《多元统计分析》里的多元线性回归，',
      task: '请用生活中的通俗类比讲清它是什么、解决什么问题、最容易混淆的点是什么，',
      fmt: '要求 300 字内 + 1 张简明对比表，讲完出 2 道选择题自测。',
    },
    {
      label: '课程报告大纲',
      bad: '帮我写一份苹果销售分析报告。',
      badWhy: '容易触发 AI 一键胡编数据和空话，不仅违反底线 1 和 2，而且内容千篇一律。',
      role: '我是经管/数据方向本科生，读者是任课老师，',
      ctx: '需要写一份约 2500 字的《苹果一年销售数据分析》课程报告，',
      task: '请先帮我设计逻辑清晰的三级提纲，并标注每部分建议补充的论据或数据来源，',
      fmt: '用分点层级列表输出；严禁替我编造任何真实数据或文献。',
    },
    {
      label: 'PPT 汇报框架',
      bad: '把我的报告做成 PPT。',
      badWhy: '没定页数、每页字数上限和配图要求，AI 常把整段正文直接堆到幻灯片上。',
      role: '我需要在课堂做 5 分钟小组汇报，',
      ctx: '已有一份《苹果一年销售数据分析》文字大纲，',
      task: '请帮我整理成一份 8 页的汇报 PPT 逐页框架，',
      fmt: '每页严格按“主标题 + 3 条以内要点（每条 ≤20 字）+ 建议图表 + 30 秒演讲提示”输出。',
    },
    {
      label: '写代码与排错',
      bad: '我代码报错了，帮我改好。',
      badWhy: '既没给代码也没贴完整报错，还直接要成品，既定位不了问题又学不到东西。',
      role: '我是 Python 初学者，',
      ctx: '自己写了一段计算苹果月销售额的脚本，运行时出现 TypeError（已附代码与完整报错），',
      task: '请用通俗语言说明错在哪一行、原因是什么，并给出修改思路，',
      fmt: '分“定位行号 → 原因 → 修改提示”三步输出，先不要直接给我完整答案。',
    },
  ];

  const tabs = $('#cmpTabs');
  const stage = $('#cmpStage');
  let cur = 0;
  const renderCmp = () => {
    $$('button', tabs).forEach((b, i) => b.classList.toggle('sel', i === cur));
    const e = examples[cur];
    stage.innerHTML = `
      <div class="row">
        <div class="col" style="background:var(--false-soft);border:1.5px solid #f4b6b6;border-radius:12px;padding:12px 14px">
          <div style="font-weight:700;color:var(--false);margin-bottom:6px">❌ 模糊提问</div>
          <div style="font-family:var(--mono);background:#fff;padding:8px 10px;border-radius:8px;margin-bottom:8px">${esc(e.bad)}</div>
          <div style="font-size:14px;color:#8a1c1c"><b>为什么效果差：</b>${e.badWhy}</div>
        </div>
        <div class="col" style="background:#fff;border:1.5px solid var(--true);border-radius:12px;padding:12px 14px">
          <div style="font-weight:700;color:var(--true);margin-bottom:6px">✅ 四要素专业提问</div>
          <div style="line-height:1.95;margin-bottom:8px">
            <span style="${tagStyle.role}">${esc(e.role)}</span><span style="${tagStyle.ctx}">${esc(e.ctx)}</span><span style="${tagStyle.task}">${esc(e.task)}</span><span style="${tagStyle.fmt}">${esc(e.fmt)}</span>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;font-size:12px">
            <span style="${tagStyle.role}">① 角色</span>
            <span style="${tagStyle.ctx}">② 背景</span>
            <span style="${tagStyle.task}">③ 任务</span>
            <span style="${tagStyle.fmt}">④ 格式约束</span>
          </div>
        </div>
      </div>`;
  };
  examples.forEach((e, i) => hel('button', {
    class: 'btn', onclick: () => { cur = i; renderCmp(); },
  }, e.label, tabs));
  renderCmp();

  // Interactive 4-element prompt builder
  const box = $('#builderBox');
  const wrap = hel('div', { style: 'border:1.5px solid var(--line);border-radius:16px;padding:14px 18px;background:#fffefb' }, '', box);
  const defs = [
    { key: 'role', label: '① 角色（你是谁 / 读者是谁）', val: '我是大二本科生，零编程基础，', cls: 'role' },
    { key: 'ctx', label: '② 背景（正在做什么 / 已有材料）', val: '正在学习《多元统计分析》第 3 章方差分析，', cls: 'ctx' },
    { key: 'task', label: '③ 任务（具体让 AI 做什么）', val: '请用“比较三个班级成绩”的例子讲清 F 检验和 Sig. 值的含义，', cls: 'task' },
    { key: 'fmt', label: '④ 格式约束（字数 / 表格 / 禁止项）', val: '控制在 250 字内，用 3 行对比表总结，并在最后出 2 道选择题考我。', cls: 'fmt' },
  ];
  const inputs = {};
  defs.forEach(d => {
    const row = hel('div', { style: 'margin:8px 0' }, '', wrap);
    hel('div', { style: 'font-size:13px;font-weight:600;margin-bottom:3px' }, `<span style="${tagStyle[d.cls]}">${d.label}</span>`, row);
    const inp = hel('input', { class: 'txt', value: d.val, style: 'width:100%;font-size:14px' }, null, row);
    inputs[d.key] = inp;
  });
  const preview = hel('div', { style: 'background:#f1efe7;border-radius:10px;padding:12px 14px;margin:12px 0 8px;line-height:1.9;font-size:15px' }, '', wrap);
  const status = hel('div', { class: 'msg' }, '', wrap);
  const tb = hel('div', { class: 'toolbar' }, '', wrap);
  const copyMsg = hel('span', { class: 'muted', style: 'font-size:13px' }, '');
  let plainText = '';
  hel('button', {
    class: 'btn primary small',
    onclick: () => navigator.clipboard.writeText(plainText).then(() => { copyMsg.innerHTML = '<span class="hl-ok">✓ 已复制四要素提问！</span>'; }),
  }, '📋 复制组合提问', tb);
  hel('button', {
    class: 'btn small',
    onclick: () => {
      const e = examples[cur];
      inputs.role.value = e.role;
      inputs.ctx.value = e.ctx;
      inputs.task.value = e.task;
      inputs.fmt.value = e.fmt;
      updateBuilder();
    },
  }, '导入当前上方示例', tb);
  tb.appendChild(copyMsg);

  const updateBuilder = () => {
    const missing = [];
    const htmlParts = [];
    const plainParts = [];
    defs.forEach(d => {
      const v = inputs[d.key].value.trim();
      if (!v) missing.push(d.label.split('（')[0]);
      else {
        htmlParts.push(`<span style="${tagStyle[d.cls]}">${esc(v)}</span>`);
        plainParts.push(v);
      }
    });
    plainText = plainParts.join('');
    preview.innerHTML = htmlParts.length ? htmlParts.join(' ') : '<span class="muted">（请在上方填入至少一项要素）</span>';
    if (missing.length === 0) {
      status.className = 'msg ok';
      status.innerHTML = '✓ 四要素齐全！发送后若不满意，可继续追问“再举一个反例”或“精简一半字数”。';
    } else {
      status.className = 'msg warn';
      status.innerHTML = `⚠️ 还缺少：<b>${missing.join('、')}</b>，补齐后回答会精准很多。`;
    }
    copyMsg.textContent = '';
  };
  Object.values(inputs).forEach(inp => inp.addEventListener('input', updateBuilder));
  updateBuilder();
})();

PyRunner($('#r1'), {
  title: 'hello_day1.py（认识 Python 解释器）',
  code: `
goal = "20天拿下Python与多元统计"
hours_per_day = 4
total_days = 20

print("学习目标：", goal)
print("总学习时长：", hours_per_day * total_days, "小时")
print("把 Python 当计算器：17/3 =", round(17 / 3, 2), "，2的8次方 =", 2 ** 8)
`,
});

/* ================= §2 Workflow switcher: Report 5-step vs PPT 8-slide ================= */
(() => {
  const reportSteps = [
    {
      name: '① 选题破冰',
      human: '明确课程要求、字数与研究对象（如《苹果一年销售数据分析》）。',
      ai: '提供 3–5 个可分析切入角度（季节波动、促销效果、地区差异等）。',
      prompt: '我要写一篇本科数据分析课程报告，数据是某果企 12 个月苹果销售记录，请给 4 个适合用 t 检验/方差分析/回归切入的分析问题。',
      warn: '选题必须贴合你手里真实可用的字段，别选完全没数据的宏大题目。',
    },
    {
      name: '② 搭逻辑大纲',
      human: '确定核心结论走向与必含章节（引言 → 数据与方法 → 实证结果 → 建议）。',
      ai: '生成清晰的三级提纲，并标注每节需要放哪张统计表或哪张图。',
      prompt: '请基于上述主题设计三级提纲，注明每节建议对应的统计方法与图表类型，不要替我编造具体数值。',
      warn: '先改满意大纲再动笔，框架歪了后面全得返工。',
    },
    {
      name: '③ 分段润色与降重',
      human: '先写出自己的粗稿与 SPSS/Python 实算数字。',
      ai: '润色书面表达、梳理段落衔接、提供同义学术改写方案。',
      prompt: '这是我自己写的“回归结果分析”初稿，里面的数字均为 SPSS 实算结果。请帮我润色为更精炼的学术书面语，严禁改动任何数字。',
      warn: '润色后逐字核对所有数字和正负号，防止 AI 改写时顺手改错结论。',
    },
    {
      name: '④ 长文档/PDF 提炼',
      human: '上传教材目录或参考文献 PDF，明确你想找的关键信息。',
      ai: '按章节提炼核心概念、适用条件与对比表格，快速建立全局地图。',
      prompt: '请根据这份《多元统计分析》目录，用通俗语言总结第 1–13 章各自解决什么现实问题，并按“比较差异/找关系/分组降维”归类。',
      warn: 'AI 提炼只用来快速定位重点，关键定义与页码仍要回原文核对。',
    },
    {
      name: '⑤ 人工核查事实与引用',
      human: '逐条核对参考文献作者/年份/刊名、政策条文与软件输出表。',
      ai: '可充当“审稿人”帮你挑逻辑漏洞、错别字和图表编号不一致。',
      prompt: '请扮演严格但友善的任课老师，只检查这篇报告的逻辑衔接、术语一致性和图表引用是否完整，列出 3 条最需要修改的地方。',
      warn: '红线：凡是 AI 自己吐出来的文献名和数字，未经源头核实一律删掉！',
    },
  ];

  const pptSlides = [
    { p: 1, title: '苹果一年销售数据分析汇报', bullets: ['研究对象：12个月多地区销售数据', '工具：SPSS 与 Python 五大包', '汇报人：零基础自学小组'], chart: '封面视觉：极简苹果图标 + 数据折线背景', note: '大家好，今天汇报我们对某果企全年苹果销售数据的统计与可视化分析，主要回答“什么时候好卖、哪些因素拉动销量”。' },
    { p: 2, title: '数据概览：全年样本与核心字段', bullets: ['覆盖 12 个月、4 大地区、3 个品种', '记录单价、促销状态、销量与销售额', '清洗缺失值与异常值后保留有效记录'], chart: '字段结构卡片 + 样本分布条形图', note: '我们用 pandas 完成了缺失值检查与哑变量处理，确保后续 SPSS 与 Python 分析口径完全一致。' },
    { p: 3, title: '淡旺季特征明显：秋冬季销量冲高', bullets: ['10–12 月新果上市销量显著上升', '单因子方差分析显示季度差异显著', '6–8 月为传统淡季需错峰备货'], chart: '全年 12 个月销量折线图（标注旺季峰值）', note: '从折线图可以看到，第四季度销量明显领跑全年，方差分析 F 检验 p 值小于 0.05，说明淡旺季差异不是偶然波动。' },
    { p: 4, title: '促销拉动效应：独立样本 t 检验验证', bullets: ['促销期平均销量高于非促销期', '独立样本 t 检验 Sig. < 0.05', '结合单价折扣评估净销售额'], chart: '促销 vs 非促销销量箱线图', note: '箱线图直观展示促销期中位数更高，t 检验确认差异具有统计显著性，但下一步我们要同时控制单价的影响。' },
    { p: 5, title: '销量驱动因素：多元线性回归结果', bullets: ['单价与销量呈显著负相关', '促销与线上渠道正向拉动销量', '调整 R² 良好且全部 VIF < 10'], chart: '回归系数方向与显著性摘要表', note: '多元回归同时纳入单价、促销与地区哑变量，VIF 均远低于 10，不存在严重多重共线性，模型解释力稳健。' },
    { p: 6, title: '地区与品种偏好：卡方检验与聚类分群', bullets: ['不同地区畅销品种存在显著关联', 'K-Means 将门店分为三类群体', '按区域制定差异化铺货策略'], chart: '地区×品种堆叠柱状图 + 聚类散点图', note: '卡方检验说明华东与华北的品种偏好不同；聚类结果把门店清晰分成三类，为精准补货提供依据。' },
    { p: 7, title: '交互看板展示：Streamlit 网页成品', bullets: ['支持按地区与品种实时下拉筛选', '顶部核心指标卡动态刷新总销售额', '一键联动展示 4 张核心统计图表'], chart: 'Streamlit 本地网页界面截图', note: '最后我们用不到 50 行 Python 借助 streamlit 搭了一个轻量交互网页，老师和同学可以直接下拉筛选查看任意地区表现。' },
    { p: 8, title: '三条可执行业务建议与总结', bullets: ['旺季提前锁仓，淡季组合小包装促销', '按地区偏好动态调整红富士/嘎啦配比', '建立月度达标 Logistic 预警机制'], chart: '三栏行动路线图（短期 / 中期 / 长期）', note: '总结起来，数据告诉我们要在旺季保供给、淡季控折扣、分区域精准铺货。谢谢各位老师，请指正！' },
  ];

  const tabs = $('#wfTabs');
  const stage = $('#wfStage');
  let mode = 'report';
  let rStep = 0;
  let pIdx = 0;

  const render = () => {
    $$('button', tabs).forEach(b => b.classList.toggle('sel', b.dataset.mode === mode));
    if (mode === 'report') {
      const s = reportSteps[rStep];
      stage.innerHTML = '';
      const nav = hel('div', { class: 'toolbar', style: 'margin-top:0' }, '', stage);
      reportSteps.forEach((st, i) => hel('button', {
        class: 'btn small' + (i === rStep ? ' primary' : ''),
        onclick: () => { rStep = i; render(); },
      }, st.name, nav));
      hel('div', { class: 'fadein' }, `
        <div class="row" style="margin-top:8px">
          <div class="col def" style="margin:0"><b>👤 人负责（先定主心骨）</b><br>${s.human}</div>
          <div class="col tip" style="margin:0"><b>🤖 AI 负责（提效与挑刺）</b><br>${s.ai}</div>
        </div>
        <div style="margin:12px 0;background:#fff;border:1px solid var(--line);border-radius:10px;padding:10px 14px">
          <div class="muted" style="font-size:12px;font-weight:700;margin-bottom:4px">💬 本步参考提问</div>
          <div style="font-size:14.5px">${esc(s.prompt)}</div>
        </div>
        <div class="warnbox" style="margin:8px 0 0"><b>避坑提醒：</b>${s.warn}</div>
      `, stage);
    } else {
      const sl = pptSlides[pIdx];
      stage.innerHTML = '';
      const nav = hel('div', { class: 'toolbar', style: 'margin-top:0' }, '', stage);
      hel('button', { class: 'btn small', disabled: pIdx === 0, onclick: () => { pIdx--; render(); } }, '← 上一页', nav);
      pptSlides.forEach((x, i) => hel('button', {
        class: 'btn small' + (i === pIdx ? ' primary' : ''),
        onclick: () => { pIdx = i; render(); },
      }, `P${x.p}`, nav));
      hel('button', { class: 'btn small', disabled: pIdx === pptSlides.length - 1, onclick: () => { pIdx++; render(); } }, '下一页 →', nav);

      const bulletsHtml = sl.bullets.map(b => `<li style="margin:6px 0">${esc(b)} <span class="pill" style="font-size:11px;margin-left:6px">${b.length} 字</span></li>`).join('');
      hel('div', { class: 'fadein' }, `
        <div style="background:#fff;border:1.5px solid var(--accent);border-radius:14px;padding:16px 20px;margin-top:8px">
          <div class="muted" style="font-size:12px;font-weight:700">第 ${sl.p} / ${pptSlides.length} 页 · 页面主标题（结论先行）</div>
          <div style="font-size:20px;font-weight:700;color:var(--ink);margin:4px 0 12px">${esc(sl.title)}</div>
          <div class="row">
            <div class="col">
              <div style="font-size:13px;font-weight:700;color:var(--accent)">📌 3 条以内精炼要点（每条 ≤ 20 字）</div>
              <ul style="padding-left:20px;margin:6px 0">${bulletsHtml}</ul>
            </div>
            <div class="col" style="background:var(--accent-soft);border-radius:10px;padding:12px 14px">
              <div style="font-size:13px;font-weight:700;color:#23336e;margin-bottom:4px">📈 建议配图 / 图表类型</div>
              <div style="font-size:14.5px">${esc(sl.chart)}</div>
            </div>
          </div>
          <div style="margin-top:12px;background:var(--gold-soft);border-radius:10px;padding:10px 14px">
            <div style="font-size:12px;font-weight:700;color:#6b4500">🎙 30 秒口头演讲提示（放在备注栏，不堆在页面上）</div>
            <div style="font-size:14px;margin-top:2px">${esc(sl.note)}</div>
          </div>
        </div>
        <div class="muted" style="font-size:13px;margin-top:8px">💡 拿到 8 页逐页框架后，可把大纲直接导入 PowerPoint / WPS 大纲视图，或交给 AI PPT 工具生成初稿，再人工微调配色与图表。</div>
      `, stage);
    }
  };

  [
    { id: 'report', label: '📄 工作流 A：文档与课程报告五步法' },
    { id: 'ppt', label: '📊 工作流 B：8 页 PPT 逐页框架演示' },
  ].forEach(t => {
    const b = hel('button', { class: 'btn', onclick: () => { mode = t.id; render(); } }, t.label, tabs);
    b.dataset.mode = t.id;
  });
  render();
})();

/* ================= §3 Daily scenarios + coding loop + AI boundary game ================= */
(() => {
  const scenes = [
    {
      label: '🧠 拆解陌生概念',
      doText: '用模板 1 请 AI 给“生活类比 + 对比表 + 2 道自测题”，看完后合上页面用自己的话复述 2 句。',
      ex: '例如：用“把 10 门考试成绩浓缩成文科/理科两个综合分”来理解主成分分析 PCA。',
    },
    {
      label: '📖 辅助读英文资料',
      doText: '先自己通读段落划出生词，再让 AI 解释长难句结构、总结核心观点并列出专业术语中英对照。',
      ex: '例如：阅读 pandas 或 statsmodels 英文文档时，让 AI 解释参数含义并给 3 行极简示例。',
    },
    {
      label: '📅 备考与活动规划',
      doText: '把截止日期、每天可用小时数和薄弱科目告诉 AI，让它排一张带缓冲日和自测节点的甘特/日程表。',
      ex: '例如：期末前 14 天复习规划，要求“每天不超过 3 小时，每 3 天留半天错题复盘”。',
    },
    {
      label: '📝 整理纪要与规范邮件',
      doText: '贴入零散的课堂/会议笔记，让 AI 按“结论 + 待办事项 + 负责人/截止时间”整理；写给老师的邮件则让 AI 检查礼貌措辞与称呼。',
      ex: '例如：小组讨论后 2 分钟生成清晰分工表；给导师发请假或答疑邮件前请 AI 润色语气。',
    },
    {
      label: '💻 写代码与排错闭环',
      doText: '四步闭环：① 自己先写思路或初版代码（哪怕报错）→ ② 贴“代码 + 完整报错”定位行号与原因 → ③ 遇到陌生语法让 AI 逐行注释解释 → ④ 明确声明“只要思路提示，不要直接给成品”。',
      ex: '例如：把 TypeError 完整粘贴进模板 4，看懂原因后自己动手改好，下次就不会再踩同一个坑。',
    },
  ];
  const tabs = $('#dailyTabs');
  const stage = $('#dailyStage');
  let cur = 0;
  const paint = () => {
    $$('button', tabs).forEach((b, i) => b.classList.toggle('sel', i === cur));
    const s = scenes[cur];
    stage.innerHTML = `<div class="fadein">
      <div style="font-weight:700;font-size:16px;margin-bottom:6px">${s.label}</div>
      <div style="margin-bottom:8px">${s.doText}</div>
      <div class="note" style="margin:0"><b>校园实例：</b>${s.ex}</div>
    </div>`;
  };
  scenes.forEach((s, i) => hel('button', { class: 'btn', onclick: () => { cur = i; paint(); } }, s.label, tabs));
  paint();
})();

Quiz.sort($('#aiGame'), {
  zones: [
    { id: 'ok', label: '✅ 放心交给 AI（讲解、提炼、搭框架、出题）', cls: 'c' },
    { id: 'mid', label: '⚠️ 先自己做初版，再请 AI 润色/挑刺/核对', cls: 'a' },
    { id: 'no', label: '⛔ 禁区：绝不交给 AI（编造/口算/代写交稿）', cls: 'b' },
  ],
  items: [
    { text: '用生活类比解释“方差分析”并出 2 道选择题', zone: 'ok' },
    { text: '提炼教材目录要点、把长文转为 8 页 PPT 框架', zone: 'ok' },
    { text: '写一段生成 15 行苹果销售模拟 CSV 的 Python 代码', zone: 'ok' },
    { text: '自己写完报告初稿，请 AI 润色语言并挑逻辑漏洞', zone: 'mid' },
    { text: '贴上自己写的代码与完整报错，只要修改思路', zone: 'mid' },
    { text: 'SPSS 跑出结果后，先写自己的结论再让 AI 核对', zone: 'mid' },
    { text: '让 AI 一键生成整篇课程报告并直接提交', zone: 'no' },
    { text: '让 AI 直接“口算”这组数据的均值、标准差和 p 值', zone: 'no' },
    { text: '让 AI 顺手补 5 篇参考文献直接放进论文末尾', zone: 'no' },
  ],
});

PyRunner($('#r2'), {
  title: 'check_ai_hallucination.py',
  code: `
import statistics

# 某门店 12 个月苹果销量（箱）
sales = [360, 320, 345, 380, 410, 310, 295, 330, 460, 520, 550, 580]
ai_mean = 412.5                    # 假设 AI “口算”给出的均值

real_mean = statistics.mean(sales) # 软件实算均值
real_sd = statistics.stdev(sales)  # 软件实算样本标准差
print("软件实算月均销量：", round(real_mean, 2))
print("软件实算标准差：  ", round(real_sd, 2))
print("AI 口算的均值对吗？", round(real_mean, 2) == ai_mean)
`,
});

/* ================= §4 Five universal prompt templates (Plan 3.3) ================= */
const TPL = {};
(() => {
  const M = s => '\u0001' + s + '\u0002';
  const templates = [
    {
      id: 't1',
      title: '模板 1 · 日常学习与陌生概念拆解（日常情景）',
      sub: '生活类比 + 对比表 + 2 道自测题',
      fields: [
        { id: 'topic', label: '概念 / 主题', type: 'text', value: '主成分分析（PCA）', width: 240 },
      ],
      chips: { field: 'topic', list: ['主成分分析（PCA）', '单因子方差分析', '哑变量编码', 'Python 列表与字典', 'p 值与显著性水平'] },
      make: v => `我是大一/大二本科生，刚接触【${M(v.topic)}】。请用生活中的通俗类比 + 简明对比表，在 300 字内讲清它是什么、解决什么问题、最容易混淆的点是什么；讲完后出 2 道简单选择题帮我自测。`,
    },
    {
      id: 't2',
      title: '模板 2 · 文档与课程报告撰写（大纲 + 润色）',
      sub: '先搭三级提纲，严禁编造数据与文献',
      fields: [
        { id: 'subject', label: '报告主题', type: 'text', value: '苹果一年销售数据分析', width: 240 },
        { id: 'words', label: '预计字数', type: 'select', options: ['1500 字', '2500 字', '3000 字', '5000 字'], value: '2500 字' },
      ],
      chips: { field: 'subject', list: ['苹果一年销售数据分析', '大学生消费习惯调研', '校园自习室使用效率分析', '电商促销效果实证报告'] },
      make: v => `我需要写一份关于【${M(v.subject)}】的课程报告/总结文档，字数约【${M(v.words)}】，读者是任课老师。请先帮我设计逻辑清晰的三级提纲，并标注每部分建议补充的论据或数据来源；不要替我编造任何真实数据或文献。`,
    },
    {
      id: 't3',
      title: '模板 3 · PPT 制作与汇报设计（逐页框架 + 讲稿）',
      sub: '主标题 + 3 条精炼要点 + 图表建议 + 30 秒讲稿',
      fields: [
        { id: 'pages', label: '页数范围', type: 'select', options: ['6–8', '8–10', '10–12'], value: '8–10' },
        { id: 'draft', label: '文字 / 报告大纲', type: 'textarea', value: '1. 研究背景与数据概览（12个月苹果销售）\n2. 淡旺季销量方差分析\n3. 促销与单价的多元线性回归\n4. 地区品种卡方检验与门店聚类\n5. Streamlit 看板展示与业务建议' },
      ],
      make: v => `请把下面这段文字/报告大纲整理成一份【${M(v.pages)}】页的汇报 PPT 结构。每页请按“页面主标题 + 3 条以内精炼要点（每条不超过 20 字）+ 建议配图/图表类型 + 30 秒口头演讲提示”的格式输出，方便我直接制作排版。\n\n【原始文字/大纲】\n${M(v.draft)}`,
    },
    {
      id: 't4',
      title: '模板 4 · 写代码与报错排查（防代写版）',
      sub: '定位行号与原因 + 给思路，不直接给成品',
      fields: [
        { id: 'goal', label: '代码目标功能', type: 'text', value: '计算苹果 1 月销售额并打印结果', width: 260 },
        { id: 'code', label: '我的代码', type: 'textarea', value: 'price = 8\nqty = 150\nprint("1月销售额：" + price * qty + "元")' },
        { id: 'err', label: '完整报错', type: 'textarea', value: 'Traceback (most recent call last):\n  第 3 行，in <module>\n    print("1月销售额：" + price * qty + "元")\nTypeError: can only concatenate str (not "int") to str' },
      ],
      make: v => `这是我作为 Python 初学者自己写的代码，目标是【${M(v.goal)}】，运行时出现如下报错（附代码与完整报错）。请先用通俗语言说明错在哪一行、原因是什么，并给出修改思路；先不要直接替我写出完整答案。\n\n【我的代码】\n${M(v.code)}\n\n【完整报错】\n${M(v.err)}`,
    },
    {
      id: 't5',
      title: '模板 5 · 课程专属：模拟造数与统计结果核对',
      sub: '生成苹果销售模拟 CSV + 先写结论再核对',
      fields: [
        { id: 'method', label: '要练习的统计方法', type: 'text', value: '独立样本 t 检验与多元线性回归', width: 260 },
      ],
      chips: { field: 'method', list: ['独立样本 t 检验与多元线性回归', '单因子方差分析', 'K-Means 聚类', '主成分分析 PCA', '列联表卡方检验', '二元 Logistic 回归'] },
      make: v => `请帮我写一段简短的 Python 代码，生成一个 12 个月苹果销售模拟 CSV（含月份、地区、品种、渠道、单价、是否促销、销量、销售额等字段），方便我导入 SPSS 和 Python 练习【${M(v.method)}】；随后我跑出结果后，我会先写自己的结论，请你帮我核对解读是否准确。`,
    },
  ];

  const box = $('#tplBox');
  templates.forEach(t => {
    const card = hel('div', { style: 'border:1.5px solid var(--line);border-radius:16px;padding:14px 18px;margin:14px 0;background:#fffefb' },
      `<h3 style="margin:0 0 4px">${t.title} <span class="muted" style="font-size:14px;font-weight:400">— ${t.sub}</span></h3>`, box);
    const bar = hel('div', { class: 'toolbar', style: 'align-items:flex-start' }, '', card);
    const inputs = {};
    t.fields.forEach(f => {
      const lab = hel('label', {
        class: 'ctl',
        style: f.type === 'textarea' ? 'flex:1 1 320px;align-items:flex-start;flex-direction:column;gap:2px' : '',
      }, f.label, bar);
      let inp;
      if (f.type === 'select') {
        inp = hel('select', { class: 'txt' }, f.options.map(o => `<option>${esc(o)}</option>`).join(''), lab);
        if (f.value) inp.value = f.value;
      } else if (f.type === 'textarea') {
        inp = hel('textarea', {
          class: 'txt', rows: 4, spellcheck: 'false',
          style: 'width:100%;font-size:13px;resize:vertical;font-family:var(--mono)',
        }, null, lab);
        inp.value = f.value;
      } else {
        inp = hel('input', { class: 'txt', value: f.value, style: `width:${f.width}px` }, null, lab);
      }
      inputs[f.id] = inp;
      TPL[t.id + '.' + f.id] = inp;
    });
    if (t.chips) {
      const cbar = hel('div', { class: 'chips', style: 'margin:2px 0 8px' }, '<span class="muted" style="font-size:13px;align-self:center">快速填入：</span>', card);
      t.chips.list.forEach(c => hel('span', {
        class: 'chip', style: 'font-size:13px;padding:3px 10px',
        onclick: () => { inputs[t.chips.field].value = c; upd(); },
      }, esc(c), cbar));
    }
    const out = hel('div', { style: 'white-space:pre-wrap;background:#f1efe7;border-radius:10px;padding:10px 14px;font-size:14.5px;line-height:1.7' }, '', card);
    const tb = hel('div', { class: 'toolbar' }, '', card);
    const msg = hel('span', { class: 'muted', style: 'font-size:13px' }, '');
    let plain = '';
    hel('button', {
      class: 'btn primary small',
      onclick: () => navigator.clipboard.writeText(plain).then(() => { msg.innerHTML = '<span class="hl-ok">✓ 已复制，去粘贴给 AI 吧！</span>'; }),
    }, '📋 复制这段提问', tb);
    tb.appendChild(msg);
    const upd = () => {
      const v = {};
      for (const k in inputs) v[k] = inputs[k].value.trim() || '（请填写）';
      const s = t.make(v);
      plain = s.replace(/[\u0001\u0002]/g, '');
      out.innerHTML = esc(s).replace(/\u0001([\s\S]*?)\u0002/g, '<span style="background:var(--gold-soft);border-bottom:2px solid var(--gold);padding:0 2px;font-weight:600">$1</span>');
      msg.textContent = '';
    };
    Object.values(inputs).forEach(inp => inp.addEventListener('input', upd));
    TPL[t.id + '.refresh'] = upd;
    TPL[t.id + '.card'] = card;
    upd();
  });
})();

/* ================= §5 Environment checklist & PyRunner check ================= */
checklist($('#envList'), [
  { t: '① 安装 Anaconda（Python 3.10+，自带 pandas / matplotlib / statsmodels / scikit-learn）', d: '官网 anaconda.com 下载安装包，安装路径选<b>纯英文、无空格</b>（如 <code>D:\\anaconda3</code>），其余保持默认。' },
  { t: '② 安装网页展示包 streamlit', d: '开始菜单打开 <b>Anaconda Prompt</b>，运行 <code>pip install streamlit</code>，再用 <code>streamlit --version</code> 确认版本号。' },
  { t: '③ 配好 VS Code 或 Jupyter Notebook', d: 'VS Code 装 Microsoft 的 <b>Python</b> 与 <b>Jupyter</b> 扩展并选 Anaconda <code>base</code> 解释器；或运行 <code>jupyter notebook</code> 跑通 <code>print("Hello")</code>。' },
  { t: '④ 安装并打开 SPSS', d: '通过学校正版软件平台安装并激活 SPSS，确认能正常打开并看到“数据视图 / 变量视图”。' },
  { t: '⑤ 本地五包自检零报错', d: '在本地运行 <code>import pandas, matplotlib, statsmodels, sklearn, streamlit</code> 均无报错。' },
], 'env-v2');

PyRunner($('#r5'), {
  title: 'env_check.py（分析与绘图核心包自检）',
  code: `
import sys
import pandas, matplotlib, statsmodels, sklearn

print("Python      ", sys.version.split()[0])
print("pandas      ", pandas.__version__)
print("matplotlib  ", matplotlib.__version__)
print("statsmodels ", statsmodels.__version__)
print("scikit-learn", sklearn.__version__)
print("✅ 四大分析/绘图包全部就绪！本地再补 pip install streamlit 即配齐五大包。")
`,
});

/* ================= §6 Apple sales warmup CSV + Traceback anatomy + Bug workshop ================= */
PyRunner($('#r4'), {
  title: 'make_apple_sales.py（15 行苹果销售模拟 CSV 热身）',
  code: `
import random
import csv

random.seed(2026)
regions = ["华东", "华北", "华南", "西南"]
varieties = ["红富士", "嘎啦", "花牛"]
channels = ["线上", "商超", "批发"]

rows = []
for i in range(1, 16):
    month = (i - 1) % 12 + 1
    region = random.choice(regions)
    variety = random.choice(varieties)
    channel = random.choice(channels)
    promo = random.choice(["是", "否"])
    price = round(random.uniform(5.5, 9.5) - (0.8 if promo == "是" else 0), 1)
    qty = random.randint(120, 420) + (80 if promo == "是" else 0)
    revenue = round(price * qty, 1)
    rows.append([f"{month}月", region, variety, channel, price, promo, qty, revenue])

with open("apple_sales_warmup.csv", "w", newline="", encoding="utf-8-sig") as f:
    w = csv.writer(f)
    w.writerow(["月份", "地区", "品种", "渠道", "单价", "是否促销", "销量", "销售额"])
    w.writerows(rows)

with open("apple_sales_warmup.csv", encoding="utf-8-sig") as f:
    print(f.read())
`,
});

(() => {
  const part = (s, exp, color) => `<span data-exp="${esc(exp)}" style="cursor:pointer;border:1px dashed #e6c766;background:#fffbe6;border-radius:4px;padding:0 3px;${color ? 'color:' + color : ''}">${esc(s)}</span>`;
  $('#tbBox').innerHTML =
    part('Traceback (most recent call last):', '<b>回溯</b>：按调用顺序列出出错经过，最近一步在最后。读报错的秘诀就是<b>从最后一行往上读</b>。') + '\n  ' +
    part('第 3 行', '<b>出错位置</b>：问题出在你代码的第 3 行。先看这一行；若看起来正常，再检查<b>上一行</b>（如上一行漏了括号或引号）。') + '，in &lt;module&gt;\n    ' +
    part('print("1月销售额：" + price * qty + "元")', '<b>出错代码原文</b>：解释器把出事的那一行原样抄出来。') + '\n' +
    part('TypeError', '<b>错误类型</b>（最关键！）：TypeError = 类型错误，把不能直接拼在一起的两种类型硬凑了。常见类型还有 NameError、SyntaxError、IndentationError、ZeroDivisionError。', 'var(--false)') + ': ' +
    part('can only concatenate str (not "int") to str', '<b>具体原因</b>：“只能把 str（字符串）拼到 str 上，不能拼 int（整数）”。修法：<code>str(price * qty)</code> 或 <code>f"1月销售额：{price * qty}元"</code>。', 'var(--false)');

  $$('[data-exp]', $('#tbBox')).forEach(sp => sp.addEventListener('click', () => {
    $$('[data-exp]', $('#tbBox')).forEach(x => (x.style.background = '#fffbe6'));
    sp.style.background = 'var(--gold-soft)';
    $('#tbMsg').innerHTML = sp.dataset.exp;
  }));

  const bugs = [
    { b: '漏了引号', code: 'print("红富士苹果)', why: '字符串引号必须成对：<code>"红富士苹果"</code>。' },
    { b: '名字拼错', code: 'sales = 320\nprint(salse)', why: '定义的是 <code>sales</code>，却写了 <code>salse</code>。Python 严格区分大小写与拼写。' },
    { b: '文字 + 数字', code: 'price = 8\nqty = 150\nprint("1月销售额：" + price * qty + "元")', why: '文字和整数不能直接 <code>+</code>，改成 <code>str(price * qty)</code> 或 f-string。' },
    { b: '多余缩进', code: 'print("华东区")\n    print("销量达标")', why: '第 2 行莫名多了 4 个空格。Python 用缩进表达层级，不能随意缩进。' },
    { b: '除以 0', code: 'days = 0\nprint(1200 / days)', why: '分母为 0 会触发 <code>ZeroDivisionError</code>，计算均值或比率前要确保分母非零。' },
    { b: '中文标点', code: 'print（"苹果销售"）', why: '括号用了中文全角 <code>（）</code>。代码里的括号、引号、逗号、冒号必须全用<b>英文半角</b>。' },
  ];
  const runner = PyRunner($('#r6'), {
    title: 'buggy_sales.py',
    code: `
# 点上面的 🐞 按钮制造一个错误，读懂红字和中文提示，再试着自己修好它
print("这段代码目前是健康的")
`,
  });
  const msg = hel('div', { class: 'msg' }, '');
  $('#r6').appendChild(msg);
  bugs.forEach(g => hel('button', {
    class: 'btn', onclick: () => {
      runner.textarea.value = g.code;
      runner.textarea.dispatchEvent(new Event('input'));
      msg.className = 'msg warn';
      msg.innerHTML = `<b>这次制造的错误：${g.b}。</b>${g.why}`;
      runner.run();
    },
  }, '🐞 ' + g.b, $('#bugBtns')));

  $('#toTpl4').addEventListener('click', () => {
    const err = $('.out .err', runner.box);
    if (!err) {
      msg.className = 'msg warn';
      msg.innerHTML = '请先点一个 🐞 按钮（或自己改错代码）运行出一个红色报错，再来一键填入模板 4。';
      return;
    }
    TPL['t4.code'].value = runner.code;
    TPL['t4.err'].value = err.textContent.trim();
    TPL['t4.refresh']();
    TPL['t4.card'].scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
})();

/* ================= Exercises L1E1 – L1E6 ================= */
Quiz.mcqList($('#e1Box'), [
  {
    q: '通用“四要素提问法”包含哪四个核心要素？',
    options: [
      '字数 + 字体 + 配色 + 标题',
      '角色 + 背景 + 任务 + 格式约束',
      '网址 + 密码 + 模型名 + 版本号',
      '引言 + 正文 + 结论 + 致谢',
    ],
    answer: 1,
    explain: '四要素 = 角色（我是谁/读者是谁）+ 背景（场景与材料）+ 任务（具体要做什么）+ 格式约束（字数/表格/禁止项）。',
  },
  {
    q: '小李问 AI：“帮我讲讲聚类分析，用 300 字和一张对比表，最后出 2 道题。”这段提问最明显缺少了哪两项？',
    options: [
      '缺少“角色”和“背景”',
      '缺少“任务”和“格式约束”',
      '四要素已经全部齐全',
      '缺少“参考文献”',
    ],
    answer: 0,
    explain: '他说明了任务（讲聚类）和格式约束（300字+对比表+2道题），但没说自己的基础角色（如零基础大一）和学习背景（如配套 SPSS 实操）。',
  },
  {
    q: '想让 AI 帮自己查一段 Python 报错，下面哪种问法最符合四要素与防代写原则？',
    options: [
      '“我代码报错了，帮我重写一个能跑的。”',
      '“TypeError 是什么意思？”',
      '“我是 Python 初学者，写苹果销量统计时报错（附代码与完整报错）。请说明错在哪一行、原因是什么，给修改思路，先不要给完整答案。”',
      '把报错截图截掉最后一行发给 AI。',
    ],
    answer: 2,
    explain: '角色、背景（附代码与完整报错）、任务（定位与原因）、格式约束（给思路不给成品）全部齐全。',
  },
  {
    q: '第一次提问后，AI 的回答有点偏长、例子不够贴近生活，最好的做法是？',
    options: [
      '立刻放弃这个工具，不再使用 AI',
      '多轮追问迭代，比如要求“压缩到 200 字以内，换一个校园生活例子”',
      '把完全相同的问题原样再发一遍',
      '直接原封不动抄进笔记',
    ],
    answer: 1,
    explain: '善用多轮追问逐步收敛，比指望一次就出完美答案高效得多。',
  },
], 'L1E1');

Quiz.tf($('#e2Box'), [
  { s: '底线 1 要求：写报告、做 PPT 或写代码时，先自己搭框架或动脑写初版，再让 AI 扩充、润色或审查。', a: true, why: '杜绝“一键生成后直接交稿”，先有自己的主心骨再用 AI 提效。' },
  { s: '大模型列出的参考文献只要格式规范、带年份和期刊名，就可以直接写进课程报告不用核实。', a: false, why: '大模型存在幻觉，经常编造“看起来极像真的”虚假文献，所有引用必须查源头核实。' },
  { s: '把 50 个销售样本发给 AI，让它直接口算均值、p 值和回归系数并写进作业，是高效且可靠的做法。', a: false, why: '违反底线 2：所有统计数字一律由 SPSS 或本地 Python 实算，AI 只负责解释含义。' },
  { s: '读完 AI 对某个统计概念的解释后，合上界面用自己的话复述 2 句，能有效防范“假性掌握”。', a: true, why: '这正是底线 3：把 AI 当助教和考官，用主动复述检验自己是否真懂。' },
  { s: '用 Python 写一段造数代码生成模拟 CSV 后，再用 SPSS 和 Python 打开练习分析，符合本课程规范。', a: true, why: '数据由本地 Python 实际生成，统计结果由双软件实算，安全且高效。' },
], 'L1E2');

Quiz.mcqList($('#e3Box'), [
  {
    q: '用 AI 辅助写课程报告的规范流程中，下面哪一步应当放在最前面？',
    options: [
      '直接让 AI 生成 3000 字全文再改错别字',
      '先选题破冰并搭好逻辑清晰的三级大纲',
      '先让 AI 编 10 篇参考文献凑字数',
      '跳过大纲直接做排版美化',
    ],
    answer: 1,
    explain: '报告五步法：选题破冰 → 搭逻辑大纲 → 分段润色与降重 → 长文档要点提炼 → 人工核查事实与引用。',
  },
  {
    q: '按模板 3 规范设计汇报 PPT 时，每一页正文要点最合理的控制标准是？',
    options: [
      '把整段 300 字报告原文直接粘贴上去，方便照着念',
      '3 条以内精炼要点，每条不超过 20 字，并附图表建议与 30 秒口头演讲提示',
      '每页至少放 10 条要点和 4 张表格',
      '只写一个大标题，不需要任何演讲备注',
    ],
    answer: 1,
    explain: '幻灯片负责“视觉聚焦”（≤3 条短要点 + 配图），详细口播内容放在 30 秒演讲备注里。',
  },
  {
    q: '请 AI 润色自己写好的数据分析段落时，最重要的核查动作是？',
    options: [
      '只看字数够不够就行',
      '逐项核对实算数字、显著性方向与专业术语有没有被 AI 顺手改错',
      '让 AI 顺便把不显著的结果改成显著',
      '把所有图表都删掉只留文字',
    ],
    answer: 1,
    explain: '润色只能优化表达，不能篡改软件实算出来的任何数字和结论方向。',
  },
  {
    q: '关于把长文档/报告转为 PPT 初稿的高效做法，哪一项最推荐？',
    options: [
      '先用 AI 输出逐页框架稿，再通过大纲导入或 AI PPT 工具出初稿并人工微调版式',
      '不看内容直接交给工具自动生成，上台前都不打开检查',
      '一字不差把 Word 文档截图贴成 20 页 PPT',
      '拒绝使用任何工具，纯手工画所有图标',
    ],
    answer: 0,
    explain: '先控结构、再出初稿、最后人工精修版式与数据图，兼顾效率与质量。',
  },
], 'L1E3');

PyRunner($('#e4Run'), {
  title: 'fix_apple_sales.py',
  code: `
variety = "红富士
price = 8
qty = 150
print("品种：" + varitey)
print("1月销售额：" + price * qty + "元")
`,
  solution: `
variety = "红富士"
price = 8
qty = 150
print("品种：" + variety)
print("1月销售额：" + str(price * qty) + "元")
`,
  pytest: `
assert variety == "红富士", f'variety 应为 "红富士"，现在是 {variety!r}'
assert price == 8 and qty == 150, '请保留 price = 8 和 qty = 150，让程序自动计算 price * qty'
`,
  check: ({ stdout }) => {
    if (!stdout.includes('品种：红富士')) return '第一行输出应为：品种：红富士';
    if (!stdout.includes('1月销售额：1200元')) return '第二行输出应为：1月销售额：1200元（中间不要加空格）';
    return true;
  },
  prog: 'L1E4',
});

checklist($('#e5Box'), [
  { t: '理解四类主流 AI 工具分工（对话 / 长文档 / 演示办公 / 编程助手）', d: '知道不同任务该选哪类工具。' },
  { t: '掌握通用“四要素提问法”，并亲手把 1 条模糊提问改写为四要素提问', d: '角色 + 背景 + 任务 + 格式约束。' },
  { t: '牢记高效使用 AI 的三条通用底线，不看页面能复述要点', d: '先搭框架动脑；事实引用与统计数字必核实；把 AI 当助教/考官而非替身。' },
  { t: '文档报告实操：按五步法独立产出 1 份课程报告三级大纲', d: '可用模板 2，严禁编造数据与文献。' },
  { t: 'PPT 制作实操：独立产出 1 份 8 页 PPT 逐页框架稿（含标题/要点/图表建议/演讲提示）', d: '可用模板 3 生成框架并微调。' },
], 'day1-v2', 'L1E5');

checklist($('#e6Box'), [
  { t: '日常情景与编程闭环：练熟概念拆解/英文阅读/规划纪要，以及“先写初版 → 贴完整报错 → 要思路提示”流程', d: '' },
  { t: '配齐 Python 环境：Anaconda（含 pandas / matplotlib / statsmodels / scikit-learn）+ pip install streamlit', d: '并在 VS Code 或 Jupyter Notebook 中跑通自检零报错。' },
  { t: '安装并成功打开 SPSS，确认能看到“数据视图 / 变量视图”', d: '' },
  { t: '收藏保存学习计划 3.3 节全部 5 套高频通用 Prompt 模板', d: '可直接从 §4 复制到个人笔记。' },
  { t: '完成综合热身：提炼教材目录 + 生成 15 行苹果销售 CSV 并用 Python/SPSS 双软件打开 + 故意触发 1 个报错走通规范排错', d: '' },
], 'day2-v2', 'L1E6');
