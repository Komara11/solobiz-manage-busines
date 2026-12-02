import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import nodemailer from 'nodemailer';

const SMTP_HOST = (process.env.SMTP_HOST || 'smtp.gmail.com').trim();
const SMTP_PORT = Number(process.env.SMTP_PORT || 465);
const SMTP_SECURE = process.env.SMTP_SECURE
  ? process.env.SMTP_SECURE.trim().toLowerCase() === 'true'
  : SMTP_PORT === 465;
const SMTP_USER = (process.env.SMTP_USER || '').trim();
const SMTP_PASS = (process.env.SMTP_PASS || '').replace(/\s+/g, '');
const SMTP_FROM_EMAIL = (
  process.env.SMTP_FROM_EMAIL || (SMTP_USER ? `SoloBiz <${SMTP_USER}>` : '')
).trim();
const isSmtpConfigured = Boolean(SMTP_HOST && SMTP_USER && SMTP_PASS);

const RESEND_API_KEY = (process.env.RESEND_API_KEY || '').trim();
const RESEND_FROM_EMAIL = (
  process.env.RESEND_FROM_EMAIL || 'SoloBiz <onboarding@resend.dev>'
).trim();

const OTP_TTL_MINUTES = Math.max(1, Number(process.env.OTP_TTL_MINUTES || 10));
const OTP_TTL_MS = OTP_TTL_MINUTES * 60 * 1000;
const RESEND_COOLDOWN_MS = 45 * 1000;
const MAX_ATTEMPTS = 5;
const RESET_TOKEN_TTL_MS = 15 * 60 * 1000;

const FIREBASE_SERVICE_ACCOUNT_PATH = (
  process.env.FIREBASE_SERVICE_ACCOUNT_PATH || ''
).trim();
const FIREBASE_SERVICE_ACCOUNT_JSON = (
  process.env.FIREBASE_SERVICE_ACCOUNT_JSON || ''
).trim();

const OTP_COLLECTION = '_otp_codes';
const RESET_TOKEN_COLLECTION = '_otp_reset_tokens';

// In-memory fallback stores for local development without Firestore enabled
const memoryOtpStore = new Map();
const memoryResetTokenStore = new Map();

let firebaseAdminApp = null;
let firebaseAdminAuth = null;
let firebaseAdminDb = null;
let initPromise = null;
let firestoreDisabledLocally = false;

function parseServiceAccountFromEnv(rawValue) {
  if (!rawValue) {
    return null;
  }

  try {
    return JSON.parse(rawValue);
  } catch {
    const decoded = Buffer.from(rawValue, 'base64').toString('utf8');
    return JSON.parse(decoded);
  }
}

async function initFirebaseAdminIfConfigured() {
  let serviceAccount = null;

  if (FIREBASE_SERVICE_ACCOUNT_JSON) {
    try {
      serviceAccount = parseServiceAccountFromEnv(FIREBASE_SERVICE_ACCOUNT_JSON);
    } catch (err) {
      console.warn(
        '[otp-server] Gagal mem-parse FIREBASE_SERVICE_ACCOUNT_JSON:',
        err instanceof Error ? err.message : String(err)
      );
      return;
    }
  } else if (FIREBASE_SERVICE_ACCOUNT_PATH) {
    const resolvedPath = path.resolve(FIREBASE_SERVICE_ACCOUNT_PATH);
    if (!fs.existsSync(resolvedPath)) {
      console.warn(
        `[otp-server] File service account tidak ditemukan: ${resolvedPath}`
      );
      return;
    }
    serviceAccount = JSON.parse(fs.readFileSync(resolvedPath, 'utf8'));
  }

  if (!serviceAccount) {
    return;
  }

  try {
    const [
      { initializeApp, cert, getApps, getApp },
      { getAuth },
      { getFirestore },
    ] = await Promise.all([
      import('firebase-admin/app'),
      import('firebase-admin/auth'),
      import('firebase-admin/firestore'),
    ]);

    firebaseAdminApp =
      getApps().length > 0
        ? getApp()
        : initializeApp({
            credential: cert(serviceAccount),
          });

    firebaseAdminAuth = getAuth(firebaseAdminApp);
    firebaseAdminDb = getFirestore(firebaseAdminApp);
  } catch (err) {
    console.warn(
      '[otp-server] Gagal memuat firebase-admin:',
      err instanceof Error ? err.message : String(err)
    );
  }
}

export async function ensureInitialized() {
  if (!initPromise) {
    initPromise = initFirebaseAdminIfConfigured();
  }
  await initPromise;
}

const smtpTransporter = isSmtpConfigured
  ? nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: SMTP_SECURE,
      pool: true,
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
      },
    })
  : null;

export function getMailProvider() {
  if (isSmtpConfigured) {
    return 'smtp';
  }
  if (RESEND_API_KEY) {
    return 'resend';
  }
  return 'none';
}

export function getServerSummary() {
  return {
    mailProvider: getMailProvider(),
    smtpConfigured: isSmtpConfigured,
    resendConfigured: Boolean(RESEND_API_KEY),
    firebaseAdminConfigured: Boolean(firebaseAdminAuth),
    storage: firebaseAdminDb ? 'firestore' : 'memory',
  };
}

function hashWithSalt(value, salt) {
  return crypto.createHash('sha256').update(`${salt}:${value}`).digest('hex');
}

function docIdFromKey(key) {
  return crypto.createHash('sha256').update(key).digest('hex');
}

function timingSafeHexEqual(hexA, hexB) {
  const bufA = Buffer.from(hexA, 'hex');
  const bufB = Buffer.from(hexB, 'hex');
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

function normalizeEmail(raw) {
  return typeof raw === 'string' ? raw.trim().toLowerCase() : '';
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isFirestoreNotFoundError(err) {
  const code = err?.code;
  const msg =
    err instanceof Error ? err.message.toUpperCase() : String(err || '').toUpperCase();
  return (
    code === 5 ||
    code === '5' ||
    code === 'NOT_FOUND' ||
    msg.includes('NOT_FOUND')
  );
}

function handleFirestoreOpError(err) {
  if (isFirestoreNotFoundError(err)) {
    if (process.env.VERCEL === '1') {
      const setupErr = new Error(
        'Database Cloud Firestore belum dibuat di Firebase Console (Build -> Firestore Database -> Create database). Aktifkan Firestore terlebih dahulu agar OTP di Vercel berjalan stabil.'
      );
      setupErr.statusCode = 503;
      throw setupErr;
    }

    if (!firestoreDisabledLocally) {
      firestoreDisabledLocally = true;
      console.warn(
        '[otp-server] Cloud Firestore belum dibuat di project Firebase — beralih ke penyimpanan OTP memori lokal.'
      );
    }
    return false;
  }

  throw err;
}

async function readStoreEntry(collectionName, fallbackMap, key) {
  if (firebaseAdminDb && !firestoreDisabledLocally) {
    try {
      const snap = await firebaseAdminDb
        .collection(collectionName)
        .doc(docIdFromKey(key))
        .get();
      return snap.exists ? snap.data() : null;
    } catch (err) {
      handleFirestoreOpError(err);
    }
  }

  return fallbackMap.get(key) ?? null;
}

async function writeStoreEntry(collectionName, fallbackMap, key, value) {
  if (firebaseAdminDb && !firestoreDisabledLocally) {
    try {
      await firebaseAdminDb
        .collection(collectionName)
        .doc(docIdFromKey(key))
        .set(value);
      return;
    } catch (err) {
      handleFirestoreOpError(err);
    }
  }

  fallbackMap.set(key, value);
}

async function deleteStoreEntry(collectionName, fallbackMap, key) {
  if (firebaseAdminDb && !firestoreDisabledLocally) {
    try {
      await firebaseAdminDb
        .collection(collectionName)
        .doc(docIdFromKey(key))
        .delete();
      return;
    } catch (err) {
      handleFirestoreOpError(err);
    }
  }

  fallbackMap.delete(key);
}

function setCorsHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'Content-Type, Authorization'
  );
}

function sendJson(res, statusCode, payload) {
  setCorsHeaders(res);
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

async function readJsonBody(req) {
  if (req.body !== undefined && req.body !== null) {
    if (Buffer.isBuffer(req.body)) {
      const text = req.body.toString('utf8').trim();
      return text ? JSON.parse(text) : {};
    }
    if (typeof req.body === 'string') {
      const text = req.body.trim();
      return text ? JSON.parse(text) : {};
    }
    if (typeof req.body === 'object') {
      return req.body;
    }
  }

  const chunks = [];
  let totalBytes = 0;
  for await (const chunk of req) {
    totalBytes += chunk.length;
    if (totalBytes > 1024 * 64) {
      throw new Error('Payload terlalu besar');
    }
    chunks.push(chunk);
  }

  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) {
    return {};
  }
  return JSON.parse(raw);
}

function buildOtpEmailHtml({ code, purpose, fullName }) {
  const isSignup = purpose === 'signup';
  const greetingName = fullName ? `Halo ${fullName},` : 'Halo,';
  const heading = isSignup
    ? 'Verifikasi Email Akun SoloBiz'
    : 'Kode Pemulihan Kata Sandi';
  const intro = isSignup
    ? 'Gunakan kode OTP 6 digit di bawah ini untuk mengaktifkan akun SoloBiz kamu.'
    : 'Kami menerima permintaan untuk mengatur ulang kata sandi akun SoloBiz kamu. Masukkan kode berikut di aplikasi:';

  return `
<!DOCTYPE html>
<html lang="id">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${heading}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#0A0A0C;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#FFFFFF;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#0A0A0C;padding:36px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:460px;background-color:#141418;border:1px solid #23232A;border-radius:24px;padding:32px 28px;">
            <tr>
              <td style="padding-bottom:20px;">
                <span style="display:inline-block;background-color:#1C1C22;border:1px solid rgba(242,92,25,0.45);border-radius:12px;padding:8px 14px;font-weight:700;font-size:16px;letter-spacing:-0.3px;color:#FFFFFF;">
                  <span style="color:#F25C19;">&#9670;</span> SoloBiz
                </span>
              </td>
            </tr>
            <tr>
              <td style="font-size:21px;font-weight:700;line-height:28px;color:#FFFFFF;padding-bottom:10px;">
                ${heading}
              </td>
            </tr>
            <tr>
              <td style="font-size:14px;line-height:22px;color:#9A9AA6;padding-bottom:24px;">
                ${greetingName}<br /><br />${intro}
              </td>
            </tr>
            <tr>
              <td align="center" style="padding-bottom:24px;">
                <div style="background-color:#1C1C22;border:1px solid rgba(242,92,25,0.45);border-radius:18px;padding:20px 16px;text-align:center;">
                  <span style="font-size:34px;font-weight:700;letter-spacing:10px;color:#FF7A3D;font-family:'SFMono-Regular',Consolas,monospace;">
                    ${code}
                  </span>
                </div>
              </td>
            </tr>
            <tr>
              <td style="font-size:12.5px;line-height:19px;color:#63636E;">
                Kode ini berlaku selama <strong style="color:#9A9AA6;">${OTP_TTL_MINUTES} menit</strong> dan hanya dapat digunakan satu kali. Jika kamu tidak meminta kode ini, abaikan email ini.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
  `.trim();
}

function mapSmtpErrorMessage(err) {
  const code = typeof err?.code === 'string' ? err.code.toUpperCase() : '';
  const responseCode =
    typeof err?.responseCode === 'number' ? err.responseCode : 0;
  const raw = err instanceof Error ? err.message : String(err || '');
  const lower = raw.toLowerCase();

  if (
    code === 'EAUTH' ||
    responseCode === 535 ||
    lower.includes('invalid login') ||
    lower.includes('username and password not accepted')
  ) {
    return 'Autentikasi Gmail SMTP gagal. Pastikan Verifikasi 2 Langkah aktif dan SMTP_PASS menggunakan Gmail App Password 16 karakter.';
  }

  if (
    code === 'ETIMEDOUT' ||
    code === 'ECONNECTION' ||
    code === 'ESOCKET' ||
    lower.includes('timeout')
  ) {
    return 'Koneksi ke server Gmail SMTP terputus atau timeout. Coba ulangi beberapa saat lagi.';
  }

  return raw || 'Gagal mengirim email OTP melalui SMTP.';
}

async function sendEmailViaSmtp({ to, subject, html, text }) {
  if (!smtpTransporter) {
    return {
      ok: false,
      statusCode: 500,
      error: 'Konfigurasi Gmail SMTP belum lengkap.',
    };
  }

  try {
    const info = await smtpTransporter.sendMail({
      from: SMTP_FROM_EMAIL || SMTP_USER,
      to,
      subject,
      text,
      html,
    });
    return { ok: true, id: info.messageId };
  } catch (err) {
    return {
      ok: false,
      statusCode: 502,
      error: mapSmtpErrorMessage(err),
    };
  }
}

function mapResendErrorMessage(rawMessage) {
  const lower = (rawMessage || '').toLowerCase();
  if (
    lower.includes('only send testing emails to your own email address') ||
    lower.includes('verify a domain')
  ) {
    return 'Mode sandbox Resend hanya bisa mengirim OTP ke email pemilik akun Resend. Isi SMTP_USER & SMTP_PASS Gmail atau verifikasi domain di Resend untuk mengirim ke alamat email lain.';
  }
  if (lower.includes('api key is invalid') || lower.includes('unauthorized')) {
    return 'RESEND_API_KEY tidak valid. Periksa kembali pengaturan server OTP.';
  }
  return rawMessage || 'Gagal mengirim email OTP melalui Resend.';
}

async function sendEmailViaResend({ to, subject, html }) {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: RESEND_FROM_EMAIL,
      to: [to],
      subject,
      html,
    }),
  });

  let data = {};
  try {
    data = await response.json();
  } catch {
    data = {};
  }

  if (!response.ok) {
    return {
      ok: false,
      statusCode: 502,
      error: mapResendErrorMessage(data?.message || data?.error),
    };
  }

  return { ok: true, id: data?.id };
}

async function dispatchOtpEmail({ to, subject, html, text }) {
  if (isSmtpConfigured) {
    return sendEmailViaSmtp({ to, subject, html, text });
  }

  if (RESEND_API_KEY) {
    return sendEmailViaResend({ to, subject, html });
  }

  return {
    ok: false,
    statusCode: 500,
    error:
      'Pengirim email OTP belum dikonfigurasi. Isi SMTP_USER & SMTP_PASS (Gmail) atau RESEND_API_KEY pada server OTP.',
  };
}

async function handleSendOtp(req, res) {
  const body = await readJsonBody(req);
  const email = normalizeEmail(body.email);
  const purpose = body.purpose === 'recovery' ? 'recovery' : 'signup';
  const fullName =
    typeof body.fullName === 'string' ? body.fullName.trim().slice(0, 80) : '';

  if (!isValidEmail(email)) {
    return sendJson(res, 400, { error: 'Alamat email tidak valid.' });
  }

  const key = `${purpose}:${email}`;
  const existing = await readStoreEntry(OTP_COLLECTION, memoryOtpStore, key);
  const now = Date.now();

  if (
    existing &&
    existing.expiresAt > now &&
    now - existing.lastSentAt < RESEND_COOLDOWN_MS
  ) {
    const remainingSec = Math.ceil(
      (RESEND_COOLDOWN_MS - (now - existing.lastSentAt)) / 1000
    );
    return sendJson(res, 429, {
      error: `Tunggu ${remainingSec} detik sebelum meminta kode OTP baru.`,
    });
  }

  const code = String(crypto.randomInt(100000, 1000000));
  const salt = crypto.randomBytes(16).toString('hex');
  const hashHex = hashWithSalt(code, salt);

  const subject =
    purpose === 'signup'
      ? `Kode Verifikasi SoloBiz: ${code}`
      : `Kode Reset Kata Sandi SoloBiz: ${code}`;

  const text = `Kode OTP SoloBiz kamu adalah ${code}. Berlaku selama ${OTP_TTL_MINUTES} menit.`;
  const html = buildOtpEmailHtml({ code, purpose, fullName });

  const sendResult = await dispatchOtpEmail({ to: email, subject, html, text });

  if (!sendResult.ok) {
    return sendJson(res, sendResult.statusCode || 502, {
      error: sendResult.error,
    });
  }

  await writeStoreEntry(OTP_COLLECTION, memoryOtpStore, key, {
    salt,
    hashHex,
    expiresAt: now + OTP_TTL_MS,
    lastSentAt: now,
    attempts: 0,
  });

  return sendJson(res, 200, {
    ok: true,
    provider: getMailProvider(),
    message: 'Kode OTP berhasil dikirim ke email.',
  });
}

async function handleVerifyOtp(req, res) {
  const body = await readJsonBody(req);
  const email = normalizeEmail(body.email);
  const purpose = body.purpose === 'recovery' ? 'recovery' : 'signup';
  const code =
    typeof body.code === 'string' ? body.code.replace(/\D/g, '') : '';

  if (!isValidEmail(email)) {
    return sendJson(res, 400, { error: 'Alamat email tidak valid.' });
  }

  if (!/^\d{6}$/.test(code)) {
    return sendJson(res, 400, { error: 'Masukkan 6 digit kode OTP.' });
  }

  const key = `${purpose}:${email}`;
  const entry = await readStoreEntry(OTP_COLLECTION, memoryOtpStore, key);
  const now = Date.now();

  if (!entry) {
    return sendJson(res, 400, {
      error: 'Kode OTP tidak ditemukan atau sudah digunakan. Minta kode baru.',
    });
  }

  if (entry.expiresAt <= now) {
    await deleteStoreEntry(OTP_COLLECTION, memoryOtpStore, key);
    return sendJson(res, 400, {
      error: 'Kode OTP sudah kedaluwarsa. Silakan kirim ulang kode baru.',
    });
  }

  if (entry.attempts >= MAX_ATTEMPTS) {
    await deleteStoreEntry(OTP_COLLECTION, memoryOtpStore, key);
    return sendJson(res, 429, {
      error: 'Terlalu banyak percobaan salah. Silakan minta kode OTP baru.',
    });
  }

  const candidateHashHex = hashWithSalt(code, entry.salt);
  if (!timingSafeHexEqual(candidateHashHex, entry.hashHex)) {
    const nextAttempts = (entry.attempts || 0) + 1;
    const remaining = MAX_ATTEMPTS - nextAttempts;
    if (remaining <= 0) {
      await deleteStoreEntry(OTP_COLLECTION, memoryOtpStore, key);
      return sendJson(res, 429, {
        error: 'Terlalu banyak percobaan salah. Silakan minta kode OTP baru.',
      });
    }
    await writeStoreEntry(OTP_COLLECTION, memoryOtpStore, key, {
      ...entry,
      attempts: nextAttempts,
    });
    return sendJson(res, 400, {
      error: `Kode OTP salah. Sisa percobaan: ${remaining}.`,
    });
  }

  // OTP verified successfully — consume immediately
  await deleteStoreEntry(OTP_COLLECTION, memoryOtpStore, key);

  if (purpose === 'signup') {
    if (firebaseAdminAuth) {
      try {
        const userRecord = await firebaseAdminAuth.getUserByEmail(email);
        if (!userRecord.emailVerified) {
          await firebaseAdminAuth.updateUser(userRecord.uid, {
            emailVerified: true,
          });
        }
      } catch (err) {
        console.warn(
          '[otp-server] Gagal menandai emailVerified via Firebase Admin:',
          err instanceof Error ? err.message : String(err)
        );
      }
    }

    return sendJson(res, 200, { ok: true });
  }

  const resetToken = crypto.randomBytes(24).toString('hex');
  const tokenHashHex = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');

  await writeStoreEntry(
    RESET_TOKEN_COLLECTION,
    memoryResetTokenStore,
    `${email}:${tokenHashHex}`,
    {
      email,
      expiresAt: now + RESET_TOKEN_TTL_MS,
    }
  );

  return sendJson(res, 200, {
    ok: true,
    resetToken,
  });
}

async function handleResetPassword(req, res) {
  const body = await readJsonBody(req);
  const email = normalizeEmail(body.email);
  const resetToken =
    typeof body.resetToken === 'string' ? body.resetToken.trim() : '';
  const newPassword =
    typeof body.newPassword === 'string' ? body.newPassword : '';

  if (!isValidEmail(email) || !resetToken) {
    return sendJson(res, 400, {
      error: 'Sesi pemulihan tidak valid. Ulangi dari Lupa Kata Sandi.',
    });
  }

  if (newPassword.length < 6) {
    return sendJson(res, 400, {
      error: 'Kata sandi baru minimal 6 karakter.',
    });
  }

  const tokenHashHex = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');
  const storeKey = `${email}:${tokenHashHex}`;
  const entry = await readStoreEntry(
    RESET_TOKEN_COLLECTION,
    memoryResetTokenStore,
    storeKey
  );

  if (!entry || entry.expiresAt <= Date.now()) {
    await deleteStoreEntry(
      RESET_TOKEN_COLLECTION,
      memoryResetTokenStore,
      storeKey
    );
    return sendJson(res, 400, {
      error: 'Sesi reset kata sandi sudah kedaluwarsa. Minta kode OTP baru.',
    });
  }

  if (!firebaseAdminAuth) {
    return sendJson(res, 501, {
      error:
        'Untuk mengubah kata sandi Firebase langsung lewat OTP, aktifkan FIREBASE_SERVICE_ACCOUNT_PATH atau FIREBASE_SERVICE_ACCOUNT_JSON di otp-server.',
    });
  }

  try {
    const userRecord = await firebaseAdminAuth.getUserByEmail(email);
    await firebaseAdminAuth.updateUser(userRecord.uid, {
      password: newPassword,
    });
    await deleteStoreEntry(
      RESET_TOKEN_COLLECTION,
      memoryResetTokenStore,
      storeKey
    );
    return sendJson(res, 200, {
      ok: true,
      message: 'Kata sandi berhasil diperbarui.',
    });
  } catch (err) {
    const errCode = typeof err?.code === 'string' ? err.code : '';
    if (errCode === 'auth/user-not-found') {
      return sendJson(res, 404, {
        error: 'Akun dengan email ini belum terdaftar.',
      });
    }
    return sendJson(res, 400, {
      error:
        err instanceof Error
          ? err.message
          : 'Gagal memperbarui kata sandi akun.',
    });
  }
}

export async function handleRequest(req, res) {
  if (req.method === 'OPTIONS') {
    setCorsHeaders(res);
    res.writeHead(204);
    res.end();
    return;
  }

  await ensureInitialized();

  const requestUrl = new URL(
    req.url || '/',
    `http://${req.headers.host || 'localhost'}`
  );
  let pathname = requestUrl.pathname.replace(/^\/api(?=\/|$)/, '') || '/';
  if (pathname === '/index') {
    pathname = '/';
  }

  try {
    if (req.method === 'GET' && pathname === '/') {
      return sendJson(res, 200, {
        ok: true,
        service: 'solobiz-otp-server',
      });
    }

    if (req.method === 'GET' && pathname === '/health') {
      return sendJson(res, 200, {
        ok: true,
        ...getServerSummary(),
      });
    }

    if (req.method === 'POST' && pathname === '/send-otp') {
      return await handleSendOtp(req, res);
    }

    if (req.method === 'POST' && pathname === '/verify-otp') {
      return await handleVerifyOtp(req, res);
    }

    if (req.method === 'POST' && pathname === '/reset-password') {
      return await handleResetPassword(req, res);
    }

    return sendJson(res, 404, { error: 'Endpoint tidak ditemukan.' });
  } catch (err) {
    const statusCode =
      typeof err?.statusCode === 'number' ? err.statusCode : 400;
    const message =
      err instanceof SyntaxError
        ? 'Format JSON tidak valid.'
        : err instanceof Error
          ? err.message
          : 'Terjadi kesalahan pada server OTP.';
    return sendJson(res, statusCode, { error: message });
  }
}
