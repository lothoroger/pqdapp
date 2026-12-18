import { AuthAPI } from 'lanl-weblogin-oauth2';

// System Roles
export function IS_SUPER_ADMIN() {
  return AuthAPI.user.roles.includes(AuthAPI.ROLES.systemRoles['Super Admin']);
}

export function IS_DEV() {
  return AuthAPI.user.roles.includes(AuthAPI.ROLES.systemRoles.developer);
}

export function IS_CURRENT_USER(z_number) {
  return z_number === AuthAPI.user.z_number;
}

// ExH & Acceptance Roles
export function IS_EXH_ADMIN() {
  return IS_SUPER_ADMIN() || AuthAPI.user.roles.includes(AuthAPI.ROLES.exHRoles['ExhibitH & Accept Admin']);
}

export function IS_TSME() {
  return IS_EXH_ADMIN() || AuthAPI.user.roles.includes('tsme');
}

// Form 2033 Roles
export function IS_F2033_ADMIN() {
  return IS_SUPER_ADMIN() || AuthAPI.user.roles.includes(AuthAPI.ROLES.f2033Roles['F2033 Admin']);
}

export function IS_F2033_EDITOR() {
  return IS_F2033_ADMIN() || IS_SUPER_ADMIN() || AuthAPI.user.roles.includes(AuthAPI.ROLES.f2033Roles['F2033 Editor']);
}

export function IS_SME() {
  return IS_F2033_EDITOR() || AuthAPI.user.roles.includes(AuthAPI.ROLES.f2033Roles['SQA-SME']);
}
