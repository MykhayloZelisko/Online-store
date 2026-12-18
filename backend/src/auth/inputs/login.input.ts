import { InputType, Field } from '@nestjs/graphql';
import { IsEmail, IsNotEmpty, Length, Matches } from 'class-validator';

@InputType()
export class LoginInput {
  @Field({ description: 'Email' })
  @Length(7, 254, { message: 'Must be between 7 and 254 characters' })
  @IsEmail({}, { message: 'Email is incorrect' })
  @Matches(/^(?!.*[а-яА-ЯґҐіІєЄїЇ])(?!.*\.ru$)/, {
    message: 'Invalid email format or contains a restricted domain',
  })
  @IsNotEmpty({ message: 'Must be a not empty string' })
  public email: string;

  @Field({ description: 'Password' })
  @Length(8, 128, { message: 'Must be between 8 and 128 characters' })
  @IsNotEmpty({ message: 'Must be a not empty string' })
  public password: string;
}
