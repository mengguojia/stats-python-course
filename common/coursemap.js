// coursemap.js — renders the course index: a dotted path of lesson dots + lesson cards grouped in parts,
// plus the 20-day schedule table. Requires core.js.
// parts: [{ title, sub, color, ls: [{ t: title, d: description, days: 'Day 3', src: 'Ch1' }] }]
function CourseMap({ parts, mapSel = '#map', boxSel = '#parts' }) {
  const prog = Progress.get();
  let n = 0, html = '';
  const dots = [];
  parts.forEach(p => {
    html += `<div class="part"><h2 style="color:${p.color}">${p.title}</h2>${p.sub ? `<div class="sub">${p.sub}</div>` : ''}<div class="lessons">`;
    p.ls.forEach(l => {
      n++;
      const solved = Object.keys(prog).filter(k => k.startsWith('L' + n + 'E')).length;
      dots.push({ n, color: p.color, started: solved > 0, t: l.t });
      html += `<a class="lesson" href="lesson${n}.html" style="border-top:4px solid ${p.color}">
        <div class="num" style="color:${p.color}">L${n}</div>
        <span class="st">${solved ? `✓ ${solved}` : ''}</span>
        <b>${l.t}</b><span class="desc">${l.d}</span>
        <span class="days">📅 ${l.days}${l.src ? ' · 📖 ' + l.src : ''}</span></a>`;
    });
    html += '</div></div>';
  });
  $(boxSel).innerHTML = html;

  const svg = $(mapSel);
  const W = 1060, step = (W - 60) / Math.max(dots.length - 1, 1);
  const pts = dots.map((d, i) => [30 + i * step, 60 + Math.sin(i * 0.9) * 28]);
  el('path', { d: 'M' + pts.map(p => p.join(',')).join(' L'), fill: 'none', stroke: '#d8d3c4', 'stroke-width': 4, 'stroke-dasharray': '2 8', 'stroke-linecap': 'round' }, svg);
  dots.forEach((d, i) => {
    const a = el('a', { href: `lesson${d.n}.html` }, svg);
    el('title', {}, a).textContent = `第 ${d.n} 课 · ${d.t}`;
    const g = el('g', { class: 'pop' }, a);
    g.style.animationDelay = (i * 0.06) + 's';
    el('circle', { cx: pts[i][0], cy: pts[i][1], r: 17, fill: d.started ? d.color : '#fff', stroke: d.color, 'stroke-width': 3 }, g);
    const t = el('text', { x: pts[i][0], y: pts[i][1] + 5, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: d.started ? '#fff' : d.color }, g);
    t.textContent = d.n;
  });
}

// days: [{ day: 'Day 3', fri: bool, text: '...', ls: [lesson numbers] }]
function PlanTable(container, days) {
  let h = '<table class="plan-table"><thead><tr><th style="width:90px">日期</th><th>本站学习内容</th><th style="width:150px">对应课程</th></tr></thead><tbody>';
  days.forEach(d => {
    h += `<tr class="${d.fri ? 'fri' : ''}"><td><b>${d.day}</b>${d.fri ? '<br><span class="pill day">周五实操</span>' : ''}</td><td>${d.text}</td><td>${d.ls.map(n => `<a href="lesson${n}.html">L${n}</a>`).join(' · ')}</td></tr>`;
  });
  h += '</tbody></table>';
  container.innerHTML = h;
}
