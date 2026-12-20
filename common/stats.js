// stats.js — numerical library for the multivariate-statistics course.
// Everything the interactive figures compute (p-values, regression, PCA, clustering, ...) lives here,
// so the numbers on screen are real computations rather than canned values.
// Conventions follow SPSS: sample variance uses n-1, Levene test is mean-centred, Wald = (B/SE)^2.

const St = (() => {
  const need = (c, m) => { if (!c) throw new Error('stats.js: ' + m); };

  /* ---------- descriptive ---------- */
  const sum = a => a.reduce((s, v) => s + v, 0);
  const mean = a => { need(a.length > 0, 'mean of empty array'); return sum(a) / a.length; };
  const variance = a => { need(a.length > 1, 'variance needs n>1'); const m = mean(a); return sum(a.map(v => (v - m) ** 2)) / (a.length - 1); };
  const sd = a => Math.sqrt(variance(a));
  const quantile = (a, q) => { // type 7 (Excel/R default)
    need(a.length > 0, 'quantile of empty array');
    const s = a.slice().sort((x, y) => x - y), h = (s.length - 1) * q, lo = Math.floor(h);
    return lo + 1 < s.length ? s[lo] + (h - lo) * (s[lo + 1] - s[lo]) : s[lo];
  };
  const median = a => quantile(a, 0.5);
  // SPSS Tukey-hinge style box summary: quartiles, whiskers at most 1.5 IQR, outliers (○) and extremes (*, >3 IQR)
  function boxStats(a) {
    const q1 = quantile(a, .25), q3 = quantile(a, .75), iqr = q3 - q1, md = median(a);
    const inner = a.filter(v => v >= q1 - 1.5 * iqr && v <= q3 + 1.5 * iqr);
    return {
      q1, q3, median: md, iqr, lo: Math.min(...inner), hi: Math.max(...inner),
      outliers: a.filter(v => (v < q1 - 1.5 * iqr || v > q3 + 1.5 * iqr) && v >= q1 - 3 * iqr && v <= q3 + 3 * iqr),
      extremes: a.filter(v => v < q1 - 3 * iqr || v > q3 + 3 * iqr),
    };
  }
  const cov = (x, y) => { need(x.length === y.length && x.length > 1, 'cov needs equal-length arrays, n>1'); const mx = mean(x), my = mean(y); return sum(x.map((v, i) => (v - mx) * (y[i] - my))) / (x.length - 1); };
  const corr = (x, y) => cov(x, y) / (sd(x) * sd(y));
  function ranks(a) { // average ranks for ties, 1-based
    const idx = a.map((v, i) => [v, i]).sort((p, q) => p[0] - q[0]), r = new Array(a.length);
    for (let i = 0; i < idx.length;) {
      let j = i; while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++;
      const avg = (i + j) / 2 + 1; for (let k = i; k <= j; k++) r[idx[k][1]] = avg; i = j + 1;
    }
    return r;
  }
  const spearman = (x, y) => corr(ranks(x), ranks(y));
  // first-order partial correlation r_xy·z
  function partialCorr(x, y, z) {
    const rxy = corr(x, y), rxz = corr(x, z), ryz = corr(y, z);
    return (rxy - rxz * ryz) / Math.sqrt((1 - rxz ** 2) * (1 - ryz ** 2));
  }
  // significance of a correlation coefficient (t test with n-2-k df, k = number of controlled variables)
  function corrTest(r, n, k = 0) { const df = n - 2 - k; const t = r * Math.sqrt(df / (1 - r * r)); return { r, t, df, p: tPTwo(t, df) }; }
  const zscore = a => { const m = mean(a), s = sd(a); return a.map(v => (v - m) / s); };

  /* ---------- special functions ---------- */
  function lnGamma(z) { // Lanczos approximation, g=7
    const c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - lnGamma(1 - z);
    z -= 1; let x = c[0]; for (let i = 1; i < 9; i++) x += c[i] / (z + i);
    const t = z + 7.5; return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
  }
  function betacf(a, b, x) { // continued fraction for incomplete beta (Numerical Recipes)
    const MAXIT = 300, EPS = 3e-14, FPMIN = 1e-300;
    let qab = a + b, qap = a + 1, qam = a - 1, c = 1, d = 1 - qab * x / qap;
    if (Math.abs(d) < FPMIN) d = FPMIN; d = 1 / d; let h = d;
    for (let m = 1; m <= MAXIT; m++) {
      const m2 = 2 * m; let aa = m * (b - m) * x / ((qam + m2) * (a + m2));
      d = 1 + aa * d; if (Math.abs(d) < FPMIN) d = FPMIN; c = 1 + aa / c; if (Math.abs(c) < FPMIN) c = FPMIN; d = 1 / d; h *= d * c;
      aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
      d = 1 + aa * d; if (Math.abs(d) < FPMIN) d = FPMIN; c = 1 + aa / c; if (Math.abs(c) < FPMIN) c = FPMIN; d = 1 / d;
      const del = d * c; h *= del; if (Math.abs(del - 1) < EPS) return h;
    }
    throw new Error('stats.js: betacf did not converge');
  }
  function ibeta(x, a, b) { // regularized incomplete beta I_x(a,b)
    need(x >= 0 && x <= 1, 'ibeta x out of [0,1]: ' + x);
    if (x === 0 || x === 1) return x;
    const bt = Math.exp(lnGamma(a + b) - lnGamma(a) - lnGamma(b) + a * Math.log(x) + b * Math.log(1 - x));
    return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b;
  }
  function gammaP(a, x) { // regularized lower incomplete gamma
    need(x >= 0 && a > 0, 'gammaP bad args');
    if (x === 0) return 0;
    if (x < a + 1) {
      let ap = a, s = 1 / a, del = s;
      for (let n = 0; n < 500; n++) { ap++; del *= x / ap; s += del; if (Math.abs(del) < Math.abs(s) * 3e-15) break; }
      return s * Math.exp(-x + a * Math.log(x) - lnGamma(a));
    }
    return 1 - gammaQcf(a, x);
  }
  function gammaQcf(a, x) {
    const FPMIN = 1e-300; let b = x + 1 - a, c = 1 / FPMIN, d = 1 / b, h = d;
    for (let i = 1; i < 500; i++) {
      const an = -i * (i - a); b += 2; d = an * d + b; if (Math.abs(d) < FPMIN) d = FPMIN; c = b + an / c; if (Math.abs(c) < FPMIN) c = FPMIN; d = 1 / d;
      const del = d * c; h *= del; if (Math.abs(del - 1) < 3e-15) break;
    }
    return Math.exp(-x + a * Math.log(x) - lnGamma(a)) * h;
  }
  const gammaQ = (a, x) => (x < a + 1 ? 1 - gammaP(a, x) : gammaQcf(a, x));

  /* ---------- distributions ---------- */
  function erfc(x) { // Chebyshev approximation, |error| < 1.2e-7
    const z = Math.abs(x), t = 1 / (1 + 0.5 * z);
    const r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
    return x >= 0 ? r : 2 - r;
  }
  const normCdf = x => 0.5 * erfc(-x / Math.SQRT2);
  const normPdf = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
  function normInv(p) { // Acklam
    need(p > 0 && p < 1, 'normInv p out of (0,1)');
    const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239];
    const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
    const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
    const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
    const pl = 0.02425;
    if (p < pl) { const q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    if (p > 1 - pl) return -normInv(1 - p);
    const q = p - 0.5, r = q * q;
    return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  }
  const tPdf = (t, df) => Math.exp(lnGamma((df + 1) / 2) - lnGamma(df / 2) - 0.5 * Math.log(df * Math.PI) - (df + 1) / 2 * Math.log(1 + t * t / df));
  function tCdf(t, df) { need(df > 0, 'tCdf df must be > 0'); const p = 0.5 * ibeta(df / (df + t * t), df / 2, 0.5); return t > 0 ? 1 - p : p; }
  function tPTwo(t, df) { need(df > 0, 'tPTwo df must be > 0'); return ibeta(df / (df + t * t), df / 2, 0.5); }
  function tInv(p, df) { // quantile via bisection on tCdf
    need(p > 0 && p < 1, 'tInv p out of (0,1)');
    let lo = -1e3, hi = 1e3;
    for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (tCdf(mid, df) < p) lo = mid; else hi = mid; }
    return (lo + hi) / 2;
  }
  const fPdf = (x, d1, d2) => x <= 0 ? 0 : Math.exp(0.5 * d1 * Math.log(d1) + 0.5 * d2 * Math.log(d2) + (d1 / 2 - 1) * Math.log(x) - (d1 + d2) / 2 * Math.log(d2 + d1 * x) - (lnGamma(d1 / 2) + lnGamma(d2 / 2) - lnGamma((d1 + d2) / 2)));
  const fCdf = (x, d1, d2) => x <= 0 ? 0 : ibeta(d1 * x / (d1 * x + d2), d1 / 2, d2 / 2);
  const fP = (x, d1, d2) => x <= 0 ? 1 : ibeta(d2 / (d2 + d1 * x), d2 / 2, d1 / 2);
  function fInv(p, d1, d2) { let lo = 0, hi = 1e4; for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (fCdf(mid, d1, d2) < p) lo = mid; else hi = mid; } return (lo + hi) / 2; }
  const chi2Pdf = (x, k) => x <= 0 ? 0 : Math.exp((k / 2 - 1) * Math.log(x) - x / 2 - (k / 2) * Math.log(2) - lnGamma(k / 2));
  const chi2Cdf = (x, k) => x <= 0 ? 0 : gammaP(k / 2, x / 2);
  const chi2P = (x, k) => x <= 0 ? 1 : gammaQ(k / 2, x / 2);
  function chi2Inv(p, k) { let lo = 0, hi = 1e4; for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (chi2Cdf(mid, k) < p) lo = mid; else hi = mid; } return (lo + hi) / 2; }

  /* ---------- t tests ---------- */
  const groupStats = a => ({ n: a.length, mean: mean(a), sd: sd(a), se: sd(a) / Math.sqrt(a.length) });
  function tTest1(x, mu0 = 0, conf = 0.95) {
    const g = groupStats(x), df = g.n - 1, t = (g.mean - mu0) / g.se, q = tInv(1 - (1 - conf) / 2, df);
    return { ...g, mu0, diff: g.mean - mu0, t, df, p: tPTwo(t, df), ci: [g.mean - mu0 - q * g.se, g.mean - mu0 + q * g.se] };
  }
  function leveneTest(groups) { // mean-centred, as SPSS
    const z = groups.map(g => { const m = mean(g); return g.map(v => Math.abs(v - m)); });
    const r = anova1(z);
    return { F: r.F, df1: r.dfb, df2: r.dfw, p: r.p };
  }
  function tTestInd(x, y, conf = 0.95) {
    const g1 = groupStats(x), g2 = groupStats(y), diff = g1.mean - g2.mean;
    const dfE = g1.n + g2.n - 2;
    const sp2 = ((g1.n - 1) * g1.sd ** 2 + (g2.n - 1) * g2.sd ** 2) / dfE;
    const seE = Math.sqrt(sp2 * (1 / g1.n + 1 / g2.n));
    const v1 = g1.sd ** 2 / g1.n, v2 = g2.sd ** 2 / g2.n, seW = Math.sqrt(v1 + v2);
    const dfW = (v1 + v2) ** 2 / (v1 ** 2 / (g1.n - 1) + v2 ** 2 / (g2.n - 1));
    const mk = (se, df) => { const t = diff / se, q = tInv(1 - (1 - conf) / 2, df); return { t, df, p: tPTwo(t, df), se, diff, ci: [diff - q * se, diff + q * se] }; };
    return { g1, g2, levene: leveneTest([x, y]), equal: mk(seE, dfE), welch: mk(seW, dfW) };
  }
  function tTestPaired(x, y, conf = 0.95) {
    need(x.length === y.length, 'paired t test needs equal lengths');
    const d = x.map((v, i) => v - y[i]);
    return { ...tTest1(d, 0, conf), r: corr(x, y), g1: groupStats(x), g2: groupStats(y), d };
  }

  /* ---------- ANOVA ---------- */
  function anova1(groups) {
    need(groups.length >= 2, 'anova1 needs >= 2 groups');
    const all = groups.flat(), gm = mean(all), N = all.length, k = groups.length;
    const means = groups.map(mean);
    const ssb = sum(groups.map((g, i) => g.length * (means[i] - gm) ** 2));
    const ssw = sum(groups.map((g, i) => sum(g.map(v => (v - means[i]) ** 2))));
    const dfb = k - 1, dfw = N - k, msb = ssb / dfb, msw = ssw / dfw, F = msb / msw;
    return { ssb, ssw, sst: ssb + ssw, dfb, dfw, dft: N - 1, msb, msw, F, p: fP(F, dfb, dfw), means, grand: gm, eta2: ssb / (ssb + ssw), ns: groups.map(g => g.length) };
  }
  // Post-hoc pairwise comparisons using the pooled MSW (LSD; Bonferroni multiplies p by number of pairs).
  function postHoc(groups, method = 'lsd') {
    const r = anova1(groups), out = [], m = groups.length * (groups.length - 1) / 2;
    for (let i = 0; i < groups.length; i++) for (let j = i + 1; j < groups.length; j++) {
      const diff = r.means[i] - r.means[j], se = Math.sqrt(r.msw * (1 / groups[i].length + 1 / groups[j].length)), t = diff / se;
      let p = tPTwo(t, r.dfw); if (method === 'bonferroni') p = Math.min(1, p * m);
      out.push({ i, j, diff, se, t, p });
    }
    return out;
  }
  // Two-way ANOVA for a balanced design. cells[a][b] = array of observations (same n in every cell).
  function anova2(cells) {
    const A = cells.length, B = cells[0].length, n = cells[0][0].length;
    cells.forEach(r => { need(r.length === B, 'anova2: ragged cells'); r.forEach(c => need(c.length === n, 'anova2 requires a balanced design')); });
    const all = cells.flat(2), gm = mean(all);
    const cm = cells.map(r => r.map(mean));
    const am = cells.map(r => mean(r.flat())), bm = [...Array(B).keys()].map(j => mean(cells.map(r => r[j]).flat()));
    const ssA = B * n * sum(am.map(v => (v - gm) ** 2)), ssB = A * n * sum(bm.map(v => (v - gm) ** 2));
    const ssCells = n * sum(cm.flat().map(v => (v - gm) ** 2)), ssAB = ssCells - ssA - ssB;
    const ssE = sum(cells.map((r, i) => sum(r.map((c, j) => sum(c.map(v => (v - cm[i][j]) ** 2))))));
    const dfA = A - 1, dfB = B - 1, dfAB = dfA * dfB, dfE = A * B * (n - 1), msE = ssE / dfE;
    const row = (ss, df) => ({ ss, df, ms: ss / df, F: ss / df / msE, p: fP(ss / df / msE, df, dfE) });
    return { A: row(ssA, dfA), B: row(ssB, dfB), AB: row(ssAB, dfAB), E: { ss: ssE, df: dfE, ms: msE }, T: { ss: ssA + ssB + ssAB + ssE, df: A * B * n - 1 }, cellMeans: cm, aMeans: am, bMeans: bm, grand: gm };
  }

  /* ---------- matrices ---------- */
  const zeros = (r, c) => Array.from({ length: r }, () => new Array(c).fill(0));
  const T = M => M[0].map((_, j) => M.map(r => r[j]));
  function mul(A, B) {
    need(A[0].length === B.length, `mul: shape mismatch ${A.length}x${A[0].length} · ${B.length}x${B[0].length}`);
    const C = zeros(A.length, B[0].length);
    for (let i = 0; i < A.length; i++) for (let k = 0; k < B.length; k++) { const a = A[i][k]; if (a) for (let j = 0; j < B[0].length; j++) C[i][j] += a * B[k][j]; }
    return C;
  }
  const mulVec = (A, v) => A.map(r => sum(r.map((a, j) => a * v[j])));
  function inv(M) { // Gauss-Jordan with partial pivoting
    const n = M.length, A = M.map((r, i) => [...r, ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))]);
    for (let c = 0; c < n; c++) {
      let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
      need(Math.abs(A[p][c]) > 1e-12, 'matrix is singular (perfect multicollinearity?)');
      [A[c], A[p]] = [A[p], A[c]];
      const d = A[c][c]; for (let j = 0; j < 2 * n; j++) A[c][j] /= d;
      for (let r = 0; r < n; r++) if (r !== c) { const f = A[r][c]; if (f) for (let j = 0; j < 2 * n; j++) A[r][j] -= f * A[c][j]; }
    }
    return A.map(r => r.slice(n));
  }
  function det(M) {
    const n = M.length, A = M.map(r => r.slice()); let d = 1;
    for (let c = 0; c < n; c++) {
      let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
      if (Math.abs(A[p][c]) < 1e-15) return 0;
      if (p !== c) { [A[c], A[p]] = [A[p], A[c]]; d = -d; }
      d *= A[c][c];
      for (let r = c + 1; r < n; r++) { const f = A[r][c] / A[c][c]; for (let j = c; j < n; j++) A[r][j] -= f * A[c][j]; }
    }
    return d;
  }
  // Symmetric eigen-decomposition (cyclic Jacobi). Returns values (desc) and vectors as columns of V.
  function eigSym(S) {
    const n = S.length, A = S.map(r => r.slice()), V = zeros(n, n);
    for (let i = 0; i < n; i++) V[i][i] = 1;
    for (let sweep = 0; sweep < 100; sweep++) {
      let off = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += A[i][j] ** 2;
      if (off < 1e-22) break;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
        if (Math.abs(A[p][q]) < 1e-300) continue;
        const th = (A[q][q] - A[p][p]) / (2 * A[p][q]);
        const t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
        for (let k = 0; k < n; k++) { const akp = A[k][p], akq = A[k][q]; A[k][p] = c * akp - s * akq; A[k][q] = s * akp + c * akq; }
        for (let k = 0; k < n; k++) { const apk = A[p][k], aqk = A[q][k]; A[p][k] = c * apk - s * aqk; A[q][k] = s * apk + c * aqk; }
        for (let k = 0; k < n; k++) { const vkp = V[k][p], vkq = V[k][q]; V[k][p] = c * vkp - s * vkq; V[k][q] = s * vkp + c * vkq; }
      }
    }
    const order = [...Array(n).keys()].sort((i, j) => A[j][j] - A[i][i]);
    const values = order.map(i => A[i][i]);
    const vectors = V.map(r => order.map(i => r[i]));
    // sign convention: make the largest-|.| entry of each eigenvector positive
    for (let j = 0; j < n; j++) {
      let big = 0; for (let i = 0; i < n; i++) if (Math.abs(vectors[i][j]) > Math.abs(vectors[big][j])) big = i;
      if (vectors[big][j] < 0) for (let i = 0; i < n; i++) vectors[i][j] = -vectors[i][j];
    }
    return { values, vectors };
  }
  // columns helpers: X is an array of rows
  const col = (X, j) => X.map(r => r[j]);
  const corrMatrix = X => { const p = X[0].length, cols = [...Array(p).keys()].map(j => col(X, j)); return cols.map(a => cols.map(b => corr(a, b))); };
  const covMatrix = X => { const p = X[0].length, cols = [...Array(p).keys()].map(j => col(X, j)); return cols.map(a => cols.map(b => cov(a, b))); };
  const standardize = X => { const p = X[0].length, ms = [...Array(p).keys()].map(j => mean(col(X, j))), ss = [...Array(p).keys()].map(j => sd(col(X, j))); return X.map(r => r.map((v, j) => (v - ms[j]) / ss[j])); };

  /* ---------- linear regression (OLS) ---------- */
  // X: rows of predictor values (no intercept column); y: array. Returns SPSS-like output.
  function ols(X, y, conf = 0.95) {
    const n = y.length, k = X[0].length;
    need(X.length === n, 'ols: X and y length differ');
    need(n > k + 1, 'ols: need more observations than predictors + 1');
    const D = X.map(r => [1, ...r]);
    const XtXi = inv(mul(T(D), D));
    const b = mulVec(XtXi, mulVec(T(D), y));
    const fitted = D.map(r => sum(r.map((v, j) => v * b[j])));
    const resid = y.map((v, i) => v - fitted[i]);
    const my = mean(y), sse = sum(resid.map(e => e * e)), sst = sum(y.map(v => (v - my) ** 2)), ssr = sst - sse;
    const dfR = k, dfE = n - k - 1, mse = sse / dfE;
    const se = XtXi.map((r, i) => Math.sqrt(r[i] * mse));
    const t = b.map((v, i) => v / se[i]), p = t.map(v => tPTwo(v, dfE)), q = tInv(1 - (1 - conf) / 2, dfE);
    const sy = sd(y), sxs = [...Array(k).keys()].map(j => sd(col(X, j)));
    const beta = [null, ...b.slice(1).map((v, j) => v * sxs[j] / sy)];
    const r2 = ssr / sst, adjR2 = 1 - (1 - r2) * (n - 1) / dfE, F = (ssr / dfR) / mse;
    let dwNum = 0; for (let i = 1; i < n; i++) dwNum += (resid[i] - resid[i - 1]) ** 2;
    const vif = k > 1 ? [...Array(k).keys()].map(j => { const others = X.map(r => r.filter((_, m) => m !== j)); const r2j = ols(others, col(X, j)).r2; return 1 / (1 - r2j); }) : [1];
    return {
      n, k, b, se, t, p, beta, ci: b.map((v, i) => [v - q * se[i], v + q * se[i]]),
      fitted, resid, sse, ssr, sst, dfR, dfE, mse, r: Math.sqrt(Math.max(r2, 0)), r2, adjR2, F, pF: fP(F, dfR, dfE),
      seEst: Math.sqrt(mse), dw: dwNum / sse, vif, tolerance: vif.map(v => 1 / v),
      stdResid: resid.map(e => e / Math.sqrt(mse)),
      predict: row => b[0] + sum(row.map((v, j) => v * b[j + 1])),
    };
  }
  const simpleReg = (x, y) => ols(x.map(v => [v]), y);

  /* ---------- PCA / factor analysis ---------- */
  function kmo(R) {
    const p = R.length, Ri = inv(R); let r2 = 0, a2 = 0;
    for (let i = 0; i < p; i++) for (let j = 0; j < p; j++) if (i !== j) { r2 += R[i][j] ** 2; a2 += (-Ri[i][j] / Math.sqrt(Ri[i][i] * Ri[j][j])) ** 2; }
    return r2 / (r2 + a2);
  }
  function bartlett(R, n) {
    const p = R.length, d = det(R);
    need(d > 0, 'bartlett: correlation matrix is not positive definite');
    const chi2 = -(n - 1 - (2 * p + 5) / 6) * Math.log(d), df = p * (p - 1) / 2;
    return { chi2, df, p: chi2P(chi2, df) };
  }
  // PCA on the correlation matrix (SPSS default). Scores are standardized component scores (mean 0, var 1).
  function pca(X) {
    const R = corrMatrix(X), { values, vectors } = eigSym(R), p = R.length, tot = sum(values);
    const loadings = vectors.map(r => r.map((v, j) => v * Math.sqrt(Math.max(values[j], 0))));
    const Z = standardize(X);
    const scores = Z.map(z => values.map((lam, j) => sum(z.map((v, i) => v * vectors[i][j])) / Math.sqrt(lam)));
    let c = 0;
    return { R, values, vectors, loadings, scores, prop: values.map(v => v / tot), cum: values.map(v => (c += v / tot)), p };
  }
  // Varimax rotation with Kaiser normalization. L: p x m loadings.
  function varimax(L, maxIter = 100) {
    const p = L.length, m = L[0].length;
    if (m < 2) return { L: L.map(r => r.slice()), R: [[1]] };
    const h = L.map(r => Math.sqrt(sum(r.map(v => v * v))));
    let A = L.map((r, i) => r.map(v => v / h[i])), Rot = zeros(m, m);
    for (let i = 0; i < m; i++) Rot[i][i] = 1;
    for (let it = 0; it < maxIter; it++) {
      let changed = false;
      for (let a = 0; a < m; a++) for (let b = a + 1; b < m; b++) {
        let A1 = 0, B1 = 0, C1 = 0, D1 = 0;
        for (let i = 0; i < p; i++) { const x = A[i][a], y = A[i][b], u = x * x - y * y, v = 2 * x * y; A1 += u; B1 += v; C1 += u * u - v * v; D1 += 2 * u * v; }
        const num = D1 - 2 * A1 * B1 / p, den = C1 - (A1 * A1 - B1 * B1) / p, phi = Math.atan2(num, den) / 4;
        if (Math.abs(phi) > 1e-10) {
          changed = true; const c = Math.cos(phi), s = Math.sin(phi);
          for (let i = 0; i < p; i++) { const x = A[i][a], y = A[i][b]; A[i][a] = c * x + s * y; A[i][b] = -s * x + c * y; }
          for (let i = 0; i < m; i++) { const x = Rot[i][a], y = Rot[i][b]; Rot[i][a] = c * x + s * y; Rot[i][b] = -s * x + c * y; }
        }
      }
      if (!changed) break;
    }
    A = A.map((r, i) => r.map(v => v * h[i]));
    // SPSS-style: make column sums positive, order columns by explained variance
    for (let j = 0; j < m; j++) if (sum(col(A, j)) < 0) { A.forEach(r => (r[j] = -r[j])); Rot.forEach(r => (r[j] = -r[j])); }
    const ssq = [...Array(m).keys()].map(j => sum(col(A, j).map(v => v * v))), ord = [...Array(m).keys()].sort((i, j) => ssq[j] - ssq[i]);
    return { L: A.map(r => ord.map(j => r[j])), R: Rot.map(r => ord.map(j => r[j])) };
  }
  // Factor analysis: principal-component extraction of m factors + optional varimax.
  function factorAnalysis(X, m, rotate = true) {
    const P = pca(X), n = X.length;
    const L0 = P.loadings.map(r => r.slice(0, m));
    const rot = rotate ? varimax(L0) : { L: L0 };
    const L = rot.L, comm = L.map(r => sum(r.map(v => v * v)));
    const ssq = [...Array(m).keys()].map(j => sum(col(L, j).map(v => v * v)));
    // regression-method factor scores: F = Z R^{-1} L
    const W = mul(inv(P.R), L), Z = standardize(X), scores = Z.map(z => mulVec(T(W), z));
    return { pca: P, unrotated: L0, L, communalities: comm, ssq, prop: ssq.map(v => v / P.p), kmo: kmo(P.R), bartlett: bartlett(P.R, n), scores };
  }

  /* ---------- clustering ---------- */
  const dist = (a, b) => Math.sqrt(sum(a.map((v, i) => (v - b[i]) ** 2)));
  // K-means; returns the full history so the figure can animate it. init: array of k starting centres.
  function kmeans(P, k, init, maxIter = 50) {
    need(init && init.length === k, 'kmeans needs k initial centres');
    let C = init.map(c => c.slice()); const hist = [];
    for (let it = 0; it < maxIter; it++) {
      const lab = P.map(p => { let b = 0; for (let j = 1; j < k; j++) if (dist(p, C[j]) < dist(p, C[b])) b = j; return b; });
      hist.push({ centers: C.map(c => c.slice()), labels: lab });
      const NC = C.map((c, j) => { const mem = P.filter((_, i) => lab[i] === j); return mem.length ? c.map((_, d) => mean(mem.map(m => m[d]))) : c.slice(); });
      const moved = Math.max(...NC.map((c, j) => dist(c, C[j])));
      C = NC; if (moved < 1e-9) break;
    }
    const last = hist[hist.length - 1];
    const wss = sum(P.map((p, i) => dist(p, last.centers[last.labels[i]]) ** 2));
    return { centers: last.centers, labels: last.labels, history: hist, wss };
  }
  // Agglomerative clustering. method: single | complete | average | centroid | ward. Returns merge list.
  // Each merge {a, b, d, size, id}: ids < n are points, id = n + step for new clusters. Distances are Euclidean
  // (ward uses the increase in within-cluster sum of squares, like SPSS's squared-Euclidean Ward schedule).
  function hclust(P, method = 'average') {
    const n = P.length;
    let clusters = P.map((p, i) => ({ id: i, members: [i], centroid: p.slice() }));
    const merges = [];
    const cd = (A, B) => {
      if (method === 'centroid') return dist(A.centroid, B.centroid);
      if (method === 'ward') return (A.members.length * B.members.length) / (A.members.length + B.members.length) * dist(A.centroid, B.centroid) ** 2;
      const ds = []; A.members.forEach(i => B.members.forEach(j => ds.push(dist(P[i], P[j]))));
      return method === 'single' ? Math.min(...ds) : method === 'complete' ? Math.max(...ds) : mean(ds);
    };
    let step = 0;
    while (clusters.length > 1) {
      let bi = 0, bj = 1, bd = Infinity;
      for (let i = 0; i < clusters.length; i++) for (let j = i + 1; j < clusters.length; j++) { const d = cd(clusters[i], clusters[j]); if (d < bd) { bd = d; bi = i; bj = j; } }
      const A = clusters[bi], B = clusters[bj], members = [...A.members, ...B.members];
      const centroid = A.centroid.map((_, d) => mean(members.map(m => P[m][d])));
      const nc = { id: n + step, members, centroid };
      merges.push({ a: A.id, b: B.id, d: bd, size: members.length, id: nc.id, members: members.slice() });
      clusters = clusters.filter((_, i) => i !== bi && i !== bj); clusters.push(nc); step++;
    }
    return merges;
  }
  // Cut a merge list into g clusters -> label per point.
  function cutTree(merges, n, g) {
    const lab = [...Array(n).keys()], parent = {};
    merges.slice(0, n - g).forEach(m => m.members.forEach(i => (parent[i] = m.id)));
    const raw = lab.map(i => parent[i] ?? i), uniq = [...new Set(raw)];
    return raw.map(v => uniq.indexOf(v));
  }

  /* ---------- discriminant analysis ---------- */
  // Linear discriminant analysis with pooled covariance (Fisher classification functions, SPSS style).
  function lda(X, y, priors) {
    const classes = [...new Set(y)].sort((a, b) => a - b), p = X[0].length, n = X.length, g = classes.length;
    const groups = classes.map(c => X.filter((_, i) => y[i] === c));
    const means = groups.map(G => [...Array(p).keys()].map(j => mean(col(G, j))));
    const W = zeros(p, p);
    groups.forEach((G, k) => G.forEach(r => { for (let a = 0; a < p; a++) for (let b = 0; b < p; b++) W[a][b] += (r[a] - means[k][a]) * (r[b] - means[k][b]); }));
    const S = W.map(r => r.map(v => v / (n - g))), Si = inv(S);
    const pr = priors || groups.map(() => 1 / g);
    const coef = means.map(m => mulVec(Si, m));
    const const0 = means.map((m, k) => -0.5 * sum(m.map((v, j) => v * coef[k][j])) + Math.log(pr[k]));
    const scoreAll = r => coef.map((c, k) => const0[k] + sum(c.map((v, j) => v * r[j])));
    const predict = r => { const s = scoreAll(r); let b = 0; s.forEach((v, k) => { if (v > s[b]) b = k; }); return classes[b]; };
    const pred = X.map(predict);
    const conf = classes.map(a => classes.map(b => y.filter((v, i) => v === a && pred[i] === b).length));
    // canonical discriminant directions: eigenvectors of W^-1 B
    const gm = [...Array(p).keys()].map(j => mean(col(X, j)));
    const B = zeros(p, p);
    groups.forEach((G, k) => { for (let a = 0; a < p; a++) for (let b = 0; b < p; b++) B[a][b] += G.length * (means[k][a] - gm[a]) * (means[k][b] - gm[b]); });
    return { classes, means, S, coef, const0, predict, scoreAll, pred, confusion: conf, accuracy: pred.filter((v, i) => v === y[i]).length / n, W, B };
  }

  /* ---------- logistic regression ---------- */
  const sigmoid = z => 1 / (1 + Math.exp(-z));
  function logistic(X, y, maxIter = 50) {
    const n = y.length, D = X.map(r => [1, ...r]), k = D[0].length;
    need(y.every(v => v === 0 || v === 1), 'logistic: y must be 0/1');
    let b = new Array(k).fill(0), H;
    for (let it = 0; it < maxIter; it++) {
      const pr = D.map(r => sigmoid(sum(r.map((v, j) => v * b[j]))));
      const g = new Array(k).fill(0); H = zeros(k, k);
      D.forEach((r, i) => { const w = pr[i] * (1 - pr[i]); for (let a = 0; a < k; a++) { g[a] += r[a] * (y[i] - pr[i]); for (let c = 0; c < k; c++) H[a][c] += w * r[a] * r[c]; } });
      const step = mulVec(inv(H), g);
      b = b.map((v, j) => v + step[j]);
      if (Math.max(...step.map(Math.abs)) < 1e-10) break;
      need(b.every(isFinite), 'logistic: did not converge (complete separation?)');
    }
    const cov = inv(H), se = cov.map((r, i) => Math.sqrt(r[i]));
    const prob = D.map(r => sigmoid(sum(r.map((v, j) => v * b[j]))));
    const ll = sum(y.map((v, i) => v ? Math.log(prob[i]) : Math.log(1 - prob[i])));
    const p1 = mean(y), ll0 = n * (p1 * Math.log(p1) + (1 - p1) * Math.log(1 - p1));
    const coxSnell = 1 - Math.exp(2 * (ll0 - ll) / n), nagel = coxSnell / (1 - Math.exp(2 * ll0 / n));
    const wald = b.map((v, i) => (v / se[i]) ** 2);
    const pred = prob.map(p => (p >= 0.5 ? 1 : 0));
    const chi2 = 2 * (ll - ll0);
    return {
      b, se, wald, p: wald.map(w => chi2P(w, 1)), expB: b.map(Math.exp), prob, pred,
      m2LL: -2 * ll, m2LL0: -2 * ll0, chi2, chi2p: chi2P(chi2, k - 1), coxSnell, nagelkerke: nagel,
      table: [[0, 1].map(c => y.filter((v, i) => v === 0 && pred[i] === c).length), [0, 1].map(c => y.filter((v, i) => v === 1 && pred[i] === c).length)],
      accuracy: pred.filter((v, i) => v === y[i]).length / n,
      predict: row => sigmoid(b[0] + sum(row.map((v, j) => v * b[j + 1]))),
    };
  }

  /* ---------- contingency tables ---------- */
  function chi2Test(tab) {
    const R = tab.length, C = tab[0].length, rs = tab.map(sum), cs = [...Array(C).keys()].map(j => sum(col(tab, j))), N = sum(rs);
    const E = tab.map((r, i) => r.map((_, j) => rs[i] * cs[j] / N));
    let chi2 = 0; tab.forEach((r, i) => r.forEach((o, j) => (chi2 += (o - E[i][j]) ** 2 / E[i][j])));
    const df = (R - 1) * (C - 1);
    return { chi2, df, p: chi2P(chi2, df), expected: E, rowSums: rs, colSums: cs, N, cramerV: Math.sqrt(chi2 / (N * (Math.min(R, C) - 1))), minExpected: Math.min(...E.flat()), lowExpected: E.flat().filter(v => v < 5).length };
  }

  return {
    sum, mean, variance, sd, quantile, median, boxStats, cov, corr, ranks, spearman, partialCorr, corrTest, zscore, groupStats,
    lnGamma, ibeta, gammaP, gammaQ, erfc, normCdf, normPdf, normInv, tPdf, tCdf, tPTwo, tInv, fPdf, fCdf, fP, fInv, chi2Pdf, chi2Cdf, chi2P, chi2Inv,
    tTest1, tTestInd, tTestPaired, leveneTest, anova1, postHoc, anova2,
    zeros, T, mul, mulVec, inv, det, eigSym, col, corrMatrix, covMatrix, standardize,
    ols, simpleReg, kmo, bartlett, pca, varimax, factorAnalysis,
    dist, kmeans, hclust, cutTree, lda, sigmoid, logistic, chi2Test,
  };
})();
if (typeof module !== 'undefined') module.exports = St;
