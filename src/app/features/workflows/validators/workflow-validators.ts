import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export const dueDateNotInPastValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const value = control.value as string | null;
  if (!value) return null;
  const dt = new Date(value);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (dt < today) {
    return { dueDateInPast: true };
  }
  return null;
};

export const minSelectedValidator = (min: number): ValidatorFn => {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value as unknown;
    if (!Array.isArray(value)) return { minSelected: { min, actual: 0 } };
    if (value.length < min) return { minSelected: { min, actual: value.length } };
    return null;
  };
};

