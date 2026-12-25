import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Session } from './auth';
import { Account, Category, Dashboard, Item, Me, PublicMenu, Shop } from './models';

@Injectable({ providedIn: 'root' })
export class Api {
  private http = inject(HttpClient);

  login(email: string, password: string) { return this.http.post<Session>('/api/auth/login', { email, password }); }
  register(fullName: string, email: string, password: string) {
    return this.http.post<Session>('/api/auth/register', { fullName, email, password });
  }

  shop() { return this.http.get<Shop | null>('/api/shop'); }
  saveShop(s: Shop) { return this.http.put<Shop>('/api/shop', s); }
  dashboard() { return this.http.get<Dashboard>('/api/shop/dashboard'); }
  newQr() { return this.http.post<{ publicCode: string }>('/api/shop/qr/regenerate', {}); }

  categories() { return this.http.get<Category[]>('/api/categories'); }
  saveCategory(c: Category) {
    return c.categoryId ? this.http.put(`/api/categories/${c.categoryId}`, c) : this.http.post('/api/categories', c);
  }
  deleteCategory(id: number) { return this.http.delete(`/api/categories/${id}`); }

  items() { return this.http.get<Item[]>('/api/items'); }
  saveItem(i: Item) {
    return i.itemId ? this.http.put(`/api/items/${i.itemId}`, i) : this.http.post('/api/items', i);
  }
  deleteItem(id: number) { return this.http.delete(`/api/items/${id}`); }

  me() { return this.http.get<Me>('/api/account'); }
  changePassword(currentPassword: string, newPassword: string) {
    return this.http.put('/api/account/password', { currentPassword, newPassword });
  }
  accounts() { return this.http.get<Account[]>('/api/super/accounts'); }
  setPlan(shopId: number, isBlocked: boolean, planExpiresOn: string | null) {
    return this.http.put(`/api/super/shops/${shopId}/plan`, { isBlocked, planExpiresOn });
  }
  resetPassword(adminId: number, newPassword: string) {
    return this.http.put(`/api/super/accounts/${adminId}/password`, { newPassword });
  }

  upload(file: File) {
    const data = new FormData();
    data.append('file', file);
    return this.http.post<{ url: string }>('/api/uploads', data);
  }

  menu(kind: 'code' | 'slug', key: string) {
    return this.http.get<PublicMenu>(`/api/public/${kind}/${encodeURIComponent(key)}`);
  }
}

/** Readable message from an API error. */
export function errorText(e: HttpErrorResponse): string {
  if (e.status === 0 || e.status === 504) return 'Cannot reach the server. Is the API running?';
  if (e.status === 429) return 'Too many attempts. Wait a minute and try again.';
  if (e.error?.message) return e.error.message;
  if (e.error?.errors) return Object.values(e.error.errors).flat().join(' ');
  return 'Request failed.';
}
