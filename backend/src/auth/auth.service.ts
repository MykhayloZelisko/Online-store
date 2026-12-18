import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service.js';
import { CreateUserInput } from '../users/inputs/create-user.input.js';
import { PasswordHasher, SignInService } from '@nestjs/authentication';
import { MongoServerError } from 'mongodb';
import { User } from '../users/models/user.model.js';
import { LoginInput } from './inputs/login.input.js';

@Injectable()
export class AuthService {
  public constructor(
    private readonly usersService: UsersService,
    private readonly passwordHasher: PasswordHasher,
    private readonly signInService: SignInService,
  ) {}

  public async registration(createUserInput: CreateUserInput): Promise<User> {
    try {
      const { password, ...createUserData } = createUserInput;
      const user = await this.usersService.createUser(createUserData, {
        passwordHash: await this.passwordHasher.hash(password),
      });
      await this.signInService.signIn(user.id, { method: 'password' });
      return user;
    } catch (error) {
      if (error instanceof MongoServerError && error.code === 11000) {
        throw new ConflictException('A user with this email already exists');
      }
      throw error;
    }
  }

  public async validateUser(email: string, password: string): Promise<User | null> {
    const user = await this.usersService.getUserByEmail(email);
    const valid = await this.passwordHasher.verify(password, user?.password);
    if (!valid || !user?.password) {
      return null;
    }

    if (this.passwordHasher.needsRehash(user.password)) {
      await this.usersService.updatePasswordHash(user.id, await this.passwordHasher.hash(password));
    }
    return user.toObject<User>();
  }

  public async login(loginInput: LoginInput): Promise<User> {
    const user = await this.validateUser(loginInput.email, loginInput.password);
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }
    await this.signInService.signIn(user.id, { method: 'password' });
    return user;
  }

  public async logout(): Promise<boolean> {
    return this.signInService.signOut();
  }
}
