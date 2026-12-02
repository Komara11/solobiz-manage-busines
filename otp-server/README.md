# SoloBiz OTP Server

Layanan backend ringan (Node.js ESM) untuk mengirim dan memverifikasi **kode OTP 6 digit lewat email** serta melakukan reset kata sandi Firebase Auth menggunakan **Firebase Admin SDK**.

Mendukung dua jalur pengirim email:
1. **Gmail SMTP (`nodemailer`)** — **Gratis tanpa beli domain**, bisa mengirim OTP ke alamat email siapa saja (~500 email/hari). Otomatis dipakai jika `SMTP_USER` dan `SMTP_PASS` diisi.
2. **Resend API** — Cadangan otomatis jika SMTP belum diisi.

---

## 1. Cara Membuat Gmail App Password (2 Menit)

1. Buka [myaccount.google.com/security](https://myaccount.google.com/security) dengan akun Gmail pengirim.
2. Pastikan **2-Step Verification (Verifikasi 2 Langkah)** sudah aktif.
3. Buka [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords), ketik nama `SoloBiz OTP`, lalu klik **Create**.
4. Salin **16 karakter sandi aplikasi**.

---

## 2. Deploy Gratis ke Vercel (Tanpa Kartu Kredit)

1. Pastikan di **Firebase Console** (`Build → Firestore Database`) database **Cloud Firestore** sudah dibuat (*Create database*) agar penyimpanan kode OTP pada Vercel Serverless berjalan stabil.
2. Buka [vercel.com](https://vercel.com) → login dengan GitHub (`Komara11`).
3. Klik **Add New → Project** → pilih repositori `Komara11/solobiz-manage-busines`.
4. Di bagian **Root Directory**, klik **Edit** → pilih **`otp-server`** *(Framework Preset biarkan **Other**)*.
5. Buka **Environment Variables** dan tambahkan:
   - `SMTP_HOST` = `smtp.gmail.com`
   - `SMTP_PORT` = `465`
   - `SMTP_USER` = alamat Gmail Anda
   - `SMTP_PASS` = App Password Gmail 16 karakter
   - `SMTP_FROM_EMAIL` = `SoloBiz <emailanda@gmail.com>`
   - `OTP_TTL_MINUTES` = `10`
   - `FIREBASE_SERVICE_ACCOUNT_JSON` = salin seluruh isi file `firebase-service-account.json` Anda
6. Klik **Deploy**. Setelah aktif, Anda akan mendapat URL HTTPS seperti `https://solobiz-otp-server.vercel.app`.
7. Ubah `EXPO_PUBLIC_OTP_API_URL` di `solobiz/.env` ke URL Vercel tersebut sebelum build APK.

---

## 3. Jalankan Secara Lokal (Development)

```bash
cd otp-server
npm install
npm start
```

Endpoint yang tersedia:
- `GET /health`
- `POST /send-otp`
- `POST /verify-otp`
- `POST /reset-password`
