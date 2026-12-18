import { Apollo, APOLLO_NAMED_OPTIONS, type NamedOptions } from 'apollo-angular';
import { HttpLink } from 'apollo-angular/http';
import {
  type ApplicationConfig,
  inject,
  InjectionToken,
  Injector,
  PLATFORM_ID,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ApolloLink, InMemoryCache, CombinedGraphQLErrors } from '@apollo/client';
import { ErrorLink } from '@apollo/client/link/error';
import { environment } from '../environments/environment';
import { AuthStore } from './+store/auth/auth.store';

const uri = environment.apiUrl;
const MY_APOLLO_CACHE = new InjectionToken<InMemoryCache>('apollo-cache');

export function apolloOptionsFactory(): NamedOptions {
  const httpLink = inject(HttpLink);
  const injector = inject(Injector);
  const platformId = inject(PLATFORM_ID);
  const cache = inject(MY_APOLLO_CACHE);

  const errorLink = new ErrorLink(({ error }) => {
    if (CombinedGraphQLErrors.is(error)) {
      const isUnauthenticated = error.errors.some(
        (graphQLError) => graphQLError.extensions?.['code'] === 'UNAUTHENTICATED',
      );

      if (isUnauthenticated && isPlatformBrowser(platformId) && injector.get(AuthStore).user()) {
        window.location.reload();
      }
    }
  });

  const defaultLink = ApolloLink.from([errorLink, httpLink.create({ uri })]);

  const withCredentialsLink = ApolloLink.from([
    errorLink,
    httpLink.create({ uri, withCredentials: true }),
  ]);

  return {
    default: {
      cache,
      link: defaultLink,
      ssrMode: !isPlatformBrowser(platformId),
    },
    withCredentials: {
      cache,
      link: withCredentialsLink,
      ssrMode: !isPlatformBrowser(platformId),
    },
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
