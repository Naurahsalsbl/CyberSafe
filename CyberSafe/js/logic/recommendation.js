// ===== recommendation.js =====

const RECOMMENDATIONS = {
  Rendah: [
    { icon: '✅', title: 'Tingkat Risiko Rendah', text: 'Akun TikTok kamu saat ini berada pada tingkat risiko cyberbullying yang rendah. Tetap jaga konten yang positif dan ramah.' },
    { icon: '🛡️', title: 'Pantau Komentar Rutin', text: 'Meskipun risiko rendah, biasakan memeriksa kolom komentar secara rutin untuk mendeteksi komentar negatif lebih awal.' },
    { icon: '📚', title: 'Edukasi Diri', text: 'Pelajari lebih lanjut tentang cyberbullying melalui artikel edukasi kami agar kamu siap menghadapi situasi yang mungkin berubah.' },
    { icon: '💬', title: 'Bangun Komunitas Positif', text: 'Dorong interaksi positif dengan audiens seperti menjawab komentar baik, membuat konten inspiratif, dan menetapkan standar komunitas yang sehat.' },
  ],
  Sedang: [
    { icon: '⚠️', title: 'Tingkat Risiko Sedang', text: 'Akun kamu mulai menerima jumlah hate comment yang cukup signifikan. Perlu tindakan preventif segera.' },
    { icon: '🔒', title: 'Aktifkan Filter Komentar', text: 'Gunakan fitur filter kata kunci di TikTok untuk otomatis menyembunyikan komentar yang mengandung ujaran kebencian atau kata kasar.' },
    { icon: '👁️', title: 'Moderasi Aktif', text: 'Tingkatkan moderasi komentar. Pertimbangkan untuk membatasi siapa yang bisa berkomentar (hanya followers atau teman).' },
    { icon: '🤝', title: 'Cari Dukungan', text: 'Ceritakan situasimu kepada orang yang dipercaya — teman, keluarga, atau komunitas kreator konten yang bisa memberikan dukungan moral.' },
    { icon: '📋', title: 'Dokumentasikan Bukti', text: 'Simpan screenshot komentar berbahaya sebagai bukti. Ini penting jika situasi memburuk dan kamu perlu melaporkan ke pihak berwenang.' },
  ],
  Tinggi: [
    { icon: '🚨', title: 'Tingkat Risiko Tinggi — Tindakan Segera!', text: 'Akun kamu berada pada risiko cyberbullying tinggi. Jangan abaikan situasi ini karena dapat berdampak serius pada kesehatan mental.' },
    { icon: '🚫', title: 'Blokir & Laporkan', text: 'Segera blokir akun-akun yang melakukan cyberbullying dan laporkan ke TikTok. Gunakan fitur "Report" pada setiap komentar atau akun pelaku.' },
    { icon: '🔐', title: 'Batasi Akun Sementara', text: 'Pertimbangkan untuk membuat akun menjadi privat sementara waktu untuk mengurangi eksposur dan memberi ruang bagi kamu untuk memulihkan diri.' },
    { icon: '🏥', title: 'Jaga Kesehatan Mental', text: 'Paparan hate comment secara masif dapat merusak kesehatan mental. Jangan ragu mencari bantuan psikolog atau konselor profesional.' },
    { icon: '⚖️', title: 'Jalur Hukum', text: 'Jika cyberbullying mengandung ancaman, pelecehan, atau konten ilegal, pertimbangkan untuk melaporkan ke pihak berwenang (Kominfo / Polri) dengan bukti yang telah dikumpulkan.' },
    { icon: '📵', title: 'Digital Detox', text: 'Ambil jeda dari media sosial untuk sementara waktu. Istirahat dari platform dapat membantu memulihkan kesehatan mental dan perspektif.' },
  ],
};

function getRecommendations(riskLevel) {
  return RECOMMENDATIONS[riskLevel] || RECOMMENDATIONS['Rendah'];
}