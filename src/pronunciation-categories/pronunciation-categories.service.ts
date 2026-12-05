import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../config/database/prisma/prisma.service';
import { successRes } from '../common/utils/success-res';
import { CreatePronunciationCategoryDto } from './dto/create-pronunciation-category.dto';
import { UpdatePronunciationCategoryDto } from './dto/update-pronunciation-category.dto';
import { QueryPronunciationCategoryDto } from './dto/query-pronunciation-category.dto';

@Injectable()
export class PronunciationCategoriesService {
  constructor(private readonly db: PrismaService) {}

  async create(dto: CreatePronunciationCategoryDto) {
    const category = await this.db.pronunciationCategory.create({ data: dto });
    return successRes(category, 'kategoriya yaratildi');
  }

  async findAll(query: QueryPronunciationCategoryDto) {
    const categories = await this.db.pronunciationCategory.findMany({
      where: { language_id: query.language_id },
      orderBy: [{ position: 'asc' }, { id: 'asc' }],
    });
    return successRes(categories);
  }

  async findOne(id: number) {
    const category = await this.db.pronunciationCategory.findUniqueOrThrow({
      where: { id },
    });
    return successRes(category);
  }

  async update(id: number, dto: UpdatePronunciationCategoryDto) {
    const category = await this.db.$transaction(
      async (tx) => {
        if (dto.language_id !== undefined) {
          const incompatible = await tx.pronunciation.findFirst({
            where: {
              category_id: id,
              word: {
                dictionary: { source_language_id: { not: dto.language_id } },
              },
            },
          });
          if (incompatible)
            throw new BadRequestException('tili bir xil bolishi kerak');
        }
        return tx.pronunciationCategory.update({ where: { id }, data: dto });
      },
      { isolationLevel: 'Serializable' },
    );
    return successRes(category, 'kategoriya yangilandi');
  }

  async remove(id: number) {
    await this.db.pronunciationCategory.delete({ where: { id } });
    return successRes(null, 'kategoriya ochirildi');
  }
}
