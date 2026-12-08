# Portofolio Digital — Galang Garneta

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Bootstrap 5](https://img.shields.io/badge/Bootstrap%205-7952B3?style=for-the-badge&logo=bootstrap&logoColor=white)
![Multilingual](https://img.shields.io/badge/Bahasa-ID%20--%20EN%20--%20JP-514135?style=for-the-badge)
## Deskripsi Project

Website portofolio digital interaktif milik **Galang Garneta** (Siswa Kelas 11 SMKN 1 Blitar) yang dirancang untuk menampilkan profil, rekam jejak keahlian, sertifikasi, serta karya di bidang **Networking** dan **Web Development**. 

Mengusung palet warna *aesthetic earthy* (*cream, sand, taupe, mocha,* hingga *espresso*), website ini dibangun dengan arsitektur *frontend* statis yang terstruktur dalam 3 file terpisah (`index.html`, `style.css`, dan `script.js`) sehingga ringan, responsif di berbagai ukuran layar, dan siap di-*deploy* langsung menggunakan **GitHub Pages**.

### Fitur Utama
* **Halaman Pembuka Interaktif ("Mulai" Gate):** *Splash screen* sebelum memasuki portofolio dengan tombol **Mulai** bergaya *playful* yang bergerak menghindar saat didekati kursor sebanyak 3 kali sebelum diam untuk diklik.
* **Auto-Play Vertical Expertise Reel:** Kartu sorotan bidang keahlian (*Networking, Web Development, Cisco, MikroTik, Hardware, Software*) pada bagian Hero yang berganti secara otomatis dilengkapi indikator *progress bar*.
* **TV-Style Running News Ticker:** Pita informasi berjalan kontinu dengan indikator *LIVE* yang otomatis berhenti sementara (*pause*) saat diarahkan kursor.
* **Dukungan 3 Bahasa (ID / EN / JP):** Sistem pergantian bahasa secara *real-time* tanpa *reload* halaman untuk **Bahasa Indonesia**, **English**, dan **日本語 (Jepang)**.
* **Galeri Projek & Filter Kategori:** Menampilkan 5 projek utama (*Kas Ku PRO - Pencatat Keuangan*, *Aplikasi Kasir Sederhana*, *Aplikasi Smart Laundry*, *Topologi VLAN*, dan *Perancangan & Manajemen Database*) lengkap dengan filter kategori, tautan *Live Demo*, *Repository* GitHub, serta fitur *Lightbox Modal* untuk memperbesar gambar.
* **Keahlian & Sertifikat:** Rangkuman kompetensi teknis (termasuk administrasi **MikroTik dengan Winbox**) serta galeri sertifikat (*Sertifikat Kompetensi* dan *Ketua Sahabat Puskata 23/24*) dengan pratinjau layar penuh.
* **Kontak Cepat:** Integrasi langsung ke Email (dilengkapi tombol salin otomatis & notifikasi *Toast*), Instagram, GitHub, dan Linktree.

---

## Teknologi yang Digunakan

* **Struktur & Styling:**
  * **HTML5** — Penyusunan struktur dokumen semantik dan aksesibilitas.
  * **CSS3** — Pengelolaan palet warna melalui *CSS Custom Properties* (`:root`), animasi `@keyframes` untuk *running text*, serta transisi interaktif.
  * **Bootstrap 5.3.3** — Sistem *grid* responsif, *Navbar* dengan *ScrollSpy*, *Dropdown* pemilih bahasa, *Card*, *Progress Bar*, *Ratio*, *Badge*, *Modal Lightbox*, dan *Toast Notification*.
* **Logika & Interaktivitas:**
  * **JavaScript (Vanilla ES6+)** — Pengaturan fisika gerak tombol pembuka, timer *auto-scroll reel*, penyaringan kategori projek, integrasi *Clipboard API*, serta mesin lokalisasi 3 bahasa (`i18n`).
* **Ikon & Tipografi:**
  * **Bootstrap Icons 1.11.3** — Ikon antarmuka untuk navigasi, keahlian jaringan, dan sosial media.
  * **Google Fonts** — Kombinasi *Cormorant Garamond* (judul editorial), *Plus Jakarta Sans* (teks Latin), dan *Noto Sans JP* (dukungan karakter Jepang).
* **Deployment:**
  * **GitHub & GitHub Pages** — Kontrol versi kode sumber dan *hosting* statis.

---

## Struktur Direktori

```text
portofolio-galang/
├── index.html       # Struktur utama halaman & komponen Bootstrap 5
├── style.css        # Tema warna earthy, layout kustom & animasi
├── script.js        # Logika interaktif, auto-reel & terjemahan ID/EN/JP
├── pp.jpeg          # Foto profil
├── kas.jpeg         # Thumbnail Kas Ku PRO
├── kasir.jpeg       # Thumbnail Aplikasi Kasir Sederhana
├── sl.jpeg          # Thumbnail Aplikasi Smart Laundry
├── topog.jpeg       # Diagram Topologi VLAN
├── database.jpeg    # Skema Database
├── sertif.jpeg      # Sertifikat Kompetensi
└── ketua.jpeg       # Sertifikat Ketua Sahabat Puskata 23/24
