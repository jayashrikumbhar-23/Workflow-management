import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { Workflow } from '../../../../core/models/workflow.model';

@Component({
  selector: 'app-workflow-table',
  standalone: true,
  imports: [CommonModule, DatePipe],
  templateUrl: './workflow-table.component.html',
  styleUrl: './workflow-table.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class WorkflowTableComponent implements OnChanges {
  @Input({ required: true }) workflows: Workflow[] = [];
  @Input() canEdit = false;
  @Input() canApprove = false;

  @Output() edit = new EventEmitter<Workflow>();
  @Output() remove = new EventEmitter<Workflow>();
  @Output() approve = new EventEmitter<Workflow>();
  @Output() reject = new EventEmitter<Workflow>();


  ngOnChanges(){
    console.log(this.workflows);
  }

  formatAssignees(w: Workflow): string {
    const users = w.assignedUsers ?? [];
    return users.map((u) => u.name).join(', ');
  }
}

