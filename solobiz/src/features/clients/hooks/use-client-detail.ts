import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { CreateClientFormValues } from '@/schemas/client';
import { useAuthStore } from '@/stores/auth-store';
import { useDemoDataStore } from '@/stores/demo-data-store';
import { ClientItem } from '@/types/client';
import { PaymentStatus } from '@/types/dashboard';
import { ProjectItem, ProjectStatus } from '@/types/project';

export interface ClientDetailData {
  client: ClientItem;
  projects: ProjectItem[];
  projectCount: number;
  totalTransactionValue: number;
  totalPaid: number;
  totalReceivables: number;
}

interface SupabaseClientRow {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  company_name: string | null;
  address: string | null;
  notes: string | null;
}

interface SupabaseClientProjectRow {
  id: string;
  project_name: string;
  description: string | null;
  agreed_price: number;
  project_status: string;
  transaction_date: string;
  deadline: string | null;
  service_categories: { name: string } | { name: string }[] | null;
}

interface SupabasePaymentRow {
  project_id: string;
  amount: number;
}

function resolveRelationName(
  relation: { name: string } | { name: string }[] | null,
  fallback: string
): string {
  if (!relation) return fallback;
  if (Array.isArray(relation)) return relation[0]?.name ?? fallback;
  return relation.name ?? fallback;
}

function buildDemoClientDetail(clientId: string): ClientDetailData | null {
  const { clients, projects } = useDemoDataStore.getState();
  const client = clients.find((c) => c.id === clientId);
  if (!client) return null;

  const normalizedName = client.name.trim().toLowerCase();
  const clientProjects = projects
    .filter((p) => p.clientName.trim().toLowerCase() === normalizedName)
    .sort((a, b) => b.transactionDate.localeCompare(a.transactionDate));

  let projectCount = 0;
  let totalTransactionValue = 0;
  let totalPaid = 0;
  let totalReceivables = 0;

  for (const proj of clientProjects) {
    totalPaid += proj.paidAmount;
    if (proj.status === 'Cancelled') continue;
    projectCount += 1;
    if (proj.status !== 'Lead') {
      totalTransactionValue += proj.agreedPrice;
      totalReceivables += proj.remainingAmount;
    }
  }

  return {
    client,
    projects: clientProjects,
    projectCount,
    totalTransactionValue,
    totalPaid,
    totalReceivables,
  };
}

async function fetchClientDetailFromSupabase(
  clientId: string
): Promise<ClientDetailData | null> {
  const [clientRes, projectsRes, paymentsRes] = await Promise.all([
    supabase
      .from('clients')
      .select('id, name, phone, email, company_name, address, notes')
      .eq('id', clientId)
      .maybeSingle(),
    supabase
      .from('projects')
      .select(
        'id, project_name, description, agreed_price, project_status, transaction_date, deadline, service_categories(name)'
      )
      .eq('client_id', clientId)
      .order('transaction_date', { ascending: false }),
    supabase.from('payments').select('project_id, amount'),
  ]);

  if (clientRes.error || projectsRes.error || paymentsRes.error) {
    return buildDemoClientDetail(clientId);
  }

  if (!clientRes.data) {
    return buildDemoClientDetail(clientId);
  }

  const cRow = clientRes.data as SupabaseClientRow;
  const client: ClientItem = {
    id: cRow.id,
    name: cRow.name,
    phone: cRow.phone ?? undefined,
    email: cRow.email ?? undefined,
    companyName: cRow.company_name ?? undefined,
    address: cRow.address ?? undefined,
    notes: cRow.notes ?? undefined,
  };

  const paidByProject = new Map<string, number>();
  for (const pay of (paymentsRes.data ?? []) as SupabasePaymentRow[]) {
    paidByProject.set(
      pay.project_id,
      (paidByProject.get(pay.project_id) ?? 0) + (Number(pay.amount) || 0)
    );
  }

  let projectCount = 0;
  let totalTransactionValue = 0;
  let totalPaid = 0;
  let totalReceivables = 0;

  const clientProjects: ProjectItem[] = (
    (projectsRes.data ?? []) as unknown as SupabaseClientProjectRow[]
  ).map((p) => {
    const agreedPrice = Number(p.agreed_price) || 0;
    const paidAmount = paidByProject.get(p.id) ?? 0;
    const status = p.project_status as ProjectStatus;
    const remainingAmount =
      status === 'Cancelled' ? 0 : Math.max(0, agreedPrice - paidAmount);

    let paymentStatus: PaymentStatus = 'unpaid';
    if (agreedPrice > 0 && paidAmount >= agreedPrice) {
      paymentStatus = 'paid';
    } else if (paidAmount > 0) {
      paymentStatus = 'partial';
    }

    totalPaid += paidAmount;
    if (status !== 'Cancelled') {
      projectCount += 1;
      if (status !== 'Lead') {
        totalTransactionValue += agreedPrice;
        totalReceivables += remainingAmount;
      }
    }

    return {
      id: p.id,
      projectName: p.project_name,
      clientName: client.name,
      categoryName: resolveRelationName(p.service_categories, 'Jasa Digital'),
      description: p.description ?? undefined,
      agreedPrice,
      paidAmount,
      remainingAmount,
      paymentStatus,
      status,
      transactionDate: p.transaction_date,
      deadline: p.deadline,
    };
  });

  return {
    client,
    projects: clientProjects,
    projectCount,
    totalTransactionValue,
    totalPaid,
    totalReceivables,
  };
}

export function useClientDetail(clientId: string) {
  const userEmail = useAuthStore((state) => state.userEmail);
  const isDemoMode = useAuthStore((state) => state.isDemoMode);

  return useQuery<ClientDetailData | null>({
    queryKey: ['client', clientId, userEmail, isDemoMode],
    enabled: Boolean(clientId),
    queryFn: async () => {
      if (isDemoMode || !isSupabaseConfigured) {
        return buildDemoClientDetail(clientId);
      }
      return fetchClientDetailFromSupabase(clientId);
    },
  });
}

export function useUpdateClient(clientId: string) {
  const queryClient = useQueryClient();
  const session = useAuthStore((state) => state.session);
  const isDemoMode = useAuthStore((state) => state.isDemoMode);

  return useMutation({
    mutationFn: async (values: CreateClientFormValues) => {
      const updates: Partial<Omit<ClientItem, 'id'>> = {
        name: values.name.trim(),
        phone: values.phone?.trim() || undefined,
        email: values.email?.trim() || undefined,
        companyName: values.companyName?.trim() || undefined,
        address: values.address?.trim() || undefined,
        notes: values.notes?.trim() || undefined,
      };

      if (isDemoMode || !isSupabaseConfigured || !session?.user?.id) {
        useDemoDataStore.getState().updateClient(clientId, updates);
        return;
      }

      const { error } = await supabase
        .from('clients')
        .update({
          name: updates.name,
          phone: updates.phone ?? null,
          email: updates.email ?? null,
          company_name: updates.companyName ?? null,
          address: updates.address ?? null,
          notes: updates.notes ?? null,
        })
        .eq('id', clientId);

      if (error) {
        useDemoDataStore.getState().updateClient(clientId, updates);
      }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['client', clientId] });
      void queryClient.invalidateQueries({ queryKey: ['clients'] });
      void queryClient.invalidateQueries({ queryKey: ['clients-with-stats'] });
      void queryClient.invalidateQueries({ queryKey: ['projects'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useDeleteClient() {
  const queryClient = useQueryClient();
  const session = useAuthStore((state) => state.session);
  const isDemoMode = useAuthStore((state) => state.isDemoMode);

  return useMutation({
    mutationFn: async (clientId: string) => {
      if (isDemoMode || !isSupabaseConfigured || !session?.user?.id) {
        useDemoDataStore.getState().deleteClient(clientId);
        return;
      }

      const { error } = await supabase
        .from('clients')
        .delete()
        .eq('id', clientId);

      if (error) {
        useDemoDataStore.getState().deleteClient(clientId);
      }
    },
    onSuccess: (_data, clientId) => {
      queryClient.removeQueries({ queryKey: ['client', clientId] });
      void queryClient.invalidateQueries({ queryKey: ['clients'] });
      void queryClient.invalidateQueries({ queryKey: ['clients-with-stats'] });
    },
  });
}
