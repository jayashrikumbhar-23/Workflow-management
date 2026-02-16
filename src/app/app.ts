import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, RouterLinkWithHref } from '@angular/router';
import { RouterOutlet } from '@angular/router';
import { ThemeService } from './core/services/theme.service';
import { AuthService } from './core/services/auth.service';
import { CommonModule } from '@angular/common';
import { User } from './core/models/user.model';
import { Navbar } from './shared/components/navbar/navbar';
import { Header } from './shared/components/header/header';
import { Loader } from "./shared/components/loader/loader";

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CommonModule, Navbar, Header, Loader],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class App {
  private readonly theme = inject(ThemeService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  public user: User | null = null;

  protected readonly title = signal('workflow-management-dashboard');
  protected readonly isAuthenticated$ = this.auth.isAuthenticated$;
  protected readonly user$ = this.auth.user$;

  ngOnInit(): void {
    this.user = this.auth.currentUser;
    console.log('Current user:', this.user);
  }

  toggleTheme(): void {
    this.theme.toggleTheme();
  }

  logout(): void {
    this.auth.logout();
    window.location.replace('/');
  }
}
