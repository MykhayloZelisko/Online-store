import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { AuthService } from './auth.service.js';
import { User } from '../users/models/user.model.js';
import { CreateUserInput } from '../users/inputs/create-user.input.js';
import { CurrentUser, Public } from '@nestjs/authentication';
import { LoginInput } from './inputs/login.input.js';
import { Can } from '@nestjs/authorization';

@Resolver()
export class AuthResolver {
  public constructor(private readonly authService: AuthService) {}

  @Public()
  @Mutation(() => User)
  public async registration(
    @Args('createUserInput') createUserInput: CreateUserInput,
  ): Promise<User> {
    return this.authService.registration(createUserInput);
  }

  @Public()
  @Mutation(() => User)
  public async login(@Args('loginInput') loginInput: LoginInput): Promise<User> {
    return this.authService.login(loginInput);
  }

  @Can.Anyone()
  @Mutation(() => Boolean)
  public async logout(): Promise<boolean> {
    return this.authService.logout();
  }

  @Can.Anyone()
  @Query(() => User)
  public me(@CurrentUser() user: User): User {
    return user;
  }
}
