import {AssignRoleDto} from './dto/assign-role.dto';
import {AssignUserPermissionDto} from './dto/assign-user-permission.dto';
import {Injectable, BadRequestException} from '@nestjs/common';
import {PrismaService} from '../config/database/prisma/prisma.service';
import {CreateUserDto} from './dto/create-user.dto';
import {UpdateUserDto} from './dto/update-user.dto';
import {successRes} from '../common/utils/success-res';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
    constructor(private readonly db: PrismaService) {
    }

    async create(dto: CreateUserDto) {
        const user = await this.db.user.create({
            data: {
                ...dto,
                birth_date: new Date(dto.birth_date),
                password: await this.hashPassword(dto.password),
            },
            omit: {password: true},
        });

        return successRes(user, 'User created successfully');
    }

    async findAll() {
        const users = await this.db.user.findMany({
            omit: {password: true},
        });

        return successRes(users);
    }

    async findOne(id: number) {
        const user = await this.db.user.findUniqueOrThrow({
            where: {id},
            omit: {password: true},
        });

        return successRes(user);
    }

    async update(id: number, dto: UpdateUserDto) {
        const {password, birth_date, ...data} = dto;

        const user = await this.db.user.update({
            where: {id},
            data: {
                ...data,
                ...(birth_date !== undefined && {
                    birth_date: new Date(birth_date),
                }),
                ...(password !== undefined && {
                    password: await this.hashPassword(password),
                }),
            },
            omit: {password: true},
        });

        return successRes(user, 'User updated successfully');
    }

    async remove(id: number) {
        await this.db.user.delete({
            where: {id},
        });

        return successRes(null, 'User deleted successfully');
    }

    private hashPassword(password: string) {
        if (Buffer.byteLength(password, 'utf8') > 72) {
            throw new BadRequestException('Password is too long');
        }

        return bcrypt.hash(password, 12);
    }

    async assignRole(id: number, dto: AssignRoleDto) {
        const role = await this.db.userRole.create({
            data: {
                user_id: id,
                role_id: dto.role_id,
            },
        });

        return successRes(role, 'Role assigned successfully');
    }

    async getRoles(id: number) {
        await this.db.user.findUniqueOrThrow({
            where: {id},
            select: {id: true},
        });

        const roles = await this.db.userRole.findMany({
            where: {
                user_id: id,
            },
            include: {
                role: true,
            },
        });

        return successRes(roles);
    }

    async removeRole(id: number, roleId: number) {
        await this.db.userRole.delete({
            where: {
                user_id_role_id: {
                    user_id: id,
                    role_id: roleId,
                },
            },
        });

        return successRes(null, 'Role removed successfully');
    }

    async assignPermission(id: number, dto: AssignUserPermissionDto) {
        const permission = await this.db.userPermission.upsert({
            where: {
                user_id_permission_id: {
                    user_id: id,
                    permission_id: dto.permission_id,
                },
            },
            create: {
                user_id: id,
                permission_id: dto.permission_id,
                is_allowed: dto.is_allowed,
            },
            update: {
                is_allowed: dto.is_allowed,
            },
        });

        return successRes(permission, 'Permission saved successfully');
    }

    async getPermissions(id: number) {
        await this.db.user.findUniqueOrThrow({
            where: {id},
            select: {id: true},
        });

        const permissions = await this.db.userPermission.findMany({
            where: {
                user_id: id,
            },
            include: {
                permission: true,
            },
        });

        return successRes(permissions);
    }

    async removePermission(id: number, permissionId: number) {
        await this.db.userPermission.delete({
            where: {
                user_id_permission_id: {
                    user_id: id,
                    permission_id: permissionId,
                },
            },
        });

        return successRes(null, 'Permission removed successfully');
    }
}
