export interface RuntimeConfig {
  schemaVersion: number;
  configVersion: number;
  environment: string;
  issuedAt: string;
  expiresAt: string;
  minimumAppBuild: number;
  features: {
    skills: boolean;
    learningAssignments: boolean;
    managerApprovals: boolean;
    adminRoleEditor: boolean;
  };
  labels: {
    applicationName: string;
    loginTitle: string;
    addSkill: string;
  };
  links: {
    companyPortal: string;
  };
  api: {
    pathPrefix: '/v1';
    timeoutMs: number;
    pageSize: number;
  };
  uploads: {
    cvMaxBytes: number;
    skillEvidenceMaxBytes: number;
    avatarMaxBytes: number;
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isBooleanRecord(value: unknown, keys: string[]): value is Record<string, boolean> {
  return isRecord(value) && keys.every((key) => typeof value[key] === 'boolean');
}

function isTextRecord(value: unknown, keys: string[]): value is Record<string, string> {
  return isRecord(value) && keys.every((key) => typeof value[key] === 'string');
}

function isPositiveInteger(value: unknown, maximum: number): value is number {
  return Number.isInteger(value) && typeof value === 'number' && value > 0 && value <= maximum;
}

export function parseRuntimeConfig(value: unknown, now = Date.now()): RuntimeConfig {
  if (!isRecord(value)) throw new Error('Runtime configuration must be an object.');
  const features = value.features;
  const labels = value.labels;
  const links = value.links;
  const api = value.api;
  const uploads = value.uploads;
  if (value.schemaVersion !== 1) throw new Error('Unsupported runtime configuration schema.');
  if (!isPositiveInteger(value.configVersion, Number.MAX_SAFE_INTEGER)) {
    throw new Error('Runtime configuration version is invalid.');
  }
  if (typeof value.environment !== 'string' || value.environment !== 'demo') {
    throw new Error('Runtime configuration environment is not approved.');
  }
  if (typeof value.issuedAt !== 'string' || typeof value.expiresAt !== 'string') {
    throw new Error('Runtime configuration timestamps are required.');
  }
  const issuedAt = Date.parse(value.issuedAt);
  const expiresAt = Date.parse(value.expiresAt);
  if (
    !Number.isFinite(issuedAt) ||
    !Number.isFinite(expiresAt) ||
    issuedAt > now ||
    expiresAt <= now
  ) {
    throw new Error('Runtime configuration is not currently valid.');
  }
  if (!isPositiveInteger(value.minimumAppBuild, Number.MAX_SAFE_INTEGER)) {
    throw new Error('Minimum app build is invalid.');
  }
  if (
    !isBooleanRecord(features, [
      'skills',
      'learningAssignments',
      'managerApprovals',
      'adminRoleEditor',
    ])
  ) {
    throw new Error('Runtime configuration feature flags are invalid.');
  }
  if (!isTextRecord(labels, ['applicationName', 'loginTitle', 'addSkill'])) {
    throw new Error('Runtime configuration labels are invalid.');
  }
  if (!isRecord(links) || typeof links.companyPortal !== 'string') {
    throw new Error('Runtime configuration links are invalid.');
  }

  let portalUrl: URL;
  try {
    portalUrl = new URL(links.companyPortal);
  } catch {
    throw new Error('Company portal link must be an absolute HTTPS URL.');
  }
  if (
    portalUrl.protocol !== 'https:' ||
    portalUrl.hostname !== 'onecognizant.cognizant.com' ||
    portalUrl.username ||
    portalUrl.password
  ) {
    throw new Error('Company portal link is outside the approved host.');
  }
  if (
    !isRecord(api) ||
    api.pathPrefix !== '/v1' ||
    !isPositiveInteger(api.timeoutMs, 30_000) ||
    !isPositiveInteger(api.pageSize, 100)
  ) {
    throw new Error('Runtime API settings are invalid.');
  }
  if (
    !isRecord(uploads) ||
    !isPositiveInteger(uploads.cvMaxBytes, 5 * 1024 * 1024) ||
    !isPositiveInteger(uploads.skillEvidenceMaxBytes, 5 * 1024 * 1024) ||
    !isPositiveInteger(uploads.avatarMaxBytes, 5 * 1024 * 1024)
  ) {
    throw new Error('Runtime upload limits exceed the compiled safety maximum.');
  }

  return {
    schemaVersion: 1,
    configVersion: value.configVersion,
    environment: 'demo',
    issuedAt: value.issuedAt,
    expiresAt: value.expiresAt,
    minimumAppBuild: value.minimumAppBuild,
    features: {
      skills: features.skills,
      learningAssignments: features.learningAssignments,
      managerApprovals: features.managerApprovals,
      adminRoleEditor: features.adminRoleEditor,
    },
    labels: {
      applicationName: labels.applicationName,
      loginTitle: labels.loginTitle,
      addSkill: labels.addSkill,
    },
    links: { companyPortal: links.companyPortal },
    api: {
      pathPrefix: '/v1',
      timeoutMs: api.timeoutMs,
      pageSize: api.pageSize,
    },
    uploads: {
      cvMaxBytes: uploads.cvMaxBytes,
      skillEvidenceMaxBytes: uploads.skillEvidenceMaxBytes,
      avatarMaxBytes: uploads.avatarMaxBytes,
    },
  };
}

export async function fetchRuntimeConfig(
  url: string,
  fetchImpl: typeof fetch = fetch,
  now = Date.now(),
): Promise<RuntimeConfig> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5_000);
  try {
    const response = await fetchImpl(url, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`Runtime configuration request failed (${response.status}).`);
    return parseRuntimeConfig(await response.json(), now);
  } finally {
    clearTimeout(timeout);
  }
}
