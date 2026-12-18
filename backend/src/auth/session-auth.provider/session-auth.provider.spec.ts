import { Test, type TestingModule } from '@nestjs/testing';
import { AuthenticationRegistry, SessionService } from '@nestjs/authentication';
import { UsersService } from '../../users/users.service.js';
import { SessionAuthProvider } from './session-auth.provider.js';

describe('SessionAuthProvider', () => {
  let provider: SessionAuthProvider;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SessionAuthProvider,
        {
          provide: UsersService,
          useValue: {
            getUserById: vi.fn(),
          },
        },
        {
          provide: AuthenticationRegistry,
          useValue: {
            registerProvider: vi.fn(),
          },
        },
        {
          provide: SessionService,
          useValue: {},
        },
      ],
    }).compile();

    provider = module.get<SessionAuthProvider>(SessionAuthProvider);
  });

  it('should be defined', () => {
    expect(provider).toBeDefined();
  });
});
