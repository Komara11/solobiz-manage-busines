import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { formatIDR } from '@/lib/format';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { useAuthStore } from '@/stores/auth-store';
import { useDemoDataStore } from '@/stores/demo-data-store';
import { PaymentStatus } from '@/types/dashboard';
import {
  ExpenseRecord,
  PaymentRecord,
  ProjectTimelineEvent,
} from '@/types/finance';
import { PROJECT_STATUS_META, ProjectItem, ProjectStatus } from '@/types/project';

export interface ProjectDetailData {
  project: ProjectItem;
  payments: PaymentRecord[];
  expenses: ExpenseRecord[];
  timeline: ProjectTimelineEvent[];
  totalExpenses: number;
  projectProfit: number;
}

interface SupabaseProjectDetailRow {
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

interface SupabasePaymentDetailRow {
  id: string;
  project_id: string;
  amount: number;
  payment_date: string;
  payment_type: string | null;
  notes: string | null;
  payment_methods: { name: string } | { name: string }[] | null;
}

interface SupabaseExpenseDetailRow {
  id: string;
  project_id: string | null;
  title: string;
  amount: number;
  expense_date: string;
  expense_type: string;
  notes: string | null;
  expense_categories: { name: string } | { name: string }[] | null;
}

interface SupabaseTimelineRow {
  id: string;
  project_id: string;
  event_type: string;
  description: string;
  event_date: string;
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

function buildDemoProjectDetail(projectId: string): ProjectDetailData | null {
  const state = useDemoDataStore.getState();
  const project = state.projects.find((p) => p.id === projectId);
  if (!project) return null;

  const payments = state.payments
    .filter((p) => p.projectId === projectId)
    .sort((a, b) => b.paymentDate.localeCompare(a.paymentDate));

  const expenses = state.expenses
    .filter((e) => e.projectId === projectId)
    .sort((a, b) => b.expenseDate.localeCompare(a.expenseDate));

  const timeline = state.timeline
    .filter((t) => t.projectId === projectId)
    .sort((a, b) => b.eventDate.localeCompare(a.eventDate));

  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

  return {
    project,
    payments,
    expenses,
    timeline,
    totalExpenses,
    projectProfit: project.paidAmount - totalExpenses,
  };
}

async function fetchProjectDetailFromSupabase(
  projectId: string
): Promise<ProjectDetailData | null> {
  const [projRes, payRes, expRes, tlRes] = await Promise.all([
    supabase
      .from('projects')
      .select(
        'id, project_name, description, agreed_price, project_status, transaction_date, deadline, clients(name), service_categories(name)'
      )
      .eq('id', projectId)
      .maybeSingle(),
    supabase
      .from('payments')
      .select(
        'id, project_id, amount, payment_date, payment_type, notes, payment_methods(name)'
      )
      .eq('project_id', projectId)
      .order('payment_date', { ascending: false }),
    supabase
      .from('expenses')
      .select(
        'id, project_id, title, amount, expense_date, expense_type, notes, expense_categories(name)'
      )
      .eq('project_id', projectId)
      .order('expense_date', { ascending: false }),
    supabase
      .from('project_timeline')
      .select('id, project_id, event_type, description, event_date')
      .eq('project_id', projectId)
      .order('event_date', { ascending: false }),
  ]);

  if (projRes.error || payRes.error || expRes.error || tlRes.error) {
    return buildDemoProjectDetail(projectId);
  }

  if (!projRes.data) {
    return buildDemoProjectDetail(projectId);
  }

  const row = projRes.data as unknown as SupabaseProjectDetailRow;
  const clientName = resolveRelationName(row.clients, 'Klien');
  const categoryName = resolveRelationName(row.service_categories, 'Jasa Digital');
  const agreedPrice = Number(row.agreed_price) || 0;

  const payments: PaymentRecord[] = (
    (payRes.data ?? []) as unknown as SupabasePaymentDetailRow[]
  ).map((p) => ({
    id: p.id,
    projectId: p.project_id,
    projectName: row.project_name,
    clientName,
    amount: Number(p.amount) || 0,
    paymentDate: p.payment_date,
    paymentMethod: resolveRelationName(p.payment_methods, 'Transfer Bank'),
    paymentType: p.payment_type ?? 'Pembayaran',
    notes: p.notes ?? undefined,
  }));

  const expenses: ExpenseRecord[] = (
    (expRes.data ?? []) as unknown as SupabaseExpenseDetailRow[]
  ).map((e) => ({
    id: e.id,
    projectId: e.project_id,
    categoryName: resolveRelationName(e.expense_categories, 'Operasional'),
    title: e.title,
    amount: Number(e.amount) || 0,
    expenseDate: e.expense_date,
    expenseType: e.expense_type === 'operational' ? 'operational' : 'project',
    notes: e.notes ?? undefined,
  }));

  const timeline: ProjectTimelineEvent[] = (
    (tlRes.data ?? []) as SupabaseTimelineRow[]
  ).map((t) => ({
    id: t.id,
    projectId: t.project_id,
    eventType:
      t.event_type === 'payment' ||
      t.event_type === 'expense' ||
      t.event_type === 'status'
        ? t.event_type
        : 'created',
    description: t.description,
    eventDate: t.event_date.slice(0, 10),
  }));

  const paidAmount = payments.reduce((sum, p) => sum + p.amount, 0);
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const status = row.project_status as ProjectStatus;
  const remainingAmount =
    status === 'Cancelled' ? 0 : Math.max(0, agreedPrice - paidAmount);

  let paymentStatus: PaymentStatus = 'unpaid';
  if (agreedPrice > 0 && paidAmount >= agreedPrice) {
    paymentStatus = 'paid';
  } else if (paidAmount > 0) {
    paymentStatus = 'partial';
  }

  return {
    project: {
      id: row.id,
      projectName: row.project_name,
      clientName,
      categoryName,
      description: row.description ?? undefined,
      agreedPrice,
      paidAmount,
      remainingAmount,
      paymentStatus,
      status,
      transactionDate: row.transaction_date,
      deadline: row.deadline,
    },
    payments,
    expenses,
    timeline,
    totalExpenses,
    projectProfit: paidAmount - totalExpenses,
  };
}

export function useProjectDetail(projectId: string) {
  const userEmail = useAuthStore((state) => state.userEmail);
  const isDemoMode = useAuthStore((state) => state.isDemoMode);

  return useQuery<ProjectDetailData | null>({
    queryKey: ['project', projectId, userEmail, isDemoMode],
    enabled: Boolean(projectId),
    queryFn: async () => {
      if (isDemoMode || !isSupabaseConfigured) {
        return buildDemoProjectDetail(projectId);
      }
      return fetchProjectDetailFromSupabase(projectId);
    },
  });
}

export interface AddPaymentInput {
  projectName: string;
  clientName: string;
  amount: number;
  paymentMethod: string;
  paymentType: string;
  notes?: string;
}

export function useAddPayment(projectId: string) {
  const queryClient = useQueryClient();
  const session = useAuthStore((state) => state.session);
  const isDemoMode = useAuthStore((state) => state.isDemoMode);

  return useMutation({
    mutationFn: async (input: AddPaymentInput) => {
      const today = getTodayIso();
      const demoPayload: Omit<PaymentRecord, 'id'> = {
        projectId,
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
        project_id: projectId,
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
        project_id: projectId,
        event_type: 'payment',
        description: `Pembayaran ${input.paymentType} diterima sebesar ${formatIDR(input.amount)}`,
        event_date: new Date().toISOString(),
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['project', projectId] });
      void queryClient.invalidateQueries({ queryKey: ['projects'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      void queryClient.invalidateQueries({ queryKey: ['finance'] });
      void queryClient.invalidateQueries({ queryKey: ['clients-with-stats'] });
    },
  });
}

export function useDeletePayment(projectId: string) {
  const queryClient = useQueryClient();
  const session = useAuthStore((state) => state.session);
  const isDemoMode = useAuthStore((state) => state.isDemoMode);

  return useMutation({
    mutationFn: async (paymentId: string) => {
      if (isDemoMode || !isSupabaseConfigured || !session?.user?.id) {
        useDemoDataStore.getState().deletePayment(paymentId);
        return;
      }

      const { error } = await supabase
        .from('payments')
        .delete()
        .eq('id', paymentId);

      if (error) {
        useDemoDataStore.getState().deletePayment(paymentId);
      }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['project', projectId] });
      void queryClient.invalidateQueries({ queryKey: ['projects'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      void queryClient.invalidateQueries({ queryKey: ['finance'] });
      void queryClient.invalidateQueries({ queryKey: ['clients-with-stats'] });
    },
  });
}

export interface AddProjectExpenseInput {
  title: string;
  categoryName: string;
  amount: number;
  notes?: string;
}

export function useAddProjectExpense(projectId: string) {
  const queryClient = useQueryClient();
  const session = useAuthStore((state) => state.session);
  const isDemoMode = useAuthStore((state) => state.isDemoMode);

  return useMutation({
    mutationFn: async (input: AddProjectExpenseInput) => {
      const today = getTodayIso();
      const demoPayload: Omit<ExpenseRecord, 'id'> = {
        projectId,
        title: input.title.trim(),
        categoryName: input.categoryName,
        amount: input.amount,
        expenseDate: today,
        expenseType: 'project',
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

      const { error } = await supabase.from('expenses').insert({
        user_id: session.user.id,
        project_id: projectId,
        category_id: categoryId,
        title: input.title.trim(),
        amount: input.amount,
        expense_date: today,
        expense_type: 'project',
        notes: input.notes?.trim() || null,
      });

      if (error) {
        return useDemoDataStore.getState().addExpense(demoPayload);
      }

      await supabase.from('project_timeline').insert({
        user_id: session.user.id,
        project_id: projectId,
        event_type: 'expense',
        description: `Pengeluaran ${input.title.trim()} (-${formatIDR(input.amount)})`,
        event_date: new Date().toISOString(),
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['project', projectId] });
      void queryClient.invalidateQueries({ queryKey: ['projects'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      void queryClient.invalidateQueries({ queryKey: ['finance'] });
      void queryClient.invalidateQueries({ queryKey: ['clients-with-stats'] });
    },
  });
}

export function useDeleteProjectExpense(projectId: string) {
  const queryClient = useQueryClient();
  const session = useAuthStore((state) => state.session);
  const isDemoMode = useAuthStore((state) => state.isDemoMode);

  return useMutation({
    mutationFn: async (expenseId: string) => {
      if (isDemoMode || !isSupabaseConfigured || !session?.user?.id) {
        useDemoDataStore.getState().deleteExpense(expenseId);
        return;
      }

      const { error } = await supabase
        .from('expenses')
        .delete()
        .eq('id', expenseId);

      if (error) {
        useDemoDataStore.getState().deleteExpense(expenseId);
      }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['project', projectId] });
      void queryClient.invalidateQueries({ queryKey: ['projects'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      void queryClient.invalidateQueries({ queryKey: ['finance'] });
      void queryClient.invalidateQueries({ queryKey: ['clients-with-stats'] });
    },
  });
}

export function useUpdateProjectStatus(projectId: string) {
  const queryClient = useQueryClient();
  const session = useAuthStore((state) => state.session);
  const isDemoMode = useAuthStore((state) => state.isDemoMode);

  return useMutation({
    mutationFn: async (status: ProjectStatus) => {
      if (isDemoMode || !isSupabaseConfigured || !session?.user?.id) {
        useDemoDataStore.getState().updateProjectStatus(projectId, status);
        return;
      }

      const { error } = await supabase
        .from('projects')
        .update({ project_status: status })
        .eq('id', projectId);

      if (error) {
        useDemoDataStore.getState().updateProjectStatus(projectId, status);
        return;
      }

      const statusLabel = PROJECT_STATUS_META[status]?.label ?? status;
      await supabase.from('project_timeline').insert({
        user_id: session.user.id,
        project_id: projectId,
        event_type: 'status',
        description: `Status proyek diubah ke ${statusLabel}`,
        event_date: new Date().toISOString(),
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['project', projectId] });
      void queryClient.invalidateQueries({ queryKey: ['projects'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      void queryClient.invalidateQueries({ queryKey: ['finance'] });
      void queryClient.invalidateQueries({ queryKey: ['clients-with-stats'] });
    },
  });
}

export function useDeleteProject() {
  const queryClient = useQueryClient();
  const session = useAuthStore((state) => state.session);
  const isDemoMode = useAuthStore((state) => state.isDemoMode);

  return useMutation({
    mutationFn: async (projectId: string) => {
      if (isDemoMode || !isSupabaseConfigured || !session?.user?.id) {
        useDemoDataStore.getState().deleteProject(projectId);
        return;
      }

      const { error } = await supabase
        .from('projects')
        .delete()
        .eq('id', projectId);

      if (error) {
        useDemoDataStore.getState().deleteProject(projectId);
      }
    },
    onSuccess: (_data, projectId) => {
      queryClient.removeQueries({ queryKey: ['project', projectId] });
      void queryClient.invalidateQueries({ queryKey: ['projects'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      void queryClient.invalidateQueries({ queryKey: ['finance'] });
      void queryClient.invalidateQueries({ queryKey: ['clients-with-stats'] });
    },
  });
}
