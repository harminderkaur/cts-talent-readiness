import { resolveRuntimeSettings } from './config';

describe('resolveRuntimeSettings', () => {
  it('uses the Android emulator host only for the development default', () => {
    expect(resolveRuntimeSettings('android', {}, true)).toEqual({
      environment: 'development',
      apiBaseUrl: 'http://10.0.2.2:3001/v1',
      configUrl: 'http://10.0.2.2:3001/config.json',
    });
  });

  it('requires an explicit HTTPS endpoint for production', () => {
    expect(() =>
      resolveRuntimeSettings('ios', { EXPO_PUBLIC_APP_ENV: 'production' }, false),
    ).toThrow('Set EXPO_PUBLIC_API_BASE_URL');
    expect(() =>
      resolveRuntimeSettings(
        'ios',
        {
          EXPO_PUBLIC_APP_ENV: 'production',
          EXPO_PUBLIC_API_BASE_URL: 'http://api.example.com/v1',
        },
        false,
      ),
    ).toThrow('Production API URLs must use HTTPS');
  });

  it('rejects invalid environments and unsafe URL components', () => {
    expect(() => resolveRuntimeSettings('web', { EXPO_PUBLIC_APP_ENV: 'staging' }, false)).toThrow(
      'Unsupported app environment',
    );
    expect(() =>
      resolveRuntimeSettings(
        'web',
        {
          EXPO_PUBLIC_APP_ENV: 'test',
          EXPO_PUBLIC_API_BASE_URL: 'https://user:pass@example.com/v1',
        },
        false,
      ),
    ).toThrow('must not contain credentials');
    expect(() =>
      resolveRuntimeSettings(
        'web',
        { EXPO_PUBLIC_APP_ENV: 'test', EXPO_PUBLIC_API_BASE_URL: '/v1' },
        false,
      ),
    ).toThrow('absolute URL');
    expect(() =>
      resolveRuntimeSettings(
        'web',
        { EXPO_PUBLIC_APP_ENV: 'test', EXPO_PUBLIC_API_BASE_URL: 'https://api.example.com/v2' },
        false,
      ),
    ).toThrow('end with /v1');
  });
});
