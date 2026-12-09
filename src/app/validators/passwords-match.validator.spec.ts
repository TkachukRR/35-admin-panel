import { FormControl, FormGroup } from '@angular/forms';
import { passwordsMatchValidator } from './passwords-match.validator';

describe('passwordsMatchValidator', () => {
  const makeForm = (password: string, repeatPassword: string) =>
    new FormGroup(
      { password: new FormControl(password), repeatPassword: new FormControl(repeatPassword) },
      { validators: passwordsMatchValidator() }
    );

  it('passes when both passwords are equal', () => {
    expect(makeForm('Abc1!xyz', 'Abc1!xyz').valid).toBeTrue();
  });

  it('marks the form invalid when the passwords differ', () => {
    const form = makeForm('Abc1!xyz', 'Abc1!xy');
    expect(form.valid).toBeFalse();
    expect(form.hasError('passwordsMismatch')).toBeTrue();
  });

  it('re-validates when the repeat field is corrected', () => {
    const form = makeForm('Abc1!xyz', 'wrong');
    form.controls.repeatPassword.setValue('Abc1!xyz');
    expect(form.valid).toBeTrue();
  });
});
