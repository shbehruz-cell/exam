import { Injectable } from '@nestjs/common';
import { PrismaService } from '../config/database/prisma/prisma.service';
import { successRes } from '../common/utils/success-res';
import { CreateMeaningDto } from './dto/create-meaning.dto';
import { UpdateMeaningDto } from './dto/update-meaning.dto';
import { QueryMeaningDto } from './dto/query-meaning.dto';

@Injectable()
export class MeaningsService {
  constructor(private readonly db: PrismaService) {}

  async create(dto: CreateMeaningDto) {
    const record = await this.db.meaning.create({ data: dto });
    return successRes(record, 'mano yaratildi');
  }

  async findAll(query: QueryMeaningDto) {
    const records = await this.db.meaning.findMany({
      where: { word_id: query.word_id },
      orderBy: [{ position: 'asc' }, { id: 'asc' }],
    });
    return successRes(records);
  }

  async findOne(id: number) {
    const record = await this.db.meaning.findUniqueOrThrow({ where: { id } });
    return successRes(record);
  }

  async update(id: number, dto: UpdateMeaningDto) {
    const record = await this.db.meaning.update({ where: { id }, data: dto });
    return successRes(record, 'mano yangilandi');
  }

  async remove(id: number) {
    await this.db.meaning.delete({ where: { id } });
    return successRes(null, 'mano ochirildi');
  }
}
