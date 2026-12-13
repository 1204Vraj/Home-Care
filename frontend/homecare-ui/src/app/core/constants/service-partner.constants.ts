import { SortOrder, SortOrderType } from './customer.constants';

export { SortOrder };
export type { SortOrderType };

export const ServicePartnerStatus = {
  Active: 'Active',
  Inactive: 'Inactive',
  Pending: 'Pending',
  Rejected: 'Rejected',
} as const;

export type ServicePartnerStatusType =
  (typeof ServicePartnerStatus)[keyof typeof ServicePartnerStatus];

export const ServicePartnerStatusClass = {
  Active: 'badge-active',
  Inactive: 'badge-inactive',
  Pending: 'badge-pending',
  Rejected: 'badge-rejected',
} as const;

export const ServicePartnerMessages = {
  LOAD_FAILED: 'Failed to load service partners.',
  STATUS_UPDATE_FAILED: 'Failed to update status.',
  DELETE_FAILED: 'Failed to delete service partner.',
  ACTIVATED: 'Service partner activated successfully.',
  DEACTIVATED: 'Service partner deactivated successfully.',
  DELETED: 'Service partner deleted successfully.',
} as const;
