import {
  DashboardData,
  RevenuePeriod,
  RevenuePoint,
} from '@/types/dashboard';

export const MOCK_REVENUE_BY_PERIOD: Record<RevenuePeriod, RevenuePoint[]> = {
  '7d': [
    { label: 'Kam', fullDateLabel: '26 Nov 2026', amount: 450_000 },
    { label: 'Jum', fullDateLabel: '27 Nov 2026', amount: 1_200_000 },
    { label: 'Sab', fullDateLabel: '28 Nov 2026', amount: 300_000 },
    { label: 'Min', fullDateLabel: '29 Nov 2026', amount: 0 },
    { label: 'Sen', fullDateLabel: '30 Nov 2026', amount: 1_500_000 },
    { label: 'Sel', fullDateLabel: '01 Des 2026', amount: 950_000 },
    { label: 'Rab', fullDateLabel: '02 Des 2026', amount: 2_500_000 },
  ],
  '30d': [
    { label: 'M1', fullDateLabel: '03–09 Nov 2026', amount: 2_250_000 },
    { label: 'M2', fullDateLabel: '10–16 Nov 2026', amount: 4_100_000 },
    { label: 'M3', fullDateLabel: '17–23 Nov 2026', amount: 3_450_000 },
    { label: 'M4', fullDateLabel: '24–30 Nov 2026', amount: 5_500_000 },
    { label: 'M5', fullDateLabel: '01–02 Des 2026', amount: 3_450_000 },
  ],
  '3m': [
    { label: 'Sep', fullDateLabel: 'September 2026', amount: 4_800_000 },
    { label: 'Okt', fullDateLabel: 'Oktober 2026', amount: 6_350_000 },
    { label: 'Nov', fullDateLabel: 'November 2026', amount: 7_600_000 },
  ],
  '6m': [
    { label: 'Jul', fullDateLabel: 'Juli 2026', amount: 3_200_000 },
    { label: 'Agu', fullDateLabel: 'Agustus 2026', amount: 4_150_000 },
    { label: 'Sep', fullDateLabel: 'September 2026', amount: 4_800_000 },
    { label: 'Okt', fullDateLabel: 'Oktober 2026', amount: 6_350_000 },
    { label: 'Nov', fullDateLabel: 'November 2026', amount: 7_600_000 },
    { label: 'Des', fullDateLabel: 'Desember 2026', amount: 3_450_000 },
  ],
  '12m': [
    { label: 'Jan', fullDateLabel: 'Januari 2026', amount: 2_400_000 },
    { label: 'Mar', fullDateLabel: 'Maret 2026', amount: 3_100_000 },
    { label: 'Mei', fullDateLabel: 'Mei 2026', amount: 3_800_000 },
    { label: 'Jul', fullDateLabel: 'Juli 2026', amount: 3_200_000 },
    { label: 'Sep', fullDateLabel: 'September 2026', amount: 4_800_000 },
    { label: 'Nov', fullDateLabel: 'November 2026', amount: 7_600_000 },
  ],
  ytd: [
    { label: 'Q1', fullDateLabel: 'Kuartal 1 2026', amount: 7_850_000 },
    { label: 'Q2', fullDateLabel: 'Kuartal 2 2026', amount: 10_400_000 },
    { label: 'Q3', fullDateLabel: 'Kuartal 3 2026', amount: 12_150_000 },
    { label: 'Q4', fullDateLabel: 'Kuartal 4 2026', amount: 17_400_000 },
  ],
};

export function getMockDashboardData(
  ownerName: string,
  period: RevenuePeriod
): DashboardData {
  return {
    ownerName,
    financial: {
      totalOmzet: 24_500_000,
      totalReceived: 18_750_000,
      totalReceivables: 5_750_000,
      totalExpenses: 2_450_000,
      netProfit: 16_300_000,
    },
    projectCounts: {
      total: 14,
      notStarted: 2,
      inProgress: 4,
      completed: 7,
      cancelled: 1,
    },
    activeProject: {
      id: 'proj-nusantara-01',
      projectName: 'Company Profile PT Nusantara',
      clientName: 'Budi Santoso',
      categoryName: 'Website Development',
      agreedPrice: 4_500_000,
      paidAmount: 2_500_000,
      remainingAmount: 2_000_000,
      deadline: '2026-12-08',
      status: 'In Progress',
      progressPercent: 56,
    },
    revenueSeries: MOCK_REVENUE_BY_PERIOD[period],
    recentTransactions: [
      {
        id: 'tx-1',
        projectName: 'Company Profile PT Nusantara',
        clientName: 'Budi Santoso',
        amount: 2_500_000,
        paymentDate: '2026-12-02',
        paymentStatus: 'partial',
        paymentType: 'DP 55%',
      },
      {
        id: 'tx-2',
        projectName: 'Landing Page Kopi Senja',
        clientName: 'Rina Wijaya',
        amount: 750_000,
        paymentDate: '2026-12-01',
        paymentStatus: 'paid',
        paymentType: 'Pelunasan',
      },
      {
        id: 'tx-3',
        projectName: 'Undangan Digital Adit & Maya',
        clientName: 'Aditya Pratama',
        amount: 250_000,
        paymentDate: '2026-11-30',
        paymentStatus: 'paid',
        paymentType: 'Lunas',
      },
      {
        id: 'tx-4',
        projectName: 'Maintenance Website Klinik Sehat',
        clientName: 'dr. Hendra Kusuma',
        amount: 500_000,
        paymentDate: '2026-11-28',
        paymentStatus: 'partial',
        paymentType: 'Cicilan 1',
      },
    ],
    isMockData: true,
  };
}
