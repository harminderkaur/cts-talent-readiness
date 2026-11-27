export type OnboardingStep = 'personal' | 'skills' | 'review';

export interface OnboardingDraft {
  step: OnboardingStep;
  name: string;
  phone: string;
  address: string;
  noCv: boolean;
  cvName?: string;
  cvSize?: number;
  pendingSkills: Array<{ skillId: string; title: string; description: string }>;
}

const drafts = new Map<string, OnboardingDraft>();

export function getOnboardingDraft(associateId: string, initialName: string): OnboardingDraft {
  const existing = drafts.get(associateId);
  if (existing) return { ...existing };
  const initial: OnboardingDraft = {
    step: 'personal',
    name: initialName,
    phone: '',
    address: '',
    noCv: false,
    pendingSkills: [],
  };
  drafts.set(associateId, initial);
  return { ...initial };
}

export function updateOnboardingDraft(
  associateId: string,
  initialName: string,
  update: Partial<OnboardingDraft>,
): OnboardingDraft {
  const current = getOnboardingDraft(associateId, initialName);
  const next = { ...current, ...update };
  drafts.set(associateId, next);
  return { ...next };
}

export function clearOnboardingDraft(associateId?: string): void {
  if (associateId) drafts.delete(associateId);
  else drafts.clear();
}
