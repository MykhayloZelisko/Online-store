import { gql, type TypedDocumentNode } from 'apollo-angular';
import { type UserInterface } from '../../../shared/models/interfaces/user.interface';

export const GET_CURRENT_USER_QUERY: TypedDocumentNode<{ me: UserInterface }> = gql`
  query GetCurrentUser {
    me {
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
