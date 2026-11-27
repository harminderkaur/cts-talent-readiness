export type AppEnvironment = 'development' | 'test' | 'production';
export type AppPlatform = 'android' | 'ios' | 'web';

export interface RuntimeSettings {
  environment: AppEnvironment;
  apiBaseUrl: string;
  configUrl: string;
}

export interface RuntimeEnvironment {
  EXPO_PUBLIC_APP_ENV?: string;
  EXPO_PUBLIC_API_BASE_URL?: string;
}

export function resolveRuntimeSettings(
  platform: AppPlatform,
  environment: RuntimeEnvironment,
  isDevelopment: boolean,
): RuntimeSettings {
  const selectedEnvironment =
    environment.EXPO_PUBLIC_APP_ENV ?? (isDevelopment ? 'development' : 'production');
  if (
    selectedEnvironment !== 'development' &&
    selectedEnvironment !== 'test' &&
    selectedEnvironment !== 'production'
  ) {
    throw new Error('Unsupported app environment.');
  }

  const defaultBaseUrl =
    selectedEnvironment === 'development'
      ? platform === 'android'
        ? 'http://10.0.2.2:3001/v1'
        : 'http://127.0.0.1:3001/v1'
      : undefined;
  const configuredBaseUrl = environment.EXPO_PUBLIC_API_BASE_URL ?? defaultBaseUrl;
  if (!configuredBaseUrl) {
    throw new Error('Set EXPO_PUBLIC_API_BASE_URL for this app environment.');
  }

  let apiUrl: URL;
  try {
    apiUrl = new URL(configuredBaseUrl);
  } catch {
    throw new Error('EXPO_PUBLIC_API_BASE_URL must be an absolute URL.');
  }

  if (apiUrl.username || apiUrl.password || apiUrl.search || apiUrl.hash) {
    throw new Error('The API URL must not contain credentials, query parameters, or a fragment.');
  }
  if (selectedEnvironment === 'production' && apiUrl.protocol !== 'https:') {
    throw new Error('Production API URLs must use HTTPS.');
  }
  if (selectedEnvironment !== 'production' && !['http:', 'https:'].includes(apiUrl.protocol)) {
    throw new Error('The API URL must use HTTP or HTTPS.');
  }

  const apiBaseUrl = `${apiUrl.origin}${apiUrl.pathname.replace(/\/+$/, '')}`;
  if (!apiUrl.pathname.replace(/\/+$/, '').endsWith('/v1')) {
    throw new Error('The API URL must end with /v1.');
  }

  return {
    environment: selectedEnvironment,
    apiBaseUrl,
    configUrl: `${apiBaseUrl.slice(0, -3)}/config.json`,
  };
}
