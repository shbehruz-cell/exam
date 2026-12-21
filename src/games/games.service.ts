import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../config/database/prisma/prisma.service';
import { Prisma } from '../generated/prisma/client';
import { successRes } from '../common/utils/success-res';
import { QueryGameWordsDto } from './dto/query-game-words.dto';
import { QueryGameStatsDto } from './dto/query-game-stats.dto';
import { CreateGameResultDto, GAME_TYPES } from './dto/create-game-result.dto';

const wordSelect = {
  id: true,
  value: true,
  part_of_speech: { select: { id: true, title: true } },
  meanings: {
    orderBy: [{ position: 'asc' }, { id: 'asc' }],
    take: 1,
    select: {
      short_value: true,
      value: true,
      cefr_level: true,
      examples: {
        orderBy: { id: 'asc' },
        take: 1,
        select: { value: true },
      },
    },
  },
  pronunciations: {
    orderBy: [{ audio: { sort: 'asc', nulls: 'last' } }, { id: 'asc' }],
    take: 1,
    select: { value: true, audio: true },
  },
} satisfies Prisma.WordSelect;

const shuffle = <T>(items: T[]) => {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

const scoreOf = (dto: CreateGameResultDto) => {
  const bonus = Math.max(0, dto.total * 10 - dto.duration);
  return dto.correct * 100 + Math.round((bonus * dto.correct) / dto.total);
};

@Injectable()
export class GamesService {
  constructor(private readonly db: PrismaService) {}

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

  async words(query: QueryGameWordsDto, permissions: string[], userId: number) {
    await this.checkDictionary(query.dictionary_id, permissions);
    if (query.list_id) {
      const list = await this.db.wordList.findFirst({
        where: { id: query.list_id, user_id: userId },
        select: { id: true },
      });
      if (!list) {
        throw new NotFoundException('royxat topilmadi');
      }
    }

    const candidates = await this.db.word.findMany({
      where: {
        dictionary_id: query.dictionary_id,
        meanings: { some: {} },
        ...(query.list_id
          ? { word_list_items: { some: { list_id: query.list_id } } }
          : {}),
      },
      select: { id: true },
    });
    const ids = shuffle(candidates.map((item) => item.id)).slice(
      0,
      query.count ?? 10,
    );
    const rows = await this.db.word.findMany({
      where: { id: { in: ids } },
      select: wordSelect,
    });
    const byId = new Map(rows.map((row) => [row.id, row]));
    const items = ids.flatMap((id) => {
      const row = byId.get(id);
      if (!row) return [];
      const meaning = row.meanings[0];
      const pronunciation = row.pronunciations[0];
      return [
        {
          id: row.id,
          value: row.value,
          part_of_speech: row.part_of_speech,
          meaning: meaning.short_value || meaning.value,
          cefr_level: meaning.cefr_level,
          example: meaning.examples[0]?.value ?? null,
          pronunciation: pronunciation?.value ?? null,
          audio: pronunciation?.audio ?? null,
        },
      ];
    });

    return successRes({ total: candidates.length, items });
  }

  async stats(query: QueryGameStatsDto, userId: number) {
    const where = { user_id: userId, dictionary_id: query.dictionary_id };
    const [groups, recent] = await Promise.all([
      this.db.gameResult.groupBy({
        by: ['game'],
        where,
        _max: { score: true },
        _count: { _all: true },
      }),
      this.db.gameResult.findMany({
        where,
        orderBy: { created_at: 'desc' },
        take: 5,
        select: {
          id: true,
          game: true,
          score: true,
          correct: true,
          total: true,
          duration: true,
          created_at: true,
        },
      }),
    ]);
    const games = GAME_TYPES.map((game) => {
      const group = groups.find((item) => item.game === game);
      return {
        game,
        best: group?._max.score ?? 0,
        plays: group?._count._all ?? 0,
      };
    });

    return successRes({ games, recent });
  }

  async create(
    dto: CreateGameResultDto,
    permissions: string[],
    userId: number,
  ) {
    if (dto.correct > dto.total) {
      throw new BadRequestException('togri javoblar sonidan kop');
    }
    await this.checkDictionary(dto.dictionary_id, permissions);

    const previous = await this.db.gameResult.aggregate({
      where: {
        user_id: userId,
        dictionary_id: dto.dictionary_id,
        game: dto.game,
      },
      _max: { score: true },
    });
    const score = scoreOf(dto);
    const result = await this.db.gameResult.create({
      data: { ...dto, score, user_id: userId },
      select: {
        id: true,
        game: true,
        score: true,
        correct: true,
        total: true,
        duration: true,
        created_at: true,
      },
    });
    const best = Math.max(previous._max.score ?? 0, score);

    return successRes(
      { ...result, best, is_record: score > (previous._max.score ?? 0) },
      'natija saqlandi',
    );
  }
}
