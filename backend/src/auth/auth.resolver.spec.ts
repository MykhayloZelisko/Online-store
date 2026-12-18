import { Test, type TestingModule } from '@nestjs/testing';
import { AuthResolver } from './auth.resolver.js';
import { AuthService } from './auth.service.js';

describe('AuthResolver', () => {
  let resolver: AuthResolver;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthResolver,
        {
          provide: AuthService,
          useValue: {
            registration: vi.fn(),
            login: vi.fn(),
            logout: vi.fn(),
          },
        },
      ],
    }).compile();

    resolver = module.get<AuthResolver>(AuthResolver);
  });

  it('should be defined', () => {
    expect(resolver).toBeDefined();
  });
});
