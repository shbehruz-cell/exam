
import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../config/database/prisma/prisma.service';
import { successRes } from '../common/utils/success-res';
import { LoginDto } from './dto/login.dto';
import { JwtPayload } from './interfaces/jwt-payload.interface';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
      private readonly db: PrismaService,
      private readonly jwtService: JwtService,
  ) {}

  async login(dto: LoginDto) {
    const user = await this.db.user.findUnique({
      where: {
        username: dto.username,
      },
      include: {
        user_roles: {
          include: {
            role: {
              include: {
                role_permissions: {
                  include: {
                    permission: true,
                  },
                },
              },
            },
          },
        },
        user_permissions: {
          include: {
            permission: true,
          },
        },
      },
    });

    if (!user || Buffer.byteLength(dto.password, 'utf8') > 72) {
      throw new UnauthorizedException('login yoki parol xato');
    }

    const isMatch = await bcrypt.compare(
        dto.password,
        user.password,
    );

    if (!isMatch) {
      throw new UnauthorizedException('login yoki parol xato');
    }

    const roles = user.user_roles.map(
        (item) => item.role.title,
    );

    const permissions = new Set<string>();

    for (const item of user.user_roles) {
      for (const rp of item.role.role_permissions) {
        const { resource, action } = rp.permission;

        permissions.add(`${resource}:${action}`);
      }
    }

    for (const item of user.user_permissions) {
      const { resource, action } = item.permission;
      const permission = `${resource}:${action}`;

      if (item.is_allowed) {
        permissions.add(permission);
      } else {
        permissions.delete(permission);
      }
    }

    const payload: JwtPayload = {
      sub: user.id,
      username: user.username,
      roles,
      permissions: [...permissions],
    };

    const access_token = await this.jwtService.signAsync(payload);

    return successRes(
        { access_token },
        'muvaffaqiyatli',
    );
  }
}
