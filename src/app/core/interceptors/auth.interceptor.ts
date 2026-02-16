import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

/**
 * Attaches the JWT token and a correlation ID to every outgoing request.
 * On 401 → kicks the user back to login.
 * On 403 → redirects to access-denied page.
 * On 429 → shows a "slow down" toast.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const toast = inject(ToastService);

  let headers = req.headers;

  // attach bearer token
  const token = auth.getToken();
  if (token) {
    headers = headers.set('Authorization', `Bearer ${token}`);
  }

  // attach correlation id (generate one per request)
  const correlationId = crypto.randomUUID().replace(/-/g, '');
  headers = headers.set('X-Correlation-Id', correlationId);

  const cloned = req.clone({ headers });

  return next(cloned).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401) {
        auth.logout();
        toast.error('Session expired. Please log in again.');
      } else if (err.status === 403) {
        router.navigate(['/access-denied']);
      } else if (err.status === 429) {
        toast.warning('Too many requests — please try again in a moment.');
      } else if (err.status >= 500) {
        const cid = err.error?.correlationId || correlationId;
        toast.error(`Something went wrong. Ref: ${cid.substring(0, 8)}`);
      }
      return throwError(() => err);
    })
  );
};
