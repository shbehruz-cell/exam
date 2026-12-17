import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const UserPermissions = createParamDecorator(
  (_data: unknown, context: ExecutionContext) =>
    context
      .switchToHttp()
      .getRequest<{ user: { permissions: string[] } }>().user.permissions,
);
