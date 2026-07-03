// ===== landing.js =====

document.addEventListener('DOMContentLoaded', () => {
  renderLandingArticles();
  initScrollAnimations();
  updateNavOnScroll();
});

function renderLandingArticles() {
  const container = document.getElementById('landing-articles');
  if (!container) return;
  const articles = getArticles().slice(0, 3);
  if (!articles.length) {
    container.innerHTML = '<p class="text-center text-muted">Belum ada artikel tersedia.</p>';
    return;
  }
  container.innerHTML = articles.map(a => articleCardHTML(a)).join('');
}

function articleCardHTML(a) {
  const colors = { Rendah: 'badge-low', Sedang: 'badge-medium', Tinggi: 'badge-high', Semua: 'badge-info' };
  const thumb = a.thumbnail || 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=400&h=200&fit=crop';
  return `
  <a href="articles-detail.html?id=${a.id}" class="article-card" style="text-decoration:none">
    <img class="article-card-thumb" src="${thumb}" alt="${a.title}" onerror="this.src='https://via.placeholder.com/400x160/1E2A3A/4F9CF9?text=CyberSafe'">
    <div class="article-card-body">
      <div class="article-card-category badge ${colors[a.category_risk] || 'badge-low'}">${a.category_risk}</div>
      <div class="article-card-title">${a.title}</div>
      <div class="article-card-excerpt">${stripHtml(a.content).substring(0, 100)}…</div>
      <div class="article-card-footer">
        <span>📅 ${formatDate(a.created_at)}</span>
        <span class="btn btn-sm btn-outline" style="pointer-events:none">Baca →</span>
      </div>
    </div>
  </a>`;
}

function initScrollAnimations() {
  const els = document.querySelectorAll('.feature-card, .how-step, .article-card');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('animate-fade-in'); io.unobserve(e.target); } });
  }, { threshold: 0.15 });
  els.forEach(el => { el.style.opacity = '0'; io.observe(el); });
}

function updateNavOnScroll() {
  const nav = document.querySelector('.public-navbar');
  if (!nav) return;
  window.addEventListener('scroll', () => {
    nav.style.background = window.scrollY > 40
      ? 'rgba(13,17,23,0.97)'
      : 'rgba(13,17,23,0.85)';
  });
}

// --- Article storage helpers ---
function getArticles() {
  try { return JSON.parse(localStorage.getItem('cs_articles')) || getDefaultArticles(); }
  catch { return getDefaultArticles(); }
}

function getDefaultArticles() {
  return [
    { id: 1, title: 'Apa Itu Cyberbullying? Panduan Lengkap untuk Kreator Konten', slug: 'apa-itu-cyberbullying', content: 'Cyberbullying adalah bentuk pelecehan atau intimidasi yang dilakukan melalui media digital. Bagi kreator konten TikTok, eksposur tinggi membuat mereka rentan menjadi target. Memahami definisi, bentuk, dan dampaknya adalah langkah pertama dalam melindungi diri.\n\nBentuk cyberbullying yang umum di TikTok meliputi komentar kebencian (hate comments), body shaming, doxing, serta serangan terkoordinasi dari grup tertentu. Dampaknya tidak hanya psikologis tetapi juga dapat mempengaruhi karier digital seseorang.\n\nPenting untuk mengenali tanda-tanda awal cyberbullying dan segera mengambil tindakan preventif seperti mengaktifkan filter komentar, membatasi siapa yang bisa berinteraksi, dan mendokumentasikan bukti.', category_risk: 'Semua', thumbnail: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=400&h=200&fit=crop', created_at: '2026-01-10', admin_id: 1 },
    { id: 2, title: '5 Cara Efektif Menangani Hate Comment di TikTok', slug: '5-cara-efektif', content: 'Hate comment adalah salah satu tantangan terbesar kreator konten di TikTok. Berikut 5 cara efektif yang dapat kamu terapkan:\n\n1. Aktifkan filter kata kunci otomatis di pengaturan TikTok untuk menyembunyikan komentar yang mengandung kata-kata negatif.\n\n2. Batasi kolom komentar hanya untuk followers atau teman. Ini efektif mengurangi komentar dari akun anonim.\n\n3. Jangan balas dengan emosi. Merespons hate comment dengan tenang atau mengabaikannya seringkali lebih efektif daripada konfrontasi.\n\n4. Laporkan dan blokir akun pelaku. Setiap laporan membantu platform mengambil tindakan terhadap akun yang melanggar.\n\n5. Bangun komunitas yang solid. Followers yang loyal dan positif dapat menjadi tameng alami terhadap serangan cyberbullying.', category_risk: 'Sedang', thumbnail: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=400&h=200&fit=crop', created_at: '2026-01-15', admin_id: 1 },
    { id: 3, title: 'Tanda-Tanda Darurat: Kapan Harus Mencari Bantuan Profesional?', slug: 'tanda-darurat-profesional', content: 'Ketika cyberbullying sudah berdampak serius pada kesehatan mental, mencari bantuan profesional adalah langkah yang tepat dan berani. Berikut tanda-tanda bahwa kamu perlu segera mencari bantuan:\n\nKamu merasakan kecemasan berlebihan setiap kali membuka media sosial atau memikirkan konten yang diunggah. Kualitas tidur terganggu akibat pikiran tentang komentar negatif yang diterima. Kepercayaan diri menurun drastis dan kamu mulai meragukan nilai diri sendiri.\n\nMunculnya pikiran untuk berhenti berkreasi atau menarik diri dari kehidupan sosial. Gejala depresi seperti kehilangan minat pada hal-hal yang dulu menyenangkan.\n\nJika mengalami hal-hal di atas, segera hubungi Into The Light Indonesia di 119 ext 8 atau konsultasikan dengan psikolog profesional.', category_risk: 'Tinggi', thumbnail: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=400&h=200&fit=crop', created_at: '2026-01-20', admin_id: 1 },
    { id: 4, title: 'Membangun Komunitas TikTok yang Sehat dan Positif', slug: 'komunitas-tiktok-sehat', content: 'Komunitas yang sehat adalah fondasi karier kreator konten yang berkelanjutan. Berikut strategi membangun ekosistem positif di TikTok:\n\nTetapkan standar komunitas yang jelas melalui video pinned atau caption. Beritahu audiens nilai-nilai yang kamu junjung dan perilaku apa yang tidak akan ditoleransi.\n\nAktif berinteraksi dengan komentar positif. Dengan membalas dan menyukai komentar baik, kamu mendorong lebih banyak interaksi positif dari followers.\n\nGunakan fitur "Filter komentar" dan "Pertanyaan tersaring" untuk menjaga kualitas interaksi. Konsistensi dalam moderasi akan membentuk budaya komunitas yang kondusif.', category_risk: 'Rendah', thumbnail: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=200&fit=crop', created_at: '2026-01-25', admin_id: 1 },
  ];
}

function stripHtml(html) { const d = document.createElement('div'); d.innerHTML = html; return d.textContent || ''; }
function formatDate(str) { try { return new Date(str).toLocaleDateString('id-ID', { day:'numeric', month:'short', year:'numeric' }); } catch { return str; } }