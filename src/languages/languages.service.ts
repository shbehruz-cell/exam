import { Injectable } from '@nestjs/common';
import { PrismaService } from '../config/database/prisma/prisma.service';
import { successRes } from '../common/utils/success-res';
import { CreateLanguageDto } from './dto/create-language.dto';
import { UpdateLanguageDto } from './dto/update-language.dto';

@Injectable()
export class LanguagesService {
  constructor(private readonly db: PrismaService) {}

  async create(dto: CreateLanguageDto) {
    const record = await this.db.language.create({ data: dto });
    return successRes(record, 'til yaratildi');
  }

  async findAll() {
    const records = await this.db.language.findMany({
      orderBy: { id: 'asc' },
    });
    return successRes(records);
  }

  async findOne(id: number) {
    const record = await this.db.language.findUniqueOrThrow({ where: { id } });
    return successRes(record);
  }

  async update(id: number, dto: UpdateLanguageDto) {
    const record = await this.db.language.update({ where: { id }, data: dto });
    return successRes(record, 'til yangilandi');
  }

  async remove(id: number) {
    await this.db.language.delete({ where: { id } });
    return successRes(null, 'til ochirildi');
  }
}
