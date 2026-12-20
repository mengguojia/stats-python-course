// core.js — shared engine for both courses.
// Provides: DOM/SVG helpers, progress storage, auto side-nav, quiz widgets, a tiny SVG plotting helper,
// a seeded random generator and number formatting. No external dependencies.

/* ================= DOM / SVG helpers ================= */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const SVGNS = 'http://www.w3.org/2000/svg';
// Create an SVG element.
function el(tag, attrs = {}, parent) {
  const e = document.createElementNS(SVGNS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
// Create an HTML element.
function hel(tag, attrs = {}, html, parent) {
  const e = document.createElement(tag);
  for (const k in attrs) {
    if (k === 'class') e.className = attrs[k];
    else if (k === 'style') e.style.cssText = attrs[k];
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), attrs[k]);
    else e.setAttribute(k, attrs[k]);
  }
  if (html !== undefined && html !== null) e.innerHTML = html;
  if (parent) parent.appendChild(e);
  return e;
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function need(cond, msg) { if (!cond) throw new Error(msg); }

/* ================= number formatting ================= */
// fmt(3.14159, 2) -> "3.14"
function fmt(x, d = 3) {
  need(typeof x === 'number', 'fmt expects a number, got ' + x);
  if (!isFinite(x)) return String(x);
  return x.toFixed(d);
}
// SPSS-style significance: .000 shown as "<.001"
function fmtP(p) {
  need(typeof p === 'number' && !isNaN(p), 'fmtP expects a number, got ' + p);
  if (p < 0.001) return '<.001';
  return p.toFixed(3).replace(/^0/, '');
}
// coloured p-value badge HTML
function pBadge(p, alpha = 0.05) {
  return `<span class="${p < alpha ? 'hl-ok' : 'hl-bad'}">p = ${fmtP(p)}${p < alpha ? '（显著）' : '（不显著）'}</span>`;
}

/* ================= seeded random ================= */
function RNG(seed = 12345) {
  let s = seed >>> 0;
  const next = () => { s += 0x6D2B79F5; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  let spare = null;
  return {
    next,
    uniform: (a = 0, b = 1) => a + (b - a) * next(),
    int: (a, b) => a + Math.floor(next() * (b - a + 1)),
    normal(mu = 0, sd = 1) {
      if (spare !== null) { const z = spare; spare = null; return mu + sd * z; }
      let u, v, q;
      do { u = next() * 2 - 1; v = next() * 2 - 1; q = u * u + v * v; } while (q === 0 || q >= 1);
      const f = Math.sqrt(-2 * Math.log(q) / q);
      spare = v * f;
      return mu + sd * u * f;
    },
    pick: arr => arr[Math.floor(next() * arr.length)],
    shuffle(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
  };
}

/* ================= progress ================= */
const Progress = {
  key: null,
  init(course) { need(course, 'body[data-course] missing'); this.key = course + '-progress'; },
  get() {
    need(this.key, 'Progress.init(course) must be called first');
    const raw = localStorage.getItem(this.key);
    return raw ? JSON.parse(raw) : {};
  },
  has(id) { return !!this.get()[id]; },
  mark(id) {
    need(typeof id === 'string' && id, 'Progress.mark needs an id');
    const p = this.get(); p[id] = true;
    localStorage.setItem(this.key, JSON.stringify(p));
    this.paint();
  },
  reset() { localStorage.removeItem(this.key); this.paint(); },
  paint() {
    const p = this.get();
    $$('[data-prog]').forEach(e => e.classList.toggle('done', !!p[e.dataset.prog]));
  },
};

/* ================= course boot & auto side-nav ================= */
// <body data-course="stats" data-lesson="2" data-total="14"> ... <nav class="side"></nav>
// Sections:  <section class="card" id="s1" data-nav="短标题">  (falls back to the h2 text)
// Exercises: <div class="ex" id="e1" data-prog="L2E1" data-nav="短标题">
const Course = {
  boot() {
    const b = document.body;
    need(b.dataset.course, 'body[data-course] missing');
    const nav = $('nav.side');
    if (nav) this.buildNav(nav);
    Progress.paint();
  },
  buildNav(nav) {
    const b = document.body;
    const n = +b.dataset.lesson, total = +b.dataset.total;
    let h = `<div class="grp">第 ${n} 课</div><a href="index.html">← 课程地图</a>`;
    if (n > 1) h += `<a href="lesson${n - 1}.html">← 上一课：第 ${n - 1} 课</a>`;
    if (n < total) h += `<a href="lesson${n + 1}.html">下一课：第 ${n + 1} 课 →</a>`;
    h += `<div class="grp">本课内容</div>`;
    let k = 0;
    $$('section.card[id]').forEach(s => {
      if (s.id === 'exercises' || s.dataset.navskip !== undefined) return;
      k++;
      const t = s.dataset.nav || $('h2', s).textContent;
      h += `<a href="#${s.id}" data-sec="${s.id}">${k} · ${esc(t)}</a>`;
    });
    const exs = $$('.ex[id]');
    if (exs.length) {
      h += `<div class="grp">练习</div>`;
      exs.forEach(e => {
        const tag = $('.tag', e);
        h += `<a href="#${e.id}" data-prog="${e.dataset.prog || ''}">${tag ? esc(tag.textContent) : e.id} · ${esc(e.dataset.nav || '')}</a>`;
      });
    }
    nav.innerHTML = h;
    // highlight the section currently in view
    const links = $$('a[data-sec]', nav);
    const io = new IntersectionObserver(ents => {
      ents.forEach(en => {
        if (en.isIntersecting) links.forEach(a => a.classList.toggle('here', a.dataset.sec === en.target.id));
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    $$('section.card[id]').forEach(s => io.observe(s));
  },
};

/* ================= quiz widgets ================= */
// Every widget takes an optional `prog` id; when solved it calls Progress.mark(prog).
const Quiz = {
  // Multiple choice. answer = index of correct option.
  mcq(container, { q = '', options, answer, explain = '', prog }) {
    need(Array.isArray(options) && answer >= 0 && answer < options.length, 'Quiz.mcq: bad options/answer');
    const box = hel('div', { class: 'mcq' }, q ? `<p>${q}</p>` : '', container);
    const msg = hel('div', { class: 'msg' });
    options.forEach((o, i) => {
      hel('button', {
        class: 'btn choice', onclick: e => {
          const b = e.currentTarget;
          if (i === answer) {
            b.classList.add('right');
            msg.className = 'msg ok'; msg.innerHTML = '✓ 正确！' + (explain ? ' ' + explain : '');
            if (prog) Progress.mark(prog);
          } else {
            b.classList.add('wrongc', 'shake');
            msg.className = 'msg bad'; msg.innerHTML = '✗ 再想想。';
          }
        },
      }, `${String.fromCharCode(65 + i)}. ${o}`, box);
    });
    box.appendChild(msg);
    return box;
  },

  // Several multiple-choice questions in a list; solved when all are answered right.
  mcqList(container, items, prog) {
    const ok = new Set();
    items.forEach((it, k) => {
      const wrap = hel('div', { style: 'padding:8px 0;border-bottom:1px dashed var(--line)' }, '', container);
      Quiz.mcq(wrap, { ...it, q: `<b>${k + 1}.</b> ${it.q}`, prog: undefined });
      wrap.addEventListener('click', e => {
        if (e.target.closest('.choice.right')) { ok.add(k); if (ok.size === items.length && prog) Progress.mark(prog); }
      });
    });
  },

  // True/false list. items: [{s: statement html, a: true|false, why: explanation}]
  tf(container, items, prog) {
    const right = new Set();
    items.forEach((it, k) => {
      const row = hel('div', { class: 'tf' }, `<div class="stmt">${it.s}</div>`, container);
      const msg = hel('div', { class: 'msg', style: 'flex-basis:100%;margin:4px 0 0' });
      [[true, '对 ✓'], [false, '错 ✗']].forEach(([v, lab]) => {
        hel('button', {
          class: 'btn small', onclick: e => {
            $$('button', row).forEach(x => x.classList.remove('right', 'wrongc'));
            if (v === it.a) {
              e.currentTarget.classList.add('choice', 'right');
              msg.className = 'msg ok'; msg.innerHTML = '✓ ' + (it.why || '');
              right.add(k);
              if (right.size === items.length && prog) Progress.mark(prog);
            } else {
              e.currentTarget.classList.add('choice', 'wrongc', 'shake');
              msg.className = 'msg bad'; msg.innerHTML = '✗ 再想想。';
            }
          },
        }, lab, row);
      });
      row.appendChild(msg);
    });
  },

  // Fill-in. answer: number (with tol), string (case/space-insensitive), array of strings, or fn(str)->bool.
  fill(container, { q = '', answer, tol = 0.01, explain = '', prog, placeholder = '', width = 160, hint = '' }) {
    const box = hel('div', { class: 'fill' }, q ? `<p>${q}</p>` : '', container);
    const bar = hel('div', { class: 'toolbar' }, '', box);
    const inp = hel('input', { class: 'txt', placeholder, style: `width:${width}px` }, null, bar);
    const go = hel('button', { class: 'btn primary small' }, '检查', bar);
    if (hint) hel('button', { class: 'btn ghost small', onclick: () => { msg.className = 'msg info'; msg.innerHTML = '💡 ' + hint; } }, '提示', bar);
    const msg = hel('div', { class: 'msg' }, '', box);
    const norm = s => String(s).trim().replace(/\s+/g, '').toLowerCase();
    const check = () => {
      const v = inp.value;
      let ok;
      if (typeof answer === 'function') ok = answer(v);
      else if (typeof answer === 'number') ok = v.trim() !== '' && Math.abs(parseFloat(v) - answer) <= tol;
      else if (Array.isArray(answer)) ok = answer.some(a => norm(a) === norm(v));
      else ok = norm(answer) === norm(v);
      if (ok) { msg.className = 'msg ok'; msg.innerHTML = '✓ 正确！' + (explain ? ' ' + explain : ''); if (prog) Progress.mark(prog); }
      else { msg.className = 'msg bad'; msg.innerHTML = '✗ 不对，再试一次。'; inp.classList.add('shake'); setTimeout(() => inp.classList.remove('shake'), 300); }
    };
    go.addEventListener('click', check);
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') check(); });
    return { box, input: inp, msg };
  },

  // Sorting game: click a chip to pick it, then click a zone to drop it. Check button verifies.
  // zones: [{id, label, cls:'a'|'b'|'c'|'d'}], items: [{text, zone}]
  sort(container, { zones, items, prog, shuffle = true }) {
    const wrap = hel('div', { class: 'sortgame' }, '', container);
    hel('div', { class: 'note' }, '<b>玩法：</b>先点一张卡片选中它，再点下方某个区域把它放进去。全部放好后点“检查”。', wrap);
    const tray = hel('div', { class: 'zone tray' }, '<h4>待分类</h4>', wrap);
    const trayChips = hel('div', { class: 'chips' }, '', tray);
    const row = hel('div', { class: 'row', style: 'margin-top:12px' }, '', wrap);
    const zoneEls = {};
    zones.forEach(z => {
      const ze = hel('div', { class: `col zone ${z.cls || 'a'}` }, `<h4>${z.label}</h4>`, row);
      zoneEls[z.id] = hel('div', { class: 'chips' }, '', ze);
      ze.addEventListener('click', e => { if (picked && !e.target.closest('.chip')) { zoneEls[z.id].appendChild(picked); picked.classList.remove('picked', 'ok', 'no'); picked = null; } });
    });
    tray.addEventListener('click', e => { if (picked && !e.target.closest('.chip')) { trayChips.appendChild(picked); picked.classList.remove('picked'); picked = null; } });
    let picked = null;
    const order = shuffle ? RNG(items.length * 7 + 1).shuffle(items) : items;
    order.forEach(it => {
      const c = hel('span', { class: 'chip' }, it.text, trayChips);
      c.dataset.zone = it.zone;
      c.addEventListener('click', e => {
        e.stopPropagation();
        if (picked === c) { c.classList.remove('picked'); picked = null; return; }
        if (picked) picked.classList.remove('picked');
        picked = c; c.classList.add('picked');
      });
    });
    const bar = hel('div', { class: 'toolbar' }, '', wrap);
    const msg = hel('div', { class: 'msg' }, '', wrap);
    hel('button', {
      class: 'btn primary', onclick: () => {
        let wrong = 0, left = trayChips.children.length;
        Object.entries(zoneEls).forEach(([id, z]) => [...z.children].forEach(c => {
          const ok = c.dataset.zone === id; c.classList.toggle('ok', ok); c.classList.toggle('no', !ok); if (!ok) wrong++;
        }));
        if (left) { msg.className = 'msg warn'; msg.textContent = `还有 ${left} 张卡片没放。`; }
        else if (wrong) { msg.className = 'msg bad'; msg.textContent = `有 ${wrong} 张放错了（红色），挪一挪再检查。`; }
        else { msg.className = 'msg ok'; msg.textContent = '✓ 全部正确！'; if (prog) Progress.mark(prog); }
      },
    }, '检查', bar);
  },

  // Parsons puzzle: put shuffled code lines into the right order (click to move between pool and answer).
  parsons(container, { lines, prog, explain = '' }) {
    const wrap = hel('div', { class: 'parsons' }, '', container);
    hel('p', { class: 'muted', style: 'font-size:14px' }, '点击左边的代码行把它追加到右边；点击右边的行可以退回。缩进已经写好了。', wrap);
    const row = hel('div', { class: 'row' }, '', wrap);
    const pool = hel('div', { class: 'col zone tray' }, '<h4>打乱的代码行</h4>', row);
    const ans = hel('div', { class: 'col zone d' }, '<h4>你的程序</h4>', row);
    const mk = (t, i) => {
      const d = hel('div', { class: 'chip', style: 'display:block;font-family:var(--mono);white-space:pre-wrap;word-break:break-word;margin:5px 0' }, esc(t));
      d.dataset.i = i;
      d.addEventListener('click', () => { (d.parentElement === pool ? ans : pool).appendChild(d); d.classList.remove('ok', 'no'); });
      return d;
    };
    RNG(lines.length * 13 + 5).shuffle(lines.map((t, i) => [t, i])).forEach(([t, i]) => pool.appendChild(mk(t, i)));
    const msg = hel('div', { class: 'msg' });
    hel('div', { class: 'toolbar' }, '', wrap).appendChild(hel('button', {
      class: 'btn primary', onclick: () => {
        const got = $$('.chip', ans);
        got.forEach((c, k) => { c.classList.toggle('ok', +c.dataset.i === k); c.classList.toggle('no', +c.dataset.i !== k); });
        if (got.length === lines.length && got.every((c, k) => +c.dataset.i === k)) { msg.className = 'msg ok'; msg.innerHTML = '✓ 顺序完全正确！' + explain; if (prog) Progress.mark(prog); }
        else { msg.className = 'msg bad'; msg.textContent = got.length < lines.length ? '还没放完所有行。' : '顺序不对，红色的行位置有误。'; }
      },
    }, '检查'));
    wrap.appendChild(msg);
  },

  // Step-by-step reveal: stepsEl contains .step children.
  steps(stepsEl, nextBtn, allBtn, prog) {
    const steps = $$('.step', stepsEl);
    let k = 0;
    nextBtn && nextBtn.addEventListener('click', () => { if (k < steps.length) steps[k++].classList.add('on'); if (k === steps.length && prog) Progress.mark(prog); });
    allBtn && allBtn.addEventListener('click', () => { steps.forEach(s => s.classList.add('on')); k = steps.length; });
  },
};

/* ================= tiny SVG plot helper ================= */
// Nice tick values for a range.
function niceTicks(lo, hi, count = 5) {
  need(hi > lo, `niceTicks: hi (${hi}) must exceed lo (${lo})`);
  const span = hi - lo, step0 = span / count;
  const mag = Math.pow(10, Math.floor(Math.log10(step0)));
  const err = step0 / mag;
  const step = (err >= 7.5 ? 10 : err >= 3.5 ? 5 : err >= 1.5 ? 2 : 1) * mag;
  const out = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi + step * 1e-9; v += step) out.push(+v.toFixed(12));
  return out;
}
// Plot(target, opts) — target is an <svg> or a container (an svg is created inside).
// opts: {w, h, x:[lo,hi], y:[lo,hi], m:{l,r,t,b}, xlabel, ylabel, grid, xticks:[..], yticks:[..], xfmt, yfmt}
function Plot(target, o) {
  const w = o.w || 520, h = o.h || 320;
  const m = Object.assign({ l: 52, r: 16, t: 14, b: 42 }, o.m || {});
  let svg = target;
  if (target.tagName.toLowerCase() !== 'svg') { target.innerHTML = ''; svg = el('svg', {}, target); }
  svg.innerHTML = '';
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  svg.setAttribute('width', w); svg.setAttribute('height', h);
  svg.classList.add('plot');
  const P = { svg, w, h, m };
  P.setDomain = (x, y) => {
    P.x = x; P.y = y;
    P.sx = v => m.l + (v - x[0]) / (x[1] - x[0]) * (w - m.l - m.r);
    P.sy = v => h - m.b - (v - y[0]) / (y[1] - y[0]) * (h - m.t - m.b);
    P.ix = px => x[0] + (px - m.l) / (w - m.l - m.r) * (x[1] - x[0]);
    P.iy = py => y[0] + (h - m.b - py) / (h - m.t - m.b) * (y[1] - y[0]);
  };
  P.setDomain(o.x, o.y);
  const axes = el('g', { class: 'axes' }, svg);
  P.layer = el('g', { class: 'data' }, svg);
  P.top = el('g', { class: 'top' }, svg);
  P.drawAxes = () => {
    axes.innerHTML = '';
    const xt = o.xticks || niceTicks(P.x[0], P.x[1], o.nx || 6), yt = o.yticks || niceTicks(P.y[0], P.y[1], o.ny || 5);
    const xf = o.xfmt || (v => +v.toFixed(6)), yf = o.yfmt || (v => +v.toFixed(6));
    const gg = el('g', { class: 'grid' }, axes), ga = el('g', { class: 'axis' }, axes);
    if (o.grid !== false) {
      yt.forEach(v => el('line', { x1: m.l, x2: w - m.r, y1: P.sy(v), y2: P.sy(v) }, gg));
      xt.forEach(v => el('line', { y1: m.t, y2: h - m.b, x1: P.sx(v), x2: P.sx(v) }, gg));
    }
    el('line', { x1: m.l, x2: w - m.r, y1: h - m.b, y2: h - m.b }, ga);
    el('line', { x1: m.l, x2: m.l, y1: m.t, y2: h - m.b }, ga);
    xt.forEach(v => { el('line', { x1: P.sx(v), x2: P.sx(v), y1: h - m.b, y2: h - m.b + 4 }, ga); el('text', { x: P.sx(v), y: h - m.b + 16, 'text-anchor': 'middle' }, ga).textContent = xf(v); });
    yt.forEach(v => { el('line', { x1: m.l - 4, x2: m.l, y1: P.sy(v), y2: P.sy(v) }, ga); el('text', { x: m.l - 7, y: P.sy(v) + 4, 'text-anchor': 'end' }, ga).textContent = yf(v); });
    if (o.xlabel) el('text', { class: 'lab', x: (m.l + w - m.r) / 2, y: h - 6, 'text-anchor': 'middle' }, axes).textContent = o.xlabel;
    if (o.ylabel) el('text', { class: 'lab', x: 14, y: (m.t + h - m.b) / 2, 'text-anchor': 'middle', transform: `rotate(-90 14 ${(m.t + h - m.b) / 2})` }, axes).textContent = o.ylabel;
  };
  P.drawAxes();
  P.clear = () => { P.layer.innerHTML = ''; P.top.innerHTML = ''; };
  P.dot = (x, y, a = {}, parent = P.layer) => el('circle', Object.assign({ class: 'dot', cx: P.sx(x), cy: P.sy(y), r: 5, fill: 'var(--accent)', 'fill-opacity': .75 }, a), parent);
  P.line = (pts, a = {}, parent = P.layer) => el('path', Object.assign({ d: 'M' + pts.map(([x, y]) => `${P.sx(x)},${P.sy(y)}`).join(' L'), fill: 'none', stroke: 'var(--ink)', 'stroke-width': 2 }, a), parent);
  P.area = (pts, a = {}, parent = P.layer) => el('path', Object.assign({ d: 'M' + pts.map(([x, y]) => `${P.sx(x)},${P.sy(y)}`).join(' L') + 'Z', stroke: 'none', fill: 'var(--accent-soft)' }, a), parent);
  P.seg = (x1, y1, x2, y2, a = {}, parent = P.layer) => el('line', Object.assign({ x1: P.sx(x1), y1: P.sy(y1), x2: P.sx(x2), y2: P.sy(y2), stroke: 'var(--ink)', 'stroke-width': 1.5 }, a), parent);
  P.rect = (x1, y1, x2, y2, a = {}, parent = P.layer) => el('rect', Object.assign({ x: Math.min(P.sx(x1), P.sx(x2)), y: Math.min(P.sy(y1), P.sy(y2)), width: Math.abs(P.sx(x2) - P.sx(x1)), height: Math.abs(P.sy(y2) - P.sy(y1)), fill: 'var(--accent)' }, a), parent);
  P.text = (x, y, s, a = {}, parent = P.layer) => { const t = el('text', Object.assign({ x: P.sx(x), y: P.sy(y), 'font-size': 12, fill: 'var(--ink)' }, a), parent); t.textContent = s; return t; };
  // Make an svg element draggable; cb(x, y) receives data coordinates.
  P.draggable = (node, cb) => {
    node.classList.add('drag');
    const pt = svg.createSVGPoint();
    const move = e => {
      const src = e.touches ? e.touches[0] : e;
      pt.x = src.clientX; pt.y = src.clientY;
      const p = pt.matrixTransform(svg.getScreenCTM().inverse());
      const x = Math.min(P.x[1], Math.max(P.x[0], P.ix(p.x))), y = Math.min(P.y[1], Math.max(P.y[0], P.iy(p.y)));
      cb(x, y); e.preventDefault();
    };
    const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); };
    node.addEventListener('pointerdown', e => { e.preventDefault(); window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); });
  };
  // Click on the empty plot area -> cb(x, y) in data coordinates.
  P.onClick = cb => {
    const pt = svg.createSVGPoint();
    svg.addEventListener('click', e => {
      pt.x = e.clientX; pt.y = e.clientY;
      const p = pt.matrixTransform(svg.getScreenCTM().inverse());
      if (p.x < m.l || p.x > w - m.r || p.y < m.t || p.y > h - m.b) return;
      cb(P.ix(p.x), P.iy(p.y), e);
    });
  };
  return P;
}
// Palette for groups/clusters.
const PALETTE = ['#3b5bdb', '#e03131', '#2f9e44', '#f08c00', '#ae3ec9', '#0c8599', '#c2255c', '#5c940d'];

/* ================= simple HTML tables ================= */
// table(container, {head:[..], rows:[[..]], caption, cls:'dt'|'spss-out', alignLeft:[colIdx]})
function table(container, { head, rows, caption = '', cls = 'dt', alignLeft = [0], cellClass }) {
  let h = `<table class="${cls}">${caption ? `<caption>${caption}</caption>` : ''}<thead><tr>`;
  head.forEach((c, j) => h += `<th class="${alignLeft.includes(j) ? 'l' : ''}">${c}</th>`);
  h += '</tr></thead><tbody>';
  rows.forEach((r, i) => {
    h += '<tr>';
    r.forEach((c, j) => {
      const extra = cellClass ? cellClass(i, j, c) : '';
      h += `<td class="${alignLeft.includes(j) ? 'l ' : ''}${extra}">${c}</td>`;
    });
    h += '</tr>';
  });
  h += '</tbody></table>';
  if (container) container.innerHTML = h;
  return h;
}

// Clickable explanations for output tables: any element with data-exp inside `container` becomes "hot";
// clicking it shows the explanation in msgEl. Re-call after re-rendering the table.
function bindExplain(container, msgEl) {
  $$('[data-exp]', container).forEach(td => {
    td.classList.add('hot');
    td.addEventListener('click', () => {
      $$('.hot.on', container).forEach(x => x.classList.remove('on'));
      td.classList.add('on');
      msgEl.className = 'msg info';
      msgEl.innerHTML = td.dataset.exp;
    });
  });
}

// core.js must be included at the end of <body>, so the body (and its data-course) already exists.
need(document.body, 'core.js must be loaded at the end of <body>');
Progress.init(document.body.dataset.course);
document.addEventListener('DOMContentLoaded', () => Course.boot());
