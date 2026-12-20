// Python Lesson 1 · 引言：程序、Python 与 AI 助教

/* ---------- local helpers ---------- */
// Animate an SVG circle along a polyline of points [[x,y],...] in `ms` milliseconds.
function tweenPath(node, pts, ms) {
  return new Promise(res => {
    const t0 = performance.now(), n = pts.length - 1;
    const step = now => {
      const t = Math.min(1, (now - t0) / ms), f = t * n, i = Math.min(n - 1, Math.floor(f)), u = f - i;
      node.setAttribute('cx', pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u);
      node.setAttribute('cy', pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u);
      if (t < 1) requestAnimationFrame(step); else res();
    };
    requestAnimationFrame(step);
  });
}
// A persisted checklist. items: [{t: title html, d: detail html}]; when all checked -> Progress.mark(prog).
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
    if (n === items.length) { msg.className = 'msg ok'; msg.innerHTML = `✓ ${items.length} 项全部完成，打卡成功！`; if (prog) Progress.mark(prog); }
    else { msg.className = 'msg info'; msg.innerHTML = `已完成 ${n} / ${items.length} 项。`; }
  };
  items.forEach((it, i) => {
    const row = hel('label', { style: 'display:flex;gap:10px;align-items:flex-start;padding:8px 6px;border-bottom:1px dashed var(--line);cursor:pointer' }, '', list);
    const cb = hel('input', { type: 'checkbox', style: 'margin-top:6px;width:18px;height:18px;accent-color:var(--true);flex:none' }, null, row);
    cb.checked = state[i];
    hel('div', {}, `<b>${it.t}</b>${it.d ? `<div class="muted" style="font-size:14px">${it.d}</div>` : ''}`, row);
    cb.addEventListener('change', () => { state[i] = cb.checked; localStorage.setItem(store, JSON.stringify(state)); paint(); });
  });
  paint();
}

/* ================= §1 interpreter animation ================= */
(() => {
  const lines = ['name = "小明"', 'age = 19', 'print("你好，" + name)', 'print("明年你", age + 1, "岁")'];
  const acts = [
    { mem: ['name', '"小明"'], msg: '第 1 行是<b>赋值</b>：解释器创建字符串 "小明"，并记住名字 <code>name</code> 指向它。屏幕上什么也不显示。' },
    { mem: ['age', '19'], msg: '第 2 行也是赋值：记住 <code>age</code> → 19。' },
    { out: '你好，小明', msg: '第 3 行调用 <code>print()</code>：解释器先查到 name 是 "小明"，把两段文字拼起来，再<b>输出到屏幕</b>。' },
    { out: '明年你 20 岁', msg: '第 4 行：先算 <code>age + 1</code> = 20，再把三样东西用空格隔开输出。程序结束！' },
  ];
  const svg = $('#itpSvg');
  let k = 0, busy = false;
  const lineY = i => 92 + i * 40;
  const txt = (x, y, s, a = {}) => { const t = el('text', Object.assign({ x, y, 'font-size': 14 }, a), svg); t.textContent = s; return t; };
  const draw = () => {
    svg.innerHTML = '';
    // source box
    el('rect', { x: 10, y: 30, width: 300, height: 230, rx: 14, fill: '#1e222d' }, svg);
    txt(160, 22, '① 源代码 hello.py（你写的）', { 'text-anchor': 'middle', fill: 'var(--muted)', 'font-size': 13 });
    lines.forEach((l, i) => {
      if (i === k - 1) el('rect', { x: 16, y: lineY(i) - 20, width: 288, height: 30, rx: 6, fill: '#3d4458' }, svg);
      txt(26, lineY(i), String(i + 1), { fill: '#5c667d', 'font-family': 'var(--mono)' });
      txt(48, lineY(i), l, { fill: i < k ? '#e6ebf5' : '#7d869c', 'font-family': 'var(--mono)' });
    });
    // interpreter
    el('rect', { x: 360, y: 40, width: 170, height: 92, rx: 16, fill: 'var(--accent-soft)', stroke: 'var(--accent)', 'stroke-width': 2 }, svg);
    txt(445, 22, '② 解释器（逐行翻译执行）', { 'text-anchor': 'middle', fill: 'var(--muted)', 'font-size': 13 });
    txt(445, 82, '⚙ Python', { 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, fill: 'var(--accent)' });
    txt(445, 108, k < lines.length ? `下一步：第 ${k + 1} 行` : '全部执行完毕', { 'text-anchor': 'middle', 'font-size': 12, fill: 'var(--muted)' });
    // memory
    el('rect', { x: 360, y: 158, width: 170, height: 102, rx: 12, fill: 'var(--gold-soft)', stroke: 'var(--gold)', 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, svg);
    txt(372, 178, '记住的名字（内存）', { 'font-size': 12, fill: '#6b4500' });
    acts.slice(0, k).filter(a => a.mem).forEach((a, i) => txt(376, 204 + i * 26, `${a.mem[0]} → ${a.mem[1]}`, { 'font-family': 'var(--mono)', 'font-weight': 700 }));
    // terminal
    el('rect', { x: 580, y: 40, width: 270, height: 220, rx: 14, fill: '#0f1117' }, svg);
    txt(715, 22, '③ 结果（屏幕输出）', { 'text-anchor': 'middle', fill: 'var(--muted)', 'font-size': 13 });
    txt(594, 64, '$ python hello.py', { fill: '#6b7280', 'font-family': 'var(--mono)', 'font-size': 13 });
    acts.slice(0, k).filter(a => a.out).forEach((a, i) => txt(594, 96 + i * 28, a.out, { fill: '#8ce99a', 'font-family': 'var(--mono)', 'font-size': 15 }));
    // arrows
    [[310, 86, 356, 86], [530, 86, 576, 86]].forEach(([x1, y1, x2, y2]) => {
      el('line', { x1, y1, x2: x2 - 6, y2, stroke: 'var(--ink)', 'stroke-width': 2 }, svg);
      el('path', { d: `M${x2 - 8},${y2 - 6} L${x2},${y2} L${x2 - 8},${y2 + 6} z`, fill: 'var(--ink)' }, svg);
    });
    $('#itpMsg').innerHTML = k === 0 ? '解释器准备从第 1 行开始。点“执行下一行”。' : acts[k - 1].msg;
  };
  $('#itpNext').addEventListener('click', async () => {
    if (busy || k >= lines.length) return;
    busy = true;
    const a = acts[k];
    const tok = el('circle', { cx: 300, cy: lineY(k) - 5, r: 9, fill: 'var(--gold)', stroke: '#fff', 'stroke-width': 2 }, svg);
    const dest = a.out ? [[555, 86], [600, 96 + acts.slice(0, k).filter(x => x.out).length * 28 - 5]] : [[445, 145], [445, 200 + acts.slice(0, k).filter(x => x.mem).length * 26 - 5]];
    await tweenPath(tok, [[300, lineY(k) - 5], [335, 86], [445, 86], ...dest], 1100);
    k++; draw(); busy = false;
  });
  $('#itpReset').addEventListener('click', () => { if (busy) return; k = 0; draw(); });
  draw();
})();
PyRunner($('#r1'), {
  title: 'hello.py',
  code: `
name = "小明"
age = 19
print("你好，" + name)
print("明年你", age + 1, "岁")
`,
});

/* ================= §2 AI boundary sorting game ================= */
Quiz.sort($('#aiGame'), {
  zones: [
    { id: 'ok', label: '✅ 放心交给 AI（讲、查、造、考）', cls: 'c' },
    { id: 'mid', label: '⚠️ 先自己做，再请 AI 帮看', cls: 'a' },
    { id: 'no', label: '⛔ 禁区：绝不交给 AI', cls: 'b' },
  ],
  items: [
    { text: '用大白话解释“主成分分析”是干什么的', zone: 'ok' },
    { text: '解释一条报错信息是什么意思', zone: 'ok' },
    { text: '生成一份 15 行的模拟成绩 CSV 供练习', zone: 'ok' },
    { text: '出 3 道小测验题考考我', zone: 'ok' },
    { text: '检查我自己写的代码哪里错了（只要提示）', zone: 'mid' },
    { text: '核对我自己写的 SPSS 结论有没有理解偏差', zone: 'mid' },
    { text: '把作业题原样发过去，要完整代码', zone: 'no' },
    { text: '让 AI 口算这组数据的均值和 p 值', zone: 'no' },
    { text: '让 AI “估一个合理的”回归系数填进报告', zone: 'no' },
  ],
});
PyRunner($('#r2'), {
  title: 'check_ai.py',
  code: `
import statistics

scores = [72, 85, 90, 66, 78, 88, 95, 70, 81, 77]
ai_mean = 78.6                       # AI “口算”给出的均值

mean = statistics.mean(scores)       # 软件实算
sd = statistics.stdev(scores)        # 样本标准差（SPSS 默认也是它）
print("软件实算的均值：", mean)
print("软件实算的标准差：", round(sd, 2))
print("AI 说的均值对吗？", mean == ai_mean)
`,
});

/* ================= §3 rule judge + memory challenge ================= */
(() => {
  const cases = [
    { s: '作业题太难，小王直接把题目粘给 AI：“帮我写出完整代码。”', a: 0, why: '先自己写 10–15 分钟，再带着自己的代码和报错去问，只要提示。' },
    { s: 'SPSS 跑出 t 检验表，小李一句话没想，直接截图问 AI：“结论是什么？”', a: 1, why: '应先自己写 2–3 句结论（有没有显著差异？），再让 AI 核对。' },
    { s: '写报告缺一个相关系数，小张让 AI “估一个合理的数”填上。', a: 2, why: '数字必须由 SPSS / Python 实算，AI 编的数字看着像真的，但不可信。' },
    { s: '代码报错了，小陈看都没看报错，直接让 AI 重写一份能跑的。', a: 0, why: '先读报错、自己改；实在不行用模板 3，只要“错在哪、怎么改”的思路。' },
    { s: '小赵把 30 个数据发给 AI，让它算出 p 值，直接写进作业。', a: 2, why: 'p 值一律软件实算。AI 只负责解释 p 值的含义。' },
    { s: '小周看完 AI 对回归表的解读觉得很有道理，原样抄成自己的结论。', a: 1, why: '先自己说结论，再对照 AI 的解读找差异——差异处才是你没懂的地方。' },
  ];
  const names = ['铁律 1：先动脑再纠错', '铁律 2：先说结论再核对', '铁律 3：数字靠软件实算'];
  const stage = $('#judgeStage');
  let i = 0, right = 0, answered = false;
  const show = () => {
    const c = cases[i % cases.length];
    answered = false;
    stage.innerHTML = `<div class="muted" style="font-size:13px">情景 ${i % cases.length + 1} / ${cases.length} · 已答对 ${right} 题</div><div class="fadein" style="font-size:17px;margin:6px 0 10px">🧑‍🎓 ${c.s}</div>`;
    const bar = hel('div', { class: 'toolbar' }, '', stage);
    const msg = hel('div', { class: 'msg' }, '', stage);
    names.forEach((n, j) => hel('button', {
      class: 'btn', onclick: e => {
        if (j === c.a) {
          e.currentTarget.classList.add('choice', 'right');
          msg.className = 'msg ok'; msg.innerHTML = `✓ 对！${c.why}`;
          if (!answered) right++;
          answered = true;
          hel('button', { class: 'btn primary small', onclick: () => { i++; show(); } }, '下一个情景 →', msg);
        } else { e.currentTarget.classList.add('choice', 'wrongc', 'shake'); msg.className = 'msg bad'; msg.innerHTML = '✗ 再想想：他到底跳过了哪一步？'; answered = true; }
      },
    }, n, bar));
  };
  show();

  const memSrc = 'price = 12.5\ncount = 4\ntotal = price * count\nprint("总价：", total)';
  const pre = $('#memCode');
  pre.innerHTML = '<span style="color:#7d869c">（代码会在这里出现 8 秒）</span>';
  let timer = null;
  $('#memShow').addEventListener('click', () => {
    clearInterval(timer);
    pre.innerHTML = pyHighlight(memSrc);
    let left = 8;
    $('#memCount').textContent = `还剩 ${left} 秒…`;
    timer = setInterval(() => {
      left--;
      if (left > 0) { $('#memCount').textContent = `还剩 ${left} 秒…`; return; }
      clearInterval(timer);
      pre.innerHTML = '<span style="color:#7d869c">（代码已隐藏。现在凭记忆在下面敲出来！）</span>';
      $('#memCount').textContent = '时间到！';
    }, 1000);
  });
})();
PyRunner($('#r3'), {
  title: 'from_memory.py',
  code: `
# 凭记忆敲出刚才的 4 行代码，然后运行

`,
  check: ({ stdout }) => stdout.includes('总价： 50.0') ? true : '输出应和原程序一样：总价： 50.0。记不全？再点一次“显示代码”——这就是“看懂 ≠ 会做”。',
  okMsg: ' 你刚刚完成了一次“主动回忆”，这比看十遍答案都有用。',
});

/* ================= §4 prompt templates ================= */
const TPL = {};   // field inputs by id, plus refresh functions, used by §6 "fill template 3"
(() => {
  const M = s => '\u0001' + s + '\u0002';   // marks a user-filled value
  const templates = [
    {
      id: 't1', title: '模板 1 · 大白话拆原理', sub: '专治看不懂教材公式',
      fields: [
        { id: 'grade', label: '年级', type: 'select', options: ['大一', '大二', '大三'], value: '大二' },
        { id: 'course', label: '课程', type: 'select', options: ['《多元统计分析》', '《Python 程序设计》'] },
        { id: 'chapter', label: '章节名', type: 'text', value: '主成分分析', width: 180 },
      ],
      chips: { field: 'chapter', list: ['主成分分析', '因子分析', '聚类分析', '判别分析', '多元线性回归', '方差分析', 'for 循环', '函数与参数'] },
      make: v => `我是零基础的${M(v.grade)}本科生，正在自学${M(v.course)}的【${M(v.chapter)}】。请不要堆砌复杂数学公式，用生活中的通俗例子 + 一个 4 行 3 列的极简小表格，帮我讲清楚它是干什么用的、核心思路是什么，` +
        (v.course.includes('统计') ? '以及看 SPSS 结果表时最该盯住哪几个数字。' : '以及初学者最容易写错的地方。') + '讲完后出 2 道选择题考考我。',
    },
    {
      id: 't2', title: '模板 2 · 模拟造数', sub: '省去手工把教材数据敲进 SPSS',
      fields: [
        { id: 'n', label: '行数', type: 'text', value: '80', width: 70 },
        { id: 'topic', label: '主题', type: 'select', options: ['校园生活调查', '大学生消费调查', '学生成绩与学习时长', '奶茶店销售'] },
        { id: 'method', label: '要练的方法', type: 'text', value: '独立样本 t 检验', width: 200 },
      ],
      chips: { field: 'method', list: ['独立样本 t 检验', '单因子方差分析', '多元线性回归', 'K-Means 聚类', '主成分分析', 'Logistic 回归'] },
      make: v => `请帮我写一段简短的 Python 代码，生成一个 ${M(v.n)} 行的${M(v.topic)}模拟 CSV 文件（带中文或清晰英文列名），方便我导入 SPSS 练习【${M(v.method)}】，数据中请包含合理的组间差异或相关关系。`,
    },
    {
      id: 't3', title: '模板 3 · 不代写的代码纠错', sub: '真正练会写代码',
      fields: [
        { id: 'code', label: '我的代码', type: 'textarea', value: 'age = 18\nprint("我今年" + age + "岁")' },
        { id: 'err', label: '完整报错', type: 'textarea', value: 'Traceback (most recent call last):\n  第 2 行，in <module>\n    print("我今年" + age + "岁")\nTypeError: can only concatenate str (not "int") to str' },
      ],
      make: v => `这是我作为 Python 初学者自己写的练习代码，运行时报了下面这个错（附代码和完整报错）。请先用通俗语言告诉我错在哪一行、为什么错，给我修改思路，先不要直接帮我把完整正确代码写出来。\n\n【我的代码】\n${M(v.code)}\n\n【完整报错】\n${M(v.err)}`,
    },
    {
      id: 't4', title: '模板 4 · 小测考官', sub: '检验是否真懂',
      fields: [
        { id: 'range', label: '复习范围', type: 'text', value: '第 2–3 章（t 检验与方差分析）', width: 280 },
        { id: 'num', label: '题目数量', type: 'select', options: ['3', '5', '10'], value: '5' },
      ],
      make: v => `我正在复习【${M(v.range)}】的统计方法。请你每次给我出一道贴近日常或课程报告的简单场景题（一共 ${M(v.num)} 道），等我回答“该选哪种方法、SPSS 大概怎么点、重点看什么指标”后，再告诉我答得对不对以及哪里容易踩坑。`,
    },
  ];
  const box = $('#tplBox');
  templates.forEach(t => {
    const card = hel('div', { style: 'border:1.5px solid var(--line);border-radius:16px;padding:14px 18px;margin:14px 0;background:#fffefb' }, `<h3 style="margin:0 0 4px">${t.title} <span class="muted" style="font-size:14px;font-weight:400">— ${t.sub}</span></h3>`, box);
    const bar = hel('div', { class: 'toolbar', style: 'align-items:flex-start' }, '', card);
    const inputs = {};
    t.fields.forEach(f => {
      const lab = hel('label', { class: 'ctl', style: f.type === 'textarea' ? 'flex:1 1 320px;align-items:flex-start;flex-direction:column;gap:2px' : '' }, f.label, bar);
      let inp;
      if (f.type === 'select') {
        inp = hel('select', { class: 'txt' }, f.options.map(o => `<option>${esc(o)}</option>`).join(''), lab);
        if (f.value) inp.value = f.value;
      } else if (f.type === 'textarea') {
        inp = hel('textarea', { class: 'txt', rows: 4, spellcheck: 'false', style: 'width:100%;font-size:13px;resize:vertical;font-family:var(--mono)' }, null, lab);
        inp.value = f.value;
      } else inp = hel('input', { class: 'txt', value: f.value, style: `width:${f.width}px` }, null, lab);
      inputs[f.id] = inp;
      TPL[t.id + '.' + f.id] = inp;
    });
    if (t.chips) {
      const cbar = hel('div', { class: 'chips', style: 'margin:2px 0 8px' }, '<span class="muted" style="font-size:13px;align-self:center">快速填入：</span>', card);
      t.chips.list.forEach(c => hel('span', { class: 'chip', style: 'font-size:13px;padding:3px 10px', onclick: () => { inputs[t.chips.field].value = c; upd(); } }, esc(c), cbar));
    }
    const out = hel('div', { style: 'white-space:pre-wrap;background:#f1efe7;border-radius:10px;padding:10px 14px;font-size:14.5px;line-height:1.7' }, '', card);
    const tb = hel('div', { class: 'toolbar' }, '', card);
    const msg = hel('span', { class: 'muted', style: 'font-size:13px' }, '');
    let plain = '';
    hel('button', {
      class: 'btn primary small', onclick: () => navigator.clipboard.writeText(plain).then(() => { msg.innerHTML = '<span class="hl-ok">✓ 已复制，去粘贴给 AI 吧！</span>'; }),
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
PyRunner($('#r4'), {
  title: 'make_scores.py（AI 生成的造数代码）',
  code: `
import random
import csv

random.seed(2026)                          # 固定随机种子：每次生成同样的数据
rows = []
for i in range(1, 16):                     # 15 个学生
    gender = random.choice(["男", "女"])
    hours = round(random.uniform(1, 10), 1)            # 每周学习小时数
    score = round(55 + 4 * hours + random.gauss(0, 5))  # 学得越久分越高 + 随机波动
    rows.append([f"S{i:02d}", gender, hours, min(score, 100)])

with open("scores.csv", "w", newline="", encoding="utf-8-sig") as f:
    writer = csv.writer(f)
    writer.writerow(["学号", "性别", "学习时长", "成绩"])
    writer.writerows(rows)

# 读回来看看（相当于用记事本打开 scores.csv）
with open("scores.csv", encoding="utf-8-sig") as f:
    print(f.read())
`,
});

/* ================= §5 environment checklist ================= */
checklist($('#envList'), [
  { t: '① 安装 Anaconda（Python 3.10 以上，自带 pandas / statsmodels / scikit-learn）', d: '官网 anaconda.com → Download（Windows 64 位）。安装选项选 “Just Me”，安装路径用<b>纯英文、无空格</b>（如 <code>D:\\anaconda3</code>），其余保持默认。' },
  { t: '② 验证 Python 版本', d: '开始菜单打开 <b>Anaconda Prompt</b>，输入 <code>python --version</code>，看到 <code>Python 3.1x.x</code> 即成功。' },
  { t: '③ 安装 VS Code 并装好扩展', d: 'code.visualstudio.com 下载安装 → 左侧“扩展”搜索安装 <b>Python</b> 与 <b>Jupyter</b>（发布者均为 Microsoft）→ 打开 .py 文件后，右下角选择 Anaconda 的 <code>base</code> 解释器。' },
  { t: '④ 打开 Jupyter Notebook 并运行第一行代码', d: 'Anaconda Prompt 输入 <code>jupyter notebook</code> → 浏览器自动打开 → New → Python 3 → 输入 <code>print("Hello")</code>，按 Shift+Enter。' },
  { t: '⑤ 安装并打开 SPSS', d: '通过学校正版软件平台获取安装包与授权 → 安装完成后能打开，看到“数据视图 / 变量视图”两个标签页。' },
  { t: '⑥ 本地运行三包检测代码，零报错', d: '把下面代码框里的代码粘到 Jupyter / VS Code 运行，能打印出三个版本号。' },
], 'env');
PyRunner($('#r5'), {
  title: 'env_check.py',
  code: `
import sys
import pandas, statsmodels, sklearn

print("Python 版本：", sys.version.split()[0])
print("pandas      ", pandas.__version__)
print("statsmodels ", statsmodels.__version__)
print("scikit-learn", sklearn.__version__)
print("✅ 三大包全部就绪，Day 1 通关！")
`,
});

/* ================= §6 traceback anatomy + bug workshop ================= */
(() => {
  const part = (s, exp, color) => `<span data-exp="${esc(exp)}" style="cursor:pointer;border:1px dashed #e6c766;background:#fffbe6;border-radius:4px;padding:0 3px;${color ? 'color:' + color : ''}">${esc(s)}</span>`;
  $('#tbBox').innerHTML =
    part('Traceback (most recent call last):', '<b>回溯</b>：意思是“下面按调用顺序列出出错经过，最近的一步在最后”。初学阶段这一行可以直接跳过。') + '\n  ' +
    part('第 3 行', '<b>出错位置</b>：问题出在你代码的第 3 行。先去看这一行；如果这一行看起来没毛病，再看看<b>上一行</b>（比如上一行少了右括号）。') + '，in &lt;module&gt;\n    ' +
    part('print("明年你" + age + 1 + "岁")', '<b>出错的那行代码原文</b>：解释器把它抄出来给你看。') + '\n' +
    part('TypeError', '<b>错误类型</b>（最重要！）：TypeError = 类型错误，即把不能一起运算的两种类型硬凑在一起。常见类型还有 NameError（名字没定义）、SyntaxError（语法写错）、IndentationError（缩进错）、ZeroDivisionError（除以 0）。', 'var(--false)') + ': ' +
    part('can only concatenate str (not "int") to str', '<b>具体说明</b>：“只能把 str（字符串）拼接到 str 上，不能拼 int（整数）”。也就是说 <code>"明年你" + age</code> 里的 age 是整数 19，不能和文字直接相加。修法：<code>str(age + 1)</code> 或 f-string。', 'var(--false)');
  $$('[data-exp]', $('#tbBox')).forEach(sp => sp.addEventListener('click', () => {
    $$('[data-exp]', $('#tbBox')).forEach(x => (x.style.background = '#fffbe6'));
    sp.style.background = 'var(--gold-soft)';
    $('#tbMsg').innerHTML = sp.dataset.exp;
  }));

  const bugs = [
    { b: '漏了引号', code: 'print("你好，世界)', why: '字符串的引号必须成对出现：<code>"你好，世界"</code>。' },
    { b: '名字拼错', code: 'score = 90\nprint(scroe)', why: '定义的是 <code>score</code>，用的却是 <code>scroe</code>。Python 区分大小写，拼写要一字不差。' },
    { b: '文字 + 数字', code: 'age = 18\nprint("我今年" + age + "岁")', why: '<code>"我今年"</code> 是字符串，<code>age</code> 是整数，不能直接 <code>+</code>。改成 <code>str(age)</code> 或 <code>f"我今年{age}岁"</code>。' },
    { b: '多余缩进', code: 'print("第一行")\n    print("第二行")', why: '第 2 行前面莫名多了 4 个空格。Python 用缩进表示“属于谁”，不能随便缩进。' },
    { b: '除以 0', code: 'count = 0\nprint(100 / count)', why: '数学上不能除以 0，程序也不行。第 4 课会学用 try-except 提前防住它。' },
    { b: '中文标点', code: 'print（"hello"）', why: '括号是<b>中文全角</b>的 <code>（）</code>。代码里的括号、引号、逗号、冒号一律用<b>英文半角</b>。报错里的 <code>invalid character</code> 就是“非法字符”。' },
  ];
  const runner = PyRunner($('#r6'), {
    title: 'buggy.py',
    code: `
# 点上面的按钮换一段“有毛病”的代码；也可以自己乱改试试
print("这段代码是好的")
`,
  });
  const msg = hel('div', { class: 'msg' }, '');
  $('#r6').appendChild(msg);
  bugs.forEach(g => hel('button', {
    class: 'btn', onclick: () => {
      runner.textarea.value = g.code;
      runner.textarea.dispatchEvent(new Event('input'));
      msg.className = 'msg warn'; msg.innerHTML = `<b>这次的错误：${g.b}。</b>${g.why}`;
      runner.run();
    },
  }, '🐞 ' + g.b, $('#bugBtns')));

  $('#toTpl3').addEventListener('click', () => {
    const err = $('.out .err', runner.box);
    if (!err) { msg.className = 'msg warn'; msg.innerHTML = '先点一个 🐞 按钮（或自己改代码）运行出一个报错，再来填模板。'; return; }
    TPL['t3.code'].value = runner.code;
    TPL['t3.err'].value = err.textContent.trim();
    TPL['t3.refresh']();
    TPL['t3.card'].scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
})();

/* ================= exercises ================= */
Quiz.mcqList($('#e1Box'), [
  { q: '学到“for 循环”时有个概念怎么也看不懂，最好的做法是？', options: ['让 AI 直接把这周作业的完整代码写出来', '用模板 1 请 AI 用大白话 + 小例子讲清楚，再出题考我', '先跳过，反正考试不一定考', '直接抄同学的作业'], answer: 1, explain: 'AI 最擅长“讲”。讲完再让它出题考你，检验是不是真懂。' },
  { q: '回归作业需要回归系数 B 的具体数值，应该？', options: ['把数据发给 AI，让它算出来', '用 SPSS 或 Python 实际跑出来', '照抄教材上某道例题的数字', '凭感觉估一个'], answer: 1, explain: '铁律 3：所有数字必须由软件实算。' },
  { q: '代码报错了，按铁律 1，第一步应该？', options: ['立刻把整段代码发给 AI，要一份正确答案', '自己先读报错、试着改 10–15 分钟，仍不行再用模板 3 只要提示', '把代码全删了重写', '换一台电脑再试'], answer: 1, explain: '先动脑、再纠错。自己改过的错，下次就不会再犯。' },
  { q: '想要一份 80 行的模拟数据来练习 t 检验，用哪套模板？', options: ['模板 1 · 大白话拆原理', '模板 2 · 模拟造数', '模板 3 · 不代写纠错', '模板 4 · 小测考官'], answer: 1, explain: '模板 2 让 AI 写一段“造数”代码，数据还是由你本地 Python 生成的。' },
  { q: 'SPSS 跑完方差分析，下一步最好是？', options: ['截图发给 AI：“帮我写结论”', '先自己写 2–3 句结论（有无显著差异），再贴给 AI 核对', '只看图，不看表', '直接写“结果显著”'], answer: 1, explain: '铁律 2：先自己说结论，再核对。' },
], 'L1E1');

Quiz.tf($('#e2Box'), [
  { s: 'Python 解释器会先把整个程序从最后一行开始倒着执行。', a: false, why: '解释器从上到下、一行一行执行。' },
  { s: '程序运行到第 3 行时出现 NameError，那么前两行里的 print 已经输出的内容仍会显示在屏幕上。', a: true, why: '运行时错误发生前的代码都已执行。（注意：如果是 SyntaxError 语法错误，解释器在运行前就发现了，一行都不会执行。）' },
  { s: 'pandas、statsmodels、scikit-learn 是需要额外安装的“库”，装 Anaconda 时会一起装好。', a: true, why: '这正是选 Anaconda 的原因：常用数据分析库一次配齐。' },
  { s: 'AI 给出的 p 值只要看起来合理，就可以直接写进作业。', a: false, why: '“看起来合理”恰恰是最危险的。p 值必须软件实算。' },
  { s: '读报错时，最关键的信息通常在最后一行：错误类型 + 具体说明。', a: true, why: '从最后一行往上读：先看错误类型，再看第几行。' },
], 'L1E2');

Quiz.fill($('#e3Box'), {
  q: '这个错误的<b>类型名</b>是什么？（只填英文类型名）',
  answer: 'NameError', placeholder: '例如 TypeError', width: 200,
  hint: '看最后一行冒号前面的那个英文单词。',
  explain: '第 4 行用了名字 <code>totl</code>，但它从没被定义过——多半是 <code>total</code> 拼错了。',
  prog: 'L1E3',
});

PyRunner($('#e4Run'), {
  title: 'fix_me.py',
  code: `
name = "小红
age = 18
print("你好，" + nmae)
print("明年你就" + age + 1 + "岁了")
`,
  solution: `
name = "小红"
age = 18
print("你好，" + name)
print("明年你就" + str(age + 1) + "岁了")
`,
  pytest: `
assert name == "小红", f'name 应该是 "小红"，现在是 {name!r}'
assert age == 18, 'age 应保持 18，不要直接改成 19，让程序去算 age + 1'
`,
  check: ({ stdout }) => {
    if (!stdout.includes('你好，小红')) return '第一行输出应为：你好，小红';
    if (!stdout.includes('明年你就19岁了')) return '第二行输出应为：明年你就19岁了（中间没有空格）';
    return true;
  },
  prog: 'L1E4',
});

checklist($('#e5Box'), [
  { t: '我能不看页面，说出三条学习铁律', d: '先动脑再纠错；先说结论再核对；数字靠软件实算。' },
  { t: '我能说出 AI 擅长的 4 件事和 2 个禁区', d: '讲概念、查报错、造数据、出小测；禁止代写作业、禁止口算统计数字与 p 值。' },
  { t: 'Anaconda 已安装，Anaconda Prompt 里 python --version ≥ 3.10', d: '' },
  { t: 'VS Code 或 Jupyter Notebook 能打开并运行 print("Hello")', d: '' },
  { t: '本地运行 import pandas, statsmodels, sklearn 零报错', d: '' },
  { t: 'SPSS 可以正常打开', d: '' },
], 'day1', 'L1E5');

checklist($('#e6Box'), [
  { t: '已把 4 套提问模板保存到自己的笔记里', d: '用 §4 的卡片定制后复制保存。' },
  { t: '演练 1：把教材目录发给 AI，请它用通俗语言串一遍整本书在学什么', d: '可用模板 1 的思路：“我是零基础本科生……”' },
  { t: '演练 2：让 AI 生成 15 行学生成绩模拟 CSV，分别用 Python 和 SPSS 打开', d: 'Python 打开可以先用记事本式的 open()，第 10 课再学 pandas.read_csv。' },
  { t: '演练 3：故意打错一行代码，把完整红色报错 + 代码用模板 3 发给 AI 排查', d: '§6 的“报错工坊”可以帮你一键填进模板 3。' },
  { t: '走通“生成数据 → 打开数据 → 问 AI 排错”完整流程', d: '' },
], 'day2', 'L1E6');
