import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';

export type UserDocument = HydratedDocument<User>;

interface UserObject {
  _id: Types.ObjectId;
  id?: string;
}

@Schema()
export class User {
  @Prop()
  public firstName: string;

  @Prop()
  public lastName: string;

  @Prop({ unique: true })
  public phone: string;

  @Prop({ unique: true, index: 1 })
  public email: string;

  @Prop({ type: String, default: null })
  public password: string | null;

  @Prop()
  public emailVerified: boolean;

  @Prop()
  public phoneVerified: boolean;

  @Prop({ type: [{ type: MongooseSchema.Types.ObjectId, ref: 'Role' }] })
  public roles: Types.ObjectId[];
}

export const UserSchema = SchemaFactory.createForClass(User);

UserSchema.set('toObject', {
  transform: (_doc: UserDocument, ret: UserObject) => {
    ret.id = ret._id.toString();
    Reflect.deleteProperty(ret, '_id');
    return ret;
  },
});
