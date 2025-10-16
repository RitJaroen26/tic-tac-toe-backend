import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from './schemas/user.schema';

@Injectable()
export class UsersService {
    constructor(@InjectModel(User.name) private userModel: Model<User>) { }

    async create(username: string, email: string, hashedPassword: string) {
        return this.userModel.create({ username, email, password: hashedPassword });
    }

    async findByUsername(username: string) {
        return this.userModel.findOne({ username }).lean();
    }

    async findById(id: string) {
        return this.userModel.findById(id).lean();
    }
}
