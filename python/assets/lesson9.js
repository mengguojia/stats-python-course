// Python Lesson 9 · 面向对象：只求看懂

const STUDENTS_CSV = `姓名,班级,数学,英语,统计
林晓,1班,88,82,91
陈浩,1班,75,79,84
周敏,2班,93,90,95
赵宇,2班,68,74,72
吴琳,1班,84,88,86
郑凯,2班,79,81,80
孙悦,1班,91,94,89
马涛,2班,72,69,75`;
Py.addFile('students.csv', STUDENTS_CSV);

/* ================= §1 blueprint -> objects animation ================= */
(() => {
  const PRESETS = [
    { name: '林晓', major: '统计', score: 91 },
    { name: '陈浩', major: '金融', score: 58 },
    { name: '周敏', major: '经济', score: 95 },
  ];
  let objs = [PRESETS[0]];
  const svg = $('#bpSvg'), msg = $('#bpMsg');

  const draw = (text, cls = 'info') => {
    svg.innerHTML = '';
    const defs = el('defs', {}, svg);
    const mk = el('marker', { id: 'bpArr', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto' }, defs);
    el('path', { d: 'M0,0 L10,5 L0,10 z', fill: 'var(--accent)' }, mk);

    // Left: Blueprint card
    el('rect', { x: 14, y: 18, width: 200, height: 208, rx: 14, fill: 'var(--accent-soft)', stroke: 'var(--accent)', 'stroke-width': 2.2, 'stroke-dasharray': '6 4' }, svg);
    el('text', { x: 114, y: 42, 'text-anchor': 'middle', 'font-family': 'var(--mono)', 'font-size': 15, 'font-weight': 700, fill: '#23336e' }, svg).textContent = '📐 class Student';
    el('text', { x: 114, y: 60, 'text-anchor': 'middle', 'font-size': 12, fill: 'var(--muted)' }, svg).textContent = '（图纸 / 类）';
    el('line', { x1: 28, y1: 70, x2: 200, y2: 70, stroke: '#c5d0fa' }, svg);
    el('text', { x: 30, y: 92, 'font-size': 12, 'font-weight': 700, fill: 'var(--accent)' }, svg).textContent = '属性（特征槽位）：';
    ['• self.name', '• self.major', '• self.score'].forEach((t, i) => {
      el('text', { x: 38, y: 112 + i * 18, 'font-family': 'var(--mono)', 'font-size': 12, fill: 'var(--ink)' }, svg).textContent = t;
    });
    el('text', { x: 30, y: 174, 'font-size': 12, 'font-weight': 700, fill: 'var(--true)' }, svg).textContent = '方法（自带动作）：';
    ['• greet()', '• is_pass()'].forEach((t, i) => {
      el('text', { x: 38, y: 194 + i * 18, 'font-family': 'var(--mono)', 'font-size': 12, fill: 'var(--ink)' }, svg).textContent = t;
    });

    // Right: Object instances
    if (!objs.length) {
      el('text', { x: 480, y: 126, 'text-anchor': 'middle', fill: 'var(--muted)', 'font-size': 15 }, svg).textContent = '还没有造出对象，点上方按钮试试！';
    } else {
      objs.forEach((o, i) => {
        const y = 16 + i * 74;
        const g = el('g', { class: 'pop' }, svg);
        // Arrow from blueprint to object
        el('path', {
          d: `M216,122 C255,122 260,${y + 32} 296,${y + 32}`,
          fill: 'none', stroke: 'var(--accent)', 'stroke-width': 1.8, 'marker-end': 'url(#bpArr)',
        }, svg);

        el('rect', { x: 300, y, width: 424, height: 64, rx: 12, fill: 'var(--gold-soft)', stroke: 'var(--gold)', 'stroke-width': 2 }, g);
        el('text', { x: 316, y: y + 24, 'font-family': 'var(--mono)', 'font-size': 14, 'font-weight': 700, fill: '#6b4500' }, g).textContent = `s${i + 1} (Student 对象)`;
        el('text', { x: 316, y: y + 46, 'font-family': 'var(--mono)', 'font-size': 13, fill: 'var(--ink)' }, g).textContent =
          `name="${o.name}"  major="${o.major}"  score=${o.score}`;

        // Interactive action pills inside SVG
        const mkPill = (px, label, onClick) => {
          const pg = el('g', { style: 'cursor:pointer' }, g);
          el('rect', { x: px, y: y + 18, width: 76, height: 28, rx: 8, fill: '#fff', stroke: 'var(--true)', 'stroke-width': 1.5 }, pg);
          el('text', { x: px + 38, y: y + 36, 'text-anchor': 'middle', 'font-family': 'var(--mono)', 'font-size': 12, 'font-weight': 700, fill: 'var(--true)' }, pg).textContent = label;
          pg.addEventListener('click', onClick);
        };
        mkPill(554, 'greet()', () => {
          msg.className = 'msg ok';
          msg.innerHTML = `调用 <code>s${i + 1}.greet()</code> → 输出：<b>“你好，我是${esc(o.major)}专业的${esc(o.name)}！”</b>（只用到 <code>s${i + 1}</code> 自己的属性）`;
        });
        mkPill(638, 'is_pass()', () => {
          const pass = o.score >= 60;
          msg.className = pass ? 'msg ok' : 'msg warn';
          msg.innerHTML = `调用 <code>s${i + 1}.is_pass()</code> → 返回 <b>${pass ? 'True（及格）' : 'False（未及格）'}</b>（因为 <code>s${i + 1}.score = ${o.score}</code>）`;
        });
      });
    }
    if (text) { msg.className = 'msg ' + cls; msg.innerHTML = text; }
  };

  $('#btnMake').addEventListener('click', () => {
    const name = $('#stName').value.trim(), major = $('#stMajor').value.trim(), score = Number($('#stScore').value.trim());
    if (!name || !major || Number.isNaN(score)) return draw('请填好姓名、专业和数字成绩。', 'bad');
    if (objs.length >= 3) return draw('画布最多同时展示 3 个对象，点“清空”后再造新的吧。', 'warn');
    objs.push({ name, major, score });
    draw(`执行 <code>s${objs.length} = Student("${esc(name)}", "${esc(major)}", ${score})</code>：按图纸造出了独立对象 <b>s${objs.length}</b>！点右边绿色按钮让它做动作。`, 'ok');
  });

  $('#btnMake3').addEventListener('click', () => {
    objs = PRESETS.slice();
    draw('一口气用同一份 <code>Student</code> 图纸造出了 3 位彼此独立的同学对象！试着分别点它们的 <code>greet()</code> 和 <code>is_pass()</code>。', 'ok');
  });

  $('#btnClearObj').addEventListener('click', () => {
    objs = [];
    draw('已清空所有对象，但图纸 <code>class Student</code> 还在，随时可以重新造！');
  });

  draw('已为你造好第 1 个对象 <code>s1</code>。再改个名字点“按图纸造一个对象 ▶”，或直接点 <code>s1</code> 右侧的绿色方法按钮！');
})();

PyRunner($('#r1'), {
  title: 'student_class.py',
  code: `
# 下面这 10 行是“图纸”（你只需看懂，不需要自己写）
class Student:
    def __init__(self, name, major, score):
        self.name = name      # 属性：姓名
        self.major = major    # 属性：专业
        self.score = score    # 属性：成绩

    def greet(self):          # 方法：打招呼
        return f"你好，我是{self.major}专业的{self.name}！"

    def is_pass(self):        # 方法：是否及格
        return self.score >= 60

# 按图纸造出两个彼此独立的对象
s1 = Student("林晓", "统计", 91)
s2 = Student("陈浩", "金融", 58)

print("属性（无括号）：", s1.name, s1.score)
print("方法（有括号）：", s1.greet(), "| 及格吗？", s1.is_pass())
print("另一个对象：", s2.greet(), "| 及格吗？", s2.is_pass())
`,
});

/* ================= §2 attribute vs method anatomizer ================= */
(() => {
  const ITEMS = [
    { expr: 'df.shape', obj: 'df（DataFrame 数据表）', name: 'shape', kind: 'attr', ret: '(8, 5)（行数, 列数）', why: '表的大小是它自带的静态特征，不带括号。' },
    { expr: 'df.head(3)', obj: 'df（DataFrame 数据表）', name: 'head(3)', kind: 'method', ret: '前 3 行数据表', why: '让数据表“截取前 3 行给我看”，是一个动作，必须带括号和参数。' },
    { expr: 'df.columns', obj: 'df（DataFrame 数据表）', name: 'columns', kind: 'attr', ret: "['姓名', '班级', ...]", why: '列名列表是数据表的固有特征，不带括号。' },
    { expr: 'df.describe()', obj: 'df（DataFrame 数据表）', name: 'describe()', kind: 'method', ret: '均值/标准差/分位数汇总表', why: '需要现场计算一堆统计量，是一个动作，带括号。' },
    { expr: 's1.score', obj: 's1（Student 学生对象）', name: 'score', kind: 'attr', ret: '91', why: '直接读取学生对象存着的成绩特征，无括号。' },
    { expr: 'scores.append(95)', obj: 'scores（list 列表对象）', name: 'append(95)', kind: 'method', ret: 'None（原地追加 95）', why: '让列表执行“把 95 塞到末尾”的动作，带括号。' },
    { expr: 'model.labels_', obj: 'model（KMeans 聚类对象）', name: 'labels_', kind: 'attr', ret: '[0, 1, 0, 2, ...]', why: 'sklearn 里训练完的结果特征习惯以下划线结尾，是属性，不带括号！' },
  ];

  const chips = $('#dotChips'), card = $('#dotCard');
  const show = (idx) => {
    $$('button', chips).forEach((b, i) => b.classList.toggle('sel', i === idx));
    const it = ITEMS[idx];
    const isAttr = it.kind === 'attr';
    card.innerHTML = `
      <div style="font-family:var(--mono);font-size:20px;font-weight:700;margin-bottom:8px">
        ${esc(it.expr)}
        <span class="pill" style="margin-left:10px;background:${isAttr ? 'var(--gold-soft)' : 'var(--true-soft)'};border-color:${isAttr ? 'var(--gold)' : 'var(--true)'};color:${isAttr ? '#6b4500' : '#1b5e20'};font-weight:700">
          ${isAttr ? '🏷️ 属性（特征，无括号）' : '⚡ 方法（动作，有括号）'}
        </span>
      </div>
      <div style="display:flex;gap:16px;flex-wrap:wrap;font-size:14px">
        <div><b>对象：</b>${esc(it.obj)}</div>
        <div><b>点号后：</b><code>${esc(it.name)}</code></div>
        <div><b>得到什么：</b><code>${esc(it.ret)}</code></div>
      </div>
      <div class="muted" style="font-size:14px;margin-top:6px">💡 ${esc(it.why)}</div>`;
  };

  ITEMS.forEach((it, i) => {
    hel('button', { class: 'btn small', onclick: () => show(i) }, `<code>${esc(it.expr)}</code>`, chips);
  });
  show(0);
})();

PyRunner($('#r2'), {
  title: 'attr_vs_method.py',
  code: `
class Student:
    def __init__(self, name, score):
        self.name = name
        self.score = score
    def greet(self):
        return f"我是{self.name}，考了{self.score}分"

s = Student("林晓", 91)
print("1. 读属性 s.name  →", s.name)
print("2. 调方法 s.greet() →", s.greet())
print("3. 忘了写括号 s.greet →", s.greet)   # 注意：没有执行，只显示方法对象本身！
`,
});

/* ================= §3 you already used OOP ================= */
(() => {
  const PAST = [
    { code: '"python".upper()', obj: '"python"', cls: 'str（字符串）', member: 'upper()', args: '无', desc: '让字符串对象把自己转成全大写，返回 "PYTHON"。' },
    { code: 'scores.append(95)', obj: 'scores', cls: 'list（列表）', member: 'append(95)', args: '95', desc: '让列表对象在末尾追加一个元素 95。' },
    { code: 'd.get("赵宇", 0)', obj: 'd', cls: 'dict（字典）', member: 'get("赵宇", 0)', args: '"赵宇", 0', desc: '让字典对象安全查找键 "赵宇"，找不到就返回 0。' },
    { code: '"a,b,c".split(",")', obj: '"a,b,c"', cls: 'str（字符串）', member: 'split(",")', args: '","', desc: '让字符串对象按逗号切开，返回列表 ["a", "b", "c"]。' },
    { code: 'a.intersection(b)', obj: 'a', cls: 'set（集合）', member: 'intersection(b)', args: 'b', desc: '让集合对象求它与 b 的交集（等价于 a & b）。' },
  ];

  const btns = $('#pastBtns'), stage = $('#pastStage');
  const show = (i) => {
    $$('button', btns).forEach((b, k) => b.classList.toggle('sel', k === i));
    const p = PAST[i];
    stage.innerHTML = `
      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;font-family:var(--mono);font-size:15px;margin-bottom:8px">
        <span style="padding:4px 10px;border-radius:8px;background:var(--gold-soft);border:1.5px solid var(--gold)"><b>对象：</b>${esc(p.obj)}</span>
        <span style="font-weight:800;font-size:20px">.</span>
        <span style="padding:4px 10px;border-radius:8px;background:var(--true-soft);border:1.5px solid var(--true)"><b>方法：</b>${esc(p.member)}</span>
        <span class="pill">所属类：${esc(p.cls)}</span>
        <span class="pill">参数：${esc(p.args)}</span>
      </div>
      <div style="font-size:14px">${esc(p.desc)}</div>`;
  };

  PAST.forEach((p, i) => hel('button', { class: 'btn small', onclick: () => show(i) }, `<code>${esc(p.code)}</code>`, btns));
  show(0);
})();

PyRunner($('#r3'), {
  title: 'everything_is_obj.py',
  code: `
# Python 里“凡物皆对象”，type() 会告诉你它属于哪个“类（图纸）”
for x in [42, 3.14, "Hello", [1, 2], {"a": 1}]:
    print(f"{repr(x):<12s} → 属于类：{type(x)}")

# isinstance(对象, 类) 用来判断“是不是这张图纸造的”
print("42 是 int 吗？", isinstance(42, int))
print("[1, 2] 是 list 吗？", isinstance([1, 2], list))
`,
});

/* ================= §4 pandas preview dashboard ================= */
(() => {
  const VIEWS = {
    shape: {
      html: `<div style="font-family:var(--mono);font-size:22px;font-weight:700;color:var(--accent)">(8, 5)</div>
             <div class="muted" style="font-size:14px;margin-top:4px">返回一个二元组：(行数 = 8, 列数 = 5)。</div>`,
      msg: '<code>df.shape</code> 是<b>属性（无括号）</b>：表格的尺寸是它自带的静态特征，就像人的身高。',
    },
    columns: {
      html: `<div style="font-family:var(--mono);font-size:15px">Index(['姓名', '班级', '数学', '英语', '统计'], dtype='object')</div>`,
      msg: '<code>df.columns</code> 是<b>属性（无括号）</b>：记录这张表有哪些列。',
    },
    dtypes: {
      html: `<pre style="margin:0;font-family:var(--mono);font-size:14px">姓名    object\n班级    object\n数学     int64\n英语     int64\n统计     int64</pre>`,
      msg: '<code>df.dtypes</code> 是<b>属性（无括号）</b>：告诉你每一列存的是文字（object）还是整数（int64）。',
    },
    head: {
      html: table(null, {
        cls: 'dt',
        head: ['', '姓名', '班级', '数学', '英语', '统计'],
        alignLeft: [1, 2],
        rows: [
          [0, '林晓', '1班', 88, 82, 91],
          [1, '陈浩', '1班', 75, 79, 84],
          [2, '周敏', '2班', 93, 90, 95],
        ],
      }),
      msg: '<code>df.head(3)</code> 是<b>方法（有括号）</b>：让 <code>df</code> 执行“切出前 3 行”的动作，括号里可以改数字（默认 5 行）。',
    },
    describe: {
      html: table(null, {
        cls: 'dt',
        head: ['统计量', '数学', '英语', '统计'],
        alignLeft: [0],
        rows: [
          ['count', '8.00', '8.00', '8.00'],
          ['mean', '81.25', '82.13', '84.00'],
          ['min', '68.00', '69.00', '72.00'],
          ['max', '93.00', '94.00', '95.00'],
        ],
      }),
      msg: '<code>df.describe()</code> 是<b>方法（有括号）</b>：让 <code>df</code> 现场算出每列数值的计数、均值、标准差与最值！',
    },
  };

  const show = (k) => {
    $$('#pdBtns button').forEach(b => b.classList.toggle('sel', b.dataset.pd === k));
    $('#pdPreview').innerHTML = VIEWS[k].html;
    $('#pdMsg').innerHTML = VIEWS[k].msg;
  };
  $$('#pdBtns button').forEach(b => b.addEventListener('click', () => show(b.dataset.pd)));
  show('shape');
})();

PyRunner($('#r4'), {
  title: 'pandas_oop.py',
  code: `
import pandas as pd

df = pd.read_csv("students.csv")
print("df 的类型（类）：", type(df))

# 属性（无括号）：读取表格自带的特征
print("表尺寸 df.shape   =", df.shape)
print("列名   df.columns =", list(df.columns))

# 方法（有括号）：让表格执行动作
print("\\n前 3 行 df.head(3)：")
print(df.head(3))

print("\\n描述统计 df.describe().round(2)：")
print(df.describe().round(2))
`,
});

/* ================= §5 sklearn/statsmodels teaser ================= */
(() => {
  const MSGS = [
    '<b>第 1 步（造对象）：</b>在 <code>scikit-learn</code> 里，<code>KMeans(n_clusters=3)</code>、<code>PCA(n_components=2)</code>、<code>StandardScaler()</code> 全都是在“按图纸造一个空工具对象”，还没碰数据。',
    '<b>第 2 步（调方法）：</b>调用 <code>model.fit(X)</code>（带括号！），把数据喂给它。在 <code>statsmodels</code> 里也是同理：<code>res = smf.ols("y ~ x", data=df).fit()</code>。',
    '<b>第 3 步（读属性 / 调方法）：</b>算完之后，结果直接挂在对象身上——<code>model.labels_</code>、<code>res.rsquared</code> 是<b>属性</b>（无括号），<code>res.summary()</code>、<code>model.predict(X_new)</code> 是<b>方法</b>（有括号）。',
  ];
  const cards = $$('#pipeCards > div');
  const sel = (i) => {
    cards.forEach((c, k) => { c.style.outline = k === i ? '3px solid var(--ink)' : 'none'; });
    $('#pipeMsg').innerHTML = MSGS[i];
  };
  cards.forEach((c, i) => c.addEventListener('click', () => sel(i)));
  sel(0);
})();

PyRunner($('#r5'), {
  title: 'mini_model.py',
  code: `
# 用 8 行纯 Python 模拟 sklearn 的“造对象 → fit() → 读属性”套路
class AverageModel:
    def fit(self, data):
        self.mean_ = sum(data) / len(data)   # 把算出的均值存成属性
        return self

    def predict_diff(self, x):               # 方法：算新数据比均值高多少
        return round(x - self.mean_, 2)

model = AverageModel()                       # ① 造对象
model.fit([88, 75, 93, 68, 84, 79, 91, 72])  # ② 调方法学习数据
print("学到的均值属性 model.mean_ =", model.mean_)
print("90 分高于均值多少：", model.predict_diff(90))
`,
});

/* ================= exercises ================= */
Quiz.sort($('#e1Box'), {
  zones: [
    { id: 'attr', label: '🏷️ 属性（特征，无括号）', cls: 'a' },
    { id: 'method', label: '⚡ 方法（动作，有括号）', cls: 'c' },
  ],
  items: [
    { text: '<code>df.shape</code>', zone: 'attr' },
    { text: '<code>df.head(5)</code>', zone: 'method' },
    { text: '<code>df.columns</code>', zone: 'attr' },
    { text: '<code>df.describe()</code>', zone: 'method' },
    { text: '<code>df.dtypes</code>', zone: 'attr' },
    { text: '<code>s1.name</code>', zone: 'attr' },
    { text: '<code>text.split(",")</code>', zone: 'method' },
    { text: '<code>scores.append(90)</code>', zone: 'method' },
    { text: '<code>model.fit(X)</code>', zone: 'method' },
    { text: '<code>model.labels_</code>', zone: 'attr' },
  ],
  prog: 'L9E1',
});

Quiz.tf($('#e2Box'), [
  { s: '“类”就像一张图纸，“对象”是按图纸造出来的具体实物。', a: true, why: '完全正确！讲义里也把对象称为“具象”。' },
  { s: '同一个类（图纸）只能造出一个对象。', a: false, why: '一份图纸可以造出任意多个彼此独立的对象，比如 s1、s2、s3。' },
  { s: '查看 pandas 数据表行数和列数时，应该写 <code>df.shape()</code>。', a: false, why: 'shape 是属性，不加括号，应写 df.shape。' },
  { s: '在 <code>"hello".upper()</code> 中，<code>upper()</code> 是字符串对象的一个方法。', a: true, why: 'Python 中凡物皆对象，字符串也有自带的方法。' },
  { s: '必须先学会自己写复杂的类继承，才能开始用 pandas 和 scikit-learn。', a: false, why: '完全不需要！数据分析入门只需看懂“造对象、读属性、调方法”就够用了。' },
], 'L9E2');

Quiz.mcqList($('#e3Box'), [
  {
    q: '看这段代码：<br><pre class="code" style="margin:6px 0">class Book:\n    def __init__(self, title, pages):\n        self.title = title\n        self.pages = pages\n    def is_thick(self):\n        return self.pages &gt;= 300\nb = Book("多元统计", 320)\nprint(b.title, b.is_thick())</pre>它会输出什么？',
    options: ['Book True', '多元统计 True', '多元统计 320', '报错'],
    answer: 1,
    explain: 'b.title 是属性 "多元统计"，b.is_thick() 是方法，320 >= 300 返回 True。',
  },
  {
    q: '上面的代码里，<code>b.pages</code> 和 <code>b.is_thick()</code> 分别是什么？',
    options: ['都是属性', '都是方法', '前者是属性，后者是方法', '前者是方法，后者是属性'],
    answer: 2,
    explain: 'b.pages 无括号读特征（属性），b.is_thick() 有括号做判断（方法）。',
  },
  {
    q: '如果把 <code>print(df.head())</code> 少写了括号，写成 <code>print(df.head)</code>，会发生什么？',
    options: ['正常打印前 5 行', '报错 SyntaxError', '不会执行动作，只打印类似 &lt;bound method ...&gt; 的提示', '把整张表清空'],
    answer: 2,
    explain: '漏写括号等于只指着“方法”本身看了一眼，并没有真正调用它。',
  },
  {
    q: '在 <code>def greet(self):</code> 中，参数 <code>self</code> 代表什么？',
    options: ['所有类的总称', '调用该方法的那个具体对象自己', 'Python 系统的版本号', '一个必须手动传入的数字'],
    answer: 1,
    explain: '调用 s1.greet() 时，Python 会自动把 s1 传给 self。',
  },
], 'L9E3');

Quiz.fill($('#e4Box'), {
  q: '把 <code>df.shape()</code> 改为正确写法：',
  answer: ['df.shape', 'print(df.shape)'],
  placeholder: '例如 df.xxx',
  width: 180,
  hint: 'shape 是属性（特征），不需要括号。',
  explain: '<code>df.shape</code> 是元组属性，直接读取即可，加了括号 Python 会试图把元组当函数调用而报 TypeError。',
  prog: 'L9E4',
});

PyRunner($('#e5Run'), {
  title: 'pandas_first.py',
  code: `
import pandas as pd

# 1. 用 pd.read_csv("students.csv") 读入数据表到 df
# 2. 用属性 df.shape 存到 shape
# 3. 用方法 df.head(3) 存到 top3
# 4. 打印 shape 和 top3

`,
  solution: `
import pandas as pd

df = pd.read_csv("students.csv")
shape = df.shape
top3 = df.head(3)
print("表尺寸：", shape)
print(top3)
`,
  pytest: `
assert 'df' in globals(), '没有找到变量 df'
assert 'shape' in globals(), '没有找到变量 shape'
assert 'top3' in globals(), '没有找到变量 top3'
assert shape == (8, 5), f'shape 应为 (8, 5)，你得到的是 {shape}'
assert len(top3) == 3, f'top3 应包含前 3 行，你得到的是 {len(top3)} 行'
`,
  prog: 'L9E5',
});
