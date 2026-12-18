import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { User, UserDocument } from './schemas/user.schema.js';
import { Model, Types } from 'mongoose';
import { User as UserGQL } from './models/user.model.js';
import { RolesService } from '../roles/roles.service.js';

@Injectable()
export class UsersService {
  public constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    private readonly rolesService: RolesService,
  ) {}

  public async createUser(
    {
      firstName,
      lastName,
      email,
      phone,
    }: { firstName: string; lastName: string; email: string; phone: string },
    {
      passwordHash = null,
      emailVerified = false,
      phoneVerified = false,
    }: { passwordHash?: string | null; emailVerified?: boolean; phoneVerified?: boolean } = {},
  ): Promise<UserGQL> {
    const userRole = await this.rolesService.getRoleByName('user');

    const newUser = await this.userModel.create({
      firstName,
      lastName,
      email: email.trim().normalize('NFC').toLowerCase(),
      phone,
      emailVerified,
      phoneVerified,
      password: passwordHash,
      roles: [new Types.ObjectId(userRole.id)],
    });
    await newUser.populate('roles');
    return newUser.toObject<UserGQL>();
  }

  public async getUserById(id: string): Promise<UserGQL | null> {
    const user = await this.userModel
      .findById(id)
      .populate([{ path: 'roles' }])
      .exec();

    return user ? user.toObject<UserGQL>() : null;
  }

  public async getUserByEmail(email: string): Promise<UserDocument | null> {
    const user = await this.userModel
      .findOne({ email })
      .populate([{ path: 'roles' }])
      .exec();

    return user ?? null;
  }

  public async updatePasswordHash(id: string, passwordHash: string): Promise<void> {
    await this.userModel.findOneAndUpdate(
      { id },
      { $set: { password: passwordHash } },
      {
        new: true,
        runValidators: true,
      },
    );
  }
}
