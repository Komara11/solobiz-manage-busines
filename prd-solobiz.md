Baik. Kita akan menjadikan aplikasi ini sebagai **Personal Business Manager berbasis mobile**, bukan sekadar aplikasi pencatat penjualan.

Karena kamu memilih React Native, saya akan mengarahkan pengembangan menggunakan **React Native + Expo + TypeScript**. Aplikasi akan dirancang sebagai alat operasional pribadi untuk mengelola bisnis jasa digital, mulai dari pencatatan proyek, klien, pembayaran, pengeluaran, hingga analisis keuntungan.

Saya juga akan membuat PRD ini dengan pendekatan *implementation-ready*, sehingga nantinya bisa langsung kamu berikan kepada Antigravity sebagai acuan pengembangan. Kita tidak hanya mendefinisikan fitur, tetapi juga arsitektur teknis, struktur database, aturan bisnis, navigasi, dan kriteria keberhasilan.

# PRODUCT REQUIREMENTS DOCUMENT (PRD)

## Personal Business Manager
**Nama Produk:** SoloBiz  
**Versi Dokumen:** 1.0  
**Platform:** Android & iOS  
**Jenis Produk:** Personal Business Management Application  
**Target Pengguna:** Freelancer, Solo Developer, Digital Service Provider  
**Status:** Initial Product Specification

---

# 1. Product Overview

## 1.1 Latar Belakang

Seiring berkembangnya aktivitas penjualan jasa digital, diperlukan sebuah sistem terpusat untuk mencatat dan mengelola seluruh aktivitas bisnis secara terstruktur.

Penjualan jasa seperti pembuatan landing page, website company profile, undangan digital, aplikasi, sistem informasi, hingga proyek tugas akhir sering kali dicatat secara terpisah melalui WhatsApp, spreadsheet, atau catatan pribadi.

Hal tersebut dapat menyebabkan beberapa masalah:
- Kesulitan mengetahui total penjualan yang sudah diperoleh.
- Tidak memiliki riwayat transaksi yang terorganisasi.
- Kesulitan melacak pembayaran DP dan pelunasan.
- Tidak mengetahui keuntungan bersih setiap proyek.
- Sulit mengetahui jasa yang paling banyak diminati.
- Risiko lupa menagih pembayaran klien.
- Tidak memiliki laporan perkembangan bisnis yang jelas.

## 1.2 Solusi Produk

SoloBiz merupakan aplikasi manajemen bisnis pribadi yang memungkinkan pengguna mengelola seluruh aktivitas penjualan jasa digital melalui satu aplikasi.

Aplikasi menyediakan sistem pencatatan terintegrasi untuk:
- Penjualan jasa dan proyek.
- Data klien.
- Pembayaran dan piutang.
- Pengeluaran dan biaya operasional.
- Monitoring pengerjaan proyek.
- Analisis pendapatan dan keuntungan.
- Laporan performa bisnis.

## 1.3 Product Vision

Menjadi pusat kendali bisnis pribadi yang membantu freelancer dan penyedia jasa digital memahami, mengelola, serta mengembangkan bisnisnya berdasarkan data yang akurat.

## 1.4 Product Goals

1. Mempermudah pencatatan seluruh penjualan jasa.
2. Menyediakan informasi keuangan secara transparan.
3. Memantau status dan progres setiap proyek.
4. Mengelola informasi klien dalam satu tempat.
5. Menyediakan analisis performa bisnis.
6. Mengurangi pencatatan manual yang tersebar.

---

# 2. Target Pengguna

## 2.1 Primary User

Freelancer atau individu yang menjalankan bisnis jasa secara mandiri.

Contoh aktivitas:
- Menjual jasa pembuatan website.
- Membuat undangan digital.
- Mengembangkan aplikasi mobile.
- Membuat sistem informasi.
- Mengerjakan proyek software.
- Menyediakan layanan maintenance.
- Menjual jasa desain digital.

## 2.2 User Characteristics

- Mengelola bisnis secara mandiri.
- Memiliki beberapa jenis layanan.
- Menangani beberapa klien sekaligus.
- Menerima pembayaran secara bertahap.
- Membutuhkan pencatatan transaksi yang sederhana.
- Membutuhkan laporan pendapatan dan keuntungan.

## 2.3 User Access

Untuk versi pertama (MVP), aplikasi hanya memiliki satu jenis pengguna:

**Owner / Administrator**

Tidak diperlukan sistem multi-user, employee management, atau role permission yang kompleks.

---

# 3. Product Scope

Pengembangan dibagi menjadi dua tahap agar aplikasi dapat segera digunakan tanpa harus membangun semua fitur sekaligus.

## 3.1 MVP (Minimum Viable Product)

Fitur wajib pada versi pertama:

| Modul | Fitur |
|---|---|
| Authentication | Login, logout, session management |
| Dashboard | Ringkasan bisnis dan keuangan |
| Penjualan | Tambah, edit, hapus, detail proyek |
| Klien | CRUD data klien |
| Katalog Jasa | CRUD kategori dan layanan |
| Pembayaran | DP, cicilan, pelunasan |
| Pengeluaran | Pencatatan biaya proyek dan operasional |
| Proyek | Status dan progres pengerjaan |
| Laporan | Pendapatan, keuntungan, dan piutang |
| Pengaturan | Profil dan konfigurasi aplikasi |

## 3.2 Future Development

Fitur yang tidak wajib tersedia pada MVP:

- Export laporan PDF dan Excel.
- Backup dan restore data.
- Notifikasi pengingat deadline.
- Notifikasi tagihan pembayaran.
- Lampiran file proyek.
- Invoice digital.
- Integrasi WhatsApp.
- Grafik analitik lanjutan.
- Multi-user dan manajemen tim.

Fitur tambahan tersebut harus tetap dipertimbangkan dalam desain arsitektur agar tidak memerlukan perubahan besar di kemudian hari.

---

# 4. Functional Requirements

## 4.1 Authentication Module

### Deskripsi

Mengelola autentikasi pengguna agar data bisnis hanya dapat diakses oleh pemilik akun.

### Fitur

**FR-AUTH-001 — Login**
- Pengguna dapat login menggunakan email dan password.
- Sistem melakukan validasi kredensial.
- Sistem menyimpan session secara aman.
- Pengguna diarahkan ke Dashboard setelah berhasil login.

**FR-AUTH-002 — Logout**
- Pengguna dapat keluar dari aplikasi.
- Session autentikasi dihapus secara aman.

**FR-AUTH-003 — Session Management**
- Session dipertahankan ketika aplikasi ditutup.
- Pengguna tidak perlu login berulang kali selama session masih valid.

**FR-AUTH-004 — Password Recovery**
- Pengguna dapat meminta reset password melalui email.

### Acceptance Criteria
- Pengguna yang belum login tidak dapat mengakses halaman internal.
- Pengguna yang sudah login langsung diarahkan ke Dashboard.
- Kesalahan autentikasi menampilkan pesan yang informatif.

---

## 4.2 Dashboard Module

### Deskripsi

Dashboard menjadi pusat informasi yang menampilkan kondisi bisnis secara keseluruhan.

### A. Financial Overview

Menampilkan empat indikator utama:

1. Total Omzet.
2. Total Uang Diterima.
3. Total Piutang.
4. Total Keuntungan Bersih.

Definisi indikator:

| Indikator | Perhitungan |
|---|---|
| Omzet | Total nilai penjualan yang disepakati |
| Uang Diterima | Total pembayaran yang berhasil diterima |
| Piutang | Nilai penjualan - pembayaran diterima |
| Keuntungan | Uang diterima - pengeluaran |

Catatan: Perhitungan keuntungan menggunakan basis kas untuk versi MVP. Dashboard juga perlu membedakan omzet berdasarkan nilai proyek dan pendapatan berdasarkan uang yang benar-benar diterima.

### B. Sales Overview

Menampilkan:
- Total proyek.
- Proyek belum dimulai.
- Proyek sedang dikerjakan.
- Proyek selesai.
- Proyek dibatalkan.

### C. Revenue Chart

Grafik pendapatan dengan pilihan periode:
- 7 hari terakhir.
- 30 hari terakhir.
- 3 bulan terakhir.
- 6 bulan terakhir.
- 12 bulan terakhir.
- Tahun berjalan.

Grafik menggunakan data pembayaran yang benar-benar diterima, bukan seluruh nilai kontrak proyek.

### D. Recent Transactions

Menampilkan daftar transaksi terbaru:

- Nama proyek.
- Nama klien.
- Nominal transaksi.
- Tanggal pembayaran.
- Status pembayaran.

### E. Quick Actions

Tombol pintasan:
- Tambah Penjualan.
- Tambah Klien.
- Tambah Pembayaran.
- Tambah Pengeluaran.

---

## 4.3 Sales & Project Management

### Deskripsi

Mengelola seluruh penjualan jasa yang berhasil diperoleh.

Satu penjualan direpresentasikan sebagai satu proyek atau pesanan jasa.

### A. Sales List

Halaman menampilkan seluruh proyek dalam bentuk daftar atau kartu.

Informasi:
- Nama proyek.
- Nama klien.
- Kategori jasa.
- Nilai proyek.
- Pembayaran diterima.
- Sisa tagihan.
- Status pengerjaan.

Fitur:
- Search proyek.
- Filter berdasarkan status.
- Filter berdasarkan kategori.
- Filter berdasarkan periode.
- Sorting berdasarkan tanggal dan nilai proyek.

### B. Create New Sale

Formulir penjualan baru.

Field:

| Field | Tipe | Required |
|---|---|---|
| Nama proyek | Text | Ya |
| Klien | Select / Create | Ya |
| Kategori jasa | Select | Ya |
| Layanan | Select / Custom | Tidak |
| Deskripsi | Textarea | Tidak |
| Harga proyek | Currency | Ya |
| Tanggal transaksi | Date | Ya |
| Deadline | Date | Tidak |
| Status proyek | Select | Ya |
| Catatan | Textarea | Tidak |

Ketika pengguna memilih klien yang belum terdaftar, tersedia pilihan untuk menambahkan klien baru tanpa meninggalkan formulir.

### C. Project Detail

Halaman detail menampilkan:

**Informasi Proyek**
- Nama proyek.
- Nama klien.
- Kategori jasa.
- Deskripsi.
- Harga kesepakatan.
- Tanggal dibuat.
- Deadline.
- Status proyek.

**Informasi Keuangan**
- Total nilai proyek.
- Total pembayaran.
- Sisa pembayaran.
- Total pengeluaran.
- Keuntungan proyek.

**Project Timeline**
- Proyek dibuat.
- Pembayaran pertama diterima.
- Status pengerjaan berubah.
- Pembayaran berikutnya.
- Proyek diselesaikan.

**Project Actions**
- Edit proyek.
- Ubah status.
- Tambah pembayaran.
- Tambah pengeluaran.
- Hapus proyek.

### D. Project Status

Gunakan status berikut:

| Status | Keterangan |
|---|---|
| Lead | Calon klien, belum ada kesepakatan |
| Confirmed | Proyek disepakati |
| Not Started | Belum mulai dikerjakan |
| In Progress | Sedang dikerjakan |
| Revision | Dalam tahap revisi |
| Completed | Sudah selesai |
| Cancelled | Proyek dibatalkan |

Status Lead bersifat opsional untuk pencatatan calon pelanggan. Proyek yang sudah terjual harus dibedakan dari calon proyek agar tidak masuk ke perhitungan omzet.

---

## 4.4 Client Management

### Deskripsi

Mengelola seluruh data klien yang pernah bekerja sama.

### A. Client List

Menampilkan:
- Nama klien.
- Nomor telepon.
- Email.
- Jumlah proyek.
- Total nilai transaksi.
- Tanggal transaksi terakhir.

### B. Create Client

Field:

| Field | Tipe | Required |
|---|---|---|
| Nama klien | Text | Ya |
| Nomor WhatsApp | Text | Tidak |
| Email | Email | Tidak |
| Nama perusahaan | Text | Tidak |
| Alamat | Textarea | Tidak |
| Catatan | Textarea | Tidak |

### C. Client Detail

Menampilkan:
- Informasi lengkap klien.
- Riwayat proyek.
- Total transaksi.
- Total pembayaran.
- Total piutang.
- Catatan tambahan.

Satu klien dapat memiliki banyak proyek.

---

## 4.5 Service Catalog Management

### Deskripsi

Mengelola katalog jasa yang ditawarkan.

### A. Service Categories

Contoh kategori:

- Website Development.
- Digital Invitation.
- Software Development.
- Academic Project.
- UI/UX Design.
- Maintenance.
- Other.

Kategori bisa ditambahkan, diubah, dan dihapus.

### B. Service Catalog

Setiap layanan memiliki informasi:

| Field | Tipe |
|---|---|
| Nama layanan | Text |
| Kategori | Select |
| Deskripsi | Textarea |
| Harga standar | Currency |
| Status | Active / Inactive |

Contoh:

| Layanan | Harga Standar |
|---|---:|
| Landing Page | Rp750.000 |
| Undangan Digital | Rp150.000 |
| Company Profile | Rp1.500.000 |
| Web Application | Rp2.000.000 |
| Maintenance Website | Rp300.000 |

Harga standar hanya menjadi referensi. Pengguna tetap dapat mengubah harga ketika mencatat transaksi.

**Business Rule:** Mengubah harga layanan di katalog tidak boleh mengubah nilai proyek yang sudah pernah dicatat.

---

## 4.6 Payment Management

### Deskripsi

Mencatat seluruh uang yang diterima dari klien.

Sistem harus mendukung pembayaran bertahap.

### A. Payment Recording

Field:

| Field | Tipe | Required |
|---|---|---|
| Proyek | Select | Ya |
| Nominal pembayaran | Currency | Ya |
| Tanggal pembayaran | Date | Ya |
| Metode pembayaran | Select | Ya |
| Jenis pembayaran | Select | Tidak |
| Catatan | Textarea | Tidak |

Jenis pembayaran:
- DP.
- Cicilan.
- Pelunasan.
- Pembayaran lainnya.

Metode pembayaran:
- Transfer Bank.
- QRIS.
- Tunai.
- E-Wallet.
- Other.

### B. Payment Status

Sistem menghitung status otomatis:

| Kondisi | Status |
|---|---|
| Belum ada pembayaran | Unpaid |
| Sudah ada pembayaran sebagian | Partial |
| Seluruh tagihan sudah dibayar | Paid |

### C. Payment History

Menampilkan seluruh transaksi pembayaran berdasarkan:
- Nama klien.
- Nama proyek.
- Nominal.
- Tanggal.
- Metode pembayaran.

### D. Payment Validation

Sistem harus:
- Menolak nominal pembayaran nol atau negatif.
- Menolak pembayaran yang melebihi sisa tagihan.
- Menghitung ulang saldo piutang setelah pembayaran ditambahkan.
- Memungkinkan pengeditan dan penghapusan pembayaran dengan perhitungan ulang.

Pembayaran tidak boleh dicatat sebagai pemasukan hanya karena pengguna membuat transaksi. Pembayaran harus memiliki status berhasil diterima.

---

## 4.7 Expense Management

### Deskripsi

Mencatat pengeluaran yang berkaitan dengan proyek maupun operasional bisnis.

### A. Expense Categories

Contoh:
- Domain.
- Hosting.
- Software Subscription.
- Asset Design.
- Transportasi.
- Internet.
- Operasional.
- Other.

### B. Create Expense

Field:

| Field | Tipe | Required |
|---|---|---|
| Nama pengeluaran | Text | Ya |
| Kategori | Select | Ya |
| Nominal | Currency | Ya |
| Tanggal | Date | Ya |
| Proyek terkait | Select | Tidak |
| Jenis pengeluaran | Select | Ya |
| Catatan | Textarea | Tidak |

Jenis pengeluaran:
- Project Expense.
- Operational Expense.

### C. Expense Management

Fitur:
- Tambah pengeluaran.
- Edit pengeluaran.
- Hapus pengeluaran.
- Filter berdasarkan kategori.
- Filter berdasarkan periode.
- Filter berdasarkan proyek.

Pengeluaran yang tidak terhubung dengan proyek tetap diperhitungkan dalam laporan keuntungan bisnis keseluruhan.

---

## 4.8 Financial Reports & Analytics

### Deskripsi

Menyediakan laporan untuk mengetahui perkembangan bisnis.

### A. Revenue Report

Menampilkan:
- Total pembayaran diterima.
- Pendapatan per bulan.
- Pendapatan per kategori jasa.
- Pendapatan per proyek.

### B. Profit Report

Menampilkan:
- Total pemasukan.
- Total pengeluaran.
- Keuntungan bersih.

Rumus:

`Keuntungan Bersih = Total Pembayaran Diterima - Total Pengeluaran`

### C. Sales Report

Menampilkan:
- Jumlah proyek terjual.
- Jumlah proyek selesai.
- Jumlah proyek aktif.
- Jumlah proyek dibatalkan.
- Nilai total penjualan.

### D. Receivables Report

Menampilkan:
- Total piutang.
- Daftar proyek belum lunas.
- Nama klien.
- Nilai tagihan.
- Jumlah pembayaran.
- Sisa tagihan.

### E. Service Performance

Menampilkan:
- Jasa paling banyak terjual.
- Jasa dengan omzet tertinggi.
- Jasa dengan keuntungan tertinggi.
- Jumlah transaksi setiap kategori.

### F. Filtering

Semua laporan mendukung filter:
- Hari ini.
- Minggu ini.
- Bulan ini.
- Bulan sebelumnya.
- Tahun ini.
- Custom date range.

---

## 4.9 Settings Module

Fitur:
- Informasi profil pengguna.
- Pengaturan mata uang.
- Pengaturan kategori jasa.
- Pengaturan kategori pengeluaran.
- Pengaturan metode pembayaran.
- Pengaturan preferensi aplikasi.
- Logout.

Default mata uang: IDR (Rupiah).

Zona waktu default: Asia/Jakarta.

---

# 5. Business Logic & Financial Rules

Bagian ini sangat penting karena aplikasi berhubungan langsung dengan pencatatan uang. Kesalahan logika dapat menyebabkan laporan keuangan tidak akurat.

## 5.1 Revenue Calculation

Pendapatan dihitung berdasarkan pembayaran yang berhasil diterima.

Contoh:

Nilai proyek: Rp2.000.000.

DP diterima: Rp1.000.000.

Pelunasan diterima: Rp1.000.000.

Total pendapatan diterima: Rp2.000.000.

## 5.2 Receivables Calculation

`Piutang = Nilai Proyek - Total Pembayaran`

Contoh:

Nilai proyek: Rp2.000.000.

Pembayaran: Rp1.000.000.

Piutang: Rp1.000.000.

## 5.3 Profit Calculation

Untuk setiap proyek:

`Keuntungan Proyek = Pembayaran Diterima - Pengeluaran Proyek`

Untuk keseluruhan bisnis:

`Keuntungan Bisnis = Total Pembayaran Diterima - Seluruh Pengeluaran`

## 5.4 Cancelled Projects

Proyek berstatus Cancelled tidak boleh otomatis dihitung sebagai penjualan aktif.

Jika sudah terdapat pembayaran sebelum pembatalan, pembayaran tersebut harus tetap tercatat sebagai riwayat keuangan.

Jika uang dikembalikan kepada klien, sistem harus menyediakan pencatatan refund sebagai transaksi keluar agar laporan tidak salah.

## 5.5 Historical Data Integrity

- Perubahan harga katalog tidak memengaruhi transaksi lama.
- Penghapusan klien tidak boleh menghapus histori keuangan.
- Penghapusan proyek tidak boleh menghilangkan transaksi tanpa konfirmasi.
- Perubahan pembayaran harus memperbarui seluruh laporan terkait.
- Semua nominal disimpan dalam tipe integer untuk menghindari masalah presisi floating point.
- Transaksi keuangan harus memiliki referensi dan tanggal yang jelas.

---

# 6. User Flow

## 6.1 First Time User

```text
Buka Aplikasi
      |
      v
   Login
      |
      v
  Dashboard
      |
      v
 Lengkapi Profil
      |
      v
 Tambahkan Kategori Jasa
      |
      v
 Tambahkan Katalog Jasa
      |
      v
 Aplikasi Siap Digunakan
```

## 6.2 Sales Recording Flow

```text
Dashboard
    |
    v
Tambah Penjualan
    |
    v
Pilih / Tambah Klien
    |
    v
Pilih Kategori Jasa
    |
    v
Isi Detail Proyek
    |
    v
Masukkan Harga
    |
    v
Simpan Penjualan
    |
    v
Detail Proyek
    |
    v
Tambah Pembayaran
```

## 6.3 Payment Flow

```text
Detail Proyek
      |
      v
Tambah Pembayaran
      |
      v
Masukkan Nominal
      |
      v
Pilih Metode Pembayaran
      |
      v
Simpan
      |
      v
Sistem Menghitung Ulang
      |
      v
Update Status Pembayaran
      |
      v
Update Dashboard
```

## 6.4 Expense Flow

```text
Menu Keuangan
      |
      v
Tambah Pengeluaran
      |
      v
Pilih Kategori
      |
      v
Masukkan Nominal
      |
      v
Pilih Proyek (Opsional)
      |
      v
Simpan
      |
      v
Update Laporan Keuangan
```

---

# 7. Application Navigation

Struktur navigasi menggunakan Bottom Tab Navigation.

```text
SOLOBIZ
│
├── Dashboard
│
├── Proyek
│   ├── Semua Proyek
│   ├── Tambah Proyek
│   └── Detail Proyek
│
├── Klien
│   ├── Daftar Klien
│   └── Detail Klien
│
├── Keuangan
│   ├── Ringkasan
│   ├── Pembayaran
│   ├── Pengeluaran
│   └── Piutang
│
└── Lainnya
    ├── Katalog Jasa
    ├── Laporan
    └── Pengaturan
```

Bottom navigation utama memiliki lima menu:
1. Dashboard.
2. Proyek.
3. Klien.
4. Keuangan.
5. Lainnya.

---

# 8. UI/UX Requirements

## 8.1 Design Direction

Aplikasi harus memiliki tampilan modern, minimalis, profesional, dan berorientasi pada informasi.

Karakter desain:
- Clean interface.
- Minimalist layout.
- Modern financial dashboard.
- Strong visual hierarchy.
- Consistent spacing.
- Subtle animations.
- Clear typography.
- Intuitive navigation.

Hindari:
- Tampilan terlalu ramai.
- Terlalu banyak gradient.
- Penggunaan warna berlebihan.
- Card yang tidak memiliki fungsi.
- Tampilan generik seperti template dashboard AI.

## 8.2 Color Direction

Rekomendasi palet warna:

| Elemen | Warna |
|---|---|
| Primary | Indigo / Blue |
| Background | Off-white |
| Surface | White |
| Text Primary | Slate 900 |
| Text Secondary | Slate 500 |
| Success | Emerald |
| Warning | Amber |
| Danger | Red |
| Border | Slate 200 |

Gunakan light theme sebagai tema utama.

## 8.3 Typography

Rekomendasi:
- Inter.
- Manrope.

Gunakan tipografi yang mudah dibaca, khususnya untuk angka dan informasi finansial.

## 8.4 Component Requirements

Komponen yang harus konsisten:
- Primary Button.
- Secondary Button.
- Input Field.
- Currency Input.
- Date Picker.
- Search Bar.
- Filter Chips.
- Status Badge.
- Summary Card.
- Transaction Item.
- Empty State.
- Confirmation Dialog.
- Bottom Sheet.
- Loading Skeleton.

## 8.5 UX Requirements

- Form input tidak boleh terlalu panjang dalam satu layar.
- Formulir dapat dibagi menjadi beberapa bagian jika diperlukan.
- Pengguna mendapatkan konfirmasi setelah berhasil menyimpan data.
- Setiap proses penghapusan membutuhkan konfirmasi.
- Terdapat loading state saat mengambil data.
- Terdapat empty state ketika belum ada data.
- Error harus menampilkan pesan yang dapat dipahami.
- Navigasi kembali tidak boleh menyebabkan data formulir hilang tanpa peringatan.

---

# 9. Technical Architecture

Ini adalah stack teknologi yang saya rekomendasikan untuk implementasi.

## 9.1 Frontend

| Teknologi | Fungsi |
|---|---|
| React Native | Framework mobile |
| Expo | Development platform |
| TypeScript | Type safety |
| Expo Router | File-based navigation |
| NativeWind | Styling |
| React Native Reusables | UI component foundation |
| TanStack Query | Server state management |
| Zustand | Global client state |
| React Hook Form | Form management |
| Zod | Schema validation |
| Recharts alternatif: Victory Native | Data visualization |
| Expo SecureStore | Secure session storage |
| Expo Notifications | Local notifications |

Dokumentasi resmi:
- [React Native](https://reactnative.dev/?utm_source=chatgpt.com)
- [Expo](https://docs.expo.dev/?utm_source=chatgpt.com)
- [Expo Router](https://docs.expo.dev/router/introduction/?utm_source=chatgpt.com)
- [NativeWind](https://www.nativewind.dev/?utm_source=chatgpt.com)
- [TanStack Query](https://tanstack.com/query/latest?utm_source=chatgpt.com)
- [Zustand](https://zustand.docs.pmnd.rs/?utm_source=chatgpt.com)

## 9.2 Backend

Saya merekomendasikan menggunakan Supabase.

Alasannya:
- Sudah menyediakan PostgreSQL.
- Authentication sudah tersedia.
- Mendukung Row Level Security.
- Tidak perlu membangun REST API dari nol.
- Tersedia free tier untuk tahap awal.
- Mudah diintegrasikan dengan React Native dan Expo.

Komponen backend:

| Teknologi | Fungsi |
|---|---|
| Supabase PostgreSQL | Database utama |
| Supabase Auth | Authentication |
| Supabase Storage | Penyimpanan file |
| Supabase RLS | Proteksi data |
| Supabase Edge Functions | Backend logic tambahan jika dibutuhkan |

Dokumentasi:
- [Supabase](https://supabase.com/docs?utm_source=chatgpt.com)
- [Supabase React Native Auth Guide](https://supabase.com/docs/guides/auth/quickstarts/react-native?utm_source=chatgpt.com)

**Catatan arsitektur:** Untuk MVP, kita tidak perlu membuat backend Express atau NestJS terpisah. React Native dapat berkomunikasi langsung dengan Supabase menggunakan Supabase Client, dengan RLS sebagai lapisan keamanan database.

---

# 10. Database Design

Database menggunakan PostgreSQL.

Seluruh tabel bisnis memiliki relasi dengan `user_id` agar kepemilikan data jelas dan mudah dikembangkan menjadi multi-user di masa depan.

## 10.1 Entity Relationship Overview

```text
auth.users
    |
    |---- profiles
    |
    |---- clients
    |       |
    |       └---- projects
    |                 |
    |                 |---- payments
    |                 |
    |                 |---- expenses
    |                 |
    |                 └---- project_timeline
    |
    |---- service_categories
    |          |
    |          └---- services
    |
    |---- expense_categories
    |
    └---- payment_methods
```

## 10.2 Table: profiles

| Column | Type |
|---|---|
| id | UUID (PK, auth.users.id) |
| full_name | VARCHAR |
| email | VARCHAR |
| phone | VARCHAR |
| avatar_url | TEXT |
| currency | VARCHAR |
| timezone | VARCHAR |
| created_at | TIMESTAMPTZ |
| updated_at | TIMESTAMPTZ |

## 10.3 Table: clients

| Column | Type |
|---|---|
| id | UUID (PK) |
| user_id | UUID (FK) |
| name | VARCHAR |
| phone | VARCHAR |
| email | VARCHAR |
| company_name | VARCHAR |
| address | TEXT |
| notes | TEXT |
| created_at | TIMESTAMPTZ |
| updated_at | TIMESTAMPTZ |

## 10.4 Table: service_categories

| Column | Type |
|---|---|
| id | UUID (PK) |
| user_id | UUID (FK) |
| name | VARCHAR |
| description | TEXT |
| created_at | TIMESTAMPTZ |

## 10.5 Table: services

| Column | Type |
|---|---|
| id | UUID (PK) |
| user_id | UUID (FK) |
| category_id | UUID (FK) |
| name | VARCHAR |
| description | TEXT |
| standard_price | BIGINT |
| is_active | BOOLEAN |
| created_at | TIMESTAMPTZ |
| updated_at | TIMESTAMPTZ |

## 10.6 Table: projects

| Column | Type |
|---|---|
| id | UUID (PK) |
| user_id | UUID (FK) |
| client_id | UUID (FK) |
| service_id | UUID (FK, nullable) |
| category_id | UUID (FK, nullable) |
| project_name | VARCHAR |
| description | TEXT |
| agreed_price | BIGINT |
| project_status | VARCHAR |
| transaction_date | DATE |
| deadline | DATE (nullable) |
| notes | TEXT |
| created_at | TIMESTAMPTZ |
| updated_at | TIMESTAMPTZ |

## 10.7 Table: payments

| Column | Type |
|---|---|
| id | UUID (PK) |
| user_id | UUID (FK) |
| project_id | UUID (FK) |
| amount | BIGINT |
| payment_date | DATE |
| payment_method_id | UUID (FK) |
| payment_type | VARCHAR |
| notes | TEXT |
| created_at | TIMESTAMPTZ |
| updated_at | TIMESTAMPTZ |

## 10.8 Table: expenses

| Column | Type |
|---|---|
| id | UUID (PK) |
| user_id | UUID (FK) |
| project_id | UUID (FK, nullable) |
| category_id | UUID (FK) |
| title | VARCHAR |
| amount | BIGINT |
| expense_date | DATE |
| expense_type | VARCHAR |
| notes | TEXT |
| created_at | TIMESTAMPTZ |
| updated_at | TIMESTAMPTZ |

## 10.9 Table: expense_categories

| Column | Type |
|---|---|
| id | UUID (PK) |
| user_id | UUID (FK) |
| name | VARCHAR |
| created_at | TIMESTAMPTZ |

## 10.10 Table: payment_methods

| Column | Type |
|---|---|
| id | UUID (PK) |
| user_id | UUID (FK) |
| name | VARCHAR |
| created_at | TIMESTAMPTZ |

## 10.11 Table: project_timeline

| Column | Type |
|---|---|
| id | UUID (PK) |
| user_id | UUID (FK) |
| project_id | UUID (FK) |
| event_type | VARCHAR |
| description | TEXT |
| event_date | TIMESTAMPTZ |
| created_at | TIMESTAMPTZ |

### Database Rules

1. Semua tabel bisnis wajib memiliki `user_id`.
2. Aktifkan RLS pada seluruh tabel bisnis.
3. Pengguna hanya boleh membaca dan mengubah data miliknya sendiri.
4. Foreign key harus memiliki aturan penghapusan yang aman.
5. Gunakan soft delete untuk data yang memiliki riwayat transaksi penting.
6. Nominal uang menggunakan BIGINT.
7. Gunakan TIMESTAMPTZ untuk timestamp.
8. Buat index pada kolom `user_id`, `project_id`, `client_id`, dan tanggal transaksi.

---

# 11. Security Requirements

Keamanan menjadi bagian penting karena aplikasi menyimpan data keuangan dan informasi klien.

Persyaratan:

- Authentication menggunakan Supabase Auth.
- Semua tabel bisnis menggunakan Row Level Security.
- Tidak ada Supabase Service Role Key di aplikasi mobile.
- Session disimpan menggunakan mekanisme penyimpanan aman.
- Validasi input dilakukan di frontend dan database.
- Semua koneksi menggunakan HTTPS.
- File pribadi menggunakan private storage bucket.
- Pengguna tidak dapat mengakses data pengguna lain.
- Operasi pembayaran dan pengeluaran harus divalidasi sebelum disimpan.

---

# 12. Non-Functional Requirements

| Kategori | Requirement |
|---|---|
| Performance | Halaman utama harus responsif |
| Usability | Navigasi mudah dipahami |
| Security | Data pengguna terisolasi |
| Reliability | Data keuangan tidak boleh terduplikasi |
| Compatibility | Android dan iOS |
| Maintainability | Struktur kode modular |
| Scalability | Database siap dikembangkan |
| Localization | Format mata uang Indonesia |
| Accessibility | Kontras dan ukuran teks mudah dibaca |

Target performa awal:
- Navigasi antarlayar terasa responsif.
- Operasi CRUD normal memiliki target respons di bawah 2 detik pada jaringan memadai.
- Dashboard tidak melakukan query terpisah berlebihan untuk setiap kartu statistik.

---

# 13. Project Folder Structure

Struktur proyek harus modular dan mudah dipelihara.

```text
solobiz/
│
├── app/
│   ├── (auth)/
│   │   ├── login.tsx
│   │   └── forgot-password.tsx
│   │
│   ├── (tabs)/
│   │   ├── index.tsx
│   │   ├── projects.tsx
│   │   ├── clients.tsx
│   │   ├── finance.tsx
│   │   └── more.tsx
│   │
│   ├── projects/
│   │   ├── create.tsx
│   │   └── [id].tsx
│   │
│   ├── clients/
│   │   ├── create.tsx
│   │   └── [id].tsx
│   │
│   ├── payments/
│   │   └── create.tsx
│   │
│   ├── expenses/
│   │   └── create.tsx
│   │
│   ├── reports/
│   │   └── index.tsx
│   │
│   ├── services/
│   │   └── index.tsx
│   │
│   └── _layout.tsx
│
├── src/
│   ├── components/
│   │   ├── ui/
│   │   ├── forms/
│   │   ├── charts/
│   │   └── common/
│   │
│   ├── features/
│   │   ├── auth/
│   │   ├── dashboard/
│   │   ├── projects/
│   │   ├── clients/
│   │   ├── payments/
│   │   ├── expenses/
│   │   ├── services/
│   │   └── reports/
│   │
│   ├── hooks/
│   ├── lib/
│   │   ├── supabase.ts
│   │   ├── query-client.ts
│   │   └── utils.ts
│   │
│   ├── stores/
│   ├── types/
│   ├── constants/
│   └── schemas/
│
├── assets/
├── supabase/
│   ├── migrations/
│   └── seed.sql
│
├── app.json
├── package.json
├── tsconfig.json
└── .env.example
```

---

# 14. Development Roadmap

Pengembangan dilakukan secara bertahap.

| Fase | Fokus | Output |
|---|---|---|
| Phase 1 | Project Setup | Expo, TypeScript, routing, design system |
| Phase 2 | Backend Setup | Supabase, database, RLS |
| Phase 3 | Authentication | Login, logout, session |
| Phase 4 | Master Data | Klien, kategori, katalog jasa |
| Phase 5 | Project Management | CRUD proyek dan timeline |
| Phase 6 | Financial Management | Pembayaran, piutang, pengeluaran |
| Phase 7 | Dashboard | Statistik dan grafik |
| Phase 8 | Reports | Laporan dan analitik |
| Phase 9 | Testing | Functional dan security testing |
| Phase 10 | Deployment | Build Android dan distribusi |

Prioritas pengerjaan adalah membuat pencatatan penjualan dan keuangan berjalan dengan benar sebelum mempercantik fitur analitik.

---

# 15. Testing & Quality Assurance

Setiap modul wajib melewati pengujian.

### Authentication
- Login dengan kredensial benar.
- Login dengan kredensial salah.
- Logout.
- Session persistence.

### Project
- Membuat proyek baru.
- Mengedit proyek.
- Mengubah status proyek.
- Menghapus proyek.
- Memastikan proyek tidak muncul sebagai omzet jika masih berstatus Lead.

### Payment
- Mencatat DP.
- Mencatat pelunasan.
- Memastikan piutang berkurang.
- Menolak pembayaran melebihi tagihan.
- Mengedit pembayaran.
- Menghapus pembayaran.

### Expense
- Mencatat pengeluaran proyek.
- Mencatat pengeluaran operasional.
- Memastikan keuntungan diperbarui.

### Dashboard
- Memastikan statistik sesuai database.
- Memastikan grafik mengikuti filter periode.
- Memastikan transaksi tidak dihitung dua kali.

### Security
- Menguji akses data menggunakan dua akun berbeda.
- Memastikan RLS mencegah akses silang.
- Memastikan kredensial sensitif tidak masuk ke source code.

---

# 16. MVP Success Metrics

Aplikasi dianggap berhasil pada tahap MVP apabila:

1. Pengguna dapat mencatat penjualan jasa tanpa kendala.
2. Pengguna dapat mengelola seluruh data klien.
3. Pembayaran bertahap dapat dicatat dengan benar.
4. Sistem dapat menghitung piutang secara otomatis.
5. Sistem dapat menghitung keuntungan berdasarkan transaksi.
6. Dashboard menampilkan data yang sesuai dengan database.
7. Laporan dapat difilter berdasarkan periode.
8. Seluruh data terlindungi menggunakan autentikasi dan RLS.
9. Aplikasi dapat berjalan pada perangkat Android.

---

# 17. Deployment & Environment Configuration

## 17.1 Development Environment

Pengembangan menggunakan:
- Node.js LTS.
- npm.
- Expo CLI.
- Android Studio.
- Android Emulator atau perangkat Android fisik.
- Visual Studio Code / Antigravity.

## 17.2 Environment Variables

File `.env`:

```env
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_ANON_KEY=
```

Jangan pernah menyimpan Service Role Key di aplikasi mobile.

## 17.3 Deployment

| Komponen | Platform |
|---|---|
| Mobile Development | Expo |
| Backend | Supabase |
| Database | Supabase PostgreSQL |
| File Storage | Supabase Storage |
| Android Build | EAS Build |
| Distribution | APK / Google Play Store |

Dokumentasi: [Expo EAS Build](https://docs.expo.dev/build/introduction/?utm_source=chatgpt.com)

---

# 18. Important Technical Improvements

Ada beberapa ketentuan tambahan yang harus diterapkan agar implementasi tidak menghasilkan masalah ketika data bisnis semakin banyak.

### 18.1 Financial Transaction Integrity

Operasi pembayaran dan pengeluaran harus menggunakan validasi yang konsisten.

Contohnya, ketika pengguna menghapus pembayaran, sistem harus menghitung ulang:
- Total pembayaran proyek.
- Sisa tagihan.
- Status pembayaran.
- Total pendapatan dashboard.
- Laporan keuntungan.

Jangan menyimpan total pembayaran sebagai angka yang diedit secara manual di tabel proyek. Nilai tersebut sebaiknya dihitung berdasarkan data transaksi.

### 18.2 Refund Management

Sediakan mekanisme pencatatan pengembalian uang.

Contoh:

Klien membayar Rp1.000.000, kemudian proyek dibatalkan dan Rp500.000 dikembalikan.

Sistem harus mencatat:
- Pembayaran masuk: Rp1.000.000.
- Refund: Rp500.000.
- Penerimaan bersih: Rp500.000.

Refund tidak boleh menghapus riwayat pembayaran sebelumnya.

### 18.3 Data Deletion

Untuk transaksi keuangan, hindari penghapusan permanen tanpa perlindungan.

Gunakan:
- Soft delete.
- Konfirmasi sebelum menghapus.
- Riwayat perubahan transaksi.
- Foreign key dengan aturan penghapusan yang aman.

### 18.4 Offline Consideration

Versi MVP menggunakan koneksi internet untuk sinkronisasi data dengan Supabase.

Namun, aplikasi sebaiknya tetap memiliki:
- Penyimpanan session lokal.
- Cache data yang pernah dibuka.
- Tampilan informasi ketika offline.
- Indikator status koneksi.

Sinkronisasi offline penuh belum menjadi prioritas MVP karena membutuhkan mekanisme konflik data tambahan.

---

# 19. Final Product Definition

**SoloBiz adalah aplikasi mobile manajemen bisnis pribadi yang dirancang untuk membantu freelancer dan penyedia jasa digital mengelola penjualan, proyek, klien, pembayaran, pengeluaran, serta performa keuangan dalam satu platform terintegrasi.**

Fokus utama produk:

1. Sales Tracking.
2. Project Management.
3. Client Management.
4. Payment Tracking.
5. Expense Tracking.
6. Financial Analytics.

**Prinsip utama pengembangan:**

- Mobile-first.
- Simple but powerful.
- Accurate financial calculation.
- Secure data management.
- Modular architecture.
- Easy to maintain.
- Scalable for future development.

---

# 20. Catatan Implementasi Tambahan

Ada beberapa keputusan teknis yang saya tetapkan sebagai acuan final agar developer tidak salah menginterpretasikan PRD.

| Aspek | Keputusan |
|---|---|
| Framework | React Native |
| Development Platform | Expo |
| Language | TypeScript |
| Navigation | Expo Router |
| Styling | NativeWind |
| Backend | Supabase |
| Database | PostgreSQL |
| Authentication | Supabase Auth |
| Server State | TanStack Query |
| Client State | Zustand |
| Form | React Hook Form |
| Validation | Zod |
| Charts | Victory Native |
| Currency | IDR |
| Timezone | Asia/Jakarta |
| Primary Theme | Light |
| Target Platform | Android & iOS |
| Initial User | Single Owner |

**Satu keputusan penting:** Saya menyarankan menggunakan Expo SDK versi stable terbaru yang kompatibel dengan seluruh dependensi ketika proyek mulai dibuat. Jangan memaksakan versi package tertentu sebelum memeriksa kompatibilitasnya.

---

## Rekomendasi saya sebelum mulai coding

Ada tiga hal yang menurut saya perlu diperhatikan.

**1. Jangan terlalu cepat membangun fitur laporan.**

Pastikan pencatatan transaksi, pembayaran, dan pengeluaran sudah benar. Laporan yang bagus tidak ada gunanya jika perhitungan dasarnya salah.

**2. Jangan membuat aplikasi terlalu kompleks.**

Kamu adalah pengguna utamanya. Proses mencatat satu penjualan idealnya bisa dilakukan dalam waktu kurang dari satu menit.

**3. Jadikan dashboard sebagai pusat kendali bisnis.**

Ketika membuka aplikasi, kamu harus langsung mengetahui berapa omzet, uang yang sudah diterima, piutang, keuntungan, dan proyek yang sedang berjalan.

**Dokumentasi teknologi utama:**
- [React Native Documentation](https://reactnative.dev/docs/getting-started?utm_source=chatgpt.com)
- [Expo Documentation](https://docs.expo.dev/?utm_source=chatgpt.com)
- [Supabase Documentation](https://supabase.com/docs?utm_source=chatgpt.com)