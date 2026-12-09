import { Injectable } from '@nestjs/common';
import { PrismaService } from '../config/database/prisma/prisma.service';
import { successRes } from '../common/utils/success-res';
import { CreateWordListCategoryDto } from './dto/create-word-list-category.dto';
import { UpdateWordListCategoryDto } from './dto/update-word-list-category.dto';

@Injectable()
export class WordListCategoriesService {
  constructor(private readonly db: PrismaService) {}

  async create(userId: number, dto: CreateWordListCategoryDto) {
    const category = await this.db.wordListCategory.create({
      data: { ...dto, user_id: userId },
    });
    return successRes(category, 'kategoriya yaratildi');
  }

  async findAll(userId: number) {
    const categories = await this.db.wordListCategory.findMany({
      where: { user_id: userId },
      orderBy: [{ position: 'asc' }, { id: 'asc' }],
    });
    return successRes(categories);
  }

  async findOne(userId: number, id: number) {
    const category = await this.db.wordListCategory.findFirstOrThrow({
      where: { id, user_id: userId },
    });
    return successRes(category);
  }

  async update(userId: number, id: number, dto: UpdateWordListCategoryDto) {
    await this.db.wordListCategory.findFirstOrThrow({
      where: { id, user_id: userId },
    });
    const category = await this.db.wordListCategory.update({
      where: { id },
      data: dto,
    });
    return successRes(category, 'kategoriya yangilandi');
  }

  async remove(userId: number, id: number) {
    await this.db.wordListCategory.findFirstOrThrow({
      where: { id, user_id: userId },
    });
    await this.db.wordListCategory.delete({ where: { id } });
    return successRes(null, 'kategoriya ochirildi');
  }
}
