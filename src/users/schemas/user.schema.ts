import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type UserDocument = User & Document & { _id: Types.ObjectId };

/** 🔹 สถิติผู้เล่น */
export interface Stats {
  totalGames: number;
  wins: number;
  losses: number;
  draws: number;
  winRate: number;
  currentStreak: number;
  bestStreak: number;
  avgGameTime: string;
  perfectGames: number;
}

/** 🔹 ประวัติเกมแบบเต็ม */
export interface GameHistory {
  opponent: string;
  result: 'win' | 'lose' | 'draw';
  xpEarned: number;
  date: Date;
}

/** 🔹 Recent Matches สำหรับ UI */
export interface RecentMatch {
  opponent: string;
  result: 'win' | 'lose' | 'draw';
  mode: string;
  date: string; // ISO string
  duration: string;
}

/** 🔹 Achievement */
export interface Achievement {
  name: string;
  desc: string;
  icon: string;
  unlocked: boolean;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  dateUnlocked?: Date | null;
}

@Schema()
export class User extends Document {
  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: true, unique: true })
  username: string;

  @Prop({ required: true })
  password: string;

  @Prop({ default: 'default-avatar.png' })
  profileImage: string;

  @Prop({ default: 1 })
  level: number;

  @Prop({ default: 0 })
  xp: number;

  @Prop({ default: 100 })
  nextLevelXp: number;

  @Prop({ default: 'Rookie' })
  title: string;

  @Prop({ default: () => new Date() })
  joinDate: Date;

  @Prop({ type: Object, default: {} })
  stats: Stats;

  @Prop({ type: [{ opponent: String, result: String, xpEarned: Number, date: Date }], default: [] })
  gameHistory: GameHistory[];

  @Prop({ type: [{ opponent: String, result: String, mode: String, date: String, duration: String }], default: [] })
  recentMatches: RecentMatch[];

  @Prop({
    type: [
      {
        name: String,
        desc: String,
        icon: String,
        unlocked: Boolean,
        rarity: { type: String, enum: ['common', 'rare', 'epic', 'legendary'] },
        dateUnlocked: { type: Date, default: null },
      },
    ],
    default: [],
  })
  achievements: Achievement[];
}

export const UserSchema = SchemaFactory.createForClass(User);
