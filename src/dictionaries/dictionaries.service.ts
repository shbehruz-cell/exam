import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../config/database/prisma/prisma.service';
import { successRes } from '../common/utils/success-res';
import { CreateDictionaryDto } from './dto/create-dictionary.dto';
import { UpdateDictionaryDto } from './dto/update-dictionary.dto';
import { QueryDictionaryDto } from './dto/query-dictionary.dto';

@Injectable()
export class DictionariesService {
  constructor(private readonly db: PrismaService) {}

  async create(dto: CreateDictionaryDto) {
    const record = await this.db.dictionary.create({ data: dto });
    return successRes(record, 'lugat yaratildi');
  }

  async findAll(query: QueryDictionaryDto, permissions: string[]) {
    const canSeeInactive = permissions.includes('dictionaries:update');
    const records = await this.db.dictionary.findMany({
      where: {
        source_language_id: query.source_language_id,
        target_language_id: query.target_language_id,
        is_active: canSeeInactive ? query.is_active : true,
      },
      orderBy: { id: 'asc' },
    });
    return successRes(records);
  }

  async findOne(id: number) {
    const record = await this.db.dictionary.findUniqueOrThrow({
      where: { id },
    });
    return successRes(record);
  }

  async update(id: number, dto: UpdateDictionaryDto) {
    const record = await this.db.$transaction(
      async (tx) => {
        if (dto.source_language_id !== undefined) {
          const incompatible = await tx.word.findFirst({
            where: {
              dictionary_id: id,
              part_of_speech: { language_id: { not: dto.source_language_id } },
            },
          });
          if (incompatible) {
            throw new BadRequestException('tili bir xil bolishi kerak');
          }
          const incompatiblePronunciation = await tx.pronunciation.findFirst({
            where: {
              word: { dictionary_id: id },
              category: { language_id: { not: dto.source_language_id } },
            },
          });
          if (incompatiblePronunciation) {
            throw new BadRequestException('tili bir xil bolishi kerak');
          }
        }
        return tx.dictionary.update({ where: { id }, data: dto });
      },
      { isolationLevel: 'Serializable' },
    );
    return successRes(record, 'lugat yangilandi');
  }

  async remove(id: number) {
    await this.db.dictionary.delete({ where: { id } });
    return successRes(null, 'lugat ochirildi');
  }
}
