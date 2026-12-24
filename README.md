# Smart Launcher PWA v1.3

Launcher aplikasi peribadi dengan reka bentuk mobile-first dan ikon 3D berinspirasikan macOS. Tiada framework, build step, API key atau backend diperlukan.

## Kandungan ZIP

- index.html: paparan utama dan CSS responsif
- defaults.js: lima aplikasi sekolah siap tetapan URL dan migrasi ikon contoh lama
- app.js: pengurusan aplikasi, URL, ikon, kegemaran, carian dan tema
- icons.js: set ikon vektor 3D
- dock-touch.js: animasi Dock pada sentuhan telefon dan perlindungan daripada klik selepas leretan
- install.js: logik butang Install dan pendaftaran service worker
- manifest.webmanifest: metadata pemasangan
- sw.js: cache aplikasi untuk akses luar talian
- icons/: ikon PNG 192px, 512px, maskable dan Apple Touch
- vercel.json: konfigurasi hosting statik

## Deploy ke Vercel

1. Ekstrak ZIP.
2. Buat repositori GitHub baharu (contoh SmartLauncher). Muat naik **kandungan folder ini** ke root repositori; pastikan index.html, sw.js dan manifest.webmanifest berada di root.
3. Dalam Vercel, import repositori melalui New Project.
4. Framework Preset: Other. Root Directory: root repositori. Build Command: kosong (tiada build). Output Directory: kosong/default.
5. Deploy. Buka URL HTTPS Vercel pada telefon.

Boleh juga deploy ke GitHub Pages atau mana-mana hosting statik HTTPS yang menyokong service worker. Semua URL aset menggunakan laluan relatif supaya menyokong subfolder.

## Pemasangan

- Android Chrome / Edge dan desktop Chrome / Edge: butang **Install App** akan muncul pada laman HTTPS jika belum dikesan dipasang. Jika pelayar mengesahkan PWA layak dipasang, butang membuka dialog asli; sebelum itu, ia akan memaparkan panduan pemasangan melalui menu pelayar. Selepas pemasangan diterima atau event appinstalled berlaku, butang disembunyikan. Status pemasangan yang diketahui disimpan setempat; jika aplikasi dinyahpasang dan pelayar mengeluarkan event pemasangan baharu, butang akan muncul semula. Apabila aplikasi dibuka dari ikon Home Screen / Start Menu dalam mod standalone, butang juga sentiasa tersembunyi.
- iPhone/iPad: butang Install menunjukkan panduan Share → Add to Home Screen. Buka ikon daripada Home Screen; butang tidak dipaparkan dalam mod standalone. Safari tidak memberikan cara yang boleh dipercayai untuk mengenal pasti pemasangan sedia ada dari tab pelayar biasa, jadi panduan masih boleh muncul apabila melawat semula melalui tab biasa.
- Jika Chrome / Edge tidak memaparkan butang atau dialog asli, pastikan laman dilawati melalui HTTPS, bukan file://, manifest dan service worker berjaya dimuatkan, dan aplikasi belum dipasang. Menu pelayar juga mungkin menyediakan pilihan pemasangan.
- Untuk ujian tempatan, jalankan python -m http.server 8000 dalam folder projek dan buka http://localhost:8000 (pelayar menganggap localhost selamat). Ujian dari telefon melalui LAN HTTP biasa tidak memenuhi syarat secure context.

## Guna aplikasi

- Klik ikon contoh, pilih Tetapkan URL dan masukkan URL PWA sebenar.
- Tekan + Aplikasi untuk tambah aplikasi, kategori, warna, dan ikon.
- Pilihan ikon sendiri menerima PNG, JPG atau WebP. Imej dikecilkan kepada 192 × 192 untuk mengurangkan storan.
- Pada desktop, ikon Dock membesar apabila kursor melintas. Pada telefon, tekan ikon: ikon timbul (1.15×) dan ikon bersebelahan membesar sedikit (1.06×). Tap biasa membuka aplikasi apabila jari dilepaskan; leret mendatar pada Dock untuk menyemak ikon lain tanpa membuka aplikasi. Jika tetapan peranti meminta pengurangan gerakan, animasi dimatikan.
- Tandakan kegemaran untuk memasukkannya ke Dock. Mod Urus membolehkan edit/padam.
- Semua tetapan disimpan dalam localStorage pelayar/peranti. Tiada penyegerakan awan atau akaun diperlukan. Jangan padam data laman jika mahu mengekalkan pautan dan ikon. URL aplikasi luar masih perlu capaian internet atau sokongan offline oleh aplikasi itu sendiri.
- Untuk keluaran baharu, naikkan VERSION dalam sw.js supaya cache lama dikemas kini.

Rujukan pemasangan: https://developer.mozilla.org/en-US/docs/Web/API/Window/beforeinstallprompt_event dan https://web.dev/learn/pwa/installation-prompt

## Kemas kini daripada v1.0

Gantikan fail laman dengan kandungan ZIP versi ini pada repositori/hosting yang sama. Deploy semula. Manifest ID dan localStorage tidak berubah, jadi pautan, ikon dan tema sedia ada kekal pada domain/pelayar yang sama. Service worker menggunakan cache v1.1.0; tutup dan buka semula aplikasi jika masih menunjukkan versi lama.

## Aplikasi lalai versi 1.2

- MyTugas: https://mytugas-sigma.vercel.app/index.html
- Mydisiplin: https://my-disiplin.vercel.app/login.html
- Aduan Buli: https://aduan-disiplin-buli.vercel.app/
- Hadir Lewat: https://lewathadir.vercel.app/
- Rekod HP: https://rekod-rampasan-telefon.vercel.app/

Semua dipinkan dalam Dock. Ikon demo tanpa URL diganti pada kemas kini pertama. Pautan sebenar atau ikon tersuai yang telah ditambah dikekalkan.

## Ikon asal versi 1.3

Kelima-lima ikon asal 192 × 192 dari manifest PWA masing-masing disalin tanpa pengubahsuaian ke folder icons/apps. Ia digunakan secara lalai bagi URL aplikasi yang sepadan, termasuk ketika offline. Dalam Urus aplikasi, pilih Gaya ikon untuk bertukar antara ikon asal, ikon 3D atau ikon upload. Pautan dan kegemaran yang telah disimpan tidak diubah.
