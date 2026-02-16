import { Routes } from '@angular/router';
import { roleGuard } from '../../core/guards/role.guard';
import { WorkflowListPageComponent } from './pages/workflow-list-page/workflow-list-page.component';
import { WorkflowFormPageComponent } from './pages/workflow-form-page/workflow-form-page.component';

export const WORKFLOW_ROUTES: Routes = [
  {
    path: '',
    component: WorkflowListPageComponent
  },
  {
    path: 'new',
    canMatch: [roleGuard(['Admin', 'User'])],
    component: WorkflowFormPageComponent
  },
  {
    path: ':id/edit',
    canMatch: [roleGuard(['Admin', 'User'])],
    component: WorkflowFormPageComponent
  }
];

