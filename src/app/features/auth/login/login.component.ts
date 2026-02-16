import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal
} from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { Alert } from '../../../core/services/alert';
import { LoaderService } from '../../../core/services/loader';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LoginComponent {

  // readonly errorMessage = signal<string | null>(null);
  readonly loading = signal(false);

  public form!: FormGroup;

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router,
    private alert: Alert, private loader: LoaderService
  ) {
  }

  ngOnInit(): void {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });

    this.setupEmailValidationPreview(this.form.get('email'));

  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { email, password } = this.form.value;
    this.loading.set(true);

    this.auth.login(email, password).subscribe({
      next: (res) => {
        this.loading.set(false);
        console.log(res);
        
        this.router.navigate(['/dashboard']);
      },
      error: (error: any) => {
        this.loading.set(false);
        this.alert.showToast(error.userMessage ?? error.message ?? 'Login failed', 'error');
      }
    });
  }

  private setupEmailValidationPreview(control: AbstractControl | null): void {
    if (!control) {
      return;
    }

    control.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged(), switchMap(() => []))
      .subscribe();
  }

  goToSignup(): void {
    this.router.navigate(['/auth/signup']);
  }
}

