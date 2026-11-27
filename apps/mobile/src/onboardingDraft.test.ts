import { clearOnboardingDraft, getOnboardingDraft, updateOnboardingDraft } from './onboardingDraft';

describe('onboarding draft session lifecycle', () => {
  beforeEach(() => clearOnboardingDraft());

  it('saves and resumes step data for one fictional account in the current process', () => {
    updateOnboardingDraft('6100001', 'Alex Morgan', {
      step: 'skills',
      phone: '+61000000000',
      address: 'Melbourne',
    });

    expect(getOnboardingDraft('6100001', 'Alex Morgan')).toMatchObject({
      step: 'skills',
      name: 'Alex Morgan',
      phone: '+61000000000',
      address: 'Melbourne',
    });
    expect(getOnboardingDraft('6100009', 'Noah Williams').phone).toBe('');
  });

  it('clears only the requested account or all drafts at process reset', () => {
    updateOnboardingDraft('6100001', 'Alex Morgan', { step: 'review' });
    updateOnboardingDraft('6100009', 'Noah Williams', { step: 'skills' });

    clearOnboardingDraft('6100001');
    expect(getOnboardingDraft('6100001', 'Alex Morgan').step).toBe('personal');
    expect(getOnboardingDraft('6100009', 'Noah Williams').step).toBe('skills');

    clearOnboardingDraft();
    expect(getOnboardingDraft('6100009', 'Noah Williams').step).toBe('personal');
  });
});
