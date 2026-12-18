import { ObjectType, Field, ID } from '@nestjs/graphql';
import { Role } from '../../roles/models/role.model.js';

@ObjectType()
export class User {
  @Field(() => ID, { description: 'Unique identifier' })
  public id: string;

  @Field({ description: 'First name' })
  public firstName: string;

  @Field({ description: 'Last name' })
  public lastName: string;

  @Field({ description: 'Phone number' })
  public phone: string;

  @Field({ description: 'Email' })
  public email: string;

  @Field(() => String, { description: 'Password', nullable: true })
  public password: string | null = null;

  @Field({ description: 'Email verification status' })
  public emailVerified: boolean;

  @Field({ description: 'Phone number verification status' })
  public phoneVerified: boolean;

  @Field(() => [Role], { description: 'List of roles' })
  public roles: Role[];
}
