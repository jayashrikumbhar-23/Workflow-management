import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input, type OnInit } from '@angular/core';
import { RouterLinkActive, RouterModule } from '@angular/router';
import { Observable } from 'rxjs';
import { User } from '../../../core/models/user.model';

@Component({
  selector: 'app-navbar',
  imports: [RouterModule, CommonModule],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Navbar implements OnInit {

  @Input() isAuthenticated: any;
  @Input() user: any;
  @Input() user$:Observable<User | null> | null = null;
  
  ngOnInit(): void { }

}
