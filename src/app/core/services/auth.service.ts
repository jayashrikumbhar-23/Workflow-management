import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, catchError, map, of, switchMap, throwError } from 'rxjs';
import { AuthState } from '../models/auth.model';
import { User, UserRole } from '../models/user.model';
import { environment } from '../../../environment/environment';

const AUTH_STORAGE_KEY = 'wmd_auth';
const API_BASE_URL = environment.apiUrl;

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly http = inject(HttpClient);

  private readonly stateSubject = new BehaviorSubject<AuthState>({
    user: null,
    token: null,
    loading: false
  });

  state$ = this.stateSubject.asObservable();
  user$ = this.state$.pipe(map((s) => s.user));
  token$ = this.state$.pipe(map((s) => s.token));
  isAuthenticated$ = this.state$.pipe(map((s) => !!s.user && !!s.token));

  constructor() {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as AuthState;
        this.stateSubject.next({ ...parsed, loading: false });
      } catch {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    }
  }

  signup(name: string, email: string, password: string, role: UserRole) {
    this.setLoading(true);

    // First check if user already exists
    return this.http.get<User[]>(`${API_BASE_URL}/users`, {
      params: { email }
    }).pipe(
      switchMap((existingUsers) => {
        if (existingUsers.length > 0) {
          return throwError(() => new Error('User with this email already exists'));
        }

        // Create new user
        const newUser: Omit<User, 'id'> = {
          name,
          email,
          password,
          role
        };

        return this.http.post<User>(`${API_BASE_URL}/users`, newUser);
      }),
      map((user) => {
        const token = this.createMockToken(user);
        const nextState: AuthState = {
          user,
          token,
          loading: false
        };
        this.stateSubject.next(nextState);
        this.user$ = this.state$.pipe(map((s) => s.user));
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextState));
        return user;
      }),
      catchError((error) => {
        this.setLoading(false);
        return throwError(() => error);
      })
    );
  }

  login(email: string, password: string) {
    this.setLoading(true);

    return this.http
      .get<User[]>(`${API_BASE_URL}/users`, {
        params: {
          email,
          password
        }
      })
      .pipe(
        map((users) => (users.length ? users[0] : null)),
        switchMap((user) => (user ? of(user) : throwError(() => new Error('Invalid credentials')))),
        map((user) => {
          const token = this.createMockToken(user);
          const nextState: AuthState = {
            user,
            token,
            loading: false
          };
          this.stateSubject.next(nextState);
          this.user$ = this.state$.pipe(map((s) => s.user));
          localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextState));
          return user;
        }),
        catchError((error) => {
          this.setLoading(false);
          return throwError(() => error);
        })
      );
  }

  logout(): void {
    const nextState: AuthState = {
      user: null,
      token: null,
      loading: false
    };
    this.stateSubject.next(nextState);
    localStorage.removeItem(AUTH_STORAGE_KEY);
  }

  hasRole(required: UserRole | UserRole[]): boolean {
    const roles = Array.isArray(required) ? required : [required];
    const user = this.stateSubject.value.user;
    if (!user) {
      return false;
    }
    return roles.includes(user.role);
  }

  get currentUser(): User | null {
    return this.stateSubject.value.user;
  }

  get token(): string | null {
    return this.stateSubject.value.token;
  }

  private setLoading(loading: boolean): void {
    this.stateSubject.next({
      ...this.stateSubject.value,
      loading
    });
  }

  private createMockToken(user: User): string {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      exp: Date.now() + 1000 * 60 * 60
    };
    return btoa(JSON.stringify(payload));
  }
}

