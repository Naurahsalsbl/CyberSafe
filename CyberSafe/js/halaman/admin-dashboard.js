// ===== admin-dashboard.js =====

document.addEventListener('DOMContentLoaded', () => {
  if (!AUTH.requireAdmin()) return;
  loadAdminInfo();
  renderAdminStats();
  renderRecentAnalyses();
});

function loadAdminInfo() {
  const admin = AUTH.getAdmin();
  document.querySelectorAll('[data-admin-name]').forEach(el => el.textContent = admin.name);
  document.querySelectorAll('[data-admin-initial]').forEach(el => el.textContent = admin.name.charAt(0));
}

function renderAdminStats() {
  const analyses = getAnalyses();
  const articles = getArticles();
  const accounts = getUniqueAccounts(analyses);

  setVal('stat-total-analyses', analyses.length);
  setVal('stat-total-articles', articles.length);
  setVal('stat-total-accounts', accounts.length);
  setVal('stat-risk-high', analyses.filter(a => a.risk_level === 'Tinggi').length);
}

function renderRecentAnalyses() {
  const tbody = document.getElementById('recent-analyses-tbody');
  if (!tbody) return;
  const analyses = getAnalyses().slice(-5).reverse();
  if (!analyses.length) {
    tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted" style="padding:2rem">Belum ada analisis</td></tr>';
    return;
  }
  tbody.innerHTML = analyses.map(a => `
    <tr>
      <td><span style="font-weight:600;color:var(--text)">@${a.username}</span></td>
      <td>${fmtNum(a.total_views)}</td>
      <td>${fmtNum(a.total_hate_comments)}</td>
      <td><span class="badge badge-${a.risk_level === 'Rendah' ? 'low' : a.risk_level === 'Sedang' ? 'medium' : 'high'}">${a.risk_level}</span></td>
      <td style="color:var(--text-muted);font-size:0.82rem">${formatDate(a.analyzed_at)}</td>
    </tr>`).join('');
}

function getAnalyses() {
  try { return JSON.parse(localStorage.getItem('cs_analyses')) || []; } catch { return []; }
}
function getUniqueAccounts(analyses) {
  return [...new Set(analyses.map(a => a.username))];
}
function setVal(id, val) { const el = document.getElementById(id); if (el) el.textContent = val; }
function fmtNum(n) { return Number(n).toLocaleString('id-ID'); }
function formatDate(str) { try { return new Date(str).toLocaleDateString('id-ID', { day:'numeric', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' }); } catch { return str; } }