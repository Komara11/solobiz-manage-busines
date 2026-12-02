export const SERVICE_CATEGORIES = [
  'Website Development',
  'Digital Invitation',
  'Software Development',
  'UI/UX Design',
  'Maintenance',
  'Academic Project',
  'Lainnya',
] as const;

export type ServiceCategoryName = (typeof SERVICE_CATEGORIES)[number];

export interface ServiceCatalogItem {
  id: string;
  name: string;
  categoryName: string;
  standardPrice: number;
  isActive: boolean;
}
