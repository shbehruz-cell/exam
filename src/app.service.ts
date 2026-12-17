import { Injectable } from '@nestjs/common';
import { PrismaService } from './config/database/prisma/prisma.service';
import { successRes } from './common/utils/success-res';

@Injectable()
export class AppService {
  constructor(private readonly db: PrismaService) {}

  getHello(): string {
    return 'ishlayapti';
  }

  async getStats() {
    const active = { dictionary: { is_active: true } };
    const [word_count, dictionary_count, levels] = await Promise.all([
      this.db.word.count({ where: active }),
      this.db.dictionary.count({ where: { is_active: true } }),
      this.db.meaning.groupBy({
        by: ['cefr_level'],
        where: { cefr_level: { not: null }, word: active },
        orderBy: { cefr_level: 'asc' },
      }),
    ]);
    const cefr_levels = levels.map((level) => level.cefr_level);

    return successRes({
      word_count,
      dictionary_count,
      cefr_from: cefr_levels[0] ?? null,
      cefr_to: cefr_levels[cefr_levels.length - 1] ?? null,
    });
  }
}
