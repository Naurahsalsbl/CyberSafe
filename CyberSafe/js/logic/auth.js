// ===== auth.js =====

const AUTH = {
  // --- Admin ---
  adminLogin(email, password) {
    // Hardcoded demo admin
    if (email === 'admin@cybersafe.id' && password === 'admin123') {
      const admin = { id: 1, name: 'Admin CyberSafe', email, role: 'admin' };
      localStorage.setItem('cs_admin', JSON.stringify(admin));
      return { ok: true, admin };
    }
    return { ok: false, message: 'Email atau password salah.' };
  },
  getAdmin() {
    try { return JSON.parse(localStorage.getItem('cs_admin')); } catch { return null; }
  },
  adminLogout() { localStorage.removeItem('cs_admin'); },
  requireAdmin() {
    if (!AUTH.getAdmin()) { window.location.href = 'admin-login.html'; return false; }
    return true;
  },

  // --- User / Guest ---
  userLogin(username, password) {
    if (!username || username.trim().length < 3) return { ok: false, message: 'Username minimal 3 karakter.' };
    if (!password || password.trim().length < 4) return { ok: false, message: 'Password minimal 4 karakter.' };
    const user = { username: username.trim().toLowerCase(), loginAt: Date.now() };
    localStorage.setItem('cs_user', JSON.stringify(user));
    return { ok: true, user };
  },
  getUser() {
    try { return JSON.parse(localStorage.getItem('cs_user')); } catch { return null; }
  },
  userLogout() { localStorage.removeItem('cs_user'); },
  requireUser() {
    if (!AUTH.getUser()) { window.location.href = 'user-login.html'; return false; }
    return true;
  },
};

// --- Toast helper (global) ---
function showToast(msg, type = 'info') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = msg;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}