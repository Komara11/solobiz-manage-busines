import { useQuery } from '@tanstack/react-query';

import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { useAuthStore } from '@/stores/auth-store';
import { useDemoDataStore } from '@/stores/demo-data-store';
import { PaymentStatus } from '@/types/dashboard';
import { ProjectItem, ProjectStatus } from '@/types/project';

interface SupabaseProjectRow {
  id: string;
  project_name: string;
  description: string | null;
  agreed_price: number;
  project_status: string;
  transaction_date: string;
  deadline: string | null;
  clients: { name: string } | { name: string }[] | null;
  service_categories: { name: string } | { name: string }[] | null;
}

interface SupabasePaymentRow {
  project_id: string;
  amount: number;
}

const VALID_STATUSES: ReadonlySet<ProjectStatus> = new Set<ProjectStatus>([
  'Lead',
  'Confirmed',
  'Not Started',
  'In Progress',
  'Revision',
  'Completed',
  'Cancelled',
]);

function resolveRelationName(
  relation: { name: string } | { name: string }[] | null,
  fallback: string
): string {
  if (!relation) return fallback;
  if (Array.isArray(relation)) return relation[0]?.name ?? fallback;
  return relation.name ?? fallback;
}

function normalizeStatus(status: string): ProjectStatus {
  if (VALID_STATUSES.has(status as ProjectStatus)) {
    return status as ProjectStatus;
  }
  return 'Not Started';
}

async function fetchProjectsFromSupabase(): Promise<ProjectItem[]> {
  const [projectsRes, paymentsRes] = await Promise.all([
    supabase
      .from('projects')
      .select(
        'id, project_name, description, agreed_price, project_status, transaction_date, deadline, clients(name), service_categories(name)'
      )
      .order('transaction_date', { ascending: false }),
    supabase.from('payments').select('project_id, amount'),
  ]);

  if (projectsRes.error || paymentsRes.error) {
    return useDemoDataStore.getState().projects;
  }

  const projects = (projectsRes.data ?? []) as unknown as SupabaseProjectRow[];
  const payments = (paymentsRes.data ?? []) as SupabasePaymentRow[];

  const paidMap = new Map<string, number>();
  for (const payment of payments) {
    const prev = paidMap.get(payment.project_id) ?? 0;
    paidMap.set(payment.project_id, prev + (Number(payment.amount) || 0));
  }

  return projects.map((row) => {
    const agreedPrice = Number(row.agreed_price) || 0;
    const paidAmount = paidMap.get(row.id) ?? 0;
    const status = normalizeStatus(row.project_status);
    const remainingAmount =
      status === 'Cancelled' ? 0 : Math.max(0, agreedPrice - paidAmount);

    let paymentStatus: PaymentStatus = 'unpaid';
    if (agreedPrice > 0 && paidAmount >= agreedPrice) {
      paymentStatus = 'paid';
    } else if (paidAmount > 0) {
      paymentStatus = 'partial';
    }

    return {
      id: row.id,
      projectName: row.project_name,
      clientName: resolveRelationName(row.clients, 'Klien'),
      categoryName: resolveRelationName(row.service_categories, 'Jasa Digital'),
      description: row.description ?? undefined,
      agreedPrice,
      paidAmount,
      remainingAmount,
      paymentStatus,
      status,
      transactionDate: row.transaction_date,
      deadline: row.deadline,
    };
  });
}

export function useProjects() {
  const userEmail = useAuthStore((state) => state.userEmail);
  const isDemoMode = useAuthStore((state) => state.isDemoMode);

  return useQuery<ProjectItem[]>({
    queryKey: ['projects', userEmail, isDemoMode],
    queryFn: async () => {
      if (isDemoMode || !isSupabaseConfigured) {
        return useDemoDataStore.getState().projects;
      }

      return fetchProjectsFromSupabase();
    },
  });
}
