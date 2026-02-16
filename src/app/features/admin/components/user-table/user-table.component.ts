import { Component, ChangeDetectionStrategy, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { User } from '../../../../core/models/user.model';
import { Alert } from '../../../../core/services/alert';

@Component({
  selector: 'app-user-table',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './user-table.component.html',
  styleUrls: ['./user-table.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UserTableComponent {
  @Input() users: User[] | null = [];
  @Input() loading = false;
  @Output() delete = new EventEmitter<number>();
  @Output() edit = new EventEmitter<User>();

  private readonly alert = inject(Alert);
  
  trackByUserId(index: number, user: User): number {
    return user.id;
  }

  onDelete(userId: number, event: Event): void {
    event.preventDefault();
    this.alert.showConfirmation("Are you sure?", "You want to delete User", "question").then((res)=>{
      if(res){
        this.delete.emit(userId);
      }
    })
  }

  onEdit(user: User, event: Event): void {
    event.preventDefault();
    this.edit.emit(user);
  }
}
