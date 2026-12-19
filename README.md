# 🚀 Muhammad Rakha Syamputra — Web Portfolio v2.0

<p align="center">
  <img src="./.github/readme-banner.png" alt="Muhammad Rakha Syamputra — Portofolio Banner (www.mrakha.my.id)" width="100%" />
</p>

Web Portofolio interaktif dan ekosistem digital pribadi milik **Muhammad Rakha Syamputra** (**IT Project Manager**, **Product Manager**, **Fullstack Developer**, **Software Developer**, dan **Co-Founder**).

Platform ini dirancang untuk menampilkan rekam jejak profesional, 24+ proyek lintas domain (Website, Mobile, Business, dan IoT), pengalaman kompetisi nasional, riwayat pendidikan, sertifikasi & HAKI, serta tautan resmi (**Bio Link Hub**) dalam pengalaman antarmuka yang responsif, modern, dan interaktif.

---

## 🌐 Ekosistem Halaman

| Halaman | Rute | Ringkasan |
|---|---|---|
| **Home Showcase** | `/` | Hero interaktif, ringkasan layanan/peran, *featured projects*, *social feed*, pencapaian unggulan, dan terminal *mini-game* |
| **About & Tech Stack** | `/about` | Profil singkat, statistik GitHub & kontribusi *real-time*, serta eksplorasi penuh *tech stack*, *tools*, dan *soft skills* |
| **Experience & Education** | `/experience` | Pengalaman profesional, organisasi, riwayat pendidikan, dan pencapaian kompetitif |
| **Projects Showcase** | `/projects` | Katalog interaktif seluruh proyek berdasarkan kategori (**Website**, **Mobile**, **Business**, **IOT**) |
| **Achievements & Certs** | `/achievements` | Daftar lengkap 31 penghargaan, pembicara seminar, HAKI, pelatihan resmi, dan sertifikasi profesional |
| **Contact & Guestbook** | `/contact` | Formulir kontak langsung dan buku tamu interaktif (*Guestbook*) dengan avatar Gen-Z |
| **Official Link Hub** | `/bio` (`bio.mrakha.my.id`) | Kartu ID profil interaktif, maskot **Coura**, pemutar musik mini, QR Code, dan seluruh tautan resmi dalam satu halaman |
| **Admin CMS Portal** | Protected Route | Dashboard analitik, manajemen seluruh konten secara dinamis, moderasi guestbook, log aktivitas, dan pengaturan *maintenance mode* |

---

## ✨ Fitur Utama

### 1. 🤖 Coura AI Assistant (Groq API)
* Asisten virtual interaktif bernama **Coura** yang membantu pengunjung mengenal profil, proyek, pengalaman kerja, kompetisi, sertifikasi, hingga informasi kontak Rakha.
* Ditenagai oleh model **`openai/gpt-oss-20b`** via **Groq API** dengan basis pengetahuan tersinkron (`chatbot-knowledge.ts`), adaptasi otomatis Bahasa Indonesia/Inggris, proteksi *anti-hallucination*, dan pertahanan terhadap *prompt injection*.

### 2. 🔗 Official Link Hub (`bio.mrakha.my.id`)
* Halaman khusus gaya **Digital ID Card** dengan tata letak responsif (*mobile-first*), mode terang & gelap, integrasi tautan cepat ke Portofolio Utama, LinkedIn, GitHub, Instagram, WhatsApp, dan Gmail.
* Dilengkapi interaksi maskot **Coura**, *floating audio player*, kartu sorotan (*featured highlights*), dan modal pratinjau QR Code.

### 3. 🎮 Terminal Cyber Decryptor (*RobCo Mini-Game*)
* Permainan terminal retro bergaya *RobCo Termlink* lengkap dengan efek suara sintetis dari **Web Audio API** (tanpa berkas audio eksternal).
* Pengunjung menebak kata sandi dengan petunjuk *Likeness Score* dan memanipulasi pasangan simbol (`[...]`, `<...>`, `{...}`) untuk membuka akses *clearance* pengunduhan CV/Resume.

### 4. 💬 Guestbook dengan Avatar Gen-Z & Notifikasi Email
* Pengunjung dapat meninggalkan pesan dan reaksi (*likes*) di buku tamu menggunakan pilihan avatar bergaya Gen-Z serta mendapatkan balasan langsung dari admin.
* Pengiriman formulir kontak dan guestbook terintegrasi dengan **EmailJS**.

### 5. 📊 Social Feed & GitHub Activity Sync
* Carousel terintegrasi untuk embed **LinkedIn** dan **Instagram** berbasis `embla-carousel-react`.
* Sinkronisasi aktivitas & kalender kontribusi GitHub (`react-github-calendar`) secara langsung pada halaman profil.

### 6. 🛡️ Admin CMS Mobile-Friendly & Telemetry
* **Dashboard & Analytics**: Visualisasi tren trafik pengunjung (`recharts`), pemantauan aktivitas *real-time*, dan ringkasan kelengkapan konten portofolio.
* **Dynamic Content Management**: Pengelolaan penuh Projects, Categories, Experience, Competitions, Education, Achievements, Social Feed, CV/Resume dual-bahasa (ID/EN), serta pengaturan **Maintenance Mode** global maupun khusus Bio Hub.
* **Mobile Touch Reorder**: Dukungan geser (*drag & drop* via Framer Motion) dan tombol cepat Naik/Turun untuk mengatur urutan konten langsung dari perangkat mobile.
* **Activity & Security Logs**: Pencatatan log navigasi dan perubahan sistem disertai filter kategori, waktu, level, serta ekspor CSV.

### 7. 🎨 Tema Adaptif, Skeleton Loading & Lokalisasi (i18n)
* Dukungan **Dark / Light Mode** (`next-themes`), lokalisasi **Bahasa Indonesia (ID)** dan **English (EN)** (`i18next`), animasi interaktif (**Framer Motion**), serta *skeleton view* khusus mobile dan desktop saat pemuatan data.
* Optimalisasi SEO melalui `react-helmet-async`, metadata terstruktur, `robots.txt`, dan `sitemap.xml`.

---

## 🛠️ Stack Teknologi

| Kategori | Teknologi |
|---|---|
| **Frontend Core** | React 18, TypeScript, Vite |
| **Styling & UI** | Tailwind CSS, Tailwind CSS Animate, Radix UI, Lucide React |
| **Animasi & Grafis** | Framer Motion, Three.js (`@react-three/fiber`, `@react-three/drei`), Cobe, Vanta |
| **Visualisasi & Carousel** | Recharts, Embla Carousel (`embla-carousel-react`), `qrcode.react` |
| **Routing & State** | React Router DOM v6, TanStack React Query v5, React Hook Form, Zod |
| **Backend & Storage** | Supabase (PostgreSQL Database, Authentication, & Storage) |
| **AI & Integrasi** | Groq Cloud API (`openai/gpt-oss-20b`), EmailJS, GitHub Calendar |
| **Lokalisasi & SEO** | `i18next`, `react-i18next`, `react-helmet-async` |
| **Hosting & Edge** | Cloudflare Workers / Pages |

---

## 👨‍💻 Pembuat & Tautan Resmi

**Muhammad Rakha Syamputra**  
🎓 S1 Sistem Informasi — Universitas Singaperbangsa Karawang (UNSIKA)  
📍 Bekasi, Indonesia  
🌐 Portofolio: [mrakha.my.id](https://mrakha.my.id)  
🔗 Official Link Hub: [bio.mrakha.my.id](https://bio.mrakha.my.id)  
📧 Email: [muhammadrakhasyamputra@gmail.com](mailto:muhammadrakhasyamputra@gmail.com)  
💼 LinkedIn: [linkedin.com/in/rakha05](https://www.linkedin.com/in/rakha05/)  
🐙 GitHub: [github.com/Couraa0](https://github.com/Couraa0)  
📸 Instagram: [@couraa0](https://www.instagram.com/couraa0)
