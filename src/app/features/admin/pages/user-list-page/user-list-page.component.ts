import { Component, ChangeDetectionStrategy, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { UserStore } from '../../state/user.store';
import { UserTableComponent } from '../../components/user-table/user-table.component';
import { User, UserRole } from '../../../../core/models/user.model';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { Alert } from '../../../../core/services/alert';

@Component({
  selector: 'app-user-list-page',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, UserTableComponent],
  templateUrl: './user-list-page.component.html',
  styleUrls: ['./user-list-page.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UserListPageComponent implements OnInit {
  private readonly userStore = inject(UserStore);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  private readonly alert = inject(Alert);

  readonly users$ = this.userStore.users$;
  readonly loading$ = this.userStore.loading$;
  readonly error$ = this.userStore.error$;
  readonly pagination$ = this.userStore.pagination$;

  filterForm!: FormGroup;
  roles: UserRole[] = ['Admin', 'Manager', 'User'];

  ngOnInit(): void {
    this.initializeForm();
    this.userStore.loadUsers();
    console.log(this.users$);
    this.filterForm.get('search')?.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged()
      )
      .subscribe(() => this.applyFilters());

    this.filterForm.get('role')?.valueChanges.subscribe(() => this.applyFilters());
  }

  private initializeForm(): void {
    this.filterForm = this.fb.group({
      search: [''],
      role: ['All']
    });
  }

  applyFilters(): void {
    const filters = {
      search: this.filterForm.get('search')?.value,
      role: this.filterForm.get('role')?.value,
      page: 1
    };
    this.userStore.loadUsers(filters);
  }

  onCreateUser(): void {
    this.router.navigate(['/admin/users/new']);
  }

  onEditUser(user: User): void {
    this.router.navigate(['/admin/users', user.id, 'edit']);
  }

  onDeleteUser(userId: number): void {
    this.userStore.deleteUser(userId).subscribe({
        next: () => {
          this.alert.showAlert('User deleted successfully', 'User deleted successfully', 'success');
          this.applyFilters();
        },
        error: (err) => {
          this.alert.showAlert('Error deleting user', 'Error deleting user', 'error');
          console.error('Delete failed', err)
        }
      });    
  }

  onPageChange(page: number): void {
    this.userStore.setPage(page);
  }

  clearFilters(): void {
    this.filterForm.reset({ search: '', role: 'All' });
    this.userStore.loadUsers();
  }
}
