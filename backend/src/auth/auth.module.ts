import { Module } from '@nestjs/common';
import { SessionAuthProvider } from './session-auth.provider/session-auth.provider.js';
import { RedisModule } from '../redis/redis.module.js';
import { RedisSessionStore } from './redis-session.store.js';
import { UsersModule } from '../users/users.module.js';
import { AuthService } from './auth.service.js';
import { AuthResolver } from './auth.resolver.js';

@Module({
  imports: [RedisModule, UsersModule],
  providers: [SessionAuthProvider, RedisSessionStore, AuthService, AuthResolver],
})
export class AuthModule {}
