import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../config/database/prisma/prisma.service';
import { Prisma } from '../generated/prisma/client';
import { successRes } from '../common/utils/success-res';
import { NotificationsService } from '../notifications/notifications.service';
import { FriendsService } from '../friends/friends.service';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { JoinRoomDto } from './dto/join-room.dto';
import { CreateAnswerDto } from './dto/create-answer.dto';

interface RoomQuestion {
  word_id: number;
  word: string;
  meaning: string;
  part_of_speech: string;
  pronunciation: string | null;
  audio: string | null;
  shown: string | null;
  hint: string | null;
  options: string[] | null;
  answer: string;
}

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const COUNTDOWN = 3000;
const REVEAL = 4000;
const LIVES = 3;
const MIN_WORDS = 4;

const userSelect = {
  id: true,
  username: true,
  first_name: true,
  last_name: true,
  profile_image: true,
};

const roomSelect = {
  id: true,
  code: true,
  owner_id: true,
  dictionary_id: true,
  game: true,
  mode: true,
  password: true,
  max_players: true,
  rounds: true,
  round_time: true,
  cefr_level: true,
  status: true,
  questions: true,
  current_round: true,
  round_started_at: true,
  round_ended_at: true,
  created_at: true,
  started_at: true,
  finished_at: true,
  dictionary: { select: { id: true, title: true } },
  players: {
    orderBy: { joined_at: 'asc' },
    select: {
      user_id: true,
      score: true,
      correct: true,
      lives: true,
      joined_at: true,
      seen_at: true,
      user: { select: userSelect },
    },
  },
} satisfies Prisma.GameRoomSelect;

type Room = Prisma.GameRoomGetPayload<{ select: typeof roomSelect }>;

const listSelect = {
  id: true,
  code: true,
  game: true,
  mode: true,
  status: true,
  password: true,
  max_players: true,
  rounds: true,
  round_time: true,
  created_at: true,
  dictionary: { select: { id: true, title: true } },
  owner: { select: userSelect },
  _count: { select: { players: true } },
} satisfies Prisma.GameRoomSelect;

const shuffle = <T>(items: T[]) => {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

const normalize = (value: string) =>
  value.trim().toLowerCase().replace(/\s+/g, ' ');

const makeCode = () =>
  Array.from(
    { length: 6 },
    () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)],
  ).join('');

const isDuplicate = (error: unknown) =>
  error instanceof Prisma.PrismaClientKnownRequestError &&
  error.code === 'P2002';

@Injectable()
export class RoomsService {
  constructor(
    private readonly db: PrismaService,
    private readonly notifications: NotificationsService,
    private readonly friends: FriendsService,
  ) {}

  private async checkDictionary(id: number, permissions: string[]) {
    const dictionary = await this.db.dictionary.findUnique({
      where: { id },
      select: { is_active: true },
    });
    if (
      !dictionary ||
      (!dictionary.is_active && !permissions.includes('dictionaries:update'))
    ) {
      throw new NotFoundException('lugat topilmadi');
    }
  }

  private async find(code: string) {
    const room = await this.db.gameRoom.findUnique({
      where: { code: code.toUpperCase() },
      select: roomSelect,
    });
    if (!room) {
      throw new NotFoundException('xona topilmadi');
    }
    return room;
  }

  private async findMember(code: string, userId: number) {
    const room = await this.find(code);
    if (!room.players.some((player) => player.user_id === userId)) {
      throw new ForbiddenException('siz bu xonada emassiz');
    }
    return room;
  }

  private async findOwned(code: string, userId: number) {
    const room = await this.findMember(code, userId);
    if (room.owner_id !== userId) {
      throw new ForbiddenException('faqat xona egasi qila oladi');
    }
    return room;
  }

  private async buildQuestions(room: Room) {
    const candidates = await this.db.word.findMany({
      where: {
        dictionary_id: room.dictionary_id,
        meanings: {
          some: room.cefr_level ? { cefr_level: room.cefr_level } : {},
        },
      },
      select: { id: true },
    });
    if (candidates.length < MIN_WORDS) {
      throw new BadRequestException(
        'sozlar yetarli emas, kamida 4 ta soz kerak',
      );
    }

    const ids = shuffle(candidates.map((item) => item.id)).slice(
      0,
      room.rounds + 30,
    );
    const rows = await this.db.word.findMany({
      where: { id: { in: ids } },
      select: {
        id: true,
        value: true,
        part_of_speech: { select: { title: true } },
        meanings: {
          orderBy: [{ position: 'asc' }, { id: 'asc' }],
          take: 1,
          select: { short_value: true, value: true },
        },
        pronunciations: {
          orderBy: [{ audio: { sort: 'asc', nulls: 'last' } }, { id: 'asc' }],
          take: 1,
          select: { value: true, audio: true },
        },
      },
    });
    const words = shuffle(
      rows.map((row) => ({
        id: row.id,
        value: row.value,
        part_of_speech: row.part_of_speech.title,
        meaning: row.meanings[0].short_value || row.meanings[0].value,
        pronunciation: row.pronunciations[0]?.value ?? null,
        audio: row.pronunciations[0]?.audio ?? null,
      })),
    );

    return words.slice(0, room.rounds).map((word): RoomQuestion => {
      const others = shuffle(
        words.filter(
          (item) =>
            item.id !== word.id &&
            normalize(item.meaning) !== normalize(word.meaning),
        ),
      );
      const base = {
        word_id: word.id,
        word: word.value,
        meaning: word.meaning,
        part_of_speech: word.part_of_speech,
        pronunciation: word.pronunciation,
        audio: word.audio,
      };
      if (room.game === 'race') {
        const options = shuffle([
          word.meaning,
          ...[...new Set(others.map((item) => item.meaning))].slice(0, 3),
        ]);
        return {
          ...base,
          shown: null,
          hint: null,
          options,
          answer: word.meaning,
        };
      }
      if (room.game === 'truth') {
        const isTrue = Math.random() < 0.5 || !others.length;
        return {
          ...base,
          shown: isTrue ? word.meaning : others[0].meaning,
          hint: null,
          options: ['true', 'false'],
          answer: isTrue ? 'true' : 'false',
        };
      }
      return {
        ...base,
        shown: null,
        hint: word.value[0] + ' · ' + word.value.length + ' ta harf',
        options: null,
        answer: word.value,
      };
    });
  }

  private async tick(roomId: number) {
    for (let step = 0; step < 50; step++) {
      const room = await this.db.gameRoom.findUnique({
        where: { id: roomId },
        select: {
          status: true,
          mode: true,
          questions: true,
          current_round: true,
          round_time: true,
          round_started_at: true,
          round_ended_at: true,
          players: { select: { user_id: true, lives: true } },
        },
      });
      if (!room || room.status !== 'playing' || !room.round_started_at) {
        return;
      }

      const now = Date.now();
      const questions = (room.questions ?? []) as unknown as RoomQuestion[];
      const isSurvival = room.mode === 'survival';
      const alive = room.players.filter(
        (player) => !isSurvival || player.lives > 0,
      );

      if (!room.round_ended_at) {
        const startedAt = room.round_started_at.getTime();
        if (now < startedAt) {
          return;
        }

        const answers = await this.db.gameRoomAnswer.findMany({
          where: { room_id: roomId, round: room.current_round },
          select: { user_id: true, is_correct: true },
        });
        const deadline = startedAt + room.round_time * 1000;
        const isAllAnswered = alive.every((player) =>
          answers.some((answer) => answer.user_id === player.user_id),
        );
        const isWon =
          room.mode === 'fastest' &&
          answers.some((answer) => answer.is_correct);
        if (now < deadline && !isAllAnswered && !isWon) {
          return;
        }

        const result = await this.db.gameRoom.updateMany({
          where: {
            id: roomId,
            status: 'playing',
            current_round: room.current_round,
            round_ended_at: null,
          },
          data: { round_ended_at: new Date(Math.min(now, deadline)) },
        });
        if (result.count && isSurvival) {
          const missing = alive
            .filter(
              (player) =>
                !answers.some((answer) => answer.user_id === player.user_id),
            )
            .map((player) => player.user_id);
          if (missing.length) {
            await this.db.gameRoomPlayer.updateMany({
              where: {
                room_id: roomId,
                user_id: { in: missing },
                lives: { gt: 0 },
              },
              data: { lives: { decrement: 1 } },
            });
          }
        }
        continue;
      }

      const nextAt = room.round_ended_at.getTime() + REVEAL;
      if (now < nextAt) {
        return;
      }

      const isLast =
        room.current_round + 1 >= questions.length ||
        (isSurvival &&
          (room.players.length > 1 ? alive.length <= 1 : alive.length === 0));
      const where = {
        id: roomId,
        status: 'playing' as const,
        current_round: room.current_round,
        round_ended_at: room.round_ended_at,
      };
      await this.db.gameRoom.updateMany({
        where,
        data: isLast
          ? { status: 'finished', finished_at: new Date(nextAt) }
          : {
              current_round: room.current_round + 1,
              round_started_at: new Date(nextAt),
              round_ended_at: null,
            },
      });
    }
  }

  private async view(room: Room, userId: number) {
    const now = Date.now();
    const questions = (room.questions ?? []) as unknown as RoomQuestion[];
    const question = questions[room.current_round];
    const startedAt = room.round_started_at?.getTime() ?? 0;
    const phase =
      room.status === 'waiting'
        ? 'lobby'
        : room.status === 'finished'
          ? 'finished'
          : room.round_ended_at
            ? 'reveal'
            : now < startedAt
              ? 'countdown'
              : 'question';
    const answers =
      room.status === 'playing'
        ? await this.db.gameRoomAnswer.findMany({
            where: { room_id: room.id, round: room.current_round },
            orderBy: { created_at: 'asc' },
            select: {
              user_id: true,
              answer: true,
              is_correct: true,
              points: true,
            },
          })
        : [];
    const mine = answers.find((answer) => answer.user_id === userId) ?? null;
    const isOpen = phase === 'reveal';
    const players = room.players
      .map((player) => ({
        ...player.user,
        score: player.score,
        correct: player.correct,
        lives: player.lives,
        is_owner: player.user_id === room.owner_id,
        is_me: player.user_id === userId,
        is_online: now - player.seen_at.getTime() < 20000,
        has_answered: answers.some(
          (answer) => answer.user_id === player.user_id,
        ),
      }))
      .sort((a, b) =>
        room.status === 'waiting'
          ? 0
          : b.score - a.score || b.correct - a.correct,
      );

    return {
      room: {
        id: room.id,
        code: room.code,
        game: room.game,
        mode: room.mode,
        status: room.status,
        owner_id: room.owner_id,
        is_owner: room.owner_id === userId,
        has_password: !!room.password,
        max_players: room.max_players,
        rounds: room.rounds,
        round_time: room.round_time,
        cefr_level: room.cefr_level,
        dictionary: room.dictionary,
        current_round: room.current_round,
        total_rounds: questions.length,
      },
      phase,
      server_time: new Date(now),
      round_started_at: room.round_started_at,
      round_ends_at: room.round_started_at
        ? new Date(startedAt + room.round_time * 1000)
        : null,
      reveal_ends_at: room.round_ended_at
        ? new Date(room.round_ended_at.getTime() + REVEAL)
        : null,
      players,
      question:
        question && (phase === 'question' || phase === 'reveal')
          ? {
              word: room.game === 'duel' && !isOpen ? null : question.word,
              meaning: room.game === 'duel' || isOpen ? question.meaning : null,
              part_of_speech: question.part_of_speech,
              pronunciation:
                room.game === 'duel' && !isOpen ? null : question.pronunciation,
              audio: room.game === 'duel' && !isOpen ? null : question.audio,
              shown: question.shown,
              hint: question.hint,
              options: question.options,
              answer: isOpen ? question.answer : null,
            }
          : null,
      my_answer: mine,
      answers: isOpen ? answers : [],
      history:
        room.status === 'finished'
          ? questions.slice(0, room.current_round + 1).map((item) => ({
              word: item.word,
              meaning: item.meaning,
              shown: item.shown,
              answer: item.answer,
            }))
          : [],
    };
  }

  async findAll(userId: number) {
    const [mine, open] = await Promise.all([
      this.db.gameRoom.findMany({
        where: {
          status: { in: ['waiting', 'playing'] },
          players: { some: { user_id: userId } },
        },
        orderBy: { created_at: 'desc' },
        take: 10,
        select: listSelect,
      }),
      this.db.gameRoom.findMany({
        where: {
          status: 'waiting',
          password: null,
          players: {
            none: { user_id: userId },
            some: { seen_at: { gt: new Date(Date.now() - 60000) } },
          },
        },
        orderBy: { created_at: 'desc' },
        take: 20,
        select: listSelect,
      }),
    ]);
    const toItem = (room: (typeof mine)[number]) => {
      const { password, _count, ...rest } = room;
      return {
        ...rest,
        has_password: !!password,
        player_count: _count.players,
      };
    };

    return successRes({
      mine: mine.map(toItem),
      open: open
        .map(toItem)
        .filter((room) => room.player_count < room.max_players),
    });
  }

  async create(dto: CreateRoomDto, permissions: string[], userId: number) {
    await this.checkDictionary(dto.dictionary_id, permissions);
    const password = dto.password ? await bcrypt.hash(dto.password, 10) : null;

    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        const room = await this.db.gameRoom.create({
          data: {
            ...dto,
            password,
            code: makeCode(),
            owner_id: userId,
            players: { create: { user_id: userId } },
          },
          select: { id: true, code: true },
        });
        return successRes(room, 'xona yaratildi');
      } catch (error) {
        if (!isDuplicate(error)) {
          throw error;
        }
      }
    }

    throw new ConflictException('qayta urinib kor');
  }

  async join(dto: JoinRoomDto, userId: number) {
    const room = await this.find(dto.code);
    if (room.players.some((player) => player.user_id === userId)) {
      return successRes({ id: room.id, code: room.code }, 'xonadasiz');
    }
    if (room.status !== 'waiting') {
      throw new ConflictException('oyin allaqachon boshlangan');
    }
    if (room.players.length >= room.max_players) {
      throw new ConflictException('xona toliq');
    }

    const invite = await this.db.notification.findFirst({
      where: { user_id: userId, room_id: room.id, type: 'room_invite' },
      select: { id: true },
    });
    if (room.password && !invite) {
      if (!dto.password) {
        throw new BadRequestException('parol kerak');
      }
      if (!(await bcrypt.compare(dto.password, room.password))) {
        throw new BadRequestException('parol notogri');
      }
    }

    try {
      await this.db.gameRoomPlayer.create({
        data: { room_id: room.id, user_id: userId },
      });
    } catch (error) {
      if (!isDuplicate(error)) {
        throw error;
      }
    }
    if (invite) {
      await this.db.notification.updateMany({
        where: { user_id: userId, room_id: room.id, type: 'room_invite' },
        data: { is_read: true },
      });
    }

    return successRes({ id: room.id, code: room.code }, 'xonaga kirdingiz');
  }

  async state(code: string, userId: number) {
    const found = await this.findMember(code, userId);
    await Promise.all([
      this.tick(found.id),
      this.db.gameRoomPlayer.updateMany({
        where: {
          room_id: found.id,
          user_id: userId,
          seen_at: { lt: new Date(Date.now() - 5000) },
        },
        data: { seen_at: new Date() },
      }),
    ]);
    const room = await this.find(code);

    return successRes(await this.view(room, userId));
  }

  async update(
    code: string,
    dto: UpdateRoomDto,
    permissions: string[],
    userId: number,
  ) {
    const room = await this.findOwned(code, userId);
    if (room.status !== 'waiting') {
      throw new ConflictException('oyin davomida sozlab bolmaydi');
    }
    if (dto.dictionary_id) {
      await this.checkDictionary(dto.dictionary_id, permissions);
    }
    if (dto.max_players && dto.max_players < room.players.length) {
      throw new BadRequestException('xonada bundan kop oyinchi bor');
    }

    const { password, ...rest } = dto;
    await this.db.gameRoom.update({
      where: { id: room.id },
      data: {
        ...rest,
        ...(password === undefined
          ? {}
          : { password: password ? await bcrypt.hash(password, 10) : null }),
      },
    });

    return successRes({ code: room.code }, 'sozlamalar saqlandi');
  }

  async start(code: string, userId: number) {
    const room = await this.findOwned(code, userId);
    if (room.status !== 'waiting') {
      throw new ConflictException('oyin allaqachon boshlangan');
    }
    if (room.players.length < 2) {
      throw new BadRequestException('kamida 2 ta oyinchi kerak');
    }

    const questions = await this.buildQuestions(room);
    const now = Date.now();
    await this.db.$transaction([
      this.db.gameRoomAnswer.deleteMany({ where: { room_id: room.id } }),
      this.db.gameRoomPlayer.updateMany({
        where: { room_id: room.id },
        data: { score: 0, correct: 0, lives: LIVES },
      }),
      this.db.gameRoom.updateMany({
        where: { id: room.id, status: 'waiting' },
        data: {
          status: 'playing',
          questions: questions as unknown as Prisma.InputJsonValue,
          current_round: 0,
          round_started_at: new Date(now + COUNTDOWN),
          round_ended_at: null,
          started_at: new Date(now),
          finished_at: null,
        },
      }),
    ]);

    return successRes({ code: room.code }, 'oyin boshlandi');
  }

  async restart(code: string, userId: number) {
    const room = await this.findOwned(code, userId);
    if (room.status !== 'finished') {
      throw new ConflictException('oyin hali tugamagan');
    }

    await this.db.gameRoom.update({
      where: { id: room.id },
      data: {
        status: 'waiting',
        questions: Prisma.DbNull,
        current_round: 0,
        round_started_at: null,
        round_ended_at: null,
      },
    });

    return successRes({ code: room.code }, 'xona qayta ochildi');
  }

  async answer(code: string, dto: CreateAnswerDto, userId: number) {
    const found = await this.findMember(code, userId);
    await this.tick(found.id);
    const room = await this.find(code);
    const player = room.players.find((item) => item.user_id === userId);
    const now = Date.now();
    const startedAt = room.round_started_at?.getTime() ?? 0;
    const deadline = startedAt + room.round_time * 1000;
    if (
      !player ||
      room.status !== 'playing' ||
      dto.round !== room.current_round ||
      room.round_ended_at ||
      now < startedAt ||
      now >= deadline
    ) {
      throw new ConflictException('raund tugagan');
    }
    if (room.mode === 'survival' && player.lives <= 0) {
      throw new ForbiddenException('siz oyindan chiqdingiz');
    }

    const questions = room.questions as unknown as RoomQuestion[];
    const question = questions[room.current_round];
    const isCorrect = normalize(dto.answer) === normalize(question.answer);
    const speed = Math.round(
      ((deadline - now) / (room.round_time * 1000)) * 100,
    );

    let answer: { id: number };
    try {
      answer = await this.db.gameRoomAnswer.create({
        data: {
          room_id: room.id,
          user_id: userId,
          round: room.current_round,
          answer: dto.answer.trim().slice(0, 128),
          is_correct: isCorrect,
          points: 0,
        },
        select: { id: true },
      });
    } catch (error) {
      if (isDuplicate(error)) {
        throw new ConflictException('javob berilgan');
      }
      throw error;
    }

    let points = isCorrect ? 100 + speed : 0;
    if (isCorrect && room.mode === 'fastest') {
      const won = await this.db.gameRoom.updateMany({
        where: {
          id: room.id,
          current_round: room.current_round,
          round_ended_at: null,
        },
        data: { round_ended_at: new Date(now) },
      });
      points = won.count ? 200 : 0;
    }

    await this.db.$transaction([
      this.db.gameRoomAnswer.update({
        where: { id: answer.id },
        data: { points },
      }),
      this.db.gameRoomPlayer.update({
        where: { room_id_user_id: { room_id: room.id, user_id: userId } },
        data: {
          score: { increment: points },
          correct: { increment: isCorrect ? 1 : 0 },
          ...(room.mode === 'survival' && !isCorrect
            ? { lives: { decrement: 1 } }
            : {}),
        },
      }),
    ]);
    await this.tick(room.id);

    return successRes(
      { is_correct: isCorrect, points },
      isCorrect ? 'togri' : 'notogri',
    );
  }

  async leave(code: string, userId: number) {
    const room = await this.findMember(code, userId);
    await this.db.gameRoomPlayer.delete({
      where: { room_id_user_id: { room_id: room.id, user_id: userId } },
    });
    const rest = room.players.filter((player) => player.user_id !== userId);
    if (!rest.length) {
      await this.db.gameRoom.delete({ where: { id: room.id } });
      return successRes({ code: room.code }, 'xona yopildi');
    }
    if (room.owner_id === userId) {
      await this.db.gameRoom.update({
        where: { id: room.id },
        data: { owner_id: rest[0].user_id },
      });
    }
    await this.tick(room.id);

    return successRes({ code: room.code }, 'xonadan chiqdingiz');
  }

  async kick(code: string, playerId: number, userId: number) {
    const room = await this.findOwned(code, userId);
    if (playerId === userId) {
      throw new BadRequestException('ozingizni chiqarib bolmaydi');
    }
    if (room.status === 'playing') {
      throw new ConflictException('oyin davomida chiqarib bolmaydi');
    }

    const result = await this.db.gameRoomPlayer.deleteMany({
      where: { room_id: room.id, user_id: playerId },
    });
    if (!result.count) {
      throw new NotFoundException('oyinchi topilmadi');
    }

    return successRes({ id: playerId }, 'oyinchi chiqarildi');
  }

  async invite(code: string, friendId: number, userId: number) {
    const room = await this.findMember(code, userId);
    if (room.status === 'playing') {
      throw new ConflictException('oyin allaqachon boshlangan');
    }
    if (!(await this.friends.isFriend(userId, friendId))) {
      throw new ForbiddenException('faqat dostlarni taklif qilish mumkin');
    }
    if (room.players.some((player) => player.user_id === friendId)) {
      throw new ConflictException('dostingiz allaqachon xonada');
    }

    await this.db.notification.deleteMany({
      where: { user_id: friendId, room_id: room.id, type: 'room_invite' },
    });
    await this.notifications.notify(friendId, 'room_invite', userId, room.id);

    return successRes({ id: friendId }, 'taklif yuborildi');
  }
}
