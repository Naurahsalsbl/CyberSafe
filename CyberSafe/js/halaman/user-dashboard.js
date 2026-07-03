// ===== user-dashboard.js =====

document.addEventListener('DOMContentLoaded', () => {
  if (!AUTH.requireUser()) return;
  const user = AUTH.getUser();
  const account = getDummyAccount(user.username);

  document.querySelectorAll('[data-username]').forEach(el => el.textContent = '@' + account.username);
  document.querySelectorAll('[data-profile-name]').forEach(el => el.textContent = account.profile_name);
  document.querySelectorAll('[data-user-initial]').forEach(el => el.textContent = account.username.charAt(0).toUpperCase());

  document.getElementById('stat-views').textContent   = fmtNum(account.total_views);
  document.getElementById('stat-hate').textContent    = fmtNum(account.total_hate_comments);
  document.getElementById('stat-videos').textContent  = account.video_count;

  // Last risk level
  const analyses = getUserAnalyses(user.username);
  if (analyses.length) {
    const last = analyses[analyses.length - 1];
    const badge = document.getElementById('stat-last-risk');
    if (badge) { badge.textContent = last.risk_level; badge.className = `badge badge-${riskClass(last.risk_level)}`; }
  }

  document.getElementById('btn-analyze')?.addEventListener('click', () => {
    window.location.href = 'user-analysis-result.html';
  });
});

function getUserAnalyses(username) {
  try { return (JSON.parse(localStorage.getItem('cs_analyses')) || []).filter(a => a.username === username); }
  catch { return []; }
}
function fmtNum(n) { return Number(n).toLocaleString('id-ID'); }
function riskClass(r) { return r === 'Rendah' ? 'low' : r === 'Sedang' ? 'medium' : 'high'; }