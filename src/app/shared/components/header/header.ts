import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, type OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { User } from '../../../core/models/user.model';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-header',
  imports: [CommonModule],
  templateUrl: './header.html',
  styleUrl: './header.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Header implements OnInit {

  @Input() isAuthenticated: any;
  @Input() user$:Observable<User | null> | null = null;

  @Output() toggleTheme = new EventEmitter<void>();
  @Output() logout = new EventEmitter<void>;

  themeIcon: string = '☀';

  ngOnInit(): void { }

  public toggleThemes(): void {
    this.toggleTheme.emit();
    this.themeIcon = this.themeIcon === '☀' ? '☾' : '☀';
  }

  public logoutUser(){
    this.logout.emit();
  }

  get currentThemeIcon(): string {
    return this.themeIcon;
  }
}
