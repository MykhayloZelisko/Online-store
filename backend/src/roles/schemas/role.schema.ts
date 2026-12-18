import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type RoleDocument = HydratedDocument<Role>;

interface RoleObject {
  _id: Types.ObjectId;
  id?: string;
}

@Schema()
export class Role {
  @Prop({ unique: true })
  public role: string;
}

export const RoleSchema = SchemaFactory.createForClass(Role);

RoleSchema.set('toObject', {
  transform: (_doc: RoleDocument, ret: RoleObject) => {
    ret.id = ret._id.toString();
    Reflect.deleteProperty(ret, '_id');
    return ret;
  },
});
