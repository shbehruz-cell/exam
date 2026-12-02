import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../config/database/prisma/prisma.service';
import { successRes } from '../common/utils/success-res';
import { CreatePropertyCategoryDto } from './dto/create-property-category.dto';
import { UpdatePropertyCategoryDto } from './dto/update-property-category.dto';
import { QueryPropertyCategoryDto } from './dto/query-property-category.dto';

@Injectable()
export class PropertyCategoriesService {
  constructor(private readonly db: PrismaService) {}

  async create(dto: CreatePropertyCategoryDto) {
    const record = await this.db.propertyCategory.create({ data: dto });
    return successRes(record, 'kategoriya yaratildi');
  }

  async findAll(query: QueryPropertyCategoryDto) {
    const records = await this.db.propertyCategory.findMany({
      where: { language_id: query.language_id },
      orderBy: [{ position: 'asc' }, { id: 'asc' }],
    });
    return successRes(records);
  }

  async findOne(id: number) {
    const record = await this.db.propertyCategory.findUniqueOrThrow({
      where: { id },
    });
    return successRes(record);
  }

  async update(id: number, dto: UpdatePropertyCategoryDto) {
    const record = await this.db.$transaction(
      async (tx) => {
        if (dto.language_id !== undefined) {
          const incompatible = await tx.posPropertyCategory.findFirst({
            where: {
              property_category_id: id,
              part_of_speech: { language_id: { not: dto.language_id } },
            },
          });
          if (incompatible) {
            throw new BadRequestException('tili bir xil bolishi kerak');
          }
        }
        return tx.propertyCategory.update({ where: { id }, data: dto });
      },
      { isolationLevel: 'Serializable' },
    );
    return successRes(record, 'kategoriya yangilandi');
  }

  async remove(id: number) {
    await this.db.propertyCategory.delete({ where: { id } });
    return successRes(null, 'kategoriya ochirildi');
  }
}
