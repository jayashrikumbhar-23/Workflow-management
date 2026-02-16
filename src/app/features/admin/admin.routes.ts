import { Routes } from '@angular/router';
import { roleGuard } from '../../core/guards/role.guard';

export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    canActivate: [roleGuard(['Admin'])],
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'users'
      },
      {
        path: 'users',
        loadComponent: () =>
          import('./pages/user-list-page/user-list-page.component').then(m => m.UserListPageComponent)
      },
      {
        path: 'users/new',
        loadComponent: () =>
          import('./pages/user-form-page/user-form-page.component').then(m => m.UserFormPageComponent)
      },
      {
        path: 'users/:id/edit',
        loadComponent: () =>
          import('./pages/user-form-page/user-form-page.component').then(m => m.UserFormPageComponent)
      }
    ]
  }
];
