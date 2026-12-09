import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  ParseIntPipe,
  UseFilters,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiUnauthorizedResponse,
  ApiForbiddenResponse,
} from '@nestjs/swagger';
import { WordListItemsService } from './word-list-items.service';
import { CreateWordListItemDto } from './dto/create-word-list-item.dto';
import { Permissions } from '../common/decorators/permissions.decorator';
import { UserId } from '../common/decorators/user-id.decorator';
import { IdRangePipe } from '../common/pipes/id-range.pipe';
import { PrismaExceptionFilter } from '../common/filters/prisma-exception.filter';

@ApiTags('Word list items')
@ApiBearerAuth()
@ApiUnauthorizedResponse()
@ApiForbiddenResponse()
@UseFilters(PrismaExceptionFilter)
@Controller('word-lists/:list_id/items')
export class WordListItemsController {
  constructor(private readonly service: WordListItemsService) {}

  @Post()
  @Permissions('word-list-items:create')
  @ApiCreatedResponse()
  create(
    @UserId() userId: number,
    @Param('list_id', ParseIntPipe, IdRangePipe) listId: number,
    @Body() dto: CreateWordListItemDto,
  ) {
    return this.service.create(userId, listId, dto);
  }

  @Get()
  @Permissions('word-list-items:read')
  @ApiOkResponse()
  findAll(
    @UserId() userId: number,
    @Param('list_id', ParseIntPipe, IdRangePipe) listId: number,
  ) {
    return this.service.findAll(userId, listId);
  }

  @Delete(':word_id')
  @Permissions('word-list-items:delete')
  @ApiOkResponse()
  remove(
    @UserId() userId: number,
    @Param('list_id', ParseIntPipe, IdRangePipe) listId: number,
    @Param('word_id', ParseIntPipe, IdRangePipe) wordId: number,
  ) {
    return this.service.remove(userId, listId, wordId);
  }
}
