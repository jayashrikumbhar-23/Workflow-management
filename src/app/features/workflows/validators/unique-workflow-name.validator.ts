import { AsyncValidatorFn, AbstractControl, ValidationErrors } from '@angular/forms';
import { inject } from '@angular/core';
import { map, of, switchMap, timer } from 'rxjs';
import { WorkflowService } from '../../../core/services/workflow.service';

export function uniqueWorkflowNameValidator(excludeId?: string): AsyncValidatorFn {
  const api = inject(WorkflowService);
  return (control: AbstractControl) => {
    const value = (control.value ?? '').toString().trim();
    if (!value) return of(null);

    

    // small debounce to reduce server calls while typing
    return timer(250).pipe(
      switchMap(() => api.checkNameUnique(value, excludeId)),
      map((isUnique) => (isUnique ? null : ({ nameNotUnique: true } as ValidationErrors)))
    );
  };
}

