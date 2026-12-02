import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { CreateSaleFormValues, QuickClientFormValues } from '@/schemas/project';
import { useAuthStore } from '@/stores/auth-store';
import { useDemoDataStore } from '@/stores/demo-data-store';
import { ClientItem } from '@/types/client';
import { ProjectItem } from '@/types/project';

interface SupabaseClientRow {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  company_name: string | null;
}

export function useClientsList() {
  const userEmail = useAuthStore((state) => state.userEmail);
  const isDemoMode = useAuthStore((state) => state.isDemoMode);

  return useQuery<ClientItem[]>({
    queryKey: ['clients', userEmail, isDemoMode],
    queryFn: async () => {
      if (isDemoMode || !isSupabaseConfigured) {
        return useDemoDataStore.getState().clients;
      }

      const { data, error } = await supabase
        .from('clients')
        .select('id, name, phone, email, company_name')
        .order('created_at', { ascending: false });

      if (error || !data) {
        return useDemoDataStore.getState().clients;
      }

      return (data as SupabaseClientRow[]).map((row) => ({
        id: row.id,
        name: row.name,
        phone: row.phone ?? undefined,
        email: row.email ?? undefined,
        companyName: row.company_name ?? undefined,
      }));
    },
  });
}

export function useCreateQuickClient() {
  const queryClient = useQueryClient();
  const session = useAuthStore((state) => state.session);
  const isDemoMode = useAuthStore((state) => state.isDemoMode);

  return useMutation({
    mutationFn: async (values: QuickClientFormValues): Promise<ClientItem> => {
      const payload = {
        name: values.name.trim(),
        phone: values.phone?.trim() || undefined,
        companyName: values.companyName?.trim() || undefined,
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
          company_name: payload.companyName ?? null,
        })
        .select('id, name, phone, email, company_name')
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
      };
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['clients'] });
    },
  });
}

export interface CreateProjectPayload extends CreateSaleFormValues {
  clientName: string;
}

export function useCreateProject() {
  const queryClient = useQueryClient();
  const session = useAuthStore((state) => state.session);
  const isDemoMode = useAuthStore((state) => state.isDemoMode);

  return useMutation({
    mutationFn: async (values: CreateProjectPayload): Promise<ProjectItem> => {
      const demoPayload: Omit<ProjectItem, 'id'> = {
        projectName: values.projectName.trim(),
        clientName: values.clientName,
        categoryName: values.categoryName,
        description: values.description?.trim() || undefined,
        agreedPrice: values.agreedPrice,
        paidAmount: 0,
        remainingAmount: values.agreedPrice,
        paymentStatus: 'unpaid',
        status: values.status,
        transactionDate: values.transactionDate,
        deadline: values.deadline.trim() || null,
      };

      if (isDemoMode || !isSupabaseConfigured || !session?.user?.id) {
        return useDemoDataStore.getState().addProject(demoPayload);
      }

      let categoryId: string | null = null;
      const { data: existingCategory } = await supabase
        .from('service_categories')
        .select('id')
        .eq('name', values.categoryName)
        .maybeSingle();

      if (existingCategory?.id) {
        categoryId = existingCategory.id as string;
      } else {
        const { data: createdCategory } = await supabase
          .from('service_categories')
          .insert({
            user_id: session.user.id,
            name: values.categoryName,
          })
          .select('id')
          .single();
        categoryId = (createdCategory?.id as string | undefined) ?? null;
      }

      const { data, error } = await supabase
        .from('projects')
        .insert({
          user_id: session.user.id,
          client_id: values.clientId,
          service_id: values.serviceId || null,
          category_id: categoryId,
          project_name: values.projectName.trim(),
          description: values.description?.trim() || null,
          agreed_price: values.agreedPrice,
          project_status: values.status,
          transaction_date: values.transactionDate,
          deadline: values.deadline.trim() || null,
          notes: values.notes?.trim() || null,
        })
        .select('id')
        .single();

      if (error || !data) {
        return useDemoDataStore.getState().addProject(demoPayload);
      }

      return {
        id: data.id as string,
        ...demoPayload,
      };
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['projects'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      void queryClient.invalidateQueries({ queryKey: ['finance'] });
      void queryClient.invalidateQueries({ queryKey: ['clients-with-stats'] });
    },
  });
}
