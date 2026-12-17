import { Injectable } from '@nestjs/common';
import { PrismaService } from '../config/database/prisma/prisma.service';
import { successRes } from '../common/utils/success-res';
import { CreateWordProgressDto } from './dto/create-word-progress.dto';
import { QueryWordProgressDto } from './dto/query-word-progress.dto';

const dayKey = (date: Date) =>
  `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

@Injectable()
export class WordProgressService {
  constructor(private readonly db: PrismaService) {}

  async upsert(userId: number, dto: CreateWordProgressDto) {
    const learnedAt = dto.status === 'learned' ? new Date() : null;
    const progress = await this.db.userWordProgress.upsert({
      where: { user_id_word_id: { user_id: userId, word_id: dto.word_id } },
      create: {
        user_id: userId,
        word_id: dto.word_id,
        status: dto.status,
        learned_at: learnedAt,
      },
      update: { status: dto.status, learned_at: learnedAt },
    });
    return successRes(
      {
        word_id: progress.word_id,
        status: progress.status,
        learned_at: progress.learned_at,
      },
      'jarayon saqlandi',
    );
  }

  async findAll(userId: number, query: QueryWordProgressDto) {
    const items = await this.db.userWordProgress.findMany({
      where: {
        user_id: userId,
        ...(query.word_ids ? { word_id: { in: query.word_ids } } : {}),
      },
      select: { word_id: true, status: true, learned_at: true },
      orderBy: { word_id: 'asc' },
    });
    return successRes(items);
  }

  async remove(userId: number, wordId: number) {
    await this.db.userWordProgress.delete({
      where: { user_id_word_id: { user_id: userId, word_id: wordId } },
    });
    return successRes(null, 'jarayon ochirildi');
  }

  async summary(userId: number) {
    const [setting, progress, lists] = await Promise.all([
      this.db.userSetting.findUnique({ where: { user_id: userId } }),
      this.db.userWordProgress.findMany({
        where: { user_id: userId },
        select: {
          word_id: true,
          status: true,
          learned_at: true,
          updated_at: true,
        },
      }),
      this.db.wordList.findMany({
        where: { user_id: userId },
        select: {
          id: true,
          title: true,
          created_at: true,
          items: { select: { word_id: true, created_at: true } },
        },
      }),
    ]);

    const learned = progress.filter((item) => item.status === 'learned');
    const learnedIds = new Set(learned.map((item) => item.word_id));
    const days = new Set<string>();
    for (const item of learned) {
      if (item.learned_at) days.add(dayKey(item.learned_at));
    }

    const now = new Date();
    const todayCount = learned.filter(
      (item) => item.learned_at && dayKey(item.learned_at) === dayKey(now),
    ).length;

    const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (!days.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
    let streakDays = 0;
    while (days.has(dayKey(cursor))) {
      streakDays += 1;
      cursor.setDate(cursor.getDate() - 1);
    }

    const updatedAt = new Map(
      progress.map((item) => [item.word_id, item.updated_at.getTime()]),
    );
    const ranked = lists
      .map((list) => {
        let activity = list.created_at.getTime();
        for (const item of list.items) {
          activity = Math.max(
            activity,
            item.created_at.getTime(),
            updatedAt.get(item.word_id) ?? 0,
          );
        }
        return {
          activity,
          id: list.id,
          title: list.title,
          word_count: list.items.length,
          learned_count: list.items.filter((item) =>
            learnedIds.has(item.word_id),
          ).length,
        };
      })
      .sort((a, b) => b.activity - a.activity)
      .slice(0, 5)
      .map(({ id, title, word_count, learned_count }) => ({
        id,
        title,
        word_count,
        learned_count,
      }));

    return successRes({
      daily_goal: setting?.daily_goal ?? 20,
      today_count: todayCount,
      streak_days: streakDays,
      total_learned: learned.length,
      lists: ranked,
    });
  }
}
