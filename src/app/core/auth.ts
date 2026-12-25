import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

const KEY = 'qrmenu.session';
export interface Session { token: string; fullName: string; }

export const session = {
  get(): Session | null {
    try { return JSON.parse(localStorage.getItem(KEY) ?? 'null'); } catch { return null; }
  },
  set(s: Session) { localStorage.setItem(KEY, JSON.stringify(s)); },
  clear() { localStorage.removeItem(KEY); }
};

export const authGuard: CanActivateFn = () =>
  session.get() ? true : inject(Router).createUrlTree(['/admin/login']);

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const s = session.get();
  // The token is only ever sent to our own API.
  if (s && req.url.startsWith('/api/')) req = req.clone({ setHeaders: { Authorization: `Bearer ${s.token}` } });
  return next(req).pipe(catchError((e: HttpErrorResponse) => {
    if (e.status === 401 && !req.url.startsWith('/api/auth/')) {
      session.clear();
      router.navigate(['/admin/login']);
    }
    return throwError(() => e);
  }));
};
