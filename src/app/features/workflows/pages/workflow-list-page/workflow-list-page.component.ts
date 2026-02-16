import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { debounceTime, distinctUntilChanged, map, startWith } from 'rxjs';
import { AuthService } from '../../../../core/services/auth.service';
import { WorkflowStatus } from '../../../../core/models/workflow.model';
import { WorkflowStore } from '../../state/workflow-store.service';
import { WorkflowTableComponent } from '../../components/workflow-table/workflow-table.component';
import { WorkflowService } from '../../../../core/services/workflow.service';
import { Alert } from '../../../../core/services/alert';

@Component({
  selector: 'app-workflow-list-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, WorkflowTableComponent],
  templateUrl: './workflow-list-page.component.html',
  styleUrl: './workflow-list-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class WorkflowListPageComponent {
  private readonly store = inject(WorkflowStore);
  private readonly auth = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly workflowService = inject(WorkflowService);
  private readonly alert = inject(Alert);

  readonly users$ = this.store.users$;
  readonly page$ = this.store.page$;
  readonly queryState$ = this.store.queryState$;

  readonly canEdit = this.auth.hasRole(['Admin', 'User']);
  readonly canApprove = this.auth.hasRole(['Admin', 'Manager']);

  readonly filterForm = this.fb.group({
    search: [''],
    status: ['All' as WorkflowStatus | 'All'],
    assignedUserId: ['All' as number | 'All'],
    pageSize: [10]
  });

  readonly totalPages$ = this.page$.pipe(
    map((p) => Math.max(1, Math.ceil(p.total / p.pageSize)))
  );
  currentUser = this.auth.currentUser;

  constructor() {
    // For managers, default view shows "their" workflows in review
    // const currentUser = this.auth.currentUser;
    if (this.currentUser?.role === 'Manager') {
      this.filterForm.patchValue(
        {
          status: 'In Review' as WorkflowStatus,
          assignedUserId: this.currentUser.id
        },
        { emitEvent: false }
      );
    }

    if(this.currentUser?.role === 'User') {
      this.filterForm.patchValue(
        {
          assignedUserId: this.currentUser.id
        },
        { emitEvent: false }
      );
    }

    // Debounced search + server-side query updates
    this.filterForm.valueChanges
      .pipe(
        startWith(this.filterForm.value),
        debounceTime(300),
        distinctUntilChanged((a, b) => JSON.stringify(a) === JSON.stringify(b))
      )
      .subscribe((v) => {
        this.store.updateQuery({
          page: 1,
          pageSize: v.pageSize ?? 10,
          filters: {
            search: (v.search ?? '').trim(),
            status: v.status ?? 'All',
            assignedUserId: v.assignedUserId ?? 'All'
          }
        });
      });
      
  }

  ngOnInit(): void {
    console.log(this.page$);
  }


  goToCreate(): void {
    this.router.navigate(['/workflows/new']);
  }

  edit(workflowId: number): void {
    console.log(workflowId);
    this.router.navigate(['/workflows', workflowId, 'edit']);
  }

  delete(workflowId: number): void {
    this.alert.showConfirmation("Are you sure?", "Delete Workflow", "warning").then((res) => {
      if(res){
        this.store.deleteOptimistic(workflowId).subscribe();
      }
    });
  }

  approve(workflowId: string): void {
    this.alert.showConfirmation("Are you sure?", "Approve Workflow", "warning").then((res) => {
      if(res){
        this.store.approve(workflowId).subscribe();
      }
    });
  }

  reject(workflowId: string): void {
    this.alert.showConfirmation("Are you sure?", "Reject Workflow", "warning").then((res) => {
      if(res){
        this.store.reject(workflowId).subscribe();
      }
    });
  }

  prev(page: number): void {
    this.store.updateQuery({ page: Math.max(1, page - 1) });
  }

  next(page: number, totalPages: number): void {
    this.store.updateQuery({ page: Math.min(totalPages, page + 1) });
  }
}

