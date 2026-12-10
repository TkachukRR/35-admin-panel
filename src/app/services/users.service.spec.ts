import { Component, ChangeDetectionStrategy } from '@angular/core';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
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

  // The service starts loading in its constructor, so it is created inside each fakeAsync zone.
  const createService = () => (service = TestBed.inject(UsersService));

  it('loads all users and maps API fields to the User model', fakeAsync(() => {
    createService();
    expect(service.allUsers()).toEqual([]);

    tick(2000);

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

    tick(3000);
    expect(service.message()).toEqual({} as never);
  }));

  it('loads the selected user when selectedName changes', fakeAsync(() => {
    createService();
    tick(2000);
    service.selectedName.set('mperry1994');
    TestBed.createComponent(EffectFlushHostComponent).detectChanges();

    expect(service.loadingUserInfo()).toBeTrue();
    tick(1000);

    expect(service.loadingUserInfo()).toBeFalse();
    expect(service.userSelected().nick).toBe('mperry1994');
    expect(service.userSelected().type).toBe(UserType.Driver);
    tick(3000);
  }));

  it('createUser and deleteUser update the allUsers signal', fakeAsync(() => {
    createService();
    tick(2000);
    const user: User = {
      nick: 'jdoe12345',
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@mail.com',
      password: 'Qwerty1!',
      type: UserType.Driver,
    };

    service.createUser(user);
    tick(1000);
    expect(service.allUsers()[0]).toEqual(user);
    expect(service.allUsers().length).toBe(13);

    service.deleteUser(user);
    tick(1000);
    expect(service.allUsers().some((u) => u.nick === 'jdoe12345')).toBeFalse();
    expect(service.message().info).toBe('User deleted');
    tick(3000);
  }));
});
