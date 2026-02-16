import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { map, switchMap, tap } from 'rxjs';
import { Workflow, WorkflowPriority, WorkflowStatus } from '../../../../core/models/workflow.model';
import { AuthService } from '../../../../core/services/auth.service';
import { WorkflowStore } from '../../state/workflow-store.service';
import { dueDateNotInPastValidator, minSelectedValidator } from '../../validators/workflow-validators';
import { uniqueWorkflowNameValidator } from '../../validators/unique-workflow-name.validator';

@Component({
  selector: 'app-workflow-form-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './workflow-form-page.component.html',
  styleUrl: './workflow-form-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class WorkflowFormPageComponent {
  private readonly store = inject(WorkflowStore);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly auth = inject(AuthService);

  readonly users$ = this.store.users$;
  readonly priorities$ = [
    { value: 'Low', label: 'Low' },
    { value: 'Medium', label: 'Medium' },
    { value: 'High', label: 'High' }
  ]
  readonly statuses$ = [
    { value: 'Draft', label: 'Draft' },
    { value: 'In Review', label: 'In Review' },
    { value: 'Approved', label: 'Approved' },
    { value: 'Rejected', label: 'Rejected' }
  ]

  readonly id$ = this.route.paramMap.pipe(
    map((p) => p.get('id'))
  );

  readonly isEdit$ = this.id$.pipe(map((id) => !!id));
  readonly canEdit = this.auth.hasRole(['Admin', 'User']);
  
  readonly form = this.fb.group({
    name: this.fb.control('', {
      validators: [Validators.required],
      updateOn: 'blur'
    }),
    priority: this.fb.control<WorkflowPriority>('Medium', { validators: [Validators.required] }),
    status: this.fb.control<WorkflowStatus>('Draft', { validators: [Validators.required] }),
    assignedUserIds: this.fb.control<number[] | null>(null, {
      validators: [minSelectedValidator(1)]
    }),
    dueDate: this.fb.control('', {
      validators: [Validators.required, dueDateNotInPastValidator]
    })
  });

  readonly vm$ = this.id$.pipe(
    switchMap((id) => {
      if (!id) 
        return this.store.users$.pipe(
          map((users) => {
          const currentUser = this.auth.currentUser;
          console.log(currentUser);
          if (!currentUser) return { id, users };
          
          if (currentUser.role === 'Admin' || currentUser.role === 'Manager') {
            console.log("In If")
            return { id: null, users };
          }
          
          return { id, users: users.filter(u => {
            return u.id === currentUser.id
          }) };
        })
        );
      return this.store.loadOne(String(id)).pipe(
        tap((w) => {
          this.form.patchValue({
            name: w.name,
            priority: w.priority,
            status: w.status,
            assignedUserIds: w.assignedUserIds,
            dueDate: this.toDateInput(w.dueDate)
          });
        }),
        switchMap(() => this.store.users$),
        map((users) => {
          const currentUser = this.auth.currentUser;
          console.log(currentUser);
          if (!currentUser) return { id, users };
          
          if (currentUser.role === 'Admin' || currentUser.role === 'Manager') {
            return { id, users };
          }
          
          return { id, users: users.filter(u => {
            return u.id === currentUser.id
          }) };
        })
      );
    })
  );

   

  submit(id: string): void {
    if (!this.canEdit) return;

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.getRawValue();
    const payload = {
      name: v.name!.trim(),
      priority: v.priority!,
      status: v.status!,
      assignedUserIds: (v.assignedUserIds ?? []).map((id: string | number) => Number(id)),
      dueDate: new Date(v.dueDate as string).toISOString()
    };

    if (!id) {
      this.store.create(payload).subscribe({
        next: () => this.router.navigate(['/workflows']),
        error: () => {}
      });
      return;
    }

    this.store.updateOptimistic(id, payload).subscribe({
      next: () => this.router.navigate(['/workflows']),
      error: () => {}
    });
  }

  cancel(): void {
    this.router.navigate(['/workflows']);
  }

  private toDateInput(iso: string): string {
    const d = new Date(iso);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }
}

