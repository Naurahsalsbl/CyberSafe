// ===== user-analysis.js =====

document.addEventListener('DOMContentLoaded', () => {
  if (!AUTH.requireUser()) return;
  runAnalysis();
});

// Urutan "proses" yang ditampilkan ke user selama analisis berjalan.
// Ini murni untuk UX (lazy loading) — perhitungan aslinya tetap terjadi
// sekali di akhir (di dalam callback onComplete), bukan dicicil per step.
// duration = base waktu (ms), jitter = variasi acak +/- ms supaya durasi
// tiap step tidak selalu sama persis (kesannya lebih "nyata").
const ANALYSIS_STEPS = [
  { label: 'Mengambil data komentar & video…', duration: 1100, jitter: 300 },
  { label: 'Tahap 1 — Mengklasifikasi tiap komentar (Fuzzy Mamdani)…', duration: 2200, jitter: 500 },
  { label: 'Tahap 2 — Menghitung jumlah & persentase hate comment…', duration: 1300, jitter: 300 },
  { label: 'Tahap 3 — Menghitung tingkat risiko akun (Fuzzy Mamdani)…', duration: 1800, jitter: 400 },
  { label: 'Menyusun rekomendasi keamanan…', duration: 1000, jitter: 250 },
];

function runAnalysis() {
  const user = AUTH.getUser();
  const account = getDummyAccount(user.username); // Tahap 1 & 2 sudah berjalan di dalam sini

  showProgress();

  runProgressSteps(ANALYSIS_STEPS, () => {
    // Tahap 3: Fuzzy Mamdani kedua -> Views x Persentase Hate Comment -> Risk Level
    const result = runFuzzyMamdani(account.total_views, account.hate_percentage);

    const analysisRecord = {
      id: Date.now(),
      username: account.username,
      profile_name: account.profile_name,
      total_views: account.total_views,
      total_comments: account.total_comments,
      total_hate_comments: account.total_hate_comments,
      hate_percentage: account.hate_percentage,
      avg_fuzzy_score: result.score,
      risk_level: result.riskLevel,
      analyzed_at: new Date().toISOString(),
      videos: account.videos.map(v => {
        const vr = runFuzzyMamdani(v.views, v.hate_percentage);
        return { ...v, fuzzy_score: vr.score, risk_level: vr.riskLevel };
      }),
    };
    saveAnalysis(analysisRecord);

    hideProgress();
    renderResult(account, result);
  });
}

// Menjalankan daftar step secara berurutan: update label, progress bar,
// dan checklist, lalu panggil onComplete setelah step terakhir selesai.
function runProgressSteps(steps, onComplete) {
  const labelEl = document.getElementById('progress-step-label');
  const barEl = document.getElementById('progress-bar-fill');
  const listItems = Array.from(document.querySelectorAll('#progress-steps-list li'));
  const total = steps.length;
  let i = 0;

  function markDone(idx) {
    const li = listItems[idx];
    if (!li) return;
    li.classList.remove('active');
    li.classList.add('done');
    const icon = li.querySelector('.step-icon');
    if (icon) icon.textContent = '✅';
  }

  function next() {
    if (i > 0) markDone(i - 1);

    if (i >= total) {
      if (barEl) barEl.style.width = '100%';
      onComplete();
      return;
    }

    const step = steps[i];
    if (labelEl) labelEl.textContent = step.label;
    if (barEl) barEl.style.width = Math.round(((i + 1) / total) * 100) + '%';

    const li = listItems[i];
    if (li) {
      li.classList.add('active');
      const icon = li.querySelector('.step-icon');
      if (icon) icon.textContent = '🔄';
    }

    i++;
    const jitter = step.jitter ? Math.round((Math.random() * 2 - 1) * step.jitter) : 0;
    const actualDuration = Math.max(300, step.duration + jitter);
    setTimeout(next, actualDuration);
  }

  next();
}

function showProgress() {
  document.getElementById('analysis-loading')?.classList.remove('hidden');
  document.getElementById('analysis-result')?.classList.add('hidden');

  // Reset progress bar & checklist ke kondisi awal (supaya bisa re-run)
  const barEl = document.getElementById('progress-bar-fill');
  if (barEl) barEl.style.width = '0%';
  const labelEl = document.getElementById('progress-step-label');
  if (labelEl) labelEl.textContent = 'Menyiapkan data…';
  document.querySelectorAll('#progress-steps-list li').forEach(li => {
    li.classList.remove('active', 'done');
    const icon = li.querySelector('.step-icon');
    if (icon) icon.textContent = '⏳';
  });
}
function hideProgress() {
  document.getElementById('analysis-loading')?.classList.add('hidden');
  document.getElementById('analysis-result')?.classList.remove('hidden');
}

function renderResult(account, result) {
  const riskMap = { Rendah: 'low', Sedang: 'medium', Tinggi: 'high' };
  const rc = riskMap[result.riskLevel] || 'low';

  // Hero
  document.getElementById('result-username').textContent = '@' + account.username;
  const rlEl = document.getElementById('result-risk-value');
  if (rlEl) { rlEl.textContent = result.riskLevel; rlEl.className = `result-risk-value ${rc}`; }
  document.getElementById('result-score-val').textContent = result.score.toFixed(2);

  const hpEl = document.getElementById('result-hate-percentage');
  if (hpEl) hpEl.textContent = `Persentase Hate Comment: ${account.hate_percentage.toFixed(2)}% dari ${fmtNum(account.total_comments)} komentar dianalisis`;

  // Bar
  const bar = document.getElementById('fuzzy-bar-fill');
  if (bar) { bar.style.width = result.score + '%'; bar.style.background = rc === 'low' ? 'var(--risk-low)' : rc === 'medium' ? 'var(--risk-medium)' : 'var(--risk-high)'; }

  // Stats
  document.getElementById('res-total-views')?.   setAttribute('data-val', account.total_views);
  document.getElementById('res-total-hate')?.    setAttribute('data-val', account.total_hate_comments);
  document.getElementById('res-total-videos')?.  setAttribute('data-val', account.video_count);
  document.getElementById('res-fuzzy-score')?.   setAttribute('data-val', result.score.toFixed(2));

  ['res-total-views', 'res-total-hate', 'res-total-videos'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = fmtNum(Number(el.getAttribute('data-val')));
  });
  const fsEl = document.getElementById('res-fuzzy-score');
  if (fsEl) fsEl.textContent = result.score.toFixed(2);

  // Recommendations
  const recList = document.getElementById('recommendation-list');
  if (recList) {
    const recs = getRecommendations(result.riskLevel);
    recList.innerHTML = recs.map(r => `
      <div class="recommendation-item">
        <span class="rec-icon">${r.icon}</span>
        <div class="rec-text"><strong>${r.title}</strong>${r.text}</div>
      </div>`).join('');
  }

  // Video table
  const tbody = document.getElementById('video-details-tbody');
  if (tbody) {
    tbody.innerHTML = account.videos.map(v => {
      const vr = runFuzzyMamdani(v.views, v.hate_percentage);
      return `<tr>
        <td style="color:var(--text)">${v.title}</td>
        <td>${fmtNum(v.views)}</td>
        <td>${fmtNum(v.hate_comments)} <span style="color:var(--text-dim);font-size:0.78rem">(${v.hate_percentage.toFixed(1)}%)</span></td>
        <td>${vr.score.toFixed(2)}</td>
        <td><span class="badge badge-${riskMap[vr.riskLevel]}">${vr.riskLevel}</span></td>
      </tr>`;
    }).join('');
  }
}

function saveAnalysis(record) {
  const analyses = JSON.parse(localStorage.getItem('cs_analyses') || '[]');
  analyses.push(record);
  localStorage.setItem('cs_analyses', JSON.stringify(analyses));
}
function fmtNum(n) { return Number(n).toLocaleString('id-ID'); }