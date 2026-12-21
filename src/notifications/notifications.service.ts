import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../config/database/prisma/prisma.service';
import { NotificationType } from '../generated/prisma/client';
import { successRes } from '../common/utils/success-res';
import { QueryNotificationsDto } from './dto/query-notifications.dto';

const notificationSelect = {
  id: true,
  type: true,
  is_read: true,
  created_at: true,
  actor: {
    select: { id: true, username: true, first_name: true, last_name: true },
  },
  room: {
    select: { id: true, code: true, game: true, mode: true, status: true },
  },
};

@Injectable()
export class NotificationsService {
  constructor(private readonly db: PrismaService) {}

  async notify(
    userId: number,
    type: NotificationType,
    actorId: number,
    roomId?: number,
  ) {
    await this.db.notification.create({
      data: {
        user_id: userId,
        type,
        actor_id: actorId,
        room_id: roomId ?? null,
      },
    });
  }

  async findAll(query: QueryNotificationsDto, userId: number) {
    const where = {
      user_id: userId,
      ...(query.unread ? { is_read: false } : {}),
    };
    const [items, unread] = await Promise.all([
      this.db.notification.findMany({
        where,
        orderBy: { created_at: 'desc' },
        take: query.limit ?? 20,
        select: notificationSelect,
      }),
      this.db.notification.count({
        where: { user_id: userId, is_read: false },
      }),
    ]);

    return successRes({ unread, items });
  }

  async read(id: number, userId: number) {
    const result = await this.db.notification.updateMany({
      where: { id, user_id: userId },
      data: { is_read: true },
    });
    if (!result.count) {
      throw new NotFoundException('bildirishnoma topilmadi');
    }

    return successRes({ id }, 'oqildi');
  }

  async readAll(userId: number) {
    const result = await this.db.notification.updateMany({
      where: { user_id: userId, is_read: false },
      data: { is_read: true },
    });

    return successRes({ count: result.count }, 'hammasi oqildi');
  }

  async remove(id: number, userId: number) {
    const result = await this.db.notification.deleteMany({
      where: { id, user_id: userId },
    });
    if (!result.count) {
      throw new NotFoundException('bildirishnoma topilmadi');
    }

    return successRes({ id }, 'ochirildi');
  }
}
