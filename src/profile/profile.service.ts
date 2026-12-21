import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../config/database/prisma/prisma.service';
import { successRes } from '../common/utils/success-res';
import { UpdateSettingsDto } from './dto/update-settings.dto';
import { QueryPasswordRequestDto } from './dto/query-password-request.dto';
import { UpdatePasswordRequestDto } from './dto/update-password-request.dto';

const DEFAULT_DAILY_GOAL = 20;

function dayKey(date: Date) {
  return date.getFullYear() * 10000 + date.getMonth() * 100 + date.getDate();
}

export function calcStreak(dates: Date[]) {
  const days = new Set(dates.map(dayKey));
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  if (!days.has(dayKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  let streak = 0;
  while (days.has(dayKey(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

@Injectable()
export class ProfileService {
  constructor(private readonly db: PrismaService) {}

  async findOne(userId: number) {
    const user = await this.db.user.findUniqueOrThrow({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        first_name: true,
        last_name: true,
        created_at: true,
        user_roles: { select: { role: { select: { title: true } } } },
        settings: true,
      },
    });
    const [progress, listCount, pending] = await Promise.all([
      this.db.userWordProgress.findMany({
        where: { user_id: userId, learned_at: { not: null } },
        select: { learned_at: true },
      }),
      this.db.wordList.count({ where: { user_id: userId } }),
      this.db.passwordResetRequest.count({
        where: { user_id: userId, is_resolved: false },
      }),
    ]);
    const learnedDates = progress.map((item) => item.learned_at as Date);
    return successRes({
      id: user.id,
      username: user.username,
      first_name: user.first_name,
      last_name: user.last_name,
      created_at: user.created_at,
      roles: user.user_roles.map((item) => item.role.title),
      settings: {
        default_dictionary_id: user.settings?.default_dictionary_id ?? null,
        pronunciation: user.settings?.pronunciation ?? null,
        daily_goal: user.settings?.daily_goal ?? DEFAULT_DAILY_GOAL,
        is_private: user.settings?.is_private ?? false,
        password_changed_at: user.settings?.password_changed_at ?? null,
      },
      stats: {
        learned_count: learnedDates.length,
        streak_days: calcStreak(learnedDates),
        list_count: listCount,
      },
      pending_password_request: pending > 0,
    });
  }

  async updateSettings(userId: number, dto: UpdateSettingsDto) {
    if (dto.default_dictionary_id) {
      await this.db.dictionary.findUniqueOrThrow({
        where: { id: dto.default_dictionary_id },
      });
    }
    const settings = await this.db.userSetting.upsert({
      where: { user_id: userId },
      create: { ...dto, user_id: userId },
      update: dto,
    });
    return successRes(
      {
        default_dictionary_id: settings.default_dictionary_id,
        pronunciation: settings.pronunciation,
        daily_goal: settings.daily_goal,
        is_private: settings.is_private,
        password_changed_at: settings.password_changed_at,
      },
      'sozlamalar saqlandi',
    );
  }

  async createPasswordRequest(userId: number) {
    const pending = await this.db.passwordResetRequest.findFirst({
      where: { user_id: userId, is_resolved: false },
    });
    if (pending) {
      throw new BadRequestException('sorov allaqachon yuborilgan');
    }
    const request = await this.db.passwordResetRequest.create({
      data: { user_id: userId },
    });
    return successRes(request, 'sorov yuborildi');
  }

  async findPasswordRequests(query: QueryPasswordRequestDto) {
    const requests = await this.db.passwordResetRequest.findMany({
      where: { is_resolved: query.is_resolved },
      include: { user: { select: { id: true, username: true } } },
      orderBy: { id: 'desc' },
    });
    return successRes(requests);
  }

  async updatePasswordRequest(id: number, dto: UpdatePasswordRequestDto) {
    const request = await this.db.passwordResetRequest.update({
      where: { id },
      data: {
        is_resolved: dto.is_resolved,
        resolved_at: dto.is_resolved ? new Date() : null,
      },
    });
    return successRes(request, 'sorov yangilandi');
  }
}
