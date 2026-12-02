import { Injectable } from '@nestjs/common';
import { PrismaService } from '../config/database/prisma/prisma.service';
import { successRes } from '../common/utils/success-res';
import { CreatePropertyDto } from './dto/create-property.dto';
import { UpdatePropertyDto } from './dto/update-property.dto';
import { QueryPropertyDto } from './dto/query-property.dto';

@Injectable()
export class PropertiesService {
  constructor(private readonly db: PrismaService) {}

  async create(dto: CreatePropertyDto) {
    const record = await this.db.property.create({ data: dto });
    return successRes(record, 'xususiyat yaratildi');
  }

  async findAll(query: QueryPropertyDto) {
    const records = await this.db.property.findMany({
      where: { categoryId: query.categoryId },
      orderBy: [{ position: 'asc' }, { id: 'asc' }],
    });
    return successRes(records);
  }

  async findOne(id: number) {
    const record = await this.db.property.findUniqueOrThrow({ where: { id } });
    return successRes(record);
  }

  async update(id: number, dto: UpdatePropertyDto) {
    const record = await this.db.property.update({ where: { id }, data: dto });
    return successRes(record, 'xususiyat yangilandi');
  }

  async remove(id: number) {
    await this.db.property.delete({ where: { id } });
    return successRes(null, 'xususiyat ochirildi');
  }
}
