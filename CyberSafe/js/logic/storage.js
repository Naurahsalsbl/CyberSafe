// ===== storage.js =====
// Shared localStorage utility

const Storage = (() => {
  const ARTICLES_KEY = 'cs_articles';
  const ANALYSES_KEY = 'cs_analyses';

  // --- Seed default articles ---
  function seedArticles() {
    if (getArticles().length > 0) return;
    const defaults = [
      {
        id: 1, admin_id: 1,
        title: 'Apa Itu Cyberbullying dan Mengapa Harus Diwaspadai?',
        slug: 'apa-itu-cyberbullying',
        content: '<p>Cyberbullying adalah tindakan intimidasi, pelecehan, atau perundungan yang terjadi melalui media digital seperti media sosial, pesan teks, atau platform berbagi video. Berbeda dengan bullying konvensional, cyberbullying dapat terjadi kapan saja dan di mana saja selama korban terhubung ke internet.</p><p>Platform seperti TikTok, dengan jutaan pengguna aktif, menjadi salah satu tempat yang paling rentan terhadap fenomena ini. Kreator konten, terutama yang mulai mendapat perhatian besar, sering kali menjadi target hate comment yang dapat berkembang menjadi cyberbullying sistematis.</p><h3>Dampak Psikologis</h3><p>Penelitian menunjukkan bahwa korban cyberbullying berisiko mengalami kecemasan, depresi, hingga penurunan kepercayaan diri yang signifikan. Mengenali tanda-tanda awal sangat penting untuk mencegah dampak yang lebih serius.</p>',
        category_risk: 'Semua', thumbnail: '',
        created_at: new Date().toISOString(),
      },
      {
        id: 2, admin_id: 1,
        title: 'Cara Efektif Melindungi Diri dari Hate Comment di TikTok',
        slug: 'lindungi-diri-hate-comment-tiktok',
        content: '<p>TikTok menyediakan sejumlah fitur keamanan yang, jika dimanfaatkan dengan baik, dapat secara signifikan mengurangi paparan konten negatif. Berikut langkah-langkah praktis yang bisa kamu terapkan hari ini.</p><p><strong>1. Filter Kata Kunci</strong><br>Masuk ke Pengaturan > Privasi > Filter Komentar. Di sini kamu bisa menambahkan kata-kata yang ingin diblokir secara otomatis dari kolom komentar.</p><p><strong>2. Batasi Siapa yang Bisa Berkomentar</strong><br>Ubah pengaturan komentar menjadi "Teman" atau "Tidak Ada" sementara jika situasi sedang memburuk.</p><p><strong>3. Laporkan dan Blokir</strong><br>Jangan ragu untuk melaporkan akun yang berulang kali mengirim hate comment. Setiap laporan membantu TikTok mengidentifikasi pola perilaku berbahaya.</p>',
        category_risk: 'Sedang', thumbnail: '',
        created_at: new Date(Date.now() - 86400000).toISOString(),
      },
      {
        id: 3, admin_id: 1,
        title: 'Tanda-Tanda Akun TikTok Kamu Berisiko Tinggi Terkena Cyberbullying',
        slug: 'tanda-risiko-tinggi-cyberbullying',
        content: '<p>Tidak semua hate comment menandakan situasi darurat, namun ada pola-pola tertentu yang perlu diwaspadai. CyberSafe menggunakan Fuzzy Logic Mamdani untuk mendeteksi pola ini secara kuantitatif.</p><p>Beberapa indikator risiko tinggi yang perlu diperhatikan: volume hate comment yang terus meningkat dari waktu ke waktu, komentar yang bersifat personal atau mengancam (bukan sekadar kritik konten), dan koordinasi antar akun untuk menargetkan kreator yang sama.</p><p>Jika analisis menunjukkan skor risiko tinggi, jangan panik. Segera aktifkan fitur perlindungan, dokumentasikan bukti, dan pertimbangkan untuk menghubungi dukungan profesional jika diperlukan.</p>',
        category_risk: 'Tinggi', thumbnail: '',
        created_at: new Date(Date.now() - 2 * 86400000).toISOString(),
      },
    ];
    localStorage.setItem(ARTICLES_KEY, JSON.stringify(defaults));
  }

  function getArticles() {
    try { return JSON.parse(localStorage.getItem(ARTICLES_KEY)) || []; } catch { return []; }
  }

  function saveArticle(article) {
    const arts = getArticles();
    if (article.id) {
      const idx = arts.findIndex(a => a.id === article.id);
      if (idx > -1) { arts[idx] = article; }
      else { arts.push(article); }
    } else {
      article.id = Date.now();
      article.created_at = new Date().toISOString();
      arts.push(article);
    }
    localStorage.setItem(ARTICLES_KEY, JSON.stringify(arts));
    return article;
  }

  function deleteArticle(id) {
    const arts = getArticles().filter(a => a.id !== id);
    localStorage.setItem(ARTICLES_KEY, JSON.stringify(arts));
  }

  function getArticleById(id) {
    return getArticles().find(a => a.id === parseInt(id)) || null;
  }

  // Analyses
  function getAnalyses() {
    try { return JSON.parse(localStorage.getItem(ANALYSES_KEY)) || []; } catch { return []; }
  }

  function saveAnalysis(record) {
    const list = getAnalyses();
    list.push(record);
    localStorage.setItem(ANALYSES_KEY, JSON.stringify(list));
  }

  function getAccounts() {
    const analyses = getAnalyses();
    const seen = new Set();
    return analyses.filter(a => {
      if (seen.has(a.username)) return false;
      seen.add(a.username); return true;
    });
  }

  // Init
  seedArticles();

  return { getArticles, saveArticle, deleteArticle, getArticleById, getAnalyses, saveAnalysis, getAccounts };
})();

window.Storage = Storage;
