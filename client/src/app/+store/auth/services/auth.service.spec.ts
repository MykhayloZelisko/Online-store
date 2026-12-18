import { TestBed } from '@angular/core/testing';
import { Apollo } from 'apollo-angular';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        AuthService,
        {
          provide: Apollo,
          useValue: {
            use: vi.fn().mockReturnValue({
              mutate: vi.fn(),
              query: vi.fn(),
            }),
          },
        },
      ],
    });

    service = TestBed.inject(AuthService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
