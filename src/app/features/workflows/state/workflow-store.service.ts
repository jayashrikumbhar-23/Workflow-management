import { Injectable } from '@angular/core';
import { DestroyRef, inject } from '@angular/core';
import { BehaviorSubject, catchError, Observable, tap, throwError } from 'rxjs';
import { PaginatedResult, Workflow } from '../../../core/models/workflow.model';
import { WorkflowService } from '../../../core/services/workflow.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthService } from '../../../core/services/auth.service';
import { User } from '../../../core/models/user.model';

@Injectable({
  providedIn: 'root'
})
export class WorkflowStore {
  private destroyRef = inject(DestroyRef);
  private pageSubject = new BehaviorSubject<PaginatedResult<Workflow>>({
    items: [],
    total: 0,
    page: 1,
    pageSize: 10
  });

  // currentUser!: User | null;
  page$ = this.pageSubject.asObservable();
  queryState$;
  users$;

  constructor(private api: WorkflowService, private authService: AuthService) {
    // this.currentUser = this.authService.currentUser;
    this.api.workflowsPage$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((page) => this.pageSubject.next(page));

    this.queryState$ = this.api.queryState$;
    this.users$ = this.api.users$;
  }

  getPage(): Observable<PaginatedResult<Workflow>> {
    return this.page$;
  }

  updateQuery(partial: Parameters<WorkflowService['updateQuery']>[0]): void {
    this.api.updateQuery(partial);
  }

  create(payload: Omit<Workflow, 'id' | 'createdAt' | 'completedAt'>) {
    return this.api.createWorkflow(payload);
  }

  loadOne(id: string) {
    return this.api.getWorkflow(id);
  }

  updateOptimistic(id: string, changes: Partial<Workflow>): Observable<Workflow> {
    const prev = this.pageSubject.value;
    const next = {
      ...prev,
      items: prev.items.map((w) => (w.id.toString() === id ? ({ ...w, ...changes } as Workflow) : w))
    };
    this.pageSubject.next(next);

    return this.api.updateWorkflow(id, changes).pipe(
      catchError((e) => {
        this.pageSubject.next(prev);
        return throwError(() => e);
      })
    );
  }

  deleteOptimistic(id: number): Observable<void> {
    const prev = this.pageSubject.value;
    const next = {
      ...prev,
      items: prev.items.filter((w) => w.id !== id),
      total: Math.max(0, prev.total - 1)
    };
    this.pageSubject.next(next);

    return this.api.deleteWorkflow(id).pipe(
      catchError((e) => {
        this.pageSubject.next(prev);
        return throwError(() => e);
      })
    );
  }

  approve(id: string) {
    return this.updateOptimistic(id, {
      status: 'Approved',
      completedAt: new Date().toISOString()
    });
  }

  reject(id: string) {
    return this.updateOptimistic(id, {
      status: 'Rejected',
      completedAt: new Date().toISOString()
    });
  }
}

