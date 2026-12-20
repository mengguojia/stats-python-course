// Python Lesson 11 · pandas（二）：筛选、清洗与分组

/* ================= 数据：campus_dirty.csv（83 行，含缺失与重复） & survey_fri.csv（62 行） ================= */
const COLS = ['学号', '性别', '年级', '专业', '月消费', '学习时长', '成绩'];
function makeCampusDirty() {
  const R = RNG(20261212);
  const grades = ['大一', '大二', '大三', '大四'], majors = ['文科', '理科', '工科'];
  const rows = [];
  for (let i = 0; i < 80; i++) {
    const sex = R.next() < 0.5 ? '男' : '女';
    const g = R.int(0, 3), mj = R.int(0, 2);
    const spend = Math.round(R.normal(1500 + 120 * g + (sex === '女' ? 100 : 0), 350) / 10) * 10;
    const study = +Math.max(4, R.normal(18 + (mj === 2 ? 3 : 0) - g + (sex === '女' ? 2 : 0), 5)).toFixed(1);
    const score = Math.round(Math.min(99, Math.max(42, R.normal(58 + 1.1 * study, 7))));
    rows.push({ 学号: 'S' + String(i + 1).padStart(3, '0'), 性别: sex, 年级: grades[g], 专业: majors[mj], 月消费: spend, 学习时长: study, 成绩: score });
  }
  // 注入缺失值（确定位置，便于教学核对）
  [2, 11, 25, 48].forEach(i => (rows[i].月消费 = null));
  [5, 33, 61].forEach(i => (rows[i].学习时长 = null));
  [7, 42].forEach(i => (rows[i].成绩 = null));
  // 追加 3 条完全重复行
  rows.push({ ...rows[0] }, { ...rows[4] }, { ...rows[10] });
  return rows;
}
function makeSurveyFri() {
  const R = RNG(20261215);
  const grades = ['大一', '大二', '大三', '大四'], majors = ['文科', '理科', '工科'];
  const rows = [];
  for (let i = 0; i < 60; i++) {
    const sex = R.next() < 0.5 ? '男' : '女';
    const g = R.int(0, 3), mj = R.int(0, 2);
    const spend = Math.round(R.normal(1450 + 110 * g + (sex === '女' ? 90 : 0), 300) / 10) * 10;
    const study = +Math.max(6, R.normal(17 + (mj === 2 ? 2.5 : 0) - 0.8 * g + (sex === '女' ? 1.5 : 0), 4.5)).toFixed(1);
    const score = Math.round(Math.min(98, Math.max(48, R.normal(56 + 1.2 * study, 6.5))));
    rows.push({ 学号: 'F' + String(i + 1).padStart(3, '0'), 性别: sex, 年级: grades[g], 专业: majors[mj], 月消费: spend, 学习时长: study, 成绩: score });
  }
  [3, 17, 39, 51].forEach(i => (rows[i].月消费 = null));
  [8, 29].forEach(i => (rows[i].成绩 = null));
  rows.push({ ...rows[1] }, { ...rows[12] });
  return rows;
}
const toCSV = rows => COLS.join(',') + '\n' + rows.map(r => COLS.map(c => (r[c] === null || r[c] === undefined ? '' : r[c])).join(',')).join('\n') + '\n';
const DIRTY = makeCampusDirty();
const FRI = makeSurveyFri();
Py.addFile('campus_dirty.csv', toCSV(DIRTY));
Py.addFile('survey_fri.csv', toCSV(FRI));

/* ---------- lesson-local helpers ---------- */
const codeHTML = s => pyHighlight(s).replace(/\n$/, '');
const showCell = v => (v === null || v === undefined ? 'NaN' : String(v));
function dfHTML(rows, opt = {}) {
  const cols = opt.cols || COLS, idx = opt.idx || rows.map((_, i) => i);
  let h = `<table class="dt dfv"><thead><tr><th class="ix">${opt.idxName || ''}</th>`;
  cols.forEach(c => (h += `<th class="${opt.colCls ? opt.colCls(c) : ''}">${esc(c)}</th>`));
  if (opt.extraCol) h += `<th>${esc(opt.extraCol.head)}</th>`;
  h += '</tr></thead><tbody>';
  rows.forEach((r, i) => {
    h += `<tr class="${opt.rowCls ? opt.rowCls(i, r) : ''}"><th class="ix">${esc(idx[i])}</th>`;
    cols.forEach(c => {
      const v = r[c];
      const base = v === null || v === undefined ? 'nan' : '';
      const ex = opt.cellCls ? opt.cellCls(i, c, v, r) : '';
      h += `<td class="${base} ${ex}">${esc(showCell(v))}</td>`;
    });
    if (opt.extraCol) {
      const e = opt.extraCol.cell(i, r);
      h += `<td class="${e.cls || ''}">${esc(e.text)}</td>`;
    }
    h += '</tr>';
  });
  return h + '</tbody></table>';
}

/* ================= §1 条件筛选与布尔掩码 ================= */
(() => {
  const sample = DIRTY.filter(r => r.月消费 !== null && r.学习时长 !== null && r.成绩 !== null).slice(0, 8);
  const conds = [
    { label: '成绩 >= 80', code: 'df["成绩"] >= 80', fn: r => r.成绩 >= 80 },
    { label: '成绩 >= 85', code: 'df["成绩"] >= 85', fn: r => r.成绩 >= 85 },
    { label: '月消费 > 1600', code: 'df["月消费"] > 1600', fn: r => r.月消费 > 1600 },
    { label: '性别 == "女"', code: 'df["性别"] == "女"', fn: r => r.性别 === '女' },
    { label: '专业 == "工科"', code: 'df["专业"] == "工科"', fn: r => r.专业 === '工科' },
    { label: '年级 in ["大一","大二"]', code: 'df["年级"].isin(["大一", "大二"])', fn: r => r.年级 === '大一' || r.年级 === '大二' },
  ];
  const s1 = $('#fC1'), s2 = $('#fC2'), op = $('#fOp');
  conds.forEach((c, i) => { hel('option', { value: i }, esc(c.label), s1); hel('option', { value: i }, esc(c.label), s2); });
  s1.value = '0'; s2.value = '3';
  const upd = () => {
    const c1 = conds[+s1.value], c2 = conds[+s2.value], o = op.value;
    $('#fC2Wrap').style.display = o === 'none' ? 'none' : '';
    const mask = sample.map(r => (o === 'none' ? c1.fn(r) : o === '&' ? (c1.fn(r) && c2.fn(r)) : (c1.fn(r) || c2.fn(r))));
    const expr = o === 'none' ? `df[${c1.code}]` : `df[(${c1.code}) ${o} (${c2.code})]`;
    $('#fCode').innerHTML = codeHTML(expr);
    $('#fTable').innerHTML = dfHTML(sample, {
      cols: ['学号', '性别', '年级', '专业', '月消费', '成绩'],
      rowCls: i => (mask[i] ? 'keep' : 'drop'),
      extraCol: { head: '布尔掩码', cell: i => ({ text: mask[i] ? 'True' : 'False', cls: mask[i] ? 'mask-t' : 'mask-f' }) },
    });
    const cnt = mask.filter(Boolean).length;
    $('#fMsg').innerHTML = `这 8 行里，掩码为 <b style="color:var(--true)">True</b> 的有 <b>${cnt}</b> 行（绿色保留），<b style="color:var(--false)">False</b> 的 <b>${sample.length - cnt}</b> 行被筛掉。` +
      (o !== 'none' ? `<br><br>注意代码里两个条件各自套了 <code>(...)</code>，中间用 <code>${esc(o)}</code> 连接。` : '');
  };
  [s1, s2, op].forEach(e => e.addEventListener('change', upd));
  upd();
})();
PyRunner($('#r1'), {
  title: 'filter.py  ·  第 1 格（共享变量，按顺序运行）',
  group: 'L11',
  code: `
import pandas as pd

df = pd.read_csv("campus_dirty.csv")
print("原始表大小：", df.shape)

# 1. 单条件筛选：先看布尔掩码，再放进 df[...]
mask = df["成绩"] >= 85
print("前 5 行的布尔掩码：", list(mask.head()))
print("成绩 >= 85 的人数：", len(df[mask]))

# 2. 多条件筛选：用 &（且）、|（或），每个条件必须加小括号！
sub = df[(df["性别"] == "女") & (df["成绩"] >= 85)]
print("女生且成绩 >= 85 的人数：", len(sub))

# 3. 多个取值用 .isin()
lower = df[df["年级"].isin(["大一", "大二"])]
print("大一和大二总人数：", len(lower))
sub.head()
`,
});

/* ================= §2 sort_values ================= */
(() => {
  const sample = DIRTY.filter(r => r.月消费 !== null && r.学习时长 !== null && r.成绩 !== null).slice(0, 8).map((r, i) => ({ ...r, _ix: i }));
  const gradeOrd = { 大一: 1, 大二: 2, 大三: 3, 大四: 4 };
  const cmpVal = (a, b, col, asc) => {
    const va = col === '年级' ? gradeOrd[a[col]] : a[col];
    const vb = col === '年级' ? gradeOrd[b[col]] : b[col];
    return asc ? va - vb : vb - va;
  };
  const upd = () => {
    const c1 = $('#sCol1').value, a1 = $('#sAsc1').value === '1', c2 = $('#sCol2').value;
    const sorted = sample.slice().sort((a, b) => {
      const d1 = cmpVal(a, b, c1, a1);
      if (d1 !== 0 || !c2 || c2 === c1) return d1;
      return cmpVal(a, b, c2, false);
    });
    const code = c2 && c2 !== c1
      ? `df.sort_values(["${c1}", "${c2}"], ascending=[${a1 ? 'True' : 'False'}, False])`
      : `df.sort_values("${c1}", ascending=${a1 ? 'True' : 'False'})`;
    $('#sCode').innerHTML = codeHTML(code);
    $('#sTable').innerHTML = dfHTML(sorted, {
      idx: sorted.map(r => r._ix),
      cols: ['学号', '性别', '年级', '专业', '月消费', '学习时长', '成绩'],
      colCls: c => (c === c1 || c === c2 ? 'sel' : ''),
    });
  };
  ['#sCol1', '#sAsc1', '#sCol2'].forEach(s => $(s).addEventListener('change', upd));
  upd();
})();
PyRunner($('#r2'), {
  title: 'sort.py  ·  第 2 格',
  group: 'L11',
  code: `
# 按成绩从高到低排，看前 5 名（注意：不会原地修改 df）
top5 = df.sort_values("成绩", ascending=False).head(5)
print(top5[["学号", "性别", "专业", "成绩"]])

# 多列排序：先按专业升序，同专业内按成绩降序，并重排行号
multi = df.sort_values(["专业", "成绩"], ascending=[True, False]).reset_index(drop=True)
multi[["学号", "专业", "成绩"]].head(6)
`,
});

/* ================= §3 缺失值处理 ================= */
(() => {
  // 精选 8 行，包含月消费、学习时长、成绩各 1–2 个缺失
  const pickIdx = [0, 1, 2, 5, 7, 10, 11, 12];
  const base = pickIdx.map(i => ({ ...DIRTY[i], _ix: i }));
  const validVals = (rows, c) => rows.map(r => r[c]).filter(v => v !== null);
  const meanSpend = +St.mean(validVals(base, '月消费')).toFixed(1);
  const medSpend = +St.median(validVals(base, '月消费')).toFixed(1);
  const meanStudy = +St.mean(validVals(base, '学习时长')).toFixed(1);
  const medStudy = +St.median(validVals(base, '学习时长')).toFixed(1);
  const meanScore = +St.mean(validVals(base, '成绩')).toFixed(1);
  const medScore = +St.median(validVals(base, '成绩')).toFixed(1);

  const modes = {
    raw: {
      label: '原样（含 NaN）',
      code: 'df.isna().sum()',
      msg: '红色虚线框是 <code>NaN</code> 缺失值：这 8 行里，月消费缺 2 个、学习时长缺 1 个、成绩缺 1 个。',
      run: () => ({ rows: base, drop: () => false, filled: () => false }),
    },
    dropAll: {
      label: 'dropna() 整行删',
      code: 'df.dropna()',
      msg: '只要某一行里<b>任何一列</b>有空值，整行直接删掉。8 行一下只剩 4 行，损失了一半样本！',
      run: () => ({ rows: base, drop: r => r.月消费 === null || r.学习时长 === null || r.成绩 === null, filled: () => false }),
    },
    dropScore: {
      label: 'dropna(subset=["成绩"])',
      code: 'df.dropna(subset=["成绩"])',
      msg: '只删掉<b>成绩</b>缺失的那 1 行（S008），保留其余 7 行，其他列的空值留着下一步再补。实战中更常用！',
      run: () => ({ rows: base, drop: r => r.成绩 === null, filled: () => false }),
    },
    fillMean: {
      label: 'fillna(均值)',
      code: 'df.fillna(df.mean(numeric_only=True))',
      msg: `绿色格子是用各列<b>均值</b>填补的（月消费 ${meanSpend}、学习时长 ${meanStudy}、成绩 ${meanScore}），8 行全部保留，且列均值保持不变。`,
      run: () => ({
        rows: base.map(r => ({
          ...r,
          月消费: r.月消费 === null ? meanSpend : r.月消费,
          学习时长: r.学习时长 === null ? meanStudy : r.学习时长,
          成绩: r.成绩 === null ? meanScore : r.成绩,
        })),
        drop: () => false,
        filled: (i, c) => base[i][c] === null,
      }),
    },
    fillMed: {
      label: 'fillna(中位数)',
      code: 'df.fillna(df.median(numeric_only=True))',
      msg: `绿色格子是用各列<b>中位数</b>填补的（月消费 ${medSpend}、学习时长 ${medStudy}、成绩 ${medScore}）。当消费/收入这类数据有极端大值时，中位数比均值更稳健。`,
      run: () => ({
        rows: base.map(r => ({
          ...r,
          月消费: r.月消费 === null ? medSpend : r.月消费,
          学习时长: r.学习时长 === null ? medStudy : r.学习时长,
          成绩: r.成绩 === null ? medScore : r.成绩,
        })),
        drop: () => false,
        filled: (i, c) => base[i][c] === null,
      }),
    },
  };
  const render = key => {
    const m = modes[key], res = m.run();
    $('#naCode').innerHTML = codeHTML(m.code);
    $('#naTable').innerHTML = dfHTML(res.rows, {
      idx: res.rows.map(r => r._ix),
      cols: ['学号', '专业', '月消费', '学习时长', '成绩'],
      rowCls: (_, r) => (res.drop(r) ? 'drop' : ''),
      cellCls: (i, c) => (res.filled(i, c) ? 'filled' : ''),
    });
    const kept = res.rows.filter(r => !res.drop(r));
    const sm = c => {
      const a = validVals(kept, c);
      return a.length ? fmt(St.mean(a), 1) : '—';
    };
    $('#naStats').innerHTML = table(null, {
      head: ['指标', '当前结果'],
      rows: [
        ['保留行数', `${kept.length} / ${base.length}`],
        ['月消费均值', sm('月消费')],
        ['成绩均值', sm('成绩')],
      ],
    });
    $('#naMsg').innerHTML = m.msg;
    $$('#naBtns button').forEach(b => b.classList.toggle('sel', b.dataset.k === key));
  };
  Object.entries(modes).forEach(([k, v]) => hel('button', { class: 'btn small', 'data-k': k, onclick: () => render(k) }, v.label, $('#naBtns')));
  render('raw');
})();
PyRunner($('#r3'), {
  title: 'missing.py  ·  第 3 格',
  group: 'L11',
  code: `
# 1. 先查每列有几个缺失值
print("各列缺失个数：")
print(df.isna().sum())

# 2. 对比两种策略：直接全部删 vs 针对性清洗
print("\\ndropna() 整行删除后还剩：", len(df.dropna()), "行")

# 3. 推荐做法：删掉成绩缺失的行，用中位数填补月消费和学习时长
df_clean = df.dropna(subset=["成绩"]).copy()
df_clean["月消费"] = df_clean["月消费"].fillna(df_clean["月消费"].median())
df_clean["学习时长"] = df_clean["学习时长"].fillna(df_clean["学习时长"].median())
print("清洗后行数：", len(df_clean))
print("清洗后各列缺失个数：", df_clean.isna().sum().to_dict())
`,
});

/* ================= §4 去重 ================= */
(() => {
  const sample = [
    { 学号: 'S001', 性别: '男', 专业: '工科', 月消费: 1620, 成绩: 82 },
    { 学号: 'S002', 性别: '女', 专业: '文科', 月消费: 1480, 成绩: 76 },
    { 学号: 'S001', 性别: '男', 专业: '工科', 月消费: 1620, 成绩: 82 }, // 完全重复
    { 学号: 'S003', 性别: '女', 专业: '理科', 月消费: 1550, 成绩: 89 },
    { 学号: 'S002', 性别: '女', 专业: '文科', 月消费: 1480, 成绩: 81 }, // 同号但改了成绩
    { 学号: 'S004', 性别: '男', 专业: '工科', 月消费: 1790, 成绩: 74 },
  ];
  const upd = () => {
    const sub = $('#dupSub').value, keep = $('#dupKeep').value;
    const keyOf = r => (sub === 'id' ? r.学号 : COLS.filter(c => c in r).map(c => r[c]).join('|'));
    const dup = new Array(sample.length).fill(false);
    const seen = new Set();
    const order = keep === 'first' ? [0, 1, 2, 3, 4, 5] : [5, 4, 3, 2, 1, 0];
    order.forEach(i => {
      const k = keyOf(sample[i]);
      if (seen.has(k)) dup[i] = true;
      else seen.add(k);
    });
    const args = [];
    if (sub === 'id') args.push('subset=["学号"]');
    if (keep === 'last') args.push('keep="last"');
    $('#dupCode').innerHTML = codeHTML(`df.drop_duplicates(${args.join(', ')})`);
    $('#dupTable').innerHTML = dfHTML(sample, {
      cols: ['学号', '性别', '专业', '月消费', '成绩'],
      rowCls: i => (dup[i] ? 'drop' : 'keep'),
      extraCol: { head: 'duplicated()', cell: i => ({ text: dup[i] ? 'True（删）' : 'False（留）', cls: dup[i] ? 'mask-f' : 'mask-t' }) },
    });
    const dCnt = dup.filter(Boolean).length;
    $('#dupMsg').innerHTML = sub === 'all'
      ? `按<b>整行完全相同</b>查重：只删掉 <b>${dCnt}</b> 行（第 2 行和第 0 行一模一样）。第 4 行虽然学号也是 S002，但成绩不同（81 vs 76），所以不会被删。`
      : `按 <b>subset=["学号"]</b> 查重：S001 和 S002 各重复 1 次，共删掉 <b>${dCnt}</b> 行。当前 <code>keep="${keep}"</code>，所以保留了每个人<b>${keep === 'first' ? '第一次' : '最后一次'}</b>提交的记录。`;
  };
  $('#dupSub').addEventListener('change', upd);
  $('#dupKeep').addEventListener('change', upd);
  upd();
})();
PyRunner($('#r4'), {
  title: 'duplicates.py  ·  第 4 格',
  group: 'L11',
  code: `
# 查一查 df_clean 里有几条完全重复的行
print("重复行数：", df_clean.duplicated().sum())

# 看看重复的到底是谁（keep=False 把重复的双方都显示出来）
print(df_clean[df_clean.duplicated(keep=False)][["学号", "性别", "专业", "成绩"]])

# 正式去重（记得重新赋值！）
df_clean = df_clean.drop_duplicates().reset_index(drop=True)
print("去重后剩余行数：", len(df_clean))
`,
});

/* ================= §5 get_dummies ================= */
(() => {
  const sample = DIRTY.filter(r => r.月消费 !== null && r.成绩 !== null).slice(0, 6);
  const upd = () => {
    const col = $('#dumCol').value, drop = $('#dumDrop').checked, asInt = $('#dumInt').checked;
    const cats = col === '专业' ? ['工科', '文科', '理科'] : ['女', '男']; // pandas 按字母/拼音排序后的类别
    const kept = drop ? cats.slice(1) : cats;
    const rows = sample.map(r => {
      const o = { 学号: r.学号, 成绩: r.成绩 };
      kept.forEach(k => {
        const hit = r[col] === k;
        o[`${col}_${k}`] = asInt ? (hit ? 1 : 0) : (hit ? 'True' : 'False');
      });
      return o;
    });
    const dCols = ['学号', '成绩', ...kept.map(k => `${col}_${k}`)];
    const args = [`columns=["${col}"]`];
    if (drop) args.push('drop_first=True');
    if (asInt) args.push('dtype=int');
    $('#dumCode').innerHTML = codeHTML(`pd.get_dummies(df, ${args.join(', ')})`);
    $('#dumTable').innerHTML = dfHTML(rows, {
      cols: dCols,
      cellCls: (_, c, v) => (c.startsWith(col + '_') ? (v === 1 || v === 'True' ? 'dum1' : 'dum0') : ''),
    });
    const msg = $('#dumMsg');
    if (drop) {
      msg.className = 'msg ok';
      msg.innerHTML = `✓ <b>${cats.length} 个类别 → 生成 ${kept.length} 列哑变量</b>（基准组是 <b>${cats[0]}</b>：当所有哑变量都为 0 时，就代表“${cats[0]}”）。可以直接放进回归模型！`;
    } else {
      msg.className = 'msg warn';
      msg.innerHTML = `⚠ <b>哑变量陷阱：</b>${cats.length} 列全保留时，每一行的 ${kept.map(k => `${col}_${k}`).join(' + ')} <b>恒等于 1</b>（完全多重共线性）。做回归前请勾选 <code>drop_first=True</code>！`;
    }
  };
  ['#dumCol', '#dumDrop', '#dumInt'].forEach(s => $(s).addEventListener('change', upd));
  upd();
})();
PyRunner($('#r5'), {
  title: 'dummies.py  ·  第 5 格',
  group: 'L11',
  code: `
# 把“专业”和“性别”转成 0/1 哑变量（去掉基准类，避免完全共线性）
df_dum = pd.get_dummies(df_clean[["学号", "性别", "专业", "学习时长", "成绩"]],
                        columns=["性别", "专业"], drop_first=True, dtype=int)
print("新列名：", list(df_dum.columns))
df_dum.head(6)
`,
});

/* ================= §6 groupby 拆分-应用-合并动画 ================= */
(() => {
  const sample = [
    { 学号: 'S001', 性别: '男', 专业: '工科', 月消费: 1620, 成绩: 82 },
    { 学号: 'S002', 性别: '女', 专业: '文科', 月消费: 1480, 成绩: 76 },
    { 学号: 'S003', 性别: '女', 专业: '理科', 月消费: 1550, 成绩: 88 },
    { 学号: 'S004', 性别: '男', 专业: '工科', 月消费: 1780, 成绩: 90 },
    { 学号: 'S005', 性别: '女', 专业: '文科', 月消费: 1390, 成绩: 84 },
    { 学号: 'S006', 性别: '男', 专业: '理科', 月消费: 1660, 成绩: 78 },
    { 学号: 'S007', 性别: '女', 专业: '工科', 月消费: 1700, 成绩: 86 },
    { 学号: 'S008', 性别: '男', 专业: '文科', 月消费: 1510, 成绩: 72 },
    { 学号: 'S009', 性别: '女', 专业: '理科', 月消费: 1600, 成绩: 92 },
  ];
  const colorMap = { 工科: '#3b5bdb', 文科: '#2f9e44', 理科: '#f08c00', 女: '#ae3ec9', 男: '#0c8599' };
  const aggFns = {
    mean: { name: '均值', fn: a => +St.mean(a).toFixed(1) },
    median: { name: '中位数', fn: a => +St.median(a).toFixed(1) },
    max: { name: '最大值', fn: a => Math.max(...a) },
    count: { name: '个数', fn: a => a.length },
  };
  let step = 0; // 0: 原表, 1: 拆分, 2: 应用, 3: 合并
  const draw = () => {
    const key = $('#gbKey').value, val = $('#gbVal').value, fnKey = $('#gbFn').value;
    const agg = aggFns[fnKey];
    $('#gbCode').innerHTML = codeHTML(`df.groupby("${key}")["${val}"].${fnKey}()`);
    const groups = [...new Set(sample.map(r => r[key]))].sort();
    const st = $('#gbStage'), msg = $('#gbMsg');
    if (step === 0) {
      st.innerHTML = dfHTML(sample, {
        cols: ['学号', key, val],
        cellCls: (_, c) => (c === key ? 'sel' : ''),
      });
      msg.innerHTML = `<b>第 0 步（原表）：</b>一共有 9 名学生，准备按 <b>${key}</b> 分组，对 <b>${val}</b> 求<b>${agg.name}</b>。点“下一步 ▶”开始拆分。`;
    } else if (step === 1 || step === 2) {
      let h = '<div class="gb-grid">';
      groups.forEach(g => {
        const sub = sample.filter(r => r[key] === g);
        const col = colorMap[g] || 'var(--accent)';
        const res = agg.fn(sub.map(r => r[val]));
        h += `<div class="gb-card fadein" style="border-color:${col}"><h4><span class="gb-badge" style="background:${col}1a;color:${col}">${key} = ${g}</span><span class="muted">${sub.length} 人</span></h4>`;
        h += dfHTML(sub, { cols: ['学号', val], idx: sub.map(r => r.学号).map((_, i) => i + 1) });
        if (step === 2) {
          h += `<div class="msg ok fadein" style="margin-top:8px;padding:6px 10px"><b>${fnKey}()</b> → <b style="font-family:var(--mono)">${res}</b></div>`;
        }
        h += '</div>';
      });
      h += '</div>';
      st.innerHTML = h;
      msg.innerHTML = step === 1
        ? `<b>第 1 步（拆分 Split）：</b>按 <code>${key}</code> 的不同取值，把大表拆成 <b>${groups.length} 个互不重叠的小表</b>。`
        : `<b>第 2 步（应用 Apply）：</b>在每个小表里各自独立算一次 <code>${val}.${fnKey}()</code>，每组浓缩成 <b>1 个数字</b>。`;
    } else {
      const rows = groups.map(g => {
        const sub = sample.filter(r => r[key] === g);
        return { [key]: g, [val]: agg.fn(sub.map(r => r[val])) };
      });
      st.innerHTML = `<div class="fadein" style="max-width:320px;margin:0 auto">` +
        dfHTML(rows, { idx: rows.map(r => r[key]), idxName: key, cols: [val] }) + `</div>`;
      msg.innerHTML = `<b>第 3 步（合并 Combine）：</b>把各组结果拼成一张新表（Series），行索引就是分组名 <code>${key}</code>！`;
    }
    $('#gbNext').textContent = step < 3 ? '下一步 ▶' : '已到最后一步';
    $('#gbNext').disabled = step >= 3;
  };
  $('#gbNext').addEventListener('click', () => { if (step < 3) { step++; draw(); } });
  $('#gbReset').addEventListener('click', () => { step = 0; draw(); });
  ['#gbKey', '#gbVal', '#gbFn'].forEach(s => $(s).addEventListener('change', () => { step = 0; draw(); }));
  draw();
})();
PyRunner($('#r6'), {
  title: 'groupby.py  ·  第 6 格',
  group: 'L11',
  code: `
# 1. 按专业算平均成绩
print("各专业平均成绩：")
print(df_clean.groupby("专业")["成绩"].mean().round(2))

# 2. 一次算多个统计量：人数、均值、标准差
print("\\n各专业成绩汇总（对标 SPSS Compare Means）：")
print(df_clean.groupby("专业")["成绩"].agg(["count", "mean", "std"]).round(2))

# 3. 两列交叉分组：性别 × 专业
df_clean.groupby(["性别", "专业"])[["月消费", "成绩"]].mean().round(1)
`,
});

/* ================= exercises ================= */
Quiz.mcqList($('#e1Box'), [
  { q: '想筛选“性别是女且成绩大于等于 80”，下面哪句写法是<b>正确</b>的？', options: ['<code>df[df["性别"]=="女" and df["成绩"]>=80]</code>', '<code>df[df["性别"]=="女" &amp; df["成绩"]>=80]</code>', '<code>df[(df["性别"]=="女") &amp; (df["成绩"]>=80)]</code>', '<code>df.filter("女", 80)</code>'], answer: 2, explain: 'pandas 多条件必须用 & / |，且每个条件必须套小括号。' },
  { q: '执行了 <code>df.sort_values("成绩", ascending=False)</code> 后再打印 <code>df.head()</code>，发现顺序没变，原因是？', options: ['<code>ascending=False</code> 写反了', '<code>sort_values</code> 返回新表，没有把结果重新赋值给 <code>df</code>', '成绩列有小数不能排序', '必须先 <code>groupby</code> 才能排序'], answer: 1, explain: 'pandas 大多数清洗/排序方法默认不修改原表，要写 df = df.sort_values(...)。' },
  { q: '回归建模前调用 <code>pd.get_dummies(df, columns=["专业"], drop_first=True)</code>，加 <code>drop_first=True</code> 是为了避免什么？', options: ['缺失值变多', '完全多重共线性（哑变量陷阱）', '列名出现中文', '行索引错乱'], answer: 1, explain: 'k 个类别保留 k-1 列哑变量，扔掉的那一类作为基准组。' },
  { q: '<code>df.isna().sum()</code> 返回的是什么？', options: ['整张表缺失值的总个数（1 个数）', '每一列分别有多少个缺失值（Series）', '删除缺失值后的新表', '每列缺失值的均值'], answer: 1, explain: 'df.isna() 得到 True/False 表，.sum() 按列把 True 当 1 加总，得到每列缺失个数。' },
], 'L11E1');

Quiz.sort($('#e2Box'), {
  zones: [
    { id: 'fs', label: '筛选与排序', cls: 'a' },
    { id: 'cl', label: '清洗（缺失 / 去重）', cls: 'b' },
    { id: 'en', label: '哑变量编码', cls: 'c' },
    { id: 'gb', label: '分组汇总', cls: 'd' },
  ],
  items: [
    { text: '<code>df[df["成绩"] &gt;= 80]</code>', zone: 'fs' },
    { text: '<code>df.sort_values("成绩")</code>', zone: 'fs' },
    { text: '<code>df["年级"].isin(["大一"])</code>', zone: 'fs' },
    { text: '<code>df.isna().sum()</code>', zone: 'cl' },
    { text: '<code>df.fillna(median)</code>', zone: 'cl' },
    { text: '<code>df.dropna(subset=["成绩"])</code>', zone: 'cl' },
    { text: '<code>df.drop_duplicates()</code>', zone: 'cl' },
    { text: '<code>pd.get_dummies(..., drop_first=True)</code>', zone: 'en' },
    { text: '<code>df.groupby("专业")["成绩"].mean()</code>', zone: 'gb' },
    { text: '<code>.agg(["count", "mean", "std"])</code>', zone: 'gb' },
  ],
  prog: 'L11E2',
});

PyRunner($('#e3Run'), {
  title: 'ex3_filter_sort.py',
  code: `
import pandas as pd

df = pd.read_csv("campus_dirty.csv").drop_duplicates()
# 筛选出 性别 == "女" 且 成绩 >= 85，按成绩降序排列，存到 top_f
top_f = ...

print(top_f[["学号", "性别", "专业", "成绩"]].head())
`,
  solution: `
import pandas as pd

df = pd.read_csv("campus_dirty.csv").drop_duplicates()
top_f = df[(df["性别"] == "女") & (df["成绩"] >= 85)].sort_values("成绩", ascending=False)
print(top_f[["学号", "性别", "专业", "成绩"]].head())
`,
  pytest: `
import pandas as pd
assert isinstance(top_f, pd.DataFrame), "top_f 应该是一个 DataFrame"
_ref = pd.read_csv("campus_dirty.csv").drop_duplicates()
_exp = _ref[(_ref["性别"] == "女") & (_ref["成绩"] >= 85)].sort_values("成绩", ascending=False)
assert len(top_f) == len(_exp), f"筛选后的行数不对：你得到 {len(top_f)} 行，应为 {len(_exp)} 行"
assert list(top_f["成绩"]) == list(_exp["成绩"]), "成绩没有按从高到低排序（检查 ascending=False）"
assert (top_f["性别"] == "女").all(), "top_f 里混入了非女性样本"
`,
  prog: 'L11E3',
});

PyRunner($('#e4Run'), {
  title: 'ex4_clean_dummies.py',
  code: `
import pandas as pd

df = pd.read_csv("campus_dirty.csv").drop_duplicates().copy()
# 1. 用月消费的中位数填补月消费缺失值

# 2. 对“专业”列做哑变量（drop_first=True, dtype=int），结果存为 df_dum
df_dum = ...

print("月消费剩余缺失：", df_dum["月消费"].isna().sum())
print("列名：", list(df_dum.columns))
`,
  solution: `
import pandas as pd

df = pd.read_csv("campus_dirty.csv").drop_duplicates().copy()
df["月消费"] = df["月消费"].fillna(df["月消费"].median())
df_dum = pd.get_dummies(df, columns=["专业"], drop_first=True, dtype=int)
print("月消费剩余缺失：", df_dum["月消费"].isna().sum())
print("列名：", list(df_dum.columns))
`,
  pytest: `
import pandas as pd
assert isinstance(df_dum, pd.DataFrame), "df_dum 应该是一个 DataFrame"
assert df_dum["月消费"].isna().sum() == 0, "月消费列里还有缺失值，请用 fillna 填补"
_ref = pd.read_csv("campus_dirty.csv").drop_duplicates()
_med = _ref["月消费"].median()
assert abs(df_dum.loc[2, "月消费"] - _med) < 1e-6, f"填补的值不是中位数 {_med}"
assert "专业" not in df_dum.columns, "请对 专业 列调用 pd.get_dummies"
_dcols = [c for c in df_dum.columns if c.startswith("专业_")]
assert len(_dcols) == 2, f"drop_first=True 后 3 个专业应生成 2 列哑变量，你生成了 {len(_dcols)} 列"
assert set(df_dum[_dcols[0]].unique()).issubset({0, 1}) and str(df_dum[_dcols[0]].dtype).startswith("int"), "请加 dtype=int 让哑变量为 0/1 整数"
`,
  prog: 'L11E4',
});

PyRunner($('#e5Run'), {
  title: 'ex5_friday_pipeline.py',
  code: `
import pandas as pd

# 1. 读入 survey_fri.csv 并去重
df = pd.read_csv("survey_fri.csv").drop_duplicates()

# 2. 删掉 成绩 缺失的行，并用中位数填补 月消费 缺失值 -> df_clean
df_clean = ...

# 3. 筛选 学习时长 >= 15 -> df_sub
df_sub = ...

# 4. 按 专业 分组，求 成绩 和 月消费 两列的均值 -> summary
summary = ...

print(summary.round(2))
`,
  solution: `
import pandas as pd

df = pd.read_csv("survey_fri.csv").drop_duplicates()
df_clean = df.dropna(subset=["成绩"]).copy()
df_clean["月消费"] = df_clean["月消费"].fillna(df_clean["月消费"].median())
df_sub = df_clean[df_clean["学习时长"] >= 15]
summary = df_sub.groupby("专业")[["成绩", "月消费"]].mean()
print(summary.round(2))
`,
  pytest: `
import pandas as pd
_raw = pd.read_csv("survey_fri.csv").drop_duplicates()
_clean = _raw.dropna(subset=["成绩"]).copy()
_clean["月消费"] = _clean["月消费"].fillna(_clean["月消费"].median())
_sub = _clean[_clean["学习时长"] >= 15]
_sum = _sub.groupby("专业")[["成绩", "月消费"]].mean()

assert isinstance(df_clean, pd.DataFrame), "df_clean 应为 DataFrame"
assert len(df_clean) == len(_clean), f"df_clean 行数不对：你得到 {len(df_clean)}，应为 {len(_clean)}（检查 drop_duplicates 与 dropna(subset=['成绩'])）"
assert df_clean["月消费"].isna().sum() == 0, "df_clean 的月消费列还有缺失值"
assert isinstance(df_sub, pd.DataFrame) and len(df_sub) == len(_sub), f"df_sub 行数不对：你得到 {len(df_sub)}，应为 {len(_sub)}"
assert isinstance(summary, pd.DataFrame), "summary 应为包含两列均值的 DataFrame"
assert set(summary.columns) == {"成绩", "月消费"}, f"summary 应包含 成绩 和 月消费 两列，当前是 {list(summary.columns)}"
for m in _sum.index:
    for c in ["成绩", "月消费"]:
        assert abs(summary.loc[m, c] - _sum.loc[m, c]) < 1e-4, f"{m} 的 {c} 均值不对"
`,
  prog: 'L11E5',
});
