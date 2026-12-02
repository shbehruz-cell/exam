import { ArgumentsHost, Catch, ExceptionFilter } from '@nestjs/common';
import type { Response } from 'express';
import { Prisma } from '../../generated/prisma/client';

@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionFilter implements ExceptionFilter {
  catch(exception: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    const errors: Record<string, [number, string]> = {
      P2002: [409, 'bunday yozuv bor'],
      P2003: [409, 'boglangan yozuv yoq yoki ishlatilyapti'],
      P2025: [404, 'yozuv topilmadi'],
      P2034: [409, 'qayta urinib kor'],
    };
    const [statusCode, message] = errors[exception.code] ?? [
      500,
      'serverda xato',
    ];
    host
      .switchToHttp()
      .getResponse<Response>()
      .status(statusCode)
      .json({ statusCode, message });
  }
}
