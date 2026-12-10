import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { UsersService } from './users.service';
import { UserType } from '../enums/user-type';
import { MessageType } from '../enums/message-type';
import { User } from '../interfaces/user';

// Angular 16 runs effects (and so toObservable()) during a component's change detection.
@Component({
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class EffectFlushHostComponent {}

describe('UsersService', () => {
  let service: UsersService;

  beforeEach(() =>
    TestBed.configureTestingModule({
      declarations: [EffectFlushHostComponent],
    }),
  );

  afterEach(() => vi.useRealTimers());

  // The service starts loading in its constructor, so fake timers are installed first.
  const createService = () => {
    vi.useFakeTimers();
    service = TestBed.inject(UsersService);
  };

  it('loads all users and maps API fields to the User model', () => {
    createService();
    expect(service.allUsers()).toEqual([]);

    vi.advanceTimersByTime(2000);

    expect(service.allUsers().length).toBe(12);
    expect(service.allUsers()[0]).toEqual({
      nick: 'mperry1992',
      firstName: 'Matthew',
      lastName: 'Perry',
      email: 'matthew@mail.com',
      password: 'asd%F1gf',
      type: UserType.Administrator,
    });
    expect(service.message()).toEqual({
      type: MessageType.success,
      info: 'All users loaded',
    });

    vi.advanceTimersByTime(3000);
    expect(service.message()).toEqual({} as never);
  });

  it('loads the selected user when selectedName changes', () => {
    createService();
    vi.advanceTimersByTime(2000);
    service.selectedName.set('mperry1994');
    TestBed.createComponent(EffectFlushHostComponent).detectChanges();

    expect(service.loadingUserInfo()).toBe(true);
    vi.advanceTimersByTime(1000);

    expect(service.loadingUserInfo()).toBe(false);
    expect(service.userSelected().nick).toBe('mperry1994');
    expect(service.userSelected().type).toBe(UserType.Driver);
    vi.advanceTimersByTime(3000);
  });

  it('createUser and deleteUser update the allUsers signal', () => {
    createService();
    vi.advanceTimersByTime(2000);
    const user: User = {
      nick: 'jdoe12345',
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@mail.com',
      password: 'Qwerty1!',
      type: UserType.Driver,
    };

    service.createUser(user);
    vi.advanceTimersByTime(1000);
    expect(service.allUsers()[0]).toEqual(user);
    expect(service.allUsers().length).toBe(13);

    service.deleteUser(user);
    vi.advanceTimersByTime(1000);
    expect(service.allUsers().some((u) => u.nick === 'jdoe12345')).toBe(false);
    expect(service.message().info).toBe('User deleted');
    vi.advanceTimersByTime(3000);
  });
});
