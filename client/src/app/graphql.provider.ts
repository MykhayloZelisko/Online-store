import {
  Apollo,
  APOLLO_NAMED_OPTIONS,
  type NamedOptions,
} from 'apollo-angular';
import { HttpLink } from 'apollo-angular/http';
import {
  type ApplicationConfig,
  inject,
  InjectionToken,
  PLATFORM_ID,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import {
  ApolloLink,
  InMemoryCache,
  // CombinedGraphQLErrors,
} from '@apollo/client';
// import { ErrorLink } from '@apollo/client/link/error';
// import { Store } from '@ngrx/store';

import { environment } from '../environments/environment';
// import { type State } from './+store/reducers';
// import { type UserInterface } from './shared/models/interfaces/user.interface';
// import { selectUser } from './+store/auth/selectors/auth.selectors';

const uri = environment.apiUrl;
const MY_APOLLO_CACHE = new InjectionToken<InMemoryCache>('apollo-cache');

export function apolloOptionsFactory(): NamedOptions {
  const httpLink = inject(HttpLink);
  // const store = inject(Store<State>);
  const platformId = inject(PLATFORM_ID);
  const cache = inject(MY_APOLLO_CACHE);

  // let currentUser: UserInterface | null = null;

  // store.select(selectUser).subscribe((user: UserInterface | null) => {
  //   currentUser = user;
  // });

  // const errorLink = new ErrorLink(({ error }) => {
  //   if (CombinedGraphQLErrors.is(error)) {
  //     error.errors.forEach((graphQLError) => {
  //       if (
  //         graphQLError.extensions?.['code'] === 'UNAUTHENTICATED' &&
  //         currentUser &&
  //         isPlatformBrowser(platformId)
  //       ) {
  //         window.location.reload();
  //       }
  //     });
  //   }
  // });

  const defaultLink = ApolloLink.from([
    // errorLink,
    httpLink.create({ uri }),
  ]);

  // const withCredentialsLink = ApolloLink.from([
  //   errorLink,
  //   httpLink.create({ uri, withCredentials: true }),
  // ]);

  return {
    default: {
      cache,
      link: defaultLink,
      ssrMode: !isPlatformBrowser(platformId),
    },
    // withCredentials: {
    //   cache,
    //   link: withCredentialsLink,
    //   ssrMode: !isPlatformBrowser(platformId),
    // },
  };
}

export const graphqlProvider: ApplicationConfig['providers'] = [
  Apollo,
  {
    provide: APOLLO_NAMED_OPTIONS,
    useFactory: apolloOptionsFactory,
  },
  {
    provide: MY_APOLLO_CACHE,
    useValue: new InMemoryCache(),
  },
];
