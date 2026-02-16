import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const auth = inject(AuthService);

  // console.log('Error Interceptor: Intercepting request');
  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 || error.status === 403) {
        auth.logout();
        router.navigate(['/auth/login']);
      }

      let userMessage = 'An unexpected error occurred. Please try again.';

      if (error.status === 0) {
        userMessage = 'Cannot reach server. Please ensure JSON server is running.';
      } else if (error.status >= 500) {
        userMessage = 'Server error. Please try again later.';
      }

      const enhancedError = {
        ...error,
        userMessage
      };

      return throwError(() => enhancedError);
    })
  );
};

