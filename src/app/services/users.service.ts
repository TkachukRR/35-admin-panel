import { inject, Injectable, signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { User } from '../interfaces/user';
import { StorageService } from './storage.service';
import { map, of, switchMap, tap } from 'rxjs';
import { UserResponse } from '../interfaces/user-response';
import { Message } from '../interfaces/message';
import { MessageType } from '../enums/message-type';

@Injectable({
  providedIn: 'root',
})
export class UsersService {
  private _store = inject(StorageService);
  private _messageExpTime = 3000;

  public allUsers = signal([] as User[]);
  public selectedName = signal<string>('');
  public userSelected = signal<User>({} as User);

  public loadingUserInfo = signal(false);
  public message = signal<Message>({} as Message);

  private _allUsersSub = this._store
    .getAll()
    .pipe(
      map((users: UserResponse[]) => users.map(user => this.convertToUser(user))),
      tap(users => {
        this.allUsers.set(users);
        this.notify(MessageType.success, 'All users loaded');
        return;
      })
    )
    .subscribe();

  private _userSelectedSub = toObservable(this.selectedName)
    .pipe(
      tap(selectedName => {
        if (selectedName) {
          this.loadingUserInfo.set(true);
          this.notify(MessageType.success, 'loading user info', false);
        }
      }),
      switchMap(selectedName => {
        if (!selectedName) {
          this.clearMessage();
          return of({} as UserResponse);
        }

        return this._store.getUser(selectedName);
      }),
      map(user => {
        this.userSelected.set(this.convertToUser(user));
        return this.convertToUser(user);
      }),
      tap(user => {
        if (user.nick) {
          this.loadingUserInfo.set(false);
          this.notify(MessageType.success, 'user info loaded');
          return;
        }
        this.clearMessage();
      })
    )
    .subscribe();

  private _messageTimer?: ReturnType<typeof setTimeout>;

  /**
   * Shows a message; by default it hides after 3 s. Every new message cancels
   * the previous timer, so an older message's timer cannot hide it early.
   */
  private notify(type: MessageType, info: string, autoHide = true) {
    clearTimeout(this._messageTimer);
    this.message.set({ type, info });
    if (autoHide) {
      this._messageTimer = setTimeout(() => this.message.set({} as Message), this._messageExpTime);
    }
  }

  private clearMessage() {
    clearTimeout(this._messageTimer);
    this.message.set({} as Message);
  }

  private convertToUser(userResp: UserResponse): User {
    return {
      nick: userResp.username,
      firstName: userResp.first_name,
      lastName: userResp.last_name,
      email: userResp.email,
      password: userResp.password,
      type: userResp.user_type,
    };
  }
  private convertToUserResponse(userResp: User): UserResponse {
    return {
      username: userResp.nick,
      first_name: userResp.firstName,
      last_name: userResp.lastName,
      email: userResp.email,
      password: userResp.password,
      user_type: userResp.type,
    };
  }

  public updateUser(nick: string, user: User) {
    const userResp = this.convertToUserResponse(user);
    this._store.updateUser(nick, userResp).subscribe({
      next: updatedUser => {
        this.allUsers.set(
          this.allUsers().map(user => (user.nick === nick ? this.convertToUser(updatedUser) : user))
        );
        this.notify(MessageType.success, 'User info updated');
      },
      error: (error: Error) => this.notify(MessageType.error, error.message, false),
    });
  }

  /** Deletes by the stored username, not by the (possibly edited) form value. */
  public deleteUser(nick: string) {
    this._store.deleteUser(nick).subscribe({
      next: deletedUser => {
        this.allUsers.set(this.allUsers().filter(user => user.nick !== deletedUser.username));
        this.notify(MessageType.success, 'User deleted');
      },
      error: (error: Error) => this.notify(MessageType.error, error.message, false),
    });
  }

  public createUser(user: User) {
    const newUser = this.convertToUserResponse(user);

    this._store.createUser(newUser).subscribe({
      next: created => {
        this.allUsers.set([this.convertToUser(created), ...this.allUsers()]);
        this.notify(MessageType.success, 'Created new user');
      },
      error: (error: Error) => this.notify(MessageType.error, error.message, false),
    });
  }
}
