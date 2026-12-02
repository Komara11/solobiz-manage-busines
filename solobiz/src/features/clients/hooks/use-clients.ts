import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { CreateClientFormValues } from '@/schemas/client';
import { useAuthStore } from '@/stores/auth-store';
import { useDemoDataStore } from '@/stores/demo-data-store';
import { ClientItem, ClientWithStats } from '@/types/client';

interface SupabaseClientRow {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  company_name: string | null;
  address: string | null;
  notes: string | null;
}

interface SupabaseProjectRow {
  id: string;
  client_id: string;
  agreed_price: number;
  project_status: string;
  transaction_date: string;
}

interface SupabasePaymentRow {
  project_id: string;
  amount: number;
}

function buildDemoClientsWithStats(): ClientWithStats[] {
  const { clients, projects } = useDemoDataStore.getState();

  return clients.map((client) => {
    const normalizedClientName = client.name.trim().toLowerCase();
    const clientProjects = projects.filter(
      (p) => p.clientName.trim().toLowerCase() === normalizedClientName
    );

    let projectCount = 0;
    let totalTransactionValue = 0;
    let totalPaid = 0;
    let totalReceivables = 0;
    let lastTransactionDate: string | null = null;

    for (const proj of clientProjects) {
      if (
        !lastTransactionDate ||
        proj.transactionDate > lastTransactionDate
      ) {
        lastTransactionDate = proj.transactionDate;
      }

      totalPaid += proj.paidAmount;

      if (proj.status === 'Cancelled') {
        continue;
      }

      projectCount += 1;

      if (proj.status !== 'Lead') {
        totalTransactionValue += proj.agreedPrice;
        totalReceivables += proj.remainingAmount;
      }
    }

    return {
      ...client,
      projectCount,
      totalTransactionValue,
      totalPaid,
      totalReceivables,
      lastTransactionDate,
    };
  });
}

async function fetchClientsWithStatsFromSupabase(): Promise<ClientWithStats[]> {
  const [clientsRes, projectsRes, paymentsRes] = await Promise.all([
    supabase
      .from('clients')
      .select('id, name, phone, email, company_name, address, notes')
      .order('created_at', { ascending: false }),
    supabase
      .from('projects')
      .select('id, client_id, agreed_price, project_status, transaction_date'),
    supabase.from('payments').select('project_id, amount'),
  ]);

  if (clientsRes.error || projectsRes.error || paymentsRes.error) {
    return buildDemoClientsWithStats();
  }

  const clients = (clientsRes.data ?? []) as SupabaseClientRow[];
  const projects = (projectsRes.data ?? []) as SupabaseProjectRow[];
  const payments = (paymentsRes.data ?? []) as SupabasePaymentRow[];

  const paidByProject = new Map<string, number>();
  for (const pay of payments) {
    paidByProject.set(
      pay.project_id,
      (paidByProject.get(pay.project_id) ?? 0) + (Number(pay.amount) || 0)
    );
  }

  const projectsByClient = new Map<string, SupabaseProjectRow[]>();
  for (const proj of projects) {
    const list = projectsByClient.get(proj.client_id) ?? [];
    list.push(proj);
    projectsByClient.set(proj.client_id, list);
  }

  return clients.map((client) => {
    const clientProjects = projectsByClient.get(client.id) ?? [];

    let projectCount = 0;
    let totalTransactionValue = 0;
    let totalPaid = 0;
    let totalReceivables = 0;
    let lastTransactionDate: string | null = null;

    for (const proj of clientProjects) {
      if (
        !lastTransactionDate ||
        proj.transaction_date > lastTransactionDate
      ) {
        lastTransactionDate = proj.transaction_date;
      }

      const paid = paidByProject.get(proj.id) ?? 0;
      totalPaid += paid;

      if (proj.project_status === 'Cancelled') {
        continue;
      }

      projectCount += 1;

      if (proj.project_status !== 'Lead') {
        const agreed = Number(proj.agreed_price) || 0;
        totalTransactionValue += agreed;
        totalReceivables += Math.max(0, agreed - paid);
      }
    }

    return {
      id: client.id,
      name: client.name,
      phone: client.phone ?? undefined,
      email: client.email ?? undefined,
      companyName: client.company_name ?? undefined,
      address: client.address ?? undefined,
      notes: client.notes ?? undefined,
      projectCount,
      totalTransactionValue,
      totalPaid,
      totalReceivables,
      lastTransactionDate,
    };
  });
}

export function useClientsWithStats() {
  const userEmail = useAuthStore((state) => state.userEmail);
  const isDemoMode = useAuthStore((state) => state.isDemoMode);

  return useQuery<ClientWithStats[]>({
    queryKey: ['clients-with-stats', userEmail, isDemoMode],
    queryFn: async () => {
      if (isDemoMode || !isSupabaseConfigured) {
        return buildDemoClientsWithStats();
      }
      return fetchClientsWithStatsFromSupabase();
    },
  });
}

export function useCreateClient() {
  const queryClient = useQueryClient();
  const session = useAuthStore((state) => state.session);
  const isDemoMode = useAuthStore((state) => state.isDemoMode);

  return useMutation({
    mutationFn: async (values: CreateClientFormValues): Promise<ClientItem> => {
      const payload: Omit<ClientItem, 'id'> = {
        name: values.name.trim(),
        phone: values.phone?.trim() || undefined,
        email: values.email?.trim() || undefined,
        companyName: values.companyName?.trim() || undefined,
        address: values.address?.trim() || undefined,
        notes: values.notes?.trim() || undefined,
      };

      if (isDemoMode || !isSupabaseConfigured || !session?.user?.id) {
        return useDemoDataStore.getState().addClient(payload);
      }

      const { data, error } = await supabase
        .from('clients')
        .insert({
          user_id: session.user.id,
          name: payload.name,
          phone: payload.phone ?? null,
          email: payload.email ?? null,
          company_name: payload.companyName ?? null,
          address: payload.address ?? null,
          notes: payload.notes ?? null,
        })
        .select('id, name, phone, email, company_name, address, notes')
        .single();

      if (error || !data) {
        return useDemoDataStore.getState().addClient(payload);
      }

      const row = data as SupabaseClientRow;
      return {
        id: row.id,
        name: row.name,
        phone: row.phone ?? undefined,
        email: row.email ?? undefined,
        companyName: row.company_name ?? undefined,
        address: row.address ?? undefined,
        notes: row.notes ?? undefined,
      };
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['clients'] });
      void queryClient.invalidateQueries({ queryKey: ['clients-with-stats'] });
    },
  });
}
