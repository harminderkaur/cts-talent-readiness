export type AppRole = 'associate' | 'manager' | 'admin';
export type Workspace = 'profile' | 'team' | 'admin';

export interface AppIdentity {
  auth_user_id: string;
  associate_id: string;
  application_roles: AppRole[];
}

export function rolesForIdentity(identity: AppIdentity): Workspace[] {
  const workspaces: Workspace[] = [];
  if (identity.application_roles.includes('associate')) workspaces.push('profile');
  if (identity.application_roles.includes('manager')) workspaces.push('team');
  if (identity.application_roles.includes('admin')) workspaces.push('admin');
  return workspaces;
}

export function canAccessWorkspace(
  identity: AppIdentity | undefined,
  workspace: Workspace,
): boolean {
  return identity ? rolesForIdentity(identity).includes(workspace) : false;
}
