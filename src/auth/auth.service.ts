import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from '../users/schemas/user.schema';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
    constructor(
        @InjectModel(User.name) private userModel: Model<User>,
        private jwtService: JwtService,
    ) { }

    async register(username: string, email: string, password: string) {
        const existing = await this.userModel.findOne({ email });
        if (existing) throw new BadRequestException('Email already exists');

        const hash = await bcrypt.hash(password, 10);
        const user = await this.userModel.create({
            username,
            email: email.toLowerCase(),
            password: hash,
        });

        return {
            message: 'User registered',
            user: { email: user.email, username: user.username },
        };
    }

    async login(email: string, password: string) {
        const user = await this.userModel.findOne({ email: email.toLowerCase() });
        if (!user) throw new BadRequestException('Invalid email or password');

        const valid = await bcrypt.compare(password, user.password);
        if (!valid) throw new BadRequestException('Invalid email or password');

        try {
            const token = await this.jwtService.signAsync({
                id: user._id,
                email: user.email,
            });
            return { token, user: { email: user.email, username: user.username } };
        } catch (err) {
            console.error('JWT error:', err);
            throw new BadRequestException('Login failed');
        }
    }
}
