import { canAccessWorkspace, rolesForIdentity, type AppIdentity } from './access';

const identity = (application_roles: AppIdentity['application_roles']): AppIdentity => ({
  auth_user_id: 'test-user',
  associate_id: '6100001',
  application_roles,
});

describe('role-based workspace access', () => {
  it.each([
    [['associate'], ['profile']],
    [['manager'], ['team']],
    [['admin'], ['admin']],
    [
      ['associate', 'manager'],
      ['profile', 'team'],
    ],
    [
      ['associate', 'admin'],
      ['profile', 'admin'],
    ],
    [
      ['manager', 'admin'],
      ['team', 'admin'],
    ],
    [
      ['associate', 'manager', 'admin'],
      ['profile', 'team', 'admin'],
    ],
  ] as const)('maps %j only to granted workspaces', (roles, expected) => {
    expect(rolesForIdentity(identity([...roles]))).toEqual(expected);
  });

  it('does not grant a route from a missing identity or job title', () => {
    expect(canAccessWorkspace(undefined, 'admin')).toBe(false);
    expect(canAccessWorkspace(identity(['manager']), 'profile')).toBe(false);
  });
});
