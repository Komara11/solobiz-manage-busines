export interface ClientItem {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  companyName?: string;
  address?: string;
  notes?: string;
}

export interface ClientWithStats extends ClientItem {
  projectCount: number;
  totalTransactionValue: number;
  totalPaid: number;
  totalReceivables: number;
  lastTransactionDate: string | null;
}

export type ClientFilter = 'all' | 'has_receivables' | 'settled';

export const CLIENT_FILTER_OPTIONS: { id: ClientFilter; label: string }[] = [
  { id: 'all', label: 'Semua' },
  { id: 'has_receivables', label: 'Ada Piutang' },
  { id: 'settled', label: 'Tanpa Piutang' },
];
