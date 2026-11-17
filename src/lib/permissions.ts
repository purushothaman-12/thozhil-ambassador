/**
 * Thozhil Platform - Role-Based Access Control (RBAC) & Permissions
 */

export const Role = {
  STUDENT: 'STUDENT',
  AMBASSADOR: 'AMBASSADOR',
  MENTOR: 'MENTOR',
  COLLEGE_ADMIN: 'COLLEGE_ADMIN',
  PROGRAM_ADMIN: 'PROGRAM_ADMIN',
  SUPER_ADMIN: 'SUPER_ADMIN',
} as const;

export type Role = (typeof Role)[keyof typeof Role];

/**
 * Numeric hierarchy values for role escalation checks and comparisons.
 */
export const ROLE_HIERARCHY: Record<Role, number> = {
  [Role.STUDENT]: 10,
  [Role.AMBASSADOR]: 20,
  [Role.MENTOR]: 30,
  [Role.COLLEGE_ADMIN]: 40,
  [Role.PROGRAM_ADMIN]: 50,
  [Role.SUPER_ADMIN]: 60,
};

/**
 * Granular platform permissions for all system actions.
 */
export const Permissions = {
  // Users & Profiles
  USERS_READ: 'users:read',
  USERS_READ_SELF: 'users:read:self',
  USERS_UPDATE_SELF: 'users:update:self',
  USERS_MANAGE: 'users:manage',
  USERS_MANAGE_COLLEGE: 'users:manage:college',
  USERS_CHANGE_ROLE: 'users:change_role',
  USERS_EXPORT: 'users:export',

  // Tasks
  TASKS_READ: 'tasks:read',
  TASKS_CREATE: 'tasks:create',
  TASKS_UPDATE: 'tasks:update',
  TASKS_DELETE: 'tasks:delete',
  TASKS_PUBLISH: 'tasks:publish',
  TASKS_ASSIGN_COLLEGE: 'tasks:assign_college',

  // Task Submissions & Reviews
  SUBMISSIONS_CREATE: 'submissions:create',
  SUBMISSIONS_READ_SELF: 'submissions:read:self',
  SUBMISSIONS_READ_COLLEGE: 'submissions:read:college',
  SUBMISSIONS_READ_ALL: 'submissions:read:all',
  SUBMISSIONS_REVIEW: 'submissions:review',
  SUBMISSIONS_DELETE: 'submissions:delete',

  // Campaigns & Categories
  CAMPAIGNS_READ: 'campaigns:read',
  CAMPAIGNS_MANAGE: 'campaigns:manage',

  // Points & Badges
  POINTS_READ_SELF: 'points:read:self',
  POINTS_READ_COLLEGE: 'points:read:college',
  POINTS_READ_ALL: 'points:read:all',
  POINTS_ADJUST: 'points:adjust',
  BADGES_READ: 'badges:read',
  BADGES_MANAGE: 'badges:manage',
  BADGES_AWARD: 'badges:award',

  // Leaderboard
  LEADERBOARD_READ: 'leaderboard:read',
  LEADERBOARD_MANAGE: 'leaderboard:manage',

  // Events & Registrations
  EVENTS_READ: 'events:read',
  EVENTS_REGISTER: 'events:register',
  EVENTS_MANAGE: 'events:manage',
  EVENTS_MANAGE_COLLEGE: 'events:manage:college',
  EVENTS_ATTENDANCE: 'events:attendance',

  // Certificates
  CERTIFICATES_READ_SELF: 'certificates:read:self',
  CERTIFICATES_VERIFY: 'certificates:verify',
  CERTIFICATES_ISSUE: 'certificates:issue',
  CERTIFICATES_REVOKE: 'certificates:revoke',

  // Colleges & Departments
  COLLEGES_READ: 'colleges:read',
  COLLEGES_MANAGE: 'colleges:manage',
  DEPARTMENTS_MANAGE: 'departments:manage',

  // Campus Ambassadors
  AMBASSADOR_DASHBOARD: 'ambassador:dashboard',
  AMBASSADOR_INVITE: 'ambassador:invite',
  AMBASSADOR_ANALYTICS: 'ambassador:analytics',

  // Admin & System
  ADMIN_ACCESS: 'admin:access',
  AUDIT_LOGS_READ: 'audit_logs:read',
  SYSTEM_SETTINGS_READ: 'system_settings:read',
  SYSTEM_SETTINGS_MANAGE: 'system_settings:manage',
  DATA_REQUESTS_MANAGE: 'data_requests:manage',
  SUPPORT_TICKETS_READ_SELF: 'support_tickets:read:self',
  SUPPORT_TICKETS_MANAGE: 'support_tickets:manage',
  SUPPORT_TICKETS_RESPOND: 'support_tickets:respond',
} as const;

export type Permission = (typeof Permissions)[keyof typeof Permissions];

const ALL_PERMISSIONS = Object.values(Permissions) as Permission[];

const STUDENT_PERMISSIONS: Permission[] = [
  Permissions.USERS_READ_SELF,
  Permissions.USERS_UPDATE_SELF,
  Permissions.TASKS_READ,
  Permissions.SUBMISSIONS_CREATE,
  Permissions.SUBMISSIONS_READ_SELF,
  Permissions.CAMPAIGNS_READ,
  Permissions.POINTS_READ_SELF,
  Permissions.BADGES_READ,
  Permissions.LEADERBOARD_READ,
  Permissions.EVENTS_READ,
  Permissions.EVENTS_REGISTER,
  Permissions.CERTIFICATES_READ_SELF,
  Permissions.CERTIFICATES_VERIFY,
  Permissions.COLLEGES_READ,
  Permissions.SUPPORT_TICKETS_READ_SELF,
];

const AMBASSADOR_PERMISSIONS: Permission[] = [
  ...STUDENT_PERMISSIONS,
  Permissions.AMBASSADOR_DASHBOARD,
  Permissions.AMBASSADOR_INVITE,
  Permissions.AMBASSADOR_ANALYTICS,
  Permissions.SUBMISSIONS_READ_COLLEGE,
  Permissions.POINTS_READ_COLLEGE,
];

const MENTOR_PERMISSIONS: Permission[] = [
  ...STUDENT_PERMISSIONS,
  Permissions.SUBMISSIONS_READ_ALL,
  Permissions.SUBMISSIONS_REVIEW,
  Permissions.POINTS_READ_ALL,
  Permissions.SUPPORT_TICKETS_RESPOND,
];

const COLLEGE_ADMIN_PERMISSIONS: Permission[] = [
  Permissions.ADMIN_ACCESS,
  Permissions.USERS_READ,
  Permissions.USERS_READ_SELF,
  Permissions.USERS_UPDATE_SELF,
  Permissions.USERS_MANAGE_COLLEGE,
  Permissions.TASKS_READ,
  Permissions.TASKS_CREATE,
  Permissions.TASKS_UPDATE,
  Permissions.TASKS_ASSIGN_COLLEGE,
  Permissions.SUBMISSIONS_READ_COLLEGE,
  Permissions.SUBMISSIONS_REVIEW,
  Permissions.CAMPAIGNS_READ,
  Permissions.POINTS_READ_COLLEGE,
  Permissions.BADGES_READ,
  Permissions.LEADERBOARD_READ,
  Permissions.EVENTS_READ,
  Permissions.EVENTS_REGISTER,
  Permissions.EVENTS_MANAGE_COLLEGE,
  Permissions.EVENTS_ATTENDANCE,
  Permissions.CERTIFICATES_READ_SELF,
  Permissions.CERTIFICATES_VERIFY,
  Permissions.COLLEGES_READ,
  Permissions.DEPARTMENTS_MANAGE,
  Permissions.SUPPORT_TICKETS_READ_SELF,
  Permissions.SUPPORT_TICKETS_RESPOND,
];

const PROGRAM_ADMIN_PERMISSIONS: Permission[] = [
  Permissions.ADMIN_ACCESS,
  Permissions.USERS_READ,
  Permissions.USERS_READ_SELF,
  Permissions.USERS_UPDATE_SELF,
  Permissions.USERS_MANAGE,
  Permissions.USERS_MANAGE_COLLEGE,
  Permissions.USERS_EXPORT,
  Permissions.TASKS_READ,
  Permissions.TASKS_CREATE,
  Permissions.TASKS_UPDATE,
  Permissions.TASKS_DELETE,
  Permissions.TASKS_PUBLISH,
  Permissions.TASKS_ASSIGN_COLLEGE,
  Permissions.SUBMISSIONS_CREATE,
  Permissions.SUBMISSIONS_READ_SELF,
  Permissions.SUBMISSIONS_READ_COLLEGE,
  Permissions.SUBMISSIONS_READ_ALL,
  Permissions.SUBMISSIONS_REVIEW,
  Permissions.SUBMISSIONS_DELETE,
  Permissions.CAMPAIGNS_READ,
  Permissions.CAMPAIGNS_MANAGE,
  Permissions.POINTS_READ_SELF,
  Permissions.POINTS_READ_COLLEGE,
  Permissions.POINTS_READ_ALL,
  Permissions.POINTS_ADJUST,
  Permissions.BADGES_READ,
  Permissions.BADGES_MANAGE,
  Permissions.BADGES_AWARD,
  Permissions.LEADERBOARD_READ,
  Permissions.LEADERBOARD_MANAGE,
  Permissions.EVENTS_READ,
  Permissions.EVENTS_REGISTER,
  Permissions.EVENTS_MANAGE,
  Permissions.EVENTS_MANAGE_COLLEGE,
  Permissions.EVENTS_ATTENDANCE,
  Permissions.CERTIFICATES_READ_SELF,
  Permissions.CERTIFICATES_VERIFY,
  Permissions.CERTIFICATES_ISSUE,
  Permissions.CERTIFICATES_REVOKE,
  Permissions.COLLEGES_READ,
  Permissions.COLLEGES_MANAGE,
  Permissions.DEPARTMENTS_MANAGE,
  Permissions.AMBASSADOR_DASHBOARD,
  Permissions.AMBASSADOR_INVITE,
  Permissions.AMBASSADOR_ANALYTICS,
  Permissions.AUDIT_LOGS_READ,
  Permissions.SYSTEM_SETTINGS_READ,
  Permissions.DATA_REQUESTS_MANAGE,
  Permissions.SUPPORT_TICKETS_READ_SELF,
  Permissions.SUPPORT_TICKETS_MANAGE,
  Permissions.SUPPORT_TICKETS_RESPOND,
];

const SUPER_ADMIN_PERMISSIONS: Permission[] = [...ALL_PERMISSIONS];

/**
 * Granular RBAC permission matrix mapping Role enum to action permissions.
 */
export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  [Role.STUDENT]: Object.freeze(STUDENT_PERMISSIONS),
  [Role.AMBASSADOR]: Object.freeze(AMBASSADOR_PERMISSIONS),
  [Role.MENTOR]: Object.freeze(MENTOR_PERMISSIONS),
  [Role.COLLEGE_ADMIN]: Object.freeze(COLLEGE_ADMIN_PERMISSIONS),
  [Role.PROGRAM_ADMIN]: Object.freeze(PROGRAM_ADMIN_PERMISSIONS),
  [Role.SUPER_ADMIN]: Object.freeze(SUPER_ADMIN_PERMISSIONS),
};

/**
 * Custom error thrown when an authenticated user lacks permission for an operation.
 */
export class ForbiddenError extends Error {
  public readonly statusCode = 403;
  public readonly code = 'FORBIDDEN';

  constructor(
    message: string = 'Access forbidden: Insufficient permissions to perform this action.'
  ) {
    super(message);
    this.name = 'ForbiddenError';
    Object.setPrototypeOf(this, ForbiddenError.prototype);
  }
}

/**
 * Custom error thrown when an unauthenticated user attempts an authorized action.
 */
export class UnauthorizedError extends Error {
  public readonly statusCode = 401;
  public readonly code = 'UNAUTHORIZED';

  constructor(message: string = 'Authentication required.') {
    super(message);
    this.name = 'UnauthorizedError';
    Object.setPrototypeOf(this, UnauthorizedError.prototype);
  }
}

/**
 * Type guard to check if a string is a valid Role.
 */
export function isValidRole(role: unknown): role is Role {
  return typeof role === 'string' && role in ROLE_PERMISSIONS;
}

/**
 * Returns all assigned permissions for a given role.
 */
export function getRolePermissions(role: Role | string | undefined | null): Permission[] {
  if (!role || !isValidRole(role)) {
    return [];
  }
  return [...ROLE_PERMISSIONS[role]];
}

/**
 * Checks whether a given role holds a specific permission.
 * SUPER_ADMIN role automatically bypasses all permission checks.
 */
export function hasPermission(
  role: Role | string | undefined | null,
  permission: Permission
): boolean {
  if (!role || !isValidRole(role)) {
    return false;
  }
  if (role === Role.SUPER_ADMIN) {
    return true;
  }
  const permissions = ROLE_PERMISSIONS[role];
  return permissions.includes(permission);
}

/**
 * Checks whether a given role holds ALL of the specified permissions.
 */
export function hasAllPermissions(
  role: Role | string | undefined | null,
  permissions: Permission[]
): boolean {
  return permissions.every((p) => hasPermission(role, p));
}

/**
 * Checks whether a given role holds AT LEAST ONE of the specified permissions.
 */
export function hasAnyPermission(
  role: Role | string | undefined | null,
  permissions: Permission[]
): boolean {
  return permissions.some((p) => hasPermission(role, p));
}

/**
 * Asserts that the role has the required permission; throws ForbiddenError otherwise.
 */
export function assertPermission(
  role: Role | string | undefined | null,
  permission: Permission
): void {
  if (!role) {
    throw new UnauthorizedError();
  }
  if (!hasPermission(role, permission)) {
    throw new ForbiddenError(
      `Permission denied: Missing '${permission}' required for role '${role}'.`
    );
  }
}

/**
 * Asserts that the role has ALL required permissions.
 */
export function assertAllPermissions(
  role: Role | string | undefined | null,
  permissions: Permission[]
): void {
  if (!role) {
    throw new UnauthorizedError();
  }
  for (const perm of permissions) {
    assertPermission(role, perm);
  }
}

/**
 * Asserts that the role has AT LEAST ONE of the specified permissions.
 */
export function assertAnyPermission(
  role: Role | string | undefined | null,
  permissions: Permission[]
): void {
  if (!role) {
    throw new UnauthorizedError();
  }
  if (!hasAnyPermission(role, permissions)) {
    throw new ForbiddenError(
      `Permission denied: Requires at least one of [${permissions.join(', ')}].`
    );
  }
}

/**
 * Checks if a user's role matches the required role, or is included in a list of allowed roles.
 */
export function checkRole(
  userRole: Role | string | undefined | null,
  requiredRole: Role | readonly Role[]
): boolean {
  if (!userRole || !isValidRole(userRole)) {
    return false;
  }
  if (Array.isArray(requiredRole)) {
    return requiredRole.includes(userRole);
  }
  return userRole === requiredRole;
}

/**
 * Asserts that a user has one of the required roles; throws ForbiddenError otherwise.
 */
export function assertRole(
  userRole: Role | string | undefined | null,
  requiredRole: Role | readonly Role[]
): void {
  if (!userRole) {
    throw new UnauthorizedError();
  }
  if (!checkRole(userRole, requiredRole)) {
    const expected = Array.isArray(requiredRole)
      ? requiredRole.join(' | ')
      : requiredRole;
    throw new ForbiddenError(
      `Role restricted: Required role [${expected}], got '${userRole}'.`
    );
  }
}

/**
 * Compares two roles based on the platform's hierarchy level.
 * Returns true if userRole meets or exceeds minimumRole.
 */
export function isRoleAtLeast(
  userRole: Role | string | undefined | null,
  minimumRole: Role
): boolean {
  if (!userRole || !isValidRole(userRole)) {
    return false;
  }
  return (ROLE_HIERARCHY[userRole] ?? 0) >= (ROLE_HIERARCHY[minimumRole] ?? 0);
}
