export interface Shop {
  shopId?: number; publicCode?: string; shopName: string; shopType: string; slug: string;
  description: string | null; address: string | null; contactNo: string | null;
  openingHours: string | null; logoUrl: string | null; isActive: boolean;
  isBlocked?: boolean; planExpiresOn?: string | null;
}
export interface Category {
  categoryId?: number; categoryName: string; imageUrl: string | null; displayOrder: number; isActive: boolean;
}
export interface Item {
  itemId?: number; categoryId: number; itemName: string; description: string | null; unit: string | null;
  price: number; discountPrice: number | null; imageUrl: string | null; displayOrder: number;
  isAvailable: boolean; isFeatured: boolean; isActive: boolean; foodType: string | null;
}
export interface PublicMenu { shop: Shop; categories: Category[]; items: Item[]; }
export interface Dashboard { categories: number; items: number; activeItems: number; inactiveItems: number; recent: Item[]; }
export interface Me { fullName: string; email: string; isSuperAdmin: boolean; }
export interface Account {
  adminId: number; fullName: string; email: string; shopId: number | null; shopName: string | null;
  contactNo: string | null; isBlocked: boolean; planExpiresOn: string | null;
}
