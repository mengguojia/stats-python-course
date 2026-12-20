// pyrunner.js — in-browser Python code cells powered by Pyodide (loaded lazily on the first Run).
// Usage:
//   PyRunner(container, { code, title, check, pytest, prog, solution, group, readonly })
//     code      initial source
//     check     async (ctx) => true | '错误提示'   ctx = { stdout, ns, py }   (JS-side checker)
//     pytest    Python source run in the same namespace after the user's code; use assert x, '提示'
//     prog      progress id to mark when check/pytest pass
//     solution  reference answer, shown by the “看答案” button
//     group     cells sharing the same group name share one namespace (like notebook cells)
//   Py.addFile('scores.csv', text)   — virtual file available to open()/pd.read_csv() in every cell.
// Requires core.js. Pyodide is fetched from PYODIDE_URL; there is no offline copy.

const PYODIDE_URL = 'https://fastly.jsdelivr.net/pyodide/v0.27.7/full/';

const Py = {
  _ready: null,
  _chain: Promise.resolve(),
  files: {},
  groups: {},
  sink: null,          // current output collector {out(text, cls)}
  addFile(name, text) { this.files[name] = text; if (this.py) this.py.FS.writeFile(name, text); },
  status(text) { $$('.pystatus').forEach(e => (e.textContent = text)); },
  load() {
    if (this._ready) return this._ready;
    this._ready = (async () => {
      this.status('⏳ 正在下载 Python 运行环境（首次约 10MB，请稍候）…');
      await new Promise((res, rej) => {
        const s = document.createElement('script');
        s.src = PYODIDE_URL + 'pyodide.js';
        s.onload = res;
        s.onerror = () => rej(new Error('无法从 ' + PYODIDE_URL + ' 下载 Pyodide，请检查网络连接。'));
        document.head.appendChild(s);
      });
      const py = await loadPyodide({ indexURL: PYODIDE_URL });
      py.setStdout({ batched: s => this.sink && this.sink.out(s + '\n') });
      py.setStderr({ batched: s => this.sink && this.sink.out(s + '\n', 'err') });
      await py.runPythonAsync(PY_HELPER);
      for (const [k, v] of Object.entries(this.files)) py.FS.writeFile(k, v);
      this.py = py;
      this.status('✅ Python 已就绪（' + py.version + '）');
      return py;
    })();
    return this._ready;
  },
};

// Python-side helper: runs code, renders the last expression (HTML for DataFrames), collects matplotlib figures,
// and formats tracebacks so they only show the learner's own lines.
const PY_HELPER = String.raw`
import sys, io, base64, traceback, os
os.environ.setdefault("MPLBACKEND", "AGG")
from pyodide.code import eval_code_async
import builtins

def __agy_input(prompt=""):
    from js import window
    v = window.prompt(str(prompt) or "请输入：")
    v = "" if v is None else str(v)
    print(str(prompt) + v)   # echo like a real terminal
    return v

builtins.input = __agy_input

def __agy_fmt_exc(e):
    lines = []
    frames = [f for f in traceback.extract_tb(e.__traceback__) if f.filename == "<exec>"]
    if frames:
        lines.append("Traceback (most recent call last):")
        for f in frames:
            lines.append(f"  第 {f.lineno} 行，in {f.name}")
            if f.line:
                lines.append("    " + f.line)
    lines.extend(l.rstrip("\n") for l in traceback.format_exception_only(type(e), e))
    return "\n".join(lines)

async def __agy_run(src, ns):
    kind, text = "none", ""
    try:
        res = await eval_code_async(src, ns, filename="<exec>")
        if res is not None:
            h = getattr(res, "_repr_html_", None)
            html = h() if callable(h) else None
            kind, text = ("html", html) if html else ("text", repr(res))
    except BaseException as e:
        kind, text = "error", __agy_fmt_exc(e)
    imgs = []
    plt = sys.modules.get("matplotlib.pyplot")
    if plt is not None:
        for n in plt.get_fignums():
            buf = io.BytesIO()
            plt.figure(n).savefig(buf, format="png", dpi=96, bbox_inches="tight")
            imgs.append(base64.b64encode(buf.getvalue()).decode())
        plt.close("all")
    return [kind, text, imgs]

async def __agy_test(src, ns):
    try:
        await eval_code_async(src, ns, filename="<test>")
        return ""
    except AssertionError as e:
        return str(e) or "结果不符合要求。"
    except BaseException as e:
        return "检查时出错：" + "".join(traceback.format_exception_only(type(e), e)).strip()
`;

// Friendly Chinese explanations for the most common beginner errors.
const PY_HINTS = [
  [/IndentationError|TabError/, '缩进错误：Python 用缩进表示代码块。检查冒号 <code>:</code> 后的下一行是否缩进了 4 个空格，同一块内的行缩进是否一致。'],
  [/SyntaxError: (invalid syntax|expected ':')|SyntaxError: expected/, '语法错误：常见原因有漏写冒号 <code>:</code>、括号或引号没配对、把 <code>=</code>（赋值）和 <code>==</code>（比较）用混。看看报错指出的那一行及上一行。'],
  [/SyntaxError: unterminated string|EOL while scanning/, '字符串没有闭合：引号要成对出现。'],
  [/NameError: name '(\w+)' is not defined/, m => `名字 <code>${m[1]}</code> 未定义：是不是拼写错了、大小写不一致，或者忘了先赋值/先 import？字符串要加引号。`],
  [/TypeError: can only concatenate str|unsupported operand type\(s\) for \+: 'int' and 'str'|must be str, not int/, '类型错误：字符串和数字不能直接用 <code>+</code> 拼接。用 <code>str(x)</code> 转成字符串，或者用 f-string：<code>f"{x}"</code>。'],
  [/TypeError: '(\w+)' object is not callable/, m => `<code>${m[1]}</code> 类型的对象不能像函数一样加括号调用。是不是把变量名起成了 <code>print</code>/<code>list</code>/<code>sum</code> 这类内置函数名？`],
  [/TypeError: '(\w+)' object is not subscriptable/, m => `<code>${m[1]}</code> 类型不能用 <code>[ ]</code> 取下标。`],
  [/TypeError: .*missing \d+ required positional argument/, '调用函数时少传了参数：数一数 <code>def</code> 里有几个参数，调用时就要给几个。'],
  [/TypeError: '<' not supported|TypeError: '>' not supported/, '不同类型无法比较大小，常见于 <code>input()</code> 得到的字符串没有用 <code>int()</code>/<code>float()</code> 转换。'],
  [/ValueError: invalid literal for int\(\)/, '<code>int()</code> 只能转换形如整数的字符串，比如 <code>"12"</code>；<code>"3.5"</code> 要用 <code>float()</code>，带空格或字母会失败。'],
  [/IndexError: (list|string|tuple) index out of range/, '下标越界：长度为 n 的序列，合法下标是 0 到 n-1（或 -1 到 -n）。'],
  [/KeyError: (.+)/, m => `字典里没有键 <code>${esc(m[1])}</code>。可以先用 <code>in</code> 判断，或改用 <code>.get(键, 默认值)</code>。（pandas 里则说明没有这个列名，检查拼写和大小写。）`],
  [/ZeroDivisionError/, '除以了 0。'],
  [/AttributeError: '(\w+)' object has no attribute '(\w+)'/, m => `<code>${m[1]}</code> 类型的对象没有 <code>${m[2]}</code> 这个属性/方法。检查拼写，或者确认变量的类型是不是你以为的那样（可以 <code>print(type(x))</code>）。`],
  [/ModuleNotFoundError: No module named '(\w+)'/, m => `找不到模块 <code>${m[1]}</code>：浏览器版 Python 只内置了部分第三方库（pandas、numpy、statsmodels、scikit-learn、matplotlib 可用）。`],
  [/FileNotFoundError/, '找不到文件：检查文件名拼写。本网页只提供页面上说明的示例文件。'],
  [/RecursionError/, '递归太深：检查递归函数有没有正确的终止条件。'],
];
function pyHint(text) {
  for (const [re, h] of PY_HINTS) { const m = text.match(re); if (m) return typeof h === 'function' ? h(m) : h; }
  return '';
}

/* ---------- tiny Python highlighter ---------- */
const PY_KW = new Set('False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield'.split(' '));
const PY_BI = new Set('print input len range int float str list dict set tuple type sum min max abs round sorted enumerate zip open isinstance map filter any all bool reversed help dir id super object format chr ord divmod pow'.split(' '));
function pyHighlight(src) {
  const re = /(#[^\n]*)|("""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|[rbfRBF]{0,2}"(?:\\.|[^"\\\n])*"?|[rbfRBF]{0,2}'(?:\\.|[^'\\\n])*'?)|(\b\d+(?:\.\d+)?(?:e[+-]?\d+)?\b)|([A-Za-z_]\w*)/g;
  let out = '', last = 0, m, prevDef = false;
  while ((m = re.exec(src))) {
    out += esc(src.slice(last, m.index));
    const t = m[0];
    if (m[1]) out += `<span class="tk-com">${esc(t)}</span>`;
    else if (m[2]) out += `<span class="tk-str">${esc(t)}</span>`;
    else if (m[3]) out += `<span class="tk-num">${t}</span>`;
    else if (PY_KW.has(t)) { out += `<span class="tk-kw">${t}</span>`; prevDef = t === 'def' || t === 'class'; last = re.lastIndex; continue; }
    else if (prevDef) out += `<span class="tk-fn">${t}</span>`;
    else if (PY_BI.has(t)) out += `<span class="tk-bi">${t}</span>`;
    else out += t;
    prevDef = false;
    last = re.lastIndex;
  }
  return out + esc(src.slice(last)) + '\n';
}
// Static highlighted block: <pre class="code" data-py>...</pre> gets highlighted on load.
document.addEventListener('DOMContentLoaded', () => $$('pre.code[data-py]').forEach(p => (p.innerHTML = pyHighlight(p.textContent.replace(/^\n/, '')))));

/* ---------- the runner widget ---------- */
function PyRunner(container, opt) {
  need(container, 'PyRunner: container not found');
  need(typeof opt.code === 'string', 'PyRunner: opt.code must be a string');
  const original = opt.code.replace(/^\n/, '').replace(/\s+$/, '');
  const box = hel('div', { class: 'pyr' }, '', container);
  const bar = hel('div', { class: 'bar' }, `<span class="ttl">${esc(opt.title || 'Python')}</span>`, box);
  const runB = hel('button', { class: 'run', title: 'Ctrl+Enter' }, '▶ 运行', bar);
  const resetB = hel('button', {}, '↺ 重置', bar);
  let solB = null;
  if (opt.solution) solB = hel('button', {}, '看答案', bar);
  const ed = hel('div', { class: 'ed' }, '', box);
  const gut = hel('div', { class: 'gut' }, '', ed);
  const wrap = hel('div', { class: 'codewrap' }, '', ed);
  const pre = hel('pre', { class: 'hl' }, '', wrap);
  const ta = hel('textarea', { spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off' }, null, wrap);
  if (opt.readonly) ta.readOnly = true;
  const out = hel('div', { class: 'out' }, '', box);
  const verdict = hel('div', { class: 'verdict' }, '', box);
  ta.value = original;

  const refresh = () => {
    pre.innerHTML = pyHighlight(ta.value);
    const n = ta.value.split('\n').length;
    gut.textContent = [...Array(n).keys()].map(i => i + 1).join('\n');
    ta.style.height = 'auto';
    ta.style.height = Math.max(ta.scrollHeight, 60) + 'px';
  };
  ta.addEventListener('input', refresh);
  ta.addEventListener('scroll', () => { pre.scrollLeft = ta.scrollLeft; });
  ta.addEventListener('keydown', e => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(); return; }
    const s = ta.selectionStart, en = ta.selectionEnd, v = ta.value;
    if (e.key === 'Tab') {
      e.preventDefault();
      ta.value = v.slice(0, s) + '    ' + v.slice(en); ta.selectionStart = ta.selectionEnd = s + 4; refresh();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const lineStart = v.lastIndexOf('\n', s - 1) + 1, line = v.slice(lineStart, s);
      let ind = line.match(/^ */)[0]; if (/:\s*$/.test(line)) ind += '    ';
      ta.value = v.slice(0, s) + '\n' + ind + v.slice(en); ta.selectionStart = ta.selectionEnd = s + 1 + ind.length; refresh();
    } else if (e.key === 'Backspace' && s === en && s >= 4 && v.slice(s - 4, s) === '    ' && /^ *$/.test(v.slice(v.lastIndexOf('\n', s - 1) + 1, s))) {
      e.preventDefault(); ta.value = v.slice(0, s - 4) + v.slice(s); ta.selectionStart = ta.selectionEnd = s - 4; refresh();
    }
  });
  resetB.addEventListener('click', () => { ta.value = original; refresh(); out.innerHTML = ''; verdict.className = 'verdict'; verdict.innerHTML = ''; });
  solB && solB.addEventListener('click', () => {
    if (!window.confirm('先自己试 10 分钟再看答案效果最好。确定要用参考答案替换编辑器内容吗？')) return;
    ta.value = opt.solution.replace(/^\n/, '').replace(/\s+$/, ''); refresh();
  });

  let stdout = '';
  const sink = {
    out(text, cls) { stdout += cls ? '' : text; const sp = hel('span', cls ? { class: cls } : {}, null, out); sp.textContent = text; },
    lastLine() { const lines = stdout.split('\n'); return lines[lines.length - 1] || lines[lines.length - 2]; },
  };

  async function run() {
    runB.disabled = true; out.innerHTML = ''; verdict.className = 'verdict'; verdict.innerHTML = ''; stdout = '';
    // serialize runs: output routing (Py.sink) is global, so only one cell may execute at a time
    const prev = Py._chain; let release; Py._chain = new Promise(r => (release = r));
    await prev;
    if (!Py.py) hel('span', { class: 'sys' }, '⏳ 首次运行需要下载 Python 运行环境，约 10–30 秒…\n', out);
    try {
      const py = await Py.load();
      if (!Py.py) throw new Error('Pyodide failed to initialise');
      out.innerHTML = '';
      const code = ta.value;
      if (/^\s*(import|from)\s/m.test(code)) {
        hel('span', { class: 'sys' }, '⏳ 正在加载所需的库…\n', out);
        await py.loadPackagesFromImports(code);
        out.innerHTML = '';
      }
      let ns;
      if (opt.group) { if (!Py.groups[opt.group]) Py.groups[opt.group] = py.globals.get('dict')(); ns = Py.groups[opt.group]; }
      else ns = py.globals.get('dict')();
      Py.sink = sink;
      const res = (await py.globals.get('__agy_run')(code, ns)).toJs();
      const [kind, text, imgs] = res;
      if (kind === 'html') hel('div', {}, text, out);
      else if (kind === 'text') { const sp = hel('span', {}, null, out); sp.textContent = text + '\n'; }
      imgs.forEach(b64 => hel('img', { src: 'data:image/png;base64,' + b64 }, null, out));
      if (kind === 'error') {
        const sp = hel('span', { class: 'err' }, null, out); sp.textContent = text;
        const h = pyHint(text); if (h) hel('span', { class: 'hint' }, '💡 ' + h, out);
        if (opt.check || opt.pytest) { verdict.className = 'verdict bad'; verdict.textContent = '程序报错了，先修好错误再检查。'; }
        return;
      }
      if (!out.textContent && !imgs.length) hel('span', { class: 'sys' }, '（程序运行完毕，没有输出）', out);
      let msg = true;
      if (opt.pytest) { const r = await py.globals.get('__agy_test')(opt.pytest, ns); msg = r === '' ? true : r; }
      if (msg === true && opt.check) msg = await opt.check({ stdout, ns, py });
      if (opt.check || opt.pytest) {
        if (msg === true) { verdict.className = 'verdict ok'; verdict.innerHTML = '✓ 通过检查！' + (opt.okMsg || ''); if (opt.prog) Progress.mark(opt.prog); }
        else { verdict.className = 'verdict bad'; verdict.innerHTML = '✗ ' + msg; }
      }
    } finally {
      Py.sink = null;
      runB.disabled = false;
      release();
    }
  }
  runB.addEventListener('click', run);
  refresh();
  // refresh again once fonts/layout settle (height depends on rendered size)
  requestAnimationFrame(refresh);
  return { box, textarea: ta, run, get code() { return ta.value; } };
}
