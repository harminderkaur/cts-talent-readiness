import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';
import { activateAccount, type ActivationAuthResponse } from '@cts/sdk';
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { resolveRuntimeSettings, type RuntimeEnvironment } from './config';
import { canAccessWorkspace, type AppIdentity, type AppRole } from './access';
import { clearOnboardingDraft } from './onboardingDraft';
import { fetchRuntimeConfig, type RuntimeConfig } from './runtimeConfig';

export type AppScreen = 'startup' | 'login' | 'portal' | 'onboarding' | 'profile';

export interface AppProfile {
  associate_id: string;
  associate_name: string;
  associate_email: string;
  associate_role: string;
  location: string;
  associate_manager: string | null;
  associate_status: { status: string };
  skills: Array<{
    skill_id: string;
    title: string;
    description: string;
    expertise: string;
    years_of_experience: number;
    last_used: string;
    approval_status: string;
    evidence: { name: string; file_id: string } | null;
  }>;
}

export interface AppAssignment {
  learning_assignment_id: string;
  subject: string;
  status: string;
  status_percentage: number;
  date_due: string;
  certificate_required: boolean;
}

export interface AppApproval {
  approval_request_id: string;
  request_type: string;
  associate_id: string;
  skill_id: string;
  status: string;
  date_submitted: string;
  rejection_reason: string | null;
}

export interface AppAdminUser {
  associate_id: string;
  associate_name: string;
  associate_email: string;
  application_roles: AppRole[];
}

export interface AppSessionState {
  screen: AppScreen;
  loading: boolean;
  hasSavedSession: boolean;
  biometricAvailable?: boolean;
  onboardingComplete?: boolean;
  error?: string;
  identity?: AppIdentity;
  profile?: AppProfile;
  team?: AppProfile[];
  assignments?: AppAssignment[];
  approvals?: AppApproval[];
  adminUsers?: AppAdminUser[];
  config?: RuntimeConfig;
  pendingAuth?: ActivationAuthResponse;
}

interface AppSessionContextValue {
  state: AppSessionState;
  retryStartup: () => void;
  activate: (email: string, associateId: string) => Promise<boolean>;
  cancelPortal: () => void;
  continueFromPortal: () => Promise<boolean>;
  unlockSession: () => Promise<boolean>;
  saveOnboardingDraft: () => void;
  resumeOnboarding: () => void;
  finishOnboarding: () => void;
  logout: () => Promise<boolean>;
}

const SESSION_KEY = 'cts-talent-readiness.demo-session.v1';
const AppSessionContext = createContext<AppSessionContextValue | null>(null);

class ApiResponseError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'ApiResponseError';
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseIdentity(value: unknown): AppIdentity {
  if (
    !isRecord(value) ||
    typeof value.auth_user_id !== 'string' ||
    typeof value.associate_id !== 'string' ||
    !Array.isArray(value.application_roles) ||
    !value.application_roles.every(
      (role): role is AppRole => role === 'associate' || role === 'manager' || role === 'admin',
    )
  ) {
    throw new Error('The server returned an invalid identity.');
  }
  return {
    auth_user_id: value.auth_user_id,
    associate_id: value.associate_id,
    application_roles: value.application_roles,
  };
}

function parsePageItems<T>(value: unknown, parseItem: (item: unknown) => T): T[] {
  if (!isRecord(value) || !Array.isArray(value.items)) {
    throw new Error('The server returned an invalid list response.');
  }
  return value.items.map(parseItem);
}

function parseAssignment(value: unknown): AppAssignment {
  if (
    !isRecord(value) ||
    typeof value.learning_assignment_id !== 'string' ||
    typeof value.subject !== 'string' ||
    typeof value.status !== 'string' ||
    typeof value.status_percentage !== 'number' ||
    value.status_percentage < 0 ||
    value.status_percentage > 100 ||
    typeof value.date_due !== 'string' ||
    typeof value.certificate_required !== 'boolean'
  ) {
    throw new Error('The server returned an invalid learning assignment.');
  }
  return {
    learning_assignment_id: value.learning_assignment_id,
    subject: value.subject,
    status: value.status,
    status_percentage: value.status_percentage,
    date_due: value.date_due,
    certificate_required: value.certificate_required,
  };
}

function parseApproval(value: unknown): AppApproval {
  if (
    !isRecord(value) ||
    typeof value.approval_request_id !== 'string' ||
    typeof value.request_type !== 'string' ||
    typeof value.associate_id !== 'string' ||
    typeof value.skill_id !== 'string' ||
    typeof value.status !== 'string' ||
    typeof value.date_submitted !== 'string' ||
    !(typeof value.rejection_reason === 'string' || value.rejection_reason === null)
  ) {
    throw new Error('The server returned an invalid approval request.');
  }
  return {
    approval_request_id: value.approval_request_id,
    request_type: value.request_type,
    associate_id: value.associate_id,
    skill_id: value.skill_id,
    status: value.status,
    date_submitted: value.date_submitted,
    rejection_reason: value.rejection_reason,
  };
}

function parseAdminUser(value: unknown): AppAdminUser {
  if (
    !isRecord(value) ||
    typeof value.associate_id !== 'string' ||
    typeof value.associate_name !== 'string' ||
    typeof value.associate_email !== 'string' ||
    !Array.isArray(value.application_roles) ||
    !value.application_roles.every(
      (role): role is AppRole => role === 'associate' || role === 'manager' || role === 'admin',
    )
  ) {
    throw new Error('The server returned an invalid admin user.');
  }
  return {
    associate_id: value.associate_id,
    associate_name: value.associate_name,
    associate_email: value.associate_email,
    application_roles: value.application_roles,
  };
}

function parseProfile(value: unknown): AppProfile {
  if (
    !isRecord(value) ||
    typeof value.associate_id !== 'string' ||
    typeof value.associate_name !== 'string' ||
    typeof value.associate_email !== 'string' ||
    typeof value.associate_role !== 'string' ||
    typeof value.location !== 'string' ||
    !(typeof value.associate_manager === 'string' || value.associate_manager === null) ||
    !isRecord(value.associate_status) ||
    typeof value.associate_status.status !== 'string' ||
    !Array.isArray(value.skills)
  ) {
    throw new Error('The server returned an invalid associate profile.');
  }

  const skills = value.skills.map((skill) => {
    if (
      !isRecord(skill) ||
      typeof skill.skill_id !== 'string' ||
      typeof skill.title !== 'string' ||
      typeof skill.description !== 'string' ||
      typeof skill.expertise !== 'string' ||
      typeof skill.years_of_experience !== 'number' ||
      skill.years_of_experience < 0 ||
      skill.years_of_experience > 60 ||
      typeof skill.last_used !== 'string' ||
      typeof skill.approval_status !== 'string' ||
      !(skill.evidence === null || isRecord(skill.evidence))
    ) {
      throw new Error('The server returned an invalid skill.');
    }
    const evidence =
      skill.evidence &&
      isRecord(skill.evidence) &&
      typeof skill.evidence.file_id === 'string' &&
      typeof skill.evidence.name === 'string'
        ? { file_id: skill.evidence.file_id, name: skill.evidence.name }
        : null;
    return {
      skill_id: skill.skill_id,
      title: skill.title,
      description: skill.description,
      expertise: skill.expertise,
      years_of_experience: skill.years_of_experience,
      last_used: skill.last_used,
      approval_status: skill.approval_status,
      evidence,
    };
  });

  return {
    associate_id: value.associate_id,
    associate_name: value.associate_name,
    associate_email: value.associate_email,
    associate_role: value.associate_role,
    location: value.location,
    associate_manager: value.associate_manager,
    associate_status: { status: value.associate_status.status },
    skills,
  };
}

async function getJson<T>(
  baseUrl: string,
  path: string,
  token?: string,
  fetchImpl: typeof fetch = fetch,
): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);
  try {
    const response = await fetchImpl(`${baseUrl}${path}`, {
      headers: {
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      signal: controller.signal,
    });
    let payload: unknown;
    try {
      payload = await response.json();
    } catch {
      throw new Error('The server returned an unreadable response.');
    }
    if (!response.ok) {
      const error = isRecord(payload) && isRecord(payload.error) ? payload.error : undefined;
      throw new ApiResponseError(
        typeof error?.message === 'string'
          ? error.message
          : `The request failed (${response.status}).`,
        response.status,
      );
    }
    return payload as T;
  } finally {
    clearTimeout(timeout);
  }
}

async function loadWorkspaceData(baseUrl: string, token: string, identity: AppIdentity) {
  const [team, assignments, approvals, adminUsers] = await Promise.all([
    identity.application_roles.includes('manager')
      ? getJson<unknown>(baseUrl, '/team', token).then((value) =>
          parsePageItems(value, parseProfile),
        )
      : Promise.resolve([]),
    identity.application_roles.includes('associate')
      ? getJson<unknown>(baseUrl, '/me/assignments', token).then((value) =>
          parsePageItems(value, parseAssignment),
        )
      : Promise.resolve([]),
    identity.application_roles.includes('manager') || identity.application_roles.includes('admin')
      ? getJson<unknown>(baseUrl, '/approvals?status=pending', token).then((value) =>
          parsePageItems(value, parseApproval),
        )
      : Promise.resolve([]),
    identity.application_roles.includes('admin')
      ? getJson<unknown>(baseUrl, '/admin/users', token).then((value) =>
          parsePageItems(value, parseAdminUser),
        )
      : Promise.resolve([]),
  ]);
  return { team, assignments, approvals, adminUsers };
}

export function AppSessionProvider({ children }: React.PropsWithChildren) {
  const [state, setState] = useState<AppSessionState>({
    screen: 'startup',
    loading: true,
    hasSavedSession: false,
  });
  const [apiBaseUrl, setApiBaseUrl] = useState<string>();
  const bootstrap = useRef<Promise<void> | null>(null);

  const start = useCallback(async () => {
    setState((current) => ({ ...current, loading: true, error: undefined, screen: 'startup' }));
    try {
      const environment: RuntimeEnvironment = {
        EXPO_PUBLIC_APP_ENV: process.env.EXPO_PUBLIC_APP_ENV,
        EXPO_PUBLIC_API_BASE_URL: process.env.EXPO_PUBLIC_API_BASE_URL,
      };
      const settings = resolveRuntimeSettings(
        Platform.OS === 'android' ? 'android' : Platform.OS === 'web' ? 'web' : 'ios',
        environment,
        __DEV__,
      );
      if (settings.environment === 'production') {
        throw new Error('Production startup requires the SDK pinned ConfigManager transport.');
      }
      const config = await fetchRuntimeConfig(settings.configUrl);
      setApiBaseUrl(settings.apiBaseUrl);
      const savedToken = await SecureStore.getItemAsync(SESSION_KEY);
      const biometricAvailable =
        Platform.OS !== 'web' &&
        (await LocalAuthentication.hasHardwareAsync()) &&
        (await LocalAuthentication.isEnrolledAsync());
      setState({
        screen: 'login',
        loading: false,
        hasSavedSession: Boolean(savedToken),
        biometricAvailable,
        config,
      });
    } catch (error) {
      setState({
        screen: 'startup',
        loading: false,
        hasSavedSession: false,
        error: error instanceof Error ? error.message : 'Startup could not be completed.',
      });
    }
  }, []);

  useEffect(() => {
    if (!bootstrap.current) bootstrap.current = start();
  }, [start]);

  const retryStartup = useCallback(() => {
    bootstrap.current = start();
  }, [start]);

  const activate = useCallback(
    async (email: string, associateId: string) => {
      if (!apiBaseUrl) {
        setState((current) => ({
          ...current,
          loading: false,
          error: 'Startup configuration is not ready.',
        }));
        return false;
      }
      setState((current) => ({ ...current, loading: true, error: undefined }));
      const result = await activateAccount(apiBaseUrl, { email, associateId });
      if (!result.ok) {
        setState((current) => ({ ...current, loading: false, error: result.error.message }));
        return false;
      }
      setState((current) => ({
        ...current,
        screen: 'portal',
        loading: false,
        pendingAuth: result.auth,
        error: undefined,
      }));
      return true;
    },
    [apiBaseUrl],
  );

  const cancelPortal = useCallback(() => {
    setState((current) => ({
      ...current,
      screen: 'login',
      pendingAuth: undefined,
      loading: false,
      error: 'Company sign-in was cancelled. No session was created.',
    }));
  }, []);

  const establishSession = useCallback(
    async (auth: ActivationAuthResponse) => {
      if (!apiBaseUrl) throw new Error('Startup configuration is not ready.');
      const identity = parseIdentity(await getJson<unknown>(apiBaseUrl, '/me', auth.access_token));
      if (identity.associate_id !== auth.identity.associate_id) {
        throw new Error('The verified identity does not match the activation request.');
      }
      const profile = parseProfile(
        await getJson<unknown>(apiBaseUrl, '/me/profile', auth.access_token),
      );
      if (profile.associate_id !== identity.associate_id) {
        throw new Error('The profile does not match the verified identity.');
      }
      const workspaceData = await loadWorkspaceData(apiBaseUrl, auth.access_token, identity);
      const needsOnboarding = canAccessWorkspace(identity, 'profile');
      await SecureStore.setItemAsync(SESSION_KEY, auth.access_token);
      setState((current) => ({
        ...current,
        screen: needsOnboarding ? 'onboarding' : 'profile',
        loading: false,
        hasSavedSession: true,
        onboardingComplete: !needsOnboarding,
        pendingAuth: undefined,
        identity,
        profile,
        ...workspaceData,
        error: undefined,
      }));
    },
    [apiBaseUrl],
  );

  const continueFromPortal = useCallback(async () => {
    const auth = state.pendingAuth;
    if (!auth) {
      setState((current) => ({
        ...current,
        error: 'There is no pending demo sign-in to continue.',
      }));
      return false;
    }
    setState((current) => ({ ...current, loading: true, error: undefined }));
    try {
      await establishSession(auth);
      return true;
    } catch (error) {
      setState((current) => ({
        ...current,
        screen: 'portal',
        loading: false,
        error: error instanceof Error ? error.message : 'Demo sign-in could not be completed.',
      }));
      return false;
    }
  }, [establishSession, state.pendingAuth]);

  const unlockSession = useCallback(async () => {
    if (
      !state.hasSavedSession ||
      !state.biometricAvailable ||
      !apiBaseUrl ||
      Platform.OS === 'web'
    ) {
      return false;
    }
    setState((current) => ({ ...current, loading: true, error: undefined }));
    try {
      const prompt = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Unlock your Talent Readiness session',
        cancelLabel: 'Cancel',
      });
      if (!prompt.success) {
        setState((current) => ({
          ...current,
          screen: 'login',
          loading: false,
          error:
            prompt.error === 'user_cancel'
              ? 'Biometric sign-in was cancelled.'
              : 'Biometric sign-in was not completed.',
        }));
        return false;
      }
      const token = await SecureStore.getItemAsync(SESSION_KEY);
      if (!token) {
        setState((current) => ({
          ...current,
          screen: 'login',
          loading: false,
          hasSavedSession: false,
          error: 'Saved session is unavailable. Sign in again.',
        }));
        return false;
      }
      const identity = parseIdentity(await getJson<unknown>(apiBaseUrl, '/me', token));
      const profile = parseProfile(await getJson<unknown>(apiBaseUrl, '/me/profile', token));
      const workspaceData = await loadWorkspaceData(apiBaseUrl, token, identity);
      const needsOnboarding = canAccessWorkspace(identity, 'profile');
      setState((current) => ({
        ...current,
        screen: needsOnboarding ? 'onboarding' : 'profile',
        loading: false,
        onboardingComplete: !needsOnboarding,
        identity,
        profile,
        ...workspaceData,
        error: undefined,
      }));
      return true;
    } catch (error) {
      if (error instanceof ApiResponseError && error.status === 401) {
        try {
          await SecureStore.deleteItemAsync(SESSION_KEY);
        } catch (storageError) {
          setState((current) => ({
            ...current,
            screen: 'login',
            loading: false,
            error:
              storageError instanceof Error
                ? storageError.message
                : 'The expired session could not be removed from this device.',
          }));
          return false;
        }
        setState((current) => ({
          ...current,
          screen: 'login',
          loading: false,
          hasSavedSession: false,
          error: 'Your saved session expired. Sign in again.',
        }));
        return false;
      }
      setState((current) => ({
        ...current,
        screen: 'login',
        loading: false,
        error: error instanceof Error ? error.message : 'Session restore failed.',
      }));
      return false;
    }
  }, [apiBaseUrl, state.hasSavedSession]);

  const saveOnboardingDraft = useCallback(() => {
    setState((current) => ({
      ...current,
      screen: 'profile',
      onboardingComplete: false,
      error: undefined,
    }));
  }, []);

  const resumeOnboarding = useCallback(() => {
    setState((current) => ({ ...current, screen: 'onboarding', error: undefined }));
  }, []);

  const finishOnboarding = useCallback(() => {
    setState((current) => ({
      ...current,
      screen: 'profile',
      onboardingComplete: true,
      error: undefined,
    }));
  }, []);

  const logout = useCallback(async () => {
    try {
      await SecureStore.deleteItemAsync(SESSION_KEY);
      clearOnboardingDraft(state.identity?.associate_id);
      setState({
        screen: 'login',
        loading: false,
        hasSavedSession: false,
        error: undefined,
        config: state.config,
      });
      return true;
    } catch (error) {
      setState((current) => ({
        ...current,
        error: error instanceof Error ? error.message : 'Local sign-out could not be completed.',
      }));
      return false;
    }
  }, [state.config]);

  const value: AppSessionContextValue = {
    state,
    retryStartup,
    activate,
    cancelPortal,
    continueFromPortal,
    unlockSession,
    saveOnboardingDraft,
    resumeOnboarding,
    finishOnboarding,
    logout,
  };
  return <AppSessionContext.Provider value={value}>{children}</AppSessionContext.Provider>;
}

export function useAppSession(): AppSessionContextValue {
  const value = useContext(AppSessionContext);
  if (!value) throw new Error('useAppSession must be used inside AppSessionProvider.');
  return value;
}
