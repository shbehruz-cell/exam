import { Injectable } from '@nestjs/common';
import { PrismaService } from '../config/database/prisma/prisma.service';
import { successRes } from '../common/utils/success-res';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { UpdatePermissionDto } from './dto/update-permission.dto';

@Injectable()
export class PermissionsService {
  constructor(private readonly db: PrismaService) {}

  async create(dto: CreatePermissionDto) {
    const permission = await this.db.permission.create({
      data: dto,
    });

    return successRes(permission, 'permission yaratildi');
  }

  async findAll() {
    const permissions = await this.db.permission.findMany();

    return successRes(permissions);
  }

  async findOne(id: number) {
    const permission = await this.db.permission.findUniqueOrThrow({
      where: { id },
    });

    return successRes(permission);
  }

  async update(id: number, dto: UpdatePermissionDto) {
    const permission = await this.db.permission.update({
      where: { id },
      data: dto,
    });

    return successRes(permission, 'permission tahrirlandi');
  }

  async remove(id: number) {
    await this.db.permission.delete({
      where: { id },
    });

    return successRes(null, 'permission ochirildi');
  }
}