import { activateAccount, type ActivationIdentity, type ActivationResult } from '@cts/sdk';

export type ActivationStage = 'identity' | 'pending' | 'company-auth';

export interface ActivationControllerState {
  email: string;
  associateId: string;
  stage: ActivationStage;
  error?: string;
}

export function createActivationController(
  baseUrl: string,
  initial: ActivationIdentity = { email: '', associateId: '' },
) {
  let state: ActivationControllerState = {
    email: initial.email,
    associateId: initial.associateId,
    stage: 'identity',
  };

  const listeners = new Set<(state: ActivationControllerState) => void>();
  const emit = () => listeners.forEach((listener) => listener({ ...state }));

  return {
    getState: () => ({ ...state }),
    subscribe: (listener: (state: ActivationControllerState) => void) => {
      listeners.add(listener);
      listener({ ...state });
      return () => {
        listeners.delete(listener);
      };
    },
    setEmail: (email: string) => {
      state = { ...state, email, error: undefined };
      emit();
    },
    setAssociateId: (associateId: string) => {
      state = { ...state, associateId, error: undefined };
      emit();
    },
    clearError: () => {
      state = { ...state, error: undefined };
      emit();
    },
    submit: async (): Promise<ActivationResult> => {
      state = { ...state, stage: 'pending', error: undefined };
      emit();
      const result = await activateAccount(baseUrl, {
        email: state.email,
        associateId: state.associateId,
      });
      if (result.ok) {
        state = { ...state, stage: 'company-auth', error: undefined };
      } else {
        state = { ...state, stage: 'identity', error: result.error.message };
      }
      emit();
      return result;
    },
    cancelCompanyAuth: () => {
      state = {
        ...state,
        stage: 'identity',
        error: 'Company authentication was cancelled. Your inputs are unchanged.',
      };
      emit();
    },
  };
}
