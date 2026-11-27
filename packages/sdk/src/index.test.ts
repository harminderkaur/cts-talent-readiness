import { activateAccount, ping, validateActivationIdentity } from './index';

describe('ping', () => {
  it('returns ok', () => {
    expect(ping()).toBe('ok');
  });

  describe('US-01 account activation', () => {
    it('validates empty, malformed and mismatched activation inputs', () => {
      expect(validateActivationIdentity({ email: '', associateId: '' })?.message).toBe(
        'Enter an email address.',
      );
      expect(
        validateActivationIdentity({ email: 'not-an-email', associateId: '6100001' })?.message,
      ).toBe('Enter a valid email address.');
      expect(
        validateActivationIdentity({ email: 'alex@example.com', associateId: '' })?.message,
      ).toBe('Enter an associate ID.');
      expect(
        validateActivationIdentity({ email: 'alex@example.com', associateId: '123' })?.message,
      ).toBe('Associate ID must contain 6 to 7 digits.');
      expect(
        validateActivationIdentity({ email: ' alex@example.com ', associateId: '6100001' }),
      ).toBeNull();
    });

    it('sends matching fictional identity data and returns demo authentication', async () => {
      const fetchImpl = jest.fn(async () => ({
        ok: true,
        json: async () => ({
          access_token: 'dummy-token',
          token_type: 'Bearer',
          expires_in: 3600,
          identity: {
            auth_user_id: 'dummy-user-6100001',
            associate_id: '6100001',
            application_roles: ['admin', 'manager', 'associate'],
          },
        }),
      })) as unknown as typeof fetch;

      const result = await activateAccount(
        'http://127.0.0.1:3001/v1/',
        {
          email: ' alex.morgan@example.com ',
          associateId: '6100001',
        },
        fetchImpl,
      );

      expect(result.ok).toBe(true);
      expect(fetchImpl).toHaveBeenCalledWith(
        'http://127.0.0.1:3001/v1/auth/demo',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({
            email: 'alex.morgan@example.com',
            associate_id: '6100001',
          }),
        }),
      );

      const originalFetch = global.fetch;
      const defaultFetch = jest.fn(async () => ({
        ok: true,
        json: async () => ({
          access_token: 'default-token',
          token_type: 'Bearer',
          expires_in: 3600,
          identity: {
            auth_user_id: 'dummy-user-6100001',
            associate_id: '6100001',
            application_roles: ['associate'],
          },
        }),
      })) as unknown as typeof fetch;
      global.fetch = defaultFetch;
      try {
        const defaultResult = await activateAccount('http://127.0.0.1:3001/v1', {
          email: 'alex.morgan@example.com',
          associateId: '6100001',
        });
        expect(defaultResult.ok).toBe(true);
        expect(defaultFetch).toHaveBeenCalledTimes(1);
      } finally {
        global.fetch = originalFetch;
      }
    });

    it('does not call the API for invalid local identity input', async () => {
      const fetchImpl = jest.fn() as unknown as typeof fetch;
      const result = await activateAccount(
        'http://127.0.0.1:3001/v1',
        {
          email: '',
          associateId: '',
        },
        fetchImpl,
      );
      expect(result).toEqual({
        ok: false,
        error: { code: 'VALIDATION_ERROR', message: 'Enter an email address.' },
      });
      expect(fetchImpl).not.toHaveBeenCalled();
    });

    it('preserves mismatch and server validation errors', async () => {
      const mismatchFetch = jest.fn(async () => ({
        ok: false,
        json: async () => ({
          error: {
            code: 'IDENTITY_MISMATCH',
            message: 'Email and associate ID do not match.',
            request_id: 'req-1',
          },
        }),
      })) as unknown as typeof fetch;
      const mismatch = await activateAccount(
        'http://127.0.0.1:3001/v1',
        {
          email: 'wrong@example.com',
          associateId: '6100001',
        },
        mismatchFetch,
      );
      expect(mismatch).toEqual({
        ok: false,
        error: {
          code: 'IDENTITY_MISMATCH',
          message: 'Email and associate ID do not match.',
          requestId: 'req-1',
        },
      });

      const validationFetch = jest.fn(async () => ({
        ok: false,
        json: async () => ({ error: { code: 'VALIDATION_ERROR', message: 'Invalid request.' } }),
      })) as unknown as typeof fetch;
      const validation = await activateAccount(
        'http://127.0.0.1:3001/v1',
        {
          email: 'alex@example.com',
          associateId: '6100001',
        },
        validationFetch,
      );
      expect(validation.ok).toBe(false);
    });

    it('uses an actionable fallback for network, parse and unknown server errors', async () => {
      const networkFetch = jest.fn(async () => {
        throw new Error('offline');
      }) as unknown as typeof fetch;
      const network = await activateAccount(
        'http://127.0.0.1:3001/v1',
        {
          email: 'alex@example.com',
          associateId: '6100001',
        },
        networkFetch,
      );
      expect(network).toEqual({
        ok: false,
        error: {
          code: 'NETWORK_ERROR',
          message: 'Could not reach account activation. Check the connection and try again.',
        },
      });

      const unknownFetch = jest.fn(async () => ({
        ok: false,
        json: async () => ({}),
      })) as unknown as typeof fetch;
      const unknown = await activateAccount(
        'http://127.0.0.1:3001/v1',
        {
          email: 'alex@example.com',
          associateId: '6100001',
        },
        unknownFetch,
      );
      expect(unknown.ok).toBe(false);

      const unknownCodeFetch = jest.fn(async () => ({
        ok: false,
        json: async () => ({
          error: { code: 'OTHER_ERROR', message: 'Unexpected activation response.' },
        }),
      })) as unknown as typeof fetch;
      const unknownCode = await activateAccount(
        'http://127.0.0.1:3001/v1',
        {
          email: 'alex@example.com',
          associateId: '6100001',
        },
        unknownCodeFetch,
      );
      expect(unknownCode).toEqual({
        ok: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Unexpected activation response.',
        },
      });

      const emptyErrorFetch = jest.fn(async () => ({
        ok: false,
        json: async () => ({ error: {} }),
      })) as unknown as typeof fetch;
      const emptyError = await activateAccount(
        'http://127.0.0.1:3001/v1',
        {
          email: 'alex@example.com',
          associateId: '6100001',
        },
        emptyErrorFetch,
      );
      expect(emptyError).toEqual({
        ok: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Account activation could not be completed.',
        },
      });
    });
  });
});
