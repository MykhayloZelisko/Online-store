import { computed, inject } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { EMPTY, pipe, switchMap, tap, catchError } from 'rxjs';
import { AuthService } from './services/auth.service';
import { type LoginInterface } from '../../shared/models/interfaces/login.interface';
import { type RegistrationInterface } from '../../shared/models/interfaces/registration.interface';
import { type UserInterface } from '../../shared/models/interfaces/user.interface';
import { type RoleInterface } from '../../shared/models/interfaces/role.interface';

export interface AuthState {
  user: UserInterface | null;
  registrationError: {
    code: number;
    message: string;
  } | null;
  loginError: {
    code: number;
    message: string;
  } | null;
}

const initialState: AuthState = {
  user: null,
  registrationError: null,
  loginError: null,
};

export const AuthStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withComputed(({ user }) => ({
    isLoggedIn: computed(() => !!user()),
    isAdmin: computed(
      () => user()?.roles.some((role: RoleInterface) => role.role === 'administrator') ?? false,
    ),
  })),
  withMethods((store, authService = inject(AuthService)) => ({
    getMe: rxMethod<void>(
      pipe(
        switchMap(() =>
          authService.getCurrentUser().pipe(
            tap((user: UserInterface) => {
              patchState(store, { user });
            }),
            catchError(() => {
              patchState(store, { user: null });
              return EMPTY;
            }),
          ),
        ),
      ),
    ),
    login: rxMethod<LoginInterface>(
      pipe(
        tap(() =>
          patchState(store, {
            loginError: null,
          }),
        ),
        switchMap((loginData) =>
          authService.login(loginData).pipe(
            tap((user: UserInterface) => {
              patchState(store, { user });
            }),
            catchError((error) => {
              patchState(store, {
                loginError: {
                  code: error.status ?? 0,
                  message: error.message ?? 'Login failed',
                },
              });
              return EMPTY;
            }),
          ),
        ),
      ),
    ),
    logout: rxMethod<void>(
      pipe(
        switchMap(() =>
          authService.logout().pipe(
            tap(() => {
              patchState(store, initialState);
            }),
            catchError(() => EMPTY),
          ),
        ),
      ),
    ),
    registration: rxMethod<RegistrationInterface>(
      pipe(
        tap(() =>
          patchState(store, {
            registrationError: null,
          }),
        ),
        switchMap((registrationData) =>
          authService.registration(registrationData).pipe(
            tap((user: UserInterface) => {
              patchState(store, { user });
            }),
            catchError((error) => {
              patchState(store, {
                registrationError: {
                  code: error.status ?? 0,
                  message: error.message ?? 'Registration failed',
                },
              });
              return EMPTY;
            }),
          ),
        ),
      ),
    ),
  })),
);
