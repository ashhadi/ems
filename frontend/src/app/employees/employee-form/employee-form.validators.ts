import { AbstractControl, ValidationErrors } from '@angular/forms';

// Same pattern as the API
export const MALAYSIAN_PHONE = /^(\+?60|0)[1-9]\d?-?\d{6,8}$/;

/** Today's local date as yyyy-MM-dd, the format used by date inputs and the API. */
export function today(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

/** Validators.required accepts a value made only of spaces. This doesn't. */
export function notBlank(control: AbstractControl<string>): ValidationErrors | null {
  return control.value.trim() ? null : { required: true };
}

export function notInFuture(control: AbstractControl<string>): ValidationErrors | null {
  // yyyy-MM-dd strings sort in date order
  return control.value > today() ? { futureDate: true } : null;
}
