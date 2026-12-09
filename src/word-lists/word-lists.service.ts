import { Injectable } from '@nestjs/common';
import { PrismaService } from '../config/database/prisma/prisma.service';
import { successRes } from '../common/utils/success-res';
import { CreateWordListDto } from './dto/create-word-list.dto';
import { UpdateWordListDto } from './dto/update-word-list.dto';
import { QueryWordListDto } from './dto/query-word-list.dto';

@Injectable()
export class WordListsService {
  constructor(private readonly db: PrismaService) {}

  private async checkCategory(userId: number, categoryId?: number | null) {
    if (categoryId) {
      await this.db.wordListCategory.findFirstOrThrow({
        where: { id: categoryId, user_id: userId },
      });
    }
  }

  async create(userId: number, dto: CreateWordListDto) {
    await this.checkCategory(userId, dto.category_id);
    const list = await this.db.wordList.create({
      data: { ...dto, user_id: userId },
    });
    return successRes(list, 'royxat yaratildi');
  }

  async findAll(userId: number, query: QueryWordListDto) {
    const lists = await this.db.wordList.findMany({
      where: {
        user_id: userId,
        category_id: query.category_id,
        items: query.word_id ? { some: { word_id: query.word_id } } : undefined,
      },
      include: { _count: { select: { items: true } } },
      orderBy: { id: 'desc' },
    });
    return successRes(lists);
  }

  async findOne(userId: number, id: number) {
    const list = await this.db.wordList.findFirstOrThrow({
      where: { id, user_id: userId },
      include: {
        category: true,
        _count: { select: { items: true } },
      },
    });
    return successRes(list);
  }

  async update(userId: number, id: number, dto: UpdateWordListDto) {
    await this.db.wordList.findFirstOrThrow({ where: { id, user_id: userId } });
    await this.checkCategory(userId, dto.category_id);
    const list = await this.db.wordList.update({ where: { id }, data: dto });
    return successRes(list, 'royxat yangilandi');
  }

  async remove(userId: number, id: number) {
    await this.db.wordList.findFirstOrThrow({ where: { id, user_id: userId } });
    await this.db.wordList.delete({ where: { id } });
    return successRes(null, 'royxat ochirildi');
  }
}
