import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MainPageComponent } from './main-page.component';
import { UsersService } from '../services/users.service';

describe('MainPageComponent (users table + form)', () => {
  let fixture: ComponentFixture<MainPageComponent>;
  const el = () => fixture.nativeElement as HTMLElement;
  const rows = () => [...el().querySelectorAll('tbody tr')];
  const input = (id: string) => el().querySelector<HTMLInputElement>(`#${id}`)!;
  const button = (text: string) =>
    [...el().querySelectorAll<HTMLButtonElement>('button')].find(
      b => b.textContent?.trim() === text
    )!;
  const type = async (id: string, value: string) => {
    input(id).value = value;
    input(id).dispatchEvent(new Event('input'));
    input(id).dispatchEvent(new Event('blur'));
    fixture.detectChanges();
  };
  const step = async (ms: number) => {
    vi.advanceTimersByTime(ms);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    vi.useFakeTimers();
    fixture = TestBed.createComponent(MainPageComponent);
    fixture.detectChanges();
  });

  afterEach(() => vi.useRealTimers());

  it('shows 10 skeleton rows, then 12 users and a message that hides after 3 s', async () => {
    expect(rows().length).toBe(10);
    expect(el().querySelectorAll('.skeleton').length).toBe(50);

    await step(2000);
    expect(rows().length).toBe(12);
    expect(rows()[0].textContent?.replace(/\s+/g, ' ').trim()).toBe(
      'mperry1992 Matthew Perry matthew@mail.com Administrator'
    );
    expect(el().querySelector('.message')?.textContent?.trim()).toBe('All users loaded');

    await step(3000);
    expect(el().querySelector('.message')).toBeNull();
  });

  it('lets keyboard users focus a row and open it with Enter or Space', async () => {
    expect(rows()[0].getAttribute('tabindex')).toBeNull();
    await step(2000);
    const [first, second] = rows() as HTMLElement[];
    expect(first.getAttribute('tabindex')).toBe('0');

    first.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();
    expect(first.classList).toContain('table__row--selected');

    const space = new KeyboardEvent('keydown', { key: ' ', cancelable: true });
    second.dispatchEvent(space);
    fixture.detectChanges();
    expect(space.defaultPrevented).toBe(true);
    expect(second.classList).toContain('table__row--selected');
  });

  it('opens a user in the form, highlights the row and saves an edit', async () => {
    await step(2000);
    (rows()[1] as HTMLElement).click();
    fixture.detectChanges();
    expect(rows()[1].classList).toContain('table__row--selected');
    expect(el().querySelector('legend')?.textContent?.trim()).toBe('Edit user');

    await step(1000);
    expect(el().querySelector('legend')?.textContent?.trim()).toBe('Matthew Perry');
    expect(input('nick').value).toBe('mperry1993');

    await type('lastName', 'Перрі');
    button('Save').click();
    await step(1000);

    expect(rows()[1].textContent).toContain('Перрі');
    expect(el().querySelector('.message')?.textContent?.trim()).toBe('User info updated');
    expect(el().querySelector('app-edit-create-form')).toBeNull();
  });

  it('creates a user, shows field errors and keeps Create disabled until the form is valid', async () => {
    await step(2000);
    button('Create User').click();
    fixture.detectChanges();
    expect(el().querySelector('legend')?.textContent?.trim()).toBe('Create new user');
    expect(button('Create').disabled).toBe(true);

    await type('nick', 'short!');
    expect(el().querySelector('.field__error')?.textContent?.replace(/\s+/g, ' ')).toContain(
      'only a-zA-Z0-9 minlength 8'
    );
    await type('password', 'abc');
    const errors = [...el().querySelectorAll('.field__error')].map(e =>
      e.textContent?.replace(/\s+/g, ' ')
    );
    expect(errors.some(e => e?.includes('one uppercase letter one number one symbol'))).toBe(true);
    expect(errors.some(e => e?.includes('one lower letter'))).toBe(false);

    await type('nick', 'jdoe12345');
    await type('firstName', 'Їжак');
    await type('lastName', 'Doe');
    await type('email', 'john@mail.com');
    const select = el().querySelector<HTMLSelectElement>('#type')!;
    select.value = select.options[1].value;
    select.dispatchEvent(new Event('change'));
    await type('password', 'Qwerty1!');
    await type('repeatPassword', 'Qwerty1?');
    expect(button('Create').disabled).toBe(true);
    await type('repeatPassword', 'Qwerty1!');
    expect(button('Create').disabled).toBe(false);

    button('Create').click();
    await step(1000);
    expect(rows().length).toBe(13);
    expect(rows()[0].textContent).toContain('jdoe12345');
    expect(el().querySelector('.message')?.textContent?.trim()).toBe('Created new user');
  });

  it('deletes the selected user even if its username was edited', async () => {
    await step(2000);
    (rows()[0] as HTMLElement).click();
    await step(1000);
    await type('nick', 'renamed12345');

    button('Delete').click();
    await step(1000);
    expect(rows().length).toBe(11);
    expect(el().textContent).not.toContain('mperry1992 ');
    expect(el().querySelector('.message')?.textContent?.trim()).toBe('User deleted');
  });

  it('shows the error from the mock API for a duplicate username', async () => {
    await step(2000);
    const users = TestBed.inject(UsersService);
    users.createUser({ ...users.allUsers()[0] });
    fixture.detectChanges();

    const message = el().querySelector('.message div');
    expect(message?.classList).toContain('message--error');
    expect(message?.textContent?.trim()).toBe('User name mperry1992 exist');
  });

  it('the close button hides the form and clears the selection', async () => {
    await step(2000);
    (rows()[0] as HTMLElement).click();
    await step(1000);

    el().querySelector<HTMLButtonElement>('.user-form__btn--close')!.click();
    fixture.detectChanges();
    expect(el().querySelector('app-edit-create-form')).toBeNull();
    expect(el().querySelector('.table__row--selected')).toBeNull();
  });
});
