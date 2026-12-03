import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../config/database/prisma/prisma.service';
import { successRes } from '../common/utils/success-res';
import { CreatePartsOfSpeechDto } from './dto/create-parts-of-speech.dto';
import { UpdatePartsOfSpeechDto } from './dto/update-parts-of-speech.dto';
import { QueryPartsOfSpeechDto } from './dto/query-parts-of-speech.dto';
import { AssignPropertyCategoryDto } from './dto/assign-property-category.dto';

@Injectable()
export class PartsOfSpeechService {
  constructor(private readonly db: PrismaService) {}

  async create(dto: CreatePartsOfSpeechDto) {
    const record = await this.db.partOfSpeech.create({ data: dto });
    return successRes(record, 'soz turkumi yaratildi');
  }

  async findAll(query: QueryPartsOfSpeechDto) {
    const records = await this.db.partOfSpeech.findMany({
      where: { language_id: query.language_id },
      orderBy: [{ position: 'asc' }, { id: 'asc' }],
    });
    return successRes(records);
  }

  async findOne(id: number) {
    const record = await this.db.partOfSpeech.findUniqueOrThrow({
      where: { id },
    });
    return successRes(record);
  }

  async update(id: number, dto: UpdatePartsOfSpeechDto) {
    const record = await this.db.$transaction(
      async (tx) => {
        if (dto.language_id !== undefined) {
          const incompatible = await tx.posPropertyCategory.findFirst({
            where: {
              part_of_speech_id: id,
              property_category: { language_id: { not: dto.language_id } },
            },
          });
          if (incompatible) {
            throw new BadRequestException('tili bir xil bolishi kerak');
          }
          const incompatibleWord = await tx.word.findFirst({
            where: {
              part_of_speech_id: id,
              dictionary: { source_language_id: { not: dto.language_id } },
            },
          });
          if (incompatibleWord) {
            throw new BadRequestException('tili bir xil bolishi kerak');
          }
        }
        return tx.partOfSpeech.update({ where: { id }, data: dto });
      },
      { isolationLevel: 'Serializable' },
    );
    return successRes(record, 'soz turkumi yangilandi');
  }

  async remove(id: number) {
    await this.db.partOfSpeech.delete({ where: { id } });
    return successRes(null, 'soz turkumi ochirildi');
  }

  async assignPropertyCategory(id: number, dto: AssignPropertyCategoryDto) {
    const link = await this.db.$transaction(
      async (tx) => {
        const part = await tx.partOfSpeech.findUniqueOrThrow({ where: { id } });
        const category = await tx.propertyCategory.findUniqueOrThrow({
          where: { id: dto.property_category_id },
        });
        if (part.language_id !== category.language_id) {
          throw new BadRequestException('tili bir xil bolishi kerak');
        }
        return tx.posPropertyCategory.create({
          data: {
            part_of_speech_id: id,
            property_category_id: dto.property_category_id,
          },
        });
      },
      { isolationLevel: 'Serializable' },
    );
    return successRes(link, 'kategoriya biriktirildi');
  }

  async getPropertyCategories(id: number) {
    await this.db.partOfSpeech.findUniqueOrThrow({ where: { id } });
    const links = await this.db.posPropertyCategory.findMany({
      where: { part_of_speech_id: id },
      include: { property_category: true },
      orderBy: [
        { property_category: { position: 'asc' } },
        { property_category_id: 'asc' },
      ],
    });
    return successRes(links);
  }

  async removePropertyCategory(id: number, propertyCategoryId: number) {
    await this.db.posPropertyCategory.delete({
      where: {
        part_of_speech_id_property_category_id: {
          part_of_speech_id: id,
          property_category_id: propertyCategoryId,
        },
      },
    });
    return successRes(null, 'kategoriya olib tashlandi');
  }
}
