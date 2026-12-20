// Python Lesson 16 · 简单数据网页（streamlit）与《苹果一年销售数据分析》

/* ================= 虚拟数据集 apple_year.csv ================= */
// 120 条干净记录（12 个月 × 每月 10 条）+ 3 条缺失行 + 2 条重复行 = 125 行
const APPLE_DATA = (() => {
  const rng = RNG(202616);
  const REGIONS = ['East', 'North', 'South', 'West'];
  const REG_EFF = { East: 28, North: 16, South: 6, West: -14 };
  const VARIETIES = ['Fuji', 'Gala', 'RedDelicious'];
  const VAR_PRICE = { Fuji: 8.8, Gala: 7.6, RedDelicious: 6.7 };
  const CHANNELS = ['Online', 'Offline'];
  // 明显淡旺季：秋冬（10-1月）旺季，夏季（5-8月）淡季
  const SEASON = [0, 36, 18, 4, -10, -24, -34, -30, -16, 14, 34, 46, 54];

  const clean = [];
  for (let m = 1; m <= 12; m++) {
    for (let k = 0; k < 10; k++) {
      const region = REGIONS[(m * 3 + k) % 4];
      const variety = VARIETIES[(m + k) % 3];
      const channel = CHANNELS[(m + k) % 2];
      const promo = rng.next() < 0.42 ? 1 : 0;
      const baseP = VAR_PRICE[variety] + (channel === 'Online' ? -0.35 : 0.25) - (promo ? 0.85 : 0);
      const price = +(Math.max(4.5, baseP + rng.normal(0, 0.55))).toFixed(2);
      const meanSales = 135 + SEASON[m] + REG_EFF[region] - 11.5 * (price - 7.5) + 34 * promo + (channel === 'Online' ? 8 : 0);
      const sales = Math.max(35, Math.round(meanSales + rng.normal(0, 11)));
      const revenue = +(price * sales).toFixed(2);
      const prob = St.sigmoid(-0.4 + 0.095 * (sales - 165) + 1.4 * promo - 0.35 * (price - 7.5));
      const target_met = rng.next() < prob ? 1 : 0;
      clean.push({ month: m, region, variety, channel, price, promo, sales, revenue, target_met });
    }
  }

  const toRow = r => [r.month, r.region, r.variety, r.channel, r.price, r.promo, r.sales, r.revenue, r.target_met];
  const raw = clean.map(toRow);
  // 故意混入 3 条缺失值行与 2 条完全重复行（放前几行方便预览一眼看到）
  raw.splice(2, 0, [1, 'East', 'Fuji', 'Online', '', 1, 198, '', 1]);
  raw.splice(4, 0, toRow(clean[0])); // 重复第 1 行
  raw.splice(15, 0, [2, 'South', 'Gala', 'Offline', 7.45, 0, '', 890.2, 0]);
  raw.splice(31, 0, toRow(clean[10])); // 重复第 11 行
  raw.splice(48, 0, [5, 'West', 'RedDelicious', 'Online', 6.3, '', 92, 579.6, 0]);

  const header = 'month,region,variety,channel,price,promo,sales,revenue,target_met';
  const csv = header + '\n' + raw.map(r => r.join(',')).join('\n') + '\n';
  return { clean, raw, csv };
})();

Py.addFile('apple_year.csv', APPLE_DATA.csv);

/* ================= §1 命令复制、重跑演示与 tkinter 对比 ================= */
(() => {
  const copyBtn = $('#copyRunCmd');
  copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText($('#runCmd').textContent).then(() => {
      copyBtn.textContent = '✓ 已复制';
      setTimeout(() => { copyBtn.textContent = '📋 复制命令'; }, 1400);
    });
  });

  // 3 步重跑机制演示
  let step = -1;
  const boxes = $$('.flow-box', $('#flowRow'));
  const hints = [
    '第 1 步：用户在左侧下拉框选了 East，浏览器把这个事件发给本地 Python。',
    '第 2 步：Streamlit 把 apple_app.py 从第 1 行到最后一行重新跑一遍！',
    '第 3 步：右侧 KPI 指标卡、折线图、柱状图和数据表自动更新为 East 的结果。',
  ];
  $('#flowStepBtn').addEventListener('click', () => {
    step = (step + 1) % 3;
    boxes.forEach((b, i) => b.classList.toggle('on', i <= step));
    $('#flowHint').textContent = hints[step];
  });

  // tkinter 折叠面板与对比表
  const panel = $('#tkPanel');
  $('#tkToggle').addEventListener('click', () => {
    const open = panel.style.display === 'none';
    panel.style.display = open ? 'block' : 'none';
    $('#tkToggle').textContent = open
      ? '🖥️ 收起 tkinter 桌面小窗口对比 ▴'
      : '🖥️ 拓展对比：如果只想做桌面小窗口（内置 tkinter）▾';
  });

  table($('#tkCmpTbl'), {
    cls: 'dt',
    head: ['对比维度', 'streamlit（首选）', 'tkinter（按需替换）'],
    alignLeft: [0, 1, 2],
    rows: [
      ['呈现形态', '浏览器交互网页（可分享给同学/老师）', '本地电脑桌面小窗口（离线可用）'],
      ['是否需安装', '需 <code>pip install streamlit</code>', 'Python 内置标准库，免安装'],
      ['展示表格与图表', '一行 <code>st.dataframe</code> / <code>st.pyplot</code> 搞定', '需手动排版与嵌入画布，代码较繁琐'],
      ['适用场景', '课程汇报看板、大创成果展示、数据探索', '极简输入计算器、无浏览器离线小工具'],
    ],
  });
})();

/* ================= §2 Streamlit 五大核心组件互动实验室 ================= */
(() => {
  const DEMOS = [
    {
      id: 'title', label: 'st.title',
      code: `import streamlit as st

st.title("🍎 苹果一年销售数据分析")
st.caption("数据来源：apple_year.csv（共 120 条有效记录）")`,
      tip: '<b>什么时候用：</b>放在脚本最顶部，给整个网页起大标题；配一行 <code>st.caption</code> 写数据来源与时间范围。',
      render(box) {
        box.innerHTML = `
          <div style="font-size:22px;font-weight:800;color:var(--ink);margin-bottom:6px">🍎 苹果一年销售数据分析</div>
          <div style="font-size:13px;color:var(--muted)">数据来源：apple_year.csv（共 120 条有效记录）</div>`;
      },
    },
    {
      id: 'metric', label: 'st.metric',
      code: `col1, col2 = st.columns(2)
col1.metric("全年总销量", "18,420 箱", "+12.4%")
col2.metric("平均单价", "7.42 元/箱", "-0.35 元")`,
      tip: '<b>什么时候用：</b>放看板最显眼的“核心 KPI 指标卡”，第 3 个参数自动用绿色/红色箭头标出同比或环比变化。',
      render(box) {
        const totSales = APPLE_DATA.clean.reduce((s, r) => s + r.sales, 0);
        const avgPrice = APPLE_DATA.clean.reduce((s, r) => s + r.price, 0) / APPLE_DATA.clean.length;
        box.innerHTML = `
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
            <div class="st-metric"><div class="mk">全年总销量</div><div class="mv">${totSales.toLocaleString()} 箱</div><div class="md up">▲ +12.4% 较去年</div></div>
            <div class="st-metric"><div class="mk">平均单价</div><div class="mv">${fmt(avgPrice, 2)} 元/箱</div><div class="md dn">▼ -0.35 元</div></div>
          </div>`;
      },
    },
    {
      id: 'dataframe', label: 'st.dataframe',
      code: `import pandas as pd

df = pd.read_csv("apple_year.csv").dropna()
st.dataframe(df.head(5), use_container_width=True)`,
      tip: '<b>什么时候用：</b>直接把 <code>pandas</code> 的 <code>DataFrame</code> 渲染成可滚动、可点击表头排序的交互表格！',
      render(box) {
        table(box, {
          cls: 'dt',
          head: ['month', 'region', 'variety', 'price', 'promo', 'sales'],
          alignLeft: [1, 2],
          rows: APPLE_DATA.clean.slice(0, 5).map(r => [r.month, r.region, r.variety, r.price.toFixed(2), r.promo, r.sales]),
        });
      },
    },
    {
      id: 'selectbox', label: 'st.selectbox',
      code: `region = st.selectbox(
    "选择要查看的地区",
    ["East", "North", "South", "West"]
)
sub = df[df["region"] == region]
st.write(f"{region} 总销量：{sub['sales'].sum()} 箱")`,
      tip: '<b>什么时候用：</b>做交互筛选器！把选中的字符串存进变量 <code>region</code>，下面所有图表都跟着自动过滤（试试右边下拉框）。',
      render(box) {
        box.innerHTML = `
          <label style="display:block;font-size:13px;font-weight:600;margin-bottom:6px">选择要查看的地区</label>
          <select id="demoSel" style="width:100%;padding:7px 10px;border:1px solid #d5d2c8;border-radius:8px;font-size:14px">
            <option value="East">East</option><option value="North">North</option>
            <option value="South">South</option><option value="West">West</option>
          </select>
          <div class="msg ok" id="demoSelOut" style="margin-top:10px"></div>`;
        const upd = () => {
          const reg = $('#demoSel', box).value;
          const sub = APPLE_DATA.clean.filter(r => r.region === reg);
          const s = sub.reduce((a, r) => a + r.sales, 0);
          $('#demoSelOut', box).innerHTML = `<b>${reg}</b> 地区共 ${sub.length} 条订单，总销量：<b>${s.toLocaleString()} 箱</b>`;
        };
        $('#demoSel', box).addEventListener('change', upd);
        upd();
      },
    },
    {
      id: 'pyplot', label: 'st.pyplot',
      code: `import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(6, 3))
by_m = df.groupby("month")["sales"].sum()
ax.plot(by_m.index, by_m.values, marker="o")
ax.set_title("Monthly Apple Sales")
st.pyplot(fig)   # 一行把 matplotlib 图嵌入网页！`,
      tip: '<b>什么时候用：</b>你在第 12 课学的所有 <code>matplotlib</code> 图表，只要把 <code>fig</code> 传给 <code>st.pyplot(fig)</code> 就能直接上网页！',
      render(box) {
        box.innerHTML = '<svg id="demoPyplotSvg"></svg>';
        const byM = Array.from({ length: 12 }, (_, i) => {
          const m = i + 1;
          return [m, APPLE_DATA.clean.filter(r => r.month === m).reduce((a, r) => a + r.sales, 0)];
        });
        const ys = byM.map(p => p[1]);
        const P = Plot($('#demoPyplotSvg', box), {
          w: 380, h: 190, x: [0.5, 12.5], y: [Math.min(...ys) * 0.85, Math.max(...ys) * 1.08],
          xticks: [1, 3, 5, 7, 9, 11, 12], xlabel: 'Month', ylabel: 'Sales', m: { l: 48, b: 36, t: 12 },
        });
        P.line(byM, { stroke: '#3b5bdb', 'stroke-width': 2.5 });
        byM.forEach(([m, v]) => P.dot(m, v, { r: 4, fill: '#3b5bdb' }));
      },
    },
  ];

  const tabs = $('#stTabs');
  const codeEl = $('#stCode'), tipEl = $('#stTip'), prevEl = $('#stPrev');
  let active = DEMOS[0];

  const show = d => {
    active = d;
    $$('.btn', tabs).forEach(b => b.classList.toggle('sel', b.dataset.id === d.id));
    codeEl.innerHTML = pyHighlight(d.code);
    tipEl.innerHTML = d.tip;
    prevEl.innerHTML = '';
    d.render(prevEl);
  };

  DEMOS.forEach(d => {
    hel('button', {
      class: 'btn small',
      style: 'font-family:var(--mono)',
      'data-id': d.id,
      onclick: () => show(d),
    }, d.label, tabs);
  });

  $('#stCopyBtn').addEventListener('click', () => {
    navigator.clipboard.writeText(active.code).then(() => {
      $('#stCopyBtn').textContent = '✓ 已复制';
      setTimeout(() => { $('#stCopyBtn').textContent = '📋 复制'; }, 1400);
    });
  });

  show(DEMOS[0]);
})();

/* ================= §3 《苹果一年销售数据分析》Streamlit 成品模拟器 ================= */
(() => {
  const ALL = APPLE_DATA.clean;
  const REGIONS = ['East', 'North', 'South', 'West'];
  const allAvgPrice = ALL.reduce((s, r) => s + r.price, 0) / ALL.length;
  const allMetRate = ALL.reduce((s, r) => s + r.target_met, 0) / ALL.length;

  const renderDash = () => {
    const reg = $('#fRegion').value;
    const varr = $('#fVariety').value;
    const promoOnly = $('#fPromo').checked;

    const rows = ALL.filter(r =>
      (reg === 'ALL' || r.region === reg) &&
      (varr === 'ALL' || r.variety === varr) &&
      (!promoOnly || r.promo === 1)
    );

    $('#stMatchInfo').textContent = `已匹配 ${rows.length} 条记录`;
    $('#stSub').textContent = `当前视图：${reg === 'ALL' ? '全部地区' : reg} · ${varr === 'ALL' ? '全部品种' : varr} · ${promoOnly ? '仅促销订单' : '全部订单'}`;

    const totSales = rows.reduce((s, r) => s + r.sales, 0);
    const totRev = rows.reduce((s, r) => s + r.revenue, 0);
    const avgPrice = rows.length ? rows.reduce((s, r) => s + r.price, 0) / rows.length : 0;
    const metRate = rows.length ? rows.reduce((s, r) => s + r.target_met, 0) / rows.length : 0;
    const dPrice = avgPrice - allAvgPrice;
    const dMet = (metRate - allMetRate) * 100;

    $('#stMetrics').innerHTML = `
      <div class="st-metric"><div class="mk">总销量 (sales)</div><div class="mv">${totSales.toLocaleString()} 箱</div><div class="md up">均单 ${rows.length ? fmt(totSales / rows.length, 1) : '0'} 箱</div></div>
      <div class="st-metric"><div class="mk">总销售额 (revenue)</div><div class="mv">¥${fmt(totRev / 1000, 1)}k</div><div class="md up">共 ${rows.length} 条记录</div></div>
      <div class="st-metric"><div class="mk">平均单价 (price)</div><div class="mv">¥${fmt(avgPrice, 2)}</div><div class="md ${dPrice <= 0 ? 'up' : 'dn'}">${dPrice >= 0 ? '+' : ''}${fmt(dPrice, 2)} 较全年均值</div></div>
      <div class="st-metric"><div class="mk">目标达成率</div><div class="mv">${fmt(metRate * 100, 1)}%</div><div class="md ${dMet >= 0 ? 'up' : 'dn'}">${dMet >= 0 ? '▲ +' : '▼ '}${fmt(dMet, 1)} 个百分点</div></div>`;

    // 图 1：月度销量折线图
    const byM = Array.from({ length: 12 }, (_, i) => {
      const m = i + 1;
      return [m, rows.filter(r => r.month === m).reduce((a, r) => a + r.sales, 0)];
    });
    const maxM = Math.max(10, ...byM.map(p => p[1]));
    const P1 = Plot($('#stLinePlot'), {
      w: 360, h: 200, x: [0.5, 12.5], y: [0, maxM * 1.15],
      xticks: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
      xlabel: 'Month', ylabel: 'Sales', m: { l: 48, b: 34, t: 12 },
    });
    P1.line(byM, { stroke: '#3b5bdb', 'stroke-width': 2.5 });
    byM.forEach(([m, v]) => P1.dot(m, v, { r: 3.8, fill: '#3b5bdb' }));

    // 图 2：各地区总销售额柱状图（千元）
    const byR = REGIONS.map(rn => rows.filter(r => r.region === rn).reduce((a, r) => a + r.revenue, 0) / 1000);
    const maxR = Math.max(1, ...byR);
    const P2 = Plot($('#stBarPlot'), {
      w: 360, h: 200, x: [-0.6, 3.6], y: [0, maxR * 1.2],
      xticks: [0, 1, 2, 3], xfmt: i => REGIONS[i] || '',
      xlabel: 'Region', ylabel: 'Revenue (k)', m: { l: 48, b: 34, t: 12 },
    });
    byR.forEach((v, i) => {
      P2.rect(i - 0.3, 0, i + 0.3, v, { fill: PALETTE[i], opacity: 0.85 });
      if (v > 0) P2.text(i, v + maxR * 0.04, fmt(v, 1), { 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: PALETTE[i] });
    });

    // 图 3：单价 vs 销量散点图 + 实时 St.ols 趋势线
    const xs = rows.map(r => r.price), ys = rows.map(r => r.sales);
    const xLo = Math.min(4.5, ...xs) - 0.3, xHi = Math.max(10.5, ...xs) + 0.3;
    const yLo = Math.max(0, Math.min(40, ...ys) - 15), yHi = Math.max(220, ...ys) + 15;
    const P3 = Plot($('#stScatPlot'), {
      w: 720, h: 210, x: [xLo, xHi], y: [yLo, yHi],
      xlabel: 'Price (RMB / box)', ylabel: 'Sales (boxes)', m: { l: 50, b: 36, t: 12 },
    });
    rows.forEach(r => {
      P3.dot(r.price, r.sales, { r: 4.5, fill: r.promo === 1 ? '#e03131' : '#3b5bdb', 'fill-opacity': 0.78 });
    });
    if (rows.length >= 4) {
      const ols = St.ols(rows.map(r => [r.price]), ys);
      const b0 = ols.b[0], b1 = ols.b[1];
      P3.seg(xLo, b0 + b1 * xLo, xHi, b0 + b1 * xHi, { stroke: '#222', 'stroke-width': 2, 'stroke-dasharray': '6 4' });
      $('#stOlsNote').innerHTML = `<b>实时单价-销量回归：</b><br>斜率 = <b>${fmt(b1, 2)}</b>（单价每涨 1 元，销量变动 ${fmt(b1, 1)} 箱）<br>R² = <b>${fmt(ols.r2, 3)}</b>，p = <b>${fmtP(ols.p[1])}</b>`;
    } else {
      $('#stOlsNote').innerHTML = '当前样本过少，暂不拟合趋势线。';
    }

    // 过滤后数据表（前 8 条）
    table($('#stTable'), {
      cls: 'dt',
      head: ['month', 'region', 'variety', 'channel', 'price', 'promo', 'sales', 'revenue', 'target_met'],
      alignLeft: [1, 2, 3],
      rows: rows.slice(0, 8).map(r => [
        r.month, r.region, r.variety, r.channel,
        r.price.toFixed(2), r.promo, r.sales, r.revenue.toFixed(1), r.target_met,
      ]),
    });
  };

  $('#fRegion').addEventListener('change', renderDash);
  $('#fVariety').addEventListener('change', renderDash);
  $('#fPromo').addEventListener('change', renderDash);
  $('#fReset').addEventListener('click', () => {
    $('#fRegion').value = 'ALL';
    $('#fVariety').value = 'ALL';
    $('#fPromo').checked = false;
    renderDash();
  });
  renderDash();

  // 完整 45 行本地可运行 apple_app.py 源码
  const FULL_APP = `import pandas as pd
import matplotlib.pyplot as plt
import streamlit as st

st.set_page_config(page_title="苹果一年销售数据分析", layout="wide")
st.title("🍎 苹果一年销售数据分析看板")

# 1. 读取并清洗数据
df = pd.read_csv("apple_year.csv").drop_duplicates().dropna()

# 2. 侧边栏交互筛选器
st.sidebar.header("🎛️ 筛选条件")
region = st.sidebar.selectbox("选择地区", ["全部"] + sorted(df["region"].unique()))
variety = st.sidebar.selectbox("选择品种", ["全部"] + sorted(df["variety"].unique()))
promo_only = st.sidebar.checkbox("仅看促销订单 (promo == 1)")

sub = df.copy()
if region != "全部":
    sub = sub[sub["region"] == region]
if variety != "全部":
    sub = sub[sub["variety"] == variety]
if promo_only:
    sub = sub[sub["promo"] == 1]

# 3. 顶部 4 张核心 KPI 指标卡
c1, c2, c3, c4 = st.columns(4)
c1.metric("总销量", f"{int(sub['sales'].sum()):,} 箱")
c2.metric("总销售额", f"¥{sub['revenue'].sum():,.0f}")
c3.metric("平均单价", f"¥{sub['price'].mean():.2f}")
c4.metric("目标达成率", f"{sub['target_met'].mean() * 100:.1f}%")

# 4. 左右双图：月度趋势 + 地区销售额
fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10, 3.8))
by_m = sub.groupby("month")["sales"].sum()
ax1.plot(by_m.index, by_m.values, marker="o", color="#3b5bdb")
ax1.set_title("Monthly Sales"); ax1.set_xlabel("Month"); ax1.set_ylabel("Sales")

by_r = sub.groupby("region")["revenue"].sum()
ax2.bar(by_r.index, by_r.values, color="#f08c00")
ax2.set_title("Revenue by Region"); ax2.set_xlabel("Region"); ax2.set_ylabel("Revenue")
fig.tight_layout()
st.pyplot(fig)

# 5. 展示过滤后的明细表
st.subheader("📋 筛选结果明细")
st.dataframe(sub, use_container_width=True)`;

  const codeBox = $('#fullAppCode');
  codeBox.innerHTML = pyHighlight(FULL_APP);
  codeBox.style.display = 'none';
  $('#toggleFullApp').addEventListener('click', () => {
    codeBox.style.display = codeBox.style.display === 'none' ? 'block' : 'none';
  });
  $('#copyFullApp').addEventListener('click', () => {
    navigator.clipboard.writeText(FULL_APP).then(() => {
      $('#copyFullApp').textContent = '✓ 已复制 45 行完整代码';
      setTimeout(() => { $('#copyFullApp').textContent = '📋 一键复制完整 45 行 apple_app.py（本地直接运行）'; }, 1600);
    });
  });
})();

/* ================= §4 五大 Python 工具包分工总览卡片 ================= */
(() => {
  const CARDS = [
    {
      pkg: 'pd', pkgName: 'pandas', title: '智能表格清洗与汇总',
      desc: '读表、查缺失、去重、条件筛选、groupby 按月/按区汇总、get_dummies 哑变量。',
      code: `import pandas as pd
df = pd.read_csv("apple_year.csv")
clean = df.drop_duplicates().dropna()
by_m = clean.groupby("month")["sales"].sum()
by_r = clean.groupby("region")["revenue"].sum()`,
    },
    {
      pkg: 'plt', pkgName: 'matplotlib.pyplot', title: '基础统计画图与出图',
      desc: '折线图（趋势）、柱状图（对比）、散点图（相关）、箱线图（分布）与 savefig 存图。',
      code: `import matplotlib.pyplot as plt
fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10, 4))
ax1.plot(by_m.index, by_m.values, marker="o")
ax2.bar(by_r.index, by_r.values)
plt.tight_layout(); plt.savefig("report.png", dpi=150)`,
    },
    {
      pkg: 'sm', pkgName: 'statsmodels', title: '统计检验与课程报告表',
      desc: '公式法回归（OLS / Logit），一键输出对齐 SPSS 的系数 B、p 值、调整 R²、DW 与 VIF。',
      code: `import statsmodels.formula.api as smf
res = smf.ols("sales ~ price + promo + C(region)", data=clean).fit()
print(res.summary())
print("调整 R²:", res.rsquared_adj)`,
    },
    {
      pkg: 'sk', pkgName: 'scikit-learn', title: '标准化、分群降维与预测',
      desc: '万能三步（创建 → fit → transform/predict）：StandardScaler、KMeans、PCA、LDA、LogisticRegression。',
      code: `from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans
Z = StandardScaler().fit_transform(clean[["price", "sales", "revenue"]])
km = KMeans(n_clusters=3, n_init=10, random_state=0).fit(Z)
clean["cluster"] = km.labels_`,
    },
    {
      pkg: 'st', pkgName: 'streamlit', title: '零前端简单数据网页',
      desc: '30–50 行纯 Python 做交互看板（st.title / metric / dataframe / selectbox / pyplot）；桌面小窗可改用 tkinter。',
      code: `import streamlit as st
st.title("🍎 苹果销售看板")
reg = st.selectbox("地区", ["East", "North", "South", "West"])
sub = clean[clean["region"] == reg]
st.metric("总销量", int(sub["sales"].sum()))`,
    },
  ];

  const bar = $('#pkgFilter'), grid = $('#pkgGrid');
  let cur = 'all';
  const FILTERS = [
    ['all', '全部（5 大工具包）'],
    ['pd', 'pandas'],
    ['plt', 'matplotlib'],
    ['sm', 'statsmodels'],
    ['sk', 'scikit-learn'],
    ['st', 'streamlit'],
  ];

  const render = () => {
    grid.innerHTML = '';
    CARDS.filter(c => cur === 'all' || c.pkg === cur).forEach(c => {
      const card = hel('div', { class: 'tpl-card' }, '', grid);
      const hd = hel('div', { class: 'hd' }, `<div><span class="pkg ${c.pkg}">${c.pkgName}</span> <b style="font-size:14px">${c.title}</b></div>`, card);
      const btn = hel('button', {
        class: 'btn small ghost',
        onclick: () => {
          navigator.clipboard.writeText(c.code).then(() => {
            btn.textContent = '✓ 已复制';
            setTimeout(() => { btn.textContent = '📋 复制'; }, 1400);
          });
        },
      }, '📋 复制', hd);
      hel('p', { class: 'desc' }, c.desc, card);
      hel('pre', { class: 'code' }, pyHighlight(c.code), card);
    });
  };

  FILTERS.forEach(([id, label]) => {
    hel('button', {
      class: 'btn small' + (id === 'all' ? ' sel' : ''),
      onclick: e => {
        cur = id;
        $$('.btn', bar).forEach(b => b.classList.remove('sel'));
        e.currentTarget.classList.add('sel');
        render();
      },
    }, label, bar);
  });
  render();
})();

/* ================= §5 数据集预览（apple_year.csv 前 6 行） ================= */
(() => {
  table($('#applePreview'), {
    caption: 'apple_year.csv 原始前 6 行（注意第 3 行的 NaN 缺失值与第 5 行重复记录）',
    cls: 'dt',
    head: ['month', 'region', 'variety', 'channel', 'price', 'promo', 'sales', 'revenue', 'target_met'],
    alignLeft: [1, 2, 3],
    rows: APPLE_DATA.raw.slice(0, 6).map(r => r.map(v => v === '' ? '<span class="hl-bad">NaN</span>' : v)),
  });
})();

/* ================= 练习区（E1–E2 热身 + E3–E6 结业项目） ================= */
Quiz.mcqList($('#e1Box'), [
  {
    q: '写好一个 Streamlit 网页脚本 <code>apple_app.py</code> 后，在终端启动它的正确命令是？',
    options: ['<code>python apple_app.py</code>', '<code>streamlit run apple_app.py</code>', '<code>pip install apple_app.py</code>', '<code>open apple_app.py</code>'],
    answer: 1,
    explain: '直接用 <code>python</code> 运行不会启动网页服务器，必须用 <code>streamlit run 文件名.py</code>。',
  },
  {
    q: '想把 <code>matplotlib</code> 画好的图像 <code>fig</code> 嵌入到 Streamlit 网页中，应该调用哪个函数？',
    options: ['<code>st.metric(fig)</code>', '<code>st.dataframe(fig)</code>', '<code>st.pyplot(fig)</code>', '<code>st.selectbox(fig)</code>'],
    answer: 2,
    explain: '<code>st.pyplot(fig)</code> 专门用来在网页中展示 matplotlib 图表。',
  },
  {
    q: '当用户在 Streamlit 网页的 <code>st.selectbox</code> 下拉框里切换了一个新地区时，后台会发生什么？',
    options: ['什么都不变，必须手动重启终端', '整个 Python 脚本会从头到尾重新运行一遍，并自动刷新网页输出', '浏览器会自动改写你的 CSV 文件', '会弹出一个 tkinter 桌面窗口'],
    answer: 1,
    explain: '“每次交互从头重跑脚本”正是 Streamlit 省去前端回调代码的核心魔法！',
  },
], 'L16E1');

Quiz.sort($('#e2Box'), {
  zones: [
    { id: 'pd', label: '🐼 pandas', cls: 'a' },
    { id: 'plt', label: '📈 matplotlib', cls: 'e' },
    { id: 'sm', label: '📊 statsmodels', cls: 'c' },
    { id: 'sk', label: '🤖 scikit-learn', cls: 'b' },
    { id: 'st', label: '🌐 streamlit', cls: 'd' },
  ],
  items: [
    { text: '读入 CSV、去重删缺失并按月份 groupby 求和', zone: 'pd' },
    { text: '用 get_dummies 把渠道/地区转为哑变量', zone: 'pd' },
    { text: '用 subplots(1, 2) 画月度折线图和地区柱状图', zone: 'plt' },
    { text: '画单价-销量散点图并 savefig 导出高清图片', zone: 'plt' },
    { text: '跑 smf.ols 看调整 R²、各变量系数和 p 值', zone: 'sm' },
    { text: '计算回归自变量的 VIF 检查多重共线性', zone: 'sm' },
    { text: '用 StandardScaler + KMeans 把订单自动分 3 群', zone: 'sk' },
    { text: '切分训练/测试集并用 LogisticRegression 预测达标', zone: 'sk' },
    { text: '用 st.metric 和 st.selectbox 做可筛选数据看板', zone: 'st' },
    { text: '用 st.pyplot 把图表和表格打包成浏览器网页', zone: 'st' },
  ],
  prog: 'L16E2',
});

PyRunner($('#e3Run'), {
  title: 'apple_step1_clean.py',
  group: 'apple_capstone',
  code: `
import pandas as pd

raw = pd.read_csv("apple_year.csv")
print("原始行数：", len(raw))
print("每列缺失数：\\n", raw.isna().sum())

# 1. 去重并删除缺失值，存为 clean
# 2. 按 month 汇总总销量存为 by_month
# 3. 按 region 汇总总销售额存为 by_region

`,
  solution: `
import pandas as pd

raw = pd.read_csv("apple_year.csv")
print("原始行数：", len(raw))
print("每列缺失数：\\n", raw.isna().sum())

clean = raw.drop_duplicates().dropna().reset_index(drop=True)
by_month = clean.groupby("month")["sales"].sum()
by_region = clean.groupby("region")["revenue"].sum()

print("清洗后行数：", len(clean))
print("\\n各月总销量：\\n", by_month)
print("\\n各地区总销售额：\\n", by_region.round(1))
`,
  pytest: `
assert 'clean' in globals(), '请把清洗后的 DataFrame 存为变量 clean'
assert len(clean) == 120, f'清洗后应剩 120 行（去掉 2 条重复 + 3 条缺失），你的是 {len(clean)} 行'
assert int(clean.isna().sum().sum()) == 0, 'clean 中仍有缺失值，请调用 dropna()'
assert int(clean.duplicated().sum()) == 0, 'clean 中仍有重复行，请调用 drop_duplicates()'
assert 'by_month' in globals() and len(by_month) == 12, '请按 month 汇总 12 个月总销量存为 by_month'
assert 'by_region' in globals() and len(by_region) == 4, '请按 region 汇总 4 个地区总销售额存为 by_region'
`,
  prog: 'L16E3',
});

PyRunner($('#e4Run'), {
  title: 'apple_step2_plots.py',
  group: 'apple_capstone',
  code: `
import matplotlib.pyplot as plt

# 用上一步的 by_month 和 by_region 画 1 行 2 列组合图：
# fig, axes = plt.subplots(1, 2, figsize=(10, 4))
# 左图 axes[0]：1-12 月总销量折线图（plot）
# 右图 axes[1]：各地区总销售额柱状图（bar）
# 提示：浏览器内 matplotlib 请使用英文标题与坐标轴标签

`,
  solution: `
import matplotlib.pyplot as plt

fig, axes = plt.subplots(1, 2, figsize=(10, 4))

axes[0].plot(by_month.index, by_month.values, marker="o", color="#3b5bdb", linewidth=2)
axes[0].set_title("Monthly Apple Sales")
axes[0].set_xlabel("Month")
axes[0].set_ylabel("Total Sales (boxes)")
axes[0].grid(alpha=0.3)

axes[1].bar(by_region.index, by_region.values, color=["#3b5bdb", "#e03131", "#2f9e44", "#f08c00"])
axes[1].set_title("Total Revenue by Region")
axes[1].set_xlabel("Region")
axes[1].set_ylabel("Revenue (RMB)")
axes[1].grid(axis="y", alpha=0.3)

fig.tight_layout()
`,
  pytest: `
assert 'by_month' in globals() and 'by_region' in globals(), '请先运行第 1 步（E3）生成 by_month 和 by_region！'
assert 'fig' in globals() and 'axes' in globals(), '请用 fig, axes = plt.subplots(1, 2, ...) 创建画布和双子图'
assert len(axes) == 2, f'需要 2 个子图，当前有 {len(axes)} 个'
assert len(axes[0].lines) >= 1, '左图 axes[0] 还没有画折线图（axes[0].plot(...)）'
assert len(axes[1].patches) >= 4, '右图 axes[1] 还没有画 4 个地区的柱状图（axes[1].bar(...)）'
`,
  prog: 'L16E4',
});

PyRunner($('#e5Run'), {
  title: 'apple_step3_ols_vif.py',
  group: 'apple_capstone',
  code: `
import statsmodels.api as sm
import statsmodels.formula.api as smf
from statsmodels.stats.outliers_influence import variance_inflation_factor

# 1. 拟合多元线性回归：smf.ols("sales ~ price + promo + C(region)", data=clean).fit() 存为 ols_res
# 2. 提取调整 R² 存为 adj_r2，提取 promo 的 p 值存为 promo_p
# 3. 计算 price 与 promo 的 VIF（加上常数列 sm.add_constant）

`,
  solution: `
import statsmodels.api as sm
import statsmodels.formula.api as smf
from statsmodels.stats.outliers_influence import variance_inflation_factor

ols_res = smf.ols("sales ~ price + promo + C(region)", data=clean).fit()
adj_r2 = float(ols_res.rsquared_adj)
promo_p = float(ols_res.pvalues["promo"])

print(f"调整 R² = {adj_r2:.4f}")
print(f"促销 promo 系数 = {ols_res.params['promo']:.2f}, p 值 = {promo_p:.2e}")
print(f"单价 price 系数 = {ols_res.params['price']:.2f}, p 值 = {ols_res.pvalues['price']:.2e}")

X_vif = sm.add_constant(clean[["price", "promo"]])
for i, col in enumerate(X_vif.columns):
    if col != "const":
        print(f"VIF({col}) = {variance_inflation_factor(X_vif.values, i):.3f}")
`,
  pytest: `
assert 'clean' in globals(), '请先运行第 1 步（E3）生成 clean 表！'
assert 'ols_res' in globals() and hasattr(ols_res, 'rsquared_adj'), '请把 smf.ols(...).fit() 结果存为 ols_res'
assert 'adj_r2' in globals() and abs(float(adj_r2) - float(ols_res.rsquared_adj)) < 1e-4, '请把调整 R² 存为 adj_r2'
assert 'promo_p' in globals() and abs(float(promo_p) - float(ols_res.pvalues['promo'])) < 1e-6, '请把 promo 的 p 值存为 promo_p'
assert float(promo_p) < 0.05, '促销效应应显著（p < 0.05），请检查回归公式是否为 sales ~ price + promo + C(region)'
`,
  prog: 'L16E5',
});

PyRunner($('#e6Run'), {
  title: 'apple_step4_ml.py',
  group: 'apple_capstone',
  code: `
from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score

# ① K-Means 分群：对 ["price", "sales", "revenue"] 标准化后分 3 群，存为 km，写入 clean["cluster"]


# ② Logistic 回归预测达标 target_met：
#    X = clean[["month", "price", "promo", "sales"]], y = clean["target_met"]
#    test_size=0.25, random_state=42, stratify=y，标准化后拟合，把测试集准确率存为 acc

`,
  solution: `
from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score

# ① K-Means 聚类（先标准化）
km_cols = ["price", "sales", "revenue"]
Z = StandardScaler().fit_transform(clean[km_cols])
km = KMeans(n_clusters=3, n_init=10, random_state=0).fit(Z)
clean["cluster"] = km.labels_
print("=== 各分群特征均值 ===")
print(clean.groupby("cluster")[km_cols].mean().round(2))

# ② LogisticRegression 预测是否达成月度目标
X = clean[["month", "price", "promo", "sales"]]
y = clean["target_met"]
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)
sc = StandardScaler()
X_tr_s = sc.fit_transform(X_tr)
X_te_s = sc.transform(X_te)

clf = LogisticRegression().fit(X_tr_s, y_tr)
acc = float(accuracy_score(y_te, clf.predict(X_te_s)))
print(f"\\n=== 目标达成预测（LogisticRegression）===\\n测试集准确率 = {acc * 100:.1f}%")
`,
  pytest: `
assert 'clean' in globals(), '请先运行第 1 步（E3）生成 clean 表！'
assert 'km' in globals() and km.n_clusters == 3, '请用 KMeans(n_clusters=3, n_init=10, random_state=0) 拟合存为 km'
assert 'cluster' in clean.columns, '请把 km.labels_ 写入 clean["cluster"]'
assert 'acc' in globals() and 0.65 <= float(acc) <= 1.0, f'测试集准确率 acc 应在 0.65~1.0 之间，你的是 {globals().get("acc")}'
`,
  prog: 'L16E6',
});
