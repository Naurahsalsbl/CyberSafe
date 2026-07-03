// ===== admin-articles.js =====

document.addEventListener('DOMContentLoaded', () => {
  if (!AUTH.requireAdmin()) return;
  loadAdminInfo();

  if (document.getElementById('articles-tbody')) renderArticleList();
  if (document.getElementById('article-form')) initArticleForm();
});

function loadAdminInfo() {
  const admin = AUTH.getAdmin();
  document.querySelectorAll('[data-admin-name]').forEach(el => el.textContent = admin.name);
  document.querySelectorAll('[data-admin-initial]').forEach(el => el.textContent = admin.name.charAt(0));
}

function renderArticleList(filter = '') {
  const tbody = document.getElementById('articles-tbody');
  let articles = getArticles();
  if (filter) articles = articles.filter(a => a.title.toLowerCase().includes(filter.toLowerCase()) || a.category_risk.toLowerCase().includes(filter.toLowerCase()));

  if (!articles.length) {
    tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted" style="padding:2rem">Tidak ada artikel ditemukan</td></tr>';
    return;
  }
  tbody.innerHTML = articles.map(a => `
    <tr>
      <td>
        <img src="${a.thumbnail || 'https://via.placeholder.com/60x45/1E2A3A/4F9CF9?text=CS'}" class="thumb-preview" alt="">
      </td>
      <td><span style="font-weight:600;color:var(--text)">${a.title}</span></td>
      <td><span class="badge badge-${riskClass(a.category_risk)}">${a.category_risk}</span></td>
      <td style="color:var(--text-muted);font-size:0.82rem">${formatDate(a.created_at)}</td>
      <td>
        <div style="display:flex;gap:0.5rem">
          <a href="admin-article-form.html?id=${a.id}" class="btn btn-sm btn-outline">✏️ Edit</a>
          <button class="btn btn-sm btn-danger" onclick="deleteArticle(${a.id})">🗑️ Hapus</button>
        </div>
      </td>
    </tr>`).join('');
}

function deleteArticle(id) {
  if (!confirm('Yakin ingin menghapus artikel ini?')) return;
  let articles = getArticles().filter(a => a.id !== id);
  saveArticles(articles);
  renderArticleList();
  showToast('Artikel berhasil dihapus.', 'success');
}

function initArticleForm() {
  const urlParams = new URLSearchParams(window.location.search);
  const editId = urlParams.get('id');
  const titleEl = document.getElementById('form-title-heading');

  if (editId) {
    if (titleEl) titleEl.textContent = 'Edit Artikel';
    const article = getArticles().find(a => a.id == editId);
    if (article) populateForm(article);
  }

  document.getElementById('article-form').addEventListener('submit', (e) => {
    e.preventDefault();
    saveArticleForm(editId ? parseInt(editId) : null);
  });

  // Thumbnail preview
  document.getElementById('input-thumbnail')?.addEventListener('input', (e) => {
    const preview = document.getElementById('thumb-preview-img');
    if (preview) preview.src = e.target.value || '';
  });
}

function populateForm(a) {
  setValue('input-title', a.title);
  setValue('input-category', a.category_risk);
  setValue('input-thumbnail', a.thumbnail);
  setValue('input-content', a.content);
  const preview = document.getElementById('thumb-preview-img');
  if (preview && a.thumbnail) preview.src = a.thumbnail;
}

function saveArticleForm(editId) {
  const title    = document.getElementById('input-title')?.value.trim();
  const category = document.getElementById('input-category')?.value;
  const thumbnail= document.getElementById('input-thumbnail')?.value.trim();
  const content  = document.getElementById('input-content')?.value.trim();

  if (!title || !content) { showToast('Judul dan konten wajib diisi.', 'error'); return; }

  let articles = getArticles();
  if (editId) {
    articles = articles.map(a => a.id === editId ? { ...a, title, category_risk: category, thumbnail, content } : a);
    showToast('Artikel berhasil diperbarui!', 'success');
  } else {
    const newId = articles.length ? Math.max(...articles.map(a => a.id)) + 1 : 1;
    articles.push({ id: newId, admin_id: 1, title, slug: slugify(title), content, category_risk: category, thumbnail, created_at: new Date().toISOString() });
    showToast('Artikel berhasil ditambahkan!', 'success');
  }
  saveArticles(articles);
  setTimeout(() => window.location.href = 'admin-articles.html', 1000);
}

function slugify(str) { return str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''); }
function setValue(id, val) { const el = document.getElementById(id); if (el) el.value = val || ''; }
function riskClass(r) { return r === 'Rendah' ? 'low' : r === 'Sedang' ? 'medium' : r === 'Tinggi' ? 'high' : 'low'; }
function formatDate(str) { try { return new Date(str).toLocaleDateString('id-ID', { day:'numeric', month:'short', year:'numeric' }); } catch { return str; } }
function getArticles() { try { return JSON.parse(localStorage.getItem('cs_articles')) || getDefaultArticles(); } catch { return getDefaultArticles(); } }
function saveArticles(articles) { localStorage.setItem('cs_articles', JSON.stringify(articles)); }
// getDefaultArticles didefinisikan di landing.js — pastikan file ini di-load setelah landing.js atau duplikasi
function getDefaultArticles() {
  return [
    { id: 1, title: 'Apa Itu Cyberbullying? Panduan Lengkap untuk Kreator Konten', slug: 'apa-itu-cyberbullying', content: 'Cyberbullying adalah bentuk pelecehan atau intimidasi yang dilakukan melalui media digital...', category_risk: 'Semua', thumbnail: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=400&h=200&fit=crop', created_at: '2026-01-10', admin_id: 1 },
    { id: 2, title: '5 Cara Efektif Menangani Hate Comment di TikTok', slug: '5-cara-efektif', content: 'Hate comment adalah salah satu tantangan terbesar kreator konten di TikTok...', category_risk: 'Sedang', thumbnail: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=400&h=200&fit=crop', created_at: '2026-01-15', admin_id: 1 },
    { id: 3, title: 'Tanda-Tanda Darurat: Kapan Harus Mencari Bantuan Profesional?', slug: 'tanda-darurat-profesional', content: 'Ketika cyberbullying sudah berdampak serius pada kesehatan mental...', category_risk: 'Tinggi', thumbnail: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=400&h=200&fit=crop', created_at: '2026-01-20', admin_id: 1 },
    { id: 4, title: 'Membangun Komunitas TikTok yang Sehat dan Positif', slug: 'komunitas-tiktok-sehat', content: 'Komunitas yang sehat adalah fondasi karier kreator konten yang berkelanjutan...', category_risk: 'Rendah', thumbnail: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=200&fit=crop', created_at: '2026-01-25', admin_id: 1 },
  ];
}

// Search
document.getElementById('search-articles')?.addEventListener('input', (e) => renderArticleList(e.target.value));