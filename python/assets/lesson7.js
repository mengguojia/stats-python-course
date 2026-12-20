// Python Lesson 7 · 列表、元组与 CSV

// Virtual CSV file available to all PyRunner cells in this lesson.
const SCORES_CSV = `姓名,班级,数学,英语,统计
林晓,1班,88,82,91
陈浩,1班,75,79,84
周敏,2班,93,90,95
赵宇,2班,68,74,72
吴琳,1班,84,88,86
郑凯,2班,79,81,80
孙悦,1班,91,94,89
马涛,2班,72,69,75`;
Py.addFile('scores.csv', SCORES_CSV);

/* ================= §1 list visualizer ================= */
(() => {
  const INIT = [82, 91, 76, 88];
  let arr = INIT.slice();
  let hiIdx = -1;
  const svg = $('#listSvg');
  const msg = $('#listMsg');

  const draw = (text, cls = 'info') => {
    svg.innerHTML = '';
    const n = arr.length;
    const bw = Math.min(82, Math.floor(660 / Math.max(n, 1)) - 10);
    const gap = 10;
    const totalW = n * bw + Math.max(0, n - 1) * gap;
    const x0 = Math.max(24, (740 - totalW) / 2);

    el('text', { x: 24, y: 22, fill: 'var(--muted)', 'font-size': 13, 'font-family': 'var(--mono)' }, svg).textContent =
      `scores = [${arr.join(', ')}]   (len = ${n})`;

    if (n === 0) {
      el('text', { x: 370, y: 92, 'text-anchor': 'middle', fill: 'var(--muted)', 'font-size': 15 }, svg).textContent = '空列表 []';
    } else {
      arr.forEach((v, i) => {
        const x = x0 + i * (bw + gap);
        const g = el('g', { class: i === hiIdx ? 'pop' : '' }, svg);
        // positive index
        el('text', { x: x + bw / 2, y: 46, 'text-anchor': 'middle', fill: 'var(--accent)', 'font-family': 'var(--mono)', 'font-size': 12 }, g).textContent = i;
        // cell box
        el('rect', {
          x, y: 54, width: bw, height: 54, rx: 12,
          fill: i === hiIdx ? 'var(--gold-soft)' : 'var(--accent-soft)',
          stroke: i === hiIdx ? 'var(--gold)' : 'var(--accent)',
          'stroke-width': i === hiIdx ? 2.5 : 1.8,
        }, g);
        el('text', { x: x + bw / 2, y: 88, 'text-anchor': 'middle', 'font-family': 'var(--mono)', 'font-size': 19, 'font-weight': 700, fill: 'var(--ink)' }, g).textContent = v;
        // negative index
        el('text', { x: x + bw / 2, y: 128, 'text-anchor': 'middle', fill: 'var(--muted)', 'font-family': 'var(--mono)', 'font-size': 12 }, g).textContent = i - n;
      });
    }
    msg.className = 'msg ' + cls;
    msg.innerHTML = text;
  };

  const readNum = () => {
    const v = Number($('#lVal').value.trim());
    return Number.isFinite(v) ? v : null;
  };
  const readIdx = () => {
    const s = $('#lIdx').value.trim();
    return /^-?\d+$/.test(s) ? parseInt(s, 10) : null;
  };

  $('#btnAppend').addEventListener('click', () => {
    const v = readNum();
    if (v === null) return draw('请在“数值”框里输入一个数字。', 'bad');
    if (arr.length >= 9) return draw('最多演示 9 个格子，先删除几个或点“重置”吧。', 'warn');
    arr.push(v); hiIdx = arr.length - 1;
    draw(`执行 <code>scores.append(${v})</code>：在末尾追加 <b>${v}</b>（新下标 ${hiIdx}）。`, 'ok');
  });

  $('#btnInsert').addEventListener('click', () => {
    const v = readNum(), i = readIdx();
    if (v === null || i === null) return draw('请输入合法的数值和整数位置。', 'bad');
    if (arr.length >= 9) return draw('最多演示 9 个格子，先删除几个或点“重置”吧。', 'warn');
    const pos = Math.max(0, Math.min(arr.length, i < 0 ? arr.length + i : i));
    arr.splice(pos, 0, v); hiIdx = pos;
    draw(`执行 <code>scores.insert(${i}, ${v})</code>：插到下标 <b>${pos}</b>，后面的元素集体右移一格。`, 'ok');
  });

  $('#btnRemove').addEventListener('click', () => {
    const v = readNum();
    if (v === null) return draw('请输入要删除的数值。', 'bad');
    const idx = arr.indexOf(v);
    if (idx === -1) return draw(`<code>scores.remove(${v})</code> 报错：<b>ValueError</b>，列表里没有 ${v}！`, 'bad');
    arr.splice(idx, 1); hiIdx = -1;
    draw(`执行 <code>scores.remove(${v})</code>：删掉了第一次出现的 <b>${v}</b>（原下标 ${idx}），后面元素左移补位。`, 'ok');
  });

  $('#btnPop').addEventListener('click', () => {
    if (arr.length === 0) return draw('<code>scores.pop()</code> 报错：<b>IndexError</b>，空列表弹不出元素。', 'bad');
    const s = $('#lIdx').value.trim();
    const rawIdx = s === '' ? -1 : readIdx();
    if (rawIdx === null) return draw('位置必须是整数（留空默认弹最后一个）。', 'bad');
    const pos = rawIdx < 0 ? arr.length + rawIdx : rawIdx;
    if (pos < 0 || pos >= arr.length) return draw(`<code>scores.pop(${rawIdx})</code> 报错：<b>IndexError</b>，下标越界！`, 'bad');
    const popped = arr.splice(pos, 1)[0]; hiIdx = -1;
    draw(`执行 <code>x = scores.pop(${s === '' ? '' : rawIdx})</code>：弹出并返回了 <b>${popped}</b>，列表长度减 1。`, 'ok');
  });

  $('#btnSort').addEventListener('click', () => {
    arr.sort((a, b) => a - b); hiIdx = -1;
    draw('执行 <code>scores.sort()</code>：原位按升序排列完毕（注意它返回 <code>None</code>）。', 'ok');
  });

  $('#btnSortDesc').addEventListener('click', () => {
    arr.sort((a, b) => b - a); hiIdx = -1;
    draw('执行 <code>scores.sort(reverse=True)</code>：原位按降序排列完毕。', 'ok');
  });

  $('#btnReset').addEventListener('click', () => {
    arr = INIT.slice(); hiIdx = -1;
    draw('已重置为初始成绩列表 <code>[82, 91, 76, 88]</code>。上方蓝色数字是正下标，下方灰色是负下标。');
  });

  draw('初始列表 <code>scores = [82, 91, 76, 88]</code>。上方蓝色是正下标，下方灰色是负下标。点按钮试试各种操作！');
})();

PyRunner($('#r1'), {
  title: 'list_ops.py',
  code: `
scores = [82, 91, 76, 88]
scores.append(95)          # 末尾追加
scores.insert(1, 80)       # 在下标 1 插入 80
print("增：", scores)

scores.remove(76)          # 按值删除 76
last = scores.pop()        # 弹出最后一个元素
print("删：", scores, "，弹出了", last)

scores.sort(reverse=True)  # 原位降序（别写成 scores = scores.sort()）
print("排：", scores)
print("sorted 不改原列表：", sorted(scores))
`,
});

/* ================= §2 slice ruler ================= */
(() => {
  const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
  const n = days.length;
  const selStart = $('#slStart'), selStop = $('#slStop'), selStep = $('#slStep');

  const fillOpts = (sel, vals) => {
    vals.forEach(([v, lab]) => hel('option', { value: v }, lab, sel));
  };
  const idxOpts = [['', '（省略）'], ...[...Array(n + 1).keys()].map(i => [String(i), String(i)]), ...[-1, -2, -3, -4, -5, -6, -7].map(i => [String(i), String(i)])];
  fillOpts(selStart, idxOpts);
  fillOpts(selStop, idxOpts);
  fillOpts(selStep, [['1', '1（默认）'], ['2', '2'], ['3', '3'], ['-1', '-1（倒序）'], ['-2', '-2']]);
  selStart.value = '1'; selStop.value = '5'; selStep.value = '1';

  const pySliceIndices = (startStr, stopStr, step) => {
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    let start, stop;
    if (step > 0) {
      start = startStr === '' ? 0 : (Number(startStr) < 0 ? n + Number(startStr) : Number(startStr));
      stop = stopStr === '' ? n : (Number(stopStr) < 0 ? n + Number(stopStr) : Number(stopStr));
      start = clamp(start, 0, n); stop = clamp(stop, 0, n);
      const out = [];
      for (let i = start; i < stop; i += step) out.push(i);
      return out;
    } else {
      start = startStr === '' ? n - 1 : (Number(startStr) < 0 ? n + Number(startStr) : Number(startStr));
      stop = stopStr === '' ? -1 : (Number(stopStr) < 0 ? n + Number(stopStr) : Number(stopStr));
      start = clamp(start, -1, n - 1); stop = clamp(stop, -1, n - 1);
      const out = [];
      for (let i = start; i > stop; i += step) out.push(i);
      return out;
    }
  };

  const draw = () => {
    const s = selStart.value, e = selStop.value, k = Number(selStep.value);
    const idxs = pySliceIndices(s, e, k);
    const hitMap = new Map(idxs.map((idx, order) => [idx, order]));
    const expr = k === 1 ? `days[${s}:${e}]` : `days[${s}:${e}:${k}]`;
    const res = idxs.map(i => `'${days[i]}'`);

    const svg = $('#sliceSvg');
    svg.innerHTML = '';
    const bw = 84, gap = 12, x0 = (740 - (n * bw + (n - 1) * gap)) / 2;

    el('text', { x: 24, y: 22, fill: 'var(--ink)', 'font-family': 'var(--mono)', 'font-size': 15, 'font-weight': 700 }, svg).textContent =
      `${expr}  →  [${res.join(', ')}]`;

    days.forEach((d, i) => {
      const x = x0 + i * (bw + gap);
      const hit = hitMap.has(i);
      el('text', { x: x + bw / 2, y: 50, 'text-anchor': 'middle', fill: 'var(--accent)', 'font-family': 'var(--mono)', 'font-size': 12 }, svg).textContent = i;
      el('rect', {
        x, y: 58, width: bw, height: 52, rx: 12,
        fill: hit ? 'var(--true-soft)' : '#f1efe7',
        stroke: hit ? 'var(--true)' : 'var(--line)',
        'stroke-width': hit ? 2.5 : 1.5,
      }, svg);
      el('text', { x: x + bw / 2, y: 90, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': hit ? 700 : 400, fill: hit ? '#1b5e20' : 'var(--muted)' }, svg).textContent = d;
      if (hit) {
        el('circle', { cx: x + bw - 12, cy: 70, r: 9, fill: 'var(--true)' }, svg);
        el('text', { x: x + bw - 12, y: 74, 'text-anchor': 'middle', fill: '#fff', 'font-size': 11, 'font-weight': 700 }, svg).textContent = hitMap.get(i);
      }
      el('text', { x: x + bw / 2, y: 130, 'text-anchor': 'middle', fill: 'var(--muted)', 'font-family': 'var(--mono)', 'font-size': 12 }, svg).textContent = i - n;
    });

    el('text', { x: 24, y: 154, fill: 'var(--muted)', 'font-size': 12 }, svg).textContent =
      '绿色格子被切中；右上角小圆点是它在新列表里的下标（从 0 重新编号）。';
    $('#sliceMsg').innerHTML = `表达式 <code>${expr}</code> 切出 <b>${idxs.length}</b> 个元素：<code>[${res.join(', ')}]</code>。`;
  };

  [selStart, selStop, selStep].forEach(el => el.addEventListener('change', draw));
  $$('[data-preset]').forEach(btn => btn.addEventListener('click', () => {
    const [a, b, c] = btn.dataset.preset.split(',');
    selStart.value = a; selStop.value = b; selStep.value = c;
    draw();
  }));
  draw();
})();

PyRunner($('#r2'), {
  title: 'list_slice.py',
  code: `
days = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"]
print("工作日：", days[:5])
print("周末：", days[-2:])
print("倒序：", days[::-1])

# 浅拷贝 vs 别名
a = [10, 20, 30]
b = a          # 别名：同一个列表
c = a[:]       # 切片拷贝：独立的新列表
b[0] = 999
print("a =", a, "（被 b 改了）")
print("c =", c, "（切片副本不受影响）")
`,
});

/* ================= §3 traversal stepper ================= */
(() => {
  const nums = [78, 92, 85, 64];
  const modes = {
    elem: {
      lines: ['scores = [78, 92, 85, 64]', 'for x in scores:', '    print("成绩：", x)'],
      desc: (i) => i < 0 ? '点“下一步”开始遍历。这种写法最简洁，直接拿到每个元素 x。' : `第 ${i + 1} 轮：<code>x = ${nums[i]}</code> → 打印 <code>成绩：${nums[i]}</code>`,
      varText: (i) => `x = ${nums[i]}`,
    },
    idx: {
      lines: ['scores = [78, 92, 85, 64]', 'for i in range(len(scores)):', '    print(f"第{i}个：{scores[i]}")'],
      desc: (i) => i < 0 ? '点“下一步”开始遍历。需要修改原列表元素（如 scores[i] += 5）时常用下标。' : `第 ${i + 1} 轮：<code>i = ${i}</code>，<code>scores[${i}] = ${nums[i]}</code>`,
      varText: (i) => `i = ${i}, scores[i] = ${nums[i]}`,
    },
    enum: {
      lines: ['scores = [78, 92, 85, 64]', 'for i, x in enumerate(scores):', '    print(f"#{i} -> {x}")'],
      desc: (i) => i < 0 ? '点“下一步”开始遍历。enumerate() 每次打包返回 (下标, 值) 二元组。' : `第 ${i + 1} 轮：解包得到 <code>i = ${i}</code>，<code>x = ${nums[i]}</code>`,
      varText: (i) => `i = ${i}, x = ${nums[i]}`,
    },
  };
  let mode = 'elem', step = -1;
  const svg = $('#trSvg');

  const draw = () => {
    const m = modes[mode];
    $('#trCode').innerHTML = m.lines.map((l, idx) => {
      const active = (step === -1 && idx === 0) || (step >= 0 && idx > 0);
      return `<span style="display:block;${active ? 'background:#3d4458' : 'opacity:.65'}">${pyHighlight(l).trim()}</span>`;
    }).join('');
    $('#trMsg').innerHTML = m.desc(step);

    svg.innerHTML = '';
    const bw = 76, gap = 16, x0 = 32;
    nums.forEach((v, i) => {
      const x = x0 + i * (bw + gap);
      const cur = i === step, done = i < step;
      el('text', { x: x + bw / 2, y: 26, 'text-anchor': 'middle', fill: 'var(--muted)', 'font-family': 'var(--mono)', 'font-size': 12 }, svg).textContent = `[${i}]`;
      el('rect', {
        x, y: 34, width: bw, height: 50, rx: 10,
        fill: cur ? 'var(--gold-soft)' : (done ? 'var(--true-soft)' : 'var(--accent-soft)'),
        stroke: cur ? 'var(--gold)' : (done ? 'var(--true)' : 'var(--accent)'),
        'stroke-width': cur ? 2.8 : 1.6,
      }, svg);
      el('text', { x: x + bw / 2, y: 66, 'text-anchor': 'middle', 'font-family': 'var(--mono)', 'font-size': 18, 'font-weight': 700 }, svg).textContent = v;
      if (cur) {
        el('text', { x: x + bw / 2, y: 104, 'text-anchor': 'middle', fill: 'var(--gold)', 'font-size': 16 }, svg).textContent = '▲';
        el('text', { x: x + bw / 2, y: 126, 'text-anchor': 'middle', fill: 'var(--ink)', 'font-family': 'var(--mono)', 'font-size': 13, 'font-weight': 700 }, svg).textContent = m.varText(i);
      }
    });
  };

  $$('[data-mode]').forEach(btn => btn.addEventListener('click', () => {
    $$('[data-mode]').forEach(b => b.classList.remove('sel'));
    btn.classList.add('sel');
    mode = btn.dataset.mode; step = -1; draw();
  }));
  $('#trNext').addEventListener('click', () => { step = step < nums.length - 1 ? step + 1 : 0; draw(); });
  $('#trReset').addEventListener('click', () => { step = -1; draw(); });
  draw();
})();

PyRunner($('#r3'), {
  title: 'traverse.py',
  code: `
scores = [78, 92, 85, 64, 91]
print("人数:", len(scores), "总分:", sum(scores), "最高:", max(scores), "最低:", min(scores))
print("均分:", round(sum(scores) / len(scores), 2))

for i, s in enumerate(scores, start=1):
    print(f"第 {i} 位同学：{s} 分")

# 列表生成式：挑出 >= 85 的优秀成绩
high = [s for s in scores if s >= 85]
print("优秀成绩：", high)
`,
});

/* ================= §4 list vs tuple lab ================= */
(() => {
  const ops = {
    read: {
      code: 'a[0]',
      list: { ok: true, res: '88', note: '正常读取第 0 个元素。' },
      tuple: { ok: true, res: '88', note: '同样支持下标读取。' },
      msg: '读取元素时，列表和元组完全一样。',
    },
    slice: {
      code: 'a[1:]',
      list: { ok: true, res: '[82, 91]', note: '返回新列表。' },
      tuple: { ok: true, res: '(82, 91)', note: '返回新元组。' },
      msg: '切片不修改原对象，所以两者都支持。',
    },
    unpack: {
      code: 'x, y, z = a',
      list: { ok: true, res: 'x=88, y=82, z=91', note: '按位置依次拆包赋值。' },
      tuple: { ok: true, res: 'x=88, y=82, z=91', note: '元组解包最常见，比如函数返回多个值。' },
      msg: '解包操作对列表和元组都适用。',
    },
    set: {
      code: 'a[0] = 99',
      list: { ok: true, res: '[99, 82, 91]', note: '✅ 列表是无常序列，允许原地修改。' },
      tuple: { ok: false, res: 'TypeError: tuple 不支持项赋值', note: '❌ 元组是有常序列，锁死了不能改！' },
      msg: '这就是<b>无常（可变）</b>与<b>有常（不可变）</b>的根本区别！',
    },
    append: {
      code: 'a.append(100)',
      list: { ok: true, res: '[88, 82, 91, 100]', note: '✅ 列表可以随时变长。' },
      tuple: { ok: false, res: "AttributeError: 'tuple' 无 append 方法", note: '❌ 元组连增删方法都没有，只能读。' },
      msg: '元组只有 <code>count()</code> 和 <code>index()</code> 两个只读方法。',
    },
    len: {
      code: 'len(a)',
      list: { ok: true, res: '3', note: '序列通用函数。' },
      tuple: { ok: true, res: '3', note: '序列通用函数。' },
      msg: '<code>len()</code>、<code>max()</code>、<code>min()</code>、<code>in</code> 等只读操作两者通用。',
    },
  };

  const render = (opKey) => {
    const o = ops[opKey];
    const card = (title, init, item) => `
      <div style="font-weight:700;margin-bottom:6px">${title} <code style="font-weight:400">${init}</code></div>
      <div style="font-family:var(--mono);font-size:14px;padding:6px 10px;border-radius:8px;background:${item.ok ? 'var(--true-soft)' : 'var(--false-soft)'};color:${item.ok ? '#1b5e20' : '#8a1c1c'}">
        ${esc(o.code)} → <b>${esc(item.res)}</b>
      </div>
      <div class="muted" style="font-size:13px;margin-top:6px">${item.note}</div>`;
    $('#cmpList').innerHTML = card('列表 list（无常）', 'a = [88, 82, 91]', o.list);
    $('#cmpTuple').innerHTML = card('元组 tuple（有常）', 'a = (88, 82, 91)', o.tuple);
    $('#cmpMsg').innerHTML = o.msg;
  };

  $$('#tupBtns button').forEach(btn => btn.addEventListener('click', () => {
    $$('#tupBtns button').forEach(b => b.classList.remove('sel'));
    btn.classList.add('sel');
    render(btn.dataset.op);
  }));
  render('set');
  $$('#tupBtns button')[3].classList.add('sel');
})();

PyRunner($('#r4'), {
  title: 'tuple_demo.py',
  code: `
point = (39.9, 116.4)
lat, lon = point              # 元组解包
print("纬度:", lat, "经度:", lon)

# 单元素元组必须加逗号
x = (5)
y = (5,)
print("type((5)) =", type(x), "；type((5,)) =", type(y))

# 列表与元组互转
t = tuple([1, 2, 3])
lst = list(t)
print(t, "↔", lst)

# 试试取消下面这行的注释，看看会报什么错：
# point[0] = 40.0
`,
});

/* ================= §5 CSV inspector ================= */
(() => {
  const lines = SCORES_CSV.trim().split('\n');
  const rawBox = $('#csvRaw'), parsedBox = $('#csvParsed'), msg = $('#csvMsg');

  const select = (idx) => {
    $$('.csv-line', rawBox).forEach((el, i) => {
      el.style.background = i === idx ? 'var(--gold-soft)' : 'transparent';
      el.style.fontWeight = i === idx ? '700' : '400';
    });
    const cols = lines[idx].split(',');
    const isHeader = idx === 0;
    const chips = cols.map((c, j) =>
      `<span style="display:inline-block;margin:4px;padding:4px 10px;border-radius:8px;font-family:var(--mono);font-size:13px;background:${isHeader ? 'var(--accent-soft)' : 'var(--true-soft)'};border:1px solid ${isHeader ? 'var(--accent)' : 'var(--true)'}">
        <span style="color:var(--muted);font-size:11px">[${j}]</span> '${esc(c)}'
      </span>`
    ).join('');
    parsedBox.innerHTML = `
      <div style="font-size:13px;color:var(--muted);margin-bottom:6px">${isHeader ? '第 0 行（表头，可用 next(reader) 跳过）' : `第 ${idx} 条学生记录（row 是长度为 ${cols.length} 的字符串列表）`}</div>
      <div style="font-family:var(--mono);font-size:13px;margin-bottom:8px">row = [${cols.map(c => `'${esc(c)}'`).join(', ')}]</div>
      <div>${chips}</div>`;
    msg.innerHTML = isHeader
      ? '这是<b>表头行</b>，记录各列名称。循环求总分前先用 <code>header = next(reader)</code> 把它读掉。'
      : `注意：<code>row[4]</code> 是字符串 <code>'${esc(cols[4])}'</code>（带引号！），做加法前必须写 <code>int(row[4])</code>。`;
  };

  lines.forEach((line, i) => {
    const d = hel('div', { class: 'csv-line', style: 'cursor:pointer;padding:2px 8px;border-radius:6px' },
      `<span style="color:var(--muted);margin-right:8px">${i}</span>${esc(line)}`, rawBox);
    d.addEventListener('click', () => select(i));
  });
  select(1);
})();

PyRunner($('#r5'), {
  title: 'read_csv.py',
  code: `
import csv

with open("scores.csv", encoding="utf-8", newline="") as f:
    reader = csv.reader(f)
    header = next(reader)       # 读走第一行表头
    print("表头：", header)
    for row in reader:
        name = row[0]
        math_score = int(row[2])    # 别忘了把字符串转成整数！
        print(f"{name}（{row[1]}）：数学 {math_score}")
`,
});

/* ================= exercises ================= */
Quiz.mcqList($('#e1Box'), [
  { q: '已知 <code>a = [10, 20, 30, 40, 50]</code>，<code>a[1:4]</code> 的结果是？', options: ['[10, 20, 30, 40]', '[20, 30, 40]', '[20, 30, 40, 50]', '[10, 20, 30]'], answer: 1, explain: '左闭右开：包含下标 1、2、3，不包含下标 4。' },
  { q: '执行 <code>x = [3, 1, 2]; y = x.sort(); print(y)</code> 会输出？', options: ['[1, 2, 3]', '[3, 1, 2]', 'None', '报错'], answer: 2, explain: 'list.sort() 原位排序，返回值是 None。' },
  { q: '<code>type((42))</code> 和 <code>type((42,))</code> 分别是？', options: ['都是 tuple', 'int 和 tuple', 'tuple 和 int', '都会报错'], answer: 1, explain: '单元素元组必须加尾逗号 (42,)，否则只是普通括号。' },
  { q: '<code>a = [1, 2]; b = a; b.append(3); print(a)</code> 输出？', options: ['[1, 2]', '[1, 2, 3]', '[3]', '报错'], answer: 1, explain: 'b = a 没有复制列表，两者贴在同一个无常列表对象上。' },
], 'L7E1');

Quiz.sort($('#e2Box'), {
  zones: [
    { id: 'list', label: '📦 适合用列表 list（会变动）', cls: 'c' },
    { id: 'tuple', label: '🔒 适合用元组 tuple（固定不变）', cls: 'a' },
  ],
  items: [
    { text: '购物车里不断增删的商品', zone: 'list' },
    { text: '一幅图的分辨率 (1920, 1080)', zone: 'tuple' },
    { text: '每天追加记录的每日步数', zone: 'list' },
    { text: '函数同时返回的 (均值, 标准差)', zone: 'tuple' },
    { text: '需要按分数高低排序的成绩单', zone: 'list' },
    { text: '某城市的固定经纬度坐标', zone: 'tuple' },
    { text: '表格的行列尺寸 df.shape', zone: 'tuple' },
    { text: '待办清单（做完一项删一项）', zone: 'list' },
  ],
  prog: 'L7E2',
});

PyRunner($('#e3Run'), {
  title: 'clean_scores.py',
  code: `
raw = [85, -1, 92, 0, 78, -5, 96, 61]
# 1. 筛选出大于 0 的成绩放进 valid
# 2. 将 valid 从高到低排序
# 3. 切片取出前 3 名存到 top3

print("有效成绩：", valid)
print("前三名：", top3)
`,
  solution: `
raw = [85, -1, 92, 0, 78, -5, 96, 61]
valid = [x for x in raw if x > 0]
valid.sort(reverse=True)
top3 = valid[:3]
print("有效成绩：", valid)
print("前三名：", top3)
`,
  pytest: `
assert 'valid' in globals(), '没有找到变量 valid'
assert 'top3' in globals(), '没有找到变量 top3'
assert valid == [96, 92, 85, 78, 61], f'valid 应为降序排列的有效成绩 [96, 92, 85, 78, 61]，你的是 {valid}'
assert top3 == [96, 92, 85], f'top3 应为 [96, 92, 85]，你的是 {top3}'
`,
  prog: 'L7E3',
});

Quiz.parsons($('#e4Box'), {
  lines: [
    'import csv',
    'total = 0',
    'with open("scores.csv", encoding="utf-8", newline="") as f:',
    '    reader = csv.reader(f)',
    '    next(reader)',
    '    for row in reader:',
    '        total += int(row[2])',
  ],
  explain: ' 先导入 csv、初始化累加器，再 with open 打开文件、创建 reader、跳过表头、逐行转整数累加。',
  prog: 'L7E4',
});

PyRunner($('#e5Run'), {
  title: 'csv_stats.py',
  code: `
import csv

# 读取 scores.csv（跳过表头），计算：
# n_rows     : 学生人数（数据行数）
# stat_total : 第 5 列（下标 4，统计成绩）的总和
# stat_avg   : 统计成绩的平均分

`,
  solution: `
import csv

n_rows = 0
stat_total = 0
with open("scores.csv", encoding="utf-8", newline="") as f:
    reader = csv.reader(f)
    header = next(reader)
    for row in reader:
        n_rows += 1
        stat_total += int(row[4])

stat_avg = stat_total / n_rows
print(f"共 {n_rows} 位学生，统计总分 = {stat_total}，平均分 = {stat_avg:.1f}")
`,
  pytest: `
assert 'n_rows' in globals(), '没有找到变量 n_rows'
assert 'stat_total' in globals(), '没有找到变量 stat_total'
assert 'stat_avg' in globals(), '没有找到变量 stat_avg'
assert n_rows == 8, f'数据行数应为 8（别把表头算进去！），你算出的是 {n_rows}'
assert stat_total == 672, f'统计列总分应为 672，你算出的是 {stat_total}'
assert abs(stat_avg - 84.0) < 1e-6, f'平均分应为 84.0，你算出的是 {stat_avg}'
`,
  prog: 'L7E5',
});
