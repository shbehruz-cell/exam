import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../config/database/prisma/prisma.service';
import { Prisma } from '../generated/prisma/client';
import { successRes } from '../common/utils/success-res';
import { QueryExploreWordsDto } from './dto/query-explore-words.dto';
import {
  QueryExploreDto,
  QueryExploreSimilarDto,
} from './dto/query-explore.dto';

const itemSelect = {
  id: true,
  value: true,
  part_of_speech: { select: { id: true, title: true, short_title: true } },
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

type ItemRow = Prisma.WordGetPayload<{ select: typeof itemSelect }>;

interface Candidate {
  id: number;
  part_of_speech_id: number;
  normalized_value: string;
}

const levenshtein = (a: string, b: string) => {
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    for (let j = 1; j <= b.length; j++) {
      current[j] = Math.min(
        previous[j] + 1,
        current[j - 1] + 1,
        previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
    previous = current;
  }
  return previous[b.length];
};

const prefixLength = (a: string, b: string) => {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return i;
};

@Injectable()
export class ExploreService {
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

  private toItem(row: ItemRow) {
    const meaning = row.meanings[0];
    const pronunciation = row.pronunciations[0];
    return {
      id: row.id,
      value: row.value,
      part_of_speech: row.part_of_speech,
      short_value: meaning?.short_value ?? null,
      cefr_level: meaning?.cefr_level ?? null,
      has_audio: !!pronunciation?.audio,
      audio: pronunciation?.audio ?? null,
      pronunciation: pronunciation?.value ?? null,
    };
  }

  private async loadItems(ids: number[]) {
    const rows = await this.db.word.findMany({
      where: { id: { in: ids } },
      select: itemSelect,
    });
    const byId = new Map(rows.map((row) => [row.id, row]));
    return ids.flatMap((id) => {
      const row = byId.get(id);
      return row ? [row] : [];
    });
  }

  private async firstCefr(ids: number[]) {
    const rows = await this.db.$queryRaw<
      { word_id: number; cefr_level: string | null }[]
    >(Prisma.sql`
      SELECT DISTINCT ON (word_id) word_id, cefr_level::text AS cefr_level
      FROM meanings
      WHERE word_id = ANY(${ids}::int[])
      ORDER BY word_id, position ASC, id ASC
    `);
    return new Map(rows.map((row) => [row.word_id, row.cefr_level]));
  }

  private async firstAudio(ids: number[]) {
    const rows = await this.db.$queryRaw<
      { word_id: number; audio: string | null }[]
    >(Prisma.sql`
      SELECT DISTINCT ON (word_id) word_id, audio
      FROM pronunciations
      WHERE word_id = ANY(${ids}::int[])
      ORDER BY word_id, (audio IS NULL), id ASC
    `);
    return new Map(rows.map((row) => [row.word_id, !!row.audio]));
  }

  async findWords(
    query: QueryExploreWordsDto,
    permissions: string[],
    userId: number,
  ) {
    await this.checkDictionary(query.dictionary_id, permissions);
    const search = query.search?.trim().toLowerCase();
    const candidates: Candidate[] = await this.db.word.findMany({
      where: {
        dictionary_id: query.dictionary_id,
        ...(search
          ? { normalized_value: { contains: search, mode: 'insensitive' } }
          : {}),
      },
      select: { id: true, part_of_speech_id: true, normalized_value: true },
    });
    const ids = candidates.map((candidate) => candidate.id);
    const [cefrMap, audioMap] = ids.length
      ? await Promise.all([this.firstCefr(ids), this.firstAudio(ids)])
      : [new Map<number, string | null>(), new Map<number, boolean>()];
    const progress =
      query.status && ids.length
        ? await this.db.userWordProgress.findMany({
            where: { user_id: userId, word_id: { in: ids } },
            select: { word_id: true, status: true },
          })
        : [];
    const statusMap = new Map<number, string>(
      progress.map((row) => [row.word_id, row.status]),
    );
    const posIds = query.part_of_speech_ids;
    const cefrLevels = query.cefr;
    const matchPos = (candidate: Candidate) =>
      !posIds?.length || posIds.includes(candidate.part_of_speech_id);
    const matchCefr = (candidate: Candidate) => {
      if (!cefrLevels?.length) return true;
      const level = cefrMap.get(candidate.id);
      return !!level && cefrLevels.includes(level);
    };
    const matchAudio = (candidate: Candidate) =>
      query.has_audio === undefined ||
      (audioMap.get(candidate.id) ?? false) === query.has_audio;
    const matchStatus = (candidate: Candidate) =>
      !query.status ||
      (statusMap.get(candidate.id) ?? 'new') === query.status;
    const posCounts = new Map<number, number>();
    const cefrCounts = new Map<string, number>();
    const matched: Candidate[] = [];
    for (const candidate of candidates) {
      if (!matchAudio(candidate) || !matchStatus(candidate)) continue;
      const okPos = matchPos(candidate);
      const okCefr = matchCefr(candidate);
      if (okCefr) {
        posCounts.set(
          candidate.part_of_speech_id,
          (posCounts.get(candidate.part_of_speech_id) ?? 0) + 1,
        );
      }
      if (okPos) {
        const level = cefrMap.get(candidate.id);
        if (level) cefrCounts.set(level, (cefrCounts.get(level) ?? 0) + 1);
      }
      if (okPos && okCefr) matched.push(candidate);
    }
    const direction = query.sort === 'desc' ? -1 : 1;
    const rank = (candidate: Candidate) =>
      search && !candidate.normalized_value.startsWith(search) ? 1 : 0;
    matched.sort(
      (a, b) =>
        rank(a) - rank(b) ||
        direction * a.normalized_value.localeCompare(b.normalized_value) ||
        a.id - b.id,
    );
    const offset = query.offset ?? 0;
    const limit = query.limit ?? 8;
    const pageIds = matched
      .slice(offset, offset + limit)
      .map((candidate) => candidate.id);
    const rows = pageIds.length ? await this.loadItems(pageIds) : [];
    return successRes({
      total: matched.length,
      items: rows.map((row) => this.toItem(row)),
      pos_counts: [...posCounts].map(([part_of_speech_id, count]) => ({
        part_of_speech_id,
        count,
      })),
      cefr_counts: [...cefrCounts]
        .map(([cefr_level, count]) => ({ cefr_level, count }))
        .sort((a, b) => a.cefr_level.localeCompare(b.cefr_level)),
    });
  }

  async wordOfDay(query: QueryExploreDto, permissions: string[]) {
    await this.checkDictionary(query.dictionary_id, permissions);
    let ids = await this.db.word.findMany({
      where: {
        dictionary_id: query.dictionary_id,
        meanings: { some: {} },
      },
      orderBy: { id: 'asc' },
      select: { id: true },
    });
    if (!ids.length) {
      ids = await this.db.word.findMany({
        where: { dictionary_id: query.dictionary_id },
        orderBy: { id: 'asc' },
        select: { id: true },
      });
    }
    if (!ids.length) return successRes(null);
    const now = new Date();
    const day = Math.floor(
      Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000,
    );
    const id = ids[day % ids.length].id;
    const [row] = await this.loadItems([id]);
    const meaning = row.meanings[0];
    return successRes({
      ...this.toItem(row),
      value_meaning: meaning?.value ?? null,
      example: meaning?.examples[0]?.value ?? null,
    });
  }

  async random(query: QueryExploreDto, permissions: string[]) {
    await this.checkDictionary(query.dictionary_id, permissions);
    const where = { dictionary_id: query.dictionary_id };
    const total = await this.db.word.count({ where });
    if (!total) return successRes(null);
    const word = await this.db.word.findFirst({
      where,
      orderBy: { id: 'asc' },
      skip: Math.floor(Math.random() * total),
      select: { id: true },
    });
    return successRes(word ? { id: word.id } : null);
  }

  async similar(query: QueryExploreSimilarDto, permissions: string[]) {
    await this.checkDictionary(query.dictionary_id, permissions);
    const q = query.q.trim().toLowerCase();
    if (!q) return successRes([]);
    const candidates = await this.db.word.findMany({
      where: {
        dictionary_id: query.dictionary_id,
        normalized_value: {
          startsWith: q.slice(0, 2),
          mode: 'insensitive',
        },
      },
      take: 500,
      select: { id: true, normalized_value: true },
    });
    const ranked = candidates
      .map((candidate) => {
        const value = candidate.normalized_value.toLowerCase();
        return {
          id: candidate.id,
          value,
          distance: levenshtein(q, value),
          shared: prefixLength(q, value),
        };
      })
      .filter(
        (candidate) =>
          candidate.value !== q &&
          (candidate.shared >= 2 || candidate.distance <= 2),
      )
      .sort(
        (a, b) =>
          a.distance - b.distance ||
          b.shared - a.shared ||
          a.value.localeCompare(b.value),
      )
      .slice(0, query.limit ?? 5);
    const rows = ranked.length
      ? await this.loadItems(ranked.map((candidate) => candidate.id))
      : [];
    return successRes(rows.map((row) => this.toItem(row)));
  }
}
