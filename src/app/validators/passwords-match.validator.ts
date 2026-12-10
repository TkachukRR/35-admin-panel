import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function passwordsMatchValidator(
  passwordKey = 'password',
  repeatKey = 'repeatPassword'
): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const password = group.get(passwordKey)?.value;
    const repeat = group.get(repeatKey)?.value;

    return password === repeat ? null : { passwordsMismatch: true };
  };
}
