import { Component, ChangeDetectionStrategy, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { UserStore } from '../../state/user.store';
import { UserService } from '../../../../core/services/user.service';
import { User, UserRole } from '../../../../core/models/user.model';
import { of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { Alert } from '../../../../core/services/alert';

@Component({
  selector: 'app-user-form-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './user-form-page.component.html',
  styleUrls: ['./user-form-page.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UserFormPageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly userStore = inject(UserStore);
  private readonly userService = inject(UserService);
  private readonly alert = inject(Alert);

  form!: FormGroup;
  loading = false;
  isEditMode = false;
  roles: UserRole[] = ['Admin', 'Manager', 'User'];
  userId: number | null = null;

  ngOnInit(): void {
    this.initializeForm();

    this.route.params
      .pipe(
        switchMap(params => {
          this.userId = params['id'] ? +params['id'] : null;
          this.isEditMode = !!this.userId;

          if (this.isEditMode && this.userId) {
            return this.userService.getUserById(this.userId);
          }
          return of(null);
        })
      )
      .subscribe(user => {
        if (user) {
          this.form.patchValue(user);
        }
      });
  }

  private initializeForm(): void {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      role: ['User', Validators.required],
      password: ['', this.isEditMode ? [] : [Validators.required, Validators.minLength(6)]]
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      Object.keys(this.form.controls).forEach(key => {
        this.form.get(key)?.markAsTouched();
      });
      return;
    }

    this.loading = true;
    const formValue = this.form.value;

    if (this.isEditMode && this.userId) {
      const user: User = {
        id: this.userId,
        ...formValue
      };
      this.userStore.updateUser(user).subscribe({
        next: () => {
          this.alert.showToast('User updated successfully', 'success');
          this.router.navigate(['/admin/users']);
        },
        error: (err) => {
          this.loading = false;
          this.alert.showToast('Error updating user', 'error');
          console.error('Error updating user', err);
        }
      });
    } else {
      const newUser: Omit<User, 'id'> = formValue;
      this.userStore.createUser(newUser).subscribe({
        next: () => {
          this.alert.showToast('User created successfully', 'success');
          this.router.navigate(['/admin/users']);
        },
        error: (err) => {
          this.loading = false;
          this.alert.showToast('Error creating user', 'error');
          console.error('Error creating user', err);
        }
      });
    }
  }

  onCancel(): void {
    this.router.navigate(['/admin/users']);
  }
}
