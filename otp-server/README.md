# SoloBiz OTP Server

Layanan backend ringan (Node.js ESM) untuk mengirim dan memverifikasi **kode OTP 6 digit lewat email** serta melakukan reset kata sandi Firebase Auth menggunakan **Firebase Admin SDK**.

Mendukung dua jalur pengirim email:
1. **Gmail SMTP (`nodemailer`)** — **Gratis tanpa beli domain**, bisa mengirim OTP ke alamat email siapa saja (~500 email/hari). Otomatis dipakai jika `SMTP_USER` dan `SMTP_PASS` diisi.
2. **Resend API** — Cadangan otomatis jika SMTP belum diisi (mode gratis tanpa domain hanya bisa mengirim ke email pemilik akun Resend).

---

## 1. Cara Membuat Gmail App Password (2 Menit)

1. Buka [myaccount.google.com/security](https://myaccount.google.com/security) dengan akun Gmail pengirim.
2. Pastikan **2-Step Verification (Verifikasi 2 Langkah)** sudah aktif.
3. Cari menu **App passwords** (atau buka langsung [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)).
4. Ketik nama aplikasi misalnya `SoloBiz OTP`, lalu klik **Create**.
5. Salin **16 karakter sandi aplikasi** (mis. `abcd efgh ijkl mnop`).
6. Isi ke `.env` lokal (`otp-server/.env`) atau Environment Variables di Render:
   - `SMTP_USER=emailkamu@gmail.com`
   - `SMTP_PASS=abcdefghijklmnop` *(boleh pakai spasi atau tanpa spasi)*
   - `SMTP_FROM_EMAIL=SoloBiz <emailkamu@gmail.com>` *(opsional)*

---

## 2. Deploy Gratis ke Render (untuk APK Publik)

1. Upload / push repository ke GitHub (pastikan `.env` dan `firebase-service-account.json` **tidak** ikut ter-push — sudah otomatis diabaikan oleh `.gitignore`).
2. Buka [dashboard.render.com](https://dashboard.render.com) → **New +** → **Web Service**.
3. Hubungkan repository Anda, lalu atur:
   - **Root Directory**: `otp-server`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Instance Type**: **Free**
   *(Atau gunakan Blueprint `render.yaml` yang sudah tersedia di folder `otp-server/`.)*
4. Di tab **Environment**, tambahkan variabel:
   - `SMTP_HOST` = `smtp.gmail.com`
   - `SMTP_PORT` = `465`
   - `SMTP_USER` = alamat Gmail Anda
   - `SMTP_PASS` = App Password Gmail 16 karakter
   - `SMTP_FROM_EMAIL` = `SoloBiz <emailkamu@gmail.com>`
   - `OTP_TTL_MINUTES` = `10`
   - `FIREBASE_SERVICE_ACCOUNT_JSON` = salin seluruh isi file `firebase-service-account.json` Anda dalam satu teks
5. Klik **Deploy Web Service**. Setelah aktif, Anda akan mendapat URL HTTPS, misalnya `https://solobiz-otp-server.onrender.com`.
6. Buka `solobiz/.env` dan ubah:
   ```env
   EXPO_PUBLIC_OTP_API_URL=https://solobiz-otp-server.onrender.com
   ```
   sebelum menjalankan build APK (`eas build`).

> **Catatan Render Free Tier:** Service gratis Render otomatis tidur (*sleep*) setelah 15 menit tanpa trafik. Permintaan pertama setelah *sleep* memerlukan waktu sekitar 30–50 detik untuk aktif kembali, lalu permintaan berikutnya langsung cepat.
