import { fetchRuntimeConfig, parseRuntimeConfig } from './runtimeConfig';

const validConfig = {
  schemaVersion: 1,
  configVersion: 1,
  environment: 'demo',
  issuedAt: '2026-11-27T00:00:00Z',
  expiresAt: '2026-11-28T00:00:00Z',
  minimumAppBuild: 1,
  features: {
    skills: true,
    learningAssignments: true,
    managerApprovals: true,
    adminRoleEditor: true,
  },
  labels: { applicationName: 'Talent Readiness', loginTitle: 'Welcome', addSkill: 'Add skill' },
  links: { companyPortal: 'https://onecognizant.cognizant.com/' },
  api: { pathPrefix: '/v1', timeoutMs: 15_000, pageSize: 20 },
  uploads: {
    cvMaxBytes: 5 * 1024 * 1024,
    skillEvidenceMaxBytes: 5 * 1024 * 1024,
    avatarMaxBytes: 5 * 1024 * 1024,
  },
};

describe('parseRuntimeConfig', () => {
  it('accepts a current demo config within compiled limits', () => {
    expect(parseRuntimeConfig(validConfig, Date.parse('2026-11-27T12:00:00Z'))).toEqual(
      validConfig,
    );
  });

  it.each([
    [{ ...validConfig, schemaVersion: 2 }, 'schema'],
    [{ ...validConfig, expiresAt: '2026-11-27T11:00:00Z' }, 'currently valid'],
    [{ ...validConfig, links: { companyPortal: 'https://untrusted.example/' } }, 'approved host'],
    [{ ...validConfig, api: { ...validConfig.api, pageSize: 101 } }, 'API settings'],
    [
      { ...validConfig, uploads: { ...validConfig.uploads, cvMaxBytes: 6_000_000 } },
      'safety maximum',
    ],
  ])('rejects invalid config %j', (config, message) => {
    expect(() => parseRuntimeConfig(config, Date.parse('2026-11-27T12:00:00Z'))).toThrow(message);
  });
});

describe('fetchRuntimeConfig', () => {
  it('surfaces HTTP failures instead of falling back to success-shaped defaults', async () => {
    const fetchImpl = jest.fn().mockResolvedValue({ ok: false, status: 503 });
    await expect(
      fetchRuntimeConfig('https://config.example.test/config.json', fetchImpl),
    ).rejects.toThrow('request failed (503)');
  });

  it('validates the fetched payload before returning it', async () => {
    const fetchImpl = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => validConfig,
    });
    await expect(
      fetchRuntimeConfig(
        'http://127.0.0.1:3001/config.json',
        fetchImpl,
        Date.parse('2026-11-27T12:00:00Z'),
      ),
    ).resolves.toEqual(validConfig);
  });
});
