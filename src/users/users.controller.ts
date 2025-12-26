import {
    Controller,
    Post,
    Get,
    Param,
    Body,
    UploadedFile,
    UseInterceptors,
    BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { UsersService } from './users.service';
import type { Express } from 'express';

@Controller('users')
export class UserController {
    constructor(private readonly usersService: UsersService) { }

    @Post(':id/profile')
    @UseInterceptors(
        FileInterceptor('file', {
            storage: diskStorage({
                destination: './uploads/profile',
                filename: (req, file, callback) => {
                    const uniqueSuffix =
                        Date.now() + '-' + Math.round(Math.random() * 1e9);
                    callback(null, `${uniqueSuffix}-${file.originalname}`);
                },
            }),
        }),
    )
    async uploadProfile(
        @Param('id') id: string,
        @UploadedFile() file: Express.Multer.File,
    ) {
        if (!file) throw new BadRequestException('No file uploaded');

        const user = await this.usersService.updateProfileImage(id, file.filename);
        return { message: 'Profile updated', user };
    }



    @Post(':id/game')
    async recordGame(
        @Param('id') id: string,
        @Body()
        body: {
            opponent: string;
            result: 'win' | 'lose' | 'draw';
            mode: string;
            duration: string;
        },
    ) {
        return this.usersService.recordGameResult(id, body);
    }

    @Get(':id/stats')
    async getStats(@Param('id') id: string) {
        return this.usersService.getUserStats(id);
    }

    @Get(':id')
    async getProfile(@Param('id') id: string) {
        // return this.usersService.getUserProfile(id);

        console.log('Requested user id:', id);
        try {
            return await this.usersService.getUserProfile(id);
        } catch (err) {
            console.error(err);
            throw err;
        }
    }
}
