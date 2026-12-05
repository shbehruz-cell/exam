import { ArgumentsHost, Catch } from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import type { Response } from 'express';
import { Prisma } from '../../generated/prisma/client';

@Catch()
export class PrismaExceptionFilter extends BaseExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const errors: Record<string, [number, string]> = {
      P2002: [409, 'bunday yozuv bor'],
      P2003: [409, 'boglangan yozuv yoq yoki ishlatilyapti'],
      P2025: [404, 'yozuv topilmadi'],
      P2034: [409, 'qayta urinib kor'],
    };
    const cause = exception instanceof Error ? exception.cause : undefined;
    const adapterConflict =
      exception instanceof Error &&
      exception.name === 'DriverAdapterError' &&
      typeof cause === 'object' &&
      cause !== null &&
      'kind' in cause &&
      cause.kind === 'TransactionWriteConflict';

    if (
      !adapterConflict &&
      !(exception instanceof Prisma.PrismaClientKnownRequestError)
    ) {
      return super.catch(exception, host);
    }

    const [statusCode, message] = adapterConflict
      ? errors.P2034
      : (errors[(exception as Prisma.PrismaClientKnownRequestError).code] ?? [
          500,
          'serverda xato',
        ]);
    host
      .switchToHttp()
      .getResponse<Response>()
      .status(statusCode)
      .json({ statusCode, message });
  }
}
