import type { UserInterface } from '../../../shared/models/interfaces/user.interface';
import type { RegistrationInterface } from '../../../shared/models/interfaces/registration.interface';
import { gql, type TypedDocumentNode } from 'apollo-angular';
import { type LoginInterface } from '../../../shared/models/interfaces/login.interface';

export const REGISTRATION_MUTATION: TypedDocumentNode<
  { registration: UserInterface },
  { data: RegistrationInterface }
> = gql`
  mutation Registration($user: CreateUserInput!) {
    registration(createUserInput: $user) {
      id
      email
      firstName
      lastName
      phone
      roles {
        id
        role
      }
    }
  }
`;

export const LOGIN_MUTATION: TypedDocumentNode<{ login: UserInterface }, { data: LoginInterface }> =
  gql`
    mutation Login($login: LoginInput!) {
      login(loginInput: $login) {
        id
        email
        firstName
        lastName
        phone
        roles {
          id
          role
        }
      }
    }
  `;

export const LOGOUT_MUTATION: TypedDocumentNode<{ logout: boolean }, void> = gql`
  mutation Logout {
    logout
  }
`;
