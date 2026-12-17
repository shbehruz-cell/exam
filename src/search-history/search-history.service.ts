import { Injectable } from '@nestjs/common';
import { PrismaService } from '../config/database/prisma/prisma.service';
import { Prisma } from '../generated/prisma/client';
import { successRes } from '../common/utils/success-res';
import { CreateSearchHistoryDto } from './dto/create-search-history.dto';
import { QuerySearchHistoryDto } from './dto/query-search-history.dto';

@Injectable()
export class SearchHistoryService {
  constructor(private readonly db: PrismaService) {}

  async create(userId: number, dto: CreateSearchHistoryDto) {
    const query = dto.query.trim();
    if (!query) {
      return successRes(null);
    }
    await this.db.dictionary.findUniqueOrThrow({
      where: { id: dto.dictionary_id },
    });
    const last = await this.db.searchHistory.findFirst({
      where: { user_id: userId, dictionary_id: dto.dictionary_id },
      orderBy: { id: 'desc' },
    });
    if (last && last.query === query) {
      return successRes(last);
    }
    const item = await this.db.searchHistory.create({
      data: { user_id: userId, dictionary_id: dto.dictionary_id, query },
    });
    return successRes(item);
  }

  async findAll(userId: number, query: QuerySearchHistoryDto) {
    const limit = query.limit ?? 5;
    const rows = await this.db.searchHistory.findMany({
      where: { user_id: userId, dictionary_id: query.dictionary_id },
      select: { query: true, created_at: true },
      orderBy: { id: 'desc' },
      take: 50,
    });
    const seen = new Set<string>();
    const items: { query: string; created_at: Date }[] = [];
    for (const row of rows) {
      const key = row.query.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      items.push(row);
      if (items.length >= limit) break;
    }
    return successRes(items);
  }

  async popular(query: QuerySearchHistoryDto) {
    const limit = query.limit ?? 5;
    const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const dictionary = query.dictionary_id
      ? Prisma.sql`AND dictionary_id = ${query.dictionary_id}`
      : Prisma.empty;
    const rows = await this.db.$queryRaw<{ query: string; count: bigint }[]>`
      SELECT lower(trim(query)) AS query, count(*) AS count
      FROM search_history
      WHERE created_at >= ${since} ${dictionary}
      GROUP BY lower(trim(query))
      HAVING lower(trim(query)) <> ''
      ORDER BY count(*) DESC, lower(trim(query)) ASC
      LIMIT ${limit}
    `;
    return successRes(
      rows.map((row) => ({ query: row.query, count: Number(row.count) })),
    );
  }

  async clear(userId: number, query: QuerySearchHistoryDto) {
    await this.db.searchHistory.deleteMany({
      where: { user_id: userId, dictionary_id: query.dictionary_id },
    });
    return successRes(null, 'qidiruv tarixi tozalandi');
  }
}
