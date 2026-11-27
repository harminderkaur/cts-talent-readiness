import { createActivationController } from './activation';

jest.mock('@cts/sdk', () => ({
  activateAccount: jest.fn(),
}));

import { activateAccount } from '@cts/sdk';

const mockedActivateAccount = jest.mocked(activateAccount);

describe('US-01 activation controller', () => {
  it('preserves inputs during mismatch and exposes company-auth stage after success', async () => {
    const controller = createActivationController('http://127.0.0.1:3001/v1');
    controller.setEmail('alex.morgan@example.com');
    controller.setAssociateId('6100001');

    mockedActivateAccount.mockResolvedValueOnce({
      ok: false,
      error: {
        code: 'IDENTITY_MISMATCH',
        message: 'Email and associate ID do not match.',
      },
    });
    await controller.submit();
    expect(controller.getState()).toEqual({
      email: 'alex.morgan@example.com',
      associateId: '6100001',
      stage: 'identity',
      error: 'Email and associate ID do not match.',
    });

    mockedActivateAccount.mockResolvedValueOnce({
      ok: true,
      auth: {
        access_token: 'dummy-token',
        token_type: 'Bearer',
        expires_in: 3600,
        identity: {
          auth_user_id: 'dummy-user-6100001',
          associate_id: '6100001',
          application_roles: ['admin', 'manager', 'associate'],
        },
      },
    });
    await controller.submit();
    expect(controller.getState().stage).toBe('company-auth');
  });

  it('keeps inputs after cancelling company authentication', () => {
    const controller = createActivationController('http://127.0.0.1:3001/v1', {
      email: 'sophie.taylor@example.com',
      associateId: '6100004',
    });
    controller.cancelCompanyAuth();
    expect(controller.getState()).toEqual({
      email: 'sophie.taylor@example.com',
      associateId: '6100004',
      stage: 'identity',
      error: 'Company authentication was cancelled. Your inputs are unchanged.',
    });
  });

  it('clears action errors and allows subscribers to observe state', () => {
    const controller = createActivationController('http://127.0.0.1:3001/v1');
    const states: string[] = [];
    const unsubscribe = controller.subscribe((state) => states.push(state.stage));
    controller.setEmail('grace.wilson@example.com');
    controller.setAssociateId('6100006');
    controller.cancelCompanyAuth();
    controller.clearError();
    unsubscribe();
    expect(states).toContain('identity');
  });
});
