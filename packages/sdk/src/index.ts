export const ping = (): string => 'ok';

export interface ActivationIdentity {
  email: string;
  associateId: string;
}

export interface ActivationAuthResponse {
  access_token: string;
  token_type: 'Bearer';
  expires_in: number;
  identity: {
    auth_user_id: string;
    associate_id: string;
    application_roles: Array<'associate' | 'manager' | 'admin'>;
  };
}

export interface ActivationApiError {
  code: 'VALIDATION_ERROR' | 'IDENTITY_MISMATCH' | 'NETWORK_ERROR';
  message: string;
  requestId?: string;
}

export type ActivationResult =
  { ok: true; auth: ActivationAuthResponse } | { ok: false; error: ActivationApiError };

export function validateActivationIdentity(
  identity: ActivationIdentity,
): ActivationApiError | null {
  if (!identity.email.trim()) {
    return { code: 'VALIDATION_ERROR', message: 'Enter an email address.' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identity.email.trim())) {
    return { code: 'VALIDATION_ERROR', message: 'Enter a valid email address.' };
  }
  if (!identity.associateId.trim()) {
    return { code: 'VALIDATION_ERROR', message: 'Enter an associate ID.' };
  }
  if (!/^\d{6,7}$/.test(identity.associateId.trim())) {
    return { code: 'VALIDATION_ERROR', message: 'Associate ID must contain 6 to 7 digits.' };
  }
  return null;
}

export async function activateAccount(
  baseUrl: string,
  identity: ActivationIdentity,
  fetchImpl: typeof fetch = fetch,
): Promise<ActivationResult> {
  const validationError = validateActivationIdentity(identity);
  if (validationError) return { ok: false, error: validationError };

  try {
    const response = await fetchImpl(`${baseUrl.replace(/\/$/, '')}/auth/demo`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: identity.email.trim(),
        associate_id: identity.associateId.trim(),
      }),
    });
    const payload = (await response.json()) as
      ActivationAuthResponse | { error?: { code?: string; message?: string; request_id?: string } };

    if (!response.ok) {
      const errorPayload = 'error' in payload ? payload.error : undefined;
      return {
        ok: false,
        error: {
          code:
            errorPayload?.code === 'IDENTITY_MISMATCH' ? 'IDENTITY_MISMATCH' : 'VALIDATION_ERROR',
          message: errorPayload?.message ?? 'Account activation could not be completed.',
          requestId: errorPayload?.request_id,
        },
      };
    }

    return { ok: true, auth: payload as ActivationAuthResponse };
  } catch {
    return {
      ok: false,
      error: {
        code: 'NETWORK_ERROR',
        message: 'Could not reach account activation. Check the connection and try again.',
      },
    };
  }
}
