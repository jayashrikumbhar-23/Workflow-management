import { Directive, inject, Input, TemplateRef, ViewContainerRef } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';
import { UserRole } from '../../core/models/user.model';

@Directive({
  selector: '[appHasRole]',
  standalone: true
})
export class HasRoleDirective {
  private readonly tpl = inject(TemplateRef<unknown>);
  private readonly vcr = inject(ViewContainerRef);
  private readonly auth = inject(AuthService);

  private roles: UserRole[] = [];

  @Input()
  set appHasRole(value: UserRole | UserRole[]) {
    this.roles = Array.isArray(value) ? value : [value];
    this.updateView();
  }

  private updateView(): void {
    this.vcr.clear();
    const has = this.auth.hasRole(this.roles);
    if (has) {
      this.vcr.createEmbeddedView(this.tpl);
    }
  }
}

