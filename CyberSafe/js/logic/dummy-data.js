// ===== dummy-data.js =====
// Simulasi Tahap 1 & Tahap 2:
//   - Setiap video punya beberapa "sampel" komentar (disimulasikan, bukan data TikTok asli)
//   - Tiap komentar diberi skor toksisitas lalu diklasifikasi via classifyComment() (Tahap 1)
//   - Hasilnya diagregasi jadi jumlah komentar, jumlah hate comment, persentase hate (Tahap 2)
// Deterministik berdasarkan username → hash sederhana, supaya hasil konsisten tiap login.

function simpleHash(str) {
  let h = 5381;
  for (let i = 0; i < str.length; i++) h = ((h << 5) + h) + str.charCodeAt(i);
  return Math.abs(h);
}

// Simulasi skor toksisitas 1 komentar (0-100), dimodulasi oleh kecenderungan hate akun
function simulateToxicityScore(seedStr, tendency) {
  const h = simpleHash(seedStr);
  const noise = h % 100;               // 0-99, variasi dasar per komentar
  const factor = 0.5 + tendency * 5;    // tendency rendah -> skor cenderung rendah, tendency tinggi -> skor lebih tersebar tinggi
  return Math.min(100, Math.round(noise * factor));
}

// Tahap 1 + Tahap 2 untuk satu video
function generateVideoComments(username, videoIndex, tendency, commentCount) {
  let hateCount = 0;
  for (let i = 0; i < commentCount; i++) {
    const seed = `${username}_v${videoIndex}_c${i}`;
    const toxicity = simulateToxicityScore(seed, tendency);
    const classified = classifyComment(toxicity); // <-- Tahap 1 (Fuzzy Mamdani #1)
    if (classified.label === 'Hate Comment') hateCount++;
  }
  const hate_percentage = commentCount > 0 ? Math.round((hateCount / commentCount) * 10000) / 100 : 0;
  return { total_comments: commentCount, hate_comments: hateCount, hate_percentage };
}

function getDummyAccount(username) {
  const h = simpleHash(username.toLowerCase());
  const videoCount = 8 + (h % 42);                 // 8–49 video
  const totalViewsTarget = 50000 + (h % 9500000);  // 50K–9.55M (target agregat utk distribusi views antar video)
  const tendency = 0.01 + ((h % 100) / 1000);      // 1%–11% kecenderungan hate akun

  const videos = [];
  for (let i = 0; i < videoCount; i++) {
    const vh = simpleHash(username + i);
    const views = Math.floor(totalViewsTarget / videoCount * (0.5 + (vh % 100) / 100));
    const commentCount = 10 + (vh % 60); // 10–69 komentar disampel per video (Tahap 2: basis agregasi)

    const { total_comments, hate_comments, hate_percentage } =
      generateVideoComments(username, i, tendency, commentCount);

    videos.push({
      id: `vid_${username}_${i}`,
      title: DUMMY_TITLES[vh % DUMMY_TITLES.length] + ` #${i + 1}`,
      views,
      total_comments,
      hate_comments,
      hate_percentage,
    });
  }

  const total_views = videos.reduce((s, v) => s + v.views, 0);
  const total_comments = videos.reduce((s, v) => s + v.total_comments, 0);
  const total_hate_comments = videos.reduce((s, v) => s + v.hate_comments, 0);
  const hate_percentage = total_comments > 0
    ? Math.round((total_hate_comments / total_comments) * 10000) / 100
    : 0;

  return {
    tiktok_user_id: `uid_${h % 9999999}`,
    username,
    profile_name: username.charAt(0).toUpperCase() + username.slice(1) + ' Official',
    videos,
    total_views,
    total_comments,
    total_hate_comments,
    hate_percentage,
    video_count: videoCount,
  };
}

const DUMMY_TITLES = [
  'Day in My Life 🌟', 'Outfit of the Day ✨', 'Cooking Challenge 🍳',
  'Trending Dance 🕺', 'Morning Routine ☀️', 'Q&A with Followers 💬',
  'My Skincare Routine 🧴', 'Travel Vlog 🌏', 'Behind the Scenes 🎬',
  'Unboxing Haul 📦', 'Workout Routine 💪', 'Night Routine 🌙',
  'Reaction Video 😱', 'Tutorial & Tips 🎯', 'Story Time 📖',
];