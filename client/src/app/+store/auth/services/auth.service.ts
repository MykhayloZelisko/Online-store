import { inject, Service } from '@angular/core';
import { Apollo } from 'apollo-angular';
import { type UserInterface } from '../../../shared/models/interfaces/user.interface';
import { type RegistrationInterface } from '../../../shared/models/interfaces/registration.interface';
import { map, type Observable } from 'rxjs';
import { LOGIN_MUTATION, LOGOUT_MUTATION, REGISTRATION_MUTATION } from '../graphql/auth.mutations';
import { type LoginInterface } from '../../../shared/models/interfaces/login.interface';
import { GET_CURRENT_USER_QUERY } from '../graphql/auth.queries';

@Service()
export class AuthService {
  private apollo = inject(Apollo);

  public registration(registrationData: RegistrationInterface): Observable<UserInterface> {
    return this.apollo
      .use('withCredentials')
      .mutate({
        mutation: REGISTRATION_MUTATION,
        variables: { data: registrationData },
      })
      .pipe(
        map((response) => {
          if (response.error) {
            throw response.error;
          }
          if (!response.data) {
            throw new Error('Registration response contains no data');
          }
          return response.data.registration;
        }),
      );
  }

  public login(loginData: LoginInterface): Observable<UserInterface> {
    return this.apollo
      .use('withCredentials')
      .mutate({
        mutation: LOGIN_MUTATION,
        variables: { data: loginData },
      })
      .pipe(
        map((response) => {
          if (response.error) {
            throw response.error;
          }
          if (!response.data) {
            throw new Error('Login response contains no data');
          }
          return response.data.login;
        }),
      );
  }

  public getCurrentUser(): Observable<UserInterface> {
    return this.apollo
      .use('withCredentials')
      .query({
        query: GET_CURRENT_USER_QUERY,
        fetchPolicy: 'network-only',
      })
      .pipe(
        map((response) => {
          if (response.error) {
            throw response.error;
          }
          if (!response.data) {
            throw new Error('Get current user response contains no data');
          }
          return response.data.me;
        }),
      );
  }

  public logout(): Observable<boolean> {
    return this.apollo
      .use('withCredentials')
      .mutate({
        mutation: LOGOUT_MUTATION,
      })
      .pipe(
        map((response) => {
          if (response.error) {
            throw response.error;
          }
          if (!response.data) {
            throw new Error('Logout response contains no data');
          }
          return response.data.logout;
        }),
      );
  }
}
