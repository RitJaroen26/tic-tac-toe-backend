import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  User,
  UserDocument,
  GameHistory,
  RecentMatch,
  Stats,
} from './schemas/user.schema';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<User>) { }

  async create(username: string, email: string, hashedPassword: string) {
    const defaultStats: Stats = {
      totalGames: 0,
      wins: 0,
      losses: 0,
      draws: 0,
      winRate: 0,
      currentStreak: 0,
      bestStreak: 0,
      avgGameTime: '0:00',
      perfectGames: 0,
    };

    const newUser = await this.userModel.create({
      username,
      email,
      password: hashedPassword,
      profileImage: 'default-avatar.png',
      level: 1,
      xp: 0,
      nextLevelXp: 100,
      title: 'Rookie',
      joinDate: new Date(),
      stats: defaultStats,
      gameHistory: [],
      recentMatches: [],
      achievements: [],
    });

    return newUser;
  }

  async findByUsername(username: string) {
    return this.userModel.findOne({ username }).lean();
  }

  async findById(userId: string) {
    return this.userModel.findById(userId).lean();
  }

  async updateProfileImage(userId: string, filename: string) {
    // return this.userModel.findByIdAndUpdate(
    //     id,
    //     { profileImage: filename },
    //     { new: true },
    // );

    const objectId = new Types.ObjectId(userId);
    const updatedUser = await this.userModel
      .findByIdAndUpdate(objectId, { profileImage: filename }, { new: true })
      .lean();

    if (!updatedUser) throw new Error('User not found');
    return updatedUser;

    // console.log('🧾 Updating user:', userId, '->', filename);

    // if (!Types.ObjectId.isValid(userId)) {
    //   console.error('❌ Invalid ObjectId:', userId);
    //   throw new Error('Invalid id');
    // }

    // const updatedUser = await this.userModel
    //   .findByIdAndUpdate(userId, { profileImage: filename }, { new: true })
    //   .lean();

    // if (!updatedUser) {
    //   console.error('❌ User not found for id:', userId);
    //   throw new Error('User not found');
    // }

    // console.log('✅ Updated user:', updatedUser);
    // return updatedUser;
  }

  async recordGameResult(
    userId: string,
    {
      opponent,
      result,
      mode,
      duration,
    }: {
      opponent: string;
      result: 'win' | 'lose' | 'draw';
      mode: string;
      duration: string;
    },
  ) {
    const user = await this.userModel.findById(userId);
    if (!user) throw new Error('User not found');

    // ✅ คำนวณ XP
    let xpEarned = 0;
    if (result === 'win') xpEarned = user.level >= 20 ? 50 : 100;
    else if (result === 'lose') xpEarned = 10;
    else if (result === 'draw') xpEarned = 20;

    // ✅ เพิ่ม xp และ level
    user.xp += xpEarned;
    while (user.xp >= user.level * 100) {
      user.xp -= user.level * 100;
      user.level += 1;
    }

    // ✅ เพิ่ม gameHistory
    const gameRecord: GameHistory = {
      opponent,
      result,
      xpEarned,
      date: new Date(),
    };
    user.gameHistory.push(gameRecord);

    // ✅ เพิ่ม recentMatches (เก็บล่าสุด 10 เกม)
    const recentMatch: RecentMatch = {
      opponent,
      result,
      mode,
      date: new Date().toISOString(),
      duration,
    };
    user.recentMatches.unshift(recentMatch);
    if (user.recentMatches.length > 10) user.recentMatches.pop();

    // ✅ อัปเดต stats
    const stats = user.stats || {
      totalGames: 0,
      wins: 0,
      losses: 0,
      draws: 0,
      winRate: 0,
      currentStreak: 0,
      bestStreak: 0,
      avgGameTime: '0:00',
      perfectGames: 0,
    };

    stats.wins += result === 'win' ? 1 : 0;
    stats.losses += result === 'lose' ? 1 : 0;
    stats.draws += result === 'draw' ? 1 : 0;
    stats.totalGames = stats.wins + stats.losses + stats.draws;
    stats.winRate =
      stats.totalGames > 0
        ? Math.round((stats.wins / stats.totalGames) * 100)
        : 0;

    user.stats = stats;

    await user.save();
    return user;
  }

  async getUserStats(userId: string) {
    const user = await this.userModel.findById(userId).select('stats').lean(); // lean() ให้ผลเป็น plain object

    if (!user) throw new Error('User not found');

    return {
      totalGames: user.stats.totalGames,
      wins: user.stats.wins,
      losses: user.stats.losses,
      draws: user.stats.draws,
    };
  }

  async getUserProfile(userId: string) {
    const user = await this.userModel
      .findById(userId)
      .select(
        'username email profileImage level xp nextLevelXp title joinDate stats gameHistory recentMatches achievements',
      )
      .lean();

    if (!user) throw new Error('User not found');

    // ไม่ต้อง map _id
    return user;
  }
}
