import { Resolver, ResolveField, Parent } from '@nestjs/graphql';
import { User } from './models/user.model.js';
import { Role } from '../roles/models/role.model.js';
import { Can } from '@nestjs/authorization';

@Resolver(() => User)
export class UsersResolver {
  @Can.Anyone()
  @ResolveField(() => [Role])
  public async roles(@Parent() user: User): Promise<Role[]> {
    return user.roles;
  }
}
