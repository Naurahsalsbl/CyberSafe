// ===== user-history.js =====

document.addEventListener('DOMContentLoaded', () => {
  if (!AUTH.requireUser()) return;
  const user = AUTH.getUser();
  document.querySelectorAll('[data-username]').forEach(el => el.textContent = '@' + user.username);
  document.querySelectorAll('[data-user-initial]').forEach(el => el.textContent = user.username.charAt(0).toUpperCase());
  renderHistory(user.username);
});

function renderHistory(username) {
  const container = document.getElementById('history-container');
  if (!container) return;

  const analyses = (JSON.parse(localStorage.getItem('cs_analyses') || '[]'))
    .filter(a => a.username === username)
    .slice().reverse();

  if (!analyses.length) {
    container.innerHTML = `
      <div class="history-empty">
        <div class="empty-icon">📊</div>
        <h3 style="color:var(--text);margin-bottom:0.5rem">Belum Ada Histori</h3>
        <p>Kamu belum pernah melakukan analisis. Mulai analisis pertamamu sekarang!</p>
        <a href="user-dashboard.html" class="btn btn-primary mt-3">Ke Dashboard</a>
      </div>`;
    return;
  }

  container.innerHTML = analyses.map(a => `
    <div class="card" style="margin-bottom:1rem">
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1rem">
        <div>
          <div style="font-weight:700;color:var(--text);font-size:1rem">@${a.username}</div>
          <div style="font-size:0.82rem;color:var(--text-muted);margin-top:0.2rem">📅 ${formatDate(a.analyzed_at)}</div>
        </div>
        <span class="badge badge-${riskClass(a.risk_level)}" style="font-size:0.85rem;padding:0.4rem 1rem">${a.risk_level}</span>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:0.75rem;margin-top:1.25rem">
        <div style="background:var(--bg-2);border-radius:var(--radius-sm);padding:0.75rem">
          <div style="font-size:0.72rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em;margin-bottom:0.25rem">Total Views</div>
          <div style="font-weight:700;color:var(--text)">${fmtNum(a.total_views)}</div>
        </div>
        <div style="background:var(--bg-2);border-radius:var(--radius-sm);padding:0.75rem">
          <div style="font-size:0.72rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em;margin-bottom:0.25rem">Hate Comments</div>
          <div style="font-weight:700;color:var(--risk-high)">${fmtNum(a.total_hate_comments)}</div>
        </div>
        <div style="background:var(--bg-2);border-radius:var(--radius-sm);padding:0.75rem">
          <div style="font-size:0.72rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em;margin-bottom:0.25rem">Fuzzy Score</div>
          <div style="font-weight:700;color:var(--primary)">${a.avg_fuzzy_score.toFixed(2)}</div>
        </div>
      </div>
    </div>`).join('');
}

function riskClass(r) { return r === 'Rendah' ? 'low' : r === 'Sedang' ? 'medium' : 'high'; }
function fmtNum(n) { return Number(n).toLocaleString('id-ID'); }
function formatDate(str) { try { return new Date(str).toLocaleDateString('id-ID', { day:'numeric', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' }); } catch { return str; } }