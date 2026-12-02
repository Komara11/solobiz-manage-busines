import { create } from 'zustand';

import { MOCK_PROJECTS } from '@/features/projects/data/mock-projects';
import { AvatarPresetId } from '@/components/ui/UserAvatar';
import { formatIDR } from '@/lib/format';
import { ClientItem } from '@/types/client';
import { PaymentStatus } from '@/types/dashboard';
import {
  EXPENSE_CATEGORIES,
  ExpenseRecord,
  PAYMENT_METHODS,
  PaymentRecord,
  ProjectTimelineEvent,
} from '@/types/finance';
import { PROJECT_STATUS_META, ProjectItem, ProjectStatus } from '@/types/project';
import { ServiceCatalogItem } from '@/types/service';

const INITIAL_DEMO_CLIENTS: ClientItem[] = [
  {
    id: 'client-1',
    name: 'Budi Santoso',
    phone: '081234567890',
    email: 'budi@nusantara.co.id',
    companyName: 'PT Nusantara',
    address: 'Jl. Sudirman No. 45, Jakarta Selatan',
  },
  {
    id: 'client-2',
    name: 'Rina Wijaya',
    phone: '081298765432',
    email: 'rina@kopisenja.id',
    companyName: 'Kopi Senja',
    address: 'Jl. Braga No. 18, Bandung',
  },
  {
    id: 'client-3',
    name: 'dr. Hendra Kusuma',
    phone: '081345678901',
    email: 'hendra@kliniksehat.id',
    companyName: 'Klinik Sehat',
    address: 'Jl. Diponegoro No. 12, Surabaya',
  },
  {
    id: 'client-4',
    name: 'Aditya Pratama',
    phone: '081567890123',
    email: 'aditya.pratama@gmail.com',
  },
  {
    id: 'client-5',
    name: 'Dimas Prasetyo',
    phone: '081678901234',
    email: 'dimas@tokokita.id',
    companyName: 'TokoKita',
  },
  {
    id: 'client-6',
    name: 'CV Maju Lancar',
    phone: '081789012345',
    email: 'admin@majulancar.co.id',
    companyName: 'CV Maju Lancar',
  },
  {
    id: 'client-7',
    name: 'Nadia Putri',
    phone: '081890123456',
    email: 'nadia@studioruang.id',
    companyName: 'Studio Ruang',
  },
  {
    id: 'client-8',
    name: 'Panitia Harmoni',
    phone: '081901234567',
  },
];

const INITIAL_DEMO_SERVICES: ServiceCatalogItem[] = [
  {
    id: 'srv-1',
    name: 'Landing Page',
    categoryName: 'Website Development',
    standardPrice: 750_000,
    isActive: true,
  },
  {
    id: 'srv-2',
    name: 'Company Profile',
    categoryName: 'Website Development',
    standardPrice: 1_500_000,
    isActive: true,
  },
  {
    id: 'srv-3',
    name: 'Web Application',
    categoryName: 'Software Development',
    standardPrice: 2_000_000,
    isActive: true,
  },
  {
    id: 'srv-4',
    name: 'Undangan Digital',
    categoryName: 'Digital Invitation',
    standardPrice: 150_000,
    isActive: true,
  },
  {
    id: 'srv-5',
    name: 'Maintenance Website',
    categoryName: 'Maintenance',
    standardPrice: 300_000,
    isActive: true,
  },
  {
    id: 'srv-6',
    name: 'Desain UI/UX Mobile',
    categoryName: 'UI/UX Design',
    standardPrice: 1_200_000,
    isActive: true,
  },
];

const INITIAL_DEMO_PAYMENTS: PaymentRecord[] = [
  {
    id: 'pay-1',
    projectId: 'proj-nusantara-01',
    projectName: 'Company Profile PT Nusantara',
    clientName: 'Budi Santoso',
    amount: 2_500_000,
    paymentDate: '2026-12-02',
    paymentMethod: 'Transfer Bank',
    paymentType: 'DP',
    notes: 'DP tahap 1 via BCA',
  },
  {
    id: 'pay-2',
    projectId: 'proj-kopi-senja-02',
    projectName: 'Landing Page Kopi Senja',
    clientName: 'Rina Wijaya',
    amount: 750_000,
    paymentDate: '2026-12-01',
    paymentMethod: 'QRIS',
    paymentType: 'Pelunasan',
    notes: 'Pelunasan setelah website live',
  },
  {
    id: 'pay-3',
    projectId: 'proj-kopi-senja-02',
    projectName: 'Landing Page Kopi Senja',
    clientName: 'Rina Wijaya',
    amount: 750_000,
    paymentDate: '2026-11-18',
    paymentMethod: 'Transfer Bank',
    paymentType: 'DP',
  },
  {
    id: 'pay-4',
    projectId: 'proj-adit-maya-04',
    projectName: 'Undangan Digital Adit & Maya',
    clientName: 'Aditya Pratama',
    amount: 350_000,
    paymentDate: '2026-11-30',
    paymentMethod: 'E-Wallet',
    paymentType: 'Pelunasan',
  },
  {
    id: 'pay-5',
    projectId: 'proj-klinik-03',
    projectName: 'Sistem Antrian Klinik Sehat',
    clientName: 'dr. Hendra Kusuma',
    amount: 3_000_000,
    paymentDate: '2026-11-20',
    paymentMethod: 'Transfer Bank',
    paymentType: 'DP',
  },
  {
    id: 'pay-6',
    projectId: 'proj-tokobaju-05',
    projectName: 'Redesign UI Aplikasi TokoKita',
    clientName: 'Dimas Prasetyo',
    amount: 1_400_000,
    paymentDate: '2026-12-01',
    paymentMethod: 'Transfer Bank',
    paymentType: 'DP',
  },
];

const INITIAL_DEMO_EXPENSES: ExpenseRecord[] = [
  {
    id: 'exp-1',
    projectId: 'proj-nusantara-01',
    categoryName: 'Domain',
    title: 'Domain ptnusantara.co.id (1 tahun)',
    amount: 275_000,
    expenseDate: '2026-11-25',
    expenseType: 'project',
  },
  {
    id: 'exp-2',
    projectId: 'proj-nusantara-01',
    categoryName: 'Hosting',
    title: 'Cloud Hosting Starter',
    amount: 350_000,
    expenseDate: '2026-11-26',
    expenseType: 'project',
  },
  {
    id: 'exp-3',
    projectId: 'proj-klinik-03',
    categoryName: 'Asset Design',
    title: 'Ikon & Ilustrasi Medis Premium',
    amount: 180_000,
    expenseDate: '2026-11-12',
    expenseType: 'project',
  },
  {
    id: 'exp-4',
    projectId: null,
    categoryName: 'Internet',
    title: 'Paket Internet Fiber Bulanan',
    amount: 420_000,
    expenseDate: '2026-12-01',
    expenseType: 'operational',
  },
  {
    id: 'exp-5',
    projectId: null,
    categoryName: 'Software Subscription',
    title: 'Figma Pro & Cloud Tools',
    amount: 225_000,
    expenseDate: '2026-11-28',
    expenseType: 'operational',
  },
];

const INITIAL_DEMO_TIMELINE: ProjectTimelineEvent[] = [
  {
    id: 'tl-1',
    projectId: 'proj-nusantara-01',
    eventType: 'payment',
    description: 'Pembayaran DP diterima sebesar Rp2.500.000',
    eventDate: '2026-12-02',
  },
  {
    id: 'tl-2',
    projectId: 'proj-nusantara-01',
    eventType: 'expense',
    description: 'Pengeluaran Cloud Hosting Starter (-Rp350.000)',
    eventDate: '2026-11-26',
  },
  {
    id: 'tl-3',
    projectId: 'proj-nusantara-01',
    eventType: 'status',
    description: 'Status proyek diperbarui ke Dikerjakan',
    eventDate: '2026-11-25',
  },
  {
    id: 'tl-4',
    projectId: 'proj-nusantara-01',
    eventType: 'created',
    description: 'Proyek dibuat dengan nilai Rp4.500.000',
    eventDate: '2026-11-24',
  },
  {
    id: 'tl-5',
    projectId: 'proj-kopi-senja-02',
    eventType: 'status',
    description: 'Proyek diselesaikan (Selesai)',
    eventDate: '2026-12-01',
  },
  {
    id: 'tl-6',
    projectId: 'proj-kopi-senja-02',
    eventType: 'payment',
    description: 'Pelunasan diterima sebesar Rp750.000',
    eventDate: '2026-12-01',
  },
  {
    id: 'tl-7',
    projectId: 'proj-klinik-03',
    eventType: 'status',
    description: 'Status proyek diperbarui ke Revisi',
    eventDate: '2026-11-28',
  },
];

function recalculateProjectFinancials(
  project: ProjectItem,
  allPayments: PaymentRecord[]
): ProjectItem {
  const paidAmount = allPayments
    .filter((p) => p.projectId === project.id)
    .reduce((sum, p) => sum + p.amount, 0);

  const remainingAmount =
    project.status === 'Cancelled'
      ? 0
      : Math.max(0, project.agreedPrice - paidAmount);

  let paymentStatus: PaymentStatus = 'unpaid';
  if (project.agreedPrice > 0 && paidAmount >= project.agreedPrice) {
    paymentStatus = 'paid';
  } else if (paidAmount > 0) {
    paymentStatus = 'partial';
  }

  return {
    ...project,
    paidAmount,
    remainingAmount,
    paymentStatus,
  };
}

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export interface UserProfile {
  fullName: string;
  phone: string;
  avatarId: AvatarPresetId;
  currency: string;
  timezone: string;
}

interface DemoDataState {
  profile: UserProfile;
  projects: ProjectItem[];
  clients: ClientItem[];
  services: ServiceCatalogItem[];
  payments: PaymentRecord[];
  expenses: ExpenseRecord[];
  timeline: ProjectTimelineEvent[];
  paymentMethods: string[];
  expenseCategories: string[];
  updateProfile: (updates: Partial<UserProfile>) => void;
  addPaymentMethod: (name: string) => void;
  removePaymentMethod: (name: string) => void;
  addExpenseCategory: (name: string) => void;
  removeExpenseCategory: (name: string) => void;
  addClient: (input: Omit<ClientItem, 'id'>) => ClientItem;
  updateClient: (
    clientId: string,
    values: Partial<Omit<ClientItem, 'id'>>
  ) => void;
  deleteClient: (clientId: string) => void;
  addProject: (input: Omit<ProjectItem, 'id'>) => ProjectItem;
  addPayment: (input: Omit<PaymentRecord, 'id'>) => PaymentRecord;
  deletePayment: (paymentId: string) => void;
  addExpense: (input: Omit<ExpenseRecord, 'id'>) => ExpenseRecord;
  deleteExpense: (expenseId: string) => void;
  updateProjectStatus: (projectId: string, status: ProjectStatus) => void;
  deleteProject: (projectId: string) => void;
}

export const useDemoDataStore = create<DemoDataState>((set) => ({
  profile: {
    fullName: '',
    phone: '',
    avatarId: 'initials',
    currency: 'IDR',
    timezone: 'Asia/Jakarta',
  },
  projects: MOCK_PROJECTS,
  clients: INITIAL_DEMO_CLIENTS,
  services: INITIAL_DEMO_SERVICES,
  payments: INITIAL_DEMO_PAYMENTS,
  expenses: INITIAL_DEMO_EXPENSES,
  timeline: INITIAL_DEMO_TIMELINE,
  paymentMethods: [...PAYMENT_METHODS],
  expenseCategories: [...EXPENSE_CATEGORIES],

  updateProfile: (updates) => {
    set((state) => ({
      profile: { ...state.profile, ...updates },
    }));
  },

  addPaymentMethod: (name) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    set((state) => {
      const exists = state.paymentMethods.some(
        (m) => m.toLowerCase() === trimmed.toLowerCase()
      );
      if (exists) return {};
      return { paymentMethods: [...state.paymentMethods, trimmed] };
    });
  },

  removePaymentMethod: (name) => {
    set((state) => {
      if (state.paymentMethods.length <= 1) return {};
      return {
        paymentMethods: state.paymentMethods.filter((m) => m !== name),
      };
    });
  },

  addExpenseCategory: (name) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    set((state) => {
      const exists = state.expenseCategories.some(
        (c) => c.toLowerCase() === trimmed.toLowerCase()
      );
      if (exists) return {};
      return { expenseCategories: [...state.expenseCategories, trimmed] };
    });
  },

  removeExpenseCategory: (name) => {
    set((state) => {
      if (state.expenseCategories.length <= 1) return {};
      return {
        expenseCategories: state.expenseCategories.filter((c) => c !== name),
      };
    });
  },

  addClient: (input) => {
    const newClient: ClientItem = {
      id: `client-${Date.now()}`,
      ...input,
    };
    set((state) => ({
      clients: [newClient, ...state.clients],
    }));
    return newClient;
  },

  addProject: (input) => {
    const newProject: ProjectItem = {
      id: `proj-${Date.now()}`,
      ...input,
    };
    const createdEvent: ProjectTimelineEvent = {
      id: `tl-${Date.now()}`,
      projectId: newProject.id,
      eventType: 'created',
      description: `Proyek dibuat dengan nilai ${formatIDR(newProject.agreedPrice)}`,
      eventDate: newProject.transactionDate || getTodayIso(),
    };
    set((state) => ({
      projects: [newProject, ...state.projects],
      timeline: [createdEvent, ...state.timeline],
    }));
    return newProject;
  },

  addPayment: (input) => {
    const newPayment: PaymentRecord = {
      id: `pay-${Date.now()}`,
      ...input,
    };
    const event: ProjectTimelineEvent = {
      id: `tl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      projectId: input.projectId,
      eventType: 'payment',
      description: `Pembayaran ${input.paymentType} diterima sebesar ${formatIDR(input.amount)}`,
      eventDate: input.paymentDate || getTodayIso(),
    };

    set((state) => {
      const nextPayments = [newPayment, ...state.payments];
      const nextProjects = state.projects.map((proj) =>
        proj.id === input.projectId
          ? recalculateProjectFinancials(proj, nextPayments)
          : proj
      );
      return {
        payments: nextPayments,
        projects: nextProjects,
        timeline: [event, ...state.timeline],
      };
    });

    return newPayment;
  },

  deletePayment: (paymentId) => {
    set((state) => {
      const target = state.payments.find((p) => p.id === paymentId);
      const nextPayments = state.payments.filter((p) => p.id !== paymentId);
      if (!target) {
        return { payments: nextPayments };
      }

      const nextProjects = state.projects.map((proj) =>
        proj.id === target.projectId
          ? recalculateProjectFinancials(proj, nextPayments)
          : proj
      );
      const event: ProjectTimelineEvent = {
        id: `tl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        projectId: target.projectId,
        eventType: 'payment',
        description: `Pembayaran ${formatIDR(target.amount)} dihapus & saldo dihitung ulang`,
        eventDate: getTodayIso(),
      };

      return {
        payments: nextPayments,
        projects: nextProjects,
        timeline: [event, ...state.timeline],
      };
    });
  },

  addExpense: (input) => {
    const newExpense: ExpenseRecord = {
      id: `exp-${Date.now()}`,
      ...input,
    };
    set((state) => {
      const nextTimeline = [...state.timeline];
      if (input.projectId) {
        nextTimeline.unshift({
          id: `tl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          projectId: input.projectId,
          eventType: 'expense',
          description: `Pengeluaran ${input.title} (-${formatIDR(input.amount)})`,
          eventDate: input.expenseDate || getTodayIso(),
        });
      }
      return {
        expenses: [newExpense, ...state.expenses],
        timeline: nextTimeline,
      };
    });
    return newExpense;
  },

  deleteExpense: (expenseId) => {
    set((state) => ({
      expenses: state.expenses.filter((e) => e.id !== expenseId),
    }));
  },

  updateProjectStatus: (projectId, status) => {
    const statusLabel = PROJECT_STATUS_META[status]?.label ?? status;
    set((state) => {
      const nextProjects = state.projects.map((proj) => {
        if (proj.id !== projectId) return proj;
        const remainingAmount =
          status === 'Cancelled'
            ? 0
            : Math.max(0, proj.agreedPrice - proj.paidAmount);
        return {
          ...proj,
          status,
          remainingAmount,
        };
      });
      const event: ProjectTimelineEvent = {
        id: `tl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        projectId,
        eventType: 'status',
        description: `Status proyek diubah ke ${statusLabel}`,
        eventDate: getTodayIso(),
      };
      return {
        projects: nextProjects,
        timeline: [event, ...state.timeline],
      };
    });
  },

  deleteProject: (projectId) => {
    set((state) => ({
      projects: state.projects.filter((proj) => proj.id !== projectId),
    }));
  },

  updateClient: (clientId, values) => {
    set((state) => {
      const target = state.clients.find((c) => c.id === clientId);
      if (!target) return {};

      const oldName = target.name.trim().toLowerCase();
      const nextName = values.name?.trim();
      const nameChanged = Boolean(
        nextName && nextName.toLowerCase() !== oldName
      );

      const nextClients = state.clients.map((client) =>
        client.id === clientId ? { ...client, ...values } : client
      );

      if (!nameChanged || !nextName) {
        return { clients: nextClients };
      }

      const nextProjects = state.projects.map((proj) =>
        proj.clientName.trim().toLowerCase() === oldName
          ? { ...proj, clientName: nextName }
          : proj
      );

      const nextPayments = state.payments.map((pay) =>
        pay.clientName.trim().toLowerCase() === oldName
          ? { ...pay, clientName: nextName }
          : pay
      );

      return {
        clients: nextClients,
        projects: nextProjects,
        payments: nextPayments,
      };
    });
  },

  deleteClient: (clientId) => {
    set((state) => ({
      clients: state.clients.filter((client) => client.id !== clientId),
    }));
  },
}));
