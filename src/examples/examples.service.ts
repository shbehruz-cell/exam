import { Injectable } from '@nestjs/common';
import { PrismaService } from '../config/database/prisma/prisma.service';
import { successRes } from '../common/utils/success-res';
import { CreateExampleDto } from './dto/create-example.dto';
import { UpdateExampleDto } from './dto/update-example.dto';
import { QueryExampleDto } from './dto/query-example.dto';

@Injectable()
export class ExamplesService {
  constructor(private readonly db: PrismaService) {}

  async create(dto: CreateExampleDto) {
    const record = await this.db.example.create({ data: dto });
    return successRes(record, 'misol yaratildi');
  }

  async findAll(query: QueryExampleDto) {
    const records = await this.db.example.findMany({
      where: { meaning_id: query.meaning_id },
      orderBy: { id: 'asc' },
    });
    return successRes(records);
  }

  async findOne(id: number) {
    const record = await this.db.example.findUniqueOrThrow({ where: { id } });
    return successRes(record);
  }

  async update(id: number, dto: UpdateExampleDto) {
    const record = await this.db.example.update({ where: { id }, data: dto });
    return successRes(record, 'misol yangilandi');
  }

  async remove(id: number) {
    await this.db.example.delete({ where: { id } });
    return successRes(null, 'misol ochirildi');
  }
}
