
import {
  HttpException,
  HttpStatus,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../config/database/prisma/prisma.service';
import { successRes } from '../common/utils/success-res';
import { LoginDto } from './dto/login.dto';
import { JwtPayload } from './interfaces/jwt-payload.interface';
import * as bcrypt from 'bcrypt';

const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 15;

@Injectable()
export class AuthService {
  private readonly attempts = new Map<
    string,
    { count: number; locked_until: number | null }
  >();

  constructor(
      private readonly db: PrismaService,
      private readonly jwtService: JwtService,
  ) {}

  async login(dto: LoginDto) {
    const key = dto.username.toLowerCase();
    const attempt = this.attempts.get(key);

    if (attempt?.locked_until && attempt.locked_until > Date.now()) {
      throw new HttpException(
        {
          message: 'hisob vaqtincha bloklandi',
          retry_after: Math.ceil((attempt.locked_until - Date.now()) / 1000),
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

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

    const isMatch =
      !!user &&
      Buffer.byteLength(dto.password, 'utf8') <= 72 &&
      (await bcrypt.compare(dto.password, user.password));

    if (!user || !isMatch) {
      this.failAttempt(key);
    }

    this.attempts.delete(key);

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

  private failAttempt(key: string): never {
    const attempt = this.attempts.get(key);
    const count = attempt?.locked_until ? 1 : (attempt?.count ?? 0) + 1;

    if (count >= MAX_ATTEMPTS) {
      this.attempts.set(key, {
        count: 0,
        locked_until: Date.now() + LOCK_MINUTES * 60 * 1000,
      });
      throw new HttpException(
        {
          message: 'hisob vaqtincha bloklandi',
          retry_after: LOCK_MINUTES * 60,
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    this.attempts.set(key, { count, locked_until: null });
    throw new UnauthorizedException({
      message: 'login yoki parol xato',
      attempts_left: MAX_ATTEMPTS - count,
    });
  }
}
