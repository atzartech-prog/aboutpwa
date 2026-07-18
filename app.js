// State Management & Global Variables
let deferredPrompt = null;
let activeTab = 'belajar';
let swSimState = 'unregistered';
let quizState = {
  questions: [
    {
      q: "Apa fungsi utama dari Service Worker di PWA?",
      options: [
        "Menghubungkan database MySQL langsung ke browser.",
        "Bertindak sebagai proxy jaringan untuk mengontrol caching dan kerja offline.",
        "Mempercepat rendering CSS3 di perangkat mobile.",
        "Menyimpan file manifest dalam bentuk enkripsi base64."
      ],
      correct: 1,
      hint: "Service Worker memotong (intercept) request jaringan dan mengelola Cache Storage."
    },
    {
      q: "File konfigurasi manifest.json di PWA digunakan untuk...",
      options: [
        "Menulis algoritma kompresi gambar secara real-time.",
        "Menyimpan token otentikasi API secara lokal.",
        "Menentukan informasi tampilan aplikasi seperti nama, ikon, dan warna tema saat diinstal.",
        "Mengubah script javascript menjadi file executable."
      ],
      correct: 2,
      hint: "Manifest adalah file JSON metadata visual aplikasi ketika diinstal di perangkat."
    },
    {
      q: "Mengapa PWA wajib disajikan melalui protokol HTTPS?",
      options: [
        "Agar Google Search memprioritaskan peringkat SEO web tersebut.",
        "Karena Service Worker memiliki akses penuh untuk memanipulasi network request, sehingga membutuhkan saluran yang aman.",
        "HTTPS membuat ukuran download service worker menjadi lebih kecil.",
        "Browser tidak mengizinkan file HTML biasa dibaca tanpa HTTPS."
      ],
      correct: 1,
      hint: "Keamanan (Security) adalah hal mutlak karena Service Worker bertindak sebagai Man-in-the-Middle buatan sendiri."
    },
    {
      q: "Strategi caching mana yang paling cocok untuk aset statis (seperti CSS dan gambar logo) yang jarang berubah?",
      options: [
        "Network Only",
        "Cache Only",
        "Cache First",
        "Network First"
      ],
      correct: 2,
      hint: "Aset statis sebaiknya diambil dari cache secepat mungkin untuk menghemat kuota dan mempercepat loading."
    },
    {
      q: "Event apa dalam Service Worker yang digunakan untuk menyimpan aset-aset ke dalam Cache Storage saat pertama kali dipasang?",
      options: [
        "activate",
        "install",
        "fetch",
        "message"
      ],
      correct: 1,
      hint: "Event 'install' dijalankan browser saat service worker diunduh untuk pertama kali."
    },
    {
      q: "Apa yang dimaksud dengan kriteria 'Installable' pada PWA?",
      options: [
        "Aplikasi harus diunggah ke Google Play Store sebelum dapat digunakan.",
        "Aplikasi dapat ditambahkan langsung ke home screen perangkat tanpa melalui App Store/Play Store.",
        "Pengguna harus mengunduh file .exe atau .apk terlebih dahulu.",
        "Aplikasi hanya dapat diinstal jika memori perangkat tersisa lebih dari 1GB."
      ],
      correct: 1,
      hint: "PWA memungkinkan pemasangan mandiri satu-klik dari browser langsung ke layar utama."
    }
  ],
  currentIndex: 0,
  score: 0,
  timer: null,
  timeLeft: 30
};

// Learning progress items
let progress = {
  viewedIntro: false,
  viewedSwDetail: false,
  viewedManifestDetail: false,
  viewedHttpsDetail: false,
  swSandboxDone: false,
  manifestCopied: false,
  quizHighscore: 0,
  auditCompleted: false
};

// Available badges
const BADGES = {
  novice: { id: 'badge-novice', icon: '🌱', name: 'PWA Novice', desc: 'Memulai kuis pertama kali.' },
  expert: { id: 'badge-expert', icon: '⚡', name: 'Manifest Wizard', desc: 'Skor kuis >= 80.' },
  guru: { id: 'badge-sw-guru', icon: '🧙‍♂️', name: 'PWA Guru', desc: 'Raih skor sempurna 100% pada kuis.' }
};

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
  initRouting();
  initPwaInstall();
  initNetworkStatus();
  initProgress();
  initSandbox();
  initManifestSimulator();
  initQuiz();
  initAudit();
  
  // Register REAL service worker if supported
  registerRealServiceWorker();
  
  // Set initial strategy visualization
  selectStrategy('cache-first');
});

// 1. ROUTING & TAB SWITCHING
function initRouting() {
  const navItems = document.querySelectorAll('.nav-menu .nav-item');
  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const tabId = item.getAttribute('data-tab');
      navigateToTab(tabId);
    });
  });

  // Handle Initial hash if present
  const hash = window.location.hash.substring(1);
  const validTabs = ['belajar', 'sandbox', 'manifest', 'kuis', 'audit'];
  if (validTabs.includes(hash)) {
    navigateToTab(hash);
  } else {
    navigateToTab('belajar');
  }
}

function navigateToTab(tabId) {
  activeTab = tabId;
  window.location.hash = tabId;

  // Toggle active class on Navigation
  document.querySelectorAll('.nav-menu .nav-item').forEach(item => {
    if (item.getAttribute('data-tab') === tabId) {
      item.classList.add('active');
    } else {
      item.classList.remove('active');
    }
  });

  // Toggle active class on Section content
  document.querySelectorAll('.tab-content').forEach(section => {
    if (section.id === `tab-${tabId}`) {
      section.classList.add('active');
    } else {
      section.classList.remove('active');
    }
  });

  // Track progress if viewing intro page
  if (tabId === 'belajar') {
    progress.viewedIntro = true;
    updateProgress();
  }
}

// 2. REAL PWA SERVICE WORKER REGISTRATION & INSTALLATION
function registerRealServiceWorker() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js')
        .then((reg) => {
          console.log('Real Service Worker terdaftar dengan scope:', reg.scope);
          
          // Check if SW is already controlling page
          if (navigator.serviceWorker.controller) {
            updateAuditChecklist('audit-sw', true);
          }
          
          reg.addEventListener('updatefound', () => {
            const newWorker = reg.installing;
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                console.log('Update Service Worker baru tersedia.');
              }
            });
          });
        })
        .catch((err) => {
          console.error('Pendaftaran Service Worker gagal:', err);
        });
    });
  }
}

function initPwaInstall() {
  const btnInstall = document.getElementById('btn-install');

  window.addEventListener('beforeinstallprompt', (e) => {
    // Prevent chrome 67 and earlier from automatically showing the prompt
    e.preventDefault();
    // Stash the event so it can be triggered later.
    deferredPrompt = e;
    // Show the installation button
    btnInstall.style.display = 'inline-flex';
    updateAuditChecklist('audit-installable', true);
  });

  btnInstall.addEventListener('click', () => {
    if (!deferredPrompt) return;
    
    // Show the prompt
    deferredPrompt.prompt();
    
    // Wait for the user to respond to the prompt
    deferredPrompt.userChoice.then((choiceResult) => {
      if (choiceResult.outcome === 'accepted') {
        console.log('User menerima instalasi PWA');
        btnInstall.style.display = 'none';
      } else {
        console.log('User membatalkan instalasi PWA');
      }
      deferredPrompt = null;
    });
  });

  window.addEventListener('appinstalled', (evt) => {
    console.log('PWA Academy berhasil diinstal!');
    btnInstall.style.display = 'none';
  });
}

// 3. NETWORK STATUS MONITORING
function initNetworkStatus() {
  const badge = document.getElementById('connection-badge');
  const label = badge.querySelector('.label');

  function updateStatus() {
    if (navigator.onLine) {
      badge.className = 'connection-badge online';
      label.textContent = 'Online';
    } else {
      badge.className = 'connection-badge offline';
      label.textContent = 'Offline';
      // Append info to console sandbox if they are testing offline
      logSimConsole('[Jaringan] Perubahan status terdeteksi: Anda sedang OFFLINE. Permintaan HTTP non-cache akan gagal.', 'error');
    }
  }

  window.addEventListener('online', updateStatus);
  window.addEventListener('offline', updateStatus);
  updateStatus();
}

// 4. PROGRESS TRACKER & BADGES SYSTEM (LOCAL STORAGE)
function initProgress() {
  // Load progress from localStorage
  const savedProgress = localStorage.getItem('pwa_academy_progress');
  if (savedProgress) {
    try {
      progress = { ...progress, ...JSON.parse(savedProgress) };
    } catch (e) {
      console.error("Error parsing progress data", e);
    }
  }
  
  updateProgressUI();
}

function updateProgress() {
  localStorage.setItem('pwa_academy_progress', JSON.stringify(progress));
  updateProgressUI();
}

function updateProgressUI() {
  // Calculate completion percentage
  let completedItems = 0;
  let totalItems = 8; // items in progress object

  if (progress.viewedIntro) completedItems++;
  if (progress.viewedSwDetail) completedItems++;
  if (progress.viewedManifestDetail) completedItems++;
  if (progress.viewedHttpsDetail) completedItems++;
  if (progress.swSandboxDone) completedItems++;
  if (progress.manifestCopied) completedItems++;
  if (progress.quizHighscore >= 50) completedItems++; // score >= 50% counts
  if (progress.auditCompleted) completedItems++;

  const percentage = Math.round((completedItems / totalItems) * 100);
  
  // Update elements
  const bar = document.getElementById('overall-progress-bar');
  const pctText = document.getElementById('overall-progress-pct');
  
  if (bar) bar.style.width = `${percentage}%`;
  if (pctText) pctText.textContent = `${percentage}%`;

  // Draw badges in sidebar
  const sidebarBadges = document.getElementById('sidebar-badges');
  if (sidebarBadges) {
    sidebarBadges.innerHTML = '';
    
    // Check and unlock badges based on progress
    const unlockedList = getUnlockedBadges();
    
    unlockedList.forEach(badgeId => {
      const badgeData = BADGES[badgeId];
      if (badgeData) {
        const span = document.createElement('span');
        span.className = 'badge-micro active';
        span.title = `${badgeData.name}: ${badgeData.desc}`;
        span.textContent = badgeData.icon;
        sidebarBadges.appendChild(span);
      }
    });

    // Fill empty spots
    const totalBadges = Object.keys(BADGES).length;
    for (let i = unlockedList.length; i < totalBadges; i++) {
      const span = document.createElement('span');
      span.className = 'badge-micro';
      span.textContent = '🔒';
      sidebarBadges.appendChild(span);
    }
  }

  // Update Badge List inside quiz tab
  updateBadgesTabUI();
}

function getUnlockedBadges() {
  const unlocked = [];
  // Badge Novice: Highscore > 0
  if (progress.quizHighscore > 0) {
    unlocked.push('novice');
  }
  // Badge Expert: Highscore >= 80
  if (progress.quizHighscore >= 80) {
    unlocked.push('expert');
  }
  // Badge Guru: Highscore === 100
  if (progress.quizHighscore === 100) {
    unlocked.push('guru');
  }
  return unlocked;
}

function updateBadgesTabUI() {
  const unlocked = getUnlockedBadges();
  
  Object.keys(BADGES).forEach(key => {
    const badgeElement = document.getElementById(BADGES[key].id);
    if (badgeElement) {
      if (unlocked.includes(key)) {
        badgeElement.classList.remove('locked');
      } else {
        badgeElement.classList.add('locked');
      }
    }
  });
}

// 5. INTRO MODALS FOR PWA COMPONENT DETAILS
function showComponentDetail(type) {
  const modal = document.getElementById('detail-modal');
  const bodyContent = document.getElementById('modal-body-content');
  
  let html = '';
  
  if (type === 'sw') {
    progress.viewedSwDetail = true;
    html = `
      <div class="modal-body">
        <h3>Service Worker</h3>
        <p>Service Worker adalah script yang berjalan di background browser, terpisah dari halaman web utama. Ini adalah tulang punggung dari semua fitur offline di PWA.</p>
        <h4>Cara Kerja:</h4>
        <p>Service Worker bertindak seperti web proxy lokal. Ketika halaman web Anda meminta gambar atau file CSS, Service Worker memotong request tersebut dan memutuskan apakah akan mengambil file dari internet atau menyajikannya langsung dari Cache lokal.</p>
        <h4>Contoh Kode Pendaftaran (di file app.js utama):</h4>
        <pre class="code-block"><code>if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js')
    .then(reg => console.log('Sukses!', reg))
    .catch(err => console.log('Gagal!', err));
}</code></pre>
        <h4>Fitur Utama yang didukung:</h4>
        <ul>
          <li><strong>Offline Support:</strong> Menyajikan web dari cache offline.</li>
          <li><strong>Push Notifications:</strong> Mengirim notifikasi bahkan saat tab ditutup.</li>
          <li><strong>Background Sync:</strong> Mengirim data (misal chat/formulir) saat internet menyala kembali.</li>
        </ul>
      </div>
    `;
  } else if (type === 'manifest') {
    progress.viewedManifestDetail = true;
    html = `
      <div class="modal-body">
        <h3>Web App Manifest</h3>
        <p>Web App Manifest adalah file JSON sederhana yang memberi tahu browser bagaimana aplikasi web Anda harus berperilaku ketika diinstal di perangkat pengguna.</p>
        <h4>Contoh Struktur File manifest.json:</h4>
        <pre class="code-block"><code>{
  "name": "Aplikasi Belajar PWA",
  "short_name": "BelajarPWA",
  "start_url": "/index.html",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#0052D4",
  "icons": [
    {
      "src": "/icon-192.png",
      "sizes": "192x192",
      "type": "image/png"
    }
  ]
}</code></pre>
        <h4>Properti Penting:</h4>
        <ul>
          <li><strong>display:</strong> Memilih mode tampilan. Mode <code>standalone</code> menghilangkan bilah URL browser sehingga web terasa seperti aplikasi native.</li>
          <li><strong>theme_color:</strong> Mengubah warna status bar browser di Android/iOS sesuai brand Anda.</li>
          <li><strong>start_url:</strong> Halaman pertama yang dibuka saat ikon aplikasi diklik.</li>
        </ul>
      </div>
    `;
  } else if (type === 'https') {
    progress.viewedHttpsDetail = true;
    html = `
      <div class="modal-body">
        <h3>Protokol HTTPS yang Aman</h3>
        <p>PWA mewajibkan penggunaan HTTPS (Hypertext Transfer Protocol Secure) pada lingkungan produksi. Satu-satunya pengecualian adalah ketika mengembangkan di <code>localhost</code>.</p>
        <h4>Mengapa ini wajib?</h4>
        <p>Karena Service Worker dapat menyadap koneksi jaringan dan memanipulasi tanggapan (fetch intercept), PWA sangat rentan terhadap serangan keamanan jika dijalankan pada HTTP biasa.</p>
        <p>Jika ada penyerang di jaringan Wi-Fi publik (Man-in-the-Middle), mereka dapat memasukkan skrip berbahaya ke dalam Service Worker Anda dan mengendalikan perangkat pengguna selamanya.</p>
        <h4>Cara Memenuhi Kriteria:</h4>
        <ul>
          <li>Gunakan sertifikat SSL gratis dari layanan seperti <strong>Let's Encrypt</strong>.</li>
          <li>Gunakan hosting modern seperti <strong>GitHub Pages, Firebase Hosting, Netlify, atau Vercel</strong> yang otomatis menyediakan HTTPS secara gratis.</li>
        </ul>
      </div>
    `;
  }

  bodyContent.innerHTML = html;
  modal.classList.add('open');
  updateProgress();
}

function closeModal() {
  document.getElementById('detail-modal').classList.remove('open');
}

// Close modal when clicking outside content
window.addEventListener('click', (e) => {
  const modal = document.getElementById('detail-modal');
  if (e.target === modal) {
    closeModal();
  }
});

// 6. CACHING STRATEGY VISUALIZER LOGIC
function selectStrategy(strategy) {
  // Update strategy tabs
  document.querySelectorAll('.strategy-tab').forEach(tab => {
    tab.classList.remove('active');
  });
  
  // Find correct tab
  const activeTabBtn = Array.from(document.querySelectorAll('.strategy-tab')).find(
    tab => tab.textContent.toLowerCase().includes(strategy.split('-')[0])
  );
  if (activeTabBtn) activeTabBtn.classList.add('active');

  const infoDiv = document.getElementById('strategy-info');
  const arrowClientSw = document.getElementById('arrow-client-sw');
  const arrowSwCache = document.getElementById('arrow-sw-cache');
  const arrowSwNet = document.getElementById('arrow-sw-net');
  
  // Nodes references
  const nodeClient = document.querySelector('.node-client');
  const nodeSw = document.querySelector('.node-sw');
  const nodeCache = document.querySelector('.node-cache');
  const nodeNet = document.querySelector('.node-network');

  // Reset node classes
  nodeClient.className = 'v-node node-client active';
  nodeSw.className = 'v-node node-sw';
  nodeCache.className = 'v-node node-cache';
  nodeNet.className = 'v-node node-network';
  
  // Clear any blinking animations on lines
  document.querySelectorAll('.arrow-line').forEach(line => {
    line.style.animation = 'none';
    line.style.backgroundColor = '#e2e8f0';
  });

  if (strategy === 'cache-first') {
    infoDiv.innerHTML = `
      <h4>Cache First (Utamakan Cache)</h4>
      <p>Mengambil data dari cache storage terlebih dahulu. Jika data tidak ada di cache, barulah service worker meminta dari jaringan server.</p>
      <strong>Sangat cocok untuk:</strong> Gambar, font, CSS, dan aset statis lainnya.
    `;
    
    // Highlight flow
    setTimeout(() => {
      nodeSw.classList.add('active');
      document.querySelector('.arrow-1 .arrow-line').style.backgroundColor = 'var(--primary)';
    }, 300);
    
    setTimeout(() => {
      nodeCache.classList.add('active');
      document.querySelector('.arrow-2-top .arrow-line').style.backgroundColor = 'var(--success)';
    }, 900);

  } else if (strategy === 'network-first') {
    infoDiv.innerHTML = `
      <h4>Network First (Utamakan Jaringan)</h4>
      <p>Mencoba mengambil data dari server terlebih dahulu. Jika jaringan mati atau server lambat, barulah aplikasi mengambil salinan cadangan dari cache storage.</p>
      <strong>Sangat cocok untuk:</strong> Data real-time seperti harga saham, info cuaca, atau konten profil yang sering diperbarui.
    `;

    // Highlight flow
    setTimeout(() => {
      nodeSw.classList.add('active');
      document.querySelector('.arrow-1 .arrow-line').style.backgroundColor = 'var(--primary)';
    }, 300);
    
    setTimeout(() => {
      nodeNet.classList.add('active');
      document.querySelector('.arrow-2-bottom .arrow-line').style.backgroundColor = 'var(--primary)';
    }, 900);

  } else if (strategy === 'stale-revalidate') {
    infoDiv.innerHTML = `
      <h4>Stale-While-Revalidate (Sajikan Cache, Perbarui Jaringan)</h4>
      <p>Sangat responsif! Mengembalikan konten dari cache dengan segera (stale), sementara service worker memperbarui data di latar belakang dari jaringan (revalidate) agar cache tetap fresh pada pemuatan berikutnya.</p>
      <strong>Sangat cocok untuk:</strong> Artikel berita, timeline media sosial, atau daftar dashboard.
    `;

    // Highlight flow (goes to cache AND network simultaneously)
    setTimeout(() => {
      nodeSw.classList.add('active');
      document.querySelector('.arrow-1 .arrow-line').style.backgroundColor = 'var(--primary)';
    }, 300);
    
    setTimeout(() => {
      nodeCache.classList.add('active');
      nodeNet.classList.add('active');
      document.querySelector('.arrow-2-top .arrow-line').style.backgroundColor = 'var(--success)';
      document.querySelector('.arrow-2-bottom .arrow-line').style.backgroundColor = 'var(--accent)';
    }, 900);
  }
}

// 7. SERVICE WORKER LIFECYCLE SIMULATOR
function initSandbox() {
  const btnReg = document.getElementById('btn-sim-register');
  const btnInstall = document.getElementById('btn-sim-install');
  const btnSkip = document.getElementById('btn-sim-skip');
  const btnActivate = document.getElementById('btn-sim-activate');
  const btnFetch = document.getElementById('btn-run-request');
  const btnReset = document.getElementById('btn-reset-sw');
  const btnClearConsole = document.getElementById('btn-clear-console');

  btnReg.addEventListener('click', () => {
    swSimState = 'registered';
    logSimConsole('[Sistem] Pendaftaran dimulai...', 'system');
    logSimConsole('[Browser] Mengunduh berkas sw.js...', 'system');
    
    setTimeout(() => {
      logSimConsole('[Browser] Service Worker berhasil didaftarkan!', 'success');
      document.getElementById('step-register').classList.add('completed');
      document.getElementById('step-install').classList.add('active');
      btnReg.disabled = true;
      btnInstall.disabled = false;
    }, 1000);
  });

  btnInstall.addEventListener('click', () => {
    swSimState = 'installing';
    logSimConsole('[Service Worker] Memicu event "install".', 'event');
    logSimConsole('[Service Worker] Membuka cache storage "pwa-sim-cache-v1".', 'event');
    logSimConsole('[Service Worker] Menyimpan: index.html, style.css, app.js, icon.png', 'event');
    
    setTimeout(() => {
      logSimConsole('[Service Worker] Aset statis berhasil dicache. Instalasi selesai!', 'success');
      document.getElementById('step-install').classList.replace('active', 'completed');
      document.getElementById('step-waiting').classList.add('active');
      btnInstall.disabled = true;
      btnSkip.disabled = false;
    }, 1200);
  });

  btnSkip.addEventListener('click', () => {
    swSimState = 'waiting_skipped';
    logSimConsole('[Service Worker] skipWaiting() dipanggil. Melewati fase antrean.', 'event');
    logSimConsole('[Service Worker] Mengambil alih halaman tanpa menunggu tab ditutup.', 'event');
    
    setTimeout(() => {
      logSimConsole('[Sistem] Siap melakukan aktivasi.', 'success');
      document.getElementById('step-waiting').classList.replace('active', 'completed');
      document.getElementById('step-activate').classList.add('active');
      btnSkip.disabled = true;
      btnActivate.disabled = false;
    }, 800);
  });

  btnActivate.addEventListener('click', () => {
    swSimState = 'activated';
    logSimConsole('[Service Worker] Memicu event "activate".', 'event');
    logSimConsole('[Service Worker] Mengosongkan cache lama yang tidak relevan.', 'event');
    logSimConsole('[Service Worker] Memanggil clients.claim() untuk mengontrol klien web.', 'event');
    
    setTimeout(() => {
      logSimConsole('[Service Worker] Service Worker sekarang aktif dan mengontrol halaman!', 'success');
      document.getElementById('step-activate').classList.replace('active', 'completed');
      btnActivate.disabled = true;
      btnFetch.disabled = false;
      
      // Sandbox is done! Track progress
      progress.swSandboxDone = true;
      updateProgress();
    }, 1000);
  });

  btnFetch.addEventListener('click', () => {
    if (swSimState !== 'activated') return;
    
    const requestUrl = '/api/data-mahasiswa';
    logSimConsole(`[Aplikasi] Meminta data: GET ${requestUrl}`, 'fetch');
    
    // Simulate Fetch Event in SW
    setTimeout(() => {
      logSimConsole(`[Service Worker] Mengintersep network request ke: ${requestUrl}`, 'event');
    }, 500);

    setTimeout(() => {
      // Simulate Cache Miss
      logSimConsole(`[Service Worker] Memeriksa cache storage... Data tidak ditemukan (Cache Miss).`, 'system');
      logSimConsole(`[Service Worker] Mengambil data dari server (Network request)...`, 'system');
    }, 1200);

    setTimeout(() => {
      logSimConsole(`[Server] Mengirimkan respon data: 200 OK.`, 'success');
      logSimConsole(`[Service Worker] Menyimpan kloning respon ke dalam cache storage untuk penggunaan offline nanti.`, 'event');
      logSimConsole(`[Aplikasi] Respon diterima dari Service Worker. Menampilkan ke UI.`, 'success');
    }, 2000);
  });

  btnReset.addEventListener('click', () => {
    swSimState = 'unregistered';
    btnReg.disabled = false;
    btnInstall.disabled = true;
    btnSkip.disabled = true;
    btnActivate.disabled = true;
    btnFetch.disabled = true;
    
    // Reset step styles
    document.querySelectorAll('.step-card').forEach(card => {
      card.className = 'step-card';
    });
    
    logSimConsole('[Sistem] Daur hidup Service Worker di-reset. Silakan daftar kembali.', 'system');
  });

  btnClearConsole.addEventListener('click', () => {
    document.getElementById('sim-console').innerHTML = '<div class="console-line system">[Sistem] Log dibersihkan.</div>';
  });
}

function logSimConsole(message, type = 'system') {
  const consoleBody = document.getElementById('sim-console');
  if (!consoleBody) return;
  
  const time = new Date().toLocaleTimeString();
  const line = document.createElement('div');
  line.className = `console-line ${type}`;
  line.innerHTML = `<span style="color: #64748b; font-size: 0.75rem;">[${time}]</span> ${message}`;
  
  consoleBody.appendChild(line);
  consoleBody.scrollTop = consoleBody.scrollHeight;
}

// 8. WEB APP MANIFEST SIMULATOR
function initManifestSimulator() {
  const inputs = ['m-name', 'm-short-name', 'm-theme-color', 'm-bg-color', 'm-display'];
  
  inputs.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    
    el.addEventListener('input', updateManifestPreview);
    if (el.tagName === 'SELECT') {
      el.addEventListener('change', updateManifestPreview);
    }
  });

  // Sync color pickers with hex text inputs
  document.getElementById('m-theme-color').addEventListener('input', (e) => {
    document.getElementById('m-theme-color-hex').value = e.target.value;
  });
  document.getElementById('m-theme-color-hex').addEventListener('input', (e) => {
    if (e.target.value.match(/^#[0-9A-F]{6}$/i)) {
      document.getElementById('m-theme-color').value = e.target.value;
      updateManifestPreview();
    }
  });

  document.getElementById('m-bg-color').addEventListener('input', (e) => {
    document.getElementById('m-bg-color-hex').value = e.target.value;
  });
  document.getElementById('m-bg-color-hex').addEventListener('input', (e) => {
    if (e.target.value.match(/^#[0-9A-F]{6}$/i)) {
      document.getElementById('m-bg-color').value = e.target.value;
      updateManifestPreview();
    }
  });

  // Copy button
  document.getElementById('btn-copy-manifest').addEventListener('click', () => {
    const code = document.getElementById('manifest-json-code').textContent;
    navigator.clipboard.writeText(code).then(() => {
      const btn = document.getElementById('btn-copy-manifest');
      btn.textContent = 'Tersalin!';
      btn.classList.replace('btn-outline', 'btn-primary');
      
      progress.manifestCopied = true;
      updateProgress();
      
      setTimeout(() => {
        btn.textContent = 'Salin JSON';
        btn.classList.replace('btn-primary', 'btn-outline');
      }, 2000);
    });
  });

  // Mockup Tabs switching
  document.querySelectorAll('.preview-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.preview-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      
      const target = tab.getAttribute('data-preview');
      document.getElementById('phone-homescreen').style.display = target === 'homescreen' ? 'flex' : 'none';
      document.getElementById('phone-splash').style.display = target === 'splash' ? 'flex' : 'none';
      document.getElementById('phone-browser-bar').style.display = target === 'browser-bar' ? 'flex' : 'none';
    });
  });

  updateManifestPreview();
}

function updateManifestPreview() {
  const name = document.getElementById('m-name').value || 'PWA Academy';
  const shortName = document.getElementById('m-short-name').value || 'PWALabs';
  const themeColor = document.getElementById('m-theme-color').value;
  const bgColor = document.getElementById('m-bg-color').value;
  const display = document.getElementById('m-display').value;

  // Build JSON Manifest mock
  const manifestObj = {
    name: name,
    short_name: shortName,
    start_url: "./index.html",
    display: display,
    background_color: bgColor,
    theme_color: themeColor,
    icons: [
      {
        src: "icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any maskable"
      }
    ]
  };

  // Render to code block
  document.getElementById('manifest-json-code').textContent = JSON.stringify(manifestObj, null, 2);

  // Update Smartphone mockups
  // 1. Home Screen short name
  document.getElementById('preview-short-name').textContent = shortName;
  
  // 2. Splash Screen name and colors
  const splashScreen = document.getElementById('preview-splash-bg');
  const splashName = document.getElementById('preview-app-name');
  splashScreen.style.backgroundColor = bgColor;
  splashName.textContent = name;
  
  // Choose white or black text depending on background brightness
  if (isColorDark(bgColor)) {
    splashName.style.color = '#ffffff';
    splashScreen.querySelector('.phone-status-bar').classList.remove('dark-text');
  } else {
    splashName.style.color = '#1e293b';
    splashScreen.querySelector('.phone-status-bar').classList.add('dark-text');
  }

  // 3. Browser Header Color
  const browserHeader = document.getElementById('preview-browser-header');
  browserHeader.style.backgroundColor = themeColor;
  
  if (isColorDark(themeColor)) {
    browserHeader.querySelector('.url-text').style.color = '#ffffff';
    browserHeader.querySelector('.browser-status-bar').style.color = 'rgba(255, 255, 255, 0.8)';
  } else {
    browserHeader.querySelector('.url-text').style.color = '#1e293b';
    browserHeader.querySelector('.browser-status-bar').style.color = 'rgba(30, 41, 59, 0.8)';
  }
}

// Utility to check if a hex color is dark
function isColorDark(hex) {
  let c = hex.substring(1);      // strip #
  let rgb = parseInt(c, 16);   // convert rrggbb to decimal
  let r = (rgb >> 16) & 0xff;  // extract red
  let g = (rgb >> 8) & 0xff;   // extract green
  let b = (rgb >> 0) & 0xff;   // extract blue
  
  let luma = 0.2126 * r + 0.7152 * g + 0.0722 * b; // per ITU-R BT.709
  return luma < 128;
}

// 9. QUIZ CHALLENGE SYSTEM
function initQuiz() {
  const highscore = localStorage.getItem('pwa_academy_highscore') || 0;
  progress.quizHighscore = parseInt(highscore);
  document.getElementById('high-score-val').textContent = highscore;
}

function startQuiz() {
  quizState.currentIndex = 0;
  quizState.score = 0;
  
  document.getElementById('quiz-start-screen').style.display = 'none';
  document.getElementById('quiz-result-screen').style.display = 'none';
  document.getElementById('quiz-play-screen').style.display = 'block';
  
  loadQuizQuestion();
}

function loadQuizQuestion() {
  if (quizState.timer) clearInterval(quizState.timer);
  
  const question = quizState.questions[quizState.currentIndex];
  document.getElementById('quiz-current-num').textContent = quizState.currentIndex + 1;
  document.getElementById('quiz-total-num').textContent = quizState.questions.length;
  document.getElementById('quiz-question-text').textContent = question.q;
  
  // Progress bar mini
  const progressPct = ((quizState.currentIndex) / quizState.questions.length) * 100;
  document.getElementById('quiz-progress-bar').style.width = `${progressPct}%`;
  
  // Options
  const container = document.getElementById('quiz-options-container');
  container.innerHTML = '';
  
  question.options.forEach((opt, idx) => {
    const btn = document.createElement('button');
    btn.className = 'quiz-opt';
    btn.innerHTML = `<span>${opt}</span><span class="quiz-opt-icon"></span>`;
    btn.addEventListener('click', () => selectQuizOption(idx));
    container.appendChild(btn);
  });
  
  // Timer setup
  quizState.timeLeft = 30;
  document.getElementById('quiz-timer').textContent = `Sisa: ${quizState.timeLeft}s`;
  document.getElementById('quiz-timer').style.backgroundColor = 'rgba(239, 71, 111, 0.1)';
  document.getElementById('quiz-timer').style.color = 'var(--danger)';
  
  quizState.timer = setInterval(() => {
    quizState.timeLeft--;
    document.getElementById('quiz-timer').textContent = `Sisa: ${quizState.timeLeft}s`;
    
    if (quizState.timeLeft <= 0) {
      clearInterval(quizState.timer);
      selectQuizOption(-1); // Force wrong answer if time runs out
    }
  }, 1000);
}

function selectQuizOption(selectedIdx) {
  clearInterval(quizState.timer);
  
  const question = quizState.questions[quizState.currentIndex];
  const options = document.querySelectorAll('.quiz-opt');
  
  // Disable all options
  options.forEach(opt => opt.disabled = true);
  
  if (selectedIdx === question.correct) {
    // Correct
    options[selectedIdx].classList.add('correct');
    options[selectedIdx].querySelector('.quiz-opt-icon').textContent = '✅';
    quizState.score++;
  } else {
    // Incorrect
    if (selectedIdx !== -1) {
      options[selectedIdx].classList.add('incorrect');
      options[selectedIdx].querySelector('.quiz-opt-icon').textContent = '❌';
    }
    // Highlight correct option
    options[question.correct].classList.add('correct');
    options[question.correct].querySelector('.quiz-opt-icon').textContent = '✅';
  }
  
  // Go to next question after brief delay
  setTimeout(() => {
    quizState.currentIndex++;
    if (quizState.currentIndex < quizState.questions.length) {
      loadQuizQuestion();
    } else {
      showQuizResults();
    }
  }, 2000);
}

function showQuizResults() {
  document.getElementById('quiz-play-screen').style.display = 'none';
  document.getElementById('quiz-result-screen').style.display = 'block';
  
  // Calculations
  const finalScorePercent = Math.round((quizState.score / quizState.questions.length) * 100);
  document.getElementById('quiz-score-num').textContent = finalScorePercent;
  
  // Update local progress
  if (finalScorePercent > progress.quizHighscore) {
    progress.quizHighscore = finalScorePercent;
    localStorage.setItem('pwa_academy_highscore', finalScorePercent);
    document.getElementById('high-score-val').textContent = finalScorePercent;
  }
  
  updateProgress();
  
  // Verdict messages
  const title = document.getElementById('quiz-result-title');
  const message = document.getElementById('quiz-result-message');
  const icon = document.getElementById('quiz-result-icon');
  const alertUnlock = document.getElementById('badge-unlocked-alert');
  
  alertUnlock.style.display = 'none';
  
  if (finalScorePercent === 100) {
    icon.textContent = '🏆';
    title.textContent = 'Sempurna! Nilai 100!';
    message.textContent = 'Luar biasa! Kamu adalah Service Worker Guru dan menguasai seluruh pilar PWA.';
    
    // Unlock Guru
    showBadgeUnlockNotification('guru');
  } else if (finalScorePercent >= 80) {
    icon.textContent = '⚡';
    title.textContent = 'Hebat!';
    message.textContent = 'Pemahamanmu tentang PWA sangat kuat. Kamu layak menyandang predikat Manifest Wizard!';
    
    // Unlock Expert
    showBadgeUnlockNotification('expert');
  } else if (finalScorePercent >= 50) {
    icon.textContent = '🌱';
    title.textContent = 'Bagus!';
    message.textContent = 'Kamu lulus! Pelajari lebih lanjut tentang Caching Strategy dan daur hidup Service Worker untuk skor sempurna.';
    
    // Unlock Novice
    showBadgeUnlockNotification('novice');
  } else {
    icon.textContent = '📚';
    title.textContent = 'Coba Lagi!';
    message.textContent = 'Wah, pelajari lagi materi PWA dan daur hidup Service Worker di tab dasar dan sandbox, lalu coba kuis kembali.';
    
    // Unlock novice even on lower score since they tried
    showBadgeUnlockNotification('novice');
  }
}

function showBadgeUnlockNotification(badgeId) {
  const previousHighscore = parseInt(localStorage.getItem('pwa_academy_highscore') || 0);
  
  // Only notify if they hadn't unlocked this tier before
  let shouldNotify = false;
  if (badgeId === 'novice' && previousHighscore === 0) shouldNotify = true;
  if (badgeId === 'expert' && previousHighscore < 80) shouldNotify = true;
  if (badgeId === 'guru' && previousHighscore < 100) shouldNotify = true;

  if (shouldNotify) {
    const alert = document.getElementById('badge-unlocked-alert');
    const icon = document.getElementById('unlocked-badge-icon');
    const name = document.getElementById('unlocked-badge-name');
    
    icon.textContent = BADGES[badgeId].icon;
    name.textContent = BADGES[badgeId].name;
    alert.style.display = 'flex';
  }
}

function resetQuizProgress() {
  if (confirm('Apakah Anda yakin ingin menghapus semua lencana dan skor tertinggi?')) {
    localStorage.removeItem('pwa_academy_highscore');
    localStorage.removeItem('pwa_academy_progress');
    
    progress = {
      viewedIntro: false,
      viewedSwDetail: false,
      viewedManifestDetail: false,
      viewedHttpsDetail: false,
      swSandboxDone: false,
      manifestCopied: false,
      quizHighscore: 0,
      auditCompleted: false
    };
    
    initQuiz();
    updateProgress();
    
    // Go back to start screen
    document.getElementById('quiz-result-screen').style.display = 'none';
    document.getElementById('quiz-start-screen').style.display = 'block';
  }
}

// 10. LIGHTHOUSE AUDIT SIMULATOR
let auditChecks = {
  'audit-https': false,
  'audit-sw': false,
  'audit-manifest': false,
  'audit-installable': false
};

function initAudit() {
  const btnRun = document.getElementById('btn-run-audit');
  const btnRe = document.getElementById('btn-re-audit');
  
  if (btnRun) {
    btnRun.addEventListener('click', runAuditSimulation);
  }
  
  if (btnRe) {
    btnRe.addEventListener('click', runAuditSimulation);
  }

  // Pre-fill browser properties
  auditChecks['audit-https'] = (
    window.location.protocol === 'https:' || 
    window.location.hostname === 'localhost' || 
    window.location.hostname === '127.0.0.1'
  );
  
  auditChecks['audit-manifest'] = !!document.querySelector('link[rel="manifest"]');
  
  // Real Service worker check
  auditChecks['audit-sw'] = !!navigator.serviceWorker.controller;
  
  // Install prompt check (if deferred prompt is available, then it is installable)
  auditChecks['audit-installable'] = !!deferredPrompt;
}

function updateAuditChecklist(key, val) {
  auditChecks[key] = val;
}

function runAuditSimulation() {
  document.getElementById('audit-initial').style.display = 'none';
  document.getElementById('audit-results').style.display = 'none';
  document.getElementById('audit-running').style.display = 'block';

  // Check state again
  initAudit();

  setTimeout(() => {
    document.getElementById('audit-running').style.display = 'none';
    document.getElementById('audit-results').style.display = 'block';

    // Calculate score
    let points = 0;
    const checks = Object.keys(auditChecks);
    
    checks.forEach(key => {
      const isPassed = auditChecks[key];
      const itemEl = document.getElementById(key);
      const icon = itemEl.querySelector('.audit-status-icon');
      
      if (isPassed) {
        points += 25;
        icon.textContent = '✅';
        icon.style.color = 'var(--success)';
      } else {
        icon.textContent = '❌';
        icon.style.color = 'var(--danger)';
      }
    });

    // Update Circle UI score
    const path = document.getElementById('audit-score-path');
    const text = document.getElementById('audit-score-text');
    
    // Draw animation
    path.style.strokeDasharray = `${points}, 100`;
    text.textContent = points;

    // Verdict desc
    const titleEl = document.getElementById('verdict-title');
    const descEl = document.getElementById('verdict-desc');
    
    if (points === 100) {
      titleEl.textContent = 'PWA Sempurna!';
      titleEl.style.color = 'var(--primary)';
      descEl.textContent = 'Selamat! Aplikasi web ini terdaftar, aman (HTTPS), memiliki manifest valid, dan siap diinstal langsung oleh pengguna!';
    } else if (points >= 75) {
      titleEl.textContent = 'Sangat Bagus!';
      titleEl.style.color = 'var(--info)';
      descEl.textContent = 'Hampir sempurna. Jalankan web di server HTTPS asli atau tunggu prompt instalasi muncul dari browser.';
    } else if (points >= 50) {
      titleEl.textContent = 'Cukup Layak';
      titleEl.style.color = 'var(--warning)';
      descEl.textContent = 'Beberapa komponen PWA belum aktif sepenuhnya. Pastikan Anda mendaftarkan Service Worker dan memuat web dari localhost / HTTPS.';
    } else {
      titleEl.textContent = 'Belum Siap PWA';
      titleEl.style.color = 'var(--danger)';
      descEl.textContent = 'Aset PWA belum lengkap. Silakan ikuti panduan dasar dan lakukan sandbox registrasi Service Worker.';
    }

    // Track progress
    progress.auditCompleted = true;
    updateProgress();

  }, 2500);
}
