
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../config/database/prisma/prisma.service';
import { successRes } from '../common/utils/success-res';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { AssignPermissionDto } from './dto/assign-permission.dto';

@Injectable()
export class RolesService {
  constructor(private readonly db: PrismaService) {}

  async create(dto: CreateRoleDto) {
    const role = await this.db.role.create({
      data: dto,
    });

    return successRes(role, 'Role created successfully');
  }

  async findAll() {
    const roles = await this.db.role.findMany();

    return successRes(roles);
  }

  async findOne(id: number) {
    const role = await this.db.role.findUniqueOrThrow({
      where: { id },
    });

    return successRes(role);
  }

  async update(id: number, dto: UpdateRoleDto) {
    const role = await this.db.role.update({
      where: { id },
      data: dto,
    });

    return successRes(role, 'Role updated successfully');
  }

  async remove(id: number) {
    await this.db.role.delete({
      where: { id },
    });

    return successRes(null, 'Role deleted successfully');
  }

  async assignPermission(id: number, dto: AssignPermissionDto) {
    const permission = await this.db.rolePermission.create({
      data: {
        role_id: id,
        permission_id: dto.permission_id,
      },
    });

    return successRes(permission, 'Permission assigned successfully');
  }

  async getPermissions(id: number) {
    await this.db.role.findUniqueOrThrow({
      where: { id },
    });

    const permissions = await this.db.rolePermission.findMany({
      where: { role_id: id },
      include: { permission: true },
    });

    return successRes(permissions);
  }

  async removePermission(id: number, permissionId: number) {
    await this.db.rolePermission.delete({
      where: {
        role_id_permission_id: {
          role_id: id,
          permission_id: permissionId,
        },
      },
    });

    return successRes(null, 'Permission removed successfully');
  }
}
