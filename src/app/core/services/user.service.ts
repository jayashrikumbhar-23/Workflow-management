import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { User, UserRole } from '../models/user.model';
import { PaginatedResult } from '../models/workflow.model';
import { environment } from '../../../environment/environment';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private readonly http = inject(HttpClient);

  readonly API_BASE_URL = environment.apiUrl;

  getUsers(
    page: number = 1,
    pageSize: number = 10,
    search?: string,
    role?: UserRole | 'All'
  ): Observable<PaginatedResult<User>> {
    let params = new HttpParams()
      .set('_page', page.toString())
      .set('_limit', pageSize.toString());

    if (search) {
      params = params.set('q', search);
    }

    if (role && role !== 'All') {
      params = params.set('role', role);
    }

    return this.http.get<User[]>(`${this.API_BASE_URL}/users`, { 
      params,
      observe: 'response'
    }).pipe(
      map(response => {
        const totalHeader = response.headers.get('X-Total-Count');
        const total = totalHeader ? Number(totalHeader) : response.body?.length ?? 0;
        
        return {
          items: response.body || [],
          total,
          page,
          pageSize
        };
      })
    );
  }

  getUserById(id: number): Observable<User> {
    return this.http.get<User>(`${this.API_BASE_URL}/users/${id}`);
  }

  createUser(user: User): Observable<User> {
    return this.http.post<User>(`${this.API_BASE_URL}/users`, user);
  }

  updateUser(user: User): Observable<User> {
    return this.http.patch<User>(`${this.API_BASE_URL}/users/${user.id}`, user);
  }

  deleteUser(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API_BASE_URL}/users/${id}`);
  }
}
