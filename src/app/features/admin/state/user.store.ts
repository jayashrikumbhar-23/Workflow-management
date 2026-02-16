import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, combineLatest } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { User, UserRole } from '../../../core/models/user.model';
import { PaginatedResult } from '../../../core/models/workflow.model';
import { UserService } from '../../../core/services/user.service';

export interface UserFilters {
  search?: string;
  role?: UserRole | 'All';
  page?: number;
  pageSize?: number;
}

export interface UserState {
  users: User[];
  filteredUsers: User[];
  total: number;
  page: number;
  pageSize: number;
  loading: boolean;
  error: string | null;
  selectedUser: User | null;
  filters: UserFilters;
}

@Injectable({ providedIn: 'root' })
export class UserStore {
  private readonly userService = inject(UserService);

  private readonly stateSubject = new BehaviorSubject<UserState>({
    users: [],
    filteredUsers: [],
    total: 0,
    page: 1,
    pageSize: 10,
    loading: false,
    error: null,
    selectedUser: null,
    filters: {}
  });

  readonly state$: Observable<UserState> = this.stateSubject.asObservable();
  readonly users$ = this.state$.pipe(map(state => state.filteredUsers));
  readonly loading$ = this.state$.pipe(map(state => state.loading));
  readonly error$ = this.state$.pipe(map(state => state.error));
  readonly selectedUser$ = this.state$.pipe(map(state => state.selectedUser));
  readonly pagination$ = this.state$.pipe(
    map(state => ({
      total: state.total,
      page: state.page,
      pageSize: state.pageSize
    }))
  );

  loadUsers(filters?: UserFilters): void {
    const currentState = this.stateSubject.value;
    const newFilters = { ...currentState.filters, ...filters };
    const page = filters?.page ?? currentState.page;

    this.setLoading(true);
    this.setError(null);

    this.userService
      .getUsers(page, newFilters.pageSize || 10, newFilters.search, newFilters.role)
      .subscribe({
        next: (result: PaginatedResult<User>) => {
          const filtered = this.applyFilters(result.items, newFilters);
          this.stateSubject.next({
            ...currentState,
            users: result.items,
            filteredUsers: filtered,
            total: result.total,
            page: page,
            loading: false,
            filters: newFilters
          });
        },
        error: (err) => {
          this.setError('Failed to load users');
          this.setLoading(false);
        }
      });
  }

  createUser(user: Omit<User, 'id'>): Observable<User> {
    this.setLoading(true);
    return new Observable(observer => {
      this.userService.createUser(user as User).subscribe({
        next: (newUser) => {
          const currentState = this.stateSubject.value;
          this.stateSubject.next({
            ...currentState,
            users: [...currentState.users, newUser],
            loading: false
          });
          observer.next(newUser);
          observer.complete();
        },
        error: (err) => {
          this.setError('Failed to create user');
          this.setLoading(false);
          observer.error(err);
        }
      });
    });
  }

  updateUser(user: User): Observable<User> {
    this.setLoading(true);
    return new Observable(observer => {
      this.userService.updateUser(user).subscribe({
        next: (updatedUser) => {
          const currentState = this.stateSubject.value;
          const users = currentState.users.map(u => u.id === updatedUser.id ? updatedUser : u);
          this.stateSubject.next({
            ...currentState,
            users,
            selectedUser: updatedUser,
            loading: false
          });
          observer.next(updatedUser);
          observer.complete();
        },
        error: (err) => {
          this.setError('Failed to update user');
          this.setLoading(false);
          observer.error(err);
        }
      });
    });
  }

  deleteUser(id: number): Observable<void> {
    this.setLoading(true);
    return new Observable(observer => {
      this.userService.deleteUser(id).subscribe({
        next: () => {
          const currentState = this.stateSubject.value;
          const users = currentState.users.filter(u => u.id !== id);
          this.stateSubject.next({
            ...currentState,
            users,
            selectedUser: null,
            loading: false
          });
          observer.next();
          observer.complete();
        },
        error: (err) => {
          this.setError('Failed to delete user');
          this.setLoading(false);
          observer.error(err);
        }
      });
    });
  }

  selectUser(user: User | null): void {
    const currentState = this.stateSubject.value;
    this.stateSubject.next({ ...currentState, selectedUser: user });
  }

  setPage(page: number): void {
    this.loadUsers({ page });
  }

  private applyFilters(users: User[], filters: UserFilters): User[] {
    return users.filter(user => {
      if (filters.role && filters.role !== 'All' && user.role !== filters.role) {
        return false;
      }
      if (filters.search) {
        const search = filters.search.toLowerCase();
        return (
          user.name.toLowerCase().includes(search) ||
          user.email.toLowerCase().includes(search)
        );
      }
      return true;
    });
  }

  private setLoading(loading: boolean): void {
    const currentState = this.stateSubject.value;
    this.stateSubject.next({ ...currentState, loading });
  }

  private setError(error: string | null): void {
    const currentState = this.stateSubject.value;
    this.stateSubject.next({ ...currentState, error });
  }
}
