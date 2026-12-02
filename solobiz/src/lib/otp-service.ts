export type OtpPurpose = 'signup' | 'recovery';

export const DEV_PREVIEW_OTP_CODE = '123456';

const OTP_API_URL = (process.env.EXPO_PUBLIC_OTP_API_URL?.trim() ?? '').replace(
  /\/+$/,
  ''
);

export const isOtpApiConfigured = Boolean(OTP_API_URL);

interface OtpApiResponse {
  error?: string;
  message?: string;
  resetToken?: string;
}

async function postOtpRequest(
  path: string,
  payload: Record<string, unknown>
): Promise<{ ok: boolean; data: OtpApiResponse; error: string | null }> {
  try {
    const response = await fetch(`${OTP_API_URL}${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    let data: OtpApiResponse = {};
    try {
      data = (await response.json()) as OtpApiResponse;
    } catch {
      data = {};
    }

    if (!response.ok) {
      return {
        ok: false,
        data,
        error:
          data.error ??
          data.message ??
          'Permintaan OTP gagal diproses. Silakan coba lagi.',
      };
    }

    return { ok: true, data, error: null };
  } catch {
    return {
      ok: false,
      data: {},
      error:
        'Tidak dapat terhubung ke server OTP. Periksa koneksi internet kamu.',
    };
  }
}

export async function sendOtpEmail(params: {
  email: string;
  purpose: OtpPurpose;
  fullName?: string;
}): Promise<{ error: string | null; isPreviewMode?: boolean }> {
  const email = params.email.trim().toLowerCase();

  if (isOtpApiConfigured) {
    const res = await postOtpRequest('/send-otp', {
      email,
      purpose: params.purpose,
      fullName: params.fullName?.trim(),
    });
    return { error: res.error };
  }

  if (__DEV__) {
    return { error: null, isPreviewMode: true };
  }

  return {
    error:
      'Layanan pengiriman OTP email (EXPO_PUBLIC_OTP_API_URL) belum dikonfigurasi.',
  };
}

export async function verifyOtpCode(params: {
  email: string;
  code: string;
  purpose: OtpPurpose;
}): Promise<{
  error: string | null;
  resetToken?: string;
  isPreviewMode?: boolean;
}> {
  const email = params.email.trim().toLowerCase();
  const code = params.code.replace(/\D/g, '');

  if (isOtpApiConfigured) {
    const res = await postOtpRequest('/verify-otp', {
      email,
      code,
      purpose: params.purpose,
    });
    if (!res.ok) {
      return { error: res.error };
    }
    return { error: null, resetToken: res.data.resetToken };
  }

  if (__DEV__) {
    if (code === DEV_PREVIEW_OTP_CODE) {
      return {
        error: null,
        resetToken: 'dev-preview-reset-token',
        isPreviewMode: true,
      };
    }
    return {
      error: `Kode OTP tidak cocok. (Mode Preview: gunakan kode ${DEV_PREVIEW_OTP_CODE})`,
    };
  }

  return {
    error:
      'Layanan verifikasi OTP (EXPO_PUBLIC_OTP_API_URL) belum dikonfigurasi.',
  };
}

export async function confirmOtpPasswordReset(params: {
  email: string;
  resetToken: string;
  newPassword: string;
}): Promise<{ error: string | null; isPreviewMode?: boolean }> {
  const email = params.email.trim().toLowerCase();

  if (isOtpApiConfigured) {
    const res = await postOtpRequest('/reset-password', {
      email,
      resetToken: params.resetToken,
      newPassword: params.newPassword,
    });
    return { error: res.error };
  }

  if (__DEV__) {
    return { error: null, isPreviewMode: true };
  }

  return {
    error:
      'Layanan reset kata sandi (EXPO_PUBLIC_OTP_API_URL) belum dikonfigurasi.',
  };
}
