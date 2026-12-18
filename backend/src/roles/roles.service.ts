import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Role, RoleDocument } from './schemas/role.schema.js';
import { Role as RoleGQL } from './models/role.model.js';
import { Model } from 'mongoose';

@Injectable()
export class RolesService {
  public constructor(@InjectModel(Role.name) private readonly roleModel: Model<RoleDocument>) {}

  public async getRoleByName(roleName: string): Promise<RoleGQL> {
    const role = await this.roleModel.findOne({ role: roleName }).exec();
    if (!role) {
      throw new NotFoundException('Role not found');
    }
    return role.toObject<RoleGQL>();
  }
}
