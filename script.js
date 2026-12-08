/* =========================================================
   0. REGISTRASI PLUGIN GSAP & SCROLLTRIGGER
   ========================================================= */
gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

/* =========================================================
   1. TOMBOL "MULAI" MAINAN (BERGERAK SAAT KURSOR MENDEKAT)
   ========================================================= */
const startScreen = document.getElementById('start-screen');
const btnMulai = document.getElementById('btnMulai');
const mulaiArena = document.getElementById('mulaiArena');
const splashPlayHint = document.getElementById('splashPlayHint');

let dodgeCount = 0;
const maxDodges = 3;
let lastDodgeTime = 0;

function getPlayHintText(step) {
  const hints = {
    id: [
      'Arahkan kursor dan klik tombol di bawah untuk masuk',
      'Eits, meleset! Coba tangkap tombolnya 😄',
      'Wush! Hampir kena, sedikit lagi!',
      'Oke deh, sekarang sudah diam. Silakan klik Mulai!'
    ],
    en: [
      'Move your cursor and click the button below to enter',
      'Whoops, missed! Try catching the button 😄',
      'Whoosh! Almost got it, one more try!',
      'Alright, it is steady now. Click Start to enter!'
    ],
    ja: [
      'カーソルを合わせて下のボタンをクリックしてください',
      'おっと、外れました！ボタンを捕まえてみてください 😄',
      'ヒューッ！もう少しです、あと一回！',
      'よし、止まりました。「始める」をクリックして入ってください！'
    ]
  };
  return hints[currentLang][step] || hints[currentLang][0];
}

startScreen.addEventListener('mousemove', (e) => {
  if (dodgeCount >= maxDodges) return;

  const now = Date.now();
  if (now - lastDodgeTime < 300) return;

  const btnRect = btnMulai.getBoundingClientRect();
  const btnCenterX = btnRect.left + btnRect.width / 2;
  const btnCenterY = btnRect.top + btnRect.height / 2;

  const distX = e.clientX - btnCenterX;
  const distY = e.clientY - btnCenterY;
  const distance = Math.hypot(distX, distY);

  if (distance < 105) {
    lastDodgeTime = now;
    dodgeCount++;

    if (dodgeCount < maxDodges) {
      const arenaRect = mulaiArena.getBoundingClientRect();
      const maxOffsetX = Math.max(60, (arenaRect.width - btnRect.width) / 2 - 12);
      const maxOffsetY = 26;

      const dirX = distX >= 0 ? -1 : 1;
      const randomX = dirX * (55 + Math.random() * (maxOffsetX - 55));
      const randomY = (Math.random() * 2 - 1) * maxOffsetY;
      const randomTilt = (Math.random() * 2 - 1) * 8;

      btnMulai.style.transform = `translate(${randomX.toFixed(0)}px, ${randomY.toFixed(0)}px) rotate(${randomTilt.toFixed(1)}deg)`;
    } else {
      btnMulai.style.transform = 'translate(0px, 0px) rotate(0deg)';
    }

    splashPlayHint.textContent = getPlayHintText(dodgeCount);
  }
});

function enterPortfolio() {
  startScreen.classList.add('hide-splash');
  document.body.classList.remove('lock-scroll');

  // Beri jeda singkat agar browser HP selesai menghitung tinggi layar sebelum ScrollTrigger aktif
  setTimeout(() => {
    initGsapScrollEffects();
  }, 150);
}

/* =========================================================
   2. GSAP POP-UP 10% (SEKALI SAJA) & ANIMASI KARTU (BERULANG)
   ========================================================= */
const scrollPopup = document.getElementById('scrollPopup');
const closeScrollPopupBtn = document.getElementById('closeScrollPopup');
let hasPopupShown = false;

function showScrollPopup() {
  if (hasPopupShown) return;
  hasPopupShown = true;

  gsap.to(scrollPopup, {
    autoAlpha: 1,
    y: 0,
    scale: 1,
    duration: 0.65,
    ease: 'back.out(1.7)',
    overwrite: true
  });
}

function dismissScrollPopup() {
  hasPopupShown = true;
  gsap.to(scrollPopup, {
    autoAlpha: 0,
    y: 30,
    scale: 0.92,
    duration: 0.35,
    ease: 'power2.in',
    overwrite: true
  });
}

closeScrollPopupBtn.addEventListener('click', dismissScrollPopup);

function initGsapScrollEffects() {
  ScrollTrigger.refresh();

  // Pop-up "Halo Pengunjung!" muncul SATU KALI saat progress scroll halaman mencapai 10%
  ScrollTrigger.create({
    trigger: document.body,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => {
      if (self.progress >= 0.1 && !hasPopupShown) {
        showScrollPopup();
      }
    }
  });

  // Animasi kartu konten tetap berulang setiap kali scroll naik & turun (Desktop & HP)
  gsap.utils.toArray('.about-card, .project-card, .skill-card, .cert-card').forEach((card) => {
    gsap.set(card, { y: 28, opacity: 0 });

    ScrollTrigger.create({
      trigger: card,
      start: 'top 92%',
      onEnter: () => {
        gsap.to(card, {
          y: 0,
          opacity: 1,
          duration: 0.6,
          ease: 'power2.out',
          overwrite: true,
          onComplete: () => gsap.set(card, { clearProps: 'transform' })
        });
      },
      onLeaveBack: () => {
        gsap.set(card, { y: 28, opacity: 0, overwrite: true });
      }
    });
  });
}

/* =========================================================
   3. AUTO-SCROLL REEL BIDANG KEAHLIAN (OTOMATIS TANPA SCROLL)
   ========================================================= */
const reelContainer = document.getElementById('expertiseReel');
const reelDots = document.querySelectorAll('.reel-dot');
const reelCounter = document.getElementById('reelCounter');
const reelProgressBar = document.getElementById('reelProgressBar');

const totalSlides = 6;
const autoSlideDuration = 3200;
let currentSlide = 0;
let autoReelTimer = null;

function restartProgressBar() {
  reelProgressBar.style.transition = 'none';
  reelProgressBar.style.width = '0%';
  void reelProgressBar.offsetWidth;
  reelProgressBar.style.transition = `width ${autoSlideDuration}ms linear`;
  reelProgressBar.style.width = '100%';
}

function updateReelIndicator(index) {
  currentSlide = ((index % totalSlides) + totalSlides) % totalSlides;
  reelDots.forEach((dot, idx) => {
    dot.classList.toggle('active', idx === currentSlide);
  });
  reelCounter.textContent = `0${currentSlide + 1} / 0${totalSlides}`;
}

function goToReel(index) {
  const targetIndex = ((index % totalSlides) + totalSlides) % totalSlides;
  const slideHeight = reelContainer.clientHeight;
  reelContainer.scrollTo({
    top: targetIndex * slideHeight,
    behavior: 'smooth'
  });
  updateReelIndicator(targetIndex);
  restartProgressBar();
}

function startAutoReel() {
  clearInterval(autoReelTimer);
  restartProgressBar();
  autoReelTimer = setInterval(() => {
    goToReel(currentSlide + 1);
  }, autoSlideDuration);
}

function manualGoToReel(index) {
  goToReel(index);
  startAutoReel();
}

function manualStepReel(direction) {
  goToReel(currentSlide + direction);
  startAutoReel();
}

window.addEventListener('resize', () => {
  const slideHeight = reelContainer.clientHeight;
  reelContainer.scrollTo({ top: currentSlide * slideHeight, behavior: 'auto' });
});

startAutoReel();

/* =========================================================
   4. FILTER PROJEK INTERAKTIF
   ========================================================= */
function filterProjects(category, btn) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  document.querySelectorAll('.project-item').forEach(item => {
    if (category === 'all' || item.dataset.category === category) {
      item.style.display = 'block';
    } else {
      item.style.display = 'none';
    }
  });

  ScrollTrigger.refresh();
}

/* =========================================================
   5. LIGHTBOX MODAL BOOTSTRAP 5
   ========================================================= */
function openLightbox(imgSrc, titleText) {
  const modalImg = document.getElementById('lightboxImg');
  const modalTitle = document.getElementById('lightboxTitle');
  modalImg.src = imgSrc;
  modalTitle.textContent = titleText;
  const modal = bootstrap.Modal.getOrCreateInstance(document.getElementById('imageLightboxModal'));
  modal.show();
}

/* =========================================================
   6. SALIN EMAIL DENGAN TOAST BOOTSTRAP 5
   ========================================================= */
function copyEmail() {
  navigator.clipboard.writeText('garnetagalang7@gmail.com').then(() => {
    const toastEl = document.getElementById('copyToast');
    const toast = bootstrap.Toast.getOrCreateInstance(toastEl);
    toast.show();
  });
}

/* =========================================================
   7. SISTEM 3 BAHASA (INDONESIA, ENGLISH, & 日本語)
   ========================================================= */
let currentLang = 'id';

const translations = {
  id: {
    splash_badge: 'Portofolio Digital',
    splash_welcome: 'Selamat Datang di Ruang Karya',
    splash_desc: 'Eksplorasi perjalanan saya di dunia Networking, Cisco, MikroTik, Web Development (Bootstrap), serta rekayasa Hardware & Software.',
    splash_btn: 'Mulai',
    nav_home: 'Beranda',
    nav_about: 'Tentang Saya',
    nav_projects: 'Projek',
    nav_skills: 'Keahlian',
    nav_certs: 'Sertifikat',
    nav_contact: 'Kontak',
    hero_greeting: 'Halo, Saya',
    hero_intro: 'Pelajar & pegiat teknologi informasi dengan minat kuat pada infrastruktur jaringan dan pengembangan web modern.',
    reel_hint: 'Sorotan Bidang Keahlian (Otomatis)',
    reel_1: 'Perancangan topologi jaringan lokal (LAN/WAN), manajemen alamat IP, subnetting, serta analisis konektivitas antar perangkat secara efisien.',
    reel_2: 'Membangun aplikasi web responsif menggunakan HTML, CSS, Bootstrap 5, dan JavaScript untuk kebutuhan kasir, akuntansi, dan layanan.',
    reel_3: 'Konfigurasi perangkat switch dan router Cisco, segmentasi jaringan menggunakan VLAN, Inter-VLAN Routing, serta simulasi arsitektur enterprise.',
    reel_4: 'Administrasi RouterOS melalui Winbox: pengaturan DHCP, Firewall NAT, manajemen bandwidth (Queue), serta sistem login Hotspot.',
    reel_5: 'Perakitan komputer, diagnosa kerusakan komponen, perawatan perangkat keras, serta instalasi infrastruktur kabel jaringan.',
    reel_6: 'Instalasi sistem operasi, pengelolaan basis data (database), serta pengembangan perangkat lunak berbasis web yang ramah pengguna.',
    btn_view_projects: 'Lihat Projek Saya',
    btn_contact_me: 'Hubungi Saya',
    ticker_label: 'INFO TERKINI',
    tick_1: 'Galang Garneta — Siswa Kelas 11 SMKN 1 Blitar dengan fokus pada Networking & Web Development',
    tick_2: 'Konfigurasi Cisco VLAN, MikroTik dengan Winbox, Database, Hardware & Pengembangan Web Bootstrap',
    tick_3: 'Kas Ku PRO, Aplikasi Kasir Sederhana v2, dan Smart Laundry kini tersedia di GitHub Pages',
    tick_4: 'Ketua Sahabat Puskata Periode 2023/2024 — Aktif berkontribusi dalam literasi & teknologi',
    about_sub: 'Tentang Saya',
    about_title: 'Mengenal Galang Garneta',
    about_p1: 'Halo! Saya <strong>Galang Garneta</strong>, seorang siswa <strong>kelas 11 SMKN 1 Blitar</strong> dan pemuda yang memiliki minat mendalam di bidang <strong>Teknologi Informasi (IT)</strong>.',
    about_p2: 'Saya senang mengeksplorasi bagaimana infrastruktur jaringan bekerja—mulai dari perancangan topologi VLAN di Cisco dan konfigurasi MikroTik dengan Winbox—hingga membangun aplikasi web responsif menggunakan Bootstrap untuk membantu pencatatan keuangan maupun operasional usaha.',
    proj_sub: 'Karya & Eksperimen',
    proj_title: 'Projek Saya',
    filter_all: 'Semua (5)',
    filter_web: 'Web Apps (3)',
    filter_net: 'Networking & Database (2)',
    proj_kas_title: 'Kas Ku PRO - Pencatat Keuangan',
    proj_kas_desc: 'Aplikasi web pengatur arus keuangan masuk dan keluar untuk memantau saldo, pemasukan, dan pengeluaran secara terstruktur.',
    proj_kasir_title: 'Aplikasi Kasir Sederhana',
    proj_kasir_desc: 'Sistem Point of Sale (POS) berbasis web untuk menghitung transaksi penjualan, keranjang belanja, dan total pembayaran dengan cepat.',
    proj_sl_title: 'Aplikasi Smart Laundry',
    proj_sl_desc: 'Platform pengelolaan layanan laundry berbasis web untuk pencatatan pesanan pelanggan, paket cucian, dan estimasi biaya otomatis.',
    proj_vlan_title: 'Topologi VLAN',
    proj_vlan_desc: 'Perancangan dan implementasi segmentasi jaringan Virtual LAN (VLAN), konfigurasi Trunking, serta Inter-VLAN Routing untuk keamanan dan efisiensi trafik jaringan.',
    proj_db_title: 'Perancangan & Manajemen Database',
    proj_db_desc: 'Pemodelan struktur tabel relasional (ERD), normalisasi data, serta pengelolaan query untuk mendukung integritas penyimpanan data aplikasi.',
    btn_demo: 'Demo Live',
    btn_preview_img: 'Lihat Diagram Topologi',
    btn_preview_db: 'Lihat Skema Database',
    skill_sub: 'Kompetensi Teknis',
    skill_title: 'Keahlian & Teknologi',
    sk_mikrotik_t: 'MikroTik dengan Winbox',
    sk_mikrotik_d: 'Konfigurasi dan manajemen RouterOS secara grafis maupun terminal menggunakan aplikasi Winbox.',
    sk_cisco_t: 'Cisco & Networking',
    sk_cisco_d: 'Perancangan arsitektur jaringan lokal, segmentasi VLAN, dan routing antar segmen jaringan.',
    sk_web_t: 'Web Development',
    sk_web_d: 'Pengembangan antarmuka web modern, responsif, dan interaktif berbasis Bootstrap 5 yang siap dipublikasikan.',
    sk_db_t: 'Database & Software Engineering',
    sk_db_d: 'Perancangan basis data relasional serta pembuatan aplikasi bisnis seperti sistem kasir, laundry, dan pencatatan keuangan.',
    sk_hw_t: 'Hardware & Infrastruktur Fisik',
    sk_hw_d: 'Perakitan komputer, troubleshooting perangkat keras, perawatan berkala, serta terminasi kabel jaringan.',
    cert_sub: 'Pencapaian & Dedikasi',
    cert_title: 'Sertifikat',
    cert_zoom: 'Klik untuk perbesar',
    cert_1_t: 'Sertifikat Kompetensi',
    cert_1_d: 'Dokumentasi pencapaian dan partisipasi aktif Galang Garneta dalam pengembangan kompetensi diri.',
    cert_2_t: 'Sertifikat Ketua Sahabat Puskata 23/24',
    cert_2_d: 'Sertifikat kepemimpinan sebagai Ketua Sahabat Puskata periode 2023/2024.',
    contact_sub: 'Mari Terhubung',
    contact_title: 'Kontak & Sosial Media',
    contact_desc: 'Tertarik berdiskusi seputar projek web development, jaringan Cisco/MikroTik, atau kolaborasi lainnya? Silakan hubungi saya melalui kanal berikut.',
    footer_copy: '© 2026 Galang Garneta • Siswa Kelas 11 SMKN 1 Blitar. Dibangun dengan Bootstrap 5 & GSAP.',
    popup_badge: 'Halo Pengunjung!',
    popup_title: 'Tertarik dengan Karya IT & Web Saya?',
    popup_desc: 'Langsung cek koleksi projek Cisco, MikroTik, dan Web Bootstrap saya atau terhubung sekarang!',
    popup_cta_proj: 'Lihat Projek',
    popup_cta_contact: 'Kontak',
    toast_copied: 'Alamat email berhasil disalin ke clipboard!'
  },
  en: {
    splash_badge: 'Digital Portfolio',
    splash_welcome: 'Welcome to My Workspace',
    splash_desc: 'Explore my journey across Networking, Cisco, MikroTik, Web Development (Bootstrap), as well as Hardware & Software engineering.',
    splash_btn: 'Start',
    nav_home: 'Home',
    nav_about: 'About Me',
    nav_projects: 'Projects',
    nav_skills: 'Skills',
    nav_certs: 'Certificates',
    nav_contact: 'Contact',
    hero_greeting: 'Hello, I am',
    hero_intro: 'A student & IT enthusiast with a strong passion for network infrastructure and modern web development.',
    reel_hint: 'Expertise Highlights (Auto-Play)',
    reel_1: 'Local area network (LAN/WAN) topology design, IP addressing, subnetting, and efficient multi-device connectivity analysis.',
    reel_2: 'Building responsive web applications using HTML, CSS, Bootstrap 5, and JavaScript for POS, accounting, and service management.',
    reel_3: 'Configuring Cisco switches and routers, network segmentation with VLANs, Inter-VLAN Routing, and enterprise architecture simulation.',
    reel_4: 'RouterOS administration via Winbox: DHCP configuration, Firewall NAT, bandwidth management (Queues), and Hotspot login systems.',
    reel_5: 'PC assembly, hardware diagnostics, preventive maintenance, and structured network cabling installation.',
    reel_6: 'Operating system installation, relational database management, and user-friendly web software development.',
    btn_view_projects: 'Explore My Projects',
    btn_contact_me: 'Contact Me',
    ticker_label: 'BREAKING INFO',
    tick_1: 'Galang Garneta — 11th Grade Student at SMKN 1 Blitar focusing on Networking & Web Development',
    tick_2: 'Cisco VLAN Configuration, MikroTik with Winbox, Database, Hardware & Bootstrap Web Development',
    tick_3: 'Kas Ku PRO, Simple Cashier App v2, and Smart Laundry are now live on GitHub Pages',
    tick_4: 'Chairman of Sahabat Puskata 2023/2024 — Actively contributing to literacy & technology',
    about_sub: 'About Me',
    about_title: 'Get to Know Galang Garneta',
    about_p1: 'Hello! I am <strong>Galang Garneta</strong>, an <strong>11th-grade student at SMKN 1 Blitar</strong> and a young tech enthusiast deeply passionate about <strong>Information Technology (IT)</strong>.',
    about_p2: 'I enjoy exploring how network infrastructure operates—from designing VLAN topologies in Cisco and configuring MikroTik via Winbox—to building responsive Bootstrap web applications for financial tracking and business operations.',
    proj_sub: 'Works & Experiments',
    proj_title: 'My Projects',
    filter_all: 'All (5)',
    filter_web: 'Web Apps (3)',
    filter_net: 'Networking & Database (2)',
    proj_kas_title: 'Kas Ku PRO - Financial Tracker',
    proj_kas_desc: 'A web-based cash flow management application designed to track income, expenses, and financial balances cleanly.',
    proj_kasir_title: 'Simple Cashier App (POS)',
    proj_kasir_desc: 'Web-based Point of Sale (POS) system to calculate retail transactions, shopping carts, and customer checkout swiftly.',
    proj_sl_title: 'Smart Laundry App',
    proj_sl_desc: 'Web management platform for laundry services featuring customer order tracking, service packages, and automated cost calculation.',
    proj_vlan_title: 'VLAN Topology',
    proj_vlan_desc: 'Design and implementation of Virtual LAN (VLAN) network segmentation, Trunking configuration, and Inter-VLAN Routing for traffic efficiency and security.',
    proj_db_title: 'Database Design & Management',
    proj_db_desc: 'Relational table modeling (ERD), data normalization, and query management to ensure application data integrity.',
    btn_demo: 'Live Demo',
    btn_preview_img: 'View Topology Diagram',
    btn_preview_db: 'View Database Schema',
    skill_sub: 'Technical Competencies',
    skill_title: 'Skills & Technologies',
    sk_mikrotik_t: 'MikroTik with Winbox',
    sk_mikrotik_d: 'Graphical and terminal RouterOS configuration and management using the Winbox utility.',
    sk_cisco_t: 'Cisco & Networking',
    sk_cisco_d: 'Local network architecture design, VLAN segmentation, and inter-segment routing.',
    sk_web_t: 'Web Development',
    sk_web_d: 'Developing modern, responsive, and interactive Bootstrap 5 web interfaces ready for production.',
    sk_db_t: 'Database & Software Engineering',
    sk_db_d: 'Relational database modeling and building business applications such as POS cashiers, laundry systems, and accounting tools.',
    sk_hw_t: 'Hardware & Physical Infrastructure',
    sk_hw_d: 'PC building, hardware troubleshooting, routine maintenance, and UTP network cable termination.',
    cert_sub: 'Achievements & Leadership',
    cert_title: 'Certificates',
    cert_zoom: 'Click to enlarge',
    cert_1_t: 'Certificate of Competency',
    cert_1_d: 'Documentation of Galang Garneta’s achievements and active participation in technical skill development.',
    cert_2_t: 'Chairman of Sahabat Puskata 23/24 Certificate',
    cert_2_d: 'Leadership certificate as Chairman of Sahabat Puskata for the 2023/2024 term.',
    contact_sub: 'Let’s Connect',
    contact_title: 'Contact & Social Media',
    contact_desc: 'Interested in discussing web development projects, Cisco/MikroTik networking, or collaborations? Reach out through any channel below.',
    footer_copy: '© 2026 Galang Garneta • 11th Grade Student at SMKN 1 Blitar. Built with Bootstrap 5 & GSAP.',
    popup_badge: 'Hello Visitor!',
    popup_title: 'Interested in My IT & Web Works?',
    popup_desc: 'Explore my Cisco, MikroTik, and Bootstrap web projects or get in touch right away!',
    popup_cta_proj: 'View Projects',
    popup_cta_contact: 'Contact',
    toast_copied: 'Email address copied to clipboard!'
  },
  ja: {
    splash_badge: 'デジタルポートフォリオ',
    splash_welcome: 'クリエイティブ空間へようこそ',
    splash_desc: 'ネットワーキング、Cisco、MikroTik、Web開発（Bootstrap）、そしてハードウェア＆ソフトウェア工学における私の歩みをご覧ください。',
    splash_btn: '始める',
    nav_home: 'ホーム',
    nav_about: '自己紹介',
    nav_projects: 'プロジェクト',
    nav_skills: 'スキル',
    nav_certs: '証明書',
    nav_contact: '連絡先',
    hero_greeting: 'こんにちは、',
    hero_intro: 'ネットワークインフラとモダンなWeb開発に強い情熱を持つ学生・ITエンジニア志望です。',
    reel_hint: '専門分野ハイライト（自動再生）',
    reel_1: 'ローカルネットワーク（LAN/WAN）のトポロジー設計、IPアドレス管理、サブネット化、およびデバイス間接続の効率的な分析。',
    reel_2: 'HTML、CSS、Bootstrap 5、JavaScriptを使用し、POSレジ、会計、サービス管理向けのレスポンシブで実用的なWebアプリを構築。',
    reel_3: 'Ciscoスイッチ・ルーターの設定、VLANによるネットワーク分割、Inter-VLANルーティング、およびエンタープライズ構成のシミュレーション。',
    reel_4: 'Winboxを用いたRouterOS管理：DHCP設定、ファイアウォールNAT、帯域幅制御（Queue）、およびホットスポット認証システム。',
    reel_5: 'PCの組み立て、ハードウェアの故障診断、定期メンテナンス、およびネットワークケーブル配線の構築。',
    reel_6: 'OSのインストール、リレーショナルデータベース管理、および使いやすいWebベースのソフトウェア開発。',
    btn_view_projects: 'プロジェクトを見る',
    btn_contact_me: 'お問い合わせ',
    ticker_label: '最新情報',
    tick_1: 'Galang Garneta — SMKN 1 Blitar 11年生（ネットワーキング＆Web開発専攻）',
    tick_2: 'Cisco VLAN設定、WinboxによるMikroTik管理、データベース、ハードウェア＆Bootstrap Web開発',
    tick_3: 'Kas Ku PRO、シンプルPOSレジ v2、Smart LaundryがGitHub Pagesにて公開中',
    tick_4: 'Sahabat Puskata 会長（2023/2024年度）— リテラシーと技術推進に貢献',
    about_sub: '自己紹介',
    about_title: 'Galang Garneta について',
    about_p1: 'こんにちは！<strong>SMKN 1 Blitar の11年生</strong>で、<strong>情報技術（IT）</strong>分野に深い情熱を持つ <strong>Galang Garneta</strong> です。',
    about_p2: 'CiscoでのVLANトポロジー設計やWinboxを使ったMikroTik設定といったネットワークインフラの仕組みから、財務記録や店舗運営を支えるBootstrap製のレスポンシブWebアプリケーション開発まで幅広く探求しています。',
    proj_sub: '制作実績・実験',
    proj_title: 'マイプロジェクト',
    filter_all: 'すべて (5)',
    filter_web: 'Webアプリ (3)',
    filter_net: 'ネットワーク＆DB (2)',
    proj_kas_title: 'Kas Ku PRO - 収支管理アプリ',
    proj_kas_desc: '収入・支出・残高を体系的に記録・管理するためのWebベースのキャッシュフロー管理アプリケーション。',
    proj_kasir_title: 'シンプルPOSレジアプリ',
    proj_kasir_desc: '販売取引、ショッピングカート、お会計金額をスピーディーに計算するWebベースのPOSシステム。',
    proj_sl_title: 'スマートランドリーアプリ',
    proj_sl_desc: '顧客の注文履歴、洗濯コース、料金の自動計算を一元管理するランドリー業務向けWebプラットフォーム。',
    proj_vlan_title: 'VLANトポロジー設計',
    proj_vlan_desc: '通信効率とセキュリティ向上のための仮想LAN（VLAN）分割、トランク設定、およびInter-VLANルーティングの設計・実装。',
    proj_db_title: 'データベース設計・管理',
    proj_db_desc: 'アプリケーションデータの整合性を保つためのリレーショナルテーブル設計（ERD）、正規化、およびクエリ管理。',
    btn_demo: 'ライブデモ',
    btn_preview_img: 'トポロジー図を見る',
    btn_preview_db: 'DBスキーマを見る',
    skill_sub: '技術スキル',
    skill_title: 'スキル＆テクノロジー',
    sk_mikrotik_t: 'WinboxによるMikroTik管理',
    sk_mikrotik_d: 'Winboxユーティリティを使用したRouterOSのGUIおよびターミナルでの設定・運用管理。',
    sk_cisco_t: 'Cisco＆ネットワーキング',
    sk_cisco_d: 'ローカルネットワーク設計、VLANセグメンテーション、およびセグメント間ルーティング。',
    sk_web_t: 'Web開発',
    sk_web_d: 'Bootstrap 5を活用したモダンでレスポンシブかつインタラクティブなWebインターフェースの設計・開発。',
    sk_db_t: 'データベース＆ソフトウェア工学',
    sk_db_d: 'リレーショナルDB設計およびPOSレジ、ランドリー管理、会計システムなどの業務アプリ開発。',
    sk_hw_t: 'ハードウェア＆物理インフラ',
    sk_hw_d: 'PC組み立て、ハードウェアのトラブルシューティング、定期保守、およびUTPケーブル配線施工。',
    cert_sub: '実績とリーダーシップ',
    cert_title: '証明書',
    cert_zoom: 'クリックして拡大',
    cert_1_t: '技能・コンピテンシー証明書',
    cert_1_d: '技術スキル向上におけるGalang Garnetaの実績と積極的な取り組みの証明。',
    cert_2_t: 'Sahabat Puskata 会長証明書 (23/24)',
    cert_2_d: '2023/2024年度 Sahabat Puskata 会長としてのリーダーシップ証明書。',
    contact_sub: 'つながりましょう',
    contact_title: '連絡先＆SNS',
    contact_desc: 'Web開発プロジェクト、Cisco/MikroTikネットワーク構築、またはコラボレーションのご相談は、以下の連絡先よりお気軽にご連絡ください。',
    footer_copy: '© 2026 Galang Garneta • SMKN 1 Blitar 11年生. Bootstrap 5 & GSAP で構築。',
    popup_badge: 'ようこそ！',
    popup_title: 'IT・Web制作にご興味がありますか？',
    popup_desc: 'Cisco、MikroTik、Bootstrap Webプロジェクトをぜひご覧ください！',
    popup_cta_proj: '実績を見る',
    popup_cta_contact: '連絡先',
    toast_copied: 'メールアドレスをクリップボードにコピーしました！'
  }
};

function setLanguage(lang) {
  if (!translations[lang]) return;
  currentLang = lang;
  document.documentElement.lang = lang;

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (translations[lang][key]) {
      el.innerHTML = translations[lang][key];
    }
  });

  splashPlayHint.textContent = getPlayHintText(dodgeCount);

  const badgeMap = { id: 'ID', en: 'EN', ja: 'JP' };
  document.querySelectorAll('.current-lang-code').forEach(el => {
    el.textContent = badgeMap[lang];
  });

  document.querySelectorAll('.dropdown-item[data-lang]').forEach(item => {
    item.classList.toggle('active', item.getAttribute('data-lang') === lang);
  });
}
