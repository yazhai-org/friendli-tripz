import { AdminRole } from './roles';

export type Permission =
  | 'dashboard.view'
  | 'enquiry.view'
  | 'enquiry.create'
  | 'enquiry.update'
  | 'enquiry.assign'
  | 'enquiry.notes'
  | 'enquiry.archive'
  | 'booking.view'
  | 'booking.create'
  | 'booking.update'
  | 'booking.delete'
  | 'finance.view'
  | 'finance.manage'
  | 'operations.view'
  | 'operations.manage'
  | 'crm.view'
  | 'crm.manage'
  | 'analytics.view'
  | 'marketing.manage'
  | 'security.view'
  | 'security.manage'
  | 'sysadmin.view'
  | 'sysadmin.manage'
  | 'destination.view'
  | 'destination.create'
  | 'destination.update'
  | 'destination.delete'
  | 'experience.view'
  | 'experience.create'
  | 'experience.update'
  | 'package.view'
  | 'package.create'
  | 'package.update'
  | 'package.delete'
  | 'blog.view'
  | 'blog.publish'
  | 'blog.delete'
  | 'faq.view'
  | 'faq.manage'
  | 'homepage.view'
  | 'homepage.edit'
  | 'testimonial.view'
  | 'testimonial.manage'
  | 'tracker.view'
  | 'tracker.update'
  | 'team.view'
  | 'team.invite'
  | 'team.edit'
  | 'team.delete'
  | 'team.activate'
  | 'team.deactivate'
  | 'team.role_change'
  | 'team.role.change'
  | 'team.department_change'
  | 'team.department.change'
  | 'team.transfer_ownership'
  | 'settings.view'
  | 'settings.manage'
  | 'audit.view'
  | 'legal.view'
  | 'legal.create'
  | 'legal.update'
  | 'legal.publish'
  | 'legal.acceptance.view'
  | 'legal.grievance.manage';

export const ROLE_PERMISSIONS: Record<AdminRole, Permission[]> = {
  owner: [
    'dashboard.view',
    'enquiry.view',
    'enquiry.create',
    'enquiry.update',
    'enquiry.assign',
    'enquiry.notes',
    'enquiry.archive',
    'booking.view',
    'booking.create',
    'booking.update',
    'booking.delete',
    'finance.view',
    'finance.manage',
    'operations.view',
    'operations.manage',
    'crm.view',
    'crm.manage',
    'analytics.view',
    'marketing.manage',
    'security.view',
    'security.manage',
    'sysadmin.view',
    'sysadmin.manage',
    'destination.view',
    'destination.create',
    'destination.update',
    'destination.delete',
    'experience.view',
    'experience.create',
    'experience.update',
    'package.view',
    'package.create',
    'package.update',
    'package.delete',
    'blog.view',
    'blog.publish',
    'blog.delete',
    'faq.view',
    'faq.manage',
    'homepage.view',
    'homepage.edit',
    'testimonial.view',
    'testimonial.manage',
    'tracker.view',
    'tracker.update',
    'team.view',
    'team.invite',
    'team.edit',
    'team.delete',
    'team.activate',
    'team.deactivate',
    'team.role_change',
    'team.role.change',
    'team.department_change',
    'team.department.change',
    'team.transfer_ownership',
    'settings.view',
    'settings.manage',
    'audit.view',
    'legal.view',
    'legal.create',
    'legal.update',
    'legal.publish',
    'legal.acceptance.view',
    'legal.grievance.manage',
  ],
  admin: [
    'dashboard.view',
    'enquiry.view',
    'enquiry.create',
    'enquiry.update',
    'enquiry.assign',
    'enquiry.notes',
    'enquiry.archive',
    'booking.view',
    'booking.create',
    'booking.update',
    'booking.delete',
    'finance.view',
    'finance.manage',
    'operations.view',
    'operations.manage',
    'crm.view',
    'crm.manage',
    'analytics.view',
    'marketing.manage',
    'security.view',
    'sysadmin.view',
    'destination.view',
    'destination.create',
    'destination.update',
    'destination.delete',
    'experience.view',
    'experience.create',
    'experience.update',
    'package.view',
    'package.create',
    'package.update',
    'package.delete',
    'blog.view',
    'blog.publish',
    'blog.delete',
    'faq.view',
    'faq.manage',
    'homepage.view',
    'homepage.edit',
    'testimonial.view',
    'testimonial.manage',
    'tracker.view',
    'tracker.update',
    'team.view',
    'team.invite',
    'team.edit',
    'team.activate',
    'team.deactivate',
    'team.role_change',
    'team.role.change',
    'team.department_change',
    'team.department.change',
    'settings.view',
    'settings.manage',
    'audit.view',
    'legal.view',
    'legal.create',
    'legal.update',
    'legal.publish',
    'legal.acceptance.view',
    'legal.grievance.manage',
  ],
  operations: [
    'dashboard.view',
    'enquiry.view',
    'enquiry.create',
    'enquiry.update',
    'enquiry.notes',
    'booking.view',
    'booking.create',
    'booking.update',
    'operations.view',
    'operations.manage',
    'destination.view',
    'destination.create',
    'destination.update',
    'experience.view',
    'experience.create',
    'experience.update',
    'package.view',
    'package.create',
    'package.update',
    'tracker.view',
    'tracker.update',
  ],
  support: [
    'dashboard.view',
    'enquiry.view',
    'enquiry.update',
    'enquiry.notes',
    'booking.view',
    'crm.view',
    'operations.view',
    'tracker.view',
    'tracker.update',
  ],
};

// Module path permission mapping (matched longest-prefix-first in hasModuleAccess)
export const MODULE_ACCESS_MAP: Record<string, AdminRole[]> = {
  '/admin': ['owner', 'admin', 'operations', 'support'],
  '/admin/enquiries': ['owner', 'admin', 'operations', 'support'],
  '/admin/bookings': ['owner', 'admin', 'operations', 'support'],
  '/admin/arrivals': ['owner', 'admin', 'operations', 'support'],
  '/admin/calendar': ['owner', 'admin', 'operations', 'support'],
  '/admin/search': ['owner', 'admin', 'operations', 'support'],
  '/admin/departures': ['owner', 'admin', 'operations'],
  '/admin/operations': ['owner', 'admin', 'operations'],
  '/admin/destinations': ['owner', 'admin', 'operations'],
  '/admin/attractions': ['owner', 'admin', 'operations'],
  '/admin/experiences': ['owner', 'admin', 'operations'],
  '/admin/packages': ['owner', 'admin', 'operations'],
  '/admin/ai-copilot': ['owner', 'admin', 'operations'],
  '/admin/realtime': ['owner', 'admin', 'operations'],
  '/admin/blogs': ['owner', 'admin'],
  '/admin/faqs': ['owner', 'admin'],
  '/admin/homepage-cms': ['owner', 'admin'],
  '/admin/testimonials': ['owner', 'admin'],
  '/admin/crm': ['owner', 'admin', 'support'],
  '/admin/marketing': ['owner', 'admin'],
  '/admin/finance': ['owner', 'admin'],
  '/admin/analytics': ['owner', 'admin'],
  '/admin/bi': ['owner', 'admin'],
  '/admin/trip-tracker': ['owner', 'admin', 'operations', 'support'],
  '/admin/team': ['owner', 'admin'],
  '/admin/settings': ['owner', 'admin'],
  '/admin/audit-logs': ['owner', 'admin'],
  '/admin/security': ['owner', 'admin'],
  '/admin/sysadmin': ['owner', 'admin'],
  '/admin/api-keys': ['owner', 'admin'],
  '/admin/integrations': ['owner', 'admin'],
  '/admin/jobs': ['owner', 'admin'],
  '/admin/observability': ['owner', 'admin'],
  '/admin/bulk-enquiries': ['owner', 'admin', 'operations', 'support'],
  '/admin/partners': ['owner', 'admin', 'operations'],
  '/admin/legal': ['owner', 'admin'],
  '/admin/tutorials': ['owner', 'admin'],
  '/admin/quality': ['owner', 'admin', 'support'],
};

export function hasPermission(role: string, permission: Permission): boolean {
  const rolePermissions = ROLE_PERMISSIONS[role as AdminRole];
  if (!rolePermissions) return false;
  return rolePermissions.includes(permission);
}

export function getRolePermissions(role: string): Permission[] {
  return ROLE_PERMISSIONS[role as AdminRole] || [];
}

export function hasModuleAccess(role: string, modulePath: string): boolean {
  const normalized = modulePath === '/admin' ? '/admin' : modulePath.replace(/\/$/, '');

  // Match longest prefix first so '/admin' does not shadow specific '/admin/*' restrictions
  const sortedEntries = Object.entries(MODULE_ACCESS_MAP).sort(
    (a, b) => b[0].length - a[0].length
  );

  for (const [pathKey, allowedRoles] of sortedEntries) {
    if (normalized === pathKey || normalized.startsWith(`${pathKey}/`)) {
      return allowedRoles.includes(role as AdminRole);
    }
  }

  return false;
}
