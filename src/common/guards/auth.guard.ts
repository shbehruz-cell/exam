import {
    Injectable,
    CanActivate,
    ExecutionContext,
    UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Reflector } from '@nestjs/core';
import { JwtPayload } from '../../auth/interfaces/jwt-payload.interface';

@Injectable()
export class AuthGuard implements CanActivate {
    constructor(
        private readonly jwtService: JwtService,
        private readonly reflector: Reflector,
    ) {}

    async canActivate(context: ExecutionContext) {
        const isPublic = this.reflector.get<boolean>(
            'public',
            context.getHandler(),
        );

        if (isPublic) {
            return true;
        }

        const request = context.switchToHttp().getRequest<{
            headers: { authorization?: string };
            user?: JwtPayload;
        }>();

        const [type, token] =
        request.headers.authorization?.split(' ') ?? [];

        if (type !== 'Bearer' || !token) {
            throw new UnauthorizedException();
        }

        try {
            request.user = await this.jwtService.verifyAsync<JwtPayload>(token);
        } catch {
            throw new UnauthorizedException();
        }

        const permissions = this.reflector.get<string[]>(
            'permissions',
            context.getHandler(),
        );

        if (!permissions?.length) {
            return false;
        }

        return permissions.every((permission) =>
            request.user!.permissions.includes(permission),
        );
    }
}