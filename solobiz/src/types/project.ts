import { COLORS } from '@/constants/theme';
import { PaymentStatus } from '@/types/dashboard';

export type ProjectStatus =
  | 'Lead'
  | 'Confirmed'
  | 'Not Started'
  | 'In Progress'
  | 'Revision'
  | 'Completed'
  | 'Cancelled';

export const PROJECT_STATUS_META: Record<
  ProjectStatus,
  { label: string; color: string; bgColor: string }
> = {
  Lead: {
    label: 'Penawaran',
    color: COLORS.textSecondary,
    bgColor: COLORS.surfaceElevated,
  },
  Confirmed: {
    label: 'Disepakati',
    color: COLORS.brandLight,
    bgColor: COLORS.brandMuted,
  },
  'Not Started': {
    label: 'Belum Mulai',
    color: COLORS.textPrimary,
    bgColor: COLORS.surfaceSubtle,
  },
  'In Progress': {
    label: 'Dikerjakan',
    color: COLORS.brand,
    bgColor: COLORS.brandMuted,
  },
  Revision: {
    label: 'Revisi',
    color: COLORS.warning,
    bgColor: 'rgba(245, 158, 11, 0.14)',
  },
  Completed: {
    label: 'Selesai',
    color: COLORS.success,
    bgColor: 'rgba(16, 185, 129, 0.14)',
  },
  Cancelled: {
    label: 'Dibatalkan',
    color: COLORS.danger,
    bgColor: COLORS.dangerMuted,
  },
};

export type ProjectStatusFilter =
  | 'all'
  | 'in_progress'
  | 'not_started'
  | 'revision'
  | 'completed'
  | 'lead'
  | 'cancelled';

export const PROJECT_STATUS_FILTER_OPTIONS: {
  id: ProjectStatusFilter;
  label: string;
}[] = [
  { id: 'all', label: 'Semua' },
  { id: 'in_progress', label: 'Dikerjakan' },
  { id: 'not_started', label: 'Belum Mulai' },
  { id: 'revision', label: 'Revisi' },
  { id: 'completed', label: 'Selesai' },
  { id: 'lead', label: 'Penawaran' },
  { id: 'cancelled', label: 'Batal' },
];

export type ProjectSortOption =
  | 'newest'
  | 'highest_value'
  | 'lowest_value'
  | 'deadline';

export const PROJECT_SORT_OPTIONS: {
  id: ProjectSortOption;
  label: string;
}[] = [
  { id: 'newest', label: 'Terbaru' },
  { id: 'highest_value', label: 'Nilai Tertinggi' },
  { id: 'lowest_value', label: 'Nilai Terendah' },
  { id: 'deadline', label: 'Deadline Terdekat' },
];

export interface ProjectItem {
  id: string;
  projectName: string;
  clientName: string;
  categoryName: string;
  description?: string;
  agreedPrice: number;
  paidAmount: number;
  remainingAmount: number;
  paymentStatus: PaymentStatus;
  status: ProjectStatus;
  transactionDate: string;
  deadline: string | null;
}
