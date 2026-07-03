// ===== admin-analyses.js =====

document.addEventListener('DOMContentLoaded', () => {
  if (!AUTH.requireAdmin()) return;
  loadAdminInfo();
  if (document.getElementById('analyses-tbody')) renderAnalysesList();
  if (document.getElementById('analysis-detail-root')) renderAnalysisDetail();
  if (document.getElementById('accounts-tbody')) renderAccountsList();
});

function loadAdminInfo() {
  const admin = AUTH.getAdmin();
  document.querySelectorAll('[data-admin-name]').forEach(el => el.textContent = admin.name);
  document.querySelectorAll('[data-admin-initial]').forEach(el => el.textContent = admin.name.charAt(0));
}

function renderAnalysesList() {
  const tbody = document.getElementById('analyses-tbody');
  const analyses = getAnalyses().slice().reverse();
  if (!analyses.length) {
    tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted" style="padding:2rem">Belum ada data analisis</td></tr>';
    return;
  }
  tbody.innerHTML = analyses.map((a, i) => `
    <tr>
      <td style="color:var(--text-muted);font-size:0.82rem">#${a.id}</td>
      <td><span style="font-weight:600;color:var(--text)">@${a.username}</span></td>
      <td>${fmtNum(a.total_views)}</td>
      <td>${fmtNum(a.total_hate_comments)}</td>
      <td><span class="badge badge-${riskClass(a.risk_level)}">${a.risk_level}</span></td>
      <td>
        <a href="admin-analysis-detail.html?id=${a.id}" class="btn btn-sm btn-outline">🔍 Detail</a>
      </td>
    </tr>`).join('');
}

function renderAnalysisDetail() {
  const id = parseInt(new URLSearchParams(window.location.search).get('id'));
  const analysis = getAnalyses().find(a => a.id === id);
  if (!analysis) { document.getElementById('analysis-detail-root').innerHTML = '<p class="text-muted">Analisis tidak ditemukan.</p>'; return; }

  document.getElementById('detail-username').textContent = '@' + analysis.username;
  document.getElementById('detail-analyzed-at').textContent = formatDate(analysis.analyzed_at);

  const metaItems = [{ label: 'Total Views', value: fmtNum(analysis.total_views) }];
  if (analysis.total_comments !== undefined) {
    metaItems.push({ label: 'Jumlah Komentar Dianalisis', value: fmtNum(analysis.total_comments) });
  }
  metaItems.push({ label: 'Total Hate Comments', value: fmtNum(analysis.total_hate_comments) });
  if (analysis.hate_percentage !== undefined) {
    metaItems.push({ label: 'Persentase Hate Comment', value: analysis.hate_percentage.toFixed(2) + '%' });
  }
  metaItems.push({ label: 'Fuzzy Score', value: analysis.avg_fuzzy_score.toFixed(2) });
  metaItems.push({ label: 'Risk Level', value: `<span class="badge badge-${riskClass(analysis.risk_level)}">${analysis.risk_level}</span>` });

  document.getElementById('detail-meta').innerHTML = metaItems
    .map(m => `<div class="meta-item"><div class="meta-item-label">${m.label}</div><div class="meta-item-value">${m.value}</div></div>`)
    .join('');

  const tbody = document.getElementById('detail-videos-tbody');
  if (analysis.videos && analysis.videos.length) {
    tbody.innerHTML = analysis.videos.map(v => `
      <tr>
        <td style="color:var(--text)">${v.title}</td>
        <td>${fmtNum(v.views)}</td>
        <td>${fmtNum(v.hate_comments)}${v.hate_percentage !== undefined ? ` <span style="color:var(--text-dim);font-size:0.78rem">(${v.hate_percentage.toFixed(1)}%)</span>` : ''}</td>
        <td>${typeof v.fuzzy_score === 'number' ? v.fuzzy_score.toFixed(2) : '-'}</td>
      </tr>`).join('');
  }
}

function renderAccountsList() {
  const tbody = document.getElementById('accounts-tbody');
  const analyses = getAnalyses();
  const accountMap = {};
  analyses.forEach(a => {
    if (!accountMap[a.username]) accountMap[a.username] = { username: a.username, count: 0, lastAnalysis: a };
    accountMap[a.username].count++;
    if (new Date(a.analyzed_at) > new Date(accountMap[a.username].lastAnalysis.analyzed_at)) accountMap[a.username].lastAnalysis = a;
  });
  const accounts = Object.values(accountMap);
  if (!accounts.length) {
    tbody.innerHTML = '<tr><td colspan="4" class="text-center text-muted" style="padding:2rem">Belum ada akun TikTok</td></tr>';
    return;
  }
  tbody.innerHTML = accounts.map(acc => `
    <tr>
      <td><span style="font-weight:600;color:var(--text)">@${acc.username}</span></td>
      <td style="color:var(--text-muted)">${acc.count} analisis</td>
      <td><span class="badge badge-${riskClass(acc.lastAnalysis.risk_level)}">${acc.lastAnalysis.risk_level}</span></td>
      <td style="color:var(--text-muted);font-size:0.82rem">${formatDate(acc.lastAnalysis.analyzed_at)}</td>
    </tr>`).join('');
}

function getAnalyses() { try { return JSON.parse(localStorage.getItem('cs_analyses')) || []; } catch { return []; } }
function fmtNum(n) { return Number(n).toLocaleString('id-ID'); }
function riskClass(r) { return r === 'Rendah' ? 'low' : r === 'Sedang' ? 'medium' : 'high'; }
function formatDate(str) { try { return new Date(str).toLocaleDateString('id-ID', { day:'numeric', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' }); } catch { return str; } }