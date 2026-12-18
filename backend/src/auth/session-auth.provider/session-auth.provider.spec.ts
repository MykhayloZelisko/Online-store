import { Test, type TestingModule } from '@nestjs/testing';
import { SessionAuthProvider } from './session-auth.provider';

describe('SessionAuthProvider', () => {
  let provider: SessionAuthProvider;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SessionAuthProvider],
    }).compile();

    provider = module.get<SessionAuthProvider>(SessionAuthProvider);
  });

  it('should be defined', () => {
    expect(provider).toBeDefined();
  });
});
