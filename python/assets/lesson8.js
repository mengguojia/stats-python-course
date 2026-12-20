// Python Lesson 8 · 字典与集合

/* ================= §1 dict locker visualizer ================= */
(() => {
  const INIT = { '林晓': 91, '陈浩': 84, '周敏': 95 };
  let dict = { ...INIT };
  let hiKey = null;
  let hiCls = '';
  const stage = $('#lockerStage'), msg = $('#lockerMsg');

  const draw = (text, cls = 'info') => {
    const entries = Object.entries(dict);
    const repr = '{' + entries.map(([k, v]) => `'${k}': ${v}`).join(', ') + '}';
    const cards = entries.length
      ? entries.map(([k, v]) => {
          const on = k === hiKey;
          const border = on ? (hiCls === 'ok' ? 'var(--true)' : 'var(--gold)') : 'var(--accent)';
          const bg = on ? (hiCls === 'ok' ? 'var(--true-soft)' : 'var(--gold-soft)') : 'var(--paper)';
          return `<div class="${on ? 'pop' : ''}" style="min-width:118px;border:2px solid ${border};border-radius:12px;background:${bg};overflow:hidden;text-align:center">
            <div style="background:${on ? border : 'var(--accent-soft)'};color:${on ? '#fff' : '#23336e'};font-family:var(--mono);font-size:13px;font-weight:700;padding:4px 8px">🔑 '${esc(k)}'</div>
            <div style="font-family:var(--mono);font-size:20px;font-weight:700;padding:10px 8px">${esc(v)}</div>
          </div>`;
        }).join('')
      : '<div class="muted">空字典 {}</div>';

    stage.innerHTML = `
      <div style="font-family:var(--mono);font-size:13px;color:var(--muted);margin-bottom:10px">scores = ${esc(repr)} &nbsp; (len = ${entries.length})</div>
      <div style="display:flex;gap:12px;flex-wrap:wrap">${cards}</div>`;
    msg.className = 'msg ' + cls;
    msg.innerHTML = text;
  };

  const getKey = () => $('#dKey').value.trim();

  $('#dSet').addEventListener('click', () => {
    const k = getKey(), raw = $('#dVal').value.trim(), v = Number(raw);
    if (!k) return draw('请先输入一个键（如姓名）。', 'bad');
    if (raw === '' || Number.isNaN(v)) return draw('请在“值”框里输入数字。', 'bad');
    const existed = Object.prototype.hasOwnProperty.call(dict, k);
    if (!existed && Object.keys(dict).length >= 7) return draw('最多演示 7 个储物柜，先删一个或点重置吧。', 'warn');
    dict[k] = v; hiKey = k; hiCls = 'ok';
    draw(existed
      ? `执行 <code>scores['${esc(k)}'] = ${v}</code>：键 <b>'${esc(k)}'</b> 已存在，原值被更新为 <b>${v}</b>。`
      : `执行 <code>scores['${esc(k)}'] = ${v}</code>：新增一个贴着 <b>'${esc(k)}'</b> 标签的储物柜，存入 <b>${v}</b>。`, 'ok');
  });

  $('#dLookup').addEventListener('click', () => {
    const k = getKey();
    if (!k) return draw('请先输入要查的键。', 'bad');
    if (Object.prototype.hasOwnProperty.call(dict, k)) {
      hiKey = k; hiCls = 'ok';
      draw(`<code>scores['${esc(k)}']</code> → 返回 <b>${dict[k]}</b>。`, 'ok');
    } else {
      hiKey = null;
      draw(`<code>scores['${esc(k)}']</code> 报错：<b>KeyError: '${esc(k)}'</b>！柜子里没有这个名字，程序直接崩溃。试试旁边的 <code>.get()</code>！`, 'bad');
    }
  });

  $('#dGet').addEventListener('click', () => {
    const k = getKey();
    if (!k) return draw('请先输入要查的键。', 'bad');
    if (Object.prototype.hasOwnProperty.call(dict, k)) {
      hiKey = k; hiCls = 'ok';
      draw(`<code>scores.get('${esc(k)}', 0)</code> → 找到柜子，返回 <b>${dict[k]}</b>。`, 'ok');
    } else {
      hiKey = null;
      draw(`<code>scores.get('${esc(k)}', 0)</code> → 没找到 <b>'${esc(k)}'</b>，但不报错，安全返回默认值 <b>0</b>！`, 'warn');
    }
  });

  $('#dDel').addEventListener('click', () => {
    const k = getKey();
    if (!Object.prototype.hasOwnProperty.call(dict, k)) {
      hiKey = null;
      return draw(`<code>del scores['${esc(k)}']</code> 报错：<b>KeyError</b>，没有这个键可删。`, 'bad');
    }
    delete dict[k]; hiKey = null;
    draw(`执行 <code>del scores['${esc(k)}']</code>：已删除键 <b>'${esc(k)}'</b> 对应的储物柜。`, 'ok');
  });

  $('#dReset').addEventListener('click', () => {
    dict = { ...INIT }; hiKey = null;
    draw('已重置为 3 个成绩储物柜。试着把键改成 <code>赵宇</code>，分别点“查 d[key]”和“查 d.get(key, 0)”对比一下！');
  });

  draw('把上面的键改成不存在的 <code>赵宇</code>，分别点“查 d[key]”和“查 d.get(key, 0)”看看区别！');
})();

PyRunner($('#r1'), {
  title: 'dict_basic.py',
  code: `
scores = {"林晓": 91, "陈浩": 84, "周敏": 95}
print("林晓的成绩：", scores["林晓"])

scores["吴琳"] = 86          # 新增键值对
scores["陈浩"] = 89          # 修改已有键的值
print("更新后：", scores)
print("周敏在吗？", "周敏" in scores)

del scores["吴琳"]           # 删除键值对
print("删除后长度：", len(scores))
`,
});

/* ================= §2 .get() counting stepper ================= */
(() => {
  const words = ['猫', '狗', '猫', '鸟', '猫', '狗'];
  let step = -1;
  let counts = {};
  const svg = $('#cntSvg'), msg = $('#cntMsg');

  const draw = () => {
    svg.innerHTML = '';
    // top row: word stream
    el('text', { x: 16, y: 20, fill: 'var(--muted)', 'font-size': 12 }, svg).textContent = '待统计词序列：';
    words.forEach((w, i) => {
      const x = 115 + i * 70;
      const cur = i === step, done = i < step;
      el('rect', {
        x, y: 6, width: 56, height: 32, rx: 8,
        fill: cur ? 'var(--gold-soft)' : (done ? 'var(--true-soft)' : '#f1efe7'),
        stroke: cur ? 'var(--gold)' : (done ? 'var(--true)' : 'var(--line)'),
        'stroke-width': cur ? 2.5 : 1.4,
      }, svg);
      el('text', { x: x + 28, y: 27, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': cur ? 700 : 400 }, svg).textContent = `'${w}'`;
    });

    // bottom row: dict state
    el('text', { x: 16, y: 78, fill: 'var(--muted)', 'font-size': 12 }, svg).textContent = '当前字典 counts：';
    const entries = Object.entries(counts);
    if (!entries.length) {
      el('text', { x: 140, y: 112, fill: 'var(--muted)', 'font-family': 'var(--mono)', 'font-size': 16 }, svg).textContent = '{}  （空字典）';
    } else {
      entries.forEach(([k, v], i) => {
        const x = 115 + i * 135;
        const active = step >= 0 && words[step] === k;
        const g = el('g', { class: active ? 'pop' : '' }, svg);
        el('rect', {
          x, y: 88, width: 118, height: 50, rx: 12,
          fill: active ? 'var(--accent-soft)' : 'var(--paper)',
          stroke: active ? 'var(--accent)' : 'var(--line)',
          'stroke-width': active ? 2.4 : 1.5,
        }, g);
        el('text', { x: x + 59, y: 110, 'text-anchor': 'middle', 'font-family': 'var(--mono)', 'font-size': 14, fill: 'var(--accent)', 'font-weight': 700 }, g).textContent = `'${k}' : ${v}`;
        el('text', { x: x + 59, y: 129, 'text-anchor': 'middle', 'font-size': 11, fill: 'var(--muted)' }, g).textContent = active ? '刚刚 +1' : '已记录';
      });
    }

    if (step === -1) {
      msg.className = 'msg info';
      msg.innerHTML = '点“处理下一个词 ▶”看 <code>counts[w] = counts.get(w, 0) + 1</code> 如何工作。';
    } else {
      const w = words[step];
      const prev = counts[w] - 1;
      msg.className = 'msg ok';
      msg.innerHTML = `第 ${step + 1} 步，当前词 <code>w = '${w}'</code>：<code>counts.get('${w}', 0)</code> 返回 <b>${prev}</b>${prev === 0 ? '（首次出现，用默认值 0）' : '（已有记录）'} → 加 1 后存入 <code>counts['${w}'] = ${counts[w]}</code>。`;
    }
  };

  $('#cntNext').addEventListener('click', () => {
    if (step >= words.length - 1) { step = -1; counts = {}; }
    step++;
    const w = words[step];
    counts[w] = (counts[w] || 0) + 1;
    draw();
  });
  $('#cntReset').addEventListener('click', () => { step = -1; counts = {}; draw(); });
  draw();
})();

PyRunner($('#r2'), {
  title: 'safe_get.py',
  code: `
scores = {"林晓": 91, "陈浩": 84}
print("查林晓：", scores.get("林晓", 0))
print("查赵宇（不在字典里）：", scores.get("赵宇", 0))

# 用 .get(w, 0) + 1 统计列表里每个词出现几次
animals = ["猫", "狗", "猫", "鸟", "猫", "狗"]
counts = {}
for w in animals:
    counts[w] = counts.get(w, 0) + 1
print("统计结果：", counts)
`,
});

/* ================= §3 dict views ================= */
(() => {
  const data = [['数学', 88], ['英语', 82], ['统计', 91], ['编程', 95]];
  const views = {
    keys: {
      code: 'for k in d.keys():   # 等价于 for k in d:\n    print(k)',
      msg: '遍历所有<b>键</b>：依次得到 <code>\'数学\'</code>、<code>\'英语\'</code>、<code>\'统计\'</code>、<code>\'编程\'</code>。',
    },
    values: {
      code: 'for v in d.values():\n    print(v)\n# 也可直接 sum(d.values()) 求总分',
      msg: '遍历所有<b>值</b>：依次得到 <code>88</code>、<code>82</code>、<code>91</code>、<code>95</code>。配合 <code>sum(d.values())</code> 求和很顺手。',
    },
    items: {
      code: 'for k, v in d.items():\n    print(f"{k}: {v}分")',
      msg: '<code>d.items()</code> 每次给出一个 <b>(键, 值) 元组</b>，用 <code>k, v</code> 自动解包，最适合同时需要名字和数值的场景！',
    },
  };

  const render = (v) => {
    table($('#viewTable'), {
      cls: 'dt',
      head: ['键 (key)', '值 (value)'],
      alignLeft: [0],
      rows: data,
      cellClass: (_, j) => {
        if (v === 'keys' && j === 0) return 'key';
        if (v === 'values' && j === 1) return 'key';
        if (v === 'items') return 'key';
        return '';
      },
    });
    $('#viewCode').innerHTML = pyHighlight(views[v].code);
    $('#viewMsg').innerHTML = views[v].msg;
  };

  $$('#viewBtns button').forEach(btn => btn.addEventListener('click', () => {
    $$('#viewBtns button').forEach(b => b.classList.remove('sel'));
    btn.classList.add('sel');
    render(btn.dataset.view);
  }));
  render('items');
})();

PyRunner($('#r3'), {
  title: 'dict_loop.py',
  code: `
grades = {"数学": 88, "英语": 82, "统计": 91, "编程": 95}

print("所有科目：", list(grades.keys()))
print("平均分：", sum(grades.values()) / len(grades))

# 同时遍历科目和分数，找出最高分科目
best_sub, best_score = "", -1
for subject, score in grades.items():
    print(f"  {subject} -> {score}")
    if score > best_score:
        best_sub, best_score = subject, score

print(f"最高分科目：{best_sub}（{best_score} 分）")
`,
});

/* ================= §4 interactive Venn diagram ================= */
(() => {
  const A = ['Python', 'SPSS', 'Excel', 'R'];
  const B = ['Python', 'Excel', 'SQL', 'Tableau'];
  const setA = new Set(A), setB = new Set(B);
  const onlyA = A.filter(x => !setB.has(x));
  const both = A.filter(x => setB.has(x));
  const onlyB = B.filter(x => !setA.has(x));

  const ops = {
    and:  { expr: 'A & B', label: '交集（两个集合都有）', regions: ['both'], items: both },
    or:   { expr: 'A | B', label: '并集（至少在一个集合里，自动去重）', regions: ['onlyA', 'both', 'onlyB'], items: [...onlyA, ...both, ...onlyB] },
    sub:  { expr: 'A - B', label: '差集（A 有但 B 没有）', regions: ['onlyA'], items: onlyA },
    rsub: { expr: 'B - A', label: '差集（B 有但 A 没有）', regions: ['onlyB'], items: onlyB },
    xor:  { expr: 'A ^ B', label: '对称差（只在其中一边出现）', regions: ['onlyA', 'onlyB'], items: [...onlyA, ...onlyB] },
  };

  const svg = $('#vennSvg'), msg = $('#vennMsg');

  const draw = (opKey) => {
    const op = ops[opKey];
    const has = r => op.regions.includes(r);
    svg.innerHTML = '';

    // Clip paths for exact Venn region shading
    const defs = el('defs', {}, svg);
    const clipA = el('clipPath', { id: 'clipA' }, defs);
    el('circle', { cx: 295, cy: 132, r: 102 }, clipA);
    const clipB = el('clipPath', { id: 'clipB' }, defs);
    el('circle', { cx: 425, cy: 132, r: 102 }, clipB);

    // Base circles
    el('circle', { cx: 295, cy: 132, r: 102, fill: has('onlyA') ? '#b7d4ff' : '#f1efe7', 'fill-opacity': 0.85 }, svg);
    el('circle', { cx: 425, cy: 132, r: 102, fill: has('onlyB') ? '#ffe09e' : '#f1efe7', 'fill-opacity': 0.85 }, svg);

    // Intersection region clipped by A & B
    const gMid = el('g', { 'clip-path': 'url(#clipA)' }, svg);
    el('circle', { cx: 425, cy: 132, r: 102, fill: has('both') ? '#8ce99a' : '#f1efe7' }, gMid);

    // Outlines
    el('circle', { cx: 295, cy: 132, r: 102, fill: 'none', stroke: 'var(--accent)', 'stroke-width': 2.5 }, svg);
    el('circle', { cx: 425, cy: 132, r: 102, fill: 'none', stroke: 'var(--gold)', 'stroke-width': 2.5 }, svg);

    // Titles
    el('text', { x: 225, y: 20, 'text-anchor': 'middle', fill: 'var(--accent)', 'font-weight': 700, 'font-size': 14 }, svg).textContent = 'A：数据分析课技能';
    el('text', { x: 495, y: 20, 'text-anchor': 'middle', fill: '#a66300', 'font-weight': 700, 'font-size': 14 }, svg).textContent = 'B：实习岗位要求';

    const putItems = (arr, cx, active) => {
      arr.forEach((t, i) => {
        const y = 128 + (i - (arr.length - 1) / 2) * 32;
        el('text', {
          x: cx, y, 'text-anchor': 'middle', 'font-family': 'var(--mono)', 'font-size': 14,
          'font-weight': active ? 700 : 400, fill: active ? 'var(--ink)' : 'var(--muted)',
        }, svg).textContent = t;
      });
    };
    putItems(onlyA, 245, has('onlyA'));
    putItems(both, 360, has('both'));
    putItems(onlyB, 475, has('onlyB'));

    const resStr = '{' + op.items.map(x => `'${x}'`).join(', ') + '}';
    msg.innerHTML = `<code>${op.expr}</code>（${op.label}）= <code>${resStr}</code>，共 <b>${op.items.length}</b> 个元素。`;
  };

  $$('#vennBtns button').forEach(btn => btn.addEventListener('click', () => {
    $$('#vennBtns button').forEach(b => b.classList.remove('sel'));
    btn.classList.add('sel');
    draw(btn.dataset.vop);
  }));
  draw('and');
})();

PyRunner($('#r4'), {
  title: 'set_ops.py',
  code: `
# 1. 一键去重
names = ["林晓", "陈浩", "林晓", "周敏", "陈浩", "林晓"]
unique_names = set(names)
print("原名单长度：", len(names), "→ 去重后：", unique_names)

# 2. 集合交并差
A = {"Python", "SPSS", "Excel", "R"}
B = {"Python", "Excel", "SQL", "Tableau"}
print("共同技能 A & B：", A & B)
print("全部技能 A | B：", A | B)
print("岗位要但我还没学 B - A：", B - A)

# 3. 空字典 vs 空集合
print("type({}) =", type({}), "；type(set()) =", type(set()))
`,
});

/* ================= §5 live word frequency + bar chart ================= */
(() => {
  const SAMPLES = {
    en: {
      mode: 'word',
      text: 'Data analysis with Python is fun. Python makes data cleaning easy, and good data makes analysis clear and fun.',
    },
    zhWord: {
      mode: 'word',
      text: '统计 分析 很 有用 Python 适合 数据 分析 统计 思维 和 Python 工具 结合 让 数据 分析 更 高效',
    },
    zhChar: {
      mode: 'char',
      text: '青光闪动，一柄青钢剑倏地刺出，指向中年汉子左肩，使剑少年不等招用老，腕抖剑斜，剑锋已削向那汉子右颈。那中年汉子竖剑挡格，双剑相击，双剑剑光霍霍，已拆了三招，中年汉子长剑猛地击落，直砍少年顶门。',
    },
  };

  const inp = $('#wfInput'), modeSel = $('#wfMode'), svg = $('#wfSvg'), sumEl = $('#wfSummary');

  const update = () => {
    const raw = inp.value;
    const mode = modeSel.value;
    let tokens;
    if (mode === 'word') {
      const cleaned = raw.toLowerCase().replace(/[.,!?;:"'()，。！？、；：“”‘’（）\n\r\t]/g, ' ');
      tokens = cleaned.split(/\s+/).filter(Boolean);
    } else {
      tokens = [...raw.replace(/[^\u4e00-\u9fa5]/g, '')];
    }

    const counts = {};
    tokens.forEach(t => { counts[t] = (counts[t] || 0) + 1; });
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    const top = sorted.slice(0, 8);

    sumEl.innerHTML = `共统计 <b>${tokens.length}</b> 个${mode === 'word' ? '词' : '汉字'}，去重后有 <b>${sorted.length}</b> 个不同${mode === 'word' ? '词' : '汉字'}（<code>len(set(...)) = ${sorted.length}</code>）。下方展示频次最高的 Top ${top.length}：`;

    svg.innerHTML = '';
    if (!top.length) {
      el('text', { x: 360, y: 135, 'text-anchor': 'middle', fill: 'var(--muted)', 'font-size': 15 }, svg).textContent = '请在上方输入文本…';
      return;
    }

    const maxV = top[0][1];
    const barLeft = 110, maxBarW = 540, rowH = 30, topPad = 18;
    top.forEach(([w, c], i) => {
      const y = topPad + i * rowH;
      const bw = Math.max(8, (c / maxV) * maxBarW);
      el('text', { x: barLeft - 10, y: y + 17, 'text-anchor': 'end', 'font-family': 'var(--mono)', 'font-size': 14, 'font-weight': 700, fill: 'var(--ink)' }, svg).textContent = w;
      el('rect', { x: barLeft, y: y + 2, width: bw, height: 20, rx: 6, fill: i === 0 ? 'var(--gold)' : 'var(--accent)', 'fill-opacity': 0.85 }, svg);
      el('text', { x: barLeft + bw + 8, y: y + 17, 'font-family': 'var(--mono)', 'font-size': 13, fill: 'var(--ink)', 'font-weight': 700 }, svg).textContent = `${c} 次`;
    });
  };

  $$('[data-sample]').forEach(btn => btn.addEventListener('click', () => {
    $$('[data-sample]').forEach(b => b.classList.remove('sel'));
    btn.classList.add('sel');
    const s = SAMPLES[btn.dataset.sample];
    modeSel.value = s.mode;
    inp.value = s.text;
    update();
  }));
  inp.addEventListener('input', update);
  modeSel.addEventListener('change', update);

  inp.value = SAMPLES.en.text;
  modeSel.value = SAMPLES.en.mode;
  update();
})();

PyRunner($('#r5'), {
  title: 'word_freq.py',
  code: `
text = "Data analysis with Python is fun. Python makes data cleaning easy, and good data makes analysis clear."

# 1. 清洗标点并转小写
for p in ".,!?;:":
    text = text.replace(p, "")
words = text.lower().split()

# 2. 用字典计数（讲义核心套路）
counts = {}
for w in words:
    counts[w] = counts.get(w, 0) + 1

# 3. 按出现次数降序排列
top = sorted(counts.items(), key=lambda x: x[1], reverse=True)
print("总词数:", len(words), "；不同词数:", len(counts))
for w, c in top[:5]:
    print(f"  {w:<10s} : {c} 次")
`,
});

/* ================= exercises ================= */
Quiz.tf($('#e1Box'), [
  { s: '<code>s = {}</code> 会创建一个空集合。', a: false, why: '{} 创建的是空字典 dict，空集合必须写 set()。' },
  { s: '字典的键（key）不能重复，如果重复赋值会覆盖原来的值。', a: true, why: '每个储物柜标签唯一，再次赋值会更新里面的内容。' },
  { s: '当键 <code>"x"</code> 不在字典 <code>d</code> 中时，<code>d.get("x", 0)</code> 会报 KeyError。', a: false, why: '.get() 找不到时返回默认值 0，不会报错。' },
  { s: '<code>len(set([1, 2, 2, 3, 3, 3]))</code> 的结果是 <code>3</code>。', a: true, why: '集合自动去重，只剩 {1, 2, 3}。' },
  { s: '可以把列表 <code>[1, 2]</code> 当作字典的键。', a: false, why: '列表是无常（可变）对象，不可哈希，不能作为字典的键；元组 (1, 2) 可以。' },
], 'L8E1');

Quiz.mcqList($('#e2Box'), [
  { q: '<code>{1, 2, 3} &amp; {2, 3, 4}</code> 的结果是？', options: ['{1, 2, 3, 4}', '{2, 3}', '{1}', '{1, 4}'], answer: 1, explain: '& 是交集，取两边共有的元素。' },
  { q: '<code>{1, 2, 3} - {2, 3, 4}</code> 的结果是？', options: ['{1}', '{4}', '{1, 4}', '{2, 3}'], answer: 0, explain: '差集 A - B 保留在 A 中但不在 B 中的元素。' },
  { q: '<code>len(set("banana"))</code> 的结果是？', options: ['6', '4', '3', '2'], answer: 2, explain: '不同字母只有 b、a、n 三个。' },
  { q: '要同时拿到字典 <code>d</code> 的键和值，最标准的循环写法是？', options: ['<code>for k, v in d:</code>', '<code>for k, v in d.keys():</code>', '<code>for k, v in d.items():</code>', '<code>for k, v in d.values():</code>'], answer: 2, explain: 'd.items() 返回 (键, 值) 元组序列。' },
], 'L8E2');

PyRunner($('#e3Run'), {
  title: 'dict_update.py',
  code: `
scores = {"林晓": 88, "陈浩": 75, "周敏": 93}
# 1. 安全查询 "赵宇"（默认 0）存到 zhao
# 2. 新增 "吴琳": 84
# 3. 给 "陈浩" 加 5 分
# 4. 计算现在 4 位同学成绩的平均分存到 avg

print("赵宇:", zhao, "均分:", avg)
`,
  solution: `
scores = {"林晓": 88, "陈浩": 75, "周敏": 93}
zhao = scores.get("赵宇", 0)
scores["吴琳"] = 84
scores["陈浩"] += 5
avg = sum(scores.values()) / len(scores)
print("赵宇:", zhao, "均分:", avg)
`,
  pytest: `
assert 'zhao' in globals() and zhao == 0, f'zhao 应为 0，你的是 {globals().get("zhao")}'
assert scores.get("吴琳") == 84, '没有正确新增 "吴琳": 84'
assert scores.get("陈浩") == 80, f'陈浩加 5 分后应为 80，你的是 {scores.get("陈浩")}'
assert 'avg' in globals() and abs(avg - 86.25) < 1e-6, f'4 人均分应为 86.25，你的是 {globals().get("avg")}'
`,
  prog: 'L8E3',
});

Quiz.parsons($('#e4Box'), {
  lines: [
    'words = text.lower().split()',
    'cnt = {}',
    'for w in words:',
    '    cnt[w] = cnt.get(w, 0) + 1',
    'print(max(cnt, key=cnt.get))',
  ],
  explain: ' 拆分 → 建空字典 → 遍历并用 .get(w, 0) + 1 累加 → 找出频次最高的词。',
  prog: 'L8E4',
});

PyRunner($('#e5Run'), {
  title: 'major_counts.py',
  code: `
majors = ["统计", "金融", "统计", "会计", "金融", "统计", "经济", "金融", "统计"]
# 1. 去重后的专业集合 unique_majors
# 2. 各专业人数统计字典 counts
# 3. 人数最多的专业名 top_major

print("涉及专业：", unique_majors)
print("人数统计：", counts)
print("最多专业：", top_major)
`,
  solution: `
majors = ["统计", "金融", "统计", "会计", "金融", "统计", "经济", "金融", "统计"]
unique_majors = set(majors)
counts = {}
for m in majors:
    counts[m] = counts.get(m, 0) + 1
top_major = max(counts, key=counts.get)
print("涉及专业：", unique_majors)
print("人数统计：", counts)
print("最多专业：", top_major)
`,
  pytest: `
assert isinstance(unique_majors, set) and unique_majors == {"统计", "金融", "会计", "经济"}, f'unique_majors 不对：{unique_majors}'
assert counts == {"统计": 4, "金融": 3, "会计": 1, "经济": 1}, f'counts 不对：{counts}'
assert top_major == "统计", f'top_major 应为 "统计"，你的是 {top_major!r}'
`,
  prog: 'L8E5',
});
