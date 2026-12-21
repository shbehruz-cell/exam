import {
  Controller,
  Get,
  Patch,
  Delete,
  Param,
  Query,
  ParseIntPipe,
  UseFilters,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOkResponse,
  ApiUnauthorizedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
} from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';
import { QueryNotificationsDto } from './dto/query-notifications.dto';
import { Permissions } from '../common/decorators/permissions.decorator';
import { UserId } from '../common/decorators/user-id.decorator';
import { IdRangePipe } from '../common/pipes/id-range.pipe';
import { PrismaExceptionFilter } from '../common/filters/prisma-exception.filter';

@ApiTags('Notifications')
@ApiBearerAuth()
@ApiUnauthorizedResponse()
@ApiForbiddenResponse()
@UseFilters(PrismaExceptionFilter)
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly service: NotificationsService) {}

  @Get()
  @Permissions('notifications:read')
  @ApiOkResponse()
  findAll(@Query() query: QueryNotificationsDto, @UserId() userId: number) {
    return this.service.findAll(query, userId);
  }

  @Patch('read-all')
  @Permissions('notifications:update')
  @ApiOkResponse()
  readAll(@UserId() userId: number) {
    return this.service.readAll(userId);
  }

  @Patch(':id/read')
  @Permissions('notifications:update')
  @ApiOkResponse()
  @ApiNotFoundResponse()
  read(
    @Param('id', ParseIntPipe, IdRangePipe) id: number,
    @UserId() userId: number,
  ) {
    return this.service.read(id, userId);
  }

  @Delete(':id')
  @Permissions('notifications:delete')
  @ApiOkResponse()
  @ApiNotFoundResponse()
  remove(
    @Param('id', ParseIntPipe, IdRangePipe) id: number,
    @UserId() userId: number,
  ) {
    return this.service.remove(id, userId);
  }
}
