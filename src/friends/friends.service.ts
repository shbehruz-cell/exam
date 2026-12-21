import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../config/database/prisma/prisma.service';
import { successRes } from '../common/utils/success-res';
import { NotificationsService } from '../notifications/notifications.service';
import { SearchFriendsDto } from './dto/search-friends.dto';
import { calcStreak } from '../profile/profile.service';
import { CreateFriendRequestDto } from './dto/create-friend-request.dto';

const userSelect = {
  id: true,
  username: true,
  first_name: true,
  last_name: true,
  profile_image: true,
};

const between = (userId: number, otherId: number) => ({
  OR: [
    { requester_id: userId, addressee_id: otherId },
    { requester_id: otherId, addressee_id: userId },
  ],
});

@Injectable()
export class FriendsService {
  constructor(
    private readonly db: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  async findAll(userId: number) {
    const rows = await this.db.friendship.findMany({
      where: {
        status: 'accepted',
        OR: [{ requester_id: userId }, { addressee_id: userId }],
      },
      orderBy: { accepted_at: 'desc' },
      select: {
        id: true,
        accepted_at: true,
        requester_id: true,
        requester: { select: userSelect },
        addressee: { select: userSelect },
      },
    });
    const items = rows.map((row) => ({
      id: row.id,
      since: row.accepted_at,
      user: row.requester_id === userId ? row.addressee : row.requester,
    }));

    return successRes(items);
  }

  async requests(userId: number) {
    const select = {
      id: true,
      created_at: true,
      requester: { select: userSelect },
      addressee: { select: userSelect },
    };
    const [incoming, outgoing] = await Promise.all([
      this.db.friendship.findMany({
        where: { addressee_id: userId, status: 'pending' },
        orderBy: { created_at: 'desc' },
        select,
      }),
      this.db.friendship.findMany({
        where: { requester_id: userId, status: 'pending' },
        orderBy: { created_at: 'desc' },
        select,
      }),
    ]);

    return successRes({
      incoming: incoming.map((row) => ({
        id: row.id,
        created_at: row.created_at,
        user: row.requester,
      })),
      outgoing: outgoing.map((row) => ({
        id: row.id,
        created_at: row.created_at,
        user: row.addressee,
      })),
    });
  }

  async search(query: SearchFriendsDto, userId: number) {
    const users = await this.db.user.findMany({
      where: {
        id: { not: userId },
        username: { contains: query.username, mode: 'insensitive' },
      },
      orderBy: { username: 'asc' },
      take: 10,
      select: userSelect,
    });
    const ids = users.map((user) => user.id);
    const links = await this.db.friendship.findMany({
      where: {
        OR: [
          { requester_id: userId, addressee_id: { in: ids } },
          { addressee_id: userId, requester_id: { in: ids } },
        ],
      },
      select: {
        id: true,
        requester_id: true,
        addressee_id: true,
        status: true,
      },
    });
    const items = users.map((user) => {
      const link = links.find(
        (item) =>
          item.requester_id === user.id || item.addressee_id === user.id,
      );
      const relation = !link
        ? 'none'
        : link.status === 'accepted'
          ? 'friend'
          : link.requester_id === userId
            ? 'outgoing'
            : 'incoming';
      return { ...user, relation, request_id: link?.id ?? null };
    });

    return successRes(items);
  }

  async create(dto: CreateFriendRequestDto, userId: number) {
    const user = await this.db.user.findUnique({
      where: { username: dto.username },
      select: { id: true },
    });
    if (!user) {
      throw new NotFoundException('foydalanuvchi topilmadi');
    }
    if (user.id === userId) {
      throw new BadRequestException('ozingizga sorov yuborib bolmaydi');
    }

    const link = await this.db.friendship.findFirst({
      where: between(userId, user.id),
      select: { id: true, requester_id: true, status: true },
    });
    if (link?.status === 'accepted') {
      throw new ConflictException('allaqachon dostsiz');
    }
    if (link?.requester_id === userId) {
      throw new ConflictException('sorov allaqachon yuborilgan');
    }
    if (link) {
      return this.accept(link.id, userId);
    }

    const request = await this.db.friendship.create({
      data: { requester_id: userId, addressee_id: user.id },
      select: { id: true, status: true, created_at: true },
    });
    await this.notifications.notify(user.id, 'friend_request', userId);

    return successRes(request, 'sorov yuborildi');
  }

  async accept(id: number, userId: number) {
    const result = await this.db.friendship.updateMany({
      where: { id, addressee_id: userId, status: 'pending' },
      data: { status: 'accepted', accepted_at: new Date() },
    });
    if (!result.count) {
      throw new NotFoundException('sorov topilmadi');
    }

    const request = await this.db.friendship.findUniqueOrThrow({
      where: { id },
      select: { id: true, status: true, requester_id: true, accepted_at: true },
    });
    await Promise.all([
      this.notifications.notify(
        request.requester_id,
        'friend_accepted',
        userId,
      ),
      this.db.notification.updateMany({
        where: {
          user_id: userId,
          actor_id: request.requester_id,
          type: 'friend_request',
        },
        data: { is_read: true },
      }),
    ]);

    return successRes(request, 'sorov qabul qilindi');
  }

  async reject(id: number, userId: number) {
    const result = await this.db.friendship.deleteMany({
      where: { id, addressee_id: userId, status: 'pending' },
    });
    if (!result.count) {
      throw new NotFoundException('sorov topilmadi');
    }

    return successRes({ id }, 'sorov rad etildi');
  }

  async cancel(id: number, userId: number) {
    const result = await this.db.friendship.deleteMany({
      where: { id, requester_id: userId, status: 'pending' },
    });
    if (!result.count) {
      throw new NotFoundException('sorov topilmadi');
    }

    return successRes({ id }, 'sorov bekor qilindi');
  }

  async remove(friendId: number, userId: number) {
    const result = await this.db.friendship.deleteMany({
      where: { status: 'accepted', ...between(userId, friendId) },
    });
    if (!result.count) {
      throw new NotFoundException('dost topilmadi');
    }

    return successRes({ id: friendId }, 'dostlikdan olib tashlandi');
  }

  async profile(username: string, userId: number) {
    const user = await this.db.user.findUnique({
      where: { username },
      select: {
        ...userSelect,
        created_at: true,
        settings: { select: { is_private: true } },
      },
    });
    if (!user) {
      throw new NotFoundException('foydalanuvchi topilmadi');
    }

    const isMe = user.id === userId;
    const link = isMe
      ? null
      : await this.db.friendship.findFirst({
          where: between(userId, user.id),
          select: { id: true, requester_id: true, status: true },
        });
    const relation = isMe
      ? 'me'
      : !link
        ? 'none'
        : link.status === 'accepted'
          ? 'friend'
          : link.requester_id === userId
            ? 'outgoing'
            : 'incoming';
    const isPrivate = user.settings?.is_private ?? false;
    const base = {
      id: user.id,
      username: user.username,
      first_name: user.first_name,
      last_name: user.last_name,
      profile_image: user.profile_image,
      created_at: user.created_at,
      is_me: isMe,
      is_private: isPrivate,
      relation,
      request_id: link?.id ?? null,
    };
    if (isPrivate && !isMe) {
      return successRes({ ...base, is_visible: false, stats: null });
    }

    const [progress, listCount, friendCount, rooms, games] = await Promise.all([
      this.db.userWordProgress.findMany({
        where: { user_id: user.id, learned_at: { not: null } },
        select: { learned_at: true },
      }),
      this.db.wordList.count({ where: { user_id: user.id } }),
      this.db.friendship.count({
        where: {
          status: 'accepted',
          OR: [{ requester_id: user.id }, { addressee_id: user.id }],
        },
      }),
      this.db.gameRoom.findMany({
        where: {
          status: 'finished',
          players: { some: { user_id: user.id } },
        },
        orderBy: { finished_at: 'desc' },
        select: {
          id: true,
          code: true,
          game: true,
          mode: true,
          finished_at: true,
          players: {
            orderBy: [{ score: 'desc' }, { correct: 'desc' }],
            select: { user_id: true, score: true },
          },
        },
      }),
      this.db.gameResult.groupBy({
        by: ['game'],
        where: { user_id: user.id },
        _max: { score: true },
        _count: { _all: true },
      }),
    ]);
    const learnedDates = progress.map((item) => item.learned_at as Date);
    const played = rooms.map((room) => {
      const place =
        room.players.findIndex((player) => player.user_id === user.id) + 1;
      return {
        id: room.id,
        game: room.game,
        mode: room.mode,
        finished_at: room.finished_at,
        place,
        players: room.players.length,
        score:
          room.players.find((player) => player.user_id === user.id)?.score ?? 0,
      };
    });

    return successRes({
      ...base,
      is_visible: true,
      stats: {
        learned_count: learnedDates.length,
        streak_days: calcStreak(learnedDates),
        list_count: listCount,
        friend_count: friendCount,
        room_games: played.length,
        room_wins: played.filter((room) => room.place === 1).length,
        games: games.map((item) => ({
          game: item.game,
          best: item._max.score ?? 0,
          plays: item._count._all,
        })),
        recent_rooms: played.slice(0, 5),
      },
    });
  }

  async isFriend(userId: number, otherId: number) {
    const link = await this.db.friendship.findFirst({
      where: { status: 'accepted', ...between(userId, otherId) },
      select: { id: true },
    });
    return !!link;
  }
}
