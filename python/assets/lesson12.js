// Python Lesson 12 · matplotlib.pyplot：四大统计图与出图

/* ================= 数据：apple_sales.csv（48 行） & apple_dirty.csv（51 行） ================= */
const APPLE_COLS = ['month', 'region', 'variety', 'price', 'promo', 'sales', 'revenue'];
const REGIONS = ['East', 'North', 'South', 'West'];
const VARIETIES = ['Fuji', 'Gala', 'Honeycrisp'];

function makeAppleSales() {
  const R = RNG(20261214);
  const season = [1.15, 1.08, 0.94, 0.86, 0.82, 0.74, 0.70, 0.78, 0.96, 1.18, 1.38, 1.28];
  const regMul = { East: 1.22, North: 1.05, South: 0.94, West: 0.80 };
  const basePrice = { Gala: 6.2, Fuji: 8.2, Honeycrisp: 10.8 };
  const rows = [];
  for (let m = 1; m <= 12; m++) {
    for (let r = 0; r < REGIONS.length; r++) {
      const region = REGIONS[r];
      const variety = VARIETIES[(m - 1 + r) % VARIETIES.length];
      const promo = (m === 1 || m === 5 || m === 11 || m === 12 || R.next() < 0.25) ? 1 : 0;
      const price = +Math.max(4.5, basePrice[variety] - (promo ? 0.9 : 0) + R.normal(0, 0.45)).toFixed(1);
      let sales = Math.round(Math.max(85, (360 - 19 * price + (promo ? 95 : 0)) * season[m - 1] * regMul[region] + R.normal(0, 22)));
      // 注入 2 个典型旺季爆单点，方便箱线图观察异常值
      if (m === 11 && region === 'East') sales = 590;
      if (m === 12 && region === 'North') sales = 520;
      const revenue = +(price * sales).toFixed(1);
      rows.push({ month: m, region, variety, price, promo, sales, revenue });
    }
  }
  return rows;
}

function makeAppleDirty(cleanRows) {
  const rows = cleanRows.map(r => ({ ...r }));
  // 注入 3 个 sales 缺失、3 个 price 缺失（分布在 6 个不同月份，保证 12 个月均有数据）
  [5, 19, 34].forEach(i => { rows[i].sales = null; rows[i].revenue = null; });
  [8, 23, 41].forEach(i => { rows[i].price = null; rows[i].revenue = null; });
  // 追加 3 条完全重复行
  rows.push({ ...rows[0] }, { ...rows[12] }, { ...rows[27] });
  return rows;
}

const toCSV = rows =>
  APPLE_COLS.join(',') + '\n' +
  rows.map(r => APPLE_COLS.map(c => (r[c] === null || r[c] === undefined ? '' : r[c])).join(',')).join('\n') + '\n';

const APPLE_SALES = makeAppleSales();
const APPLE_DIRTY = makeAppleDirty(APPLE_SALES);
Py.addFile('apple_sales.csv', toCSV(APPLE_SALES));
Py.addFile('apple_dirty.csv', toCSV(APPLE_DIRTY));

const codeHTML = s => pyHighlight(s).replace(/\n$/, '');

/* ================= §1 图表怎么选？交互式卡片选择器 ================= */
(() => {
  const cards = [
    {
      id: 'line',
      q: '看随时间怎么变化？',
      sub: '淡旺季、增长率、周期波动',
      fn: 'plt.plot(x, y)',
      title: '折线图（Line Chart）',
      msg: '<b>适用场景：</b>横轴是有先后顺序的时间（月份、年份、日期），纵轴是连续数值。<br><b>苹果数据举例：</b>1–12 月总销量走势，一眼看出夏季淡季、双十一旺季。<br><b>别用错：</b>如果横轴是“东/南/西/北”四个无顺序的地区，不要连成折线！',
      code: 'monthly = df.groupby("month")["sales"].sum()\nplt.plot(monthly.index, monthly.values, marker="o")',
      svg: `<svg viewBox="0 0 280 160" width="100%">
        <line x1="34" y1="130" x2="260" y2="130" stroke="#999" stroke-width="1.2"/>
        <line x1="34" y1="20" x2="34" y2="130" stroke="#999" stroke-width="1.2"/>
        <polyline fill="none" stroke="#3b5bdb" stroke-width="2.6" points="48,62 68,68 88,88 108,98 128,104 148,112 168,114 188,106 208,82 228,55 248,32"/>
        ${[[48,62],[68,68],[88,88],[108,98],[128,104],[148,112],[168,114],[188,106],[208,82],[228,55],[248,32]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.6" fill="#3b5bdb"/>`).join('')}
        <text x="148" y="150" text-anchor="middle" font-size="11" fill="#666">Month (Time)</text>
        <text x="148" y="14" text-anchor="middle" font-size="12" font-weight="700" fill="#1e222d">plt.plot — Trend over Time</text>
      </svg>`,
    },
    {
      id: 'bar',
      q: '比不同类别谁高谁低？',
      sub: '地区排名、品种对比、渠道占比',
      fn: 'plt.bar / plt.barh',
      title: '柱状图（Bar Chart）',
      msg: '<b>适用场景：</b>横轴是离散类别（地区、品种、专业），纵轴是各类的总和、均值或人数。<br><b>苹果数据举例：</b>对比 East / North / South / West 四个地区的总销售额。<br><b>小习惯：</b>先 <code>sort_values()</code> 排好序再画柱子，谁第一谁垫底一目了然。',
      code: 'reg = df.groupby("region")["revenue"].sum().sort_values()\nplt.barh(reg.index, reg.values, color="#2f9e44")',
      svg: `<svg viewBox="0 0 280 160" width="100%">
        <line x1="34" y1="130" x2="260" y2="130" stroke="#999" stroke-width="1.2"/>
        <line x1="34" y1="20" x2="34" y2="130" stroke="#999" stroke-width="1.2"/>
        <rect x="52" y="38" width="36" height="92" rx="4" fill="#3b5bdb"/>
        <rect x="104" y="56" width="36" height="74" rx="4" fill="#2f9e44"/>
        <rect x="156" y="70" width="36" height="60" rx="4" fill="#f08c00"/>
        <rect x="208" y="88" width="36" height="42" rx="4" fill="#ae3ec9"/>
        <text x="70" y="146" text-anchor="middle" font-size="10.5" fill="#555">East</text>
        <text x="122" y="146" text-anchor="middle" font-size="10.5" fill="#555">North</text>
        <text x="174" y="146" text-anchor="middle" font-size="10.5" fill="#555">South</text>
        <text x="226" y="146" text-anchor="middle" font-size="10.5" fill="#555">West</text>
        <text x="148" y="14" text-anchor="middle" font-size="12" font-weight="700" fill="#1e222d">plt.bar — Compare Categories</text>
      </svg>`,
    },
    {
      id: 'scatter',
      q: '看两个数值有没有关系？',
      sub: '正相关、负相关、分群趋势',
      fn: 'plt.scatter(x, y)',
      title: '散点图（Scatter Plot）',
      msg: '<b>适用场景：</b>x 和 y 都是连续数值，想看它们是“同升同降”还是“此消彼长”。<br><b>苹果数据举例：</b>横轴单价 <code>price</code>、纵轴销量 <code>sales</code>，再用颜色标出是否促销。<br><b>衔接统计课：</b>做相关分析和一元回归前，第一步永远是先画散点图看是不是直线关系！',
      code: 'plt.scatter(df["price"], df["sales"], alpha=0.75)',
      svg: `<svg viewBox="0 0 280 160" width="100%">
        <line x1="34" y1="130" x2="260" y2="130" stroke="#999" stroke-width="1.2"/>
        <line x1="34" y1="20" x2="34" y2="130" stroke="#999" stroke-width="1.2"/>
        ${[[62,46,'#e03131'],[76,54,'#e03131'],[95,60,'#e03131'],[118,72,'#e03131'],[146,84,'#e03131'],[182,92,'#e03131'],
           [72,72,'#3b5bdb'],[92,82,'#3b5bdb'],[115,90,'#3b5bdb'],[142,98,'#3b5bdb'],[170,108,'#3b5bdb'],[205,114,'#3b5bdb'],[232,120,'#3b5bdb']]
           .map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="4.5" fill="${c}" fill-opacity="0.78"/>`).join('')}
        <text x="148" y="150" text-anchor="middle" font-size="11" fill="#666">Price vs Sales</text>
        <text x="148" y="14" text-anchor="middle" font-size="12" font-weight="700" fill="#1e222d">plt.scatter — Relationship</text>
      </svg>`,
    },
    {
      id: 'box',
      q: '看数据分布和异常值？',
      sub: '中位数、波动跨度、极端爆单',
      fn: 'plt.boxplot(groups)',
      title: '箱线图（Box Plot）',
      msg: '<b>适用场景：</b>比较几组数据的<b>分布形态</b>（中位数在哪、数据分散还是集中、有没有离群异常值）。<br><b>苹果数据举例：</b>对比 4 个地区的月销量箱线图，立刻揪出双十一的异常爆单点。<br><b>衔接统计课：</b>做方差分析（ANOVA）前，常画分组箱线图检查各组方差是否差不多。',
      code: 'groups = [df[df["region"]==r]["sales"] for r in regs]\nplt.boxplot(groups)',
      svg: `<svg viewBox="0 0 280 160" width="100%">
        <line x1="34" y1="130" x2="260" y2="130" stroke="#999" stroke-width="1.2"/>
        <line x1="34" y1="20" x2="34" y2="130" stroke="#999" stroke-width="1.2"/>
        <line x1="88" y1="44" x2="88" y2="112" stroke="#3b5bdb" stroke-width="2"/>
        <rect x="68" y="62" width="40" height="36" fill="#dbe4ff" stroke="#3b5bdb" stroke-width="2"/>
        <line x1="68" y1="78" x2="108" y2="78" stroke="#e03131" stroke-width="2.5"/>
        <circle cx="88" cy="28" r="4" fill="none" stroke="#e03131" stroke-width="2"/>
        <line x1="188" y1="60" x2="188" y2="120" stroke="#2f9e44" stroke-width="2"/>
        <rect x="168" y="76" width="40" height="30" fill="#d3f9d8" stroke="#2f9e44" stroke-width="2"/>
        <line x1="168" y1="92" x2="208" y2="92" stroke="#e03131" stroke-width="2.5"/>
        <text x="88" y="146" text-anchor="middle" font-size="10.5" fill="#555">Group A</text>
        <text x="188" y="146" text-anchor="middle" font-size="10.5" fill="#555">Group B</text>
        <text x="148" y="14" text-anchor="middle" font-size="12" font-weight="700" fill="#1e222d">plt.boxplot — Spread &amp; Outliers</text>
      </svg>`,
    },
  ];
  const grid = $('#pickGrid');
  const sel = id => {
    const c = cards.find(x => x.id === id);
    $$('.pick-card', grid).forEach(el => el.classList.toggle('sel', el.dataset.id === id));
    $('#pickSvg').innerHTML = c.svg;
    $('#pickMsg').innerHTML = `<b>${c.title}</b><br>${c.msg}`;
    $('#pickCode').innerHTML = codeHTML(c.code);
  };
  cards.forEach(c => {
    const b = hel('button', { class: 'pick-card', 'data-id': c.id, onclick: () => sel(c.id) },
      `<div class="pk-q">${c.q}</div><div class="pk-sub">${c.sub}</div><span class="pk-fn">${c.fn}</span>`, grid);
    return b;
  });
  sel('line');
})();

PyRunner($('#r1'), {
  title: 'first_plot.py  ·  第 1 格（共享变量，按顺序运行）',
  group: 'L12',
  code: `
import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("apple_sales.csv")
print("数据维度：", df.shape)
print(df.head(4))

# 3 行代码画出第一张图：全年 12 个月总销量
monthly = df.groupby("month")["sales"].sum()
plt.figure(figsize=(6.5, 3.6))
plt.plot(monthly.index, monthly.values, marker="o")
plt.title("Monthly Apple Sales (First Plot)")
plt.xlabel("Month")
plt.ylabel("Total Sales (kg)")
`,
});

/* ================= §2 折线图 plt.plot 交互样式配置器 ================= */
(() => {
  const monthly = [];
  for (let m = 1; m <= 12; m++) {
    monthly.push({ m, sales: St.sum(APPLE_SALES.filter(r => r.month === m).map(r => r.sales)) });
  }
  const avg = St.mean(monthly.map(d => d.sales));
  const peak = monthly.reduce((a, b) => (b.sales > a.sales ? b : a));
  const trough = monthly.reduce((a, b) => (b.sales < a.sales ? b : a));

  const draw = () => {
    const mk = $('#lnMarker').value;
    const ls = $('#lnStyle').value;
    const col = $('#lnColor').value;
    const grid = $('#lnGrid').checked;
    const showMean = $('#lnMean').checked;

    const W = 440, H = 230, pad = { l: 48, r: 18, t: 28, b: 34 };
    const iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
    const yMin = 400, yMax = Math.ceil(peak.sales / 100) * 100 + 100;
    const sx = m => pad.l + ((m - 1) / 11) * iw;
    const sy = v => pad.t + ih - ((v - yMin) / (yMax - yMin)) * ih;
    const dash = ls === '--' ? '7,4' : ls === ':' ? '2,4' : '';

    let svg = `<svg viewBox="0 0 ${W} ${H}" width="100%">`;
    if (grid) {
      for (let v = yMin; v <= yMax; v += 300) {
        svg += `<line x1="${pad.l}" y1="${sy(v)}" x2="${W - pad.r}" y2="${sy(v)}" stroke="#e6e4dc" stroke-dasharray="3,3"/>`;
      }
    }
    svg += `<line x1="${pad.l}" y1="${H - pad.b}" x2="${W - pad.r}" y2="${H - pad.b}" stroke="#888"/>`;
    svg += `<line x1="${pad.l}" y1="${pad.t}" x2="${pad.l}" y2="${H - pad.b}" stroke="#888"/>`;
    for (let v = yMin; v <= yMax; v += 300) {
      svg += `<text x="${pad.l - 6}" y="${sy(v) + 4}" text-anchor="end" font-size="10.5" fill="#666">${v}</text>`;
    }
    for (let m = 1; m <= 12; m++) {
      svg += `<text x="${sx(m)}" y="${H - pad.b + 15}" text-anchor="middle" font-size="10.5" fill="#666">${m}</text>`;
    }
    if (showMean) {
      svg += `<line x1="${pad.l}" y1="${sy(avg)}" x2="${W - pad.r}" y2="${sy(avg)}" stroke="#868e96" stroke-width="1.6" stroke-dasharray="6,4"/>`;
      svg += `<text x="${W - pad.r - 4}" y="${sy(avg) - 5}" text-anchor="end" font-size="10.5" fill="#555">Mean = ${Math.round(avg)}</text>`;
    }
    const pts = monthly.map(d => `${sx(d.m).toFixed(1)},${sy(d.sales).toFixed(1)}`).join(' ');
    svg += `<polyline fill="none" stroke="${col}" stroke-width="2.6" ${dash ? `stroke-dasharray="${dash}"` : ''} points="${pts}"/>`;
    if (mk) {
      monthly.forEach(d => {
        const x = sx(d.m), y = sy(d.sales);
        if (mk === 'o') svg += `<circle cx="${x}" cy="${y}" r="4.2" fill="#fff" stroke="${col}" stroke-width="2.2"/>`;
        else if (mk === 's') svg += `<rect x="${x - 3.8}" y="${y - 3.8}" width="7.6" height="7.6" fill="#fff" stroke="${col}" stroke-width="2"/>`;
        else if (mk === '^') svg += `<polygon points="${x},${y - 4.8} ${x - 4.4},${y + 3.8} ${x + 4.4},${y + 3.8}" fill="#fff" stroke="${col}" stroke-width="2"/>`;
      });
    }
    svg += `<text x="${W / 2}" y="17" text-anchor="middle" font-size="12.5" font-weight="700" fill="#1e222d">Monthly Apple Sales Trend</text>`;
    svg += `<text x="${W / 2}" y="${H - 4}" text-anchor="middle" font-size="11" fill="#555">Month</text>`;
    svg += '</svg>';
    $('#lnStage').innerHTML = svg;

    const mkArg = mk ? `, marker="${mk}"` : '';
    const lines = [
      `plt.plot(monthly.index, monthly.values,`,
      `         color="${col}", linestyle="${ls}"${mkArg},`,
      `         linewidth=2, label="Monthly Sales")`,
    ];
    if (showMean) lines.push(`plt.axhline(monthly.mean(), color="gray", linestyle="--", label="Annual Mean")`);
    lines.push(`plt.xticks(range(1, 13))`);
    if (grid) lines.push(`plt.grid(True, linestyle="--", alpha=0.4)`);
    lines.push(`plt.legend()`);
    $('#lnCode').innerHTML = codeHTML(lines.join('\n'));
    $('#lnMsg').innerHTML = `从图上一眼看出季节规律：<b>${peak.m} 月</b>是全年峰值（<b>${peak.sales}</b>），<b>${trough.m} 月</b>是夏季低谷（<b>${trough.sales}</b>），全年平均每月约 <b>${Math.round(avg)}</b>。`;
  };
  ['#lnMarker', '#lnStyle', '#lnColor', '#lnGrid', '#lnMean'].forEach(s => $(s).addEventListener('change', draw));
  draw();
})();

PyRunner($('#r2'), {
  title: 'line_trend.py  ·  第 2 格',
  group: 'L12',
  code: `
monthly = df.groupby("month")["sales"].sum()

plt.figure(figsize=(7.5, 4))
plt.plot(monthly.index, monthly.values,
         color="#3b5bdb", marker="o", linestyle="-", linewidth=2,
         label="Monthly Sales")
plt.axhline(monthly.mean(), color="#868e96", linestyle="--",
            label=f"Mean ({monthly.mean():.0f})")

plt.title("2025 Monthly Apple Sales Trend", fontsize=13)
plt.xlabel("Month")
plt.ylabel("Total Sales (kg)")
plt.xticks(range(1, 13))
plt.grid(True, linestyle="--", alpha=0.4)
plt.legend()
`,
});

/* ================= §3 柱状图 plt.bar / plt.barh 交互预览 ================= */
(() => {
  const palette = ['#3b5bdb', '#2f9e44', '#f08c00', '#ae3ec9'];
  const draw = () => {
    const grp = $('#brGroup').value;
    const met = $('#brMetric').value;
    const dir = $('#brDir').value;
    const doSort = $('#brSort').checked;
    const doLab = $('#brLab').checked;

    const cats = grp === 'region' ? REGIONS : VARIETIES;
    let items = cats.map(c => ({
      name: c,
      val: Math.round(St.sum(APPLE_SALES.filter(r => r[grp] === c).map(r => r[met]))),
    }));
    if (doSort) items.sort((a, b) => (dir === 'h' ? a.val - b.val : b.val - a.val));

    const maxV = Math.max(...items.map(d => d.val)) * 1.16;
    const W = 440, H = 225;
    let svg = `<svg viewBox="0 0 ${W} ${H}" width="100%">`;
    if (dir === 'v') {
      const pad = { l: 54, r: 18, t: 28, b: 34 };
      const iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
      svg += `<line x1="${pad.l}" y1="${H - pad.b}" x2="${W - pad.r}" y2="${H - pad.b}" stroke="#888"/>`;
      svg += `<line x1="${pad.l}" y1="${pad.t}" x2="${pad.l}" y2="${H - pad.b}" stroke="#888"/>`;
      const bw = Math.min(54, (iw / items.length) * 0.56);
      items.forEach((d, i) => {
        const cx = pad.l + (i + 0.5) * (iw / items.length);
        const bh = (d.val / maxV) * ih;
        const y = H - pad.b - bh;
        svg += `<rect x="${cx - bw / 2}" y="${y}" width="${bw}" height="${bh}" rx="4" fill="${palette[i % palette.length]}" fill-opacity="0.88"/>`;
        svg += `<text x="${cx}" y="${H - pad.b + 16}" text-anchor="middle" font-size="11.5" fill="#333">${d.name}</text>`;
        if (doLab) svg += `<text x="${cx}" y="${y - 5}" text-anchor="middle" font-size="11" font-weight="700" fill="#1e222d">${d.val.toLocaleString()}</text>`;
      });
    } else {
      const pad = { l: 82, r: 58, t: 28, b: 28 };
      const iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
      svg += `<line x1="${pad.l}" y1="${H - pad.b}" x2="${W - pad.r}" y2="${H - pad.b}" stroke="#888"/>`;
      svg += `<line x1="${pad.l}" y1="${pad.t}" x2="${pad.l}" y2="${H - pad.b}" stroke="#888"/>`;
      const bh = Math.min(32, (ih / items.length) * 0.62);
      // 横向柱图让最大值画在最上方
      items.slice().reverse().forEach((d, i) => {
        const cy = pad.t + (i + 0.5) * (ih / items.length);
        const bw = (d.val / maxV) * iw;
        svg += `<rect x="${pad.l}" y="${cy - bh / 2}" width="${bw}" height="${bh}" rx="4" fill="${palette[i % palette.length]}" fill-opacity="0.88"/>`;
        svg += `<text x="${pad.l - 8}" y="${cy + 4}" text-anchor="end" font-size="11.5" fill="#333">${d.name}</text>`;
        if (doLab) svg += `<text x="${pad.l + bw + 6}" y="${cy + 4}" font-size="11" font-weight="700" fill="#1e222d">${d.val.toLocaleString()}</text>`;
      });
    }
    svg += `<text x="${W / 2}" y="17" text-anchor="middle" font-size="12.5" font-weight="700" fill="#1e222d">Total ${met} by ${grp}</text></svg>`;
    $('#brStage').innerHTML = svg;

    const sortStr = doSort ? (dir === 'h' ? '.sort_values()' : '.sort_values(ascending=False)') : '';
    const fn = dir === 'h' ? 'plt.barh' : 'plt.bar';
    const lines = [
      `s = df.groupby("${grp}")["${met}"].sum()${sortStr}`,
      `${fn}(s.index, s.values, color="#3b5bdb")`,
    ];
    if (doLab) {
      lines.push(dir === 'h'
        ? `for i, v in enumerate(s.values):\n    plt.text(v, i, f" {v:,.0f}", va="center")`
        : `for i, v in enumerate(s.values):\n    plt.text(i, v, f"{v:,.0f}", ha="center", va="bottom")`);
    }
    $('#brCode').innerHTML = codeHTML(lines.join('\n'));
    const top = items.reduce((a, b) => (b.val > a.val ? b : a));
    $('#brMsg').innerHTML = `当前最高的是 <b>${top.name}</b>（${met} = <b>${top.val.toLocaleString()}</b>）。${dir === 'h' ? '横向 <code>plt.barh</code> 更适合放长标签（如 Honeycrisp）和做排行榜。' : '竖向 <code>plt.bar</code> 最常见，适合 3–6 个短标签对比。'}`;
  };
  ['#brGroup', '#brMetric', '#brDir', '#brSort', '#brLab'].forEach(s => $(s).addEventListener('change', draw));
  draw();
})();

PyRunner($('#r3'), {
  title: 'bar_groupby.py  ·  第 3 格',
  group: 'L12',
  code: `
# 1. 各地区总销售额：横向柱状图 + 数值标注
reg_rev = df.groupby("region")["revenue"].sum().sort_values()

plt.figure(figsize=(6.8, 3.6))
plt.barh(reg_rev.index, reg_rev.values, color="#2f9e44", alpha=0.85)
for i, v in enumerate(reg_rev.values):
    plt.text(v + 600, i, f"{v:,.0f}", va="center", fontsize=10)
plt.xlim(0, reg_rev.max() * 1.18)
plt.title("Total Revenue by Region")
plt.xlabel("Revenue (CNY)")
plt.ylabel("Region")

# 2. 各品种总销售额：竖向柱状图
var_rev = df.groupby("variety")["revenue"].sum().sort_values(ascending=False)
plt.figure(figsize=(6.2, 3.6))
plt.bar(var_rev.index, var_rev.values, color=["#3b5bdb", "#f08c00", "#ae3ec9"], width=0.55)
for i, v in enumerate(var_rev.values):
    plt.text(i, v + 800, f"{v:,.0f}", ha="center", fontsize=10)
plt.ylim(0, var_rev.max() * 1.16)
plt.title("Total Revenue by Apple Variety")
plt.xlabel("Variety")
plt.ylabel("Revenue (CNY)")
`,
});

/* ================= §4 散点图 plt.scatter 交互探索 ================= */
(() => {
  const draw = () => {
    const flt = $('#scFilter').value;
    const alpha = +$('#scAlpha').value;
    const sz = +$('#scSize').value;
    $('#scAlphaVal').textContent = alpha.toFixed(2);
    $('#scSizeVal').textContent = String(sz);

    const sub = flt === 'all' ? APPLE_SALES : APPLE_SALES.filter(r => String(r.promo) === flt);
    const rVal = St.corr(sub.map(d => d.price), sub.map(d => d.sales));
    const m0 = St.mean(APPLE_SALES.filter(d => d.promo === 0).map(d => d.sales));
    const m1 = St.mean(APPLE_SALES.filter(d => d.promo === 1).map(d => d.sales));

    $('#scStats').innerHTML = table(null, {
      head: ['指标', '数值'],
      rows: [
        ['当前样本数', `${sub.length} 条`],
        ['单价–销量相关 r', fmt(rVal, 3)],
        ['促销组均销量', `${fmt(m1, 1)} kg`],
        ['未促销均销量', `${fmt(m0, 1)} kg`],
      ],
    });

    const W = 450, H = 250, pad = { l: 48, r: 20, t: 28, b: 36 };
    const iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
    const xMin = 4.5, xMax = 12.2, yMin = 80, yMax = 620;
    const sx = x => pad.l + ((x - xMin) / (xMax - xMin)) * iw;
    const sy = y => pad.t + ih - ((y - yMin) / (yMax - yMin)) * ih;
    const rad = Math.sqrt(sz / Math.PI) * 1.15;

    let svg = `<svg viewBox="0 0 ${W} ${H}" width="100%">`;
    for (let y = 100; y <= 600; y += 100) {
      svg += `<line x1="${pad.l}" y1="${sy(y)}" x2="${W - pad.r}" y2="${sy(y)}" stroke="#eceae2" stroke-dasharray="3,3"/>`;
      svg += `<text x="${pad.l - 6}" y="${sy(y) + 4}" text-anchor="end" font-size="10.5" fill="#666">${y}</text>`;
    }
    for (let x = 5; x <= 12; x += 1) {
      svg += `<text x="${sx(x)}" y="${H - pad.b + 15}" text-anchor="middle" font-size="10.5" fill="#666">${x}</text>`;
    }
    svg += `<line x1="${pad.l}" y1="${H - pad.b}" x2="${W - pad.r}" y2="${H - pad.b}" stroke="#888"/>`;
    svg += `<line x1="${pad.l}" y1="${pad.t}" x2="${pad.l}" y2="${H - pad.b}" stroke="#888"/>`;
    sub.forEach((d, idx) => {
      const col = d.promo === 1 ? '#e03131' : '#3b5bdb';
      svg += `<circle class="sc-dot" data-i="${idx}" cx="${sx(d.price).toFixed(1)}" cy="${sy(d.sales).toFixed(1)}" r="${rad.toFixed(1)}" fill="${col}" fill-opacity="${alpha}" stroke="#fff" stroke-width="0.9"/>`;
    });
    // 图例
    svg += `<circle cx="${W - 135}" cy="20" r="4.5" fill="#e03131"/><text x="${W - 126}" y="24" font-size="11" fill="#333">Promo = 1</text>`;
    svg += `<circle cx="${W - 65}" cy="20" r="4.5" fill="#3b5bdb"/><text x="${W - 56}" y="24" font-size="11" fill="#333">Promo = 0</text>`;
    svg += `<text x="${pad.l + 4}" y="20" font-size="12" font-weight="700" fill="#1e222d">Price vs Sales</text>`;
    svg += `<text x="${W / 2}" y="${H - 4}" text-anchor="middle" font-size="11" fill="#555">Price (CNY / kg)</text>`;
    svg += '</svg>';
    const st = $('#scStage');
    st.innerHTML = svg;
    $$('.sc-dot', st).forEach(el => {
      el.addEventListener('click', () => {
        const d = sub[+el.dataset.i];
        $('#scMsg').innerHTML = `<b>选中样本：</b>第 <b>${d.month}</b> 月 · <b>${d.region}</b> · <b>${d.variety}</b><br>` +
          `单价 <code>${d.price}</code> 元 · <b>${d.promo ? '促销 (1)' : '未促销 (0)'}</b> · 销量 <b>${d.sales}</b> kg（销售额 ${d.revenue}）`;
      });
    });
  };
  ['#scFilter', '#scAlpha', '#scSize'].forEach(s => $(s).addEventListener('input', draw));
  draw();
})();

PyRunner($('#r4'), {
  title: 'scatter_promo.py  ·  第 4 格',
  group: 'L12',
  code: `
# 按是否促销分成两组，用不同颜色画在同一张散点图里
no_promo = df[df["promo"] == 0]
is_promo = df[df["promo"] == 1]

plt.figure(figsize=(7, 4.2))
plt.scatter(no_promo["price"], no_promo["sales"],
            color="#3b5bdb", alpha=0.75, s=60, label="No Promo (0)")
plt.scatter(is_promo["price"], is_promo["sales"],
            color="#e03131", alpha=0.75, s=60, label="Promo (1)")

plt.title("Apple Price vs Sales (Colored by Promotion)")
plt.xlabel("Price (CNY / kg)")
plt.ylabel("Sales (kg)")
plt.grid(True, linestyle="--", alpha=0.35)
plt.legend()
`,
});

/* ================= §5 箱线图 plt.boxplot 解剖图 + 真实分组对比 ================= */
(() => {
  const parts = {
    outlier: '<b>异常值 / 离群点（Outlier）：</b>超出上下须范围（超过 Q3 + 1.5×IQR 或低于 Q1 − 1.5×IQR）的极端点，在图上用单独的圆圈标出。比如双十一东区爆单点！',
    upper: '<b>上须（Upper Whisker）：</b>非异常值里的最大值（最高不超过 Q3 + 1.5×IQR）。须越长，说明高分段拉得越开。',
    box: '<b>箱体（Q1 到 Q3）：</b>下边是 25% 分位数（Q1），上边是 75% 分位数（Q3），箱体高度叫 <b>四分位距 IQR = Q3 − Q1</b>，装下了中间 50% 的数据。箱子越扁，数据越集中稳定。',
    median: '<b>中位数线（Median / Q2）：</b>把数据一分为二的“正中间水平”，不怕极端大值或小值干扰。',
    lower: '<b>下须（Lower Whisker）：</b>非异常值里的最小值（最低不低于 Q1 − 1.5×IQR）。',
  };
  const ana = $('#bpAnatomy');
  ana.innerHTML = `<svg viewBox="0 0 260 210" width="100%">
    <text x="130" y="16" text-anchor="middle" font-size="12" font-weight="700" fill="#1e222d">箱线图各部位（点击查看）</text>
    <g class="bp-part" data-p="outlier">
      <circle cx="95" cy="36" r="5.5" fill="#fff5f5" stroke="#e03131" stroke-width="2.2"/>
      <text x="115" y="40" font-size="11.5" fill="#e03131" font-weight="700">← 异常值 (Outlier)</text>
    </g>
    <g class="bp-part" data-p="upper">
      <line x1="78" y1="62" x2="112" y2="62" stroke="#3b5bdb" stroke-width="2.4"/>
      <line x1="95" y1="62" x2="95" y2="90" stroke="#3b5bdb" stroke-width="2" stroke-dasharray="4,3"/>
      <text x="122" y="66" font-size="11.5" fill="#333">← 上须 (Max 非异常)</text>
    </g>
    <g class="bp-part" data-p="box">
      <rect x="65" y="90" width="60" height="62" rx="3" fill="#dbe4ff" stroke="#3b5bdb" stroke-width="2.2"/>
      <text x="134" y="102" font-size="11" fill="#3b5bdb" font-weight="700">Q3 (75%)</text>
      <text x="134" y="150" font-size="11" fill="#3b5bdb" font-weight="700">Q1 (25%)</text>
    </g>
    <g class="bp-part" data-p="median">
      <line x1="65" y1="120" x2="125" y2="120" stroke="#e03131" stroke-width="3.2"/>
      <text x="134" y="124" font-size="11.5" fill="#e03131" font-weight="700">← 中位数 (Median)</text>
    </g>
    <g class="bp-part" data-p="lower">
      <line x1="95" y1="152" x2="95" y2="184" stroke="#3b5bdb" stroke-width="2" stroke-dasharray="4,3"/>
      <line x1="78" y1="184" x2="112" y2="184" stroke="#3b5bdb" stroke-width="2.4"/>
      <text x="122" y="188" font-size="11.5" fill="#333">← 下须 (Min 非异常)</text>
    </g>
  </svg>`;
  $$('.bp-part', ana).forEach(g => {
    g.addEventListener('click', () => {
      $$('.bp-part', ana).forEach(x => x.classList.remove('sel'));
      g.classList.add('sel');
      $('#bpPartMsg').innerHTML = parts[g.dataset.p];
    });
  });

  const drawBox = () => {
    const dim = $('#bpDim').value;
    const cats = dim === 'region' ? REGIONS : VARIETIES;
    const stats = cats.map(c => ({ name: c, ...St.boxStats(APPLE_SALES.filter(r => r[dim] === c).map(r => r.sales)) }));
    const W = 430, H = 220, pad = { l: 46, r: 16, t: 26, b: 32 };
    const iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
    const yMin = 80, yMax = 620;
    const sy = v => pad.t + ih - ((v - yMin) / (yMax - yMin)) * ih;
    const cols = ['#3b5bdb', '#2f9e44', '#f08c00', '#ae3ec9'];

    let svg = `<svg viewBox="0 0 ${W} ${H}" width="100%">`;
    for (let y = 100; y <= 600; y += 100) {
      svg += `<line x1="${pad.l}" y1="${sy(y)}" x2="${W - pad.r}" y2="${sy(y)}" stroke="#eceae2" stroke-dasharray="3,3"/>`;
      svg += `<text x="${pad.l - 6}" y="${sy(y) + 4}" text-anchor="end" font-size="10.5" fill="#666">${y}</text>`;
    }
    svg += `<line x1="${pad.l}" y1="${H - pad.b}" x2="${W - pad.r}" y2="${H - pad.b}" stroke="#888"/>`;
    svg += `<line x1="${pad.l}" y1="${pad.t}" x2="${pad.l}" y2="${H - pad.b}" stroke="#888"/>`;
    stats.forEach((s, i) => {
      const cx = pad.l + (i + 0.5) * (iw / stats.length);
      const col = cols[i % cols.length];
      svg += `<line x1="${cx}" y1="${sy(s.hi)}" x2="${cx}" y2="${sy(s.lo)}" stroke="${col}" stroke-width="1.8"/>`;
      svg += `<line x1="${cx - 12}" y1="${sy(s.hi)}" x2="${cx + 12}" y2="${sy(s.hi)}" stroke="${col}" stroke-width="2"/>`;
      svg += `<line x1="${cx - 12}" y1="${sy(s.lo)}" x2="${cx + 12}" y2="${sy(s.lo)}" stroke="${col}" stroke-width="2"/>`;
      svg += `<rect x="${cx - 20}" y="${sy(s.q3)}" width="40" height="${Math.max(2, sy(s.q1) - sy(s.q3))}" fill="${col}" fill-opacity="0.18" stroke="${col}" stroke-width="2"/>`;
      svg += `<line x1="${cx - 20}" y1="${sy(s.median)}" x2="${cx + 20}" y2="${sy(s.median)}" stroke="#e03131" stroke-width="2.6"/>`;
      [...s.outliers, ...s.extremes].forEach(ov => {
        svg += `<circle cx="${cx}" cy="${sy(ov)}" r="4.2" fill="#fff5f5" stroke="#e03131" stroke-width="2"/>`;
      });
      svg += `<text x="${cx}" y="${H - pad.b + 16}" text-anchor="middle" font-size="11.5" fill="#333">${s.name}</text>`;
    });
    svg += `<text x="${W / 2}" y="16" text-anchor="middle" font-size="12" font-weight="700" fill="#1e222d">Sales Distribution by ${dim}</text></svg>`;
    $('#bpStage').innerHTML = svg;
    const outCnt = stats.reduce((s, d) => s + d.outliers.length + d.extremes.length, 0);
    const bestMed = stats.reduce((a, b) => (b.median > a.median ? b : a));
    $('#bpStatMsg').className = 'msg ok';
    $('#bpStatMsg').innerHTML = `按 <b>${dim}</b> 对比：中位数最高的是 <b>${bestMed.name}</b>（中位数 ${fmt(bestMed.median, 1)} kg）；共检测到 <b>${outCnt}</b> 个高销量异常值（红圈）。`;
  };
  $('#bpDim').addEventListener('change', drawBox);
  drawBox();
})();

PyRunner($('#r5'), {
  title: 'boxplot_region.py  ·  第 5 格',
  group: 'L12',
  code: `
# 按地区拆成 4 组销量，画出箱线图对比分布与异常值
regions = ["East", "North", "South", "West"]
groups = [df[df["region"] == r]["sales"] for r in regions]

fig, ax = plt.subplots(figsize=(6.8, 4))
ax.boxplot(groups, patch_artist=True,
           boxprops=dict(facecolor="#dbe4ff", color="#3b5bdb"),
           medianprops=dict(color="#e03131", linewidth=2))
ax.set_xticklabels(regions)
ax.set_title("Apple Sales Distribution by Region")
ax.set_xlabel("Region")
ax.set_ylabel("Sales (kg)")
ax.grid(True, axis="y", linestyle="--", alpha=0.4)
`,
});

/* ================= §6 多子图、本地中文配置与 savefig ================= */
(() => {
  const upd = () => {
    const lay = $('#subLayout').value;
    const os = $('#osPick').value;
    const is12 = lay === '12';
    $('#subPreview').innerHTML = `
      <div class="sub-grid" style="grid-template-columns:${is12 ? '1fr 1fr' : '1fr'}">
        <div class="sub-cell"><div class="sub-tag">axes[0]</div><div class="muted" style="font-size:13px">图 1：月度销量折线图</div></div>
        <div class="sub-cell"><div class="sub-tag">axes[1]</div><div class="muted" style="font-size:13px">图 2：地区销售额柱状图</div></div>
      </div>
      <div class="msg info" style="margin-top:8px"><code>fig, axes = plt.subplots(${is12 ? '1, 2, figsize=(10, 4)' : '2, 1, figsize=(6.5, 7)'})</code><br>
      用 <code>axes[0]</code> 和 <code>axes[1]</code> 分别往两个格子里画图，互不干扰。</div>`;
    const fontLine = os === 'win'
      ? `plt.rcParams["font.sans-serif"] = ["SimHei", "Microsoft YaHei"]  # Windows 中文字体`
      : `plt.rcParams["font.sans-serif"] = ["PingFang SC", "Arial Unicode MS"]  # macOS 中文字体`;
    const code = [
      `import matplotlib.pyplot as plt`,
      ``,
      `# 1. 本地电脑防中文乱码（两行固定套路）`,
      fontLine,
      `plt.rcParams["axes.unicode_minus"] = False  # 解决负号 '-' 显示为方块`,
      ``,
      `# 2. 创建 ${is12 ? '1 行 2 列' : '2 行 1 列'}子图`,
      `fig, axes = plt.subplots(${is12 ? '1, 2, figsize=(10, 4)' : '2, 1, figsize=(6.5, 7)'})`,
      `axes[0].plot(monthly.index, monthly.values, marker="o")`,
      `axes[1].bar(reg_rev.index, reg_rev.values)`,
      `plt.tight_layout()`,
      ``,
      `# 3. 先高清存图，再弹窗显示！`,
      `plt.savefig("apple_report.png", dpi=150, bbox_inches="tight")`,
      `plt.show()`,
    ].join('\n');
    $('#osCode').innerHTML = codeHTML(code);
  };
  $('#subLayout').addEventListener('change', upd);
  $('#osPick').addEventListener('change', upd);
  upd();
})();

PyRunner($('#r6'), {
  title: 'subplots_savefig.py  ·  第 6 格',
  group: 'L12',
  code: `
import os

monthly = df.groupby("month")["sales"].sum()
reg_rev = df.groupby("region")["revenue"].sum().sort_values(ascending=False)

# 一图两子图：1 行 2 列
fig, axes = plt.subplots(1, 2, figsize=(10, 4))

axes[0].plot(monthly.index, monthly.values, marker="o", color="#3b5bdb")
axes[0].set_title("Monthly Sales Trend")
axes[0].set_xlabel("Month")
axes[0].set_ylabel("Sales (kg)")
axes[0].set_xticks(range(1, 13))
axes[0].grid(True, linestyle="--", alpha=0.4)

axes[1].bar(reg_rev.index, reg_rev.values, color="#2f9e44", alpha=0.85)
axes[1].set_title("Total Revenue by Region")
axes[1].set_xlabel("Region")
axes[1].set_ylabel("Revenue (CNY)")

fig.suptitle("Apple Annual Sales Overview", fontsize=13, fontweight="bold")
plt.tight_layout()

# 高清存图：dpi=150, bbox_inches="tight" 防止裁切标题
plt.savefig("apple_overview.png", dpi=150, bbox_inches="tight")
print("存图成功！文件大小：", os.path.getsize("apple_overview.png"), "字节")
`,
});

/* ================= 练习题 L12E1 – L12E5 ================= */
Quiz.sort($('#e1Box'), {
  zones: [
    { id: 'line', label: '折线图 plt.plot', cls: 'a' },
    { id: 'bar', label: '柱状图 plt.bar', cls: 'b' },
    { id: 'scatter', label: '散点图 plt.scatter', cls: 'c' },
    { id: 'box', label: '箱线图 plt.boxplot', cls: 'd' },
  ],
  items: [
    { text: '看 1–12 月苹果总销量的淡旺季走势', zone: 'line' },
    { text: '追踪过去 10 年某城市房价的年度变化', zone: 'line' },
    { text: '对比 4 个地区全年总销售额谁排第一', zone: 'bar' },
    { text: '比较 Fuji / Gala / Honeycrisp 三个品种的总销量', zone: 'bar' },
    { text: '探索苹果单价与销量之间是否存在负相关', zone: 'scatter' },
    { text: '观察每周学习时长与期末成绩的相关关系', zone: 'scatter' },
    { text: '检查 4 个地区销量的中位数、波动跨度与极端爆单点', zone: 'box' },
    { text: '排查某列消费数据里有没有离群异常值', zone: 'box' },
  ],
  prog: 'L12E1',
});

Quiz.tf($('#e2Box'), [
  { s: '在本地电脑配置中文字体后，加上 <code>plt.rcParams["axes.unicode_minus"] = False</code> 是为了防止坐标轴上的负号显示成方块。', a: true, why: '完全正确！中文字体常缺少标准 Unicode 负号字符，设为 False 后会改用普通连字符显示负号。' },
  { s: '在本地 Python 脚本里，应该先写 <code>plt.show()</code>，看完图满意后再写 <code>plt.savefig("out.png")</code>。', a: false, why: '顺序反了！plt.show() 展示完毕会清空当前画布，写在后面的 savefig() 会存出一张全白空图。务必先 savefig 再 show。' },
  { s: '存图时加上 <code>bbox_inches="tight"</code> 可以自动裁紧边距，防止长标题或坐标轴文字被裁掉。', a: true, why: '对！配合 dpi=150（或 300）是课程报告存图的黄金组合。' },
  { s: '只要调用了 <code>plt.legend()</code>，就算 <code>plt.plot()</code> 里没写 <code>label=...</code>，matplotlib 也会自动帮我生成图例名称。', a: false, why: '不会自动生成。必须在 plot / bar / scatter 里写上 label="名称"，plt.legend() 才知道图例里该写什么。' },
  { s: '想把 2 张关联图并排放在一张画布里，可以用 <code>fig, axes = plt.subplots(1, 2)</code>，再用 <code>axes[0]</code> 和 <code>axes[1]</code> 分别绘图。', a: true, why: '正确！1 表示 1 行，2 表示 2 列。' },
], 'L12E2');

PyRunner($('#e3Run'), {
  title: 'ex3_monthly_line.py',
  code: `
import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("apple_sales.csv")
# 1. 按 month 分组计算每月总销量 -> monthly
monthly = ...

# 2. 用 fig, ax = plt.subplots(figsize=(7, 4)) 画带圆点标记的折线图
fig, ax = plt.subplots(figsize=(7, 4))
# 在下面补充 ax.plot(...) 以及标题、x/y 轴标签（英文）
`,
  solution: `
import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("apple_sales.csv")
monthly = df.groupby("month")["sales"].sum()

fig, ax = plt.subplots(figsize=(7, 4))
ax.plot(monthly.index, monthly.values, marker="o", color="#3b5bdb", linewidth=2)
ax.set_title("Monthly Apple Sales Trend")
ax.set_xlabel("Month")
ax.set_ylabel("Total Sales (kg)")
ax.set_xticks(range(1, 13))
ax.grid(True, linestyle="--", alpha=0.4)
`,
  pytest: `
import pandas as pd
from matplotlib.axes import Axes
_exp = pd.read_csv("apple_sales.csv").groupby("month")["sales"].sum()
assert isinstance(monthly, pd.Series) and len(monthly) == 12, "monthly 应该是包含 12 个月总销量的 Series"
assert (monthly.sort_index().values == _exp.sort_index().values).all(), "monthly 的月度销量汇总数值不对"
assert isinstance(ax, Axes), "请保留变量名 ax（由 fig, ax = plt.subplots(...) 创建）"
assert len(ax.lines) >= 1, "ax 上还没有折线，请调用 ax.plot(...)"
_y = list(ax.lines[0].get_ydata())
assert len(_y) == 12 and all(abs(a - b) < 1e-6 for a, b in zip(_y, _exp.sort_index().values)), "折线图画出的 12 个月数值与 monthly 不一致"
assert ax.get_title().strip() != "", "请用 ax.set_title(...) 设置图表标题"
assert ax.get_xlabel().strip() != "" and ax.get_ylabel().strip() != "", "请用 ax.set_xlabel 和 ax.set_ylabel 设置坐标轴标签"
`,
  prog: 'L12E3',
});

PyRunner($('#e4Run'), {
  title: 'ex4_region_bar.py',
  code: `
import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("apple_sales.csv")
# 1. 按 region 分组计算总销售额并降序排列 -> reg_rev
reg_rev = ...

# 2. 用 fig, ax = plt.subplots(figsize=(6, 4)) 画柱状图并配齐标题与坐标轴标签
fig, ax = plt.subplots(figsize=(6, 4))
`,
  solution: `
import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("apple_sales.csv")
reg_rev = df.groupby("region")["revenue"].sum().sort_values(ascending=False)

fig, ax = plt.subplots(figsize=(6, 4))
ax.bar(reg_rev.index, reg_rev.values, color="#2f9e44", alpha=0.85)
ax.set_title("Total Revenue by Region")
ax.set_xlabel("Region")
ax.set_ylabel("Total Revenue (CNY)")
`,
  pytest: `
import pandas as pd
from matplotlib.axes import Axes
_exp = pd.read_csv("apple_sales.csv").groupby("region")["revenue"].sum().sort_values(ascending=False)
assert isinstance(reg_rev, pd.Series) and len(reg_rev) == 4, "reg_rev 应该是 4 个地区总销售额的 Series"
assert list(reg_rev.index) == list(_exp.index), "reg_rev 请按总销售额从高到低排序（sort_values(ascending=False)）"
assert all(abs(a - b) < 1e-4 for a, b in zip(reg_rev.values, _exp.values)), "reg_rev 的销售额汇总不对"
assert isinstance(ax, Axes), "请保留变量名 ax"
assert len(ax.patches) >= 4, "ax 上还没有柱子，请调用 ax.bar(...) 或 ax.barh(...)"
_sizes = sorted(max(p.get_height(), p.get_width()) for p in ax.patches[:4])
assert all(abs(a - b) < 1e-2 for a, b in zip(_sizes, sorted(_exp.values))), "柱子的高度/长度与各地区总销售额不匹配"
assert ax.get_title().strip() != "", "请用 ax.set_title(...) 设置标题"
assert ax.get_xlabel().strip() != "" and ax.get_ylabel().strip() != "", "请设置 x 轴和 y 轴标签"
`,
  prog: 'L12E4',
});

PyRunner($('#e5Run'), {
  title: 'ex5_friday_charts.py  ·  Day 15 周五实操',
  code: `
import pandas as pd
import matplotlib.pyplot as plt

# 1. 读入 apple_dirty.csv 并清洗：去重 -> 删 sales 缺失 -> 用中位数补 price -> 重算 revenue
df = pd.read_csv("apple_dirty.csv").drop_duplicates()
df_clean = ...

# 2. 图 1：全年各月总销量折线图，保存为 chart1_trend.png
fig1, ax1 = plt.subplots(figsize=(6.5, 3.6))

# 3. 图 2：各地区总销售额柱状图，保存为 chart2_region.png
fig2, ax2 = plt.subplots(figsize=(6.2, 3.6))

# 4. 图 3：单价 vs 销量散点图，保存为 chart3_scatter.png
fig3, ax3 = plt.subplots(figsize=(6.2, 3.6))
`,
  solution: `
import pandas as pd
import matplotlib.pyplot as plt

# 1. 清洗 apple_dirty.csv
df = pd.read_csv("apple_dirty.csv").drop_duplicates()
df_clean = df.dropna(subset=["sales"]).copy()
df_clean["price"] = df_clean["price"].fillna(df_clean["price"].median())
df_clean["revenue"] = df_clean["price"] * df_clean["sales"]
print("清洗后行数：", len(df_clean))

# 2. 图 1：月度总销量折线图
monthly = df_clean.groupby("month")["sales"].sum()
fig1, ax1 = plt.subplots(figsize=(6.5, 3.6))
ax1.plot(monthly.index, monthly.values, marker="o", color="#3b5bdb")
ax1.set_title("Monthly Apple Sales Trend (Cleaned)")
ax1.set_xlabel("Month")
ax1.set_ylabel("Total Sales (kg)")
ax1.set_xticks(range(1, 13))
ax1.grid(True, linestyle="--", alpha=0.4)
fig1.savefig("chart1_trend.png", dpi=150, bbox_inches="tight")

# 3. 图 2：各地区总销售额柱状图
reg_rev = df_clean.groupby("region")["revenue"].sum().sort_values(ascending=False)
fig2, ax2 = plt.subplots(figsize=(6.2, 3.6))
ax2.bar(reg_rev.index, reg_rev.values, color="#2f9e44", alpha=0.85)
ax2.set_title("Total Revenue by Region (Cleaned)")
ax2.set_xlabel("Region")
ax2.set_ylabel("Revenue (CNY)")
fig2.savefig("chart2_region.png", dpi=150, bbox_inches="tight")

# 4. 图 3：单价 vs 销量散点图
fig3, ax3 = plt.subplots(figsize=(6.2, 3.6))
ax3.scatter(df_clean["price"], df_clean["sales"], color="#e03131", alpha=0.75, s=55)
ax3.set_title("Price vs Sales (Cleaned)")
ax3.set_xlabel("Price (CNY / kg)")
ax3.set_ylabel("Sales (kg)")
ax3.grid(True, linestyle="--", alpha=0.35)
fig3.savefig("chart3_scatter.png", dpi=150, bbox_inches="tight")
`,
  pytest: `
import os
import pandas as pd
from matplotlib.axes import Axes

_raw = pd.read_csv("apple_dirty.csv").drop_duplicates()
_exp = _raw.dropna(subset=["sales"]).copy()
_exp["price"] = _exp["price"].fillna(_exp["price"].median())
_exp["revenue"] = _exp["price"] * _exp["sales"]

assert isinstance(df_clean, pd.DataFrame), "df_clean 应为 DataFrame"
assert len(df_clean) == len(_exp), f"df_clean 行数不对：你得到 {len(df_clean)}，应为 {len(_exp)}（检查去重和 dropna(subset=['sales'])）"
assert df_clean[["price", "sales", "revenue"]].isna().sum().sum() == 0, "df_clean 里 price/sales/revenue 还有缺失值"
assert abs(df_clean["revenue"].sum() - _exp["revenue"].sum()) < 1e-2, "revenue 总和不对，记得用中位数填补 price 后重算 revenue = price * sales"

for name, ax in [("ax1", ax1), ("ax2", ax2), ("ax3", ax3)]:
    assert isinstance(ax, Axes), f"请保留变量名 {name}"
    assert ax.get_title().strip() != "", f"{name} 缺少标题（set_title）"
    assert ax.get_xlabel().strip() != "" and ax.get_ylabel().strip() != "", f"{name} 缺少坐标轴标签（set_xlabel/set_ylabel）"

assert len(ax1.lines) >= 1 and len(ax1.lines[0].get_ydata()) == 12, "图 1（ax1）应画出 12 个月的折线图"
assert len(ax2.patches) >= 4, "图 2（ax2）应画出 4 个地区的柱状图"
assert len(ax3.collections) >= 1, "图 3（ax3）应画出散点图（ax3.scatter）"

for fn in ["chart1_trend.png", "chart2_region.png", "chart3_scatter.png"]:
    assert os.path.exists(fn) and os.path.getsize(fn) > 1000, f"未找到有效的存图文件 {fn}，请调用 savefig('{fn}', ...)"
`,
  prog: 'L12E5',
});
