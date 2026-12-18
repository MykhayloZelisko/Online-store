import { Injectable } from '@nestjs/common';
import { User } from '../../users/models/user.model.js';
import {
  AuthenticationRegistry,
  SessionCookieProvider,
  SessionRecord,
} from '@nestjs/authentication';
import { UsersService } from '../../users/users.service.js';

@Injectable()
export class SessionAuthProvider extends SessionCookieProvider<User> {
  public constructor(
    private readonly usersService: UsersService,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerProvider(this);
  }

  public async validate(session: SessionRecord): Promise<User | null> {
    return this.usersService.getUserById(session.userId);
  }
}
