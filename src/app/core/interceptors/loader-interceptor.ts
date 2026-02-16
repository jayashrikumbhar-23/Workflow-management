import type { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { finalize } from 'rxjs';
import { LoaderService } from '../services/loader';

export const loaderInterceptor: HttpInterceptorFn = (req, next) => {
 const loaderService = inject(LoaderService);
  // console.log('Loader Interceptor: Request started');
  loaderService.show();

  return next(req).pipe(
    finalize(() => loaderService.hide())
  );
};
