import { useQuery } from '@tanstack/react-query';

import { getMockDashboardData } from '@/features/dashboard/data/mock-dashboard';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { useAuthStore } from '@/stores/auth-store';
import { useDemoDataStore } from '@/stores/demo-data-store';
import {
  ActiveProjectHighlight,
  DashboardData,
  PaymentStatus,
  RecentTransaction,
  RevenuePeriod,
  RevenuePoint,
} from '@/types/dashboard';

interface ProjectRow {
  id: string;
  project_name: string;
  agreed_price: number;
  project_status: string;
  deadline: string | null;
  transaction_date: string;
  clients: { name: string } | { name: string }[] | null;
  service_categories: { name: string } | { name: string }[] | null;
}

interface PaymentRow {
  id: string;
  project_id: string;
  amount: number;
  payment_date: string;
  payment_type: string | null;
}

interface ExpenseRow {
  id: string;
  amount: number;
}

function extractOwnerName(email: string | null): string {
  if (!email) {
    return 'Owner';
  }
  const localPart = email.split('@')[0] ?? '';
  const firstWord = localPart.split(/[._-]/)[0] ?? '';
  if (!firstWord) {
    return 'Owner';
  }
  return firstWord.charAt(0).toUpperCase() + firstWord.slice(1);
}

function resolveRelationName(
  relation: { name: string } | { name: string }[] | null,
  fallback: string
): string {
  if (!relation) {
    return fallback;
  }
  if (Array.isArray(relation)) {
    return relation[0]?.name ?? fallback;
  }
  return relation.name ?? fallback;
}

function buildRevenueSeries(payments: PaymentRow[], period: RevenuePeriod): RevenuePoint[] {
  const now = new Date();
  const buckets = new Map<string, { fullDateLabel: string; amount: number }>();

  const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

  if (period === '7d') {
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      buckets.set(iso, {
        fullDateLabel: `${String(d.getDate()).padStart(2, '0')} ${monthNames[d.getMonth()]} ${d.getFullYear()}`,
        amount: 0,
      });
    }
    for (const p of payments) {
      const key = p.payment_date.slice(0, 10);
      const bucket = buckets.get(key);
      if (bucket) {
        bucket.amount += Number(p.amount) || 0;
      }
    }
    return Array.from(buckets.entries()).map(([iso, val]) => {
      const d = new Date(`${iso}T00:00:00`);
      return {
        label: dayNames[d.getDay()] ?? iso.slice(8),
        fullDateLabel: val.fullDateLabel,
        amount: val.amount,
      };
    });
  }

  const monthCount = period === '3m' ? 3 : period === '6m' ? 6 : period === '12m' ? 12 : now.getMonth() + 1;
  const effectiveMonths = period === '30d' ? 1 : monthCount;

  if (period === '30d') {
    const labels = ['M1', 'M2', 'M3', 'M4', 'M5'];
    const sums = [0, 0, 0, 0, 0];
    const cutoff = new Date(now);
    cutoff.setDate(now.getDate() - 29);

    for (const p of payments) {
      const pd = new Date(`${p.payment_date.slice(0, 10)}T00:00:00`);
      const diffDays = Math.floor((pd.getTime() - cutoff.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays >= 0 && diffDays <= 29) {
        const idx = Math.min(4, Math.floor(diffDays / 6));
        sums[idx] += Number(p.amount) || 0;
      }
    }

    return labels.map((label, idx) => ({
      label,
      fullDateLabel: `Pekan ${idx + 1} (30 hari)`,
      amount: sums[idx],
    }));
  }

  for (let i = effectiveMonths - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    buckets.set(key, {
      fullDateLabel: `${monthNames[d.getMonth()]} ${d.getFullYear()}`,
      amount: 0,
    });
  }

  for (const p of payments) {
    const key = p.payment_date.slice(0, 7);
    const bucket = buckets.get(key);
    if (bucket) {
      bucket.amount += Number(p.amount) || 0;
    }
  }

  return Array.from(buckets.entries()).map(([key, val]) => {
    const mIdx = Number(key.slice(5, 7)) - 1;
    return {
      label: monthNames[mIdx] ?? key,
      fullDateLabel: val.fullDateLabel,
      amount: val.amount,
    };
  });
}

function buildDemoDashboardData(
  ownerName: string,
  period: RevenuePeriod
): DashboardData {
  const base = getMockDashboardData(ownerName, period);
  const {
    projects: demoProjects,
    payments: demoPayments,
    expenses: demoExpenses,
  } = useDemoDataStore.getState();

  let totalOmzet = 0;
  let totalReceivables = 0;
  let total = 0;
  let notStarted = 0;
  let inProgress = 0;
  let completed = 0;
  let cancelled = 0;
  let activeProject: ActiveProjectHighlight | null = null;
  const projectMap = new Map(demoProjects.map((p) => [p.id, p]));

  for (const proj of demoProjects) {
    if (proj.status === 'Lead') {
      continue;
    }

    total += 1;

    if (proj.status === 'Cancelled') {
      cancelled += 1;
      continue;
    }

    totalOmzet += proj.agreedPrice;
    totalReceivables += proj.remainingAmount;

    if (proj.status === 'Confirmed' || proj.status === 'Not Started') {
      notStarted += 1;
    } else if (proj.status === 'In Progress' || proj.status === 'Revision') {
      inProgress += 1;
      if (!activeProject) {
        const progressPercent =
          proj.agreedPrice > 0
            ? Math.min(100, Math.round((proj.paidAmount / proj.agreedPrice) * 100))
            : 0;
        activeProject = {
          id: proj.id,
          projectName: proj.projectName,
          clientName: proj.clientName,
          categoryName: proj.categoryName,
          agreedPrice: proj.agreedPrice,
          paidAmount: proj.paidAmount,
          remainingAmount: proj.remainingAmount,
          deadline: proj.deadline ?? proj.transactionDate,
          status: proj.status,
          progressPercent,
        };
      }
    } else if (proj.status === 'Completed') {
      completed += 1;
    }
  }

  const totalReceived = demoPayments.reduce((sum, p) => sum + p.amount, 0);
  const totalExpenses = demoExpenses.reduce((sum, e) => sum + e.amount, 0);

  const recentTransactions: RecentTransaction[] = [...demoPayments]
    .sort((a, b) => b.paymentDate.localeCompare(a.paymentDate))
    .slice(0, 6)
    .map((p) => {
      const proj = projectMap.get(p.projectId);
      return {
        id: p.id,
        projectName: proj?.projectName ?? p.projectName,
        clientName: proj?.clientName ?? p.clientName,
        amount: p.amount,
        paymentDate: p.paymentDate,
        paymentStatus: proj?.paymentStatus ?? 'partial',
        paymentType: p.paymentType,
      };
    });

  return {
    ...base,
    financial: {
      totalOmzet,
      totalReceived,
      totalReceivables,
      totalExpenses,
      netProfit: totalReceived - totalExpenses,
    },
    projectCounts: {
      total,
      notStarted,
      inProgress,
      completed,
      cancelled,
    },
    activeProject,
    recentTransactions,
  };
}

async function fetchDashboardFromSupabase(
  ownerName: string,
  period: RevenuePeriod
): Promise<DashboardData> {
  const [projectsRes, paymentsRes, expensesRes] = await Promise.all([
    supabase
      .from('projects')
      .select(
        'id, project_name, agreed_price, project_status, deadline, transaction_date, clients(name), service_categories(name)'
      )
      .order('transaction_date', { ascending: false }),
    supabase
      .from('payments')
      .select('id, project_id, amount, payment_date, payment_type')
      .order('payment_date', { ascending: false }),
    supabase.from('expenses').select('id, amount'),
  ]);

  if (projectsRes.error || paymentsRes.error || expensesRes.error) {
    return buildDemoDashboardData(ownerName, period);
  }

  const projects = (projectsRes.data ?? []) as unknown as ProjectRow[];
  const payments = (paymentsRes.data ?? []) as PaymentRow[];
  const expenses = (expensesRes.data ?? []) as ExpenseRow[];

  const paymentsByProject = new Map<string, number>();
  let totalReceived = 0;
  for (const payment of payments) {
    const amt = Number(payment.amount) || 0;
    totalReceived += amt;
    paymentsByProject.set(
      payment.project_id,
      (paymentsByProject.get(payment.project_id) ?? 0) + amt
    );
  }

  let totalExpenses = 0;
  for (const expense of expenses) {
    totalExpenses += Number(expense.amount) || 0;
  }

  let totalOmzet = 0;
  let totalReceivables = 0;
  let total = 0;
  let notStarted = 0;
  let inProgress = 0;
  let completed = 0;
  let cancelled = 0;

  const projectMap = new Map<string, ProjectRow>();
  let activeProject: ActiveProjectHighlight | null = null;

  for (const proj of projects) {
    projectMap.set(proj.id, proj);
    const status = proj.project_status;
    if (status === 'Lead') {
      continue;
    }

    total += 1;
    const agreed = Number(proj.agreed_price) || 0;
    const paid = paymentsByProject.get(proj.id) ?? 0;

    if (status === 'Cancelled') {
      cancelled += 1;
    } else {
      totalOmzet += agreed;
      totalReceivables += Math.max(0, agreed - paid);

      if (status === 'Confirmed' || status === 'Not Started') {
        notStarted += 1;
      } else if (status === 'In Progress' || status === 'Revision') {
        inProgress += 1;
        if (!activeProject) {
          const progressPercent = agreed > 0 ? Math.min(100, Math.round((paid / agreed) * 100)) : 0;
          activeProject = {
            id: proj.id,
            projectName: proj.project_name,
            clientName: resolveRelationName(proj.clients, 'Klien'),
            categoryName: resolveRelationName(proj.service_categories, 'Jasa Digital'),
            agreedPrice: agreed,
            paidAmount: paid,
            remainingAmount: Math.max(0, agreed - paid),
            deadline: proj.deadline ?? proj.transaction_date,
            status,
            progressPercent,
          };
        }
      } else if (status === 'Completed') {
        completed += 1;
      }
    }
  }

  const recentTransactions: RecentTransaction[] = payments.slice(0, 6).map((payment) => {
    const proj = projectMap.get(payment.project_id);
    const agreed = proj ? Number(proj.agreed_price) || 0 : 0;
    const totalPaidForProject = paymentsByProject.get(payment.project_id) ?? 0;

    let paymentStatus: PaymentStatus = 'unpaid';
    if (agreed > 0 && totalPaidForProject >= agreed) {
      paymentStatus = 'paid';
    } else if (totalPaidForProject > 0) {
      paymentStatus = 'partial';
    }

    return {
      id: payment.id,
      projectName: proj?.project_name ?? 'Pembayaran Proyek',
      clientName: proj ? resolveRelationName(proj.clients, 'Klien') : 'Klien',
      amount: Number(payment.amount) || 0,
      paymentDate: payment.payment_date,
      paymentStatus,
      paymentType: payment.payment_type ?? 'Pembayaran',
    };
  });

  return {
    ownerName,
    financial: {
      totalOmzet,
      totalReceived,
      totalReceivables,
      totalExpenses,
      netProfit: totalReceived - totalExpenses,
    },
    projectCounts: {
      total,
      notStarted,
      inProgress,
      completed,
      cancelled,
    },
    activeProject,
    revenueSeries: buildRevenueSeries(payments, period),
    recentTransactions,
    isMockData: false,
  };
}

export function useDashboard(period: RevenuePeriod) {
  const userEmail = useAuthStore((state) => state.userEmail);
  const isDemoMode = useAuthStore((state) => state.isDemoMode);
  const profileFullName = useDemoDataStore((state) => state.profile.fullName);
  const ownerName = profileFullName.trim() || extractOwnerName(userEmail);

  return useQuery<DashboardData>({
    queryKey: ['dashboard', period, userEmail, isDemoMode, ownerName],
    queryFn: async () => {
      if (isDemoMode || !isSupabaseConfigured) {
        return buildDemoDashboardData(ownerName, period);
      }

      return fetchDashboardFromSupabase(ownerName, period);
    },
  });
}
