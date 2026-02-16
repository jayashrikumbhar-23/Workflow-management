import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, catchError, combineLatest, map, of, shareReplay, switchMap, tap} from 'rxjs';
import { PaginatedResult, Workflow, WorkflowFilters} from '../models/workflow.model';
import { User } from '../models/user.model';
import { environment } from '../../../environment/environment';
import { AuthService } from './auth.service';

const API_BASE_URL = environment.apiUrl;

export interface WorkflowQueryState {
  page: number;
  pageSize: number;
  filters: WorkflowFilters;
}

@Injectable({
  providedIn: 'root'
})
export class WorkflowService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);

  private readonly queryStateSubject = new BehaviorSubject<WorkflowQueryState>({
    page: 1,
    pageSize: 10,
    filters: {
      status: 'All',
      assignedUserId: 'All',
      fromDate: null,
      toDate: null,
      search: ''
    }
  });

  readonly queryState$ = this.queryStateSubject.asObservable();

  readonly users$ = this.http
    .get<User[]>(`${API_BASE_URL}/users`)
    .pipe(shareReplay(1));

  readonly workflowsPage$ = combineLatest([this.queryState$, this.users$]).pipe(
    switchMap(([query, users]) => {
      let params = new HttpParams()
        .set('_page', query.page)
        .set('_limit', query.pageSize)
        // .set('_sort', 'createdAt')
        // .set('_order', 'desc');

      const { filters } = query;

      if (filters.status && filters.status !== 'All') {
        params = params.set('status', filters.status);
      }

      if (filters.assignedUserId && filters.assignedUserId !== 'All') {
        params = params.set('assignedUserIds', filters.assignedUserId);
      }

      if (filters.search) {
        params = params.set('q', filters.search);
      }

      return this.http
        .get<Workflow[]>(`${API_BASE_URL}/workflows`, {
          params,
          observe: 'response'
        })
        .pipe(
          map((response) => {
            const totalHeader = response.headers.get('X-Total-Count');
            const total = totalHeader ? Number(totalHeader) : response.body?.length ?? 0;
            
            let filteredBody = response.body;
            if (filters.assignedUserId && filters.assignedUserId !== 'All') {
              filteredBody = response.body?.filter(w =>
                w.assignedUserIds.includes(Number(filters.assignedUserId))
              ) ?? null;
            }

            const items = filteredBody 
              ? filteredBody.map((w) => ({
                  ...w,
                  assignedUsers: users.filter((u) => w.assignedUserIds.includes(Number(u.id)))
                }))
              : [];
              // console.log(items);

            const result: PaginatedResult<Workflow> = {
              items,
              total,
              page: query.page,
              pageSize: query.pageSize
            };

            return result;
          }),
          catchError(() => {
            const empty: PaginatedResult<Workflow> = {
              items: [],
              total: 0,
              page: query.page,
              pageSize: query.pageSize
            };
            return of(empty);
          })
        );
    }),
    shareReplay({ bufferSize: 1, refCount: true })
  );
  
  readonly analytics$ = combineLatest([
    this.http.get<Workflow[]>(`${API_BASE_URL}/workflows`),
    this.auth.user$
  ]).pipe(
    map(([workflows, currentUser]) => {
      // Filter workflows by logged-in user
      let userWorkflows: Workflow[] = [];
      if(currentUser?.role != 'Admin'){
        userWorkflows = currentUser 
          ? workflows.filter(w => w.assignedUserIds.includes(Number(currentUser.id)))
          : [];
      } else {
        userWorkflows = workflows;
      }
 
      const now = new Date();
      const byStatus = userWorkflows.reduce<Record<string, number>>((acc, w) => {
        acc[w.status] = (acc[w.status] ?? 0) + 1;
        return acc;
      }, {});
 
      const overdue = userWorkflows.filter((w) => {
        const due = new Date(w.dueDate);
        return (!w.completedAt || new Date(w.completedAt) > due) && due < now;
      }).length;
 
      const completed = userWorkflows.filter((w) => !!w.completedAt);
      const avgCompletionMs =
        completed.reduce((sum, w) => {
          const created = new Date(w.createdAt).getTime();
          const completedAt = new Date(w.completedAt as string).getTime();
          return sum + (completedAt - created);
        }, 0) / (completed.length || 1);
 
      const avgCompletionDays = avgCompletionMs / (1000 * 60 * 60 * 24);
 
      return {
        total: userWorkflows.length,
        byStatus,
        overdue,
        avgCompletionDays
      };
    }),
    shareReplay({ bufferSize: 1, refCount: true })
  );

  updateQuery(partial: Partial<WorkflowQueryState>): void {
    this.queryStateSubject.next({
      ...this.queryStateSubject.value,
      ...partial,
      filters: {
        ...this.queryStateSubject.value.filters,
        ...(partial.filters ?? {})
      }
    });
  }

  createWorkflow(payload: Omit<Workflow, 'id' | 'createdAt' | 'completedAt'>) {
    const now = new Date().toISOString();
    const body: Omit<Workflow, 'id'> = {
      ...payload,
      createdAt: now,
      completedAt: null
    };
    return this.http.post<Workflow>(`${API_BASE_URL}/workflows`, body).pipe(
      tap(() => {
        this.refreshCurrentPage();
      })
    );
  }

  updateWorkflow(id: string, changes: Partial<Workflow>) {
    return this.http.patch<Workflow>(`${API_BASE_URL}/workflows/${id}`, changes).pipe(
      tap(() => {
        this.refreshCurrentPage();
      })
    );
  }

  getWorkflow(id: string) {
    return this.http.get<Workflow>(`${API_BASE_URL}/workflows/${id}`);
  }

  getAllWorkflow() {
    return this.http.get<Workflow>(`${API_BASE_URL}/workflows`);
  }

  checkNameUnique(name: string, excludeId?: string) {
    return this.http
      .get<Workflow[]>(`${API_BASE_URL}/workflows`, {
        params: {
          name
        }
      })
      .pipe(
        map((workflows) => {
          if (!excludeId) {
            // Creating: any record with this name means NOT unique
            return workflows.length === 0;
          }

          // Editing: allow the current record, disallow if some *other* record has same name
          const othersWithName = workflows.filter((w) => String(w.id) !== String(excludeId));
          return othersWithName.length === 0;
        }),
        catchError(() => of(true))
      );
  }

  deleteWorkflow(id: number) {
    return this.http.delete<void>(`${API_BASE_URL}/workflows/${id}`).pipe(
      tap(() => {
        const { items, page, pageSize, total } = this.getLastPageSnapshot();
        const isLastItemOnPage = items.length === 1 && total > 0;
        const newPage = isLastItemOnPage && page > 1 ? page - 1 : page;
        this.updateQuery({ page: newPage });
        this.refreshCurrentPage();
      })
    );
  }

  private refreshCurrentPage(): void {
    this.queryStateSubject.next({ ...this.queryStateSubject.value });
  }

  private getLastPageSnapshot(): PaginatedResult<Workflow> {
    let snapshot: PaginatedResult<Workflow> = {
      items: [],
      total: 0,
      page: this.queryStateSubject.value.page,
      pageSize: this.queryStateSubject.value.pageSize
    };

    this.workflowsPage$
      .pipe(
        tap((page) => {
          snapshot = page;
        })
      )
      .subscribe()
      .unsubscribe();

    return snapshot;
  }
}

