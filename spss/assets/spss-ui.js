// spss-ui.js — Reusable interactive SPSS UI & Dialog Walkthrough builder.
// Renders accurate SPSS menu cascades, dialog windows, sub-dialogs, and Output Viewer panes.
// Requires common/core.js.

const SpssUI = (() => {
  // Crisp inline SVG measure icons matching real SPSS:
  // scale (ruler), ordinal (3 ascending bars), nominal (3 colored circles)
  const MEASURE_ICO = {
    scale: '<svg class="ico" viewBox="0 0 16 16"><path d="M2 12 L12 2 L14 4 L4 14 Z" fill="#f59f00" stroke="#9c5c00" stroke-width="1"/><path d="M5 9 L7 11 M8 6 L10 8" stroke="#9c5c00" stroke-width="1"/></svg>',
    ordinal: '<svg class="ico" viewBox="0 0 16 16"><rect x="2" y="10" width="3" height="4" fill="#3b5bdb"/><rect x="6.5" y="7" width="3" height="7" fill="#2f9e44"/><rect x="11" y="3" width="3" height="11" fill="#e03131"/></svg>',
    nominal: '<svg class="ico" viewBox="0 0 16 16"><circle cx="5.5" cy="6" r="3" fill="#3b5bdb"/><circle cx="10.5" cy="6" r="3" fill="#2f9e44"/><circle cx="8" cy="10.5" r="3" fill="#e03131"/></svg>',
  };

  function varHtml(v, opts = {}) {
    const m = v.m || 'scale';
    const cls = ['spss-var'];
    if (opts.hi) cls.push('hi');
    if (opts.dim) cls.push('dim');
    return `<div class="${cls.join(' ')}">${MEASURE_ICO[m] || MEASURE_ICO.scale}<span>${esc(v.name)}${v.zh ? ` <span class="muted" style="font-size:11.5px">(${esc(v.zh)})</span>` : ''}</span></div>`;
  }

  // Render an SPSS menu cascade step.
  // cfg: { topMenu: 'Analyze', columns: [ [ {en, zh, hi, arrow, sep} ], ... ] }
  function renderMenu(cfg) {
    const tops = ['File', 'Edit', 'View', 'Data', 'Transform', 'Analyze', 'Graphs', 'Utilities', 'Extensions', 'Window', 'Help'];
    const appHi = cfg.topMenu === 'IBM SPSS Statistics' || cfg.topMenu === 'SPSS Statistics';
    const appleIco = '<svg style="width:12px;height:13px;vertical-align:-2px;fill:currentColor" viewBox="0 0 14 17"><path d="M11.6 9.1c0-2 1.6-3 1.7-3.1-.9-1.4-2.4-1.5-2.9-1.6-1.2-.1-2.4.7-3 .7-.6 0-1.6-.7-2.6-.7-1.3 0-2.6.8-3.3 2-1.4 2.4-.4 6 1 8 .7 1 1.4 2.1 2.5 2 1 0 1.4-.6 2.6-.6 1.2 0 1.5.6 2.6.6 1.1 0 1.8-1 2.4-1.9.8-1.1 1.1-2.2 1.1-2.2 0-.1-2.1-.8-2.1-3.2zM9.6 3.1c.5-.7.9-1.6.8-2.6-.8 0-1.7.5-2.3 1.2-.5.6-.9 1.5-.8 2.4.9.1 1.8-.4 2.3-1z"/></svg>';
    const bar = `<span class="mac-app">${appleIco}</span><span class="mac-app${appHi ? ' hi' : ''}">IBM SPSS Statistics</span>` +
      tops.map(t => `<span class="${t === cfg.topMenu ? 'hi' : ''}">${t}</span>`).join('');
    const cols = cfg.columns.map(col => {
      const items = col.map(it =>
        `<div class="mi${it.hi ? ' hi' : ''}${it.sep ? ' sep' : ''}"><span>${esc(it.en)}${it.zh ? ` <span class="zh">${esc(it.zh)}</span>` : ''}</span>${it.arrow ? '<span>▸</span>' : ''}</div>`
      ).join('');
      return `<div class="spss-menu">${items}</div>`;
    }).join('');
    return `<div class="spss-win">
      <div class="spss-title"><span class="dots"><i></i><i></i><i></i></span>macOS 顶部全局菜单栏 · IBM SPSS Statistics 32<span class="sub">${esc(cfg.path || '')}</span></div>
      <div class="spss-menubar">${bar}</div>
      <div class="spss-cascade">${cols}</div>
    </div>`;
  }

  // Render an SPSS dialog schematic step.
  // cfg: {
  //   title: 'Independent-Samples T Test',
  //   vars: [{name, zh, m, hi, dim}],
  //   slots: [{label, zh, vars:[...], single, hi, note}],
  //   arrowHi: true,
  //   sideBtns: [{label, hi}],
  //   sub: { title, groups: [{ title, items: [{type:'check'|'radio'|'input'|'select', label, on, value, hi}] }] },
  //   okHi: true,
  //   extraHtml: '...'
  // }
  function renderDialog(cfg) {
    const hasSide = cfg.sideBtns && cfg.sideBtns.length > 0;
    const left = `<div>
      <div class="spss-box-lbl"><span>变量列表</span><span class="zh">待选变量</span></div>
      <div class="spss-list">${(cfg.vars || []).map(v => varHtml(v, { hi: v.hi, dim: v.dim })).join('')}</div>
    </div>`;
    const arrows = `<div class="spss-arrows">${(cfg.slots || [{}]).map((s, i) => `<span class="spss-arr${cfg.arrowHi === true || cfg.arrowHi === i ? ' hi' : ''}">▶</span>`).join('')}</div>`;
    const right = `<div>${(cfg.slots || []).map(s => `
      <div class="spss-box-lbl"><span>${esc(s.label)}</span>${s.zh ? `<span class="zh">${esc(s.zh)}</span>` : ''}</div>
      <div class="spss-slot${s.single ? ' single' : ''}${s.hi ? ' spss-hi' : ''}">
        ${(s.vars || []).map(v => varHtml(v, { hi: v.hi })).join('')}
        ${s.text ? `<div style="padding:2px 6px;font-family:var(--mono)">${s.text}</div>` : ''}
      </div>`).join('')}
      ${cfg.extraHtml || ''}
    </div>`;
    const side = hasSide ? `<div class="spss-sidebtns">${cfg.sideBtns.map(b => `<div class="spss-sbtn${b.hi ? ' hi' : ''}">${esc(b.label)}</div>`).join('')}</div>` : '';

    let subHtml = '';
    if (cfg.sub) {
      const grps = (cfg.sub.groups || []).map(g => {
        const opts = (g.items || []).map(it => {
          let mark = '';
          if (it.type === 'check') mark = it.on ? '☑' : '☐';
          else if (it.type === 'radio') mark = it.on ? '◉' : '○';
          else if (it.type === 'input' || it.type === 'select') mark = '▸';
          const val = it.value !== undefined ? ` <span class="valbox">${esc(it.value)}</span>` : '';
          return `<div class="spss-opt${it.hi ? ' hi' : ''}"><span class="mark">${mark}</span><span>${esc(it.label)}${val}</span></div>`;
        }).join('');
        return `<div class="spss-grp"><div class="spss-grp-t">${esc(g.title)}</div>${opts}</div>`;
      }).join('');
      subHtml = `<div class="spss-sub fadein">
        <div class="spss-sub-hd"><span>${esc(cfg.sub.title)}</span><span>Continue 确认</span></div>
        <div class="spss-sub-grid">${grps}</div>
      </div>`;
    }

    return `<div class="spss-win">
      <div class="spss-title"><span class="dots"><i></i><i></i><i></i></span>${esc(cfg.title)}<span class="sub">IBM SPSS Statistics 32 (macOS) 对话框</span></div>
      <div class="spss-body${hasSide ? '' : ' no-side'}">${left}${arrows}${right}${side}</div>
      ${subHtml}
      <div class="spss-foot">
        <span class="spss-fbtn ok${cfg.okHi ? ' hi' : ''}">OK 确定</span>
        <span class="spss-fbtn">Paste 粘贴语法</span>
        <span class="spss-fbtn">Reset 重置</span>
        <span class="spss-fbtn">Cancel 取消</span>
      </div>
    </div>`;
  }

  // Interactive step-by-step walkthrough widget.
  // steps: [{ label, type:'menu'|'dialog'|'html', cfg, html, note, onRender(stageEl) }]
  function walkthrough(container, { steps, prog }) {
    need(container && steps && steps.length, 'SpssUI.walkthrough needs container and steps');
    const wrap = hel('div', { class: 'sw-wrap' }, '', container);
    const nav = hel('div', { class: 'sw-nav' }, '', wrap);
    const pills = hel('div', { class: 'sw-pills' }, '', nav);
    const prevB = hel('button', { class: 'btn small' }, '◀ 上一步', nav);
    const nextB = hel('button', { class: 'btn primary small' }, '下一步 ▶', nav);
    const stage = hel('div', {}, '', wrap);
    const note = hel('div', { class: 'sw-note' }, '', wrap);

    let idx = 0;
    const seen = new Set([0]);
    const pillEls = steps.map((s, i) => hel('button', {
      class: 'sw-pill',
      onclick: () => go(i),
    }, `${i + 1}. ${esc(s.label)}`, pills));

    function go(i) {
      idx = Math.max(0, Math.min(steps.length - 1, i));
      seen.add(idx);
      const s = steps[idx];
      pillEls.forEach((p, k) => {
        p.classList.toggle('on', k === idx);
        p.classList.toggle('done', seen.has(k) && k !== idx);
      });
      prevB.disabled = idx === 0;
      nextB.disabled = idx === steps.length - 1;
      if (s.type === 'menu') stage.innerHTML = renderMenu(s.cfg);
      else if (s.type === 'dialog') stage.innerHTML = renderDialog(s.cfg);
      else stage.innerHTML = s.html || '';
      note.innerHTML = `<b>第 ${idx + 1} / ${steps.length} 步 · ${esc(s.label)}：</b>${s.note}`;
      if (s.onRender) s.onRender(stage);
      if (prog && seen.size === steps.length) Progress.mark(prog);
    }

    prevB.addEventListener('click', () => go(idx - 1));
    nextB.addEventListener('click', () => go(idx + 1));
    go(0);
    return { go };
  }

  return { MEASURE_ICO, varHtml, renderMenu, renderDialog, walkthrough };
})();
