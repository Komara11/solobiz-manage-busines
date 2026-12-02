export const PAYMENT_METHODS = [
  'Transfer Bank',
  'QRIS',
  'Tunai',
  'E-Wallet',
  'Lainnya',
] as const;

export const PAYMENT_TYPES = [
  'DP',
  'Cicilan',
  'Pelunasan',
  'Lainnya',
] as const;

export const EXPENSE_CATEGORIES = [
  'Domain',
  'Hosting',
  'Software Subscription',
  'Asset Design',
  'Transportasi',
  'Internet',
  'Operasional',
  'Lainnya',
] as const;

export interface PaymentRecord {
  id: string;
  projectId: string;
  projectName: string;
  clientName: string;
  amount: number;
  paymentDate: string;
  paymentMethod: string;
  paymentType: string;
  notes?: string;
}

export interface ExpenseRecord {
  id: string;
  projectId: string | null;
  categoryName: string;
  title: string;
  amount: number;
  expenseDate: string;
  expenseType: 'project' | 'operational';
  notes?: string;
}

export interface ProjectTimelineEvent {
  id: string;
  projectId: string;
  eventType: 'created' | 'payment' | 'expense' | 'status';
  description: string;
  eventDate: string;
}
