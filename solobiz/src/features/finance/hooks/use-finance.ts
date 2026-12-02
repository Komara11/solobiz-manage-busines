import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { formatIDR } from '@/lib/format';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { useAuthStore } from '@/stores/auth-store';
import { useDemoDataStore } from '@/stores/demo-data-store';
import { PaymentStatus } from '@/types/dashboard';
import { ExpenseRecord, PaymentRecord } from '@/types/finance';
import { ProjectItem, ProjectStatus } from '@/types/project';

export interface FinanceOverviewData {
  totalReceived: number;
  totalExpenses: number;
  totalReceivables: number;
  netProfit: number;
  payments: PaymentRecord[];
  expenses: ExpenseRecord[];
  receivableProjects: ProjectItem[];
  allProjects: ProjectItem[];
}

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
  id: string;
  project_id: string;
  amount: number;
  payment_date: string;
  payment_type: string | null;
  notes: string | null;
  payment_methods: { name: string } | { name: string }[] | null;
}

interface SupabaseExpenseRow {
  id: string;
  project_id: string | null;
  title: string;
  amount: number;
  expense_date: string;
  expense_type: string;
  notes: string | null;
  expense_categories: { name: string } | { name: string }[] | null;
}

function resolveRelationName(
  relation: { name: string } | { name: string }[] | null,
  fallback: string
): string {
  if (!relation) return fallback;
  if (Array.isArray(relation)) return relation[0]?.name ?? fallback;
  return relation.name ?? fallback;
}

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function buildDemoFinanceOverview(): FinanceOverviewData {
  const { projects, payments, expenses } = useDemoDataStore.getState();

  const sortedPayments = [...payments].sort((a, b) =>
    b.paymentDate.localeCompare(a.paymentDate)
  );
  const sortedExpenses = [...expenses].sort((a, b) =>
    b.expenseDate.localeCompare(a.expenseDate)
  );

  const receivableProjects = projects
    .filter(
      (p) =>
        p.status !== 'Lead' &&
        p.status !== 'Cancelled' &&
        p.remainingAmount > 0
    )
    .sort((a, b) => b.remainingAmount - a.remainingAmount);

  const totalReceived = sortedPayments.reduce((sum, p) => sum + p.amount, 0);
  const totalExpenses = sortedExpenses.reduce((sum, e) => sum + e.amount, 0);
  const totalReceivables = receivableProjects.reduce(
    (sum, p) => sum + p.remainingAmount,
    0
  );

  return {
    totalReceived,
    totalExpenses,
    totalReceivables,
    netProfit: totalReceived - totalExpenses,
    payments: sortedPayments,
    expenses: sortedExpenses,
    receivableProjects,
    allProjects: projects,
  };
}

async function fetchFinanceFromSupabase(): Promise<FinanceOverviewData> {
  const [projectsRes, paymentsRes, expensesRes] = await Promise.all([
    supabase
      .from('projects')
      .select(
        'id, project_name, description, agreed_price, project_status, transaction_date, deadline, clients(name), service_categories(name)'
      )
      .order('transaction_date', { ascending: false }),
    supabase
      .from('payments')
      .select(
        'id, project_id, amount, payment_date, payment_type, notes, payment_methods(name)'
      )
      .order('payment_date', { ascending: false }),
    supabase
      .from('expenses')
      .select(
        'id, project_id, title, amount, expense_date, expense_type, notes, expense_categories(name)'
      )
      .order('expense_date', { ascending: false }),
  ]);

  if (projectsRes.error || paymentsRes.error || expensesRes.error) {
    return buildDemoFinanceOverview();
  }

  const rawProjects = (projectsRes.data ?? []) as unknown as SupabaseProjectRow[];
  const rawPayments = (paymentsRes.data ?? []) as unknown as SupabasePaymentRow[];
  const rawExpenses = (expensesRes.data ?? []) as unknown as SupabaseExpenseRow[];

  const paidByProject = new Map<string, number>();
  for (const p of rawPayments) {
    paidByProject.set(
      p.project_id,
      (paidByProject.get(p.project_id) ?? 0) + (Number(p.amount) || 0)
    );
  }

  const projectMap = new Map<string, ProjectItem>();
  const allProjects: ProjectItem[] = rawProjects.map((row) => {
    const agreedPrice = Number(row.agreed_price) || 0;
    const paidAmount = paidByProject.get(row.id) ?? 0;
    const status = row.project_status as ProjectStatus;
    const remainingAmount =
      status === 'Cancelled' ? 0 : Math.max(0, agreedPrice - paidAmount);

    let paymentStatus: PaymentStatus = 'unpaid';
    if (agreedPrice > 0 && paidAmount >= agreedPrice) {
      paymentStatus = 'paid';
    } else if (paidAmount > 0) {
      paymentStatus = 'partial';
    }

    const item: ProjectItem = {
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
    projectMap.set(item.id, item);
    return item;
  });

  const payments: PaymentRecord[] = rawPayments.map((p) => {
    const proj = projectMap.get(p.project_id);
    return {
      id: p.id,
      projectId: p.project_id,
      projectName: proj?.projectName ?? 'Pembayaran Proyek',
      clientName: proj?.clientName ?? 'Klien',
      amount: Number(p.amount) || 0,
      paymentDate: p.payment_date,
      paymentMethod: resolveRelationName(p.payment_methods, 'Transfer Bank'),
      paymentType: p.payment_type ?? 'Pembayaran',
      notes: p.notes ?? undefined,
    };
  });

  const expenses: ExpenseRecord[] = rawExpenses.map((e) => ({
    id: e.id,
    projectId: e.project_id,
    categoryName: resolveRelationName(e.expense_categories, 'Operasional'),
    title: e.title,
    amount: Number(e.amount) || 0,
    expenseDate: e.expense_date,
    expenseType: e.expense_type === 'project' ? 'project' : 'operational',
    notes: e.notes ?? undefined,
  }));

  const receivableProjects = allProjects
    .filter(
      (p) =>
        p.status !== 'Lead' &&
        p.status !== 'Cancelled' &&
        p.remainingAmount > 0
    )
    .sort((a, b) => b.remainingAmount - a.remainingAmount);

  const totalReceived = payments.reduce((sum, p) => sum + p.amount, 0);
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const totalReceivables = receivableProjects.reduce(
    (sum, p) => sum + p.remainingAmount,
    0
  );

  return {
    totalReceived,
    totalExpenses,
    totalReceivables,
    netProfit: totalReceived - totalExpenses,
    payments,
    expenses,
    receivableProjects,
    allProjects,
  };
}

export function useFinanceOverview() {
  const userEmail = useAuthStore((state) => state.userEmail);
  const isDemoMode = useAuthStore((state) => state.isDemoMode);

  return useQuery<FinanceOverviewData>({
    queryKey: ['finance', userEmail, isDemoMode],
    queryFn: async () => {
      if (isDemoMode || !isSupabaseConfigured) {
        return buildDemoFinanceOverview();
      }
      return fetchFinanceFromSupabase();
    },
  });
}

export interface RecordFinancePaymentInput {
  projectId: string;
  projectName: string;
  clientName: string;
  amount: number;
  paymentMethod: string;
  paymentType: string;
  notes?: string;
}

export function useRecordFinancePayment() {
  const queryClient = useQueryClient();
  const session = useAuthStore((state) => state.session);
  const isDemoMode = useAuthStore((state) => state.isDemoMode);

  return useMutation({
    mutationFn: async (input: RecordFinancePaymentInput) => {
      const today = getTodayIso();
      const demoPayload: Omit<PaymentRecord, 'id'> = {
        projectId: input.projectId,
        projectName: input.projectName,
        clientName: input.clientName,
        amount: input.amount,
        paymentDate: today,
        paymentMethod: input.paymentMethod,
        paymentType: input.paymentType,
        notes: input.notes?.trim() || undefined,
      };

      if (isDemoMode || !isSupabaseConfigured || !session?.user?.id) {
        return useDemoDataStore.getState().addPayment(demoPayload);
      }

      let paymentMethodId: string | null = null;
      const { data: existingMethod } = await supabase
        .from('payment_methods')
        .select('id')
        .eq('name', input.paymentMethod)
        .maybeSingle();

      if (existingMethod?.id) {
        paymentMethodId = existingMethod.id as string;
      } else {
        const { data: createdMethod } = await supabase
          .from('payment_methods')
          .insert({ user_id: session.user.id, name: input.paymentMethod })
          .select('id')
          .single();
        paymentMethodId = (createdMethod?.id as string | undefined) ?? null;
      }

      const { error } = await supabase.from('payments').insert({
        user_id: session.user.id,
        project_id: input.projectId,
        amount: input.amount,
        payment_date: today,
        payment_method_id: paymentMethodId,
        payment_type: input.paymentType,
        notes: input.notes?.trim() || null,
      });

      if (error) {
        return useDemoDataStore.getState().addPayment(demoPayload);
      }

      await supabase.from('project_timeline').insert({
        user_id: session.user.id,
        project_id: input.projectId,
        event_type: 'payment',
        description: `Pembayaran ${input.paymentType} diterima sebesar ${formatIDR(input.amount)}`,
        event_date: new Date().toISOString(),
      });
    },
    onSuccess: (_data, input) => {
      void queryClient.invalidateQueries({ queryKey: ['finance'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      void queryClient.invalidateQueries({ queryKey: ['projects'] });
      void queryClient.invalidateQueries({ queryKey: ['clients-with-stats'] });
      void queryClient.invalidateQueries({
        queryKey: ['project', input.projectId],
      });
    },
  });
}

export function useDeleteFinancePayment() {
  const queryClient = useQueryClient();
  const session = useAuthStore((state) => state.session);
  const isDemoMode = useAuthStore((state) => state.isDemoMode);

  return useMutation({
    mutationFn: async (payment: { id: string; projectId: string }) => {
      if (isDemoMode || !isSupabaseConfigured || !session?.user?.id) {
        useDemoDataStore.getState().deletePayment(payment.id);
        return;
      }

      const { error } = await supabase
        .from('payments')
        .delete()
        .eq('id', payment.id);

      if (error) {
        useDemoDataStore.getState().deletePayment(payment.id);
      }
    },
    onSuccess: (_data, payment) => {
      void queryClient.invalidateQueries({ queryKey: ['finance'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      void queryClient.invalidateQueries({ queryKey: ['projects'] });
      void queryClient.invalidateQueries({ queryKey: ['clients-with-stats'] });
      void queryClient.invalidateQueries({
        queryKey: ['project', payment.projectId],
      });
    },
  });
}

export interface RecordFinanceExpenseInput {
  title: string;
  categoryName: string;
  amount: number;
  expenseType: 'project' | 'operational';
  projectId: string | null;
  notes?: string;
}

export function useRecordFinanceExpense() {
  const queryClient = useQueryClient();
  const session = useAuthStore((state) => state.session);
  const isDemoMode = useAuthStore((state) => state.isDemoMode);

  return useMutation({
    mutationFn: async (input: RecordFinanceExpenseInput) => {
      const today = getTodayIso();
      const demoPayload: Omit<ExpenseRecord, 'id'> = {
        projectId: input.expenseType === 'project' ? input.projectId : null,
        title: input.title.trim(),
        categoryName: input.categoryName,
        amount: input.amount,
        expenseDate: today,
        expenseType: input.expenseType,
        notes: input.notes?.trim() || undefined,
      };

      if (isDemoMode || !isSupabaseConfigured || !session?.user?.id) {
        return useDemoDataStore.getState().addExpense(demoPayload);
      }

      let categoryId: string | null = null;
      const { data: existingCategory } = await supabase
        .from('expense_categories')
        .select('id')
        .eq('name', input.categoryName)
        .maybeSingle();

      if (existingCategory?.id) {
        categoryId = existingCategory.id as string;
      } else {
        const { data: createdCategory } = await supabase
          .from('expense_categories')
          .insert({ user_id: session.user.id, name: input.categoryName })
          .select('id')
          .single();
        categoryId = (createdCategory?.id as string | undefined) ?? null;
      }

      const resolvedProjectId =
        input.expenseType === 'project' ? input.projectId : null;

      const { error } = await supabase.from('expenses').insert({
        user_id: session.user.id,
        project_id: resolvedProjectId,
        category_id: categoryId,
        title: input.title.trim(),
        amount: input.amount,
        expense_date: today,
        expense_type: input.expenseType,
        notes: input.notes?.trim() || null,
      });

      if (error) {
        return useDemoDataStore.getState().addExpense(demoPayload);
      }

      if (resolvedProjectId) {
        await supabase.from('project_timeline').insert({
          user_id: session.user.id,
          project_id: resolvedProjectId,
          event_type: 'expense',
          description: `Pengeluaran ${input.title.trim()} (-${formatIDR(input.amount)})`,
          event_date: new Date().toISOString(),
        });
      }
    },
    onSuccess: (_data, input) => {
      void queryClient.invalidateQueries({ queryKey: ['finance'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      if (input.projectId) {
        void queryClient.invalidateQueries({
          queryKey: ['project', input.projectId],
        });
      }
    },
  });
}

export function useDeleteFinanceExpense() {
  const queryClient = useQueryClient();
  const session = useAuthStore((state) => state.session);
  const isDemoMode = useAuthStore((state) => state.isDemoMode);

  return useMutation({
    mutationFn: async (expense: { id: string; projectId: string | null }) => {
      if (isDemoMode || !isSupabaseConfigured || !session?.user?.id) {
        useDemoDataStore.getState().deleteExpense(expense.id);
        return;
      }

      const { error } = await supabase
        .from('expenses')
        .delete()
        .eq('id', expense.id);

      if (error) {
        useDemoDataStore.getState().deleteExpense(expense.id);
      }
    },
    onSuccess: (_data, expense) => {
      void queryClient.invalidateQueries({ queryKey: ['finance'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      if (expense.projectId) {
        void queryClient.invalidateQueries({
          queryKey: ['project', expense.projectId],
        });
      }
    },
  });
}
