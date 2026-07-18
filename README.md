# PWA Academy - Belajar Serba-serbi PWA ⚡

Aplikasi web interaktif untuk mempelajari konsep, daur hidup (lifecycle), manifest, dan strategi caching pada **Progressive Web App (PWA)** secara praktis dan menyenangkan.

Aplikasi ini sendiri dirancang dan dibangun sepenuhnya sebagai **PWA yang valid**, lengkap dengan *Service Worker*, *Web App Manifest*, dan kemampuan berjalan secara *offline*.

## Fitur Utama

1. **Dasar PWA (Introduction)**: Edukasi mendalam seputar 3 pilar PWA (*Capable, Reliable, Installable*), komponen wajib, dan visualisasi interaktif dari 3 strategi caching utama (*Cache First, Network First, Stale-While-Revalidate*).
2. **Service Worker Lifecycle Sandbox**: Simulator interaktif untuk memahami fase daur hidup Service Worker (*Registration -> Installing -> Waiting -> Activating & Activated*) disertai terminal log simulator.
3. **Web App Manifest Simulator**: Alat bantu untuk menguji kustomisasi file `manifest.json` (nama aplikasi, warna tema, display mode) dengan pratinjau (preview) tampilan di layar utama handphone, splash screen, dan bilah alamat browser secara real-time.
4. **Kuis Interaktif**: Evaluasi pemahaman PWA dengan timer 30 detik per soal. Pencapaian kuis akan membuka berbagai lencana kehormatan (*PWA Novice, Manifest Wizard, PWA Guru*) yang disimpan di `localStorage`.
5. **Lighthouse Audit Simulator**: Uji kelayakan aplikasi web ini secara langsung terhadap kriteria kelayakan PWA (HTTPS, SW Controller, Manifest validity, Installability) dengan dashboard ala Google Lighthouse.

## Teknologi yang Digunakan

- **HTML5**: Struktur semantik halaman web.
- **CSS3 (Vanilla)**: Desain responsif, modern, bertema biru terang dengan efek glassmorphism, smartphone mockup, dan layout adaptif untuk desktop (sidebar) dan mobile (bottom navigation).
- **JavaScript (ES6+)**: Logika interaktif, manipulasi DOM, state management, dan integrasi API browser.
- **Web Storage (localStorage)**: Penyimpanan persisten untuk skor tertinggi kuis, progres belajar, dan lencana yang didapatkan.
- **Service Worker API**: Caching aset statis (Stale-While-Revalidate) untuk mendukung offline mode asli.
- **Web App Manifest**: Konfigurasi PWA agar dapat diinstal di desktop/smartphone.

## Cara Menjalankan Secara Lokal

1. Clone repositori ini:
   ```bash
   git clone https://github.com/atzartech-prog/aboutpwa.git
   cd aboutpwa
   ```
2. Jalankan server lokal (misalnya menggunakan Python atau Node.js):
   - Menggunakan Python 3:
     ```bash
     python -m http.server 8080
     ```
   - Menggunakan Node.js (misalnya dengan server statis sederhana):
     ```bash
     npx live-server
     ```
3. Buka browser dan akses alamat `http://localhost:8080` atau `http://127.0.0.1:8080`.
4. Untuk menginstal aplikasi, klik tombol **"Instal Aplikasi"** di pojok kanan atas browser (didukung oleh browser berbasis Chromium seperti Google Chrome, Microsoft Edge, Opera, dll.).

---

Dibuat untuk tujuan edukasi pengembangan aplikasi web modern. Selamat belajar! 🚀
