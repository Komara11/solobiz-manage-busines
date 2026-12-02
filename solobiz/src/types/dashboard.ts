export type RevenuePeriod = '7d' | '30d' | '3m' | '6m' | '12m' | 'ytd';

export interface RevenuePeriodOption {
  id: RevenuePeriod;
  shortLabel: string;
  label: string;
}

export const REVENUE_PERIOD_OPTIONS: RevenuePeriodOption[] = [
  { id: '7d', shortLabel: '7H', label: '7 hari terakhir' },
  { id: '30d', shortLabel: '30H', label: '30 hari terakhir' },
  { id: '3m', shortLabel: '3B', label: '3 bulan terakhir' },
  { id: '6m', shortLabel: '6B', label: '6 bulan terakhir' },
  { id: '12m', shortLabel: '12B', label: '12 bulan terakhir' },
  { id: 'ytd', shortLabel: 'Thn Ini', label: 'Tahun berjalan' },
];

export type PaymentStatus = 'unpaid' | 'partial' | 'paid';

export interface FinancialOverview {
  totalOmzet: number;
  totalReceived: number;
  totalReceivables: number;
  totalExpenses: number;
  netProfit: number;
}

export interface ProjectStatusCounts {
  total: number;
  notStarted: number;
  inProgress: number;
  completed: number;
  cancelled: number;
}

export interface RevenuePoint {
  label: string;
  fullDateLabel: string;
  amount: number;
}

export interface ActiveProjectHighlight {
  id: string;
  projectName: string;
  clientName: string;
  categoryName: string;
  agreedPrice: number;
  paidAmount: number;
  remainingAmount: number;
  deadline: string;
  status: string;
  progressPercent: number;
}

export interface RecentTransaction {
  id: string;
  projectName: string;
  clientName: string;
  amount: number;
  paymentDate: string;
  paymentStatus: PaymentStatus;
  paymentType: string;
}

export interface DashboardData {
  ownerName: string;
  financial: FinancialOverview;
  projectCounts: ProjectStatusCounts;
  activeProject: ActiveProjectHighlight | null;
  revenueSeries: RevenuePoint[];
  recentTransactions: RecentTransaction[];
  isMockData: boolean;
}
