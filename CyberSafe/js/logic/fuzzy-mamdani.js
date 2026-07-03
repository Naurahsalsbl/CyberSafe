// ===== fuzzy-mamdani.js =====
// Berisi 2 mesin Fuzzy Mamdani:
//   1) classifyComment()  -> Tahap 1: klasifikasi 1 komentar (Aman/Perlu Perhatian/Hate Comment)
//   2) runFuzzyMamdani()  -> Tahap 3: risk level akun/video (Views x Persentase Hate)
// Keduanya pakai mesin fuzzifikasi-implikasi-agregasi-defuzzifikasi yang SAMA (reuse),
// cuma beda variabel & rule table.

// --- Membership Functions (generik, dipakai di kedua tahap) ---
function trapezoid(x, a, b, c, d) {
  if (x <= a || x >= d) return 0;
  if (x >= b && x <= c) return 1;
  if (x < b) return (x - a) / (b - a);
  return (d - x) / (d - c);
}
function triangle(x, a, b, c) {
  if (x <= a || x >= c) return 0;
  if (x === b) return 1;
  if (x < b) return (x - a) / (b - a);
  return (c - x) / (c - b);
}
// Bahu kiri: penuh (1) sampai titik b, turun ke 0 di titik c, lalu tetap 0
function leftShoulder(x, b, c) {
  if (x <= b) return 1;
  if (x >= c) return 0;
  return (c - x) / (c - b);
}
// Bahu kanan: 0 sampai titik a, naik ke 1 di titik b, lalu tetap 1 (tak terbatas atas)
function rightShoulder(x, a, b) {
  if (x <= a) return 0;
  if (x >= b) return 1;
  return (x - a) / (b - a);
}

// --- Defuzzifikasi centroid generik (dipakai Tahap 1 & Tahap 3) ---
// outputMu = objek berisi fungsi keanggotaan tiap label output, contoh:
// { rendah: x => leftShoulder(x,30,50), sedang: x => triangle(x,30,50,70), tinggi: x => rightShoulder(x,60,75) }
function centroidDefuzzify(activations, outputMu, min = 0, max = 100) {
  let num = 0, den = 0;
  for (let x = min; x <= max; x++) {
    let agg = 0;
    for (const key in outputMu) {
      const mu = Math.min(activations[key] || 0, outputMu[key](x));
      if (mu > agg) agg = mu;
    }
    num += x * agg;
    den += agg;
  }
  return den === 0 ? 0 : num / den;
}

/* ==========================================================================
   TAHAP 1 — Klasifikasi Komentar (Fuzzy Mamdani #1)
   Input : skor toksisitas komentar (0-100, hasil simulasi)
   Output: Aman / Perlu Perhatian / Hate Comment
   ========================================================================== */

function fuzzifyToxicity(t) {
  return {
    rendah: leftShoulder(t, 30, 50),
    sedang: triangle(t, 30, 50, 70),
    tinggi: rightShoulder(t, 50, 70),
  };
}

// Karena cuma 1 variabel input, tiap rule cuma 1 anteseden (tidak perlu MIN antar 2 variabel)
// IF Toksisitas Rendah  THEN Aman
// IF Toksisitas Sedang  THEN Perlu Perhatian
// IF Toksisitas Tinggi  THEN Hate Comment
function evaluateCommentRules(tMu) {
  return [
    { label: 'Toksisitas Rendah -> Aman', output: 'aman', strength: tMu.rendah },
    { label: 'Toksisitas Sedang -> Perlu Perhatian', output: 'perluPerhatian', strength: tMu.sedang },
    { label: 'Toksisitas Tinggi -> Hate Comment', output: 'hateComment', strength: tMu.tinggi },
  ];
}

const COMMENT_OUTPUT_MU = {
  aman: (x) => leftShoulder(x, 30, 50),
  perluPerhatian: (x) => triangle(x, 30, 50, 70),
  hateComment: (x) => rightShoulder(x, 50, 70),
};

function getCommentLabel(score) {
  if (score < 38) return 'Aman';
  if (score < 62) return 'Perlu Perhatian';
  return 'Hate Comment';
}

function classifyComment(toxicityScore) {
  const tMu = fuzzifyToxicity(toxicityScore);
  const rules = evaluateCommentRules(tMu);

  const activations = { aman: 0, perluPerhatian: 0, hateComment: 0 };
  rules.forEach(r => { activations[r.output] = Math.max(activations[r.output], r.strength); });

  const score = centroidDefuzzify(activations, COMMENT_OUTPUT_MU);
  const label = getCommentLabel(score);

  return { score: Math.round(score * 100) / 100, label, rules };
}

/* ==========================================================================
   TAHAP 3 — Risk Level Akun/Video (Fuzzy Mamdani #2)
   Input : totalViews, persentaseHate (%)  <-- bukan lagi jumlah hate comment mentah
   Output: Rendah / Sedang / Tinggi
   ========================================================================== */

// Domain views: 0 - ~10 juta
function fuzzifyViews(v) {
  return {
    rendah: leftShoulder(v, 100000, 500000),
    sedang: triangle(v, 100000, 500000, 2000000),
    tinggi: rightShoulder(v, 1000000, 2000000),
  };
}

// Domain persentase hate: 0-100%
// Acuan kategori: 0-20% Rendah, 20-50% Sedang, >50% Tinggi (dihaluskan agar tetap "fuzzy")
function fuzzifyHatePercentage(p) {
  return {
    rendah: leftShoulder(p, 10, 25),
    sedang: triangle(p, 15, 35, 55),
    tinggi: rightShoulder(p, 45, 60),
  };
}

/*
|--------------------------------------------------------------------------
| RULE TABLE (persis sesuai tabel Views x Persentase Hate -> Risiko)
|--------------------------------------------------------------------------
| Views    | Hate (%) | Risiko
| Rendah   | Rendah   | Rendah
| Rendah   | Sedang   | Sedang
| Rendah   | Tinggi   | Tinggi
| Sedang   | Rendah   | Rendah
| Sedang   | Sedang   | Sedang
| Sedang   | Tinggi   | Tinggi
| Tinggi   | Rendah   | Sedang
| Tinggi   | Sedang   | Tinggi
| Tinggi   | Tinggi   | Tinggi
|--------------------------------------------------------------------------
*/
function evaluateRiskRules(viewsMu, hateMu) {
  return [
    { label: 'Views Rendah & Hate Rendah -> Rendah', output: 'rendah', strength: Math.min(viewsMu.rendah, hateMu.rendah) },
    { label: 'Views Rendah & Hate Sedang -> Sedang', output: 'sedang', strength: Math.min(viewsMu.rendah, hateMu.sedang) },
    { label: 'Views Rendah & Hate Tinggi -> Tinggi', output: 'tinggi', strength: Math.min(viewsMu.rendah, hateMu.tinggi) },
    { label: 'Views Sedang & Hate Rendah -> Rendah', output: 'rendah', strength: Math.min(viewsMu.sedang, hateMu.rendah) },
    { label: 'Views Sedang & Hate Sedang -> Sedang', output: 'sedang', strength: Math.min(viewsMu.sedang, hateMu.sedang) },
    { label: 'Views Sedang & Hate Tinggi -> Tinggi', output: 'tinggi', strength: Math.min(viewsMu.sedang, hateMu.tinggi) },
    { label: 'Views Tinggi & Hate Rendah -> Sedang', output: 'sedang', strength: Math.min(viewsMu.tinggi, hateMu.rendah) },
    { label: 'Views Tinggi & Hate Sedang -> Tinggi', output: 'tinggi', strength: Math.min(viewsMu.tinggi, hateMu.sedang) },
    { label: 'Views Tinggi & Hate Tinggi -> Tinggi', output: 'tinggi', strength: Math.min(viewsMu.tinggi, hateMu.tinggi) },
  ];
}

const RISK_OUTPUT_MU = {
  rendah: (x) => leftShoulder(x, 30, 50),
  sedang: (x) => triangle(x, 30, 50, 70),
  tinggi: (x) => rightShoulder(x, 60, 75),
};

function getRiskLabel(score) {
  if (score < 38) return 'Rendah';
  if (score < 62) return 'Sedang';
  return 'Tinggi';
}

// Parameter kedua sekarang PERSENTASE HATE (0-100), BUKAN jumlah hate comment mentah
function runFuzzyMamdani(totalViews, hatePercentage) {
  const viewsMu = fuzzifyViews(totalViews);
  const hateMu  = fuzzifyHatePercentage(hatePercentage);

  const rules = evaluateRiskRules(viewsMu, hateMu);
  const activations = { rendah: 0, sedang: 0, tinggi: 0 };
  rules.forEach(r => { activations[r.output] = Math.max(activations[r.output], r.strength); });

  const score = centroidDefuzzify(activations, RISK_OUTPUT_MU);
  const riskLevel = getRiskLabel(score);

  return { score: Math.round(score * 100) / 100, riskLevel, fv: viewsMu, fh: hateMu, activations, rules };
}